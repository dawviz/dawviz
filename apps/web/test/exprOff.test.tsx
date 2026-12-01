// T-30: thẻ báo "đã tắt biểu thức lỗi" trên khung Xem trước, kèm nút Bật lại.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { defaultScene, type Derived, type UnifiedProjectAST } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { LiveCanvas } from '../src/components/Stage.tsx';
import type { Playback } from '../src/lib/playback.ts';

vi.mock('@dawviz/render-core', async (orig) => ({ ...(await orig<typeof import('@dawviz/render-core')>()), renderFrame: vi.fn() }));

const pb = { get: () => ({ t: 0, playing: false, duration: 10 }), subscribe: () => () => {}, toggle: vi.fn() } as unknown as Playback;
const ui = (exprOff?: { count: number; onEnable(): void }) => (
  <I18nProvider><LiveCanvas scene={defaultScene('1:1')} derived={{} as Derived} ast={{} as UnifiedProjectAST} playback={pb} exprOff={exprOff} /></I18nProvider>
);

describe('LiveCanvas: thẻ biểu thức đã tắt (T-30)', () => {
  it('không có biểu thức tắt thì không hiện thẻ', () => {
    HTMLCanvasElement.prototype.getContext = (() => ({})) as unknown as HTMLCanvasElement['getContext'];
    render(ui({ count: 0, onEnable: vi.fn() }));
    expect(screen.queryByTestId('expr-off')).toBeNull();
  });
  it('hiện số lượng và nút Bật lại gọi onEnable', () => {
    const onEnable = vi.fn();
    render(ui({ count: 2, onEnable }));
    expect(screen.getByTestId('expr-off')).toHaveAttribute('role', 'status');
    expect(screen.getByTestId('expr-off').textContent).toContain('2');
    fireEvent.click(screen.getByTestId('expr-off-enable'));
    expect(onEnable).toHaveBeenCalledTimes(1);
  });
});
