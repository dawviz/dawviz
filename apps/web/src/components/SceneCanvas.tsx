// Canvas xem trước: chỉ lo kích thước điểm ảnh/DPR và gọi renderFrame (T-05). Mọi bố cục và vẽ nằm ở Render Core,
// nên Preview và Export (M3) cho cùng khung hình; khác nhau duy nhất ở target và scale (SRS REQ-GRAPHICS-05).
import { useEffect, useRef, useState } from 'react';
import { createScratch } from '../lib/scratchCanvas.ts';
import { renderFrame, type Derived, type RenderCtx, type SceneDocument, type UnifiedProjectAST } from '@dawviz/render-core';

/** `blocked`: phông chưa nạp xong nên không vẽ khung (không vẽ khung có chữ bằng phông dự phòng). */
export function SceneCanvas({ scene, derived, ast, t, blocked = false, onFrameTime }: { scene: SceneDocument; derived: Derived; ast: UnifiedProjectAST; t: number; blocked?: boolean;
  /** Thời gian thật (ms) của lần vẽ vừa xong, cho watchdog Xem trước (T-30, lib/frameWatchdog.ts). Đo ở đây, không ở Render Core (phải tất định). */
  onFrameTime?(ms: number): void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const scratch = useRef<ReturnType<typeof createScratch> | null>(null); // canvas phụ cho mặt nạ lớp (T-136), tạo khi cần
  const [cssWidth, setCssWidth] = useState(0);
  useEffect(() => {
    const c = ref.current; if (!c || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setCssWidth(c.clientWidth));
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  const { designWidth: W, designHeight: H } = scene.canvas;
  useEffect(() => {
    const c = ref.current; if (!c || blocked) return;
    if (!c.clientWidth) return; // thẻ đang ẩn (hidden): không vẽ khung 1 × 1 điểm ảnh mỗi nhịp; hiện lại thì ResizeObserver đổi cssWidth và vẽ ngay
    const dpr = window.devicePixelRatio || 1;
    const pw = Math.max(1, Math.round(c.clientWidth * dpr)), ph = Math.max(1, Math.round(pw * H / W));
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    const ctx = c.getContext('2d'); if (!ctx) return;
    const t0 = performance.now();
    renderFrame(scene, derived, ast, t, { ctx: ctx as unknown as RenderCtx, width: pw, height: ph, scratch: (scratch.current ??= createScratch()) }, pw / W);
    onFrameTime?.(performance.now() - t0);
  }, [scene, derived, ast, t, cssWidth, W, H, blocked]); // eslint-disable-line react-hooks/exhaustive-deps -- onFrameTime chỉ để báo, không kích vẽ lại

  return <canvas ref={ref} data-testid="scene-canvas" className="block w-full" style={{ aspectRatio: `${W} / ${H}` }} />;
}
