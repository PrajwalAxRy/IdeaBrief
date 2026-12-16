import { STAGES } from '@/lib/content/trial1';

/**
 * Define · Validate · Roadmap.
 *
 * **Peers, not steps.** No ordinals, no connectors, no arrow between the three.
 * Someone on Roadmap should feel they can drop back into Define without undoing
 * anything, and a numbered stepper asserts the opposite structurally — which
 * beats any copy that says otherwise. A segmented control is the native
 * primitive for exactly that shape: equal siblings, one of them current.
 *
 * The current segment is carried by an elevated thumb, not by a blue fill.
 * Apple's §16 rule about consistency cuts both ways here: blue is what you press
 * or what is live, and "the tab you are already on" is neither.
 *
 * `aria-disabled` rather than `disabled` on the two unbuilt stages. A disabled
 * button is dropped from the tab order and, in some combinations, from the
 * accessibility tree — which would leave a screen-reader user unable to learn
 * that Validate and Roadmap exist at all, and their existence is most of what
 * this control communicates. §16 again: never trap the user, and always answer
 * "where can I go from here".
 *
 * A server component: the current stage is a prop and the other two are inert,
 * so there is nothing to hydrate.
 */
export function Segmented({ current }: { current: string }) {
  return (
    <nav aria-label="Stage" className="flex justify-center">
      <div className="ap-seg">
        {STAGES.map((stage) => {
          const isCurrent = stage.id === current;

          return (
            <button
              key={stage.id}
              type="button"
              className="ap-seg__item"
              aria-current={isCurrent ? 'page' : undefined}
              aria-disabled={stage.available ? undefined : 'true'}
              title={stage.available ? undefined : `${stage.label} is not built yet`}
            >
              {stage.label}
              <span className="ap-seg__flag">{stage.flag}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
