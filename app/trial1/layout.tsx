import type { Metadata } from 'next';
import { Newsreader } from 'next/font/google';

/* Riley, loaded here rather than in `styles/globals.css`.
 *
 * Next only ships a nested layout's CSS on the routes beneath it, so this pair
 * costs every obsidian route nothing and touches no shared file — which is also
 * what lets /trial2 and /trial3 be built in parallel without three processes
 * editing one stylesheet.
 *
 * `layer(components)` is not optional. Unlayered, `.rl-card { margin: 0 }` beats
 * every Tailwind spacing utility on the same element regardless of specificity,
 * with no error and a page that still looks plausible. The layer names are
 * already declared by Tailwind via `globals.css`, so these slot into the
 * existing order rather than starting a new one. */
import '@/styles/trial1/tokens.css';
import '@/styles/trial1/riley.css';

/* The document voice, and the ONLY reason a third face exists on this route.
 *
 * The right pane is a brief being drafted, not a settings panel, and setting it
 * in the same UI sans as the buttons around it is what made it read as a recap.
 * Newsreader is a text serif — low contrast, sturdy at 17–19px — so it carries
 * the brief's prose and its open questions while Geist keeps every control,
 * label and thread turn. Two voices, one boundary: document versus interface.
 *
 * Loaded here for the same reason the stylesheets are. `next/font` scopes the
 * request to the routes under this layout, so no obsidian route pays for it,
 * and the root layout's comment about "no third face" still holds where it was
 * written — this is /trial1's face, not the app's.
 *
 * `display: 'swap'` and a variable, not a className: the class would have to
 * land on an element, and this layout renders no element (see below). */
const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-newsreader',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Define — trial 1',
  description: 'Workspace layout trial: chat history, conversation, and the brief being drafted.',
};

export default function Trial1Layout({ children }: { children: React.ReactNode }) {
  /* `display: contents` (via .rl-fonts) rather than a plain wrapper. The font
     variable has to sit on an ancestor of `.rl-app`, but `.rl-app` is a
     100dvh grid and any real box around it is one more thing that can pick up
     a stray margin and push it off screen. `display: contents` removes the box
     from layout entirely while custom properties still inherit through it. */
  return <div className={`${newsreader.variable} rl-fonts`}>{children}</div>;
}
