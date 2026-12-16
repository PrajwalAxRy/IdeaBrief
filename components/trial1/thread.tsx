import type { Fragment, Turn } from '@/lib/content/trial1';

/**
 * A drawn UI fragment inside an assistant turn.
 *
 * Rule 9: the payload is a drawn fragment before it is prose. "I've written
 * three things into your brief" is a sentence that costs a line and proves
 * nothing; the same three things as labelled rows are the brief, visibly being
 * written. Linen panel on the canvas thread — one tier, so the step is real.
 *
 * The rows share `.rl-defs` with the brief pane's Captured block, and that is
 * the point rather than a saving: a fact landing in the thread and the same
 * fact standing in the brief are the same object seen twice, so they are drawn
 * the same way. They were two different treatments before — a bordered card per
 * row here, a bordered card per row there — which read as two unrelated widgets
 * that happened to hold matching strings.
 */
function TurnFragment({ fragment }: { fragment: Fragment }) {
  const rows =
    fragment.kind === 'captured'
      ? fragment.rows.map((row) => ({ key: row.label, value: row.value }))
      : fragment.rows.map((row) => ({ key: row.domain, value: row.note }));

  return (
    <div>
      <p className="rl-meta-sm mb-2">{fragment.title}</p>

      <dl className="rl-defs">
        {rows.map((row) => (
          <div key={row.key} className="rl-def">
            {/* 148px: "WILLINGNESS TO PAY" is the longest key any fragment
                carries, and at 11px mono with 0.08em tracking it needs ~136px
                to stay on one line. A key column that wraps stops reading as a
                column. */}
            <dt className="rl-meta-sm rl-on-tint shrink-0 w-[148px]">{row.key}</dt>
            <dd className="rl-sm">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * One turn.
 *
 * **The two roles are deliberately asymmetric, and this is the invented part of
 * the screen.** Riley specifies cards, panels and rows but says nothing about a
 * chat transcript. Mirrored bubbles — the obvious default — make any product
 * look like a chat toy, and this one is not a chat: the conversation is how a
 * written brief gets made. So the assistant speaks as flat prose directly on the
 * canvas, reading as the document, and the user's turns sit on top of it in
 * paper cards, reading as asides. The measure caps the assistant at 720px and
 * the user at 520px, which also stops a one-line reply stretching to a full
 * viewport width.
 */
export function ThreadTurn({ turn }: { turn: Turn }) {
  if (turn.role === 'user') {
    return (
      <article className="rl-turn rl-turn--user">
        <div className="rl-turn__body">
          {turn.paragraphs.map((text) => (
            <p key={text} className="rl-body">
              {text}
            </p>
          ))}
        </div>
      </article>
    );
  }

  /* No visible "GROUNDWORK" label. It used to sit above every assistant turn,
     which meant the same six letters in mono caps three or four times down a
     single column — and it was labelling something the layout already says.
     The asymmetry IS the speaker marker: flat prose on the canvas is the
     assistant, a right-aligned paper card is the user, and there is no third
     party. A label that repeats what the shape already states is the accessory
     to take off before leaving the house.

     The name survives for anyone not reading the shape: `aria-label` on the
     article gives the turn an accessible name without drawing anything. */
  return (
    <article className="rl-turn" aria-label="Groundwork">
      <div className="rl-turn__body">
        {turn.paragraphs.map((text) => (
          <p key={text} className="rl-body">
            {text}
          </p>
        ))}

        {turn.fragment ? <TurnFragment fragment={turn.fragment} /> : null}

        {turn.chips ? (
          <div className="flex flex-wrap gap-2">
            {turn.chips.map((chip) => (
              <span
                key={chip.label}
                className={`rl-chip${chip.tone && chip.tone !== 'neutral' ? ` rl-chip--${chip.tone}` : ''}`}
              >
                {chip.label}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}

/**
 * The pending state.
 *
 * Three dots on `--rl-accent` — the accent's live/active job, and the only
 * moment on this page it appears as a mark in the thread. It occupies a real
 * turn slot with a reserved 20px height, so the reply lands without the thread
 * jumping under the reader.
 */
export function ThreadPending() {
  return (
    <article className="rl-turn" aria-live="polite" aria-label="Groundwork is replying">
      <span className="rl-typing" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    </article>
  );
}
