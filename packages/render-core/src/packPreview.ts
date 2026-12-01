// Ảnh xem trước của gói preset (T-31): dựng bằng ĐÚNG Render Core nên ảnh nhúng trong gói, ảnh hộp "xem trước khi áp" và ảnh preset:check giống nhau.
// Thuần: không đọc đồng hồ, không DOM. Nơi gọi lo canvas và mã hoá PNG. Loại scene/note-style/particle/note-transition vẽ một khung; easing vẽ đồ thị đường cong.
import { DEFAULT_NOTE_STYLE, sanitizeStyle } from './style.ts';
import { defaultScene, silentSanitizer, type SceneDocument } from './scene.ts';
import { sanitizeCustomTransition } from './noteTransitionCustom.ts';
import { renderFrame, type RenderCtx, type RenderTarget } from './render.ts';
import { thumbnailTime } from './thumbnail.ts';
import { WIDGET_PREVIEW_TIME, previewDerived, previewSampleAst, widgetPreviewScene } from './widgetPreview.ts';
import type { Derived } from './prims.ts';
import type { UnifiedProjectAST } from './types.ts';

/** Khung chứa ảnh xem trước nhúng trong gói (điểm ảnh). Scene không phải 16:9 thì vừa khít trong khung này. */
export const PACK_PREVIEW_BOX: Readonly<{ width: number; height: number }> = Object.freeze({ width: 320, height: 180 });
export type PackPreviewKind = 'scene' | 'note-style' | 'easing' | 'particle' | 'note-transition';

/**
 * Scene để vẽ ảnh xem trước của nội dung một gói: scene → chính nó; kiểu nốt → khung mặc định với kiểu đó; hạt → widget Hạt mẫu;
 * chuyển động nốt → Piano Roll mặc định dùng chuyển động đó; easing → null (vẽ đồ thị, xem drawEasePreview).
 */
export function packPreviewScene(kind: PackPreviewKind, data: unknown): SceneDocument | null {
  const rec = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>, propsOf = (w: SceneDocument['widgets'][number]) => w.properties as Record<string, unknown>;
  if (kind === 'scene') return data as SceneDocument;
  if (kind === 'note-style') {
    const sc = defaultScene('16:9'), style = sanitizeStyle({ ...DEFAULT_NOTE_STYLE, ...rec } as never), w = sc.widgets[0];
    w.properties = { ...propsOf(w), noteStyle: { ...(propsOf(w).noteStyle as object), base: style } } as never;
    return sc;
  }
  if (kind === 'particle') { const sc = widgetPreviewScene('PARTICLES'); sc.widgets[0].properties = { ...propsOf(sc.widgets[0]), ...rec } as never; return sc; }
  if (kind === 'note-transition') {
    const sc = defaultScene('16:9'), w = sc.widgets[0];
    w.properties = { ...propsOf(w), transition: 'custom', transitionCustom: sanitizeCustomTransition(silentSanitizer(), data, 'transition') } as never;
    return sc;
  }
  return null;
}

/** Cỡ ảnh (điểm ảnh) của một scene: vừa khít trong `box`, giữ tỉ lệ khung. */
export function packPreviewSize(scene: Pick<SceneDocument, 'canvas'> | null, box = PACK_PREVIEW_BOX): { width: number; height: number } {
  if (!scene) return { width: box.width, height: box.height };
  const { designWidth: W, designHeight: H } = scene.canvas, k = Math.min(box.width / W, box.height / H);
  return { width: Math.max(1, Math.round(W * k)), height: Math.max(1, Math.round(H * k)) };
}

/** Đồ thị đường cong easing cubic-bezier (x1, y1, x2, y2): lưới, đường chéo mờ, hai tay cầm, đường cong. */
export function drawEasePreview(ctx: RenderCtx, bezier: readonly number[], width: number, height: number): void {
  const [x1, y1, x2, y2] = bezier, pad = Math.round(Math.min(width, height) * 0.14), w = width - 2 * pad, h = height - 2 * pad;
  // y thuộc [-1, 2] có thể vượt miền 0..1: dành chỗ cho phần tràn bằng cách co đồ thị theo miền dọc [lo, hi].
  const lo = Math.min(0, y1, y2), hi = Math.max(1, y1, y2), px = (x: number) => pad + x * w, py = (y: number) => pad + (1 - (y - lo) / (hi - lo)) * h;
  ctx.fillStyle = '#0c0e16'; ctx.fillRect(0, 0, width, height);
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  for (const y of [0, 1]) { ctx.beginPath(); ctx.moveTo(px(0), py(y)); ctx.lineTo(px(1), py(y)); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(1), py(1)); ctx.stroke();
  ctx.strokeStyle = 'rgba(120,180,255,0.55)';
  ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(x1), py(y1)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px(1), py(1)); ctx.lineTo(px(x2), py(y2)); ctx.stroke();
  ctx.strokeStyle = '#7cc4ff'; ctx.lineWidth = Math.max(2, height / 60);
  ctx.beginPath(); ctx.moveTo(px(0), py(0));
  const N = 48;
  for (let i = 1; i <= N; i++) { const s = i / N, u = 1 - s, b = (a: number, c: number, d: number, e: number) => u * u * u * a + 3 * u * u * s * c + 3 * u * s * s * d + s * s * s * e; ctx.lineTo(px(b(0, x1, x2, 1)), py(b(0, y1, y2, 1))); }
  ctx.stroke();
}

/**
 * Vẽ ảnh xem trước của một gói vào `target.ctx`. `opts.ast`/`opts.derived`: dữ liệu dự án đang mở (chỉ có nghĩa với loại scene; mặc định bài mẫu).
 * Trả cỡ điểm ảnh đã vẽ (canvas phải đúng cỡ này); easing/kiểu nốt/hạt/chuyển động nốt luôn vẽ trên bài mẫu để ảnh không lộ dữ liệu dự án.
 */
export function renderPackPreview(kind: PackPreviewKind, data: unknown, target: Omit<RenderTarget, 'width' | 'height'>, opts: { box?: { width: number; height: number }; ast?: UnifiedProjectAST; derived?: Derived } = {}): { width: number; height: number } {
  const scene = packPreviewScene(kind, data), size = packPreviewSize(scene, opts.box);
  if (!scene) { drawEasePreview(target.ctx, Array.isArray(data) ? data : [0.25, 0.1, 0.25, 1], size.width, size.height); return size; }
  const own = kind === 'scene' && opts.ast && opts.derived, ast = own ? opts.ast! : previewSampleAst();
  const derived = own ? opts.derived! : previewDerived(scene, ast), t = own ? thumbnailTime(derived.index.duration) : WIDGET_PREVIEW_TIME;
  renderFrame(scene, derived, ast, t, { ...target, ...size }, size.width / scene.canvas.designWidth);
  return size;
}
