// T-18: "Tự dựng chuyển động nốt": bốn hàng pha, ô số kẹp theo miền, easing chọn được, đặt lại; sửa một ô gọi onChange với bản mới.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DEFAULT_CUSTOM_TRANSITION, type CustomNoteTransition } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { NoteTransitionEditor } from '../src/components/NoteTransitionEditor.tsx';

const typeIn = (el: HTMLElement, v: string) => { fireEvent.focus(el); fireEvent.change(el, { target: { value: v } }); fireEvent.keyDown(el, { key: 'Enter' }); fireEvent.blur(el); };
const base = DEFAULT_CUSTOM_TRANSITION as CustomNoteTransition;

describe('NoteTransitionEditor', () => {
  it('vẽ bốn pha; pha kêu không có độ dài và easing', () => {
    render(<I18nProvider><NoteTransitionEditor value={base} onChange={() => {}} /></I18nProvider>);
    for (const p of ['enter', 'hit', 'exit']) { expect(screen.getByTestId(`nt-${p}-ms`)).toBeTruthy(); expect(screen.getByTestId(`nt-${p}-ease`)).toBeTruthy(); }
    expect(screen.queryByTestId('nt-sustain-ms')).toBeNull(); expect(screen.queryByTestId('nt-sustain-ease')).toBeNull();
    for (const p of ['enter', 'hit', 'sustain', 'exit']) for (const k of ['scaleX', 'scaleY', 'dx', 'dy', 'opacity', 'rotate']) expect(screen.getByTestId(`nt-${p}-${k}`)).toBeTruthy();
  });
  it('gõ số: kẹp theo miền và trả bản mới; đổi easing; đặt lại về mặc định', () => {
    const onChange = vi.fn();
    render(<I18nProvider><NoteTransitionEditor value={base} onChange={onChange} share={<span data-testid="slot" />} /></I18nProvider>);
    typeIn(screen.getByTestId('nt-hit-rotate'), '9999');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ hit: expect.objectContaining({ rotate: 720 }) }));
    typeIn(screen.getByTestId('nt-enter-ms'), '400');
    expect((onChange.mock.lastCall![0] as CustomNoteTransition).enter.ms).toBe(400);
    fireEvent.change(screen.getByTestId('nt-exit-ease'), { target: { value: 'linear' } });
    expect((onChange.mock.lastCall![0] as CustomNoteTransition).exit.ease).toBe('linear');
    fireEvent.click(screen.getByTestId('nt-reset')); expect(onChange.mock.lastCall![0]).toEqual(base);
    expect(screen.getByTestId('slot')).toBeTruthy();
  });
  it('khoá hết ô khi disabled', () => {
    render(<I18nProvider><NoteTransitionEditor value={base} onChange={() => {}} disabled /></I18nProvider>);
    expect((screen.getByTestId('nt-reset') as HTMLButtonElement).disabled).toBe(true);
  });
});
