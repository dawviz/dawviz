// T-30: watchdog Xem trước: một lần vẽ khung quá hạn thì dừng phát và hiện mã lỗi; khung nhanh trở lại thì tắt báo.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { defaultScene, type Derived, type UnifiedProjectAST } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { LiveCanvas } from '../src/components/Stage.tsx';
import type { Playback } from '../src/lib/playback.ts';

const spent = { ms: 0 };
vi.mock('@dawviz/render-core', async (orig) => ({ ...(await orig<typeof import('@dawviz/render-core')>()), renderFrame: vi.fn(() => { now += spent.ms; }) }));
let now = 0;

describe('LiveCanvas: watchdog Xem trước (T-30)', () => {
  beforeEach(() => {
    now = 0; spent.ms = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    HTMLCanvasElement.prototype.getContext = (() => ({})) as unknown as HTMLCanvasElement['getContext'];
    Object.defineProperty(HTMLCanvasElement.prototype, 'clientWidth', { configurable: true, get: () => 320 }); // jsdom không bố cục: coi như đang hiện (canvas ẩn thì SceneCanvas không vẽ)
  });
  const mk = () => {
    let t = 0; const subs = new Set<() => void>(); const toggle = vi.fn();
    const pb = { get: () => ({ t, playing: true, duration: 10 }), subscribe: (f: () => void) => { subs.add(f); return () => subs.delete(f); }, toggle } as unknown as Playback;
    const tick = () => act(() => { t += 0.1; subs.forEach((f) => f()); });
    return { pb, tick, toggle };
  };
  const ui = (pb: Playback) => (
    <I18nProvider><LiveCanvas scene={defaultScene('1:1')} derived={{} as Derived} ast={{} as UnifiedProjectAST} playback={pb} /></I18nProvider>
  );

  it('khung vẽ 3 giây → dừng phát và hiện cảnh báo; khung nhanh lại → tắt cảnh báo', () => {
    const { pb, tick, toggle } = mk();
    render(ui(pb));
    expect(screen.queryByTestId('frame-timeout')).toBeNull();
    spent.ms = 3000; tick();
    expect(screen.getByTestId('frame-timeout')).toHaveAttribute('role', 'alert');
    expect(toggle).toHaveBeenCalledTimes(1);
    spent.ms = 5; tick();
    expect(screen.queryByTestId('frame-timeout')).toBeNull();
  });
  it('khung chậm nhưng trong hạn (45 ms) không báo, không dừng phát', () => {
    const { pb, tick, toggle } = mk();
    render(ui(pb)); spent.ms = 45; tick();
    expect(screen.queryByTestId('frame-timeout')).toBeNull(); expect(toggle).not.toHaveBeenCalled();
  });
  it('canvas đang ẩn (clientWidth 0, thẻ hidden): không vẽ khung nào', async () => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'clientWidth', { configurable: true, get: () => 0 });
    const { renderFrame } = await import('@dawviz/render-core');
    vi.mocked(renderFrame).mockClear();
    const { pb, tick } = mk();
    render(ui(pb)); tick(); tick();
    expect(renderFrame).not.toHaveBeenCalled();
  });
});
