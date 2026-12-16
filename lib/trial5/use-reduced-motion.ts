'use client';

import { useCallback, useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Whether the user has asked for reduced motion.
 *
 * **This exists because motion's own `useReducedMotion` reported `false` on
 * this page while `matchMedia('(prefers-reduced-motion: reduce)').matches` was
 * `true`.** Verified in the browser, not inferred: with the preference emulated,
 * the inspector panel was still 80px into its travel two frames after the
 * toggle — i.e. springing, exactly what the preference asks it not to do. The
 * library hook also samples once at mount via `useState`, so a preference
 * changed mid-session never reaches a mounted component.
 *
 * `useSyncExternalStore` fixes both halves: it subscribes to the query, so a
 * change during the session re-renders, and its separate server snapshot means
 * SSR renders the un-reduced markup and hydration corrects it without a
 * mismatch warning. Answering `false` on the server is the right default —
 * `matchMedia` does not exist there, and guessing "reduced" for everyone would
 * strip motion from the majority who never asked.
 *
 * Deliberately NOT a replacement for the `@media (prefers-reduced-motion)`
 * block in apple.css. CSS handles what CSS animates; this handles the springs,
 * which live in JavaScript and cannot be reached by a stylesheet at all.
 */
export function usePrefersReducedMotion(): boolean {
  const subscribe = useCallback((onChange: () => void) => {
    const query = window.matchMedia(QUERY);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
