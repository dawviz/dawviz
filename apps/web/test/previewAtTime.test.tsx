// Xem thử khi rê ô phong cách: cảnh đích ngoài vạch phát thì sân khấu vẽ ở thời điểm `atTime`, không dời vạch phát; và chọn cảnh ở dải Cảnh tua tới đầu cảnh khi vạch phát ngoài cảnh.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SCENE_SCHEMA_VERSION, defaultScene, renderFrame, sanitizeScene, type Derived, type UnifiedProjectAST, type WidgetSpec } from '@dawviz/render-core';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { LiveCanvas } from '../src/components/Stage.tsx';
import { SceneStrip } from '../src/components/SceneStrip.tsx';
import type { Playback } from '../src/lib/playback.ts';

vi.mock('@dawviz/render-core', async (orig) => ({ ...(await orig<typeof import('@dawviz/render-core')>()), renderFrame: vi.fn() }));

const pbAt = (t: number) => ({ get: () => ({ t, playing: false, duration: 100 }), subscribe: () => () => {}, seek: vi.fn(), toggle: vi.fn() }) as unknown as Playback & { seek: ReturnType<typeof vi.fn> };

describe('Xem thử ở giữa cảnh đích', () => {
  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => ({})) as unknown as HTMLCanvasElement['getContext'];
    Object.defineProperty(HTMLCanvasElement.prototype, 'clientWidth', { configurable: true, get: () => 320 });
    vi.mocked(renderFrame).mockClear();
  });
  const ui = (atTime?: number) => <I18nProvider><LiveCanvas scene={defaultScene('1:1')} derived={{} as Derived} ast={{} as UnifiedProjectAST} playback={pbAt(1)} atTime={atTime} /></I18nProvider>;
  const lastT = () => vi.mocked(renderFrame).mock.calls.at(-1)![3];

  it('có atTime thì vẽ đúng thời điểm đó; không có thì vẽ ở vạch phát', () => {
    const r = render(ui(30));
    expect(lastT()).toBe(30);
    r.rerender(ui(undefined));
    expect(lastT()).toBe(1);
  });
});

const text = (id: string): WidgetSpec => sanitizeScene({ schemaVersion: SCENE_SCHEMA_VERSION, canvas: {}, widgets: [{ id, type: 'TEXT' }] }).scene.widgets[0];
const comp = (id: string, from: number, to: number): WidgetSpec =>
  ({ ...text(id), type: 'COMP', comp: { ref: 'c1', start: 0, speed: 1 }, visibility: { ranges: [{ from, to }], fadeIn: 0, fadeOut: 0 } } as unknown as WidgetSpec);

describe('Dải Cảnh: chọn cảnh tua tới đầu cảnh', () => {
  const strip = (pb: Playback, selected: string[] = []) => render(
    <I18nProvider><SceneStrip widgets={[comp('a', 0, 10), comp('b', 24, 36)]} duration={100} selected={selected} onSelect={() => {}} onOpen={() => {}} name={(w) => w.id} playback={pb} /></I18nProvider>);

  it('vạch phát ngoài cảnh: tua tới đầu cảnh; trong cảnh: giữ nguyên; bỏ chọn: không tua', () => {
    const out = pbAt(0); strip(out);
    fireEvent.click(screen.getByTestId('scene-strip-b'));
    expect(out.seek).toHaveBeenCalledWith(24);
  });
  it('vạch phát đang trong cảnh thì giữ', () => {
    const inside = pbAt(30); strip(inside);
    fireEvent.click(screen.getByTestId('scene-strip-b'));
    expect(inside.seek).not.toHaveBeenCalled();
  });
  it('nhấp lại để bỏ chọn không tua', () => {
    const pb = pbAt(0); strip(pb, ['b']);
    fireEvent.click(screen.getByTestId('scene-strip-b'));
    expect(pb.seek).not.toHaveBeenCalled();
  });
});
