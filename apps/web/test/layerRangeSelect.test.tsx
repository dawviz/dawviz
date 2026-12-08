// Chọn nhiều lớp ở Timeline lớp như trình quản lý tệp: Shift = dãy theo thứ tự hàng đang hiện, Ctrl/⌘ = thêm/bớt, Ctrl+Shift = cộng dãy.
import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SCENE_SCHEMA_VERSION, sanitizeScene, type SceneDocument, type WidgetSpec } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { LayerTimeline, type LayerTimelineProps } from '../src/components/LayerTimeline.tsx';
import type { Playback } from '../src/lib/playback.ts';

const tm = [{ tick: 0, bpm: 120, timeSeconds: 0, timeSigNumerator: 4, timeSigDenominator: 4 }] as never;
const text = (id: string): WidgetSpec => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id, type: 'TEXT' }] }).scene.widgets[0];
const comp = (id: string, from: number, to: number): WidgetSpec =>
  ({ ...text(id), type: 'COMP', name: id.toUpperCase(), comp: { ref: 'c1', start: 0, speed: 1 }, visibility: { ranges: [{ from, to }], fadeIn: 0, fadeOut: 0 } } as unknown as WidgetSpec);

function setup(widgets = ['a', 'b', 'c', 'd'].map(text)) {
  const scene: SceneDocument = { ...sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [] }).scene, widgets };
  const playback = { get: () => ({ t: 0, playing: false, rate: 1 }), subscribe: () => () => {}, seek: () => {} } as unknown as Playback;
  const onOpenKeys = vi.fn(), onSelect = vi.fn(), gesture = { begin: vi.fn(), end: vi.fn() };
  const props: Omit<LayerTimelineProps, 'selected' | 'onSelect'> = {
    scene, order: widgets.map((w) => w.id), duration: 100, tempoMap: tm, playback, phases: [], onPhases: () => {}, locked: new Set(), onLock: () => {}, onLockAll: () => {},
    name: (id) => id.toUpperCase(), onVisible: () => {}, onAllVisible: () => {}, onPaint: () => {}, onMoveLayer: () => {}, onLayers: () => {}, onOpenKeys, onOpenComp: () => {},
    onSplit: () => {}, onPrecompose: () => {}, bounds: null, tree: 300, onTree: () => {}, onTreeReset: () => {}, gesture, addMenu: null, editing: null, onEdit: () => {}, renameInput: () => null,
  };
  function Host() {
    const [selected, setSelected] = useState<string[]>([]);
    return <LayerTimeline {...props} selected={selected} onSelect={(ids) => { onSelect(ids); setSelected(ids); }} />;
  }
  render(<I18nProvider><Host /></I18nProvider>);
  const nameOf = (id: string) => document.querySelector<HTMLElement>(`[data-layer="${id}"] button[aria-pressed]`)!;
  const bar = (id: string) => document.querySelector<HTMLElement>(`[data-clip-of="${id}"]`)!;
  const last = () => onSelect.mock.calls.at(-1)![0] as string[];
  return { nameOf, bar, last, onOpenKeys, gesture };
}

describe('Chọn dãy lớp ở Timeline', () => {
  it('tên lớp: Shift chọn dãy từ neo, Shift tiếp giữ neo, Ctrl thêm/bớt và đặt neo, Ctrl+Shift cộng dãy', () => {
    const s = setup();
    fireEvent.click(s.nameOf('b'));
    fireEvent.click(s.nameOf('d'), { shiftKey: true });
    expect(s.last()).toEqual(['b', 'c', 'd']);
    fireEvent.click(s.nameOf('a'), { shiftKey: true });
    expect(s.last()).toEqual(['b', 'a']);
    fireEvent.click(s.nameOf('d'), { ctrlKey: true });
    expect(s.last()).toEqual(['b', 'a', 'd']);
    fireEvent.click(s.nameOf('c'), { shiftKey: true, metaKey: true });
    expect(s.last()).toEqual(['b', 'a', 'd', 'c']);
  });

  it('thanh lớp: cùng quy tắc, giữ Shift/Ctrl không bắt đầu kéo dời', () => {
    const s = setup();
    fireEvent.pointerDown(s.bar('a'), { button: 0, clientX: 100 }); fireEvent.pointerUp(window);
    fireEvent.pointerDown(s.bar('c'), { button: 0, clientX: 100, shiftKey: true });
    fireEvent.pointerMove(window, { clientX: 300 }); fireEvent.pointerUp(window);
    expect(s.last()).toEqual(['a', 'b', 'c']);
    fireEvent.pointerDown(s.bar('b'), { button: 0, clientX: 100, ctrlKey: true });
    fireEvent.pointerMove(window, { clientX: 300 }); fireEvent.pointerUp(window);
    expect(s.last()).toEqual(['a', 'c']);
    expect(s.gesture.begin).not.toHaveBeenCalled();
  });

  it('Shift+Enter / Shift+Space trên tên chọn dãy và không mở keyframe', () => {
    const s = setup();
    fireEvent.click(s.nameOf('a'));
    fireEvent.keyDown(s.nameOf('b'), { key: 'Enter', shiftKey: true });
    expect(s.last()).toEqual(['a', 'b']);
    fireEvent.keyDown(s.nameOf('d'), { key: ' ', shiftKey: true });
    expect(s.last()).toEqual(['a', 'b', 'c', 'd']);
    expect(s.onOpenKeys).not.toHaveBeenCalled();
  });

  it('hàng Cảnh gộp đứng đầu: dãy đi theo thứ tự đang hiện, không theo thứ tự chồng lớp', () => {
    const s = setup([text('a'), comp('s2', 10, 20), text('b'), comp('s1', 0, 10)]);
    expect(screen.getByTestId('scene-row')).toBeInTheDocument();
    fireEvent.pointerDown(s.bar('s2'), { button: 0 }); fireEvent.pointerUp(window);
    fireEvent.click(s.nameOf('a'), { shiftKey: true });
    expect(s.last()).toEqual(['s2', 'a']);
  });
});
