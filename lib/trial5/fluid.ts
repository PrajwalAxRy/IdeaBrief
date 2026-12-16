/**
 * /trial5 — the physics behind the gestures.
 *
 * Four small pure functions and one tracker, kept out of the components on
 * purpose: they are the parts of `apple-design` that are numeric rather than
 * visual, and they are the parts most easily got subtly wrong in a way nobody
 * can see in a screenshot. Isolating them also means they can be reasoned about
 * — and tested — without a DOM.
 *
 * Nothing here is React-aware and nothing here touches the document.
 */

/**
 * A spring, expressed the way Apple asks designers to think about it: damping
 * ratio and response, not mass/stiffness/damping.
 *
 * - `damping` 1.0 is critically damped — reaches the target and stops. Below
 *   1.0 it overshoots; lower is bouncier.
 * - `response` is how quickly the value reaches the target, in SECONDS. It is
 *   explicitly not a duration: a spring has no fixed duration, its settle time
 *   emerges from the parameters and from whatever velocity it inherited.
 */
export type Spring = { damping: number; response: number };

/**
 * The house springs.
 *
 * Critically damped is the default and overshoot has to be EARNED. A menu that
 * merely faded in has no momentum to express, so bouncing it is a lie about
 * what just happened; a panel you flicked does, so it bounces. That is the
 * whole rule, and `dismiss` is the only entry below 1.0 because a dismissal is
 * the only motion on this page a gesture can throw.
 *
 * The three values match the table in the skill: reposition 1.0/0.4, drawer
 * 0.8/0.3.
 */
export const SPRINGS = {
  /** Settling back to rest after a drag that did not commit. */
  settle: { damping: 1, response: 0.4 },
  /** The panel leaving under its own momentum. */
  dismiss: { damping: 0.8, response: 0.3 },
  /** The panel arriving from a button press — no gesture, so no bounce. */
  present: { damping: 1, response: 0.35 },
} satisfies Record<string, Spring>;

/**
 * Motion's spring API takes `bounce` + `duration`, which map onto Apple's
 * damping + response closely enough to be treated as the same two dials:
 * `bounce = 1 - damping` and `duration = response`.
 *
 * Written once, here, because doing the conversion inline at each call site is
 * how one animation ends up with a hand-tuned 0.25 that matches nothing.
 */
export function toMotionSpring(spring: Spring, velocity?: number) {
  return {
    type: 'spring' as const,
    bounce: Math.max(0, 1 - spring.damping),
    duration: spring.response,
    ...(velocity === undefined ? {} : { velocity }),
  };
}

/**
 * Where a flick would come to rest, given the velocity it was released at.
 *
 * This is Apple's own projection function from the *Designing Fluid Interfaces*
 * sample code — an exponential decay, NOT the physics-textbook `v²/(2a)`. It is
 * the same curve scroll deceleration uses, which is why a flicked panel and a
 * flicked scroll view feel like the same world.
 *
 * Using it is the difference between "snap to whichever edge is nearer to where
 * you let go" and "throw it": a short, fast flick near the open position still
 * projects far enough past the threshold to dismiss, because the gesture said
 * where it was GOING rather than where it stopped.
 *
 * @param velocity px/s at release.
 * @param decelerationRate 0.998 is the normal scroll feel; 0.99 is snappier.
 */
export function project(velocity: number, decelerationRate = 0.998): number {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Progressive resistance past a boundary.
 *
 * A hard stop reads as frozen — the user cannot tell a limit from a hang. This
 * keeps the element following the pointer, just less and less of the way, which
 * says "responsive, but there is nothing more here" without a word of copy.
 *
 * @param overshoot how far past the bound the pointer has travelled, in px.
 * @param dimension the size of the thing being dragged; sets the scale at which
 *   resistance builds, so a 350px panel and a full window resist differently.
 */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  if (overshoot === 0) return 0;
  const sign = Math.sign(overshoot);
  const distance = Math.abs(overshoot);
  return (sign * (distance * dimension * constant)) / (dimension + constant * distance);
}

/** The snap point closest to a value. Points may be given in any order. */
export function nearestSnapPoint(value: number, points: readonly number[]): number {
  return points.reduce((best, point) =>
    Math.abs(point - value) < Math.abs(best - value) ? point : best,
  );
}

type Sample = { value: number; time: number };

/**
 * A short position history, for the velocity at release.
 *
 * The last single `pointermove` is not enough: pointer events arrive unevenly,
 * and one 2px step across a 3ms gap reports 660px/s of velocity the user's hand
 * never had. Regressing over a window smooths that out. The window is 90ms —
 * long enough to be stable, short enough that a flick after a slow drag reports
 * the flick and not the average of the whole gesture.
 */
export function createVelocityTracker(windowMs = 90) {
  let samples: Sample[] = [];

  return {
    reset() {
      samples = [];
    },
    add(value: number, time: number) {
      samples.push({ value, time });

      /* Discard everything outside the window — and ONLY fall back to the last
         two samples when the window cannot supply a pair.

         An earlier version kept one sample from just before the cutoff, on the
         theory that a gesture which pauses and then flicks needs two points to
         measure between. It does, but that stale point is inside the
         measurement rather than beside it: a slow drag followed by a hard flick
         regressed across the pause as well as the flick and reported half the
         velocity the hand actually had. The panel then landed short of where it
         was thrown, which reads as the gesture being ignored. Caught by
         tests/unit/trial5-fluid.test.ts, which is the only place a number like
         that is visible at all. */
      const cutoff = time - windowMs;
      const inside = samples.filter((sample) => sample.time >= cutoff);
      samples = inside.length >= 2 ? inside : samples.slice(-2);
    },
    /** px/s. Zero when the gesture ended stationary — which is meaningful: it
     *  means position, not momentum, should decide the outcome. */
    velocity(): number {
      if (samples.length < 2) return 0;
      const first = samples[0];
      const last = samples[samples.length - 1];
      const elapsed = last.time - first.time;
      if (elapsed <= 0) return 0;
      return ((last.value - first.value) / elapsed) * 1000;
    },
  };
}
