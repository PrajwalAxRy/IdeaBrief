'use client';

import { COMPOSER_PLACEHOLDER } from '@/lib/content/trial1';
import { ArrowUp } from 'lucide-react';
import { useEffect, useRef } from 'react';

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled: boolean;
};

/**
 * The composer — the page's second floating material, and its one filled
 * control.
 *
 * It is `position: sticky` inside the thread's scroll region rather than a
 * fixed dock outside it, which is what lets the conversation pass *under* it
 * and gives the blur something to do (§12). A fixed bar over an opaque strip
 * would look the same standing still and be dead the moment you scroll.
 *
 * The focus ring lives on the shell via `:focus-within`, not on the textarea:
 * the field is borderless inside the shell, so a ring on the field alone draws
 * a rounded rectangle floating inside a second rounded rectangle. The
 * stylesheet also has to explicitly kill the field's own `:focus-visible`
 * outline, since the global rule would otherwise put it back.
 *
 * Send is the only blue fill on the page. Everything else — New idea, Settings,
 * the inspector's controls — is a grey fill or a plain button, which is what
 * keeps that budget honest.
 */
export function Composer({ value, onChange, onSend, disabled }: Props) {
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  /* Grow to fit, up to the max-height in the recipe. Reset to `auto` first —
     without that, scrollHeight is measured against the current height and the
     field can only ever get taller, never shrink back when text is deleted.

     Deliberately NOT debounced. §1: be vigilant about every latency on the
     input path; a 16ms-late resize is a field that lags its own text. */
  /* `value` is the trigger, not an input: the effect measures the DOM node
     rather than reading the prop, but it has to re-measure on every keystroke,
     so the dependency is load-bearing even though the body never names it. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: value is a re-measure trigger, not read
  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = `${field.scrollHeight}px`;
  }, [value]);

  const canSend = value.trim().length > 0 && !disabled;

  return (
    <div className="ap-dock">
      <div className="ap-composer">
        <textarea
          ref={fieldRef}
          rows={1}
          className="ap-composer__field"
          placeholder={COMPOSER_PLACEHOLDER}
          aria-label="Message"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              if (canSend) onSend();
            }
          }}
        />

        <button
          type="button"
          className="ap-btn ap-btn--send"
          aria-label="Send message"
          disabled={!canSend}
          onClick={onSend}
        >
          <ArrowUp size={17} aria-hidden="true" />
        </button>
      </div>

      {/* One job. This answers the question the control just raised — how do I
          send this — and stops. §16: direct and specific, and nothing else
          smuggled in beside it. */}
      <p className="ap-hint">Return to send · Shift + Return for a new line</p>
    </div>
  );
}
