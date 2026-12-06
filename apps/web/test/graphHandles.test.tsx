// Graph Editor / Animation Inspector: tay cầm đồng nhất (đều = 1/3–2/3, easing có tên = xấp xỉ), ô chọn đường cong có hình thu nhỏ, và vùng vẽ
// của Graph Editor luôn theo cỡ panel kể cả khi khối vẽ bị gỡ rồi dựng lại (chọn widget khác rồi quay lại).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within, act } from '@testing-library/react';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { createPlayback } from '../src/lib/playback.ts';
import { EaseGraph } from '../src/components/EaseGraph.tsx';
import { EaseSelect } from '../src/components/EaseSelect.tsx';
import { EASE_OPTIONS } from '../src/lib/easeCurve.ts';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const widgetWith = (animate: Record<string, unknown>) => ({ id: 'w1', type: 'TIME_BAR', zIndex: 1, visible: true, layout: { x: 0, y: 0, width: 300, height: 100, rotation: 0, anchor: { x: 0.5, y: 0.5 } }, trackMappingMode: 'ALL', assignedTrackIndices: [], properties: {}, animate }) as never;
const tm = [{ tick: 0, bpm: 120, num: 4, den: 4, timeSeconds: 0 }] as never;
const anim = (ease?: unknown, interp?: string) => ({ keys: [{ at: { sec: 0 }, value: 0, ...(interp ? { interp } : {}) }, { at: { sec: 2 }, value: 100, ...(ease === undefined ? {} : { ease }) }] });

async function mount(animate: Record<string, unknown>, keys: string[] = ['scale#0', 'scale#1']) {
  const { GraphEditor } = await import('../src/components/GraphEditor.tsx');
  const edits: Record<string, unknown>[] = [];
  const ui = (a: Record<string, unknown>) => <I18nProvider><GraphEditor widget={widgetWith(a)} tempoMap={tm} duration={10} playback={createPlayback()} locked={false}
    sel={{ keys, row: 'scale' }} onSel={() => {}} onAnimateMany={(ch) => edits.push(ch)} gesture={{ begin() {}, end() {} }} /></I18nProvider>;
  const r = render(ui(animate));
  return { edits, rerender: (a: Record<string, unknown>) => r.rerender(ui(a)) };
}

describe('Graph Editor: tay cầm đồng nhất với Animation Inspector', () => {
  it('đoạn đều có hai tay cầm (không xấp xỉ); kéo một tay cầm ghi cubicBezier vào keyframe cuối đoạn', async () => {
    const t = await mount({ scale: anim() });
    const h = screen.getAllByTestId(/^graph-handle-/);
    expect(h).toHaveLength(2);
    expect(h[0]).not.toHaveAttribute('data-approx');
    fireEvent.pointerDown(h[0], { button: 0, clientX: 100, clientY: 100 });
    fireEvent(window, new MouseEvent('pointermove', { clientX: 100, clientY: 100 }));
    fireEvent(window, new MouseEvent('pointermove', { clientX: 160, clientY: 60 }));
    fireEvent(window, new MouseEvent('pointerup'));
    const last = t.edits.at(-1) as { scale: { keys: { ease?: { cubicBezier: number[] } }[] } };
    expect(last.scale.keys[1].ease?.cubicBezier).toHaveLength(4);
  });
  it('easing có tên không phải bezier: tay cầm xấp xỉ có chú thích; hold: không có tay cầm', async () => {
    const t = await mount({ scale: anim('easeOutBounce') });
    const h = screen.getAllByTestId(/^graph-handle-/);
    expect(h).toHaveLength(2);
    expect(h[0]).toHaveAttribute('data-approx', 'true');
    expect(h[0].querySelector('title')?.textContent).toMatch(/easeOutBounce/);
    fireEvent.pointerDown(h[1], { button: 0, clientX: 300, clientY: 100 });
    fireEvent(window, new MouseEvent('pointermove', { clientX: 300, clientY: 100 }));
    fireEvent(window, new MouseEvent('pointermove', { clientX: 260, clientY: 60 }));
    fireEvent(window, new MouseEvent('pointerup'));
    const last = t.edits.at(-1) as { scale: { keys: { ease?: unknown }[] } };
    expect(last.scale.keys[1].ease).toHaveProperty('cubicBezier');
    cleanup();
    await mount({ scale: anim(undefined, 'hold') });
    expect(screen.queryAllByTestId(/^graph-handle-/)).toHaveLength(0);
  });
});

describe('Graph Editor: vùng vẽ theo cỡ panel', () => {
  it('khối vẽ dựng lại sau nhánh "chưa có đường" (chọn widget khác rồi quay lại) được đo lại và theo dõi lại', async () => {
    const observed: { el: Element; cb: (e: unknown[]) => void; live: boolean }[] = [];
    class RO {
      constructor(private cb: (e: unknown[]) => void) {}
      observe(el: Element) { observed.push({ el, cb: this.cb, live: true }); }
      disconnect() { for (const o of observed) if (o.cb === this.cb) o.live = false; }
      unobserve() {}
    }
    vi.stubGlobal('ResizeObserver', RO);
    const t = await mount({}, []); // widget chưa có keyframe: nhánh trống, không có vùng vẽ
    expect(screen.getByTestId('graph-empty')).toBeInTheDocument();
    t.rerender({ scale: anim() }); // quay lại widget có keyframe → vùng vẽ được dựng
    const plot = screen.getByTestId('graph-plot');
    const mine = observed.filter((o) => o.live && o.el === plot);
    expect(mine).toHaveLength(1); // trước khi sửa: không có ai theo dõi phần tử mới
    act(() => mine[0].cb([{ contentRect: { width: 900, height: 300 } }]));
    const svg = plot.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('900');
    expect(svg.getAttribute('height')).toBe('300');
    // gỡ khối rồi dựng lại lần nữa: lại theo dõi phần tử mới, cỡ mới vẫn được nhận
    t.rerender({});
    t.rerender({ scale: anim() });
    const plot2 = screen.getByTestId('graph-plot');
    const again = observed.filter((o) => o.live && o.el === plot2);
    expect(again).toHaveLength(1);
    act(() => again[0].cb([{ contentRect: { width: 1200, height: 260 } }]));
    expect(plot2.querySelector('svg')!.getAttribute('width')).toBe('1200');
  });
});

describe('EaseGraph: cùng tay cầm với Graph Editor', () => {
  const view = (ease: unknown) => render(<I18nProvider><EaseGraph ease={ease as never} onChange={() => {}} onBegin={() => {}} onEnd={() => {}} /></I18nProvider>);
  it('linear: hai tay cầm nằm ở 1/3 và 2/3, không phải ở hai góc', () => {
    view(undefined);
    const cx = (id: string) => Number(screen.getByTestId(id).getAttribute('cx'));
    const x0 = 14, x1 = 186; // sx(0), sx(1) với W = 200, P = 14
    expect(cx('ease-handle-1')).toBeCloseTo(x0 + (x1 - x0) * 0.333, 0);
    expect(cx('ease-handle-2')).toBeCloseTo(x0 + (x1 - x0) * 0.667, 0);
    expect(screen.getByTestId('ease-handle-1')).not.toHaveAttribute('data-approx');
  });
  it('easing có tên không phải bezier: tay cầm xấp xỉ', () => {
    view('easeOutElastic');
    expect(screen.getByTestId('ease-handle-1')).toHaveAttribute('data-approx', 'true');
  });
});

describe('EaseSelect: ô chọn đường cong có hình thu nhỏ', () => {
  const opts = ['linear', 'easeInQuad', 'easeOutBounce', 'hold'];
  it('nút ghi tên kèm hình; mở danh sách: mỗi mục có hình; chọn bằng chuột và bàn phím; Esc đóng', () => {
    const picks: string[] = [];
    render(<I18nProvider><EaseSelect label="Curve" value="linear" options={opts} onChange={(n) => picks.push(n)} testId="sel" /></I18nProvider>);
    const btn = screen.getByTestId('sel');
    expect(btn).toHaveAttribute('data-value', 'linear');
    expect(within(btn).getByTestId('ease-thumb')).toBeInTheDocument();
    fireEvent.click(btn);
    const list = screen.getByRole('listbox');
    expect(within(list).getAllByRole('option')).toHaveLength(4);
    expect(within(list).getAllByTestId('ease-thumb')).toHaveLength(4);
    fireEvent.click(screen.getByTestId('ease-option-easeInQuad'));
    expect(picks).toEqual(['easeInQuad']);
    expect(screen.queryByRole('listbox')).toBeNull();
    fireEvent.click(btn);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Enter' });
    expect(picks).toEqual(['easeInQuad', 'easeOutBounce']);
    fireEvent.click(btn);
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
  });
  it('gõ chữ nhảy tới mục (gộp phím trong 500 ms, chữ lặp đi vòng), Home/End, PageUp/PageDown; khi đóng gõ chữ đổi giá trị ngay', () => {
    const many = ['linear', 'easeInQuad', 'easeInSine', 'easeOutQuad', 'easeOutSine', 'hold', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'z'];
    const picks: string[] = [];
    render(<I18nProvider><EaseSelect label="Curve" value="linear" options={many} onChange={(n) => picks.push(n)} testId="sel" /></I18nProvider>);
    const btn = screen.getByTestId('sel');
    fireEvent.click(btn);
    const lb = () => screen.getByRole('listbox');
    const active = () => lb().querySelector('[id="' + lb().getAttribute('aria-activedescendant') + '"]')!.textContent;
    fireEvent.keyDown(lb(), { key: 'e' }); expect(active()).toBe('easeInQuad');
    fireEvent.keyDown(lb(), { key: 'a' }); expect(active()).toBe('easeInQuad'); // "ea" gộp
    fireEvent.keyDown(lb(), { key: 'S' }); expect(active()).toBe('easeInQuad'); // "eas" vẫn đúng mục đầu khớp
    fireEvent.keyDown(lb(), { key: 'End' }); expect(active()).toBe('z');
    fireEvent.keyDown(lb(), { key: 'Home' }); expect(active()).toBe('linear');
    fireEvent.keyDown(lb(), { key: 'PageDown' }); expect(active()).toBe('a5');
    fireEvent.keyDown(lb(), { key: 'PageUp' }); expect(active()).toBe('linear');
    fireEvent.keyDown(lb(), { key: 'Escape' });
    // đóng: gõ chữ đổi giá trị ngay
    fireEvent.keyDown(btn, { key: 'h' });
    expect(picks).toEqual(['hold']);
  });
  it('nhiều giá trị: ghi "Nhiều giá trị"/Mixed, không hình; vô hiệu thì không mở', () => {
    render(<I18nProvider><EaseSelect label="Curve" value="" mixed options={opts} disabled onChange={() => {}} testId="sel" /></I18nProvider>);
    const btn = screen.getByTestId('sel');
    expect(btn).toHaveAttribute('data-value', '__mixed');
    expect(within(btn).queryByTestId('ease-thumb')).toBeNull();
    fireEvent.click(btn);
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});

describe('Thư viện easing: nhóm Dựng sẵn cùng danh sách với ô Đường cong', () => {
  it('có đủ mục như EASE_OPTIONS (cùng thứ tự); áp easeOutBounce ghi đúng tên, không thành bezier', async () => {
    const t = await mount({ scale: anim() });
    fireEvent.click(screen.getByTestId('graph-library'));
    const lib = screen.getByTestId('ease-library');
    const ids = within(lib).getAllByTestId(/^ease-lib-/).map((e) => e.getAttribute('data-testid')!.slice('ease-lib-'.length)).filter((n) => n !== 'save');
    expect(ids).toEqual([...EASE_OPTIONS]);
    expect(EASE_OPTIONS).toContain('easeOutBounce');
    expect(EASE_OPTIONS.length).toBeGreaterThan(Object.keys((await import('../src/lib/easeCurve.ts')).EASE_BEZIER).length);
    fireEvent.click(screen.getByTestId('ease-lib-easeOutBounce'));
    const last = t.edits.at(-1) as { scale: { keys: { ease?: unknown }[] } };
    expect(last.scale.keys[1].ease).toBe('easeOutBounce');
  });
  it('đường cong không phải bezier: Lưu và Chia sẻ tắt kèm chú thích; bezier thì Lưu bật', async () => {
    await mount({ scale: anim('easeOutBounce') });
    fireEvent.click(screen.getByTestId('graph-library'));
    expect(screen.getByTestId('ease-lib-save')).toBeDisabled();
    expect(screen.getByTestId('ease-lib-save')).toHaveAttribute('title');
    expect(screen.getByTestId('preset-share-easing')).toBeDisabled();
    cleanup();
    await mount({ scale: anim({ cubicBezier: [0.2, 0.1, 0.3, 1] }) });
    fireEvent.click(screen.getByTestId('graph-library'));
    expect(screen.getByTestId('ease-lib-save')).not.toBeDisabled();
  });
});
