import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { browser } from 'wxt/browser';
import { clampPosition, DRAFT_KEY, ENABLED_KEY, readDraft } from './model';
import type { Draft } from './model';

type SaveStatus = 'Loading…' | 'Saving…' | 'Saved locally' | 'Save failed — retry' | 'Could not load — reload page';

export function FloatingPad() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<SaveStatus>('Loading…');
  const [ready, setReady] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number }>();
  const panel = useRef<HTMLElement>(null);
  const [writer] = useState(() => Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"));
  const sequence = useRef(0);
  const pending = useRef(0);
  const latestText = useRef('');
  const storageEpoch = useRef(0);
  const drag = useRef<{ pointerId: number; offsetX: number; offsetY: number } | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    let observed = false;

    function apply(value: unknown) {
      const draft = readDraft(value);
      if (pending.current > 0) return;
      // Ignore older echoes from this editor.
      if (draft?.writer === writer && draft.sequence < sequence.current) return;
      latestText.current = draft?.text ?? '';
      setText(latestText.current);
      setStatus('Saved locally');
      setReady(true);
    }

    const listener: Parameters<typeof browser.storage.onChanged.addListener>[0] =
      (changes, area) => {
        if (area !== 'local' || !(DRAFT_KEY in changes)) return;
        observed = true;
        storageEpoch.current++;
        apply(changes[DRAFT_KEY].newValue);
      };
    browser.storage.onChanged.addListener(listener);
    browser.storage.local.get(DRAFT_KEY).then((data) => {
      if (alive && !observed) apply(data[DRAFT_KEY]);
    }).catch(() => {
      if (alive) { setStatus('Could not load — reload page'); }
    });

    function onResize() {
      const rect = panel.current?.getBoundingClientRect();
      if (!rect || !rect.width) return;
      setPosition(old => old ? clampPosition(old.x, old.y, rect.width, rect.height,
        innerWidth, innerHeight) : undefined);
    }
    window.addEventListener('resize', onResize);
    return () => {
      alive = false;
      browser.storage.onChanged.removeListener(listener);
      window.removeEventListener('resize', onResize);
    };
  }, [writer]);

  async function save(value: string) {
    const currentSequence = ++sequence.current;
    const draft: Draft = { text: value, updatedAt: Date.now(), writer: writer,
      sequence: currentSequence };
    pending.current++;
    let saved = false;
    setStatus('Saving…');
    try {
      await browser.storage.local.set({ [DRAFT_KEY]: draft });
      saved = true;
      if (currentSequence === sequence.current) setStatus('Saved locally');
    } catch {
      if (currentSequence === sequence.current) setStatus('Save failed — retry');
    } finally {
      pending.current--;
      if (saved && pending.current === 0 && currentSequence === sequence.current) {
        const epoch = storageEpoch.current;
        try {
          const values = await browser.storage.local.get(DRAFT_KEY);
          const latest = readDraft(values[DRAFT_KEY]);
          if (latest && epoch === storageEpoch.current && currentSequence === sequence.current &&
              pending.current === 0 && latest.text !== latestText.current) {
            latestText.current = latest.text;
            setText(latest.text);
          }
        } catch {
          // The write already succeeded; a later storage event can refresh the editor.
        }
      }
    }
  }

  function startDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    const rect = panel.current?.getBoundingClientRect();
    if (!rect) return;
    drag.current = { pointerId: event.pointerId,
      offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    const rect = panel.current?.getBoundingClientRect();
    if (!active || active.pointerId !== event.pointerId || !rect) return;
    setPosition(clampPosition(event.clientX - active.offsetX, event.clientY - active.offsetY,
      rect.width, rect.height, innerWidth, innerHeight));
  }

  return (
    <section ref={panel} className="fp-panel" aria-label="FlowPad" style={position ?
      { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined}
      onKeyDown={event => {
        event.stopPropagation();
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's' && ready) {
          event.preventDefault();
          void save(latestText.current);
        }
      }} onKeyUp={event => event.stopPropagation()}>
      <header className="fp-header">
        <button className="fp-drag" type="button" aria-label="Drag FlowPad"
          onKeyDown={event => {
            const offsets: Record<string, [number, number]> = {
              ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16],
            };
            const offset = offsets[event.key];
            const rect = panel.current?.getBoundingClientRect();
            if (!offset || !rect) return;
            event.preventDefault();
            setPosition(clampPosition(rect.left + offset[0], rect.top + offset[1],
              rect.width, rect.height, innerWidth, innerHeight));
          }}
          onPointerDown={startDrag} onPointerMove={moveDrag}
          onPointerUp={() => { drag.current = undefined; }}
          onPointerCancel={() => { drag.current = undefined; }}
          onLostPointerCapture={() => { drag.current = undefined; }}>
          <span className="fp-mark" aria-hidden="true">F</span>
          <span>FlowPad</span>
        </button>
        <button className="fp-close" type="button" aria-label="Hide FlowPad"
          onClick={() => void browser.storage.local.set({ [ENABLED_KEY]: false })}>×</button>
      </header>
      <div className="fp-main">
        <label htmlFor="fp-note">Quick notes</label>
        <textarea id="fp-note" value={text} disabled={!ready} maxLength={100_000}
          placeholder="Capture what you are learning…"
          onChange={event => {
            const value = event.target.value;
            latestText.current = value;
            setText(value);
            void save(value);
          }} />
        <div className="fp-footer">
          <span role="status" aria-live="polite">{status}</span>
          <button type="button" disabled={!ready} onClick={() => void save(latestText.current)}>Save</button>
        </div>
        <p className="fp-hint">One draft · follows your browser tabs</p>
      </div>
    </section>
  );
}
