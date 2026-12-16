import type { Summary } from '@/lib/content/trial1';
import { ChevronDown } from 'lucide-react';

/**
 * The brief, as three cards resting on the canvas beside the conversation.
 *
 * **This replaces the summary pane, and "pane" is the part that changed.** The
 * old version was a `--rl-paper` column with a left border, a sticky header and
 * its own scrollbar — furniture, which made the brief read as a fifth region of
 * the application rather than as something belonging to the conversation that
 * produced it. The column survives so the thread can never run underneath the
 * cards, but every part of it that looked like a panel is gone.
 *
 * **The Brief card holds one thing:** the running summary of the idea as the
 * conversation has defined it so far. The coverage figure, the Settled list and
 * the "Validate opens…" note were all removed rather than moved.
 *
 * A server component. `<details>` gives the two disclosures their open/closed
 * behaviour natively, so there is no state here and no client boundary — see
 * `Disclosure` below.
 */

/**
 * One collapsible card.
 *
 * `<details>`/`<summary>` rather than a `useState` toggle. It is not only
 * cheaper — it arrives with the entire keyboard and screen-reader contract
 * already correct: the expanded state is announced, Enter and Space are bound,
 * and the head is in the tab order. Reproducing that by hand takes a button, an
 * `aria-expanded`, an `aria-controls` and a generated id, all written to
 * re-implement what the element does on its own.
 *
 * `marked` puts the accent rule on the card's left edge. It is passed rather
 * than assumed because exactly one card in the stack may carry it.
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
    <details className="rl-card rl-lift rl-disc">
      <summary className="rl-disc__head">
        {/* Sans at 20/600, not the mono metadata layer. "Captured" and "Open
            questions" are words a reader says out loud, and this 600 is the
            weight the statement's 300 is measured against — the gap is the
            system's headline device scaled down to a card. */}
        <span className="rl-disc__title flex-1">{title}</span>
        {/* The count is what makes a closed card worth having: it says whether
            there is anything inside before you spend a click finding out. */}
        <span className="rl-pill">{count}</span>
        <ChevronDown size={15} aria-hidden="true" className="rl-disc__chevron" />
      </summary>

      <div className="rl-disc__body">{children}</div>
    </details>
  );
}

export function BriefStack({ summary }: { summary: Summary }) {
  return (
    <aside className="rl-stack" aria-label="The brief">
      <div className="rl-card rl-lift rl-brief">
        {/* The label is the accent's link/active job — Conservatory's one
            recurring mono-in-accent object, and the thing that tells you which
            card you are looking at before you read a word of it. */}
        <p className="rl-meta rl-accent-text rl-brief__label">Brief</p>
        {/* The artifact itself, at weight 300 against the 600 of the titles
            below. That gap is the document voice; there is no second face. */}
        <p className="rl-doc">{summary.statement}</p>
      </div>

      <Disclosure title="Captured" count={summary.captured.length}>
        {/* The same row treatment the conversation uses when a fact lands in
            the thread. They are the same facts; drawing them two ways would
            make one object look like two. */}
        <dl className="rl-defs">
          {summary.captured.map((row) => (
            <div key={row.label} className="rl-def">
              <dt className="rl-meta-sm rl-on-tint rl-def__key">{row.label}</dt>
              <dd className="rl-xs">{row.value}</dd>
            </div>
          ))}
        </dl>
      </Disclosure>

      <Disclosure title="Open questions" count={summary.open.length}>
        {summary.open.map((item) => (
          <div key={item.question} className="rl-question">
            <p className="rl-doc-sub">{item.question}</p>
            <p className="rl-xs rl-question__why">{item.why}</p>
          </div>
        ))}
      </Disclosure>
    </aside>
  );
}
