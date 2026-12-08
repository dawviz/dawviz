// T-07: kiểm thử cấp ứng dụng cho hoàn tác. Dựng App thật (Render Core, store, phím tắt), chỉ giả phần tải tệp (Worker) và phông.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act, within, cleanup } from '@testing-library/react';

vi.mock('../src/lib/parseInWorker.ts', async () => {
  const { synthAst } = await import('../../../packages/render-core/test/helpers.ts');
  return { parseInWorker: vi.fn(async () => ({ ast: synthAst(), warnings: [], format: 'rpp', ms: 1, midi: undefined })) };
});
vi.mock('../src/lib/fonts.ts', () => ({ useFontsStatus: () => 'ready', loadBundledFont: async () => {} }));

import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { App } from '../src/App.tsx';
import { PRESET_LIMITS, SCENE_SCHEMA_VERSION, defaultScene } from '@dawviz/render-core';
import { buildPresetPack } from '../src/lib/presetPack.ts';

const ctrlZ = (el: Element | Window = document.body, extra: object = {}) => fireEvent.keyDown(el, { key: 'z', ctrlKey: true, ...extra });
const radios = () => [...screen.getByTestId('video-styles').querySelectorAll<HTMLElement>('[role="radio"]')];
const checked = () => radios().findIndex((r) => r.getAttribute('aria-checked') === 'true');
/** Ô số thay thanh trượt (D-57): đọc giá trị dạng số, đặt bằng gõ + Enter. */
/** Mục Hình thức chỉ còn ở Editor khi chọn Piano Roll (D-57): mở thẻ Editor và chọn Piano Roll nếu chưa thấy mục đó. */
function toLook() {
  const tab = screen.getByRole('tab', { name: /Studio|Dựng/ });
  if (tab.getAttribute('aria-selected') !== 'true') fireEvent.click(tab);
  if (screen.getByTestId('editor-props').querySelector('[data-testid="style-panel"]')) return;
  const open = screen.queryByTestId('editor-open-look');
  if (open) { fireEvent.click(open); return; }
  const btn = [...screen.getByTestId('layers').querySelectorAll<HTMLButtonElement>('button[aria-pressed]')].find((x) => /Piano roll/.test(x.textContent ?? '') && !x.getAttribute('aria-label'))!;
  fireEvent.click(btn);
}
const field = (re: RegExp) => { toLook(); return screen.getAllByRole('spinbutton', { name: re })[0] as HTMLInputElement; };
const val = (re: RegExp) => String(Number(field(re).getAttribute('aria-valuenow'))); // giá trị đã chốt (không phải chữ đang gõ)
const setVal = (re: RegExp, v: string) => { const el = field(re); fireEvent.focus(el); fireEvent.change(el, { target: { value: v } }); fireEvent.keyDown(el, { key: 'Enter' }); fireEvent.blur(el); };
const OPACITY = /^(Opacity|Độ đục(?! khi))/, RADIUS = /^(Corner radius|Bo góc)/, GLOW = /^(Glow|Phát sáng)$/;
/** Thêm chữ qua hộp thoại Chữ (D-78): menu Thêm → Chữ… → bấm mẫu. */
const addText = (id = 'blank') => { fireEvent.click(screen.getByTestId('layers-add')); fireEvent.click(screen.getByTestId('add-text')); fireEvent.click(screen.getByTestId(`text-tpl-${id}`)); };
/** jsdom không có elementFromPoint: giả lập theo toạ độ y. Trả hàm gỡ. */
const fakePoint = (at: (y: number) => Element) => { Object.defineProperty(document, 'elementFromPoint', { configurable: true, writable: true, value: (_x: number, y: number) => at(y) }); return () => { delete (document as unknown as Record<string, unknown>).elementFromPoint; }; };
const undoBtn = () => screen.getByTestId('undo-button') as HTMLButtonElement;
const redoBtn = () => screen.getByTestId('redo-button') as HTMLButtonElement;

async function openProject(name = 'song.rpp') {
  render(<I18nProvider><App /></I18nProvider>);
  await pick(name);
}
async function pick(name: string) {
  const input = screen.getAllByTestId('file-input')[0];
  await act(async () => { fireEvent.change(input, { target: { files: [new File(['x'], name)] } }); });
  await screen.findByTestId('video-styles');
  await waitFor(() => expect(screen.getByTestId('editor-props')).toBeInTheDocument());
}

// Hộp chọn chế độ lần đầu (T-60) đã trả lời: các test khác không bị hộp thoại đè lên. Test riêng của hộp này xoá cờ.
// Cơ bản mặc định đóng Timeline (T-169); phần lớn test dưới đây làm việc trên Timeline nên mở sẵn bằng bố cục đã lưu. Test riêng về mặc định xoá khoá này.
beforeEach(() => { localStorage.clear(); localStorage.setItem('dawviz.prefs.v1.ui', JSON.stringify({ modeChosen: true })); localStorage.setItem('dawviz.prefs.v1.buildPanelsBasic', JSON.stringify({ collapsed: { timeline: false } })); });

describe('hoàn tác trong ứng dụng (T-07)', () => {
  it('đổi phong cách video rồi Ctrl+Z trở về kiểu cũ; Ctrl+Shift+Z và Ctrl+Y làm lại', async () => {
    await openProject();
    expect(checked()).toBe(0);
    fireEvent.click(radios()[1]);
    expect(checked()).toBe(1);
    ctrlZ(radios()[1]); // focus vẫn ở nút radio vừa bấm
    expect(checked()).toBe(0);
    ctrlZ(document.body, { shiftKey: true, key: 'Z' });
    expect(checked()).toBe(1);
    ctrlZ(); expect(checked()).toBe(0);
    fireEvent.keyDown(document.body, { key: 'y', ctrlKey: true });
    expect(checked()).toBe(1);
    fireEvent.keyDown(document.body, { key: 'z', metaKey: true }); expect(checked()).toBe(0); // Cmd+Z
  });

  it('chỉnh tay, chọn bộ "Neon" ở mục 02, rồi Ctrl+Z: các chỉnh tay trở lại đủ', async () => {
    await openProject();
    setVal(OPACITY, '0.4');
    setVal(RADIUS, '9');
    setVal(GLOW, '0.6');
    const hand = [val(OPACITY), val(RADIUS), val(GLOW)];
    expect(hand).toEqual(['0.4', '9', '0.6']);
    const select = screen.getByTestId('note-preset') as HTMLSelectElement;
    fireEvent.change(select, { target: { value: 'neon' } });
    expect(select.value).toBe('neon');
    expect([val(OPACITY), val(RADIUS), val(GLOW)]).not.toEqual(hand);
    ctrlZ(select); // focus còn ở danh sách chọn: vẫn phải hoàn tác được
    expect([val(OPACITY), val(RADIUS), val(GLOW)]).toEqual(hand);
    expect(select.value).toBe('custom');
    fireEvent.keyDown(document.body, { key: 'y', ctrlKey: true });
    expect(select.value).toBe('neon');
  });

  it('mỗi phong cách giữ bản chỉnh dở của riêng nó: sang ô khác rồi quay lại vẫn còn; × về gốc; bấm lại ô đang chọn không mất gì', async () => {
    await openProject();
    const before = val(OPACITY);
    expect(screen.queryByTestId('edited-paper')).toBeNull();
    setVal(OPACITY, '0.3');
    expect(screen.getByTestId('edited-paper')).toBeInTheDocument();
    fireEvent.click(radios()[0]); // bấm lại ô đang chọn: không đổi gì
    expect(val(OPACITY)).toBe('0.3');
    fireEvent.click(radios()[1]);
    expect(checked()).toBe(1);
    expect(val(OPACITY)).not.toBe('0.3');
    expect(screen.getByTestId('edited-paper')).toBeInTheDocument(); // ô không chọn vẫn nhớ đã chỉnh
    expect(screen.getByTestId('preset-revert-paper')).toBeInTheDocument();
    fireEvent.click(radios()[0]);
    expect(checked()).toBe(0); expect(val(OPACITY)).toBe('0.3');
    fireEvent.click(screen.getByTestId('preset-revert-paper')); // × = về bản gốc
    expect(val(OPACITY)).toBe(before);
    expect(screen.queryByTestId('edited-paper')).toBeNull();
    ctrlZ(); expect(val(OPACITY)).toBe('0.3'); // hoàn tác vẫn được
  });

  it('kéo trên ô số (pointerdown → nhiều lần di chuyển → pointerup) là MỘT bước hoàn tác', async () => {
    await openProject();
    const s = field(OPACITY), start = val(OPACITY);
    s.setPointerCapture = () => {};
    fireEvent.pointerDown(s, { button: 0, pointerId: 1, pointerType: 'mouse', clientX: 10, clientY: 200 });
    for (const y of [210, 230, 250, 270]) fireEvent.pointerMove(s, { pointerId: 1, clientX: 10, clientY: y });
    fireEvent.pointerUp(s, { pointerId: 1 });
    const after = val(OPACITY);
    expect(after).not.toBe(start);
    ctrlZ();
    expect(val(OPACITY)).toBe(start);
    // chỉ một bước: nút Hoàn tác đã tắt, làm lại trả đúng giá trị sau khi kéo
    expect(undoBtn()).toBeDisabled();
    fireEvent.keyDown(document.body, { key: 'y', ctrlKey: true }); expect(val(OPACITY)).toBe(after);
  });

  it('Ctrl+Z không chạy khi đang gõ trong ô số (để trình duyệt hoàn tác chữ)', async () => {
    await openProject();
    setVal(OPACITY, '0.4');
    const box = field(OPACITY);
    act(() => box.focus());
    fireEvent.change(box, { target: { value: '0.2' } });
    const ev = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true, cancelable: true });
    act(() => { box.dispatchEvent(ev); });
    expect(ev.defaultPrevented).toBe(false);
    expect(val(OPACITY)).toBe('0.4');
    // Enter chốt một giá trị: một bước; rời ô rồi Ctrl+Z hoàn tác bước đó
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(val(OPACITY)).toBe('0.2');
    act(() => box.blur()); ctrlZ();
    expect(val(OPACITY)).toBe('0.4');
  });

  it('nút Hoàn tác/Làm lại ở thanh trên: tên kèm phím tắt, bật/tắt theo lịch sử, bấm được', async () => {
    await openProject();
    expect(undoBtn()).toBeDisabled(); expect(redoBtn()).toBeDisabled();
    expect(undoBtn().getAttribute('aria-label')).toMatch(/^(Undo|Hoàn tác) \((Ctrl\+Z|⌘Z)\)$/);
    expect(redoBtn().getAttribute('aria-label')).toMatch(/^(Redo|Làm lại) \((Ctrl\+Shift\+Z|⇧⌘Z)\)$/);
    fireEvent.click(radios()[1]);
    expect(undoBtn()).toBeEnabled(); expect(undoBtn().title).toMatch(/(video style|phong cách video)/i);
    fireEvent.click(undoBtn());
    expect(checked()).toBe(0); expect(undoBtn()).toBeDisabled(); expect(redoBtn()).toBeEnabled();
    fireEvent.click(redoBtn()); expect(checked()).toBe(1);
    expect(screen.getByRole('button', { name: /^(Undo|Hoàn tác) \(/ }).closest('header')).not.toBeNull();
  });

  it('ẩn/hiện và solo track hoàn tác được', async () => {
    await openProject();
    const eye = () => screen.getAllByRole('button', { name: /^(Hide|Ẩn)/ })[0];
    const solo = () => screen.getAllByRole('button', { name: /^(Solo)/ })[0];
    expect(eye()).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(eye()); expect(eye()).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(solo()); expect(solo()).toHaveAttribute('aria-pressed', 'true');
    ctrlZ(); expect(solo()).toHaveAttribute('aria-pressed', 'false'); expect(eye()).toHaveAttribute('aria-pressed', 'true');
    ctrlZ(); expect(eye()).toHaveAttribute('aria-pressed', 'false');
  });

  it('nạp dự án mới xoá lịch sử hoàn tác; thiết lập đã lưu (kiểu nốt đã chỉnh) vẫn còn', async () => {
    await openProject();
    setVal(OPACITY, '0.35');
    fireEvent.click(radios()[1]); ctrlZ(); // có cả hoàn tác lẫn làm lại
    expect(undoBtn()).toBeEnabled(); expect(redoBtn()).toBeEnabled();
    await pick('other.rpp');
    expect(undoBtn()).toBeDisabled(); expect(redoBtn()).toBeDisabled();
    expect(val(OPACITY)).toBe('0.35');
    ctrlZ(); fireEvent.keyDown(document.body, { key: 'y', ctrlKey: true });
    expect(val(OPACITY)).toBe('0.35');
  });

  it('mở lại ứng dụng: kiểu nốt đã lưu nạp vào store, lịch sử bắt đầu trống', async () => {
    const first = render(<I18nProvider><App /></I18nProvider>);
    await pick('song.rpp');
    setVal(OPACITY, '0.45');
    first.unmount();
    await openProject();
    expect(val(OPACITY)).toBe('0.45');
    expect(undoBtn()).toBeDisabled();
  });
});

describe('danh sách lịch sử (T-07 bước 2b)', () => {
  const toggle = () => screen.getByTestId('history-toggle');
  const items = () => screen.getAllByTestId('history-item');
  const eye = () => screen.getAllByRole('button', { name: /^(Hide|Ẩn)/ })[0];
  const solo = () => screen.getAllByRole('button', { name: /^Solo/ })[0];
  const pressed = (b: HTMLElement) => b.getAttribute('aria-pressed') === 'true';
  /** 6 bước: ẩn, solo, bỏ ẩn, bỏ solo, ẩn, đổi phong cách. */
  async function sixSteps() {
    await openProject();
    fireEvent.click(eye()); fireEvent.click(solo()); fireEvent.click(eye()); fireEvent.click(solo()); fireEvent.click(eye());
    fireEvent.click(radios()[1]);
  }

  it('lịch sử mới chỉ có mốc đầu: nút vẫn bấm được, danh sách chỉ hiện "Mở dự án" (bước hiện tại)', async () => {
    await openProject();
    expect(undoBtn()).toBeDisabled(); expect(toggle()).toBeEnabled();
    expect(toggle()).toHaveAttribute('aria-haspopup', 'menu'); expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(toggle().getAttribute('aria-label')).toMatch(/^(Edit history|Lịch sử chỉnh sửa)$/); expect(toggle().getAttribute('title')).toBe(toggle().getAttribute('aria-label'));
    expect(toggle().textContent).toBe(''); // chỉ có biểu tượng
    fireEvent.click(toggle());
    expect(items()).toHaveLength(1);
    expect(items()[0].textContent).toMatch(/^(Open project|Mở dự án)/); expect(items()[0]).toHaveAttribute('aria-current', 'step');
    fireEvent.keyDown(screen.getByTestId('history-menu'), { key: 'Escape' });
    expect(document.activeElement).toBe(toggle());
  });

  it('nút lịch sử nằm bên phải cả cụm Hoàn tác / Làm lại; mở bằng nút: mới nhất ở trên, mốc đầu "Mở dự án" ở cuối, bước hiện tại có aria-current', async () => {
    await sixSteps();
    expect(redoBtn().compareDocumentPosition(toggle()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(undoBtn().compareDocumentPosition(redoBtn()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    const li = items();
    expect(li).toHaveLength(7);
    expect(li[0].textContent).toMatch(/^(Video style|Phong cách video)/);
    expect(li[6].textContent).toMatch(/^(Open project|Mở dự án)/);
    expect(li.filter((e) => e.getAttribute('aria-current') === 'step')).toEqual([li[0]]);
    expect(li[0].className).toMatch(/bg-selection/); expect(li[0].className).not.toMatch(/bg-accent(?!\/)/);
    expect(li[0].querySelector('span[aria-hidden].bg-accent.w-1')).not.toBeNull(); // vạch chọn 4 px màu nhấn
    expect(li.slice(1).every((e) => e.getAttribute('aria-current') === null)).toBe(true);
  });

  it('bấm một bước: lùi liên tiếp tới đó, các bước sau hiện mờ; tới bước mới nhất thì làm lại hết', async () => {
    await sixSteps();
    expect(checked()).toBe(1);
    fireEvent.click(toggle()); fireEvent.click(items()[4]); // vị trí 2: sau "ẩn" và "solo"
    expect(checked()).toBe(0); expect(pressed(eye())).toBe(true); expect(pressed(solo())).toBe(true);
    fireEvent.click(toggle());
    const li = items();
    expect(li.filter((e) => e.getAttribute('aria-current') === 'step').map((e) => e.dataset.position)).toEqual(['2']);
    expect(li.filter((e) => /text-faint/.test(e.className)).map((e) => e.dataset.position)).toEqual(['6', '5', '4', '3']);
    fireEvent.click(li[0]); // bước mới nhất
    expect(checked()).toBe(1); expect(pressed(eye())).toBe(true); expect(pressed(solo())).toBe(false);
    fireEvent.click(toggle()); fireEvent.click(items()[6]); // mốc đầu
    expect(pressed(eye())).toBe(false); expect(pressed(solo())).toBe(false); expect(checked()).toBe(0);
    expect(undoBtn()).toBeDisabled();
  });

  it('thao tác mới sau khi lùi thì bỏ các bước làm lại (lịch sử một nhánh)', async () => {
    await sixSteps();
    fireEvent.click(toggle()); fireEvent.click(items()[3]); // vị trí 3
    expect(redoBtn()).toBeEnabled();
    fireEvent.click(solo());
    expect(redoBtn()).toBeDisabled();
    fireEvent.click(toggle());
    expect(items()).toHaveLength(5); // 3 bước cũ + bước mới + mốc đầu
    expect(items().some((e) => /text-faint/.test(e.className))).toBe(false);
  });

  it('bàn phím: ArrowDown mở; ↑/↓/Home/End đi trong danh sách; Enter nhảy tới bước; Esc đóng và trả focus; thông báo bước vừa tới', async () => {
    await sixSteps();
    toggle().focus();
    fireEvent.keyDown(toggle(), { key: 'ArrowDown' });
    const li = () => items();
    expect(document.activeElement).toBe(li()[0]); // focus vào bước hiện tại
    const menu = screen.getByTestId('history-menu');
    fireEvent.keyDown(menu, { key: 'ArrowDown' }); expect(document.activeElement).toBe(li()[1]);
    fireEvent.keyDown(menu, { key: 'ArrowDown' }); expect(document.activeElement).toBe(li()[2]);
    fireEvent.keyDown(menu, { key: 'ArrowUp' }); expect(document.activeElement).toBe(li()[1]);
    fireEvent.keyDown(menu, { key: 'End' }); expect(document.activeElement).toBe(li()[6]);
    fireEvent.keyDown(menu, { key: 'ArrowDown' }); expect(document.activeElement).toBe(li()[0]); // vòng
    fireEvent.keyDown(menu, { key: 'ArrowUp' }); expect(document.activeElement).toBe(li()[6]);
    fireEvent.keyDown(menu, { key: 'Home' }); expect(document.activeElement).toBe(li()[0]);
    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(screen.queryByTestId('history-menu')).toBeNull(); expect(document.activeElement).toBe(toggle()); expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    // Enter trên một dòng = bấm dòng đó (nút gốc): nhảy về vị trí 1 (sau "ẩn")
    fireEvent.keyDown(toggle(), { key: 'ArrowDown' });
    const target = li().find((e) => e.dataset.position === '1')!;
    target.focus(); fireEvent.click(target); // trình duyệt đổi Enter/Space thành click trên <button>
    expect(pressed(eye())).toBe(true); expect(pressed(solo())).toBe(false); expect(checked()).toBe(0);
    expect(screen.queryByTestId('history-menu')).toBeNull(); expect(document.activeElement).toBe(toggle());
    expect(screen.getByTestId('history-announce').textContent).toMatch(/^(Now at|Đã tới bước): (Hide|Ẩn) /);
  });

  it('Esc không làm gì khi danh sách đóng; bấm ra ngoài thì đóng; hoàn tác/làm lại cũng thông báo', async () => {
    await sixSteps();
    fireEvent.click(toggle()); expect(screen.getByTestId('history-menu')).toBeInTheDocument();
    fireEvent.pointerDown(document.body); expect(screen.queryByTestId('history-menu')).toBeNull();
    ctrlZ();
    expect(screen.getByTestId('history-announce').textContent).toMatch(/^(Undone|Đã hoàn tác): (Video style|Phong cách video)/);
    fireEvent.keyDown(document.body, { key: 'y', ctrlKey: true });
    expect(screen.getByTestId('history-announce').textContent).toMatch(/^(Redone|Đã làm lại): /);
    fireEvent.click(redoBtn());
  });

  it('đổi ngôn ngữ thì nhãn trong danh sách đổi theo; nhãn có "trước → sau" cho giá trị số', async () => {
    await openProject();
    setVal(OPACITY, '0.7');
    fireEvent.click(toggle());
    const text = (e: HTMLElement) => e.querySelector('span.truncate')!.textContent;
    const first = () => text(items()[0]);
    const lang = screen.getAllByRole('combobox').find((c) => [...(c as HTMLSelectElement).options].some((o) => o.value === 'vi')) as HTMLSelectElement;
    fireEvent.change(lang, { target: { value: 'en' } });
    expect(first()).toBe('Opacity 1 → 0.70');
    fireEvent.change(lang, { target: { value: 'vi' } });
    expect(first()).toBe('Độ đục 1 → 0,70');
    expect(text(items().at(-1)!)).toBe('Mở dự án');
    fireEvent.change(lang, { target: { value: 'en' } });
    expect(text(items().at(-1)!)).toBe('Open project');
  });
});

describe('preset .json trong cột Video styles (T-07)', () => {
  const feed = async (text: string, size = text.length) => {
    const f = new File([text], 'p.json', { type: 'application/json' }); Object.defineProperty(f, 'size', { value: size });
    await act(async () => { fireEvent.change(screen.getByTestId('preset-input'), { target: { files: [f] } }); });
  };
  const valid = (extra: object = {}) => JSON.stringify({ schemaVersion: SCENE_SCHEMA_VERSION, presetName: 'Test X', canvas: { designWidth: 1280, designHeight: 720 }, widgets: [], ...extra });
  const page = () => document.body.textContent ?? '';
  beforeEach(() => { try { localStorage.removeItem('dawviz.prefs.v1.userPresets'); } catch { /* bỏ qua */ } });

  it('ô dấu cộng: nạp preset hợp lệ thành ô mới, báo đã mở, hoàn tác được; ô có nút tải xuống', async () => {
    await openProject();
    expect(screen.getByTestId('preset-add')).toBeInTheDocument();
    await feed(valid());
    await waitFor(() => expect(screen.getByTestId('preset-status').textContent).toMatch(/Test X/));
    expect(screen.getByRole('radio', { name: /Test X/ })).toBeChecked();
    expect(screen.queryByText(/WARN_|ERR_/)).toBeNull();
    expect(undoBtn()).toBeEnabled();
    ctrlZ();
    await waitFor(() => expect(screen.getByRole('radio', { name: /Test X/ })).not.toBeChecked());
    // tải xuống từ chính ô đó
    const created: Blob[] = [];
    (URL as any).createObjectURL = (b: Blob) => { created.push(b); return 'blob:x'; }; (URL as any).revokeObjectURL = () => {};
    const names: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) { names.push(this.download); });
    fireEvent.click(screen.getByRole('button', { name: /(Download|Tải xuống) “Test X”/ }));
    click.mockRestore();
    expect(created).toHaveLength(1); expect(names).toEqual(['test-x.json']);
    const saved = JSON.parse(await created[0].text());
    expect(saved.schemaVersion).toBe(SCENE_SCHEMA_VERSION); expect(saved.canvas.designWidth).toBe(1280);
  });

  it('preset đã thêm nhớ theo trình duyệt; xoá khỏi ô thì mất', async () => {
    await openProject();
    await feed(valid());
    await waitFor(() => expect(screen.getByRole('radio', { name: /Test X/ })).toBeInTheDocument());
    expect(JSON.parse(localStorage.getItem('dawviz.prefs.v1.userPresets')!).items).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /(Delete|Xoá) “Test X”/ }));
    // Xoá không hoàn tác được nên hỏi trước: Giữ lại thì không đổi gì, Xoá thì mất.
    fireEvent.click(screen.getByTestId('preset-delete-confirm-cancel'));
    expect(screen.getByRole('radio', { name: /Test X/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /(Delete|Xoá) “Test X”/ }));
    fireEvent.click(screen.getByTestId('preset-delete-confirm-ok'));
    await waitFor(() => expect(screen.queryByRole('radio', { name: /Test X/ })).toBeNull());
    expect(JSON.parse(localStorage.getItem('dawviz.prefs.v1.userPresets')!).items).toHaveLength(0);
  });

  it('preset của người dùng cũng giữ bản chỉnh dở; × về bản đã lưu; ↓ tải đúng bản đang thấy', async () => {
    await openProject();
    await feed(valid({ widgets: [{ type: 'PIANO_ROLL', id: 'pr', layout: { x: 0, y: 0, width: 1280, height: 720, rotation: 0 } }] }));
    await waitFor(() => expect(screen.getByTestId(/^user-preset-/)).toBeInTheDocument());
    // Sau khi chỉnh ta ở thẻ Editor (cột còn trong DOM nhưng ẩn): truy cập theo testid, không theo vai trò.
    const li = () => screen.getByTestId(/^user-preset-/);
    const radio = () => li().querySelector<HTMLElement>('[role="radio"]')!;
    const btn = (re: RegExp) => [...li().querySelectorAll<HTMLButtonElement>('button:not([role="radio"])')].find((b) => re.test(b.getAttribute('aria-label') ?? ''))!;
    expect(radio().getAttribute('aria-checked')).toBe('true');
    const before = val(OPACITY);
    setVal(OPACITY, '0.4');
    expect(within(li()).getByTestId(/^edited-/)).toBeInTheDocument();
    fireEvent.click(radios()[0]); // sang Paper
    expect(radio().getAttribute('aria-checked')).toBe('false');
    fireEvent.click(radio()); // quay lại: còn nguyên chỉnh sửa
    expect(val(OPACITY)).toBe('0.4');
    const created: Blob[] = [];
    (URL as any).createObjectURL = (b: Blob) => { created.push(b); return 'blob:x'; }; (URL as any).revokeObjectURL = () => {};
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    fireEvent.click(btn(/Download|Tải xuống/));
    click.mockRestore();
    expect(JSON.parse(await created[0].text()).widgets[0].properties.noteStyle.base.opacity).toBe(0.4);
    fireEvent.click(btn(/Revert|Về bản gốc/));
    expect(val(OPACITY)).toBe(before);
  });

  it('T-84: chế độ trang: chọn Ô nhịp thì đổi ô số giây thành số ô nhịp mỗi trang; hiện nốt trước; hoàn tác', async () => {
    await openProject();
    toLook();
    expect(screen.queryByTestId('page-unit')).toBeNull();               // chế độ cuộn: không có
    fireEvent.click(screen.getByTestId('scroll-PAGE'));
    expect(screen.getByTestId('page-unit')).toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: /(Page length|Độ dài trang)/ })).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('page-unit-BARS'));
    await waitFor(() => expect(screen.getByRole('spinbutton', { name: /(Bars per page|Số ô nhịp mỗi trang)/ })).toBeInTheDocument());
    expect(screen.queryByRole('spinbutton', { name: /(Page length|Độ dài trang)/ })).toBeNull();
    setVal(/(Show notes ahead|Hiện nốt trước)/, '2'); expect(val(/(Show notes ahead|Hiện nốt trước)/)).toBe('2');
    ctrlZ(); await waitFor(() => expect(val(/(Show notes ahead|Hiện nốt trước)/)).toBe('0'));
    ctrlZ(); await waitFor(() => expect(screen.getByRole('spinbutton', { name: /(Page length|Độ dài trang)/ })).toBeInTheDocument());
  });

  it('nhân bản thành preset: ô mới nhận bản đã chỉnh và được chọn, ô nguồn về nguyên gốc', async () => {
    await openProject();
    toLook(); fireEvent.click(screen.getByTestId('scroll-PAGE'));
    expect(screen.getByTestId('edited-paper')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('preset-duplicate-paper'));
    const li = await waitFor(() => screen.getByTestId(/^user-preset-/));
    expect(li.querySelector('[role="radio"]')!.getAttribute('aria-checked')).toBe('true');
    expect(screen.queryByTestId('edited-paper')).toBeNull();
    expect(JSON.parse(localStorage.getItem('dawviz.prefs.v1.userPresets')!).items[0].scene.widgets[0].properties.scrollMode).toBe('PAGE');
    expect(li.textContent).toMatch(/copy|bản sao/);
  });

  it('tải lại trang: bản chỉnh dở của ô đang chọn và của ô khác vẫn còn (localStorage)', async () => {
    await openProject();
    toLook(); fireEvent.click(screen.getByTestId('scroll-PAGE')); // chỉnh Paper (không nằm trong tuỳ chọn kiểu nốt đã nhớ từ trước)
    fireEvent.click(radios()[1]); // sang Tối: Paper được cất lại
    await act(async () => { await new Promise((r) => setTimeout(r, 450)); });
    cleanup();
    await openProject();
    expect(screen.getByTestId('edited-paper')).toBeInTheDocument(); // Paper vẫn nhớ là đã chỉnh
    fireEvent.click(radios()[0]);
    toLook(); expect(screen.getByTestId('scroll-PAGE').getAttribute('aria-checked')).toBe('true');
  });

  it('preset cũ 0.3.0: nạp và hiện cảnh báo đã nâng phiên bản', async () => {
    await openProject();
    await feed(valid({ schemaVersion: '0.3.0' }));
    await waitFor(() => expect(page()).toMatch(new RegExp(SCENE_SCHEMA_VERSION.replace(/\./g, '\\.'))));
  });

  it('preset hỏng, quá lớn, mới hơn: hiện lỗi đã dịch, không đổi scene, không thêm ô, không thêm bước hoàn tác', async () => {
    await openProject();
    const before = screen.getAllByRole('radio').length;
    for (const [text, size, re] of [
      ['{ không phải json', undefined, /(damaged|hỏng)/i],
      [valid(), PRESET_LIMITS.maxBytes + 1, /(larger|lớn hơn)/i],
      [valid({ schemaVersion: '0.21.0' }), undefined, /(newer|mới hơn)/i],
    ] as [string, number | undefined, RegExp][]) {
      await feed(text, size);
      await waitFor(() => expect(page()).toMatch(re));
    }
    expect(screen.getAllByRole('radio')).toHaveLength(before);
    expect(undoBtn()).toBeDisabled();
  });

  it('preset độc hại: khoá __proto__ bị bỏ và có cảnh báo; không làm bẩn Object.prototype', async () => {
    await openProject();
    await feed(`{"schemaVersion":"${SCENE_SCHEMA_VERSION}","__proto__":{"polluted":1},"canvas":{},"widgets":[]}`);
    await waitFor(() => expect(page()).toMatch(/(not allowed|không được phép)/));
    expect(({} as any).polluted).toBeUndefined();
  });
});

describe('khoảng hiển thị và phase (T-81)', () => {
  const layerBtn = (re: RegExp) => [...screen.getByTestId('layers').querySelectorAll<HTMLButtonElement>('button[aria-pressed]')].find((b) => re.test(b.textContent ?? '') && !b.getAttribute('aria-label'))!;
  const typeIn = (el: HTMLElement, v: string) => { fireEvent.change(el, { target: { value: v } }); fireEvent.keyDown(el, { key: 'Enter' }); };
  const rect = (el: HTMLElement) => { el.getBoundingClientRect = () => ({ left: 0, right: 200, width: 200, top: 0, bottom: 20, height: 20, x: 0, y: 0, toJSON() {} }); };
  it('D-69: không còn mục Khoảng hiển thị ở Thuộc tính, số mục liền nhau; hiện dần kéo bằng tay nắm trên thanh, một bước hoàn tác', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(layerBtn(/Piano roll/));
    expect(screen.queryByTestId('vis-ranges')).toBeNull();
    expect(screen.queryByTestId('vis-limit')).toBeNull();
    const nums = [...screen.getByTestId('editor-props').querySelectorAll('section span[aria-hidden]')].map((x) => x.textContent ?? '').filter((t) => /^\d\d$/.test(t));
    expect(nums.length).toBeGreaterThan(4);
    expect(nums).toEqual(nums.map((_, i) => String(i + 1).padStart(2, '0')));
    const bar = document.querySelector<HTMLElement>('[data-clip][aria-pressed="true"]')!;
    const handle = bar.querySelector<HTMLElement>('[data-fade="in"]')!;
    rect(bar);
    fireEvent.pointerDown(handle, { button: 0, clientX: 2, clientY: 2 });
    fireEvent.pointerMove(window, { clientX: 40, clientY: 2 });
    fireEvent.pointerUp(window, {});
    await waitFor(() => expect(bar.querySelector('[data-testid="fade-ramp-in"]')).toBeInTheDocument());
    expect(bar.querySelector('[data-testid="fade-ramp-in"]')!.className).not.toMatch(/gradient/); // Datamatics: không gradient
    expect(undoBtn().title).toMatch(/Fade|Hiện dần/);
    ctrlZ(); await waitFor(() => expect(bar.querySelector('[data-testid="fade-ramp-in"]')).toBeNull());
  });
  it('T-52: kéo mốc giữa hai đoạn track trên timeline dời cả hai đầu, một bước hoàn tác', async () => {
    localStorage.setItem('dawviz.prefs.v1.ui', JSON.stringify({ mode: 'advanced', modeChosen: true, more: {} }));
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(layerBtn(/Chord|Hợp âm/));
    fireEvent.click(await screen.findByTestId('track-range-add'));
    fireEvent.click(await screen.findByTestId('track-range-add'));
    await waitFor(() => expect(document.querySelector('[data-range-edge="to"]')).toBeInTheDocument());
    const to0 = () => (screen.getByTestId('track-range-to-0') as HTMLInputElement).value, from1 = () => (screen.getByTestId('track-range-from-1') as HTMLInputElement).value;
    const before = to0(); expect(from1()).toBe(before);
    const handle = document.querySelector<HTMLElement>('[data-range-edge="to"]')!;
    fireEvent.pointerDown(handle, { button: 0, clientX: 100, clientY: 2 });
    fireEvent.pointerMove(window, { clientX: 160, clientY: 2 });
    fireEvent.pointerUp(window, {});
    await waitFor(() => expect(to0()).not.toBe(before));
    expect(from1()).toBe(to0());
    ctrlZ(); await waitFor(() => expect(to0()).toBe(before));
    expect(from1()).toBe(before);
  });
  it('nốt chủ: chọn một nốt, hoàn tác về chưa đặt', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    const sel = screen.getByTestId('tonic-select') as HTMLSelectElement; expect(sel.value).toBe('');
    fireEvent.change(sel, { target: { value: '7' } });
    await waitFor(() => expect((screen.getByTestId('tonic-select') as HTMLSelectElement).value).toBe('7'));
    expect(undoBtn().title).toMatch(/G|Sol|nốt chủ|key/i);
    ctrlZ(); await waitFor(() => expect((screen.getByTestId('tonic-select') as HTMLSelectElement).value).toBe(''));
  });
  it('phase trên làn Phase của Timeline (D-69): thêm tại vạch phát, đặt tên, dời bằng Alt+→, xoá bằng Delete; hoàn tác', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    expect(screen.queryByTestId('phase-0')).toBeNull();
    expect(screen.queryByTestId('phase-list')).toBeNull(); // không còn mục Phase ở bảng Thuộc tính
    fireEvent.click(screen.getByTestId('phase-add'));
    const input = await screen.findByTestId('phase-name-input') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '  Verse  ' } }); fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('phase-0').textContent).toBe('Verse'));
    fireEvent.change(screen.getAllByLabelText(/^(Seek|Tua)$/)[0], { target: { value: '2' } });
    fireEvent.click(screen.getByTestId('phase-add'));
    fireEvent.keyDown(await screen.findByTestId('phase-name-input'), { key: 'Escape' });
    await waitFor(() => expect(screen.getByTestId('phase-1')).toBeInTheDocument());
    expect(screen.getByTestId('phase-1').getAttribute('aria-label')).toMatch(/0:02/);
    fireEvent.keyDown(screen.getByTestId('phase-0'), { key: 'ArrowRight', altKey: true, shiftKey: true }); // +1 s
    await waitFor(() => expect(screen.getByTestId('phase-0').getAttribute('aria-label')).toMatch(/Verse.*0:01/));
    fireEvent.keyDown(screen.getByTestId('phase-1'), { key: 'Delete' });
    await waitFor(() => expect(screen.queryByTestId('phase-1')).toBeNull());
    ctrlZ(); await waitFor(() => expect(screen.getByTestId('phase-1')).toBeInTheDocument());
  });
});

describe('thẻ Editor (T-68)', () => {
  const layerBtn = (re: RegExp) => [...screen.getByTestId('layers').querySelectorAll<HTMLButtonElement>('button[aria-pressed]')].find((b) => re.test(b.textContent ?? '') && !b.getAttribute('aria-label'))!;
  it('chọn từ Lớp, gõ Y ra ngoài khung → cảnh báo + "Đưa vào khung"; một bước hoàn tác mỗi lần', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    expect(screen.getByTestId('editor-noselection')).toBeInTheDocument();
    fireEvent.click(layerBtn(/Piano roll/));
    const y = screen.getByRole('spinbutton', { name: /^(Y position|Vị trí Y)$/ }) as HTMLInputElement;
    fireEvent.focus(y); fireEvent.change(y, { target: { value: '5000' } }); fireEvent.keyDown(y, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('editor-outside')).toBeInTheDocument());
    expect(undoBtn().title).toMatch(/Move Piano roll to|Dời Piano roll tới/);
    fireEvent.click(screen.getByRole('button', { name: /Bring into frame|Đưa vào khung/ }));
    await waitFor(() => expect(screen.queryByTestId('editor-outside')).toBeNull());
    ctrlZ(); await waitFor(() => expect(screen.getByTestId('editor-outside')).toBeInTheDocument());
  });
  it('khoá ở Lớp: vẫn chọn được, ô số bị khoá, có nút Mở khoá; điểm neo chỉ hiện ở Nâng cao', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(screen.getByRole('button', { name: /^(Lock|Khoá) Piano roll$/ }));
    fireEvent.click(layerBtn(/Piano roll/));
    expect(screen.getByTestId('editor-locked')).toBeInTheDocument();
    expect((screen.getByRole('spinbutton', { name: /^(X position|Vị trí X)$/ }) as HTMLInputElement).disabled).toBe(true);
    expect(screen.queryByTestId('anchor-picker')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^(Unlock|Mở khoá)$/ }));
    expect((screen.getByRole('spinbutton', { name: /^(X position|Vị trí X)$/ }) as HTMLInputElement).disabled).toBe(false);
    fireEvent.click(screen.getByRole('radio', { name: /Advanced|Nâng cao/ }));
    expect(screen.getByTestId('anchor-picker')).toBeInTheDocument();
  });
  it('thứ tự lớp: nút lên/xuống một bậc, Ctrl+Shift+] lên trên cùng, Alt+↓ trên dòng Lớp, kéo thả dòng; mỗi lần một bước hoàn tác', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    const names = () => [...screen.getByTestId('layers').querySelectorAll('li')].map((li) => li.querySelector('button')!.textContent);
    const start = names();
    const last = start.at(-1)!;
    fireEvent.click(layerBtn(new RegExp(`^${last}$`)));
    expect(screen.getByTestId('layer-down')).toBeDisabled();
    fireEvent.click(screen.getByTestId('layer-up'));
    expect(names().at(-2)).toBe(last);
    fireEvent.keyDown(screen.getByTestId('editor'), { code: 'BracketRight', key: ']', ctrlKey: true, shiftKey: true });
    expect(names()[0]).toBe(last);
    expect(screen.getByTestId('layer-front')).toBeDisabled();
    fireEvent.keyDown(layerBtn(new RegExp(`^${last}$`)), { key: 'ArrowDown', altKey: true });
    expect(names()[1]).toBe(last);
    // Kéo dòng đầu thả vào dòng cuối. jsdom không có DragEvent nên không có clientY: coi như nửa trên → chèn TRƯỚC dòng cuối.
    const rows = () => [...screen.getByTestId('layers').querySelectorAll('li')];
    const top = names()[0], dt = { data: {} as Record<string, string>, types: ['text/x-dawviz-layer'], setData(k: string, v: string) { this.data[k] = v; }, getData(k: string) { return this.data[k]; }, effectAllowed: '', dropEffect: '' };
    fireEvent.dragStart(rows()[0].querySelector('[data-testid="layer-grip"]')!, { dataTransfer: { ...dt, setDragImage() {} } as any });
    const end = rows().at(-1)!;
    fireEvent.dragOver(end, { dataTransfer: dt });
    expect(screen.getByTestId('layer-drop')).toBeInTheDocument();
    fireEvent.drop(end, { dataTransfer: dt });
    expect(names().at(-2)).toBe(top);
    expect(screen.queryByTestId('layer-drop')).toBeNull();
    for (let i = 0; i < 4; i++) ctrlZ();
    expect(names()).toEqual(start);
  });
  it('Lớp: mỗi dòng có tay nắm 6 chấm; hàng đầu có mắt (hiện hết trước rồi ẩn hết, hoàn tác được) và khoá tổng', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    const rows = screen.getByTestId('layers').querySelectorAll('li');
    expect(screen.getAllByTestId('layer-grip').length).toBe(rows.length);
    const hidden = () => screen.getByTestId('layers').querySelectorAll('.line-through').length;
    fireEvent.click(screen.getByTestId('layers-all-visible'));
    expect(hidden()).toBe(rows.length);
    ctrlZ(); expect(hidden()).toBe(0);
    fireEvent.click(screen.getByTestId('layers-lock-all'));
    expect(screen.getByTestId('layers-lock-all')).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(layerBtn(/Piano roll/));
    expect(screen.getByTestId('editor-locked')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('layers-lock-all'));
    expect(screen.queryByTestId('editor-locked')).toBeNull();
  });
  it('tên widget ở đầu bảng, mục 01 là "Vị trí và kích thước"; ↺ ở X/Y/W/H và Góc chỉ hiện khi đã đổi, đưa về bố cục của phong cách', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(layerBtn(/Piano roll/));
    expect(screen.getByTestId('editor-selected').textContent).toMatch(/Piano roll/);
    expect(screen.getByTestId('section-transform').textContent).toMatch(/Position and size|Vị trí và kích thước/);
    const props = screen.getByTestId('editor-props');
    const resets = () => [...props.querySelectorAll('[data-testid="section-transform"] [data-testid="reset"], [data-testid="section-rotation"] [data-testid="reset"]')];
    expect(resets().length).toBe(0);
    const wbox = screen.getByRole('spinbutton', { name: /^(Width|Chiều rộng)$/ });
    const w0 = wbox.getAttribute('aria-valuenow');
    fireEvent.focus(wbox); fireEvent.change(wbox, { target: { value: '300' } }); fireEvent.keyDown(wbox, { key: 'Enter' }); fireEvent.blur(wbox);
    const ang = screen.getByRole('spinbutton', { name: /^(Angle|Góc)$/ });
    fireEvent.focus(ang); fireEvent.change(ang, { target: { value: '30' } }); fireEvent.keyDown(ang, { key: 'Enter' }); fireEvent.blur(ang);
    expect(resets().length).toBe(2);
    fireEvent.click(screen.getByRole('button', { name: /(Width|Chiều rộng)/ }));
    expect(screen.getByRole('spinbutton', { name: /^(Width|Chiều rộng)$/ }).getAttribute('aria-valuenow')).toBe(w0);
    fireEvent.click(screen.getByRole('button', { name: /(Reset angle|Đưa góc về 0)/ }));
    expect(resets().length).toBe(0);
  });
  it('lớp đã khoá đứng yên trong danh sách: không có tay nắm, không kéo được, nút và phím đổi thứ tự không có tác dụng', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    const names = () => [...screen.getByTestId('layers').querySelectorAll('li')].map((li) => li.querySelector('button')!.textContent);
    const start = names(), last = start.at(-1)!;
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^(Lock|Khoá) ${last}$`) }));
    const row = screen.getByTestId('layers').querySelector(`li[data-locked]`)!;
    expect(row.querySelector('[data-testid="layer-grip"]')).toBeNull();
    expect(screen.getAllByTestId('layer-grip').length).toBe(start.length - 1);
    fireEvent.click(layerBtn(new RegExp(`^${last}$`)));
    expect(screen.getByTestId('layer-up')).toBeDisabled();
    fireEvent.keyDown(screen.getByTestId('editor'), { code: 'BracketRight', key: ']', ctrlKey: true, shiftKey: true });
    fireEvent.keyDown(layerBtn(new RegExp(`^${last}$`)), { key: 'ArrowUp', altKey: true });
    expect(names()).toEqual(start);
  });
  it('neo X/Y có nút ↺ riêng, chỉ hiện khi lệch tâm, đưa đúng trục đó về 50%', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('radio', { name: /Advanced|Nâng cao/ }));
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(layerBtn(/Piano roll/));
    const ax = () => screen.getByRole('spinbutton', { name: /^(Anchor X|Neo X)$/ });
    const resetX = () => screen.queryByRole('button', { name: /(Anchor X|Neo X).*50%/ });
    expect(resetX()).toBeNull();
    fireEvent.focus(ax()); fireEvent.change(ax(), { target: { value: '100' } }); fireEvent.keyDown(ax(), { key: 'Enter' }); fireEvent.blur(ax());
    expect(ax().getAttribute('aria-valuenow')).toBe('100');
    fireEvent.click(resetX()!);
    expect(ax().getAttribute('aria-valuenow')).toBe('50');
    expect(resetX()).toBeNull();
  });
  it('Hình thức chỉ ở Editor (D-57): Preview không có; chưa chọn gì thì có lối tắt chọn Piano Roll; mục Hình thức đứng ngay sau Vị trí', async () => {
    await openProject();
    expect(screen.getByTestId('editor-props').querySelector('[data-testid="style-panel"]')).toBeNull();
    expect(screen.getByTestId('editor-props').querySelector('[data-testid="section-look"]')).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(screen.getByTestId('editor-open-look'));
    const props = screen.getByTestId('editor-props');
    const ids = [...props.querySelectorAll('section')].map((x) => x.getAttribute('data-testid'));
    expect(ids.slice(0, 2)).toEqual(['section-transform', 'section-look']);
    setVal(OPACITY, '0.25');
    expect(val(OPACITY)).toBe('0.25');
    fireEvent.click(layerBtn(/Title|Tên bài/));
    expect(props.querySelector('[data-testid="style-panel"]')).toBeNull();
  });
  it('T-68: thêm widget từ menu (được chọn ngay), nhân bản Ctrl+D, xoá bằng Delete, hoàn tác trả lại; mục Thiết lập và Chữ đứng sau Vị trí', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    const count = () => screen.getByTestId('layers').querySelectorAll('li').length;
    const n0 = count();
    addText('CHORD_DETECTION');
    expect(count()).toBe(n0 + 1);
    expect(screen.getByTestId('editor-selected').textContent).toMatch(/(Chord|Hợp âm) 2/);
    const ids = [...screen.getByTestId('editor-props').querySelectorAll('section')].map((x) => x.getAttribute('data-testid'));
    expect(ids.slice(0, 3)).toEqual(['section-transform', 'section-settings', 'section-text']);
    fireEvent.click(screen.getByTestId('ws-always-notes').querySelector('input')!);
    expect(undoBtn()).toBeEnabled();
    fireEvent.keyDown(screen.getByTestId('editor'), { key: 'd', code: 'KeyD', ctrlKey: true });
    expect(count()).toBe(n0 + 2);
    fireEvent.keyDown(screen.getByTestId('editor'), { key: 'Delete' });
    expect(count()).toBe(n0 + 1);
    ctrlZ(); await waitFor(() => expect(count()).toBe(n0 + 2));
  });
  it('T-53: thêm Phổ tần: có mục Thiết lập; đổi sang Tròn thì hiện Bán kính và ẩn Góc; hoàn tác trả lại hình thẳng', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(screen.getByTestId('layers-add'));
    fireEvent.click(screen.getByRole('menuitem', { name: /^(Spectrum|Phổ tần)$/ }));
    await waitFor(() => expect(screen.getByTestId('editor-selected').textContent).toMatch(/(Spectrum|Phổ tần)/));
    const ids = [...screen.getByTestId('editor-props').querySelectorAll('section')].map((x) => x.getAttribute('data-testid'));
    expect(ids.slice(0, 2)).toEqual(['section-transform', 'section-settings']);
    const num = (re: RegExp) => screen.queryByRole('spinbutton', { name: re });
    expect(num(/^(Angle|Góc) \(°\)$/)).toBeInTheDocument(); expect(num(/^(Circle radius|Bán kính vòng)$/)).toBeNull();
    fireEvent.click(within(screen.getByTestId('editor-props')).getByRole('radio', { name: /^(Circle|Tròn)$/ }));
    await waitFor(() => expect(num(/^(Circle radius|Bán kính vòng)$/)).toBeInTheDocument());
    expect(num(/^(Angle|Góc) \(°\)$/)).toBeNull();
    ctrlZ(); await waitFor(() => expect(num(/^(Angle|Góc) \(°\)$/)).toBeInTheDocument());
  });
  it('T-20: thêm Hạt: có mục Thiết lập, đổi màu sang Một màu thì hiện ô màu; hoàn tác', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(screen.getByTestId('layers-add'));
    fireEvent.click(screen.getByRole('menuitem', { name: /^(Particles|Hạt)$/ }));
    await waitFor(() => expect(screen.getByTestId('editor-selected').textContent).toMatch(/(Particles|Hạt)/));
    const ids = [...screen.getByTestId('editor-props').querySelectorAll('section')].map((x) => x.getAttribute('data-testid'));
    expect(ids.slice(0, 2)).toEqual(['section-transform', 'section-settings']);
    expect(screen.getByRole('spinbutton', { name: /^(Particles per note|Số hạt mỗi nốt)$/ })).toBeInTheDocument();
    const settings = () => within(screen.getByTestId('section-settings')); // mục Hoạt hình cũng liệt kê "Màu hạt" trong danh sách thuộc tính, nên chỉ xét mục Thiết lập
    expect(settings().queryByLabelText(/^(Particle colour|Màu hạt)/)).toBeNull();
    fireEvent.click(within(screen.getByTestId('editor-props')).getByRole('radio', { name: /^(One colour|Một màu)$/ }));
    await waitFor(() => expect(settings().getAllByText(/^(Particle colour|Màu hạt)$/).length).toBeGreaterThan(0));
    ctrlZ(); await waitFor(() => expect(settings().queryAllByText(/^(Particle colour|Màu hạt)$/)).toHaveLength(0));
  });
  it('Timeline keyframe: bật đồng hồ, thêm keyframe tại vạch phát, chỉnh đường cong ở Inspector, xoá bằng Delete; hoàn tác được', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    addText();
    await waitFor(() => expect(screen.getByTestId('editor-selected').textContent).toMatch(/(Text box|Ô chữ)/));
    // D-69: Timeline mở sẵn ở timeline lớp (tầng 1); nút Keyframe ở bảng Thuộc tính mở tầng 2 của lớp đang chọn.
    expect(screen.getByTestId('timeline-panel')).toHaveAttribute('data-open');
    expect(screen.getByTestId('layer-timeline')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('props-open-keys'));
    await waitFor(() => expect(screen.getByTestId('keyframe-timeline')).toBeInTheDocument());
    expect(screen.getByTestId('timeline-crumbs').textContent).toMatch(/(Keyframes|Keyframe) · (Text box|Ô chữ)/);
    expect(screen.queryByTestId('section-keyframe')).toBeNull(); // chưa chọn gì trên Timeline: không có mục Keyframe
    fireEvent.click(screen.getByTestId('tl-watch-position'));
    // Vị trí = x + y: một hình thoi gộp cả hai keyframe
    await waitFor(() => expect(document.querySelector('[data-key="layout.x#0"]')).toHaveAttribute('data-refs', 'layout.x#0 layout.y#0'));
    expect(screen.getByTestId('tl-watch-position')).toHaveAttribute('aria-pressed', 'true');
    // keyframe mới được chọn sẵn → mục 01 Keyframe ở cột Thiết lập; keyframe đầu chưa có đường cong đi tới
    const ins = () => within(screen.getByTestId('section-keyframe'));
    await waitFor(() => expect(ins().getByTestId('keyinsp-first')).toBeInTheDocument());
    expect(screen.getByTestId('section-keyframe').querySelector('span[aria-hidden]')?.textContent).toBe('01');
    // tua tới 2 s rồi thêm keyframe tại vạch phát → keyframe thứ hai được chọn, chỉnh được đường cong
    fireEvent.change(screen.getAllByLabelText(/^(Seek|Tua)$/)[0], { target: { value: '2' } });
    fireEvent.click(screen.getByTestId('tl-here-position'));
    await waitFor(() => expect(document.querySelector('[data-key="layout.x#1"]')).toHaveAttribute('aria-pressed', 'true'));
    fireEvent.click(ins().getByTestId('keyinsp-ease'));
    fireEvent.click(ins().getByTestId('ease-option-easeInQuad'));
    await waitFor(() => expect(ins().getByTestId('keyinsp-ease')).toHaveAttribute('data-value', 'easeInQuad'));
    expect(ins().queryByTestId('keyinsp-first')).toBeNull();
    // ↺ đưa đường cong về đều; Bỏ chọn đóng mục Keyframe
    fireEvent.click(within(screen.getByTestId('section-keyframe')).getByRole('button', { name: /^(Back to an even curve|Về đường cong đều)$/ }));
    await waitFor(() => expect(ins().getByTestId('keyinsp-ease')).toHaveAttribute('data-value', 'linear'));
    // Delete trên Timeline xoá keyframe đang chọn (cả x và y; không xoá widget)
    fireEvent.keyDown(document.querySelector('[data-key="layout.x#1"]')!, { key: 'Delete' });
    await waitFor(() => expect(document.querySelector('[data-key="layout.x#1"]')).toBeNull());
    expect(screen.getByTestId('editor-selected').textContent).toMatch(/(Text box|Ô chữ)/);
    // không còn keyframe nào đang chọn: Delete trong Timeline không lọt ra Editor để xoá widget
    fireEvent.keyDown(screen.getByTestId('tl-row-position'), { key: 'Delete' });
    expect(screen.getByTestId('editor-selected').textContent).toMatch(/(Text box|Ô chữ)/);
    expect(document.querySelector('[data-key="layout.x#0"]')).toBeInTheDocument();
    ctrlZ(); await waitFor(() => expect(document.querySelector('[data-key="layout.x#1"]')).toHaveAttribute('data-refs', 'layout.x#1 layout.y#1'));
    // Vị trí đang có keyframe: gõ X ở cột Thiết lập (vạch phát ở 2 s, chưa có keyframe ở đó) → thêm keyframe, không đổi bố cục tĩnh
    fireEvent.change(screen.getAllByLabelText(/^(Seek|Tua)$/)[0], { target: { value: '4' } });
    const x = screen.getByTestId('editor-geometry').querySelector('input')!;
    fireEvent.focus(x); fireEvent.change(x, { target: { value: '321' } }); fireEvent.keyDown(x, { key: 'Enter' }); fireEvent.blur(x);
    await waitFor(() => expect(document.querySelector('[data-key="layout.x#2"]')).toBeInTheDocument());
  });
  it('Timeline: chọn hàng thuộc tính để đổi sang Theo nhạc ở Inspector, làn hiện thanh Theo nhạc; bỏ hoạt hình, hoàn tác', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    addText();
    await waitFor(() => expect(screen.getByTestId('editor-selected').textContent).toMatch(/(Text box|Ô chữ)/));
    fireEvent.click(screen.getByTestId('props-open-keys'));
    fireEvent.click(await screen.findByTestId('tl-row-opacity'));
    const ins = () => within(screen.getByTestId('section-keyframe'));
    await waitFor(() => expect(ins().getByTestId('keyinsp-mode')).toBeInTheDocument());
    fireEvent.click(ins().getByTestId('keyinsp-mode-bind'));
    await waitFor(() => expect(ins().getByTestId('keyinsp-bind')).toBeInTheDocument());
    expect(document.querySelector('[data-lane="opacity"]')).toHaveAttribute('data-mode', 'bind');
    fireEvent.click(ins().getByTestId('keyinsp-remove'));
    await waitFor(() => expect(document.querySelector('[data-lane="opacity"]')).toHaveAttribute('data-mode', 'none'));
    ctrlZ(); await waitFor(() => expect(document.querySelector('[data-lane="opacity"]')).toHaveAttribute('data-mode', 'bind'));
  });
  it('Timeline: nhấn ◆ rồi kéo qua các dòng khác đặt keyframe tại vạch phát cho cả dòng đi qua, một bước hoàn tác', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    addText();
    await waitFor(() => expect(screen.getByTestId('editor-selected').textContent).toMatch(/(Text box|Ô chữ)/));
    fireEvent.click(screen.getByTestId('props-open-keys'));
    await screen.findByTestId('keyframe-timeline');
    const dia = (id: string) => screen.getByTestId(`tl-here-${id}`);
    const rowEl = (id: string) => document.querySelector(`[data-row="${id}"]`) as HTMLElement;
    const orig = (document as { elementFromPoint?: unknown }).elementFromPoint;
    (document as { elementFromPoint: (x: number, y: number) => Element | null }).elementFromPoint = (_x, y) => (y >= 200 ? rowEl('opacity') : y >= 100 ? rowEl('scale') : rowEl('position'));
    try {
      fireEvent.pointerDown(dia('position'), { button: 0, clientX: 10, clientY: 10, pointerId: 1 });
      fireEvent.pointerMove(window, { clientX: 10, clientY: 120, pointerId: 1 });
      fireEvent.pointerMove(window, { clientX: 10, clientY: 220, pointerId: 1 });
      fireEvent.pointerUp(window, { pointerId: 1 });
    } finally { (document as { elementFromPoint?: unknown }).elementFromPoint = orig; }
    await waitFor(() => expect(document.querySelector('[data-lane="opacity"]')).toHaveAttribute('data-mode', 'keys'));
    for (const id of ['position', 'scale', 'opacity']) expect(document.querySelector(`[data-lane="${id}"]`)).toHaveAttribute('data-mode', 'keys');
    expect(document.querySelector('[data-lane="layout.rotation"]')).toHaveAttribute('data-mode', 'none');
    ctrlZ(); // một lần hoàn tác trả cả ba dòng
    await waitFor(() => expect(document.querySelector('[data-lane="position"]')).toHaveAttribute('data-mode', 'none'));
    for (const id of ['scale', 'opacity']) expect(document.querySelector(`[data-lane="${id}"]`)).toHaveAttribute('data-mode', 'none');
  });
  it('Panel thẻ Dựng (T-169): Ctrl+B thu gọn Phong cách video, Ctrl+Alt+B thu gọn Thuộc tính; dải mỏng mở lại', async () => {
    await openProject();
    expect(screen.getByTestId('video-styles')).toBeInTheDocument();
    fireEvent.keyDown(document.body, { key: 'b', code: 'KeyB', ctrlKey: true });
    await waitFor(() => expect(screen.getByTestId('rail-styles')).toBeInTheDocument());
    expect(screen.queryByTestId('video-styles')).toBeNull();
    fireEvent.keyDown(document.body, { key: 'b', code: 'KeyB', ctrlKey: true, altKey: true });
    await waitFor(() => expect(screen.getByTestId('rail-props')).toBeInTheDocument());
    expect(screen.queryByTestId('editor-props')).toBeNull();
    fireEvent.click(screen.getByTestId('rail-styles')); fireEvent.click(screen.getByTestId('rail-props'));
    await waitFor(() => expect(screen.getByTestId('editor-props')).toBeInTheDocument());
    expect(screen.getByTestId('video-styles')).toBeInTheDocument();
  });
  it('thẻ Dựng (T-169): một thẻ thay Xem trước và Chỉnh sửa; Cơ bản mở với Timeline đóng (thanh phát lớn + dải Cảnh), Ctrl+J mở Timeline (thanh phát gọn, không dải Cảnh)', async () => {
    localStorage.removeItem('dawviz.prefs.v1.buildPanelsBasic');
    await openProject();
    expect(screen.getAllByRole('tab').map((t) => t.id)).toEqual(['tab-build', 'tab-library', 'tab-settings']);
    expect(screen.getByRole('tab', { name: /Studio|Dựng/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('timeline-panel')).not.toHaveAttribute('data-open');
    expect(screen.getByTestId('build-transport')).toBeInTheDocument();
    expect(screen.getByTestId('build-below')).toBeInTheDocument(); // dải Cảnh (chỉ vẽ khi có cảnh) và lưới track
    expect(screen.queryByTestId('editor-transport')).toBeNull();
    // Chưa chọn widget: mục Bài và Track của thẻ Xem trước cũ đứng trước mục của Editor.
    const secs = [...screen.getByTestId('editor-props').querySelectorAll('[data-testid^="section-"]')].map((e) => e.getAttribute('data-testid'));
    expect(secs.filter((x) => ['section-song', 'section-tracks', 'section-selection'].includes(x!))).toEqual(['section-song', 'section-tracks', 'section-selection']);
    fireEvent.keyDown(document.body, { key: 'j', code: 'KeyJ', ctrlKey: true });
    await waitFor(() => expect(screen.getByTestId('timeline-panel')).toHaveAttribute('data-open'));
    expect(screen.getByTestId('editor-transport')).toBeInTheDocument();
    expect(screen.queryByTestId('build-transport')).toBeNull();
    expect(screen.queryByTestId('build-below')).toBeNull();
  });
  it('thẻ Dựng (T-169): Nâng cao mở Timeline sẵn; mỗi chế độ giữ bố cục riêng', async () => {
    localStorage.removeItem('dawviz.prefs.v1.buildPanelsBasic');
    localStorage.setItem('dawviz.prefs.v1.ui', JSON.stringify({ mode: 'advanced', modeChosen: true, more: {} }));
    await openProject();
    expect(screen.getByTestId('timeline-panel')).toHaveAttribute('data-open');
    fireEvent.keyDown(document.body, { key: 'j', code: 'KeyJ', ctrlKey: true });
    await waitFor(() => expect(screen.getByTestId('timeline-panel')).not.toHaveAttribute('data-open'));
    fireEvent.click(screen.getByRole('radio', { name: /Basic|Cơ bản/ }));
    await waitFor(() => expect(screen.getByTestId('build-transport')).toBeInTheDocument()); // Cơ bản: Timeline đóng sẵn
    expect(JSON.parse(localStorage.getItem('dawviz.prefs.v1.buildPanelsAdvanced')!).collapsed.timeline).toBe(true);
    expect(JSON.parse(localStorage.getItem('dawviz.prefs.v1.buildPanelsBasic')!).collapsed.timeline).toBe(true);
  });
  it('thẻ Dựng chưa có dự án (UI-DIRECTION 8.8): chỉ màn trống ở giữa, không vẽ cột Phong cách, Thuộc tính, Timeline; có dự án thì hiện đủ', async () => {
    render(<I18nProvider><App /></I18nProvider>);
    expect(screen.getByTestId('file-drop')).toBeInTheDocument();
    for (const id of ['editor-props', 'timeline-panel', 'video-styles', 'rail-styles', 'rail-props']) expect(screen.queryByTestId(id)).toBeNull();
    expect(localStorage.getItem('dawviz.prefs.v1.buildPanelsBasic')).not.toContain('"props":true');
    await pick('song.rpp');
    expect(screen.getByTestId('editor-props')).toBeInTheDocument();
    expect(screen.getByTestId('timeline-panel')).toBeInTheDocument();
  });
  it('sân khấu sạch (D-57): Cơ bản không vẽ khung chờ của widget chưa chọn, Nâng cao có', async () => {
    await openProject();
    expect(document.querySelectorAll('[data-testid="idle-outline"]').length).toBe(0);
    fireEvent.click(screen.getByRole('radio', { name: /Advanced|Nâng cao/ }));
    await waitFor(() => expect(document.querySelectorAll('[data-testid="idle-outline"]').length).toBeGreaterThan(0));
  });
  it('Panel Timeline (D-69): mở sẵn và chứa cột lớp; Ctrl+J đóng/mở; Ctrl+Alt+B thu gọn Thuộc tính; không còn cột Lớp riêng', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    expect(screen.getByTestId('timeline-panel')).toHaveAttribute('data-open');
    expect(within(screen.getByTestId('timeline-panel')).getByTestId('layers')).toBeInTheDocument();
    expect(screen.queryByTestId('rail-layers')).toBeNull();
    fireEvent.keyDown(document.body, { key: 'j', code: 'KeyJ', ctrlKey: true });
    await waitFor(() => expect(screen.getByTestId('timeline-panel')).not.toHaveAttribute('data-open'));
    fireEvent.keyDown(document.body, { key: 'b', code: 'KeyB', ctrlKey: true, altKey: true });
    await waitFor(() => expect(screen.getByTestId('rail-props')).toBeInTheDocument());
    fireEvent.click(screen.getByTestId('rail-props'));
    fireEvent.keyDown(document.body, { key: 'j', code: 'KeyJ', ctrlKey: true });
    await waitFor(() => expect(screen.getByTestId('layers')).toBeInTheDocument());
  });
  it('T-73: thêm Ô chữ, gõ { hiện gợi ý chỗ giữ, bấm gợi ý điền {tên}; Enter ở ô nhiều dòng không áp, rời ô mới áp (một bước hoàn tác)', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    addText();
    const box = within(screen.getByTestId('widget-settings')).getByRole('textbox') as HTMLTextAreaElement;
    expect(box.tagName).toBe('TEXTAREA');
    expect(screen.queryByTestId('placeholder-hints')).toBeNull();
    box.focus();
    fireEvent.change(box, { target: { value: 'BPM {bp', selectionStart: 7, selectionEnd: 7 } });
    box.setSelectionRange(7, 7); fireEvent.select(box);
    const hints = await screen.findByTestId('placeholder-hints');
    expect(hints.textContent).toBe('{bpm}');
    fireEvent.click(within(hints).getByRole('button', { name: '{bpm}' }));
    expect(box.value).toBe('BPM {bpm}');
    expect(undoBtn().title).toMatch(/Add Text box|Thêm Ô chữ/); // chưa áp: còn đang gõ, bước cuối vẫn là lúc thêm
    fireEvent.blur(box);
    expect(undoBtn().title).not.toMatch(/Add Text box|Thêm Ô chữ/); // đã áp chữ: một bước mới
  });
  it('T-73: nút {bpm}/{title} dưới ô chữ chèn tên tại con trỏ trong một bước hoàn tác', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    addText();
    const quick = screen.getByTestId('placeholder-quick');
    expect(quick.textContent).toBe('{bpm}{title}');
    const box = within(screen.getByTestId('widget-settings')).getByRole('textbox') as HTMLTextAreaElement;
    box.focus(); fireEvent.change(box, { target: { value: 'ab' } }); box.setSelectionRange(1, 1);
    fireEvent.click(within(quick).getByRole('button', { name: /\{bpm\}/ }));
    expect(box.value).toBe('a{bpm}b');
    expect(undoBtn().title).not.toMatch(/Add Text box|Thêm Ô chữ/); // đã áp ngay: một bước hoàn tác mới
  });
  it('T-73: Ô chữ chọn track riêng (Cơ bản): Chọn track hiện danh sách; bấm một dòng, Bỏ chọn/Chọn tất cả, kéo qua nhiều dòng là MỘT bước hoàn tác', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    addText();
    const boxes = () => within(screen.getByTestId('widget-tracks')).queryAllByRole('checkbox');
    const on = () => boxes().map((b) => b.getAttribute('aria-checked') === 'true');
    expect(boxes()).toHaveLength(0);
    fireEvent.click(within(screen.getByTestId('widget-tracks')).getByRole('radio', { name: /^(Choose|Chọn track)$/ }));
    expect(boxes().length).toBeGreaterThan(1);
    expect(on().every(Boolean)).toBe(true);
    fireEvent.click(screen.getByTestId('tracks-none'));
    expect(on().some(Boolean)).toBe(false);
    fireEvent.click(boxes()[0], { detail: 0 });                    // bàn phím (Space/Enter): đảo một dòng
    expect(on()).toEqual(boxes().map((_, i) => i === 0));
    fireEvent.click(screen.getByTestId('tracks-all'));
    expect(on().every(Boolean)).toBe(true);
    // kéo qua mọi dòng từ dòng đầu: bấm xuống dòng 1 (đang bật → tắt), kéo tới hết → tất cả tắt, cả lần kéo là một bước hoàn tác
    const rows = boxes(), restore = fakePoint((y) => rows[Math.min(rows.length - 1, Math.max(0, Math.round(y / 10)))]);
    fireEvent.pointerDown(rows[0], { button: 0, isPrimary: true, clientX: 0, clientY: 0 });
    fireEvent(window, Object.assign(new Event('pointermove'), { clientX: 0, clientY: 10 * (rows.length - 1) }));
    fireEvent(window, new Event('pointerup'));
    restore();
    expect(on().some(Boolean)).toBe(false);
    ctrlZ();
    await waitFor(() => expect(on().every(Boolean)).toBe(true));   // một lần hoàn tác trả cả dãy
  });
  it('đổi tên lớp: nhấp đúp (hoặc F2) → Enter áp, là một bước hoàn tác; trùng tên lớp khác → giữ tên cũ và báo; Esc bỏ; để trống → về tên theo loại', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    const names = () => [...screen.getByTestId('layers').querySelectorAll('li')].map((li) => li.textContent?.trim());
    const first = () => screen.getByTestId('layers').querySelectorAll<HTMLButtonElement>('li button[aria-pressed]:not([data-paint])')[0];
    const second = () => screen.getByTestId('layers').querySelectorAll<HTMLButtonElement>('li button[aria-pressed]:not([data-paint])')[1];
    const oldFirst = first().textContent!, oldSecond = second().textContent!;
    const type = (v: string, key = 'Enter') => { const i = screen.getByTestId('layer-name-input'); fireEvent.change(i, { target: { value: v } }); fireEvent.keyDown(i, { key }); };
    fireEvent.doubleClick(first());
    type('Tiêu đề chính');
    expect(first().textContent).toBe('Tiêu đề chính');
    expect(undoBtn().title).toMatch(/Tiêu đề chính/);
    // trùng tên lớp khác (không phân biệt hoa/thường): giữ tên cũ, báo lý do
    fireEvent.doubleClick(second());
    type(oldFirst.toUpperCase() === 'TIÊU ĐỀ CHÍNH' ? 'TIÊU ĐỀ CHÍNH' : 'tiêu đề chính');
    expect(second().textContent).toBe(oldSecond);
    expect(screen.getByTestId('layer-name-error').textContent).toMatch(/tiêu đề chính/i);
    // Esc: bỏ
    fireEvent.doubleClick(second());
    type('Không áp', 'Escape');
    expect(second().textContent).toBe(oldSecond);
    // F2 trên lớp đang chọn
    fireEvent.click(second());
    fireEvent.keyDown(screen.getByTestId('editor'), { key: 'F2' });
    type('Lớp hai');
    expect(second().textContent).toBe('Lớp hai');
    // để trống: về tên theo loại
    fireEvent.doubleClick(second()); type('   ');
    expect(second().textContent).toBe(oldSecond);
    ctrlZ(); await waitFor(() => expect(second().textContent).toBe('Lớp hai'));
    expect(names().length).toBeGreaterThan(1);
  });
  it('Thiết lập: mọi điều khiển có ↺ khi khác bộ dựng sẵn; bấm ↺ hoặc Alt+nhấp nhãn khôi phục, mỗi lần là MỘT bước hoàn tác; nhãn của dòng chưa đổi không bị Alt+nhấp làm gì', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(screen.getByTestId('layers-add'));
    fireEvent.click(screen.getByRole('menuitem', { name: /^(Progress bar|Thanh tiến độ)$/ }));
    const box = () => within(screen.getByTestId('widget-settings'));
    const thick = () => box().getByRole('spinbutton', { name: /^(Thickness|Độ dày)$/ }) as HTMLInputElement;
    const resets = () => box().queryAllByTestId('reset');
    const D = thick().getAttribute('aria-valuenow');
    expect(resets()).toHaveLength(0);
    // ô số: đổi → ↺ hiện → bấm → về mốc
    fireEvent.focus(thick()); fireEvent.change(thick(), { target: { value: '33' } }); fireEvent.keyDown(thick(), { key: 'Enter' }); fireEvent.blur(thick());
    expect(thick().getAttribute('aria-valuenow')).toBe('33');
    expect(resets()).toHaveLength(1);
    expect(resets()[0].title).toMatch(/(Alt|Option)\+/);                 // chú thích nói về Alt/Option+nhấp
    fireEvent.click(resets()[0]);
    expect(thick().getAttribute('aria-valuenow')).toBe(D);
    expect(resets()).toHaveLength(0);
    ctrlZ(); await waitFor(() => expect(thick().getAttribute('aria-valuenow')).toBe('33'));   // một lần hoàn tác = trở lại 33
    // Alt+nhấp vào nhãn (không phải vào ô) cũng khôi phục
    fireEvent.click(box().getByText(/^(Thickness|Độ dày)$/), { altKey: true });
    expect(thick().getAttribute('aria-valuenow')).toBe(D);
    // ô tick: Alt+nhấp nhãn dòng CHƯA đổi không đảo ô; đã đổi thì khôi phục thay vì đảo
    const show = () => box().getByRole('checkbox', { name: /^(Show the time|Hiện thời gian)$/ }) as HTMLInputElement;
    expect(show().checked).toBe(true);
    fireEvent.click(box().getByText(/^(Show the time|Hiện thời gian)$/), { altKey: true });
    expect(show().checked).toBe(true);
    fireEvent.click(show());
    expect(show().checked).toBe(false);
    expect(resets()).toHaveLength(1);
    fireEvent.click(box().getByText(/^(Show the time|Hiện thời gian)$/), { altKey: true });
    expect(show().checked).toBe(true);
    expect(resets()).toHaveLength(0);
    // chọn một lựa chọn khác ở nhóm nút: ↺ hiện, bấm trả về
    fireEvent.click(box().getByRole('radio', { name: /^(Vertical|Dọc)$/ }));
    expect(resets().length).toBeGreaterThan(0);
    fireEvent.click(resets()[0]);
    expect(box().getByRole('radio', { name: /^(Horizontal|Ngang)$/ }).getAttribute('aria-checked')).toBe('true');
  });
  it('↺ phủ các ô ngoài Thiết lập (1): Bắt dính và Hiện trong video; Alt+nhấp nhãn cũng khôi phục', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(layerBtn(/Time|Thời gian/));
    const props = () => within(screen.getByTestId('editor-props'));
    const tick = (re: RegExp) => props().getByRole('checkbox', { name: re }) as HTMLInputElement;
    const resetFor = (re: RegExp) => props().queryAllByTestId('reset').find((x) => re.test(x.getAttribute('aria-label') ?? ''));
    const GRID = /^(Snap to grid|Bắt theo lưới)$/, SHOW = /^(Show in video|Hiện trong video)$/;
    expect(tick(GRID).checked).toBe(true);
    fireEvent.click(tick(GRID));
    expect(tick(GRID).checked).toBe(false);
    expect(resetFor(/Snap to grid|Bắt theo lưới/)).toBeTruthy();
    fireEvent.click(props().getByText(GRID), { altKey: true });             // Alt+nhấp nhãn: không đảo ô, mà khôi phục
    expect(tick(GRID).checked).toBe(true);
    expect(resetFor(/Snap to grid|Bắt theo lưới/)).toBeUndefined();
    fireEvent.click(tick(SHOW));
    expect(tick(SHOW).checked).toBe(false);
    fireEvent.click(resetFor(/Show in video|Hiện trong video/)!);
    expect(tick(SHOW).checked).toBe(true);
  });
  it('↺ phủ các ô ngoài Thiết lập (2): Căn lề của mục Chữ, ô tick Bàn phím của hình thức nốt', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(screen.getByTestId('layers-add'));
    fireEvent.click(screen.getByRole('menuitem', { name: /^(Progress bar|Thanh tiến độ)$/ }));
    const align = () => within(screen.getByTestId('text-align'));
    const checkedOf = () => align().getAllByRole('radio').find((r) => r.getAttribute('aria-checked') === 'true')!.textContent;
    const orig = checkedOf();
    const other = align().getAllByRole('radio').find((r) => r.textContent !== orig)!;
    fireEvent.click(other);
    expect(checkedOf()).toBe(other.textContent);
    const row = screen.getByTestId('text-align').parentElement!.parentElement!;
    fireEvent.click(within(row).getByTestId('reset'));
    expect(checkedOf()).toBe(orig);
    // Bàn phím: công tắc ở tiêu đề nhóm Bàn phím (T-125); đảo → ↺ cạnh công tắc → bấm trả về. Hình thức không còn ô tick trùng.
    toLook();
    expect(within(screen.getByTestId('style-panel')).queryByRole('checkbox', { name: /^(Show piano keyboard|Hiện bàn phím piano)$/ })).toBeNull();
    const kb = () => screen.getByTestId('ws-sec-toggle-keyboard.enabled') as HTMLInputElement;
    const k0 = kb().checked;
    fireEvent.click(kb());
    expect(kb().checked).toBe(!k0);
    fireEvent.click(within(kb().parentElement!).getByTestId('reset'));
    expect(kb().checked).toBe(k0);
  });
  it('mốc ↺ của widget mới là mặc định của loại; Ô chữ: Chọn track có ↺ về "Mọi track đang hiện"', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    addText();
    const picker = () => within(screen.getByTestId('widget-tracks'));
    expect(picker().queryAllByTestId('reset')).toHaveLength(0);
    fireEvent.click(picker().getByRole('radio', { name: /^(Choose|Chọn track)$/ }));
    expect(picker().queryAllByTestId('reset')).toHaveLength(1);
    fireEvent.click(picker().getByTestId('reset'));
    expect(picker().getByRole('radio', { name: /^(All showing|Mọi track đang hiện)$/ }).getAttribute('aria-checked')).toBe('true');
  });
  it('timeline lớp (D-69): Ctrl+K tách lớp tại vạch phát, Ctrl+G gom thành precomp, nhấp đúp mở precomp, Esc quay ra; hoàn tác từng bước', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    const rows = () => [...screen.getByTestId('layers').querySelectorAll('li')];
    const n0 = rows().length;
    fireEvent.click(layerBtn(/Piano roll/));
    fireEvent.change(screen.getAllByLabelText(/^(Seek|Tua)$/)[0], { target: { value: '2' } });
    fireEvent.keyDown(screen.getByTestId('layer-timeline'), { key: 'k', code: 'KeyK', ctrlKey: true });
    await waitFor(() => expect(rows()).toHaveLength(n0 + 1));
    expect(undoBtn().title).toMatch(/Split|Tách/);
    // hai thanh nối nhau tại 0:02: bản sao (đang chọn) bắt đầu ở đó
    const copyBar = document.querySelector<HTMLElement>('[data-clip][aria-pressed="true"]')!;
    expect(copyBar.getAttribute('aria-label')).toMatch(/0:02/);
    fireEvent.keyDown(screen.getByTestId('layer-timeline'), { key: 'g', code: 'KeyG', ctrlKey: true });
    await waitFor(() => expect(screen.getByTestId('layers').textContent).toMatch(/Precomp 1/));
    expect(rows()).toHaveLength(n0 + 1);
    expect(undoBtn().title).toMatch(/Precompose|Gom/);
    const compBar = document.querySelector<HTMLElement>('[data-clip][aria-pressed="true"]')!;
    fireEvent.doubleClick(compBar);
    await waitFor(() => expect(screen.getByTestId('stage-comp').textContent).toMatch(/Precomp 1/));
    expect(screen.getByTestId('timeline-crumbs').textContent).toMatch(/(Main timeline|Timeline chính).*Precomp 1/);
    expect(rows()).toHaveLength(1); // bên trong: chỉ bản sao của Piano Roll
    fireEvent.keyDown(screen.getByTestId('editor'), { key: 'Escape' });
    await waitFor(() => expect(screen.queryByTestId('stage-comp')).toBeNull());
    ctrlZ(); await waitFor(() => expect(screen.getByTestId('layers').textContent).not.toMatch(/Precomp 1/));
    ctrlZ(); await waitFor(() => expect(rows()).toHaveLength(n0));
  });
  it('timeline lớp: kéo mép cuối thanh để cắt, kéo giữa thanh để dời; mỗi lần kéo là một bước hoàn tác', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(layerBtn(/Piano roll/));
    const bar = () => document.querySelector<HTMLElement>('[data-clip][aria-pressed="true"]')!;
    const label = () => bar().getAttribute('aria-label') ?? '';
    const rect = (el: HTMLElement) => { el.getBoundingClientRect = () => ({ left: 0, right: 200, width: 200, top: 0, bottom: 20, height: 20, x: 0, y: 0, toJSON() {} }); };
    expect(label()).toMatch(/0:00.*(the end|hết bài)/);
    rect(bar());
    fireEvent.pointerDown(bar(), { button: 0, clientX: 198, clientY: 5 }); // mép phải: cắt
    fireEvent.pointerMove(window, { clientX: 150, clientY: 5 });
    fireEvent.pointerUp(window, {});
    await waitFor(() => expect(label()).not.toMatch(/(the end|hết bài)/));
    expect(undoBtn().title).toMatch(/Trim|Cắt mép/);
    const trimmed = label();
    rect(bar());
    fireEvent.pointerDown(bar(), { button: 0, clientX: 100, clientY: 5 }); // giữa: dời
    fireEvent.pointerMove(window, { clientX: 140, clientY: 5, altKey: true });
    fireEvent.pointerMove(window, { clientX: 160, clientY: 5, altKey: true });
    fireEvent.pointerUp(window, {});
    await waitFor(() => expect(label()).not.toBe(trimmed));
    expect(label()).not.toMatch(/: 0:00/);
    expect(undoBtn().title).toMatch(/Move 1 layer in time|Dời 1 lớp theo thời gian/);
    ctrlZ(); await waitFor(() => expect(label()).toBe(trimmed)); // cả lần kéo dời là một bước
    ctrlZ(); await waitFor(() => expect(label()).toMatch(/(the end|hết bài)/));
  });
  it('Video styles (T-168, D-86): đích là lớp precomp đang chọn ở Editor; không chọn thì cả bài; xem thử không đổi tài liệu; quay về preset trước', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(layerBtn(/Piano roll/));
    fireEvent.keyDown(screen.getByTestId('layer-timeline'), { key: 'g', code: 'KeyG', ctrlKey: true });
    await waitFor(() => expect(screen.getByTestId('layers').textContent).toMatch(/Precomp 1/));
    fireEvent.click(layerBtn(/Precomp 1/)); // chọn đúng lớp precomp
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    await waitFor(() => expect(screen.getByTestId('apply-scope-name').textContent).toMatch(/Precomp 1/));
    const other = () => radios().find((r) => r.getAttribute('aria-checked') !== 'true')!;
    // Rê chuột vào ô: xem thử trên sân khấu, không thêm bước hoàn tác.
    const title0 = undoBtn().title;
    fireEvent.mouseEnter(other());
    await waitFor(() => expect(screen.getByTestId('stage-preview')).toBeTruthy());
    expect(undoBtn().title).toBe(title0);
    fireEvent.mouseLeave(other());
    await waitFor(() => expect(screen.queryByTestId('stage-preview')).toBeNull());
    // Bấm ô: áp vào precomp đang chọn.
    fireEvent.click(other());
    await waitFor(() => expect(undoBtn().title).toMatch(/(Apply style to precomp|Áp phong cách vào precomp) Precomp 1/));
    await waitFor(() => expect(screen.getByTestId('apply-revert')).toBeTruthy());
    fireEvent.click(screen.getByTestId('apply-revert'));
    await waitFor(() => expect(undoBtn().title).toMatch(/(Revert preset on precomp|Quay về preset trước của precomp) Precomp 1/));
    // "Áp cho cả bài": bỏ chọn; 1 cảnh thì áp thẳng, thay cả scene.
    fireEvent.click(screen.getByTestId('apply-whole'));
    await waitFor(() => expect(screen.getByTestId('apply-scope-name').textContent).toMatch(/Cả bài|Whole video/));
    fireEvent.click(other());
    await waitFor(() => expect(undoBtn().title).toMatch(/Video style|Phong cách video/));
  });
  it('precomp (D-69): tốc độ %, gỡ precomp (Ctrl+Shift+G) đưa lớp về lại; làn Nhạc mở/đóng; mỗi bước hoàn tác được', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    const rows = () => [...screen.getByTestId('layers').querySelectorAll('li')];
    const n0 = rows().length;
    fireEvent.click(screen.getByTestId('music-toggle'));
    await waitFor(() => expect(screen.getByTestId('music-row-chords')).toBeInTheDocument());
    fireEvent.click(screen.getByTestId('music-toggle'));
    await waitFor(() => expect(screen.queryByTestId('music-row-chords')).toBeNull());
    fireEvent.click(layerBtn(/Piano roll/));
    fireEvent.keyDown(screen.getByTestId('layer-timeline'), { key: 'g', code: 'KeyG', ctrlKey: true });
    await waitFor(() => expect(screen.getByTestId('layers').textContent).toMatch(/Precomp 1/));
    const speed = screen.getByRole('spinbutton', { name: /^(Speed|Tốc độ)$/ }) as HTMLInputElement;
    expect(speed.value).toMatch(/100/);
    fireEvent.focus(speed); fireEvent.change(speed, { target: { value: '200' } }); fireEvent.keyDown(speed, { key: 'Enter' }); fireEvent.blur(speed);
    await waitFor(() => expect(undoBtn().title).toMatch(/Speed|Tốc độ/));
    fireEvent.keyDown(screen.getByTestId('editor'), { key: 'g', code: 'KeyG', ctrlKey: true, shiftKey: true });
    await waitFor(() => expect(screen.getByTestId('layers').textContent).not.toMatch(/Precomp 1/));
    expect(rows()).toHaveLength(n0);
    expect(undoBtn().title).toMatch(/Release precomp|Gỡ precomp/);
    ctrlZ(); await waitFor(() => expect(screen.getByTestId('layers').textContent).toMatch(/Precomp 1/));
  });
  it('làn Nhạc (T-127): đổi thứ tự, màu, mắt và S của track ngay trên Timeline, cùng lệnh với Xem trước; mỗi bước hoàn tác được', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(screen.getByTestId('music-toggle'));
    const ids = () => [...document.querySelectorAll<HTMLElement>('[data-music-track]')].map((e) => e.dataset.musicTrack);
    await waitFor(() => expect(ids()).toEqual(['t0', 't1']));
    // Kéo tay nắm của Lead thả lên Chords (jsdom không có clientY: coi như nửa trên → chèn TRƯỚC Chords).
    const dt = { data: {} as Record<string, string>, types: ['text/x-dawviz-track'], setData(k: string, v: string) { this.data[k] = v; }, getData(k: string) { return this.data[k]; }, effectAllowed: '', dropEffect: '' };
    fireEvent.dragStart(screen.getByTestId('music-grip-t1'), { dataTransfer: { ...dt, setDragImage() {} } as any });
    fireEvent.dragOver(screen.getByTestId('music-row-t0'), { dataTransfer: dt });
    expect(screen.getByTestId('track-drop')).toBeInTheDocument();
    fireEvent.drop(screen.getByTestId('music-row-t0'), { dataTransfer: dt });
    await waitFor(() => expect(ids()).toEqual(['t1', 't0']));
    expect(undoBtn().title).toMatch(/(Move|Dời|Chuyển).*Lead/);
    // Xem trước đổi theo (cùng Doc): thẻ Track xếp Lead trước.
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    expect([...document.querySelectorAll<HTMLElement>('[data-track-row]')].map((e) => e.dataset.trackRow)).toEqual(['t1', 't0']);
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    ctrlZ(); await waitFor(() => expect(ids()).toEqual(['t0', 't1']));
    // Alt+↓ trên tay nắm: cùng lệnh, một bước
    fireEvent.keyDown(screen.getByTestId('music-grip-t0'), { key: 'ArrowDown', altKey: true });
    await waitFor(() => expect(ids()).toEqual(['t1', 't0']));
    ctrlZ(); await waitFor(() => expect(ids()).toEqual(['t0', 't1']));
    // Mắt: track ẩn vẫn còn hàng (bật lại được), gạch ngang tên
    fireEvent.click(screen.getByTestId('music-hide-t1'));
    await waitFor(() => expect(screen.getByTestId('music-hide-t1')).toHaveAttribute('aria-pressed', 'true'));
    expect(undoBtn().title).toMatch(/(Hide|Ẩn) Lead/);
    expect(screen.getByTestId('music-row-t1').querySelector('.line-through')).not.toBeNull();
    ctrlZ(); await waitFor(() => expect(screen.getByTestId('music-hide-t1')).toHaveAttribute('aria-pressed', 'false'));
    // S
    fireEvent.click(screen.getByTestId('music-solo-t0'));
    await waitFor(() => expect(screen.getByTestId('music-solo-t0')).toHaveAttribute('aria-pressed', 'true'));
    expect(undoBtn().title).toMatch(/Solo.*Chords/);
    ctrlZ(); await waitFor(() => expect(screen.getByTestId('music-solo-t0')).toHaveAttribute('aria-pressed', 'false'));
    // Màu: chấm màu mở bộ chọn màu dùng chung; gõ mã rồi Enter là một bước
    fireEvent.click(screen.getByTestId('music-color-t0'));
    const text = within(screen.getByTestId('color-popover')).getByTestId('color-text');
    fireEvent.focus(text); fireEvent.change(text, { target: { value: '#00ff00' } }); fireEvent.keyDown(text, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('music-color-t0').title).toBe('#00FF00'));
    fireEvent.keyDown(screen.getByTestId('color-popover'), { key: 'Escape' });
    ctrlZ(); await waitFor(() => expect(screen.getByTestId('music-color-t0').title).toBe('#4488FF'));
    // Track khoá: tay nắm, màu, mắt, S bị vô hiệu
    fireEvent.click(screen.getByTestId('track-lock-t0'));
    for (const k of ['grip', 'color', 'hide', 'solo']) expect(screen.getByTestId(`music-${k}-t0`)).toBeDisabled();
  });
  it('làn Nhạc: hàng Tất cả track (mắt, S, khoá) và kéo chuột qua cột mắt/khoá; mỗi cử chỉ một bước hoàn tác', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(screen.getByTestId('music-toggle'));
    await waitFor(() => expect(screen.getByTestId('music-row-all')).toBeInTheDocument());
    const eyes = () => ['t0', 't1'].map((id) => screen.getByTestId(`music-hide-${id}`).getAttribute('aria-pressed') === 'true');
    const all = screen.getByTestId('music-all-hidden'), soloAll = screen.getByTestId('music-all-solo');
    expect(soloAll).toBeDisabled();                                  // chưa có solo: nút S tổng mờ đi
    // mắt tổng: ẩn hết → (còn ẩn) hiện hết
    fireEvent.click(all); await waitFor(() => expect(eyes()).toEqual([true, true]));
    fireEvent.click(all); await waitFor(() => expect(eyes()).toEqual([false, false]));
    // kéo từ mắt của track đầu xuống track cuối: ẩn cả hai, một lần hoàn tác trả cả dãy
    const rows = ['t0', 't1'].map((id) => screen.getByTestId(`music-hide-${id}`)), restore = fakePoint((y) => rows[Math.min(rows.length - 1, Math.max(0, Math.round(y / 10)))]);
    fireEvent.pointerDown(rows[0], { button: 0, isPrimary: true, clientX: 0, clientY: 0 });
    fireEvent(window, Object.assign(new Event('pointermove'), { clientX: 0, clientY: 10 }));
    fireEvent(window, new Event('pointerup'));
    restore();
    expect(eyes()).toEqual([true, true]);
    ctrlZ(); await waitFor(() => expect(eyes()).toEqual([false, false]));
    // S: chỉ track đang solo thì S tổng bấm được và bỏ hết solo
    fireEvent.click(screen.getByTestId('music-solo-t0'));
    await waitFor(() => expect(soloAll).not.toBeDisabled());
    fireEvent.click(soloAll);
    await waitFor(() => expect(screen.getByTestId('music-solo-t0')).toHaveAttribute('aria-pressed', 'false'));
    expect(soloAll).toBeDisabled();
    // khoá tổng: khoá hết (mắt và S của mọi track bị vô hiệu), bấm nữa thì mở hết
    const lockAll = screen.getByTestId('music-all-lock');
    fireEvent.click(lockAll);
    await waitFor(() => { for (const id of ['t0', 't1']) expect(screen.getByTestId(`music-hide-${id}`)).toBeDisabled(); });
    fireEvent.click(lockAll);
    await waitFor(() => { for (const id of ['t0', 't1']) expect(screen.getByTestId(`music-hide-${id}`)).not.toBeDisabled(); });
  });
  it('hộp thoại Chữ (D-78): menu Thêm chỉ còn một mục Chữ; rê chuột đổi ảnh xem trước; Esc không thêm gì; bấm một lần thêm mẫu, ↺ về mẫu, hoàn tác một bước', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    const layers = () => screen.getByTestId('layers').querySelectorAll('li').length, n0 = layers();
    fireEvent.click(screen.getByTestId('layers-add'));
    const items = screen.getAllByRole('menuitem').map((b) => b.textContent);
    expect(items[0]).toMatch(/^(Text…|Chữ…)$/);
    for (const name of [/^(Text box|Ô chữ)$/, /^(Chord|Hợp âm)$/, /^(Lyrics|Lời bài hát)$/, /^(Song info|Tên bài và nghệ sĩ)$/]) expect(items.some((x) => name.test(x ?? ''))).toBe(false);
    expect(screen.getByTestId('add-PANEL')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('add-text'));
    const dlg = screen.getByTestId('text-dialog');
    expect(within(dlg).getByTestId('scene-canvas')).toBeInTheDocument();
    fireEvent.mouseEnter(within(dlg).getByTestId('text-tpl-LYRICS'));
    expect(within(dlg).getByTestId('text-dialog-preview').textContent).toMatch(/Lyrics|Lời bài hát/);
    fireEvent.keyDown(dlg, { key: 'Escape' });
    expect(screen.queryByTestId('text-dialog')).toBeNull();
    expect(layers()).toBe(n0);
    addText('titleArtist');
    expect(screen.queryByTestId('text-dialog')).toBeNull();
    await waitFor(() => expect(layers()).toBe(n0 + 1));
    expect(undoBtn().title).toMatch(/Add|Thêm/);
    ctrlZ(); await waitFor(() => expect(layers()).toBe(n0));
  });
  it('Dán preset (D-69): dán JSON vào ô ở cột Phong cách video → preset được thêm và áp; JSON hỏng báo lỗi, không đổi gì', async () => {
    await openProject();
    fireEvent.click(screen.getByTestId('preset-paste-open'));
    fireEvent.change(screen.getByTestId('preset-paste-text'), { target: { value: '{ not json' } });
    fireEvent.click(screen.getByTestId('preset-paste-add'));
    await waitFor(() => expect(document.body.textContent).toMatch(/JSON/));
    fireEvent.click(screen.getByTestId('preset-paste-open'));
    const sc = { schemaVersion: '0.20.0', presetName: 'Dán thử', canvas: { designWidth: 1080, designHeight: 1080 }, widgets: [{ id: 't', type: 'TEXT', layout: { x: 0, y: 0, width: 500, height: 100 }, properties: { text: 'Hi' } }] };
    fireEvent.change(screen.getByTestId('preset-paste-text'), { target: { value: JSON.stringify(sc) } });
    fireEvent.click(screen.getByTestId('preset-paste-add'));
    await waitFor(() => expect(screen.getByTestId('video-styles').textContent).toMatch(/Dán thử/));
  });
  it('Dán preset theo quy tắc ô phong cách (T-168): có cảnh đang chọn thì áp vào cảnh đó; không chọn mà từ 2 cảnh thì hỏi, huỷ vẫn giữ preset trong danh sách', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(layerBtn(/Piano roll/));
    fireEvent.keyDown(screen.getByTestId('layer-timeline'), { key: 'g', code: 'KeyG', ctrlKey: true });
    await waitFor(() => expect(screen.getByTestId('layers').textContent).toMatch(/Precomp 1/));
    fireEvent.click(layerBtn(/Precomp 1/));
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    await waitFor(() => expect(screen.getByTestId('apply-scope-name').textContent).toMatch(/Precomp 1/));
    const paste = async (name: string) => {
      fireEvent.click(screen.getByTestId('preset-paste-open'));
      const sc = { schemaVersion: '0.20.0', presetName: name, canvas: { designWidth: 1080, designHeight: 1080 }, widgets: [{ id: 't', type: 'TEXT', layout: { x: 0, y: 0, width: 500, height: 100 }, properties: { text: 'x' } }] };
      fireEvent.change(screen.getByTestId('preset-paste-text'), { target: { value: JSON.stringify(sc) } });
      fireEvent.click(screen.getByTestId('preset-paste-add'));
      await waitFor(() => expect(screen.getByTestId('video-styles').textContent).toMatch(new RegExp(name)));
    };
    await paste('Dán đích');
    await waitFor(() => expect(undoBtn().title).toMatch(/(Apply style to precomp|Áp phong cách vào precomp) Precomp 1/));
    // Hai cảnh ở gốc, không chọn cảnh nào: hỏi trước khi thay.
    fireEvent.click(screen.getByTestId('apply-whole'));
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(layerBtn(/Precomp 1/));
    fireEvent.keyDown(screen.getByTestId('layer-timeline'), { key: 'd', code: 'KeyD', ctrlKey: true });
    await waitFor(() => expect(screen.getByTestId('layers').textContent).toMatch(/Precomp 2/));
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(screen.getByTestId('apply-whole'));
    const t0 = undoBtn().title;
    await paste('Dán cả bài');
    await waitFor(() => expect(screen.getByTestId('whole-style-confirm')).toBeTruthy());
    fireEvent.click(screen.getByTestId('whole-style-confirm-cancel'));
    expect(undoBtn().title).toBe(t0);
    expect(screen.getByTestId('video-styles').textContent).toMatch(/Dán cả bài/);
  });
  it('chọn nhiều lớp: Ctrl+A; kéo trên tên lớp chọn một dãy', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    const btns = () => [...screen.getByTestId('layers').querySelectorAll<HTMLButtonElement>('li button[aria-pressed]:not([data-paint])')];
    const picked = () => btns().map((b) => b.getAttribute('aria-pressed') === 'true');
    expect(picked().some(Boolean)).toBe(false);
    fireEvent.click(btns()[0]);                                          // chọn một lớp
    expect(picked().filter(Boolean)).toHaveLength(1);
    fireEvent.keyDown(screen.getByTestId('editor'), { key: 'a', code: 'KeyA', ctrlKey: true });
    expect(picked().every(Boolean)).toBe(true);
    fireEvent.click(btns()[0]);
    const rows = [...screen.getByTestId('layers').querySelectorAll('li')], restore = fakePoint((y) => rows[Math.min(rows.length - 1, Math.max(0, Math.round(y / 10)))]);
    fireEvent.pointerDown(btns()[1], { button: 0, isPrimary: true, clientX: 0, clientY: 10 });
    fireEvent(window, Object.assign(new Event('pointermove'), { clientX: 0, clientY: 30 }));  // kéo từ lớp 2 xuống lớp 4
    fireEvent(window, new Event('pointerup'));
    fireEvent.click(btns()[3]);                                          // lần nhấp kèm theo bị bỏ qua
    restore();
    expect(picked().slice(0, 5)).toEqual([false, true, true, true, false]);
  });
  it('T-68: chọn nhiều widget có mục Căn chỉnh; căn trái đưa mọi widget về cùng mép', async () => {
    await openProject();
    fireEvent.click(screen.getByRole('tab', { name: /Studio|Dựng/ }));
    fireEvent.click(layerBtn(/Chord|Hợp âm/));
    fireEvent.click(layerBtn(/Time|Thời gian/), { shiftKey: true });
    fireEvent.click(screen.getByTestId('align-left'));
    expect(undoBtn().title).toMatch(/Move 2|Dời 2|2/);
    expect(screen.getByTestId('distribute-x')).toBeDisabled(); // cần ít nhất 3 widget
  });
});

describe('Hộp chọn chế độ lần đầu (T-60, REQ-UI-13)', () => {
  it('lần đầu mở app hỏi Cơ bản hay Nâng cao; chọn Nâng cao thì đổi chế độ, nhớ lại và không hỏi lần sau', async () => {
    localStorage.removeItem('dawviz.prefs.v1.ui');
    const r = render(<I18nProvider><App /></I18nProvider>);
    const dlg = await screen.findByTestId('mode-choice');
    expect(within(dlg).getByTestId('mode-choice-cancel')).toHaveTextContent(/new to this|mới dùng/);
    expect(within(dlg).getByTestId('mode-choice-cancel')).toHaveFocus(); // lựa chọn an toàn: Cơ bản
    fireEvent.click(within(dlg).getByTestId('mode-choice-ok'));
    expect(screen.queryByTestId('mode-choice')).toBeNull();
    expect(within(screen.getByTestId('mode-switch')).getByRole('radio', { name: /Advanced|Nâng cao/ })).toHaveAttribute('aria-checked', 'true');
    expect(JSON.parse(localStorage.getItem('dawviz.prefs.v1.ui')!)).toMatchObject({ mode: 'advanced', modeChosen: true });
    r.unmount();
    render(<I18nProvider><App /></I18nProvider>);
    expect(screen.queryByTestId('mode-choice')).toBeNull();
  });
  it('Esc là Cơ bản; tuỳ chọn cũ (đã có chế độ, trước T-60) thì không hỏi', async () => {
    localStorage.removeItem('dawviz.prefs.v1.ui');
    const r = render(<I18nProvider><App /></I18nProvider>);
    fireEvent.keyDown(await screen.findByTestId('mode-choice'), { key: 'Escape' });
    expect(screen.queryByTestId('mode-choice')).toBeNull();
    expect(JSON.parse(localStorage.getItem('dawviz.prefs.v1.ui')!)).toMatchObject({ mode: 'basic', modeChosen: true });
    r.unmount();
    localStorage.setItem('dawviz.prefs.v1.ui', JSON.stringify({ mode: 'advanced', more: {} }));
    render(<I18nProvider><App /></I18nProvider>);
    expect(screen.queryByTestId('mode-choice')).toBeNull();
  });
  it('không hỏi khi agent điều khiển (?agent=1)', async () => {
    localStorage.removeItem('dawviz.prefs.v1.ui');
    const old = window.location.href;
    window.history.replaceState({}, '', '/?agent=1');
    try {
      render(<I18nProvider><App /></I18nProvider>);
      expect(await screen.findByTestId('agent-banner')).toBeInTheDocument();
      expect(screen.queryByTestId('mode-choice')).toBeNull();
    } finally { window.history.replaceState({}, '', old); }
  });
  it('tìm thiết lập ở inspector Xem trước: mục không khớp bị ẩn, không gì khớp thì báo; Esc xoá ô tìm', async () => {
    await openProject();
    const insp = screen.getByTestId('editor-props'), box = within(insp).getByTestId('settings-search');
    fireEvent.change(box, { target: { value: 'zzqq' } });
    expect(screen.getByTestId('section-song')).not.toBeVisible();
    expect(screen.getByTestId('section-tracks')).not.toBeVisible();
    await waitFor(() => expect(within(insp).getByTestId('settings-search-none')).toBeVisible());
    fireEvent.change(box, { target: { value: 'track' } });
    expect(screen.getByTestId('section-tracks')).toBeVisible();
    fireEvent.keyDown(within(insp).getByTestId('settings-search'), { key: 'Escape' });
    expect((within(insp).getByTestId('settings-search') as HTMLInputElement).value).toBe('');
  });
});

describe('gói .dawviz-preset.zip: xem trước trước khi áp (T-31)', () => {
  const feedZip = async (bytes: Uint8Array) => {
    const f = new File([bytes.slice().buffer as ArrayBuffer], 'p.dawviz-preset.zip', { type: 'application/zip' });
    await act(async () => { fireEvent.change(screen.getByTestId('preset-input'), { target: { files: [f] } }); });
  };
  const png = (() => { const b = new Uint8Array(33); b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]); new DataView(b.buffer).setUint32(16, 320); new DataView(b.buffer).setUint32(20, 180); return b; })();
  const pack = (preview?: Uint8Array) => buildPresetPack({ name: 'Gói thử', author: 'Tester', license: 'CC0-1.0', description: '' }, { kind: 'scene', scene: { ...defaultScene('16:9'), presetName: 'Gói thử' } }, [], new Date('2026-12-01T00:00:00Z'), preview);
  beforeEach(() => { try { localStorage.removeItem('dawviz.prefs.v1.userPresets'); } catch { /* bỏ qua */ } });

  it('mở gói hiện hộp tóm tắt kèm ảnh trong gói; chưa đổi gì; Huỷ không thêm ô, không thêm bước hoàn tác', async () => {
    await openProject();
    const before = (undoBtn() as HTMLButtonElement).disabled;
    await feedZip(await pack(png));
    expect(await screen.findByTestId('pack-preview')).toBeInTheDocument();
    expect(screen.getByTestId('pack-preview-name').textContent).toBe('Gói thử');
    expect(screen.getByTestId('pack-preview-license').textContent).toBe('CC0-1.0');
    expect(screen.getByTestId('pack-preview-image').getAttribute('src')).toMatch(/^data:image\/png;base64,/);
    expect(screen.queryByRole('radio', { name: /Gói thử/ })).toBeNull(); // chưa áp
    fireEvent.click(screen.getByTestId('pack-preview-cancel'));
    expect(screen.queryByTestId('pack-preview')).toBeNull();
    expect(screen.queryByRole('radio', { name: /Gói thử/ })).toBeNull();
    expect((undoBtn() as HTMLButtonElement).disabled).toBe(before);
    expect(JSON.parse(localStorage.getItem('dawviz.prefs.v1.userPresets') ?? '{"items":[]}').items).toHaveLength(0);
  });

  it('Áp dụng thì mới thêm ô preset và đóng hộp; gói thiếu ảnh vẫn hiện hộp (ảnh dựng tại chỗ nếu canvas có)', async () => {
    await openProject();
    await feedZip(await pack());
    expect(await screen.findByTestId('pack-preview')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('pack-preview-apply'));
    await waitFor(() => expect(screen.getByRole('radio', { name: /Gói thử/ })).toBeChecked());
    expect(screen.queryByTestId('pack-preview')).toBeNull();
    expect(undoBtn()).toBeEnabled();
  });
});
