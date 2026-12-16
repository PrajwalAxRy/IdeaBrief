'use client';

import { Composer } from '@/components/trial5/composer';
import { Inspector } from '@/components/trial5/inspector';
import { Sidebar } from '@/components/trial5/sidebar';
import { ThreadPending, ThreadTurn } from '@/components/trial5/thread';
import { Toolbar } from '@/components/trial5/toolbar';
import { CHATS, DEFAULT_CHAT_ID, SCRIPTED_REPLY, type Turn } from '@/lib/content/trial1';
import { useEffect, useRef, useState } from 'react';

/** How long the scripted reply pretends to think. */
const REPLY_DELAY_MS = 900;

/**
 * The three regions and the state they share.
 *
 * This is the page's client boundary, drawn here rather than further down
 * because the sidebar, the toolbar and the inspector all read one piece of
 * state — which chat is open. Pushing the boundary to the leaves would mean
 * either a context or three islands re-deriving the same thing, both of which
 * cost more than the one `useState` they avoid.
 *
 * Nothing streams and nothing is generated: sending appends the typed text and
 * then a fixture on a `setTimeout`, the same shape as the research run in the
 * main app (CLAUDE.md, "The three seams"). The content is /trial1's, unchanged
 * and unforked — this trial is a redesign of the same screen, and duplicating
 * the copy would let the two drift into being two different products.
 */
export function Workspace() {
  const [activeId, setActiveId] = useState(DEFAULT_CHAT_ID);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  /** Turns added during this session, keyed by chat. The fixture is untouched. */
  const [appended, setAppended] = useState<Record<string, Turn[]>>({});
  /** Whether the canvas has scrolled at all — drives the scroll edge effect. */
  const [scrolled, setScrolled] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const chat = CHATS.find((candidate) => candidate.id === activeId) ?? CHATS[0];
  const added = appended[chat.id] ?? [];
  const turns = [...chat.turns, ...added];

  /* Pin to the newest turn on send, on reply, and on switching chat. Switching
     is the one people forget: without `activeId` in the deps you land halfway
     up a conversation you have never seen. */
  /* All three deps are triggers rather than inputs — the effect reads the DOM
     node, not them. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: deps are scroll triggers, not read
  useEffect(() => {
    const pane = canvasRef.current;
    if (!pane) return;
    pane.scrollTop = pane.scrollHeight;
  }, [turns.length, pending, activeId]);

  /* A reply in flight when the component unmounts would fire into nothing and
     warn. Clearing on unmount is the whole fix. */
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handleSend() {
    const text = draft.trim();
    if (!text || pending) return;

    const userTurn: Turn = {
      id: `local-${chat.id}-${turns.length}`,
      role: 'user',
      paragraphs: [text],
    };

    setAppended((current) => ({
      ...current,
      [chat.id]: [...(current[chat.id] ?? []), userTurn],
    }));
    setDraft('');
    setPending(true);

    timerRef.current = setTimeout(() => {
      setAppended((current) => ({
        ...current,
        [chat.id]: [
          ...(current[chat.id] ?? []),
          { ...SCRIPTED_REPLY, id: `reply-${chat.id}-${turns.length}` },
        ],
      }));
      setPending(false);
    }, REPLY_DELAY_MS);
  }

  return (
    <div className="ap-app">
      <Sidebar
        chats={CHATS}
        activeId={chat.id}
        onSelect={(id) => {
          if (timerRef.current) clearTimeout(timerRef.current);
          setPending(false);
          setActiveId(id);
        }}
      />

      <div className="ap-shell">
        <Toolbar title={chat.title} />

        {/* The scroll edge effect is applied only once something is actually
            behind the toolbar. A permanent fade at the top of a canvas that has
            not moved is a gradient pretending to be a boundary; this way the
            separation appears for the reason it exists and disappears when that
            reason does (§12). */}
        <div
          ref={canvasRef}
          className={`ap-canvas${scrolled ? ' ap-canvas--masked' : ''}`}
          onScroll={(event) => {
            const next = event.currentTarget.scrollTop > 2;
            /* Guarded: `onScroll` fires per frame during a scroll, and setting
               a boolean to the value it already holds still costs a render
               pass. §1 — be vigilant about every latency on the input path. */
            if (next !== scrolled) setScrolled(next);
          }}
        >
          <div className="ap-canvas__inner">
            <div className="ap-thread">
              {turns.map((turn) => (
                <ThreadTurn
                  key={turn.id}
                  turn={turn}
                  /* Only a turn that arrived while you were watching animates.
                     Replaying the whole conversation on every chat switch would
                     make the history feel like it was being written now, which
                     is a lie about what happened. */
                  isNew={added.some((candidate) => candidate.id === turn.id)}
                />
              ))}

              {pending ? <ThreadPending /> : null}
            </div>

            <Composer value={draft} onChange={setDraft} onSend={handleSend} disabled={pending} />
          </div>
        </div>

        {/* Deliberately NOT keyed on the chat. A `key` here would remount the
            panel on every switch, which means a brief the user dismissed comes
            back uninvited the moment they look at another idea — the app
            overruling a choice they made. §16, agency: keep people in control,
            and do not undo their decisions on their behalf. */}
        <Inspector summary={chat.summary} />
      </div>
    </div>
  );
}
