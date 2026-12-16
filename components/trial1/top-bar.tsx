import { StageSwitcher } from '@/components/trial1/stage-switcher';
import Link from 'next/link';

/**
 * The L-shaped chrome. The brand block sits in the top bar's first column,
 * which is `--rl-rail` wide and carries a right hairline, so its edge continues
 * straight down into the chat rail's border — the two read as one piece of
 * chrome wrapping the workspace rather than as a strip on top of three columns.
 *
 * The mark is near-black, not the accent. Rule 4: the accent has three jobs and
 * "being the logo" is not one of them.
 *
 * Two things borrowed from the landing nav, which is the same brand wearing
 * different clothes: the wordmark is a link home and its glyph turns on hover,
 * and the account control is a permanent bordered pill rather than a CTA. On
 * `/` that reasoning is written out at the `Sign In` call site — a filled
 * button there would sit beside the hero's primary and make two. Here the one
 * primary on screen is the composer's send control, so the same answer holds
 * for the same reason.
 *
 * What used to sit beside it — `Saved 14:22` — is gone. A timestamp that never
 * changes is set dressing, and the metadata layer is worth more when it only
 * carries things that move.
 */
export function TopBar() {
  return (
    <header className="rl-topbar">
      <Link href="/" className="rl-topbar__brand" aria-label="Groundwork — home">
        <span className="rl-topbar__mark" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <title>Groundwork</title>
            <path
              d="M1 9h10M3 6h6M5 3h2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className="rl-topbar__wordmark">Groundwork</span>
      </Link>

      {/* Mirrors .rl-main__inner's two-column grid, so the stage control lands
          over the conversation and the account control over the brief stack.
          Centring the control in the bar's own middle column instead — which
          is what it did — put it 129px right of the conversation it labels at
          1440px, close enough to centred to look intentional and wrong enough
          to feel off. */}
      <div className="rl-topbar__inner">
        <StageSwitcher current="define" />

        <div className="rl-topbar__account">
          <button type="button" className="rl-btn rl-btn--secondary rl-btn--sm">
            Sign In
          </button>
        </div>
      </div>
    </header>
  );
}
