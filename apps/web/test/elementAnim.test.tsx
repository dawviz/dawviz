// D-66 / T-22 bản 1.1: Animation Inspector thêm hoạt hình phần tử ("Áp cho: Phần tử"), lệch thời gian, dòng phần tử trên Timeline.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { createWidget, defaultScene, type Animation, type WidgetSpec, type WidgetType } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { AnimationInspector } from '../src/components/AnimationInspector.tsx';

const mk = (type: WidgetType, animate?: Record<string, Animation>): WidgetSpec => ({ ...createWidget(defaultScene('16:9'), type), ...(animate ? { animate } : {}) });
const show = (widget: WidgetSpec, row: string) => {
  const many = vi.fn(), one = vi.fn(), sel = vi.fn();
  render(<I18nProvider><AnimationInspector n={1} widget={widget} sel={{ keys: [], row }} tempoMap={[]} locked={false} getTime={() => 1.5}
    onAnimate={one} onAnimateMany={many} onSel={sel} gesture={{ begin() {}, end() {} }} /></I18nProvider>);
  return { many, one, sel };
};
const setNum = (id: string, v: string) => { const el = screen.getByTestId(id); fireEvent.focus(el); fireEvent.change(el, { target: { value: v } }); fireEvent.keyDown(el, { key: 'Enter' }); fireEvent.blur(el); };

describe('Hoạt hình phần tử (D-66)', () => {
  it('Ô chữ: Áp cho Phần tử → Khoảng 2–4, Dời dọc, lệch 0,05 s ngẫu nhiên → Keyframe tạo khoá el: trong MỘT lệnh rồi chọn dòng mới', () => {
    const { many, sel } = show(mk('TEXT'), 'opacity');
    fireEvent.click(screen.getByTestId('keyinsp-applyto-el'));
    expect(screen.getByTestId('keyinsp-el-kind')).toBeInTheDocument();
    fireEvent.change(screen.getByTestId('keyinsp-el-kind'), { target: { value: 'word' } });
    fireEvent.click(screen.getByTestId('keyinsp-el-scope-range'));
    setNum('keyinsp-el-from', '2'); setNum('keyinsp-el-to', '4');
    fireEvent.change(screen.getByTestId('keyinsp-el-prop'), { target: { value: 'dy' } });
    setNum('keyinsp-stagger-sec', '0.05');
    fireEvent.change(screen.getByTestId('keyinsp-stagger-order'), { target: { value: 'RANDOM' } });
    setNum('keyinsp-stagger-seed', '7');
    fireEvent.click(screen.getByTestId('keyinsp-mode-keys'));
    expect(many).toHaveBeenCalledTimes(1);
    const [changes] = many.mock.calls[0];
    expect(Object.keys(changes)).toEqual(['el:word[1..3].dy']);
    expect(changes['el:word[1..3].dy']).toEqual({ keys: [{ at: { sec: 1.5 }, value: 0 }], stagger: { sec: 0.05, order: 'RANDOM', seed: 7 } });
    expect(sel).toHaveBeenCalledWith({ keys: [], row: 'el:word[1..3].dy' });
  });

  it('Piano Roll chỉ có một loại (Track): không có ô Loại; Theo nhạc màu đi từ trắng; widget không có phần tử thì không có ô Áp cho', () => {
    const { many } = show(mk('PIANO_ROLL'), 'opacity');
    fireEvent.click(screen.getByTestId('keyinsp-applyto-el'));
    expect(screen.queryByTestId('keyinsp-el-kind')).toBeNull();
    fireEvent.click(screen.getByTestId('keyinsp-el-scope-one'));
    setNum('keyinsp-el-index', '2');
    fireEvent.change(screen.getByTestId('keyinsp-el-prop'), { target: { value: 'color' } });
    fireEvent.click(screen.getByTestId('keyinsp-mode-bind'));
    const [changes] = many.mock.calls[0];
    expect(Object.keys(changes)).toEqual(['el:track[1].color']);
    expect(changes['el:track[1].color'].to[0]).toBe('#ffffff');
    expect(changes['el:track[1].color'].stagger).toBeUndefined();
  });

  it('loại widget không có phần tử: không có ô Áp cho', () => {
    show(mk('TIME_BAR'), 'opacity');
    expect(screen.queryByTestId('keyinsp-applyto')).toBeNull();
  });

  it('dòng phần tử đã có: tên đọc được, sửa lệch thời gian giữ keyframe; 0 giây bỏ lệch', () => {
    const a = { keys: [{ at: { sec: 0 }, value: 0 }], stagger: { sec: 0.1, order: 'INDEX', seed: 1 } } as Animation & { keys: unknown[] };
    const { one } = show(mk('AUDIO_SPECTRUM', { 'el:bar[2..7].opacity': a }), 'el:bar[2..7].opacity');
    expect(screen.getByTestId('keyinsp-summary').textContent).toMatch(/(Cột 3–8 · Độ đục|Bar 3–8 · Opacity)/);
    fireEvent.change(within(screen.getByTestId('keyinsp-stagger')).getByTestId('keyinsp-stagger-order'), { target: { value: 'CENTER' } });
    expect(one).toHaveBeenLastCalledWith('el:bar[2..7].opacity', { keys: a.keys, stagger: { sec: 0.1, order: 'CENTER', seed: 1 } }, undefined);
    setNum('keyinsp-stagger-sec', '0');
    expect(one).toHaveBeenLastCalledWith('el:bar[2..7].opacity', { keys: a.keys }, 'stsec');
    expect(screen.queryByTestId('keyinsp-applyto')).toBeNull();
  });
});
