/**
 * `/experiment/cards` — the one brief every card variant renders.
 *
 * **Experiment-only.** This file exists so the comparison page can hold ten
 * treatments of the *same* content, the same arrangement `/experiment` has with
 * `lib/content/roadmap-experiment.ts`. It deliberately does not import from
 * `lib/content/trial1.ts`: a throwaway route reaching into another throwaway
 * route's content couples two things that are both meant to be deletable, and
 * the day trial1's copy changes is the day this page stops being a fair test.
 *
 * The point of the page is to compare *treatments*, so the content is fixed and
 * every variant gets exactly these words and exactly these counts. A variant
 * that reads better because it was given shorter copy has not won anything.
 */

export type Brief = {
  /** One or two sentences. The running summary of the idea. */
  statement: string;
  captured: { label: string; value: string }[];
  open: { question: string; why: string }[];
};

export const BRIEF: Brief = {
  statement:
    'A follow-up layer for small design studios: it watches invoices that have already been sent and chases the ones going quiet, without replacing the books.',
  captured: [
    { label: 'Problem', value: 'Sent invoices go unchased for weeks' },
    { label: 'Who', value: '5–15 person project-based studios' },
    { label: 'Trigger', value: 'Milestone ships, attention moves on' },
    { label: 'Shape', value: 'Sits on top of existing accounting' },
  ],
  open: [
    {
      question: 'What do studios do about this today?',
      why: 'If a calendar reminder mostly works, the problem is thinner than it looks.',
    },
    {
      question: 'Does anyone pay to be chased less?',
      why: 'No evidence either way yet. Willingness to pay is unestablished.',
    },
    {
      question: 'Who owns the relationship — owner or account manager?',
      why: 'Changes who the product talks to and what tone it can take.',
    },
  ],
};

export type VariantMeta = {
  id: string;
  n: string;
  name: string;
  skill: string;
  /** One line on what this system is. */
  premise: string;
  /** The two or three decisions that make this variant that system and not another. */
  tells: string[];
  /** Set when the repo's own instructions say not to use this system for new work. */
  superseded?: boolean;
};

export const VARIANTS: VariantMeta[] = [
  {
    id: 'riley',
    n: '01',
    name: 'Riley',
    skill: 'riley-design',
    premise: 'Warm paper, surfaces that step rather than divide, near-black action.',
    tells: [
      'Card is paper on canvas with a hairline and a warm-tinted lift',
      'Accent marks the open questions; it is never a button',
      'Radii 16px, one notch softer than its successor',
    ],
  },
  {
    id: 'obsidian',
    n: '02',
    name: 'Obsidian',
    skill: 'obsidian-design',
    premise: 'Near-black canvas carved entirely by 1px hairlines. No shadows, anywhere.',
    tells: [
      'Blue marks the captured facts — verification, one of its three jobs',
      'Open questions stay neutral: an unknown is not an action or a live state',
      'Weight 400 at every size; mono metadata at +0.10em',
    ],
  },
  {
    id: 'audacity',
    n: '03',
    name: 'Audacity',
    skill: 'audacity_obs',
    premise: 'Obsidian inverted onto warm paper. Same bones, re-tuned rather than lightened.',
    tells: [
      'Burnt orange, not bright — one token does text, fill and rule',
      'No shadows: elevation is a surface step the hairline then confirms',
      'The card sits one tier off its ground or the hairline has nothing to confirm',
    ],
  },
  {
    id: 'audacious',
    n: '04',
    name: 'Audacious',
    skill: 'audacious-design',
    premise: 'Riley with the ambition moved into one place. Bento is the house unit.',
    tells: [
      'The brief is a bento: tinted panel holding a drawn fragment, prose below',
      'Radii tightened to 14px — assured rather than friendly',
      'One oversized figure numeral; the count is the page’s one loud thing',
    ],
  },
  {
    id: 'clean',
    n: '05',
    name: 'Clean',
    skill: 'clean-design',
    premise: 'Editorial SaaS. Pure white, whitespace-first, one near-black accent.',
    tells: [
      'DM Sans body against Geist headings — the skill’s named pairing',
      'Overline labels, 8px spacing grid, barely-there two-layer shadow',
      'Hover lifts the card 2px; accent is near-black, not a hue',
    ],
  },
  {
    id: 'luxury',
    n: '06',
    name: 'Dark Luxury',
    skill: 'dark-luxury-design',
    premise: 'Warm near-black with a gold accent, grain, and always-visible glow.',
    tells: [
      'Cards carry NO border — an inset top highlight plus a deep shadow',
      '[Bracket] labels in mono; headline contrast is colour, not weight',
      'Grain overlay at 4%, and a single amber-ringed focal card',
    ],
    superseded: true,
  },
  {
    id: 'canopy',
    n: '07',
    name: 'Deep Canopy',
    skill: 'deep-canopy-design',
    premise: 'Forest-green ground, cold-white type, one light-blue accent.',
    tells: [
      'Inter Tight at weight 800 against weight 300 — the gap is the point',
      'Surface lightness carries elevation; borders are a last resort',
      'IBM Plex Mono for the metadata layer only',
    ],
    superseded: true,
  },
  {
    id: 'conservatory',
    n: '08',
    name: 'Conservatory',
    skill: 'deep-canopy-design → light',
    premise:
      '07 re-tuned for a light ground. Cool green, where every other light system here is warm.',
    tells: [
      'Card lighter than the page, well darker than the card — the same direction as 07',
      'Accent deepened to survive white; the inset top highlight is gone, not inverted',
      'The 300-against-600 weight gap and the green-tinted neutrals both carry over',
    ],
  },
  {
    id: 'galley',
    n: '09',
    name: 'Galley',
    skill: 'frontend-design',
    premise: 'The brief as a typeset proof, with its open questions as editor’s marginalia.',
    tells: [
      'Questions hang in a real margin, indented past the text block',
      'Newsreader throughout — this is a document, not an interface',
      'No card borders: the paper edge and the margin rule carry the structure',
    ],
  },
  {
    id: 'card-index',
    n: '10',
    name: 'Card index',
    skill: 'frontend-design',
    premise: 'A filing card. Ruled stock, a typed brief, and tabbed dividers behind it.',
    tells: [
      'Courier Prime — the brief reads as typed, because a draft is',
      'Ruled baselines the prose actually sits on, not decoration',
      'The disclosures are tabs on the card edge, not rows in a stack',
    ],
  },
];
