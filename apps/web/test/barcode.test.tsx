// Mã vạch nốt (T-160 c): aria-hidden, không nhận focus, vẽ lại khi đổi played chỉ chạm lớp phủ. jsdom không có canvas nên giả getContext và Path2D.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { Barcode } from '../src/components/Barcode.tsx';

const ast = { meta: { totalDurationSeconds: 10 }, tracks: [{ id: 't', notes: [0, 1, 2, 5, 9].map((s) => ({ startTimeSeconds: s, endTimeSeconds: s + 1 })) }] } as never;

type Log = Record<string, string[]>;
let log: Log, orig: unknown, origP: unknown, w: PropertyDescriptor | undefined;
beforeEach(() => {
  log = { base: [], played: [] };
  orig = HTMLCanvasElement.prototype.getContext; origP = (globalThis as { Path2D?: unknown }).Path2D;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement) {
    const l = log[this.dataset.layer ?? 'base'], rec = (n: string) => () => { l.push(n); };
    const fills: string[] = [];
    return { setTransform: rec('setTransform'), clearRect: rec('clearRect'), save: rec('save'), restore: rec('restore'), beginPath: rec('beginPath'), rect: rec('rect'), clip: rec('clip'),
      fill: () => { l.push('fill'); }, stroke: rec('stroke'), set fillStyle(v: string) { fills.push(v); l.push('fillStyle=' + v); }, set strokeStyle(v: string) { l.push('strokeStyle=' + v); }, set lineWidth(_v: number) {} } as never;
  } as never;
  (globalThis as { Path2D?: unknown }).Path2D = class { rect() {} moveTo() {} lineTo() {} };
  w = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => 120 });
  document.documentElement.style.setProperty('--text', '224 224 224'); document.documentElement.style.setProperty('--accent', '255 59 48');
});
afterEach(() => {
  HTMLCanvasElement.prototype.getContext = orig as never; (globalThis as { Path2D?: unknown }).Path2D = origP;
  if (w) Object.defineProperty(HTMLElement.prototype, 'clientWidth', w); else delete (HTMLElement.prototype as { clientWidth?: number }).clientWidth;
});

describe('Barcode', () => {
  it('aria-hidden, hai canvas không nhận focus', () => {
    const { getByTestId, container } = render(<Barcode ast={ast} played={0.5} />);
    expect(getByTestId('barcode')).toHaveAttribute('aria-hidden', 'true');
    container.querySelectorAll('canvas').forEach((c) => expect(c.tabIndex).toBe(-1));
  });
  it('lớp tĩnh tô bằng mực (--text), lớp phủ cắt theo played và tô bằng màu nhấn', () => {
    render(<Barcode ast={ast} played={0.5} />);
    expect(log.base).toContain('fillStyle=rgb(224 224 224)');
    expect(log.played).toEqual(expect.arrayContaining(['clip', 'fillStyle=rgb(255 59 48)', 'fill']));
  });
  it('đổi played chỉ vẽ lại lớp phủ, không chạm lớp tĩnh', () => {
    const { rerender } = render(<Barcode ast={ast} played={0.2} />);
    const baseCalls = log.base.length, overCalls = log.played.length;
    rerender(<Barcode ast={ast} played={0.6} />);
    expect(log.base.length).toBe(baseCalls);
    expect(log.played.length).toBeGreaterThan(overCalls);
  });
  it('không có played: lớp phủ chỉ xoá, không tô', () => {
    render(<Barcode ast={ast} />);
    expect(log.played).not.toContain('fill');
  });
  it('đổi data-palette trên <html> vẽ lại với màu nhấn mới', async () => {
    render(<Barcode ast={ast} played={0.5} />);
    document.documentElement.style.setProperty('--accent', '255 106 43');
    document.documentElement.setAttribute('data-palette', 'studio');
    await vi.waitFor(() => expect(log.played).toContain('fillStyle=rgb(255 106 43)'));
    document.documentElement.removeAttribute('data-palette');
  });
  it('dim làm mờ, sine vẽ thêm nét', () => {
    const { getByTestId } = render(<Barcode ast={ast} played={0.5} dim sine envelope={[0.2, 1, 0.5]} />);
    expect(getByTestId('barcode').className).toContain('opacity-30');
    expect(log.base).toContain('stroke');
  });
  it('D-86: sine không có envelope (chưa có âm thanh) thì không vẽ sin, không lấy mật độ nốt thay', () => {
    const { getByTestId } = render(<Barcode ast={ast} played={0.5} sine />);
    expect(getByTestId('barcode')).toHaveAttribute('data-sine', 'off');
    expect(log.base).not.toContain('stroke');
    render(<Barcode ast={ast} sine envelope={[]} />);
    expect(log.base).not.toContain('stroke');
  });
  it('D-86: có envelope và sine thì bật', () => {
    const { getByTestId } = render(<Barcode ast={ast} sine envelope={[0.5, 0.8]} />);
    expect(getByTestId('barcode')).toHaveAttribute('data-sine', 'on');
  });
});
