// T-167 (D-86 mục 3, 6): hàng Cảnh gộp các precomp không chồng nhau vào một hàng, nút Tách/Gộp hàng, chọn thành viên, Cắt mỗi…, Cảnh từ phase.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { SCENE_SCHEMA_VERSION, sanitizeScene, type SceneDocument, type WidgetSpec } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { LayerTimeline, type LayerTimelineProps } from '../src/components/LayerTimeline.tsx';
import type { Playback } from '../src/lib/playback.ts';

const tm = [{ tick: 0, bpm: 120, timeSeconds: 0, timeSigNumerator: 4, timeSigDenominator: 4 }] as never;
const text = (id: string): WidgetSpec => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id, type: 'TEXT' }] }).scene.widgets[0];
const comp = (id: string, from: number, to: number): WidgetSpec =>
  ({ ...text(id), type: 'COMP', name: id.toUpperCase(), comp: { ref: 'c1', start: 0, speed: 1 }, visibility: { ranges: [{ from, to }], fadeIn: 0, fadeOut: 0 } } as unknown as WidgetSpec);

function setup(over: Partial<LayerTimelineProps> = {}) {
  const widgets = [comp('s1', 0, 10), comp('s2', 10, 20), comp('s3', 20, 30), text('t')];
  const scene: SceneDocument = { ...sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [] }).scene, widgets };
  const playback = { get: () => ({ t: 0, playing: false, rate: 1 }), subscribe: () => () => {}, seek: () => {} } as unknown as Playback;
  const onSelect = vi.fn(), onLayers = vi.fn();
  const props: LayerTimelineProps = {
    scene, order: ['s1', 's2', 's3', 't'], duration: 100, tempoMap: tm, playback, phases: [], onPhases: () => {}, selected: [], onSelect, locked: new Set(), onLock: () => {}, onLockAll: () => {},
    name: (id) => id.toUpperCase(), onVisible: () => {}, onAllVisible: () => {}, onPaint: () => {}, onMoveLayer: () => {}, onLayers, onOpenKeys: () => {}, onOpenComp: () => {},
    onSplit: () => {}, onPrecompose: () => {}, bounds: null, tree: 300, onTree: () => {}, onTreeReset: () => {}, gesture: { begin: vi.fn(), end: vi.fn() }, addMenu: null, editing: null, onEdit: () => {}, renameInput: () => null,
    ...over,
  };
  const r = render(<I18nProvider><LayerTimeline {...props} /></I18nProvider>);
  return { props, onSelect, onLayers, rerender: (p: Partial<LayerTimelineProps>) => r.rerender(<I18nProvider><LayerTimeline {...props} {...p} /></I18nProvider>) };
}

describe('Hàng Cảnh (T-167)', () => {
  it('gộp các precomp không chồng nhau vào một hàng; hàng riêng của thành viên ẩn; nút Tách hàng trả lại hàng riêng, Gộp hàng gộp lại', () => {
    setup();
    const row = screen.getByTestId('scene-row');
    expect(row).toHaveTextContent('3');
    expect(screen.queryByTestId('layer-open-s1')).toBeNull();
    expect(screen.getByTestId('layer-open-t')).toBeInTheDocument(); // lớp thường vẫn có hàng riêng
    const lane = screen.getByTestId('scene-row-lane');
    expect(lane.querySelectorAll('[data-clip-of]')).toHaveLength(3);
    fireEvent.click(within(row).getByTestId('scene-row-toggle'));
    expect(screen.queryByTestId('scene-row')).toBeNull();
    expect(screen.getByTestId('layer-open-s1')).toBeInTheDocument();
    const back = screen.getByTestId('scene-row-toggle');
    expect(back).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(back);
    expect(screen.getByTestId('scene-row')).toBeInTheDocument();
  });

  it('chọn một thanh trong hàng Cảnh = chọn lớp đó; thành viên đang chọn làm hàng có vạch nhấn', () => {
    const s = setup();
    const bar = screen.getByTestId('scene-row-lane').querySelector<HTMLElement>('[data-clip-of="s2"]')!;
    fireEvent.pointerDown(bar, { button: 0, clientX: 100 }); fireEvent.pointerUp(window);
    expect(s.onSelect).toHaveBeenCalledWith(['s2']);
    s.rerender({ selected: ['s2'] });
    expect(screen.getByTestId('scene-row').className).toMatch(/row-inv/);
  });

  it('Tách hàng: hàng cảnh giữ đúng thứ tự chồng lớp, có số thứ tự theo thời gian và vạch đánh dấu; bấm "Cảnh" chọn mọi cảnh', () => {
    const widgets = [comp('s3', 20, 30), text('t'), comp('s1', 0, 10), comp('s2', 10, 20)];
    const sc = { ...sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [] }).scene, widgets };
    const s = setup({ scene: sc, order: ['s3', 't', 's1', 's2'] });
    fireEvent.click(screen.getByTestId('scene-select-all'));
    expect(s.onSelect).toHaveBeenLastCalledWith(['s1', 's2', 's3']); // theo thời gian
    fireEvent.click(screen.getByTestId('scene-row-toggle'));
    const rows = [...screen.getByTestId('layers').querySelectorAll<HTMLElement>('[data-layer]')].map((r) => r.dataset.layer);
    expect(rows).toEqual(['s3', 't', 's1', 's2']); // thứ tự chồng thật, không xếp lại
    expect(screen.getByTestId('scene-no-s3')).toHaveTextContent('3');
    expect(screen.getByTestId('scene-no-s1')).toHaveTextContent('1');
    expect(screen.getByTestId('scene-mark-s2')).toBeInTheDocument();
    expect(screen.queryByTestId('scene-no-t')).toBeNull();
    fireEvent.click(screen.getByTestId('scene-select-all'));
    expect(s.onSelect).toHaveBeenLastCalledWith(['s1', 's2', 's3']);
  });

  it('cảnh chồng ngắn ở chỗ chuyển cảnh vẫn vào hàng Cảnh, nằm xen kẽ nửa trên / nửa dưới của hàng cao hơn', () => {
    const widgets = [comp('s1', 0, 10), comp('s2', 8, 20), comp('s3', 30, 40), text('t')];
    const sc = { ...sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [] }).scene, widgets };
    setup({ scene: sc, order: ['s1', 's2', 's3', 't'] });
    expect(screen.getByTestId('scene-row')).toHaveTextContent('3');
    const lane = screen.getByTestId('scene-row-lane');
    expect(parseFloat(lane.style.height)).toBeGreaterThanOrEqual(40);
    const bar = (id: string) => lane.querySelector<HTMLElement>(`[data-clip-of="${id}"]`)!;
    expect(parseFloat(bar('s1').style.top)).toBeLessThan(parseFloat(bar('s2').style.top));
    expect(bar('s3').style.top).toBe('4px'); // không chồng ai: cả hàng
  });

  it('D-87: thả ô phong cách vào chỗ trống của làn → onDropStyleAt(t, payload); thả lên thanh precomp vẫn là áp vào cảnh đó; trong precomp không nhận', () => {
    const onDropStyleAt = vi.fn(), onDropPreset = vi.fn();
    const dt = { types: ['text/x-dawviz-preset'], getData: () => 'style:neon', dropEffect: 'none' };
    const s = setup({ onDropStyleAt, onDropPreset });
    const sc = screen.getByTestId('layer-scroller');
    fireEvent.dragOver(sc, { dataTransfer: dt, clientX: 400 });
    expect(screen.getByTestId('style-drop-at')).toBeInTheDocument();
    fireEvent.drop(sc, { dataTransfer: dt, clientX: 400 });
    expect(onDropStyleAt).toHaveBeenCalledTimes(1);
    expect(onDropStyleAt.mock.calls[0][1]).toBe('style:neon');
    expect(typeof onDropStyleAt.mock.calls[0][0]).toBe('number');
    expect(screen.queryByTestId('style-drop-at')).toBeNull();
    const bar = screen.getByTestId('scene-row-lane').querySelector<HTMLElement>('[data-clip-of="s2"]')!;
    fireEvent.drop(bar, { dataTransfer: dt, clientX: 400 });
    expect(onDropPreset).toHaveBeenCalledWith('s2', 'style:neon');
    expect(onDropStyleAt).toHaveBeenCalledTimes(1);
    s.rerender({ bounds: [{ from: 0, to: 10 }] });
    fireEvent.drop(screen.getByTestId('layer-scroller'), { dataTransfer: dt, clientX: 400 });
    expect(onDropStyleAt).toHaveBeenCalledTimes(1);
  });

  it('không gộp khi các precomp chồng nhau hoặc chỉ có một', () => {
    const widgets = [comp('s1', 0, 10), comp('s2', 5, 20), text('t')];
    const sc = { ...sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [] }).scene, widgets };
    setup({ scene: sc, order: ['s1', 's2', 't'] });
    expect(screen.queryByTestId('scene-row')).toBeNull();
    expect(screen.getByTestId('layer-open-s1')).toBeInTheDocument();
  });
});

describe('Cắt mỗi… và Cảnh từ phase (T-167)', () => {
  it('Cắt mỗi… vô hiệu khi chưa chọn; chọn 1 ô nhịp cắt lớp đang chọn thành các đoạn 2 s trong MỘT lệnh', () => {
    const s = setup({ selected: [] });
    expect(screen.getByTestId('layers-split-every')).toBeDisabled();
    s.rerender({ selected: ['s1'] });
    fireEvent.click(screen.getByTestId('layers-split-every'));
    fireEvent.click(screen.getByTestId('split-every-bar1'));
    expect(s.onLayers).toHaveBeenCalledTimes(1);
    const [kind, next] = s.onLayers.mock.calls[0];
    expect(kind).toBe('splitLayer');
    const parts = (next.widgets as WidgetSpec[]).filter((w) => w.type === 'COMP' && w.visibility!.ranges[0].from < 10).map((w) => w.visibility!.ranges[0]).sort((a, b) => a.from - b.from);
    expect(parts).toEqual([{ from: 0, to: 2 }, { from: 2, to: 4 }, { from: 4, to: 6 }, { from: 6, to: 8 }, { from: 8, to: 10 }]);
  });

  it('Cảnh từ phase: vô hiệu khi chưa có phase; cắt các precomp tại mốc phase nằm trong chúng, một lệnh', () => {
    const s = setup();
    expect(screen.getByTestId('scenes-from-phases')).toBeDisabled();
    s.rerender({ phases: [{ name: 'A', start: 0 }, { name: 'B', start: 5 }, { name: 'C', start: 10 }] });
    fireEvent.click(screen.getByTestId('scenes-from-phases'));
    expect(s.onLayers).toHaveBeenCalledTimes(1);
    const ws = s.onLayers.mock.calls[0][1].widgets as WidgetSpec[];
    expect(ws.filter((w) => w.type === 'COMP')).toHaveLength(4); // chỉ s1 bị cắt tại 5; 0 và 10 trùng mép
  });
});

describe('Thả ô phong cách và onSplitAt (T-168)', () => {
  const dt = (pl: string) => ({ types: ['text/x-dawviz-preset'], getData: () => pl, dropEffect: '' });
  it('thả lên thanh precomp trong hàng Cảnh gọi onDropPreset với lớp đó; hiện viền nét đứt khi kéo qua; lớp thường không nhận', () => {
    const onDropPreset = vi.fn();
    setup({ onDropPreset });
    const bar = screen.getByTestId('scene-row-lane').querySelector<HTMLElement>('[data-clip-of="s2"]')!;
    fireEvent.dragOver(bar, { dataTransfer: dt('style:x') });
    expect(screen.getByTestId('drop-outline')).toBeInTheDocument();
    fireEvent.drop(bar, { dataTransfer: dt('user:u1') });
    expect(onDropPreset).toHaveBeenCalledWith('s2', 'user:u1');
    expect(screen.queryByTestId('drop-outline')).toBeNull();
    const plain = document.querySelector<HTMLElement>('[data-clip-of="t"]')!;
    fireEvent.drop(plain, { dataTransfer: dt('user:u1') });
    expect(onDropPreset).toHaveBeenCalledTimes(1);
  });

  it('có onSplitAt thì Cắt mỗi… và Cảnh từ phase đi qua nó (Editor chép layoutRef/propsRef), không tự gọi onLayers', () => {
    const onSplitAt = vi.fn();
    const s = setup({ onSplitAt, selected: ['s1'], phases: [{ name: 'A', start: 5 }] });
    fireEvent.click(screen.getByTestId('layers-split-every')); fireEvent.click(screen.getByTestId('split-every-bar2'));
    expect(onSplitAt).toHaveBeenLastCalledWith(['s1'], expect.arrayContaining([0, 4, 8]));
    fireEvent.click(screen.getByTestId('scenes-from-phases'));
    expect(onSplitAt).toHaveBeenLastCalledWith(['s1', 's2', 's3'], [5]);
    expect(s.onLayers).not.toHaveBeenCalled();
  });
});

