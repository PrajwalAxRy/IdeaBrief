'use client';

import { BUCKETS, type Chat } from '@/lib/content/trial1';
import { SPRINGS, toMotionSpring } from '@/lib/trial5/fluid';
import { usePrefersReducedMotion } from '@/lib/trial5/use-reduced-motion';
import { Plus, Settings } from 'lucide-react';
import { motion } from 'motion/react';

type Props = {
  chats: Chat[];
  activeId: string;
  onSelect: (id: string) => void;
};

/**
 * Previous chats, grouped by recency, on the heavier of the page's two
 * materials.
 *
 * **Rows, not cards.** Fourteen bordered cards in a 272px column turns a
 * sidebar into a ladder and puts more edges on screen than content. Each row is
 * transparent, takes a quiet fill on hover, and the selected one is marked by a
 * capsule that lives *behind* the rows rather than on them.
 *
 * **The selection slides, and that is the one spring in this file.** It is a
 * shared-layout animation: one element with a stable `layoutId`, rendered
 * inside whichever row is current, which motion then animates between the two
 * positions. The alternative — a background that switches off one row and on
 * another — is two instantaneous events the eye has to connect for itself.
 * Moving it says "this is the same selection, now here", which is §7's spatial
 * consistency at the smallest scale the page has.
 *
 * It is critically damped (`SPRINGS.settle`, damping 1.0). No bounce: clicking
 * a row carries no momentum for an overshoot to express, and §4 is explicit
 * that overshoot has to be earned by a gesture that had velocity in it.
 *
 * `usePrefersReducedMotion` turns the travel off rather than the marker. Under
 * a reduced-motion preference the capsule cross-fades into place — still
 * visible, still the same object, just not moving through space (§14: reduced
 * motion is a gentler equivalent, not the absence of feedback). The hook is
 * ours rather than motion's; see `lib/trial5/use-reduced-motion.ts` for the
 * reason, which was measured rather than assumed.
 */
export function Sidebar({ chats, activeId, onSelect }: Props) {
  const reduced = usePrefersReducedMotion();

  return (
    <aside className="ap-sidebar" aria-label="Previous chats">
      <div className="ap-sidebar__head">
        <span className="ap-sidebar__mark" aria-hidden="true">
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
        <span className="ap-sidebar__wordmark">Groundwork</span>
      </div>

      <div className="ap-sidebar__body">
        <button type="button" className="ap-btn w-full">
          <Plus size={14} aria-hidden="true" />
          New idea
        </button>

        {BUCKETS.map((bucket) => {
          const inBucket = chats.filter((chat) => chat.bucket === bucket);
          if (inBucket.length === 0) return null;

          return (
            <div key={bucket} className="ap-group">
              {/* Specific, not an umbrella (§16): "Today" and "Last 7 days"
                  say what is under them. "Recent" would not. */}
              <p className="ap-group__label">{bucket}</p>

              <ul className="flex flex-col gap-px">
                {inBucket.map((chat) => {
                  const isActive = chat.id === activeId;

                  return (
                    <li key={chat.id} className="ap-row-wrap">
                      {isActive ? (
                        <motion.span
                          layoutId="ap-sidebar-selection"
                          className="ap-row__selection"
                          aria-hidden="true"
                          transition={reduced ? { duration: 0 } : toMotionSpring(SPRINGS.settle)}
                        />
                      ) : null}

                      <button
                        type="button"
                        className="ap-row"
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => onSelect(chat.id)}
                      >
                        <span className="ap-row__title">{chat.title}</span>
                        <span className="ap-row__meta">
                          <span className="ap-count">
                            {chat.summary.coverage.answered}/{chat.summary.coverage.total}
                          </span>
                          {chat.updated}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="ap-sidebar__foot">
        <button type="button" className="ap-btn ap-btn--quiet">
          <Settings size={14} aria-hidden="true" />
          Settings
        </button>
      </div>
    </aside>
  );
}
