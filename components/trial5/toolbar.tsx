import { Segmented } from '@/components/trial5/segmented';

/**
 * The floating toolbar.
 *
 * It is a translucent layer over the conversation, not a bar above it: the
 * thread scrolls underneath and the boundary between them is the canvas's
 * scroll edge fade, not a hairline (§12). A hard 1px divider under floating
 * chrome is visible whether or not anything is behind it, which is exactly the
 * information it fails to carry.
 *
 * Three columns, and the title sits in the centre one so it stays centred in
 * the window regardless of what the trailing controls weigh — the same reason
 * a native titlebar does it. §16, familiarity.
 *
 * A server component: everything here is static, and the segmented control is
 * three peers with no state of its own.
 */
export function Toolbar({ title }: { title: string }) {
  return (
    <header className="ap-toolbar">
      <div className="min-w-0">
        {/* The document's name, and nothing beside it. A turn count sat here in
            an earlier pass: it counts messages, which is how the system thinks
            about a conversation and not how anyone having one does. */}
        <h1 className="ap-toolbar__title">{title}</h1>
      </div>

      <Segmented current="define" />

      <div className="ap-toolbar__trailing">
        <span className="ap-chip">Saved 14:22</span>
        <button type="button" className="ap-btn ap-btn--plain">
          Share
        </button>
      </div>
    </header>
  );
}
