// T-29: trình soạn biểu thức — tô cú pháp, gợi ý (ARIA combobox/listbox, phím), lỗi gạch chân, cảnh báo lớp/vòng, Bake một bước hoàn tác.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { createWidget, defaultScene, type Animation, type WidgetSpec } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { ExprEditor } from '../src/components/ExprEditor.tsx';
import { AnimationInspector } from '../src/components/AnimationInspector.tsx';
import { animFields } from '../src/lib/animateFields.ts';
import { timelineRows } from '../src/lib/timelineRows.ts';

const fx = animFields('TEXT').find((f) => f.path === 'layout.x')!;
const ed = (props: Partial<Parameters<typeof ExprEditor>[0]> = {}) => {
  const onChange = vi.fn();
  render(<I18nProvider><ExprEditor f={fx} source="1" name="X" disabled={false} onChange={onChange} {...props} /></I18nProvider>);
  return { onChange, box: screen.getByTestId('keyinsp-expr-layout.x') as HTMLTextAreaElement };
};
const type = (box: HTMLTextAreaElement, v: string) => { box.focus(); fireEvent.change(box, { target: { value: v, selectionStart: v.length, selectionEnd: v.length } }); };

describe('ExprEditor (T-29)', () => {
  it('tô cú pháp: lớp phủ ghép đúng chữ, hàm/biến/số có lớp riêng', () => {
    const { box } = ed();
    type(box, 'sin(t) + 2');
    const hl = screen.getByTestId('keyinsp-expr-hl-layout.x');
    expect(hl.textContent).toBe('sin(t) + 2\n');
    expect(hl.querySelector('[data-hl="fn"]')!.textContent).toBe('sin');
    expect(hl.querySelector('[data-hl="var"]')!.textContent).toBe('t');
    expect(hl.querySelector('[data-hl="num"]')!.textContent).toBe('2');
  });

  it('gợi ý: mở khi gõ, mũi tên đổi mục (aria-activedescendant), Enter chèn hàm kèm "(", Esc đóng', () => {
    const { box, onChange } = ed();
    type(box, 'cla');
    expect(box).toHaveAttribute('role', 'combobox');
    expect(box).toHaveAttribute('aria-expanded', 'true');
    const list = screen.getByRole('listbox');
    expect(box.getAttribute('aria-controls')).toBe(list.id);
    const opts = screen.getAllByRole('option');
    expect(opts[0]).toHaveAttribute('aria-selected', 'true');
    expect(opts[0].textContent).toContain('clamp(x, min, max)');
    expect(opts[0].textContent).toContain('Keep x between min and max');
    expect(box.getAttribute('aria-activedescendant')).toBe(opts[0].id);
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box.value).toBe('clamp(');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onChange).not.toHaveBeenCalled(); // Enter khi danh sách mở chỉ chèn, không lưu
    type(box, 'clamp(note.');
    expect(screen.getAllByRole('option').every((o) => o.textContent!.startsWith('note.'))).toBe(true);
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(box, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(box.value).toBe('clamp(note.'); // Esc lần đầu chỉ đóng danh sách
  });

  it('Tab chấp nhận gợi ý; Ctrl+Space mở lại; gợi ý tên easing trong chuỗi', () => {
    const { box } = ed();
    type(box, 'ease(t, "easeOutC');
    const opt = screen.getAllByRole('option').find((o) => o.textContent!.includes('easeOutCubic'))!;
    fireEvent.mouseDown(opt);
    expect(box.value).toBe('ease(t, "easeOutCubic"');
    type(box, '');
    type(box, 'note.vel');
    fireEvent.keyDown(box, { key: 'Tab' });
    expect(box.value).toBe('note.velocity');
    type(box, 'note.velocity + sm');
    fireEvent.click(box); // bấm chuột đóng danh sách
    expect(screen.queryByRole('listbox')).toBeNull();
    fireEvent.keyDown(box, { key: ' ', ctrlKey: true });
    expect(screen.getAllByRole('option')[0].textContent).toContain('smoothstep');
  });

  it('lỗi: gạch chân đúng đoạn, báo mã + vị trí, không lưu; hợp lệ thì Enter lưu', () => {
    const { box, onChange } = ed();
    type(box, '1 + foo');
    expect(screen.getByTestId('keyinsp-expr-hl-layout.x').querySelector('[data-bad]')!.textContent).toBe('foo');
    expect(screen.getByRole('alert').textContent).toContain('5');
    expect(box).toHaveAttribute('aria-invalid', 'true');
    fireEvent.blur(box);
    expect(onChange).not.toHaveBeenCalled();
    type(box, '1 + t');
    if (screen.queryByRole('listbox')) fireEvent.keyDown(box, { key: 'Escape' }); // đóng gợi ý nếu đang mở
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('1 + t');
  });

  it('layer.*: gợi tên lớp rồi thuộc tính; lớp không có và vòng phụ thuộc thì cảnh báo', () => {
    const cycle = vi.fn((src: string) => src.includes('Title'));
    const { box } = ed({ layers: [{ key: 'Title', label: 'Title' }], cycle });
    type(box, 'layer.');
    expect(screen.getAllByRole('option')[0].textContent).toContain('layer.Title');
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box.value).toBe('layer.Title.');
    expect(screen.getAllByRole('option').map((o) => o.textContent!.split('layer')[1])).toHaveLength(7);
    type(box, 'layer.Title.x');
    expect(screen.getByTestId('keyinsp-expr-cycle')).toBeInTheDocument();
    type(box, 'layer.Nobody.x');
    expect(screen.getByTestId('keyinsp-expr-nolayer').textContent).toContain('Nobody');
  });
});

describe('Bake (T-29)', () => {
  it('chuyển biểu thức thành keyframe trong MỘT lệnh, có báo số keyframe', () => {
    const base = createWidget(defaultScene('16:9'), 'TEXT');
    const widget: WidgetSpec = { ...base, animate: { opacity: { expr: 'clamp(t / 2, 0, 1)' } as Animation } };
    const row = timelineRows('TEXT', widget.animate).find((r) => r.paths.includes('opacity'))!;
    const many = vi.fn();
    render(<I18nProvider><AnimationInspector n={1} widget={widget} sel={{ keys: [], row: row.id }} tempoMap={[]} locked={false} getTime={() => 0}
      onAnimate={vi.fn()} onAnimateMany={many} onSel={vi.fn()} gesture={{ begin() {}, end() {} }}
      exprEnv={{ layers: [], duration: 4, sample: (_p, t) => Math.min(1, Math.max(0, t / 2)) }} /></I18nProvider>);
    fireEvent.click(screen.getByTestId('keyinsp-bake-run'));
    expect(many).toHaveBeenCalledTimes(1);
    const [changes, key] = many.mock.calls[0];
    expect(key).toBe('bake');
    expect(changes.opacity.keys.map((k: { at: { sec: number }; value: number }) => [k.at.sec, k.value])).toEqual([[0, 0], [2, 1], [4, 1]]);
  });
  it('chưa mở dự án thì nút Bake tắt', () => {
    const base = createWidget(defaultScene('16:9'), 'TEXT');
    const widget: WidgetSpec = { ...base, animate: { opacity: { expr: '0.5' } as Animation } };
    const row = timelineRows('TEXT', widget.animate).find((r) => r.paths.includes('opacity'))!;
    render(<I18nProvider><AnimationInspector n={1} widget={widget} sel={{ keys: [], row: row.id }} tempoMap={[]} locked={false} getTime={() => 0}
      onAnimate={vi.fn()} onAnimateMany={vi.fn()} onSel={vi.fn()} gesture={{ begin() {}, end() {} }} /></I18nProvider>);
    expect(screen.getByTestId('keyinsp-bake-run')).toBeDisabled();
  });
});

describe('Keyframe ↔ Biểu thức (T-29)', () => {
  const keys = [{ at: { sec: 0 }, value: 0 }, { at: { sec: 2 }, value: 1 }];
  const show = (animate: Animation) => {
    const widget: WidgetSpec = { ...createWidget(defaultScene('16:9'), 'TEXT'), animate: { opacity: animate } };
    const row = timelineRows('TEXT', widget.animate).find((r) => r.paths.includes('opacity'))!;
    const many = vi.fn();
    render(<I18nProvider><AnimationInspector n={1} widget={widget} sel={{ keys: [], row: row.id }} tempoMap={[]} locked={false} getTime={() => 0}
      onAnimate={vi.fn()} onAnimateMany={many} onSel={vi.fn()} gesture={{ begin() {}, end() {} }} /></I18nProvider>);
    return many;
  };
  it('chuyển sang Biểu thức giữ keyframe trong một lệnh', () => {
    const many = show({ keys, loop: 'CYCLE' });
    fireEvent.click(screen.getByTestId('keyinsp-mode-expr'));
    expect(many).toHaveBeenCalledTimes(1);
    expect(many.mock.calls[0][0].opacity).toMatchObject({ keys, loop: 'CYCLE', expr: expect.any(String) });
  });
  it('trình soạn cho biết số keyframe; chọn Keyframe lấy lại đúng chúng', () => {
    const many = show({ expr: 'valueAt(t)', keys, loop: 'CYCLE' } as Animation);
    expect(screen.getByTestId('keyinsp-expr-keys').textContent).toContain('2');
    fireEvent.click(screen.getByTestId('keyinsp-mode-keys'));
    expect(many.mock.calls[0][0].opacity).toEqual({ keys, loop: 'CYCLE' });
  });
  it('không có keyframe thì không có dòng đó', () => {
    show({ expr: '0.5' } as Animation);
    expect(screen.queryByTestId('keyinsp-expr-keys')).toBeNull();
  });
});
