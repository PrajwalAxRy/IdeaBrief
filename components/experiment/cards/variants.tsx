import type { Brief } from '@/lib/content/experiment-cards';
import { ChevronDown } from 'lucide-react';

/**
 * Nine treatments of one brief card, one per design system.
 *
 * **They share a data shape, not a DOM shape.** Where two systems disagree
 * about what a card *is*, the variant follows its own system rather than a
 * common template — Obsidian and Audacity carry no shadow, Dark Luxury and Deep
 * Canopy carry no border, Audacious is a bento, Galley has no cards at all and
 * Card index puts its disclosures on tabs. Nine recolours of one component
 * would have answered nothing, so this file is deliberately repetitive.
 *
 * All nine are server components. The disclosures are native
 * `<details>`/`<summary>`, so the whole page has no client boundary and every
 * variant gets the correct keyboard and screen-reader behaviour for free.
 *
 * Every colour, size and leading below comes from `styles/experiment/cards.css`
 * — there is no `style={{}}` and no Tailwind colour class in this file. Tailwind
 * appears only for layout.
 */

type P = { brief: Brief };

const Chev = () => <ChevronDown size={15} aria-hidden="true" className="xc-chev" />;

/* -------------------------------------------------------------------------- */
/* 01 — Riley                                                                 */
/* -------------------------------------------------------------------------- */

export function RileyCards({ brief }: P) {
  return (
    <div className="xc-stack">
      <div className="ry-card ry-brief">
        <p className="ry-label">Brief</p>
        <p className="ry-statement">{brief.statement}</p>
      </div>

      <details className="ry-card">
        <summary className="ry-head">
          <span className="ry-label flex-1">Captured</span>
          <span className="ry-label">{brief.captured.length}</span>
          <Chev />
        </summary>
        <div className="ry-body">
          <dl className="ry-defs">
            {brief.captured.map((row) => (
              <div key={row.label} className="ry-def">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>

      {/* The accent's focal-point job, and the stack's only accent. */}
      <details className="ry-card ry-marked">
        <summary className="ry-head">
          <span className="ry-label flex-1">Open questions</span>
          <span className="ry-label">{brief.open.length}</span>
          <Chev />
        </summary>
        <div className="ry-body">
          {brief.open.map((q) => (
            <div key={q.question} className="ry-q">
              <p className="ry-q__q">{q.question}</p>
              <p className="ry-q__why">{q.why}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 02 — Obsidian                                                              */
/* -------------------------------------------------------------------------- */

export function ObsidianCards({ brief }: P) {
  return (
    <div className="xc-stack">
      <div className="os-card os-brief">
        <p className="os-label">Brief</p>
        <p className="os-statement">{brief.statement}</p>
      </div>

      {/* Blue marks THIS card, not the questions. Verification is one of the
          accent's three jobs; "we do not know yet" is none of them. */}
      <details className="os-card os-card--verified">
        <summary className="os-head">
          <span className="os-label flex-1">Captured</span>
          <span className="os-chip">Settled</span>
          <Chev />
        </summary>
        <div className="os-body">
          <dl>
            {brief.captured.map((row) => (
              <div key={row.label} className="os-def">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>

      <details className="os-card">
        <summary className="os-head">
          <span className="os-label flex-1">Open questions</span>
          <span className="os-label">{brief.open.length}</span>
          <Chev />
        </summary>
        <div className="os-body">
          {brief.open.map((q) => (
            <div key={q.question} className="os-q">
              <p className="os-q__q">{q.question}</p>
              <p className="os-q__why">{q.why}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03 — Audacity                                                              */
/* -------------------------------------------------------------------------- */

export function AudacityCards({ brief }: P) {
  return (
    <div className="xc-stack">
      <div className="ay-card">
        <div className="ay-strip">
          <p className="ay-label">Brief</p>
        </div>
        <div className="ay-brief">
          <p className="ay-statement">{brief.statement}</p>
        </div>
      </div>

      <details className="ay-card ay-card--verified">
        <summary className="ay-head">
          <span className="ay-label ay-accent-label flex-1">Captured · Settled</span>
          <Chev />
        </summary>
        <div className="ay-body">
          <dl>
            {brief.captured.map((row) => (
              <div key={row.label} className="ay-def">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>

      <details className="ay-card">
        <summary className="ay-head">
          <span className="ay-label flex-1">Open questions</span>
          <span className="ay-label">{brief.open.length}</span>
          <Chev />
        </summary>
        <div className="ay-body">
          {brief.open.map((q) => (
            <div key={q.question} className="ay-q">
              <p className="ay-q__q">{q.question}</p>
              <p className="ay-q__why">{q.why}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04 — Audacious                                                             */
/* -------------------------------------------------------------------------- */

export function AudaciousCards({ brief }: P) {
  return (
    <div className="xc-stack">
      {/* The bento: a tinted panel carrying a drawn fragment, prose below. The
          fragment is the brief writing itself — three settled lines and one
          still open, which is the argument the card is making. */}
      <div className="ad-card">
        <div className="ad-bento">
          <p className="ad-label">Brief</p>
          <div className="ad-frag mt-3" aria-hidden="true">
            <div className="ad-frag__row" />
            <div className="ad-frag__row" />
            <div className="ad-frag__row ad-frag__row--short" />
            <div className="ad-frag__row ad-frag__row--open" />
          </div>
        </div>
        <div className="ad-prose">
          <p className="ad-statement">{brief.statement}</p>
        </div>
      </div>

      <details className="ad-card">
        <summary className="ad-head">
          <span className="ad-label flex-1">Captured</span>
          <span className="ad-label">{brief.captured.length}</span>
          <Chev />
        </summary>
        <div className="ad-body">
          <dl className="ad-defs">
            {brief.captured.map((row) => (
              <div key={row.label} className="ad-def">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>

      {/* The one oversized numeral — audacity is a budget and this spends it. */}
      <details className="ad-card">
        <summary className="ad-head">
          <span className="ad-label flex-1">Open questions</span>
          <span className="ad-fig">{brief.open.length}</span>
          <Chev />
        </summary>
        <div className="ad-body">
          {brief.open.map((q) => (
            <div key={q.question} className="ad-q">
              <p className="ad-q__q">{q.question}</p>
              <p className="ad-q__why">{q.why}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 05 — Clean                                                                 */
/* -------------------------------------------------------------------------- */

export function CleanCards({ brief }: P) {
  return (
    <div className="xc-stack">
      <div className="cl-card cl-brief">
        <p className="cl-overline">Brief</p>
        <p className="cl-statement">{brief.statement}</p>
      </div>

      <details className="cl-card">
        <summary className="cl-head">
          <span className="cl-title">Captured</span>
          <span className="cl-count">{brief.captured.length}</span>
          <Chev />
        </summary>
        <div className="cl-body">
          <dl>
            {brief.captured.map((row) => (
              <div key={row.label} className="cl-row">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>

      <details className="cl-card">
        <summary className="cl-head">
          <span className="cl-title">Open questions</span>
          <span className="cl-count">{brief.open.length}</span>
          <Chev />
        </summary>
        <div className="cl-body">
          {brief.open.map((q) => (
            <div key={q.question} className="cl-q">
              <p className="cl-q__q">{q.question}</p>
              <p className="cl-q__why">{q.why}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 06 — Dark Luxury                                                           */
/* -------------------------------------------------------------------------- */

export function LuxuryCards({ brief }: P) {
  return (
    <div className="xc-stack">
      <div className="lx-card lx-brief">
        <p className="lx-label">[Brief]</p>
        {/* Contrast is colour, not weight: one weight throughout, and the words
            that carry the idea are bright while the rest recede. */}
        <p className="lx-statement">
          A follow-up layer for <span className="lx-bright">small design studios</span>: it watches
          invoices that have already been sent and{' '}
          <span className="lx-bright">chases the ones going quiet</span>, without replacing the
          books.
        </p>
        {/* A template literal, not JSX text. The system's metadata pattern uses
            `//` as its separator, and bare `//` in JSX children parses as a
            comment — the words after it disappear from the render with no
            error. Wrapping the whole string in an expression makes the slashes
            literal text. */}
        <p className="lx-meta">
          {`BRIEF 3F1C9 // CAPTURED: ${brief.captured.length} // OPEN: ${brief.open.length}`}
        </p>
      </div>

      <details className="lx-card">
        <summary className="lx-head">
          <span className="lx-label flex-1">[Captured]</span>
          <Chev />
        </summary>
        <div className="lx-body">
          <dl>
            {brief.captured.map((row) => (
              <div key={row.label} className="lx-row">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>

      {/* Featured via an amber ring, never a background change. */}
      <details className="lx-card lx-card--featured">
        <summary className="lx-head">
          <span className="lx-label flex-1">[Open questions]</span>
          <Chev />
        </summary>
        <div className="lx-body">
          {brief.open.map((q) => (
            <div key={q.question} className="lx-q">
              <p className="lx-q__q">{q.question}</p>
              <p className="lx-q__why">{q.why}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 07 — Deep Canopy                                                           */
/* -------------------------------------------------------------------------- */

export function CanopyCards({ brief }: P) {
  return (
    <div className="xc-stack">
      <div className="dc-card dc-brief">
        <p className="dc-label">Brief</p>
        {/* Weight 300 at lead size. The gap against the 600 of the card titles
            below is the system's headline device, scaled to a card. */}
        <p className="dc-statement">{brief.statement}</p>
      </div>

      <details className="dc-card">
        <summary className="dc-head">
          <span className="dc-title">Captured</span>
          <span className="dc-pill">{brief.captured.length}</span>
          <Chev />
        </summary>
        <dl className="dc-well">
          {brief.captured.map((row) => (
            <div key={row.label} className="dc-row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </details>

      <details className="dc-card">
        <summary className="dc-head">
          <span className="dc-title">Open questions</span>
          <span className="dc-pill">{brief.open.length}</span>
          <Chev />
        </summary>
        <div className="dc-body">
          {brief.open.map((q) => (
            <div key={q.question} className="dc-q">
              <p className="dc-q__q">{q.question}</p>
              <p className="dc-q__why">{q.why}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 10 — Conservatory (Deep Canopy, re-tuned for light)                        */
/* -------------------------------------------------------------------------- */

export function ConservatoryCards({ brief }: P) {
  return (
    <div className="xc-stack">
      <div className="cs-card cs-brief">
        <p className="cs-label">Brief</p>
        {/* Weight 300 against the 600 of the titles below — the dark system's
            headline device, kept rather than thickened for the light ground. */}
        <p className="cs-statement">{brief.statement}</p>
      </div>

      <details className="cs-card">
        <summary className="cs-head">
          <span className="cs-title">Captured</span>
          <span className="cs-pill">{brief.captured.length}</span>
          <ChevronDown size={15} aria-hidden="true" className="xc-chev cs-chev" />
        </summary>
        {/* The well: darker than the card, the same direction as the dark
            version, where it is darker than the card too. */}
        <dl className="cs-well">
          {brief.captured.map((row) => (
            <div key={row.label} className="cs-row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </details>

      <details className="cs-card">
        <summary className="cs-head">
          <span className="cs-title">Open questions</span>
          <span className="cs-pill">{brief.open.length}</span>
          <ChevronDown size={15} aria-hidden="true" className="xc-chev cs-chev" />
        </summary>
        <div className="cs-body">
          {brief.open.map((q) => (
            <div key={q.question} className="cs-q">
              <p className="cs-q__q">{q.question}</p>
              <p className="cs-q__why">{q.why}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 08 — Galley                                                                */
/* -------------------------------------------------------------------------- */

export function GalleyCards({ brief }: P) {
  return (
    <div className="xc-stack">
      {/* One sheet, not three cards. The margin rule runs its full height and
          the queries hang in that margin — which is the entire idea. */}
      <div className="gl-sheet">
        <div className="gl-block">
          <span className="gl-margin">Brief</span>
          <p className="gl-statement">{brief.statement}</p>
        </div>

        <details className="gl-block">
          <summary className="gl-head">
            <span className="gl-title">Captured</span>
            <span className="gl-rule-dots" />
            <span className="gl-count">{brief.captured.length}</span>
            <Chev />
          </summary>
          <dl className="mt-2">
            {brief.captured.map((row) => (
              <div key={row.label} className="gl-entry">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </details>

        <details className="gl-block">
          <summary className="gl-head">
            <span className="gl-title">Queries</span>
            <span className="gl-rule-dots" />
            <span className="gl-count">{brief.open.length}</span>
            <Chev />
          </summary>
          <div className="mt-2">
            {brief.open.map((q, i) => (
              <div key={q.question} className="gl-q">
                {/* The mark hangs outside the text block, in the margin. */}
                <span className="gl-q__mark" aria-hidden="true">
                  Q{i + 1}
                </span>
                <p className="gl-q__q">{q.question}</p>
                <p className="gl-q__why">{q.why}</p>
              </div>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 09 — Card index                                                            */
/* -------------------------------------------------------------------------- */

export function IndexCards({ brief }: P) {
  return (
    <div className="xc-stack ix-stack">
      <div className="ix-card">
        <div className="ix-card__inner">
          <div className="ix-rule-top" />
          <p className="ix-label">Brief</p>
          {/* The prose sits ON the rules, not above them — the line-height and
              the gradient period are the same 24px. */}
          <div className="ix-ruled">
            <p className="ix-statement">{brief.statement}</p>
          </div>
        </div>
      </div>

      <details className="ix-card ix-file">
        <summary className="ix-tab ix-tab--1">
          Captured · {brief.captured.length}
          <Chev />
        </summary>
        <div className="ix-body">
          <dl>
            {brief.captured.map((row) => (
              <div key={row.label} className="ix-entry">
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>

      <details className="ix-card ix-file">
        <summary className="ix-tab ix-tab--2">
          Open · {brief.open.length}
          <Chev />
        </summary>
        <div className="ix-body">
          {brief.open.map((q) => (
            <div key={q.question} className="ix-q">
              <p className="ix-q__q">{q.question}</p>
              <p className="ix-q__why">{q.why}</p>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
