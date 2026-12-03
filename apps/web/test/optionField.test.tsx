// Ô lựa chọn dùng chung (OptionField, 2026-12-03): tự đổi nhóm nút → ô thả xuống, nhãn lên trên khi lựa chọn dài, dòng giải thích.
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { OptionField, type OptionItem } from '../src/components/OptionField.tsx';

const wrap = (ui: React.ReactElement) => render(<I18nProvider>{ui}</I18nProvider>);
const opts = (n: number): OptionItem[] => Array.from({ length: n }, (_, i) => ({ value: `v${i}`, label: `L${i}`, hint: i === 1 ? 'Giải thích một' : undefined }));

/** jsdom không dàn trang: giả bề rộng hàng (clientWidth) và bề rộng tự nhiên của thước đo (scrollWidth, offsetWidth của từng ô). */
function fakeLayout(rowWidth: number, natural: number) {
  // Ghi đè trên HTMLElement.prototype (jsdom định nghĩa ở Element.prototype); gỡ bằng delete là về giá trị gốc.
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
  Object.defineProperty(proto, 'clientWidth', { configurable: true, get() { return rowWidth; } });
  Object.defineProperty(proto, 'scrollWidth', { configurable: true, get() { return natural; } });
  // Mỗi ô của thước đo nhóm nút: natural / 3 (các ví dụ dùng 3 lựa chọn).
  Object.defineProperty(proto, 'offsetWidth', { configurable: true, get() { return natural / 3; } });
  return () => { delete proto.clientWidth; delete proto.scrollWidth; delete proto.offsetWidth; };
}
let restore: (() => void) | null = null;
afterEach(() => { restore?.(); restore = null; });

describe('OptionField: quy tắc tự đổi', () => {
  it('nhóm nút tối đa 4 lựa chọn; 5 lựa chọn thì thành ô thả xuống', () => {
    let v = 'v0';
    const r = wrap(<OptionField kind="seg" label="Hình" aria="Hình" value="v0" options={opts(4)} onChange={(x) => (v = x)} />);
    expect(screen.getByRole('radiogroup', { name: 'Hình' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: 'L2' })); expect(v).toBe('v2');
    r.unmount();
    wrap(<OptionField kind="seg" label="Hình" aria="Hình" value="v0" options={opts(5)} onChange={(x) => (v = x)} />);
    expect(screen.queryByRole('radiogroup')).toBeNull();
    fireEvent.change(screen.getByRole('combobox', { name: 'Hình' }), { target: { value: 'v4' } }); expect(v).toBe('v4');
  });

  it('nhóm nút không vừa bề ngang (đo trước khi vẽ) thì thành ô thả xuống; vừa thì giữ', () => {
    restore = fakeLayout(400, 120);
    const r = wrap(<OptionField kind="seg" label="Kiểu" aria="Kiểu" value="v0" options={opts(3)} onChange={() => {}} />);
    expect(screen.getByRole('radiogroup', { name: 'Kiểu' })).toBeInTheDocument();
    r.unmount(); restore(); restore = fakeLayout(200, 260);
    wrap(<OptionField kind="seg" label="Kiểu" aria="Kiểu" value="v0" options={opts(3)} onChange={() => {}} />);
    expect(screen.queryByRole('radiogroup')).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Kiểu' })).toBeInTheDocument();
  });

  it('ô thả xuống có lựa chọn dài thì nhãn lên trên, ô chiếm cả hàng; ngắn thì đứng cạnh nhãn', () => {
    restore = fakeLayout(300, 90);
    const r = wrap(<OptionField kind="select" label="Chuyển động" aria="Chuyển động" value="v0" options={opts(3)} onChange={() => {}} />);
    expect(screen.getByRole('combobox').getAttribute('data-layout')).toBe('inline');
    r.unmount(); restore(); restore = fakeLayout(300, 200);
    wrap(<OptionField kind="select" label="Chuyển động" aria="Chuyển động" value="v0" options={opts(3)} onChange={() => {}} />);
    expect(screen.getByRole('combobox').getAttribute('data-layout')).toBe('stacked');
    expect(screen.getByText('Chuyển động').tagName).toBe('LABEL');
  });
});

describe('OptionField: dòng giải thích', () => {
  it('hiện giải thích của lựa chọn đang chọn (aria-describedby), title khi rê chuột; lựa chọn không có giải thích thì không có dòng', () => {
    const r = wrap(<OptionField kind="seg" label="Hình" aria="Hình" value="v1" options={opts(3)} onChange={() => {}} testId="x" />);
    const hint = screen.getByTestId('x-hint');
    expect(hint.textContent).toBe('Giải thích một');
    expect(screen.getByRole('radiogroup').getAttribute('aria-describedby')).toBe(hint.id);
    expect(screen.getByRole('radio', { name: 'L1' }).getAttribute('title')).toBe('Giải thích một');
    r.rerender(<I18nProvider><OptionField kind="seg" label="Hình" aria="Hình" value="v0" options={opts(3)} onChange={() => {}} testId="x" /></I18nProvider>);
    expect(screen.queryByTestId('x-hint')).toBeNull();
    expect(screen.getByRole('radiogroup').hasAttribute('aria-describedby')).toBe(false);
  });

  it('ô thả xuống: giải thích nối với ô qua aria-describedby, mỗi lựa chọn có title', () => {
    wrap(<OptionField kind="select" label="K" aria="K" value="v1" options={opts(6)} onChange={() => {}} testId="y" />);
    const sel = screen.getByRole('combobox');
    expect(sel.getAttribute('aria-describedby')).toBe(screen.getByTestId('y-hint').id);
    expect(within(sel).getByRole('option', { name: 'L1' }).getAttribute('title')).toBe('Giải thích một');
  });

  it('Thiết lập widget Hạt: Hình (5 lựa chọn) là ô thả xuống, nhãn ngắn, giải thích Bokeh dưới ô', async () => {
    const { WidgetSettings } = await import('../src/components/WidgetSettings.tsx');
    const { createWidget, defaultScene } = await import('@dawviz/render-core');
    const w = createWidget(defaultScene('16:9'), 'PARTICLES');
    w.properties = { ...(w.properties as Record<string, unknown>), shape: 'BOKEH' } as typeof w.properties;
    wrap(<WidgetSettings widget={w} advanced onProps={() => {}} />);
    const sel = screen.getByRole('combobox', { name: /^(Shape|Hình dạng)$/ });
    expect((sel as HTMLSelectElement).selectedOptions[0].textContent).toBe('Bokeh');
    expect(document.getElementById(sel.getAttribute('aria-describedby')!)!.textContent).toMatch(/Soft disc with a bright rim|Đĩa mờ có viền sáng/);
  });

  it('Thiết lập Piano Roll: Hoạt hình của nốt "Không" có giải thích "Nốt chỉ trôi"', async () => {
    const { WidgetSettings } = await import('../src/components/WidgetSettings.tsx');
    const { createWidget, defaultScene } = await import('@dawviz/render-core');
    const w = createWidget(defaultScene('16:9'), 'PIANO_ROLL');
    w.properties = { ...(w.properties as Record<string, unknown>), transition: 'none' } as typeof w.properties;
    wrap(<WidgetSettings widget={w} advanced onProps={() => {}} />);
    const sel = screen.getByRole('combobox', { name: /^(Note animation|Hoạt hình của nốt)$/ });
    expect((sel as HTMLSelectElement).selectedOptions[0].textContent).toMatch(/^(None|Không)$/);
    expect(document.getElementById(sel.getAttribute('aria-describedby')!)!.textContent).toMatch(/Notes just scroll|Nốt chỉ trôi/);
  });
});
