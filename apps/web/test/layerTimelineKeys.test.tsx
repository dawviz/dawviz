// T-23: timeline nhiều lớp (tầng 1). Mở rộng dòng animate (mũi tên, phím U), chọn keyframe xuyên lớp (nhấp, Shift, khung), kéo dời trong một lệnh,
// Delete, Ctrl+C/V, Alt+→, nhấp đúp mở tầng 2, thanh Theo nhạc có nhãn nguồn, lớp khoá không sửa được.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { SCENE_SCHEMA_VERSION, sanitizeScene, type SceneDocument, type WidgetSpec } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { LayerTimeline, type LayerTimelineProps } from '../src/components/LayerTimeline.tsx';
import type { Playback } from '../src/lib/playback.ts';
import { layerClipboard } from '../src/lib/layerKeys.ts';

const tm = [{ tick: 0, bpm: 120, timeSeconds: 0, timeSigNumerator: 4, timeSigDenominator: 4 }] as never;
const text = (id: string, extra: Partial<WidgetSpec> = {}): WidgetSpec => ({ ...sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id, type: 'TEXT' }] }).scene.widgets[0], ...extra });
const op = (...secs: number[]) => ({ keys: secs.map((sec, i) => ({ at: { sec }, value: i })) });

function setup(over: Partial<LayerTimelineProps> = {}) {
  const widgets = [
    text('a', { name: 'A', animate: { opacity: op(1, 3) } }),
    text('b', { name: 'B', animate: { 'layout.x': { keys: [{ at: { beat: 4 }, value: 0 }, { at: { sec: 5 }, value: 10 }] }, opacity: { bind: 'beat.phase', from: [0, 1], to: [0, 1] } as never } }),
    text('c', { name: 'C' }),
  ];
  const scene: SceneDocument = { ...sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [] }).scene, widgets };
  let t = 0;
  const playback = { get: () => ({ t, playing: false, rate: 1 }), subscribe: () => () => {}, seek: (x: number) => { t = x; } } as unknown as Playback;
  const gesture = { begin: vi.fn(), end: vi.fn() };
  const onAnimEdit = vi.fn(), onOpenKey = vi.fn(), onSelect = vi.fn(), outer = vi.fn();
  const props: LayerTimelineProps = {
    scene, order: ['a', 'b', 'c'], duration: 10, tempoMap: tm, playback, phases: [], onPhases: () => {}, selected: [], onSelect, locked: new Set(), onLock: () => {}, onLockAll: () => {},
    name: (id) => id.toUpperCase(), onVisible: () => {}, onAllVisible: () => {}, onPaint: () => {}, onMoveLayer: () => {}, onLayers: () => {}, onOpenKeys: () => {}, onOpenComp: () => {},
    onSplit: () => {}, onPrecompose: () => {}, bounds: null, tree: 300, onTree: () => {}, onTreeReset: () => {}, gesture, addMenu: null, editing: null, onEdit: () => {}, renameInput: () => null,
    onAnimEdit, onOpenKey, ...over,
  };
  // `outer`: phím lọt ra ngoài timeline (Editor xoá lớp khi nhận Delete).
  const r = render(<I18nProvider><div onKeyDown={outer}><LayerTimeline {...props} /></div></I18nProvider>);
  const rerender = (p: Partial<LayerTimelineProps>) => r.rerender(<I18nProvider><div onKeyDown={outer}><LayerTimeline {...props} {...p} /></div></I18nProvider>);
  return { props, gesture, onAnimEdit, onOpenKey, onSelect, outer, rerender, setT: (x: number) => { t = x; } };
}
const diamonds = (id: string, row: string) => [...screen.getByTestId(`sublane-${id}-${row}`).querySelectorAll<HTMLButtonElement>('button[data-key]')];
const tl = () => screen.getByTestId('layer-timeline');

describe('Timeline nhiều lớp (T-23)', () => {
  it('mũi tên mở dòng animate của từng lớp, nhiều lớp cùng lúc; lớp không có hoạt hình không có mũi tên; U mở/gập lớp đang chọn', () => {
    const s = setup({ selected: ['b'] });
    expect(screen.queryByTestId('layer-expand-c')).toBeNull();
    fireEvent.click(screen.getByTestId('layer-expand-a'));
    expect(screen.getByTestId('line-a-opacity')).toBeInTheDocument();
    expect(screen.getByTestId('layer-expand-a')).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(tl(), { key: 'u', code: 'KeyU' });
    expect(screen.getByTestId('line-b-position')).toBeInTheDocument();
    expect(screen.getByTestId('line-a-opacity')).toBeInTheDocument(); // a vẫn mở
    expect(diamonds('a', 'opacity')).toHaveLength(2);
    // thanh Theo nhạc có nhãn nguồn; nhấp đúp mở mục Keyframe ở dòng đó
    const src = screen.getByTestId('source-b-opacity');
    expect(src).toHaveTextContent('♪ beat.phase');
    fireEvent.doubleClick(src);
    expect(s.onOpenKey).toHaveBeenCalledWith('b', { keys: [], row: 'opacity' });
    fireEvent.keyDown(tl(), { key: 'u', code: 'KeyU' });
    expect(screen.queryByTestId('line-b-position')).toBeNull();
    // keyframe mốc nhạc có chú thích giữ mốc
    fireEvent.keyDown(tl(), { key: 'u', code: 'KeyU' });
    expect(diamonds('b', 'position')[0].title).toMatch(/music|nhạc/);
  });

  it('chọn xuyên lớp (nhấp, Shift thêm), Delete xoá keyframe của cả hai lớp trong MỘT lệnh, không để lọt ra Editor', () => {
    const s = setup();
    fireEvent.click(screen.getByTestId('layer-expand-a')); fireEvent.click(screen.getByTestId('layer-expand-b'));
    fireEvent.pointerDown(diamonds('a', 'opacity')[1], { button: 0, clientX: 0 }); fireEvent.pointerUp(window);
    fireEvent.pointerDown(diamonds('b', 'position')[1], { button: 0, clientX: 0, shiftKey: true });
    expect(diamonds('a', 'opacity')[1]).toHaveAttribute('aria-pressed', 'true');
    expect(diamonds('b', 'position')[1]).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(diamonds('a', 'opacity')[1], { key: 'Delete' });
    expect(s.outer).not.toHaveBeenCalled();
    expect(s.onAnimEdit).toHaveBeenCalledTimes(1);
    const edits = s.onAnimEdit.mock.calls[0][0];
    expect(Object.keys(edits).sort()).toEqual(['a', 'b']);
    expect(edits.a.animate.opacity.keys).toHaveLength(1);
    expect(edits.b.animate['layout.x'].keys).toHaveLength(1);
  });

  it('kéo một hình thoi dời mọi keyframe đang chọn ở mọi lớp: một cử chỉ, cùng khoá gộp; mốc beat giữ beat', () => {
    const s = setup();
    fireEvent.click(screen.getByTestId('layer-expand-a')); fireEvent.click(screen.getByTestId('layer-expand-b'));
    fireEvent.pointerDown(diamonds('a', 'opacity')[0], { button: 0, clientX: 0 }); fireEvent.pointerUp(window);
    fireEvent.pointerDown(diamonds('b', 'position')[0], { button: 0, clientX: 0, shiftKey: true });
    fireEvent.pointerDown(diamonds('a', 'opacity')[0], { button: 0, clientX: 100 });
    fireEvent.pointerMove(window, { clientX: 120, altKey: true });
    fireEvent.pointerMove(window, { clientX: 140, altKey: true });
    fireEvent.pointerUp(window);
    expect(s.gesture.begin).toHaveBeenCalledTimes(1); expect(s.gesture.end).toHaveBeenCalledTimes(1);
    const calls = s.onAnimEdit.mock.calls;
    expect(calls.length).toBe(2);
    expect(calls.every((c) => c[1] === 'mkdrag')).toBe(true);
    const last = calls[1][0];
    expect(Object.keys(last).sort()).toEqual(['a', 'b']);
    const dt = last.a.animate.opacity.keys.find((k: { value: number }) => k.value === 0).at.sec - 1;
    expect(dt).toBeGreaterThan(0);
    const bk = last.b.animate['layout.x'].keys.find((k: { at: object }) => 'beat' in k.at);
    expect(bk.at.beat).toBeCloseTo(4 + dt * 2, 2); // 120 BPM: 2 phách mỗi giây
  });

  it('nhấp đúp hình thoi mở tầng 2 của lớp đó và chọn đúng keyframe; Alt+→ dời keyframe đang chọn', () => {
    const s = setup();
    fireEvent.click(screen.getByTestId('layer-expand-a'));
    const d = diamonds('a', 'opacity')[1];
    fireEvent.pointerDown(d, { button: 0, clientX: 0 }); fireEvent.pointerUp(window);
    fireEvent.keyDown(d, { key: 'ArrowRight', altKey: true });
    expect(s.onAnimEdit).toHaveBeenLastCalledWith({ a: { animate: { opacity: expect.objectContaining({ keys: [{ at: { sec: 1 }, value: 0 }, { at: { sec: 3.033 }, value: 1 }] }) } } }, 'mknudge');
    fireEvent.doubleClick(d);
    expect(s.onOpenKey).toHaveBeenCalledWith('a', { keys: ['opacity#1'], row: 'opacity' });
  });

  it('kéo khung trên chỗ trống chọn keyframe của nhiều lớp; lớp khoá không chọn và không sửa được', () => {
    const s = setup({ locked: new Set(['b']) });
    fireEvent.click(screen.getByTestId('layer-expand-a')); fireEvent.click(screen.getByTestId('layer-expand-b'));
    const lanes = screen.getByTestId('layer-lanes');
    fireEvent.pointerDown(lanes, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(window, { clientX: 2000, clientY: 2000 });
    fireEvent.pointerUp(window);
    expect(diamonds('a', 'opacity').every((x) => x.getAttribute('aria-pressed') === 'true')).toBe(true);
    expect(diamonds('b', 'position').some((x) => x.getAttribute('aria-pressed') === 'true')).toBe(false);
    fireEvent.pointerDown(diamonds('b', 'position')[0], { button: 0, clientX: 0 });
    expect(diamonds('b', 'position')[0]).toHaveAttribute('aria-pressed', 'false');
    // nhấp chỗ trống (không kéo) bỏ chọn keyframe và lớp
    fireEvent.pointerDown(lanes, { button: 0, clientX: 5, clientY: 5 }); fireEvent.pointerUp(window);
    expect(diamonds('a', 'opacity').some((x) => x.getAttribute('aria-pressed') === 'true')).toBe(false);
    expect(s.onSelect).toHaveBeenLastCalledWith([]);
  });

  it('Ctrl+C rồi Ctrl+V dán tại vạch phát vào lớp đang chọn, một lệnh', () => {
    layerClipboard.set(null);
    const s = setup();
    fireEvent.click(screen.getByTestId('layer-expand-a'));
    fireEvent.pointerDown(diamonds('a', 'opacity')[0], { button: 0, clientX: 0 }); fireEvent.pointerUp(window);
    fireEvent.keyDown(tl(), { key: 'c', code: 'KeyC', ctrlKey: true });
    s.rerender({ selected: ['c'] }); s.setT(6);
    fireEvent.keyDown(tl(), { key: 'v', code: 'KeyV', ctrlKey: true });
    expect(s.onAnimEdit).toHaveBeenCalledTimes(1);
    expect(s.onAnimEdit.mock.calls[0][0]).toEqual({ c: { animate: { opacity: expect.objectContaining({ keys: [{ at: { sec: 6 }, value: 0 }] }) } } });
  });

  it('dòng Timeline có nút ♪ Gắn nhạc nhanh; chọn công thức gắn hoạt hình cho đúng lớp', () => {
    const s = setup();
    fireEvent.click(screen.getByTestId('layer-expand-a'));
    const row = screen.getByTestId('line-a-opacity');
    fireEvent.click(within(row).getByTestId('qm-opacity'));
    fireEvent.click(screen.getByTestId('qm-level'));
    expect(s.onAnimEdit).toHaveBeenCalledWith({ a: { animate: { opacity: expect.objectContaining({ bind: 'audio.level' }) } } });
  });
});
