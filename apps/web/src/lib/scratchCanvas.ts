// Canvas phụ cho mặt nạ lớp (T-136): Render Core xin hai canvas cỡ đích (nội dung + mặt nạ) qua `RenderTarget.scratch`.
// Mỗi nơi vẽ (Preview, Export Worker, ảnh thu nhỏ) giữ một bộ riêng, dùng lại giữa các khung. Không tạo được canvas (jsdom, trình duyệt thiếu
// OffscreenCanvas trong Worker) thì trả null: Render Core vẽ lớp như không có mặt nạ.
import type { RenderCtx, RenderTarget, ScratchCanvas } from '@dawviz/render-core';

type AnyCanvas = { width: number; height: number; getContext(id: '2d', o?: unknown): unknown };
function makeCanvas(w: number, h: number): AnyCanvas | null {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h) as unknown as AnyCanvas;
  if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  return null;
}

/** Hàm `scratch` cho RenderTarget: hai canvas (slot 0, 1), tạo khi cần, đổi cỡ khi đích đổi cỡ. */
export function createScratch(): NonNullable<RenderTarget['scratch']> {
  const slots: (ScratchCanvas & { c: AnyCanvas } | null | undefined)[] = [];
  return (slot, width, height) => {
    let s = slots[slot];
    if (s === null) return null; // đã thử, không có canvas
    if (!s) {
      const c = makeCanvas(width, height);
      const ctx = c?.getContext('2d', { willReadFrequently: false }) as RenderCtx | null | undefined;
      s = slots[slot] = c && ctx ? { c, canvas: c, ctx } : null;
      if (!s) return null;
    }
    if (s.c.width !== width || s.c.height !== height) { s.c.width = width; s.c.height = height; }
    return s;
  };
}
