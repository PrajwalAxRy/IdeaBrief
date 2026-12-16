import { Workspace } from '@/components/trial5/workspace';

/**
 * /trial5 — the Define workspace, redrawn under `apple-design`.
 *
 * Same content and same three regions as /trial1: previous chats on the left,
 * the conversation in the middle, the brief on the right. What changed is the
 * foundation underneath them.
 *
 * - **Chrome is material, not furniture.** The toolbar and the sidebar are
 *   translucent layers with the thread passing underneath, and the boundary
 *   where they meet content is a scroll edge fade rather than a 1px divider
 *   (skill §12). /trial1 carves its layout with hairlines; this does it with
 *   depth.
 * - **Type is the system face at its own sizes**, with tracking that changes
 *   per size — negative through the titles, positive under 13px (§15). One
 *   `letter-spacing` for the whole page is wrong somewhere by definition.
 * - **Anything a pointer can grab is a spring**, not a transition. The brief
 *   panel can be dragged, flicked away, caught mid-flight and thrown back
 *   (§2–§6). Everything else — hover, press, focus — stays CSS, because none
 *   of it is grabbable.
 *
 * A server component. `Workspace` arrives as an already-server-rendered
 * subtree; its `'use client'` marks where its own code runs, not where server
 * rendering stops.
 */
export default function Trial5Page() {
  return <Workspace />;
}
