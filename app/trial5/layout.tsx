import type { Metadata } from 'next';

/* Apple, loaded here rather than in `styles/globals.css`.
 *
 * Next only ships a nested layout's CSS on the routes beneath it, so this pair
 * costs every obsidian route nothing and touches no shared file — the same
 * arrangement /trial1 uses, which is what lets the trials be built in parallel
 * without several processes editing one stylesheet.
 *
 * `layer(components)` is not optional. Unlayered, `.ap-card { margin: 0 }` beats
 * every Tailwind spacing utility on the same element regardless of specificity,
 * with no error and a page that still looks plausible. The layer names are
 * already declared by Tailwind via `globals.css`, so these slot into the
 * existing order rather than starting a new one. */
import '@/styles/trial5/tokens.css';
import '@/styles/trial5/apple.css';

/* NO `next/font` CALL, and its absence is a decision rather than an omission.
 *
 * /trial1 loads Geist and Newsreader; this route loads nothing. Apple §15:
 * "Default to the platform's system font before a custom face; it already ships
 * optical sizing, tracking tables, and legibility tuning. Override only with a
 * reason." There is no reason here — the page is an application, not a piece of
 * publishing, and the system face is the one the rest of the user's windows are
 * set in. `--ap-font` resolves to SF Pro on macOS and Segoe UI Variable on
 * Windows, both of which bring their own optical sizing, which is the point.
 *
 * The visible consequence is that /trial5 renders its first frame with the
 * final type. There is no swap, no reflow, and no font request on the critical
 * path. */

export const metadata: Metadata = {
  title: 'Define — trial 5',
  description:
    'The Define workspace redrawn under Apple design: system type, translucent materials, and gesture-driven springs.',
};

export default function Trial5Layout({ children }: { children: React.ReactNode }) {
  return children;
}
