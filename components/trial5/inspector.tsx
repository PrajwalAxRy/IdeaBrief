'use client';

import type { Summary } from '@/lib/content/trial1';
import {
  SPRINGS,
  createVelocityTracker,
  nearestSnapPoint,
  project,
  rubberband,
  toMotionSpring,
} from '@/lib/trial5/fluid';
import { usePrefersReducedMotion } from '@/lib/trial5/use-reduced-motion';
import { ChevronDown, PanelRight, X } from 'lucide-react';
import { animate, motion, useMotionValue } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * A velocity below this at release means the gesture ended stationary, so
 * POSITION decides the outcome rather than momentum. Above it, the flick wins
 * even from a position that would have snapped the other way — which is the
 * whole reason projection exists.
 */
const FLICK_THRESHOLD = 180; /* px/s */

/**
 * One collapsible card.
 *
 * `<details>`/`<summary>` rather than a `useState` toggle. It is not only
 * cheaper — it arrives with the entire keyboard and screen-reader contract
 * already correct: the expanded state is announced, Return and Space are bound,
 * and the head is in the tab order. Reproducing that by hand takes a button, an
 * `aria-expanded`, an `aria-controls` and a generated id, all written to
 * re-implement what the element does on its own.
 *
 * The count is what makes a closed card worth having: it says whether there is
 * anything inside before you spend a click finding out (§6 — sometimes *adding*
 * information is what makes a thing simpler).
 */
function Disclosure({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <details className="ap-disc" open>
      <summary className="ap-disc__head">
        <span className="flex-1">{title}</span>
        <span className="ap-count">{count}</span>
        <ChevronDown size={15} aria-hidden="true" className="ap-disc__chevron" />
      </summary>

      <div className="ap-disc__body">{children}</div>
    </details>
  );
}

/**
 * The brief, as a draggable inspector panel.
 *
 * **This is the screen's one real gesture, and it is where most of
 * `apple-design` actually lands.** Everything else on the page is craft applied
 * to a static surface; this is the part that has to behave.
 *
 * What it does, and which rule each part answers to:
 *
 * - **1:1 tracking (§2).** The panel is glued to the pointer for the whole
 *   drag, offset by where you grabbed it — not snapped to the handle's centre,
 *   which breaks the illusion on the first frame. `setPointerCapture` keeps the
 *   tracking alive when the pointer leaves the 20px handle, which it does
 *   immediately.
 * - **Rubber-banding (§9).** Dragging *left*, past open, is not a hard stop:
 *   resistance builds with distance, so the boundary reads as "there is nothing
 *   more here" rather than as a freeze.
 * - **Momentum projection (§6).** On release the resting point is projected
 *   from the velocity with Apple's own decay function, and the snap target is
 *   chosen from that projection — not from where your hand happened to stop. A
 *   short, fast flick from nearly-open still dismisses, because the gesture
 *   said where it was going.
 * - **Velocity handoff (§5).** The spring starts at the pointer's release
 *   velocity, so there is no seam between dragging and animating.
 * - **Interruptibility (§3).** `pointerdown` stops the in-flight animation and
 *   the drag resumes from the panel's *presentation* value — the live on-screen
 *   transform, not the target it was heading for. You can catch the panel
 *   halfway out and throw it back. Starting from the target instead is the
 *   classic visible jump.
 * - **Symmetric path (§7).** It leaves to the right and returns from the right,
 *   and the button that brings it back sits at the edge it left by.
 *
 * The bounce is earned, not decorative: a flick-dismiss uses `SPRINGS.dismiss`
 * (damping 0.8) because the gesture carried momentum; a settle-back and a
 * button press use `SPRINGS.settle`/`present` at damping 1.0, because neither
 * did (§4).
 */
export function Inspector({ summary }: { summary: Summary }) {
  const reduced = usePrefersReducedMotion();

  const panelRef = useRef<HTMLElement>(null);
  const x = useMotionValue(0);

  const [open, setOpen] = useState(true);
  const [dragging, setDragging] = useState(false);
  /**
   * Whether the panel has finished moving.
   *
   * Separate from `open`, and the separation is load-bearing rather than
   * bookkeeping. `open` flips the instant a target is chosen; if `inert`
   * keyed off that, the panel would go non-interactive at the START of its
   * dismissal and the whole 300ms of travel would be uncatchable — which
   * quietly repeals §3 for the one gesture on the page that exists to
   * demonstrate it. You could throw the panel away, but never change your
   * mind while it was still leaving.
   *
   * Caught by the Playwright pass, not by reading the code: the panel visibly
   * animates either way, and the only symptom is that a grab during the last
   * few frames does nothing.
   */
  const [atRest, setAtRest] = useState(true);

  /* Mutable gesture scratch. Refs rather than state on purpose: these change on
     every pointermove and none of them should cost a render — the only thing
     that moves is a motion value, which writes straight to the transform. */
  const tracker = useRef(createVelocityTracker());
  const grabRef = useRef({ pointerX: 0, valueAtGrab: 0 });
  const animationRef = useRef<{ stop: () => void } | null>(null);

  /** How far the panel travels to be fully gone. Measured, never assumed: the
   *  column width is a token and the surface carries a margin, and hard-coding
   *  the sum here is how the panel ends up parked 16px on-screen. */
  const travel = useCallback(() => {
    const node = panelRef.current;
    return node ? node.offsetWidth : 0;
  }, []);

  const settleTo = useCallback(
    (target: number, velocity: number, bouncy: boolean) => {
      animationRef.current?.stop();
      setOpen(target === 0);

      if (reduced) {
        /* §14: no travel, no overshoot. The panel changes state without
           sweeping across the viewport. */
        x.set(target);
        setAtRest(true);
        return;
      }

      setAtRest(false);
      const controls = animate(
        x,
        target,
        toMotionSpring(bouncy ? SPRINGS.dismiss : SPRINGS.settle, velocity),
      );
      animationRef.current = controls;
      /* `.then` resolves on natural completion only — a `.stop()` from the
         next grab leaves it pending, which is the behaviour wanted here: an
         interrupted animation never reports itself as settled. */
      controls.then(() => setAtRest(true));
    },
    [reduced, x],
  );

  /* A button press carries no momentum, so it gets the critically damped
     spring and no projection — there is nothing to project. */
  const toggle = useCallback(() => {
    const target = open ? travel() : 0;
    animationRef.current?.stop();
    setOpen(!open);
    if (reduced) {
      x.set(target);
      setAtRest(true);
      return;
    }
    setAtRest(false);
    const controls = animate(x, target, toMotionSpring(SPRINGS.present));
    animationRef.current = controls;
    controls.then(() => setAtRest(true));
  }, [open, reduced, travel, x]);

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    /* Interrupt whatever is in flight and take over from where the panel
       ACTUALLY is on screen. `x.get()` is the presentation value: motion
       writes the live position back to the value each frame, so a grab
       mid-animation continues from under the pointer rather than jumping to
       wherever the animation was headed. */
    animationRef.current?.stop();
    animationRef.current = null;

    event.currentTarget.setPointerCapture(event.pointerId);
    grabRef.current = { pointerX: event.clientX, valueAtGrab: x.get() };
    tracker.current.reset();
    tracker.current.add(x.get(), event.timeStamp);
    setDragging(true);
    setAtRest(false);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    if (!dragging) return;

    const width = travel();
    /* The delta from the grab point, not from the element's edge. This is what
       "respect where they grabbed it" means in practice. */
    const raw = grabRef.current.valueAtGrab + (event.clientX - grabRef.current.pointerX);

    /* Past fully-open (x < 0) there is nothing to reveal, so resistance builds
       instead of stopping. Past fully-closed it is simply clamped: the panel is
       off-screen, and rubber-banding something nobody can see is a computation
       with no audience. */
    const next = raw < 0 ? rubberband(raw, width) : Math.min(raw, width);

    x.set(next);
    tracker.current.add(next, event.timeStamp);
  }

  function endGesture(event: React.PointerEvent<HTMLButtonElement>) {
    if (!dragging) return;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const width = travel();
    const velocity = tracker.current.velocity();

    /* Where the flick was GOING, then the nearer snap point to that — not the
       nearer snap point to where the hand stopped. */
    const projected = x.get() + project(velocity);
    const target = nearestSnapPoint(projected, [0, width]);

    settleTo(target, velocity, Math.abs(velocity) > FLICK_THRESHOLD);
  }

  /* A resize changes the travel distance, and a panel parked at the old one is
     either a sliver on screen or a gap at the edge. Re-park it against the new
     measurement, with no animation: this is not a state change the user made,
     so it should not read as one. */
  useEffect(() => {
    function reposition() {
      if (!open) x.set(travel());
    }
    window.addEventListener('resize', reposition);
    return () => window.removeEventListener('resize', reposition);
  }, [open, travel, x]);

  useEffect(() => {
    return () => animationRef.current?.stop();
  }, []);

  return (
    <div className="ap-inspector-col">
      {/* The way back, anchored where the panel left from (§7), and only
          reachable when there is something to restore. */}
      {!open ? (
        <button type="button" className="ap-btn ap-restore" onClick={toggle}>
          <PanelRight size={14} aria-hidden="true" />
          Brief
        </button>
      ) : null}

      <motion.aside
        ref={panelRef}
        className="ap-inspector"
        style={{ x }}
        aria-label="The brief"
        /* Off-screen is out of the tab order. Without this, a dismissed panel
           still swallows keyboard focus into a surface nobody can see — the
           exact "where am I?" failure §16 names.

           `atRest` is in the condition so this only applies once the panel has
           actually ARRIVED off-screen. See the state declaration: keying it to
           `open` alone makes the dismissal itself uninterruptible. */
        inert={!open && atRest && !dragging ? true : undefined}
      >
        <button
          type="button"
          className="ap-grabber"
          data-dragging={dragging ? 'true' : undefined}
          aria-label={open ? 'Hide the brief' : 'Show the brief'}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endGesture}
          /* Cancel matters: a browser gesture or a lost capture ends the drag
             without a pointerup, and without this the panel stays stuck to a
             pointer that is no longer there. */
          onPointerCancel={endGesture}
          /* The handle is draggable AND clickable. A click with no drag is a
             legitimate way to use it, and it is the only way to use it from a
             keyboard — so it is a real button, not a div with listeners. */
          onClick={(event) => {
            /* A click fires after a drag too. Suppress it when the panel has
               actually moved, or a flick-dismiss would immediately toggle
               itself back open. */
            if (Math.abs(x.get() - (open ? 0 : travel())) > 1) {
              event.preventDefault();
              return;
            }
            toggle();
          }}
        />

        <div className="ap-inspector__surface">
          <header className="ap-inspector__head">
            <h2 className="ap-inspector__title">Brief</h2>
            <button
              type="button"
              className="ap-btn ap-btn--quiet ap-btn--icon"
              aria-label="Hide the brief"
              onClick={toggle}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </header>

          <div className="ap-inspector__body">
            <div className="ap-card">
              <span className="ap-brief__label">As defined so far</span>
              <p className="ap-brief__statement">{summary.statement}</p>
            </div>

            <Disclosure title="Captured" count={summary.captured.length}>
              {/* The same grouped list the conversation uses when a fact lands
                  in the thread. They are the same facts; drawing them two ways
                  would make one object look like two. */}
              <dl className="ap-list">
                {summary.captured.map((row) => (
                  <div key={row.label} className="ap-list__row">
                    <dt className="ap-list__key">{row.label}</dt>
                    <dd className="ap-list__value">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </Disclosure>

            <Disclosure title="Open questions" count={summary.open.length}>
              {summary.open.map((item) => (
                <div key={item.question} className="ap-question">
                  <p className="ap-question__text">{item.question}</p>
                  <p className="ap-question__why">{item.why}</p>
                </div>
              ))}
            </Disclosure>
          </div>
        </div>
      </motion.aside>
    </div>
  );
}
