import { describe, expect, it } from 'vitest';
import { clampPosition, fullscreenAnchor, readDraft } from '../features/workspace/model';

describe('draft and positioning', () => {
  it('validates stored drafts', () => {
    const draft = { text: 'Lecture notes', updatedAt: 1, writer: 'tab-a', sequence: 1 };
    expect(readDraft(draft)).toEqual(draft);
    expect(readDraft({ text: 123 })).toBeUndefined();
    expect(readDraft(null)).toBeUndefined();
  });

  it('keeps the panel within the viewport', () => {
    expect(clampPosition(-20, 999, 300, 200, 800, 600)).toEqual({ x: 0, y: 400 });
    expect(clampPosition(20, 20, 900, 700, 800, 600)).toEqual({ x: 0, y: 0 });
    expect(clampPosition(10, 20, 300, 200, 800, 600)).toEqual({ x: 10, y: 20 });
  });

  it('uses a fullscreen container but rejects video-only fullscreen', () => {
    const body = { tagName: 'BODY' };
    const container = { tagName: 'DIV' };
    expect(fullscreenAnchor({ body, fullscreenElement: null } as unknown as Document)).toBe(body);
    expect(fullscreenAnchor({ body, fullscreenElement: container } as unknown as Document)).toBe(container);
    expect(fullscreenAnchor({ body, fullscreenElement: { tagName: 'VIDEO' } } as unknown as Document)).toBeNull();
  });
});
