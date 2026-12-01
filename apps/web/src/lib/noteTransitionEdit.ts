// Phần thuần của trình dựng chuyển động nốt (T-18): sửa một ô của một pha (kẹp theo miền) và khung xem trước một nốt lặp.
// Xem trước dùng đúng noteFxAt/applyNoteFx của Render Core nên khớp với Piano Roll; thời gian do giao diện cấp (không đọc đồng hồ ở đây).
import { applyNoteFx, type BoxLike, customToSpec, noteFxAt, phaseRipplesAt, CUSTOM_LIMITS, type CustomChannel, type CustomNoteTransition, type CustomPhaseName } from '@dawviz/render-core';

/** Đổi một ô số của một pha; giá trị không hữu hạn bị bỏ, ngoài miền thì kẹp. Trả bản mới (không sửa bản vào). */
export function setPhaseNumber(c: CustomNoteTransition, phase: CustomPhaseName, key: CustomChannel | 'ms', v: number): CustomNoteTransition {
  if (!Number.isFinite(v)) return c;
  const [lo, hi] = CUSTOM_LIMITS[key];
  return { ...c, [phase]: { ...c[phase], [key]: Math.min(hi, Math.max(lo, v)) } };
}
export function setPhaseEase(c: CustomNoteTransition, phase: CustomPhaseName, ease: CustomNoteTransition['enter']['ease']): CustomNoteTransition {
  return { ...c, [phase]: { ...c[phase], ease } };
}

/** Một nốt mẫu trong khung xem trước: nốt dài `HOLD` giây, bắt đầu sau pha enter; nhịp 0,6 s cho pha kêu. */
const HOLD = 0.6, BEAT = 0.6, TAIL = 0.5, PAD = 0.15;
export interface PreviewFrame { /** hộp trong khung 0..1 (x, y, w, h); h là chiều cao nốt */ x: number; y: number; w: number; h: number; opacity: number; rotation: number; radius: number; /** quầng sáng thêm 0..1 */ glow: number; /** vòng gợn: tâm (x, y trong khung 0..1), bán kính tính theo chiều cao khung, độ đục */ rings: { x: number; y: number; r: number; alpha: number }[] }
/** Chu kỳ lặp (giây) của xem trước với dữ liệu này. */
export const previewLoop = (c: CustomNoteTransition): number => PAD + c.enter.ms / 1000 + HOLD + c.exit.ms / 1000 + TAIL;
/** Khung xem trước tại `time` giây (lặp theo previewLoop). Thuần và tất định theo (dữ liệu, time). */
export function previewFrame(c: CustomNoteTransition, time: number): PreviewFrame {
  const loop = previewLoop(c), t = ((time % loop) + loop) % loop, start = PAD + c.enter.ms / 1000, end = start + HOLD;
  const { fx, morph } = noteFxAt(customToSpec(c), start, end, t, (t % BEAT) / BEAT);
  // Hộp tính theo 0..100 (applyNoteFx chặn cạnh tối thiểu 0,5) rồi đổi về 0..1.
  const r = applyNoteFx<BoxLike>({ x: 30, y: 38, w: 40, h: 24, radius: 4, opacity: 1, glow: 0 }, fx, morph);
  const rings = phaseRipplesAt(customToSpec(c), start, end, t, 0.24).map((g) => ({ x: g.from === 'end' ? 0.7 : 0.3, y: 0.5, r: g.r, alpha: g.alpha }));
  return { glow: r.glow, rings, x: r.x / 100, y: r.y / 100, w: r.w / 100, h: r.h / 100, opacity: r.opacity, rotation: r.rotation ?? 0, radius: r.radius / 100 };
}
