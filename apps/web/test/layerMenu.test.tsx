// Menu chuột phải cho lớp (T-138): dựng App thật, chỉ giả phần tải tệp và phông.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react';

vi.mock('../src/lib/parseInWorker.ts', async () => {
  const { synthAst } = await import('../../../packages/render-core/test/helpers.ts');
  return { parseInWorker: vi.fn(async () => ({ ast: synthAst(), warnings: [], format: 'rpp', ms: 1, midi: undefined })) };
});
vi.mock('../src/lib/fonts.ts', () => ({ useFontsStatus: () => 'ready', loadBundledFont: async () => {} }));

import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { App } from '../src/App.tsx';

beforeEach(() => { localStorage.clear(); localStorage.setItem('dawviz.prefs.v1.ui', JSON.stringify({ modeChosen: true })); localStorage.setItem('dawviz.prefs.v1.buildPanelsBasic', JSON.stringify({ collapsed: { timeline: false } })); });
afterEach(() => { vi.restoreAllMocks(); });

async function openProject() {
  render(<I18nProvider><App /></I18nProvider>);
  const input = screen.getAllByTestId('file-input')[0];
  await act(async () => { fireEvent.change(input, { target: { files: [new File(['x'], 'song.rpp')] } }); });
  await waitFor(() => expect(screen.getByTestId('editor-props')).toBeInTheDocument());
  fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
}
const rows = () => [...document.querySelectorAll<HTMLElement>('li[data-layer]')];
const ids = () => rows().map((r) => r.dataset.layer!);
const nameBtn = (id: string) => document.querySelector<HTMLElement>(`li[data-layer="${id}"] button[aria-pressed]`)!;
const selected = () => ids().filter((id) => nameBtn(id).getAttribute('aria-pressed') === 'true');
const menu = () => screen.queryByTestId('layer-menu');
const item = (id: string) => within(screen.getByTestId('layer-menu')).getByTestId(`ctx-${id}`);
const off = (id: string) => item(id).getAttribute('aria-disabled') === 'true';
const rightClick = (el: Element) => fireEvent.contextMenu(el, { clientX: 40, clientY: 60 });

describe('menu chuột phải cho lớp (T-138)', () => {
  it('chưa chọn: chọn riêng lớp đó; đang chọn: giữ vùng chọn, mục chỉ cho một lớp bị tắt', async () => {
    await openProject();
    const [a, b, c] = ids();
    fireEvent.click(nameBtn(a));
    expect(rightClick(nameBtn(b))).toBe(false); // chặn menu của trình duyệt
    expect(selected()).toEqual([b]);
    expect(document.activeElement).toBe(item('duplicate'));
    expect(off('up')).toBe(false);
    expect(off('uncompose')).toBe(true);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(menu()).toBeNull();
    expect(document.activeElement).toBe(nameBtn(b));
    expect(selected()).toEqual([b]);

    fireEvent.click(nameBtn(c), { ctrlKey: true });
    rightClick(document.querySelector(`[data-clip-of="${c}"]`)!);
    expect(selected().sort()).toEqual([b, c].sort());
    for (const k of ['front', 'up', 'down', 'back', 'uncompose', 'to-text']) expect(off(k), k).toBe(true);
    for (const k of ['duplicate', 'remove', 'split', 'precompose', 'visible', 'lock']) expect(off(k), k).toBe(false);
  });

  it('↑/↓ đi vòng giữa các mục; chỗ không phải lớp giữ menu của trình duyệt', async () => {
    await openProject();
    expect(rightClick(screen.getByTestId('layers-head'))).toBe(true);
    expect(menu()).toBeNull();
    rightClick(nameBtn(ids()[0]));
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(item('remove'));
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(item('lock'));
    fireEvent.pointerDown(document.body);
    expect(menu()).toBeNull();
  });

  it('Shift+F10 và phím Menu mở menu của lớp đang có tiêu điểm', async () => {
    await openProject();
    const [, b] = ids();
    nameBtn(b).focus();
    fireEvent.keyDown(nameBtn(b), { key: 'F10', shiftKey: true });
    expect(menu()).not.toBeNull();
    expect(selected()).toEqual([b]);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(document.activeElement).toBe(nameBtn(b));
    fireEvent.keyDown(nameBtn(b), { key: 'ContextMenu' });
    expect(menu()).not.toBeNull();
  });

  it('thứ tự, nhân bản, xoá, ẩn/hiện đi qua đúng lệnh; lớp khoá không đổi, chỉ mở khoá được', async () => {
    await openProject();
    const first = ids(), [a, b] = first;
    rightClick(nameBtn(b)); fireEvent.click(item('front'));
    expect(ids()[0]).toBe(b);
    expect(menu()).toBeNull();
    rightClick(nameBtn(b));
    expect(off('front')).toBe(true); expect(off('up')).toBe(true);
    fireEvent.click(item('duplicate'));
    expect(ids()).toHaveLength(first.length + 1);
    const copy = selected()[0];
    rightClick(nameBtn(copy)); fireEvent.click(item('remove'));
    expect(ids()).toHaveLength(first.length);

    rightClick(nameBtn(a)); fireEvent.click(item('visible'));
    rightClick(nameBtn(a));
    expect(item('visible').textContent).toMatch(/Show|Hiện/);
    fireEvent.click(item('lock'));
    rightClick(nameBtn(a));
    for (const k of ['duplicate', 'remove', 'split', 'precompose', 'front', 'down', 'visible']) expect(off(k), k).toBe(true);
    fireEvent.click(item('remove'));
    expect(ids()).toContain(a);
    fireEvent.click(item('lock'));
    rightClick(nameBtn(a));
    expect(off('remove')).toBe(false);
  });

  it('ẩn nhiều lớp là một bước hoàn tác; gom rồi gỡ precomp từ menu', async () => {
    await openProject();
    const first = ids(), [a, b] = first;
    const hidden = () => document.querySelectorAll('[data-testid="layers"] .line-through').length;
    fireEvent.click(nameBtn(a)); fireEvent.click(nameBtn(b), { ctrlKey: true });
    const before = hidden();
    rightClick(nameBtn(a)); fireEvent.click(item('visible'));
    expect(hidden()).toBe(before + 2);
    fireEvent.keyDown(document.body, { key: 'z', ctrlKey: true });
    await waitFor(() => expect(hidden()).toBe(before));
    rightClick(nameBtn(a)); fireEvent.click(item('precompose'));
    expect(ids()).toHaveLength(first.length - 1);
    const comp = selected()[0];
    rightClick(nameBtn(comp));
    expect(off('uncompose')).toBe(false);
    fireEvent.click(item('uncompose'));
    expect(ids()).toHaveLength(first.length);
  });

  it('Chuyển thành Ô chữ: loại có phần vẽ riêng thì tắt kèm lý do', async () => {
    await openProject();
    fireEvent.click(screen.getByTestId('layers-add'));
    fireEvent.click(screen.getByTestId('add-text'));
    fireEvent.click(screen.getByTestId('text-tpl-TIME_BAR'));
    rightClick(nameBtn(selected()[0]));
    expect(off('to-text')).toBe(true);
    expect(item('to-text').getAttribute('aria-describedby')).toBeTruthy();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    fireEvent.click(screen.getByTestId('layers-add'));
    fireEvent.click(screen.getByTestId('add-text'));
    fireEvent.click(screen.getByTestId('text-tpl-SECTION'));
    rightClick(nameBtn(selected()[0]));
    expect(off('to-text')).toBe(false);
    fireEvent.click(item('to-text'));
    rightClick(nameBtn(selected()[0]));
    expect(off('to-text')).toBe(true);
  });

  it('khung video: chuột phải lên lớp chọn lớp trên cùng; chỗ trống giữ menu của trình duyệt', async () => {
    await openProject();
    const overlay = screen.getByTestId('editor-overlay'), svg = overlay.querySelector('svg')!;
    const [, , W, H] = svg.getAttribute('viewBox')!.split(' ').map(Number);
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: W, height: H, right: W, bottom: H, x: 0, y: 0 }) as DOMRect;
    expect(fireEvent.contextMenu(svg, { clientX: -50, clientY: -50 })).toBe(true);
    expect(menu()).toBeNull();
    expect(fireEvent.contextMenu(svg, { clientX: W / 2, clientY: H / 2 })).toBe(false);
    expect(menu()).not.toBeNull();
    expect(selected()).toHaveLength(1);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(document.activeElement).toBe(overlay);
  });

  it('macOS: Ctrl+bấm không bật/tắt vùng chọn', async () => {
    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel');
    await openProject();
    const [a, b] = ids();
    fireEvent.click(nameBtn(a));
    fireEvent.pointerDown(nameBtn(b), { button: 0, ctrlKey: true });
    fireEvent.click(nameBtn(b), { ctrlKey: true });
    fireEvent.pointerDown(document.querySelector(`[data-clip-of="${b}"]`)!, { button: 0, ctrlKey: true });
    expect(selected()).toEqual([a]);
    fireEvent.click(nameBtn(b), { metaKey: true });
    expect(selected().sort()).toEqual([a, b].sort());
  });
});
