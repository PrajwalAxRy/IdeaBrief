import {
  AudaciousCards,
  AudacityCards,
  CanopyCards,
  CleanCards,
  ConservatoryCards,
  GalleyCards,
  IndexCards,
  LuxuryCards,
  ObsidianCards,
  RileyCards,
} from '@/components/experiment/cards/variants';
import { BRIEF, VARIANTS } from '@/lib/content/experiment-cards';
import type { ReactNode } from 'react';

/**
 * `/experiment/cards` — nine treatments of the brief card, one per design
 * system, rendered from the same content.
 *
 * **Throwaway, and deliberately NOT `/experiment`.** That route is live and
 * compares two candidate replacements for pillar 03 on the landing page; it is
 * referenced by name from several docstrings. This is a sibling underneath it.
 * When a treatment is chosen, it moves into `components/trial1/` (or wherever
 * the card ships), its recipes move into that surface's stylesheet under the
 * right prefix, and this whole directory plus `styles/experiment/cards.css`,
 * `lib/content/experiment-cards.ts` and the eight losing variants are deleted.
 *
 * **A server component with no client boundary anywhere beneath it.** Every
 * disclosure is a native `<details>`, so nine interactive card stacks cost zero
 * JavaScript — and each gets the correct keyboard and screen-reader behaviour
 * without a line of it.
 *
 * **The chrome is the root app's system (Obsidian) and is deliberately quiet.**
 * A frame with a point of view would bias the comparison toward whichever
 * variant happened to agree with it.
 */

const STAGES: Record<string, ReactNode> = {
  riley: <RileyCards brief={BRIEF} />,
  obsidian: <ObsidianCards brief={BRIEF} />,
  audacity: <AudacityCards brief={BRIEF} />,
  audacious: <AudaciousCards brief={BRIEF} />,
  clean: <CleanCards brief={BRIEF} />,
  luxury: <LuxuryCards brief={BRIEF} />,
  canopy: <CanopyCards brief={BRIEF} />,
  conservatory: <ConservatoryCards brief={BRIEF} />,
  galley: <GalleyCards brief={BRIEF} />,
  'card-index': <IndexCards brief={BRIEF} />,
};

export default function CardVariantsPage() {
  return (
    <main className="xc-page">
      <div className="xc-shell">
        <header className="xc-lede">
          <p className="ob-meta">Experiment · card treatments</p>
          <h1 className="ob-h2">Ten ways to draw the same brief.</h1>
          <p className="ob-body">
            One brief, one set of captured facts, three open questions — rendered once per design
            system. Each specimen sits on the ground its own system specifies, because half of these
            systems are built around their ground. Every stack is the same width, so a variant that
            reads better has not simply been given more room.
          </p>
          <p className="ob-sm">
            Open both disclosures on a variant before judging it. Two of the ten are marked
            superseded — they are here as specimens and the repo&rsquo;s own instructions rule them
            out for new work.
          </p>
        </header>

        <div className="xc-grid">
          {VARIANTS.map((v) => (
            <section key={v.id} className="xc-tile" aria-labelledby={`v-${v.id}`}>
              <div className="xc-tile__head">
                <span className="ob-meta xc-tile__n">{v.n}</span>
                <div className="min-w-0 flex-1">
                  <h2 id={`v-${v.id}`} className="ob-sub">
                    {v.name}
                  </h2>
                  <p className="ob-meta-sm mt-1">{v.skill}</p>
                  <p className="ob-sm mt-2">{v.premise}</p>
                </div>
                {v.superseded ? <span className="ob-meta-xs xc-flag">Superseded</span> : null}
              </div>

              <div className={`xc-stage xc-${v.id}`}>{STAGES[v.id]}</div>

              <div className="xc-tile__tells">
                {v.tells.map((tell) => (
                  <p key={tell} className="ob-xs xc-tile__tell">
                    {tell}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
