// T-167/T-168: dải Cảnh ở thẻ Xem trước (chọn, bỏ chọn, mở, ←/→, nhận thả ô phong cách) và thả ô phong cách lên thanh precomp của timeline lớp.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SCENE_SCHEMA_VERSION, sanitizeScene, type WidgetSpec } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { SceneStrip } from '../src/components/SceneStrip.tsx';
import { PRESET_MIME } from '../src/lib/presetDrag.ts';

const text = (id: string): WidgetSpec => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id, type: 'TEXT' }] }).scene.widgets[0];
const comp = (id: string, from: number, to: number): WidgetSpec =>
  ({ ...text(id), type: 'COMP', name: id.toUpperCase(), comp: { ref: 'c1', start: 0, speed: 1 }, visibility: { ranges: [{ from, to }], fadeIn: 0, fadeOut: 0 } } as unknown as WidgetSpec);
const dt = (payload: string) => ({ types: [PRESET_MIME], getData: () => payload, dropEffect: '' });

function setup(widgets: WidgetSpec[], selected: string[] = []) {
  const p = { onSelect: vi.fn(), onOpen: vi.fn(), onDropPreset: vi.fn() };
  const ui = (sel: string[]) => <I18nProvider><SceneStrip widgets={widgets} duration={100} selected={sel} name={(w) => w.name ?? w.id} {...p} /></I18nProvider>;
  const r = render(ui(selected));
  return { ...p, rerender: (sel: string[]) => r.rerender(ui(sel)) };
}

describe('Dải Cảnh (T-167/T-168)', () => {
  it('ẩn khi chưa có nhóm cảnh; hiện các cảnh không chồng nhau đúng chỗ trên cả bài', () => {
    setup([comp('a', 0, 10), text('t')]);
    expect(screen.queryByTestId('scene-strip')).toBeNull();
  });

  it('nhấp chọn, nhấp lại bỏ chọn, nhấp đúp mở, ←/→ chuyển cảnh, thả ô phong cách áp cho đúng cảnh', () => {
    const s = setup([comp('a', 0, 10), comp('b', 20, 40)]);
    expect(screen.getByTestId('scene-strip')).toBeInTheDocument();
    const a = screen.getByTestId('scene-strip-a'), b = screen.getByTestId('scene-strip-b');
    expect(a.parentElement!.style.left).toBe('0%'); expect(b.parentElement!.style.left).toBe('20%'); expect(b.parentElement!.style.width).toBe('20%');
    fireEvent.click(a); expect(s.onSelect).toHaveBeenLastCalledWith(['a']);
    s.rerender(['a']);
    expect(screen.getByTestId('scene-strip-a')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByTestId('scene-strip-a')); expect(s.onSelect).toHaveBeenLastCalledWith([]);
    fireEvent.doubleClick(b); expect(s.onOpen).toHaveBeenCalledWith('b');
    fireEvent.keyDown(a, { key: 'ArrowRight' }); expect(s.onSelect).toHaveBeenLastCalledWith(['b']);
    fireEvent.dragOver(b, { dataTransfer: dt('style:x') });
    expect(screen.getByTestId('drop-outline')).toBeInTheDocument();
    fireEvent.drop(b, { dataTransfer: dt('user:u1') });
    expect(s.onDropPreset).toHaveBeenCalledWith('b', 'user:u1');
    expect(screen.queryByTestId('drop-outline')).toBeNull();
  });

  it('kéo thứ khác (tệp) lên thanh thì không nhận', () => {
    const s = setup([comp('a', 0, 10), comp('b', 20, 40)]);
    fireEvent.drop(screen.getByTestId('scene-strip-a'), { dataTransfer: { types: ['Files'], getData: () => '' } });
    expect(s.onDropPreset).not.toHaveBeenCalled();
  });
});
