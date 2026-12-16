'use client';

import type { Fragment, Turn } from '@/lib/content/trial1';
import { SPRINGS, toMotionSpring } from '@/lib/trial5/fluid';
import { usePrefersReducedMotion } from '@/lib/trial5/use-reduced-motion';
import { motion } from 'motion/react';

/**
 * A drawn UI fragment inside an assistant turn, as a grouped inset list.
 *
 * "I've written three things into your brief" is a sentence that costs a line
 * and proves nothing; the same three things as labelled rows *are* the brief,
 * visibly being written. The rows share `.ap-list` with the inspector's
 * Captured block, and that repetition is the point rather than a saving: a fact
 * landing in the thread and the same fact standing in the brief are one object
 * seen twice, so they are drawn once. §16, familiarity — things that look the
 * same must behave the same.
 */
function TurnFragment({ fragment }: { fragment: Fragment }) {
  const rows =
    fragment.kind === 'captured'
      ? fragment.rows.map((row) => ({ key: row.label, value: row.value }))
      : fragment.rows.map((row) => ({ key: row.domain, value: row.note }));

  return (
    <div>
      <p className="ap-list__caption">{fragment.title}</p>

      <dl className="ap-list">
        {rows.map((row) => (
          <div key={row.key} className="ap-list__row">
            {/* 132px: "Willingness to pay" is the longest key any fragment
                carries, and a key column that wraps stops reading as a column. */}
            <dt className="ap-list__key">{row.key}</dt>
            <dd className="ap-list__value">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * One turn.
 *
 * **The two roles are asymmetric on purpose.** Mirrored bubbles are the obvious
 * default and they make any product read as a chat toy — and this is not a
 * chat: the conversation is how a written brief gets made. So the assistant
 * speaks as flat prose directly on the canvas, reading as the document, and the
 * user's turns sit on top of it as elevated cards, reading as asides. The
 * asymmetry is also the speaker marker, which is why there is no "GROUNDWORK"
 * label above every assistant turn — a label that repeats what the shape
 * already states is the accessory to take off before leaving the house. The
 * name survives for anyone not reading the shape, as `aria-label`.
 *
 * **`isNew` is what earns the entry animation.** Turns present on first render
 * do not animate: a conversation that replays itself every time you open it is
 * a screensaver. Only a turn that arrives while you are watching moves, and it
 * moves 8px with `SPRINGS.present` — critically damped, because nothing threw
 * it (§4).
 */
export function ThreadTurn({ turn, isNew }: { turn: Turn; isNew: boolean }) {
  const reduced = usePrefersReducedMotion();
  const isUser = turn.role === 'user';

  /* Enter and exit along the same path (§7): a turn arrives from below, where
     the composer is, because that is where it came from. Under reduced motion
     the travel goes and the fade stays. */
  const entry =
    !isNew || reduced
      ? undefined
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: toMotionSpring(SPRINGS.present),
        };

  return (
    <motion.article
      className={isUser ? 'ap-turn ap-turn--user' : 'ap-turn'}
      aria-label={isUser ? undefined : 'Groundwork'}
      {...entry}
    >
      <div className="ap-turn__body">
        {turn.paragraphs.map((text) => (
          <p key={text} className="ap-turn__text">
            {text}
          </p>
        ))}

        {turn.fragment ? <TurnFragment fragment={turn.fragment} /> : null}

        {turn.chips ? (
          <div className="flex flex-wrap gap-2">
            {turn.chips.map((chip) => (
              <span
                key={chip.label}
                className={`ap-chip${chip.tone && chip.tone !== 'neutral' ? ` ap-chip--${chip.tone}` : ''}`}
              >
                {chip.label}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}

/**
 * The pending state.
 *
 * Blue's live/active job, and the only place it appears inside the thread. It
 * occupies a real turn slot with a reserved height so the reply lands without
 * the thread jumping under the reader — §16 craft, and the same "reserve space
 * for streamed content" rule the rest of the app runs on.
 */
export function ThreadPending() {
  return (
    <article className="ap-turn" aria-live="polite" aria-label="Groundwork is replying">
      <span className="ap-typing" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    </article>
  );
}
