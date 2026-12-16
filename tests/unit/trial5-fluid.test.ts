import {
  SPRINGS,
  createVelocityTracker,
  nearestSnapPoint,
  project,
  rubberband,
  toMotionSpring,
} from '@/lib/trial5/fluid';
import { describe, expect, it } from 'vitest';

/**
 * The physics behind /trial5's inspector gesture.
 *
 * These are worth pinning precisely because they are invisible. A sign error in
 * `rubberband`, a projection that grows the wrong way with velocity, or a
 * velocity window that averages a flick away all produce a panel that still
 * moves, still snaps, and still looks broadly correct in a screenshot — the
 * failure is entirely in the feel, which is the one thing a screenshot cannot
 * show and a reviewer cannot diff.
 */

describe('project — momentum projection', () => {
  it('throws further the faster the flick', () => {
    /* The whole reason projection exists: the target is chosen from where the
       gesture was GOING, so a fast flick beats a slow drag from the same
       release point. */
    expect(project(600)).toBeGreaterThan(project(200));
    expect(project(200)).toBeGreaterThan(project(50));
  });

  it('projects in the direction of travel and vanishes when stationary', () => {
    expect(project(400)).toBeGreaterThan(0);
    expect(project(-400)).toBeLessThan(0);
    /* Zero velocity must contribute nothing, so a stationary release is
       decided by position alone rather than by a residual nudge. */
    expect(project(0)).toBe(0);
  });

  it('uses exponential decay, not the v²/2a of a physics textbook', () => {
    /* The distinguishing property: exponential decay is LINEAR in velocity, so
       doubling the flick doubles the throw. The textbook form is quadratic and
       would quadruple it — which is the difference between "this feels like
       every other scroll on the machine" and "this feels overeager".
       At the default 0.998 the factor is 0.998 / (1 - 0.998) = 499. */
    expect(project(1000)).toBeCloseTo(499, 5);
    expect(project(2000)).toBeCloseTo(2 * project(1000), 5);
  });

  it('throws less at a snappier deceleration rate', () => {
    expect(project(500, 0.99)).toBeLessThan(project(500, 0.998));
  });
});

describe('rubberband — soft boundaries', () => {
  it('lets the element follow, but never as far as the pointer went', () => {
    const followed = rubberband(-120, 352);
    expect(Math.abs(followed)).toBeGreaterThan(0);
    expect(Math.abs(followed)).toBeLessThan(120);
  });

  it('resists progressively — each extra pixel of overshoot buys less travel', () => {
    /* This is the property that makes a boundary read as resistance rather
       than as a hard stop. Monotonic, but with a falling gradient. */
    const first = Math.abs(rubberband(-50, 352));
    const second = Math.abs(rubberband(-100, 352)) - first;
    const third = Math.abs(rubberband(-150, 352)) - Math.abs(rubberband(-100, 352));
    expect(second).toBeLessThan(first);
    expect(third).toBeLessThan(second);
  });

  it('is symmetric about zero and pins the origin', () => {
    expect(rubberband(0, 352)).toBe(0);
    expect(rubberband(-80, 352)).toBeCloseTo(-rubberband(80, 352), 10);
  });
});

describe('nearestSnapPoint', () => {
  it('picks the closer point regardless of the order given', () => {
    expect(nearestSnapPoint(300, [0, 352])).toBe(352);
    expect(nearestSnapPoint(300, [352, 0])).toBe(352);
    expect(nearestSnapPoint(40, [0, 352])).toBe(0);
  });
});

describe('createVelocityTracker', () => {
  it('reports zero from a single sample', () => {
    /* One point is a position, not a velocity. Reporting anything else here is
       how a tap that never moved ends up throwing the panel. */
    const tracker = createVelocityTracker();
    tracker.add(0, 0);
    expect(tracker.velocity()).toBe(0);
  });

  it('measures px/s across the sample window', () => {
    const tracker = createVelocityTracker();
    tracker.add(0, 0);
    tracker.add(30, 50); /* 30px in 50ms = 600px/s */
    expect(tracker.velocity()).toBeCloseTo(600, 5);
  });

  it('reports the flick, not the average of the whole gesture', () => {
    /* A slow drag followed by a fast flick must report the flick. Averaging
       over the entire gesture is the bug this window exists to prevent: it
       turns every throw into a shove. */
    const tracker = createVelocityTracker();
    for (let t = 0; t <= 800; t += 100) tracker.add(t * 0.02, t); /* 20px/s */
    tracker.add(16 + 60, 840);
    tracker.add(16 + 120, 880); /* 60px in 40ms = 1500px/s */
    expect(tracker.velocity()).toBeGreaterThan(1000);
  });

  it('reports zero when the hand stopped before letting go', () => {
    /* The signal that POSITION should decide the outcome. A gesture that ended
       still is not a throw, however fast it was in the middle. */
    const tracker = createVelocityTracker();
    tracker.add(0, 0);
    tracker.add(200, 100); /* fast... */
    for (let t = 150; t <= 400; t += 50) tracker.add(200, t); /* ...then held */
    expect(tracker.velocity()).toBe(0);
  });

  it('forgets the previous gesture on reset', () => {
    const tracker = createVelocityTracker();
    tracker.add(0, 0);
    tracker.add(100, 50);
    tracker.reset();
    tracker.add(0, 1000);
    expect(tracker.velocity()).toBe(0);
  });
});

describe('toMotionSpring — damping/response to bounce/duration', () => {
  it('maps critical damping to no bounce', () => {
    expect(toMotionSpring(SPRINGS.settle)).toMatchObject({
      type: 'spring',
      bounce: 0,
      duration: 0.4,
    });
  });

  it('gives the momentum spring real bounce, and only that one', () => {
    /* Overshoot has to be earned by a gesture that carried velocity. If this
       ever reads 0, a flick-dismiss has quietly become a fade. */
    expect(toMotionSpring(SPRINGS.dismiss).bounce).toBeCloseTo(0.2, 10);
    expect(toMotionSpring(SPRINGS.present).bounce).toBe(0);
  });

  it('never emits negative bounce from an over-damped spring', () => {
    expect(toMotionSpring({ damping: 1.4, response: 0.3 }).bounce).toBe(0);
  });

  it('omits velocity entirely rather than passing zero', () => {
    /* `velocity: 0` and "no velocity" are different instructions to a spring
       solver, and a button press has no velocity to hand over. */
    expect(toMotionSpring(SPRINGS.present)).not.toHaveProperty('velocity');
    expect(toMotionSpring(SPRINGS.dismiss, 820)).toHaveProperty('velocity', 820);
  });
});
