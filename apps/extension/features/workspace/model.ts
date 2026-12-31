export const ENABLED_KEY = 'flowpad.enabled';
export const DRAFT_KEY = 'flowpad.phase0.draft';

export interface Draft {
  text: string;
  updatedAt: number;
  writer: string;
  sequence: number;
}

export function readDraft(value: unknown): Draft | undefined {
  if (!value || typeof value !== 'object') return;
  const draft = value as Partial<Draft>;
  if (typeof draft.text !== 'string' || typeof draft.updatedAt !== 'number' ||
      typeof draft.writer !== 'string' || typeof draft.sequence !== 'number') return;
  return draft as Draft;
}

export function clampPosition(x: number, y: number, width: number, height: number,
  viewportWidth: number, viewportHeight: number) {
  return {
    x: Math.max(0, Math.min(x, viewportWidth - width)),
    y: Math.max(0, Math.min(y, viewportHeight - height)),
  };
}

export function fullscreenAnchor(doc: Document): Element | null {
  const fullscreen = doc.fullscreenElement;
  // Replaced elements cannot display normal child overlays.
  if (fullscreen && ['VIDEO', 'IFRAME', 'IMG', 'CANVAS', 'EMBED', 'OBJECT'].includes(fullscreen.tagName)) {
    return null;
  }
  return fullscreen ?? doc.body;
}
