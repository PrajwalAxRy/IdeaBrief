import type { Metadata } from 'next';
import {
  Courier_Prime,
  DM_Sans,
  IBM_Plex_Mono,
  Inter,
  Inter_Tight,
  JetBrains_Mono,
  Newsreader,
} from 'next/font/google';

/* Nine card treatments, nine type systems.
 *
 * SEVEN EXTRA FAMILIES ON ONE ROUTE, AND EACH IS LOAD-BEARING. Every face here
 * is named by the skill whose variant uses it — Clean specifies DM Sans and
 * bans system-ui, Deep Canopy specifies Inter Tight and IBM Plex Mono, Dark
 * Luxury specifies Inter and JetBrains Mono. Substituting Geist everywhere
 * would make the page cheaper and worthless: the comparison is between design
 * systems, and a system rendered in the wrong face is not that system.
 *
 * It costs no other route anything. `next/font` scopes the requests to the
 * pages under this layout, which is the same argument `app/trial1/layout.tsx`
 * makes for its stylesheets, and this route is a throwaway comparison nothing
 * links to.
 *
 * Geist and Geist Mono are NOT loaded here — the root layout already puts them
 * on <html>, and the variants that use them (Riley, Obsidian, Audacity,
 * Audacious, and Clean's headings) read those variables. */
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--xc-f-dm', display: 'swap' });
const interTight = Inter_Tight({ subsets: ['latin'], variable: '--xc-f-tight', display: 'swap' });
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--xc-f-plex',
  display: 'swap',
});
const inter = Inter({ subsets: ['latin'], variable: '--xc-f-inter', display: 'swap' });
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--xc-f-jet', display: 'swap' });
const newsreader = Newsreader({ subsets: ['latin'], variable: '--xc-f-news', display: 'swap' });
const courier = Courier_Prime({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--xc-f-courier',
  display: 'swap',
});

/* `layer(components)` is not optional — unlayered, a `.xc-card { margin: 0 }`
 * beats every Tailwind spacing utility on the same element with no error and a
 * page that still looks plausible. See references/pitfalls.md §1. */
import '@/styles/experiment/cards.css';

export const metadata: Metadata = {
  title: 'Card variants — experiment',
  description: 'Nine treatments of the same brief card, one per design system.',
};

const FONTS = [
  dmSans.variable,
  interTight.variable,
  plexMono.variable,
  inter.variable,
  jetbrains.variable,
  newsreader.variable,
  courier.variable,
].join(' ');

export default function CardsLayout({ children }: { children: React.ReactNode }) {
  /* `display: contents` rather than a real box — the font variables have to sit
     on an ancestor, and a wrapper with a layout box is one more thing that can
     pick up a stray margin. Custom properties still inherit through it. */
  return <div className={`${FONTS} xc-fonts`}>{children}</div>;
}
