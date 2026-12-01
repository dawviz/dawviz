// Widget Particles (T-20, AD-10): hạt KHÔNG TRẠNG THÁI. Mỗi nốt bắt đầu trong `life` giây gần nhất sinh `perNote` hạt; vị trí và độ đục của mỗi hạt là
// hàm đóng của tuổi `age = t − start` và các số "ngẫu nhiên" băm từ (seed, nốt, chỉ số hạt), nên đặt `t` ở đâu cũng ra cùng khung hình
// như chạy liên tục từ đầu (tua, xuất từ giữa bài, xem trước đều khớp). Không Math.random, không trạng thái tích luỹ.
import { notesInRange } from './notes.ts';
import type { LayoutCtx, Primitive, RectPrim, WidgetRenderer } from './prims.ts';
import type { WidgetSpec } from './scene.ts';
import type { ASTNote } from './types.ts';

export interface ParticleProps {
  /** Hạt sinh ra mỗi nốt (1–24); `velocityScale` thì nốt mạnh hơn sinh nhiều hơn. */
  perNote: number; velocityScale: boolean;
  /** Tuổi thọ (giây). */
  life: number;
  /** Tốc độ ban đầu (pt/giây) và độ biến thiên (0–1 = ±phần trăm của tốc độ). */
  speed: number; speedSpread: number;
  /** Hướng bay (độ; 0 = lên trên, theo chiều kim đồng hồ) và độ toả (độ, tổng góc quạt). */
  angle: number; spread: number;
  /** Gia tốc dọc (pt/giây², dương = rơi xuống). */
  gravity: number;
  sizeStart: number; sizeEnd: number;
  /** Hình hạt: đĩa đặc, vuông đặc, `RING` = vòng rỗng (nét ~12% cỡ), `BOKEH` = đĩa trong mờ đục ~35% kèm viền sáng (đèn nền mờ), `STAR` (0.15.0) = lấp lánh 4 cánh: hai nét mảnh vuông góc dài ~2,2× cỡ và một chấm giữa. */
  shape: 'CIRCLE' | 'SQUARE' | 'RING' | 'BOKEH' | 'STAR';
  /** Cỡ ngẫu nhiên mỗi hạt: nhân thêm hệ số tất định trong [1 − sizeSpread, 1 + sizeSpread] (0–1; 0 = mọi hạt cùng cỡ). */
  sizeSpread: number;
  /** Nhấp nháy (0.15.0; 0–1, 0 = tắt): độ đục nhân thêm 1 − twinkle·(0,5 − 0,5·sin(2π·(tuổi·tần số + pha))); tần số quanh `twinkleHz` (±30% tất định theo hạt), pha ngẫu nhiên tất định theo hạt. */
  twinkle: number; twinkleHz: number;
  /** Hạt nền: phần đầu đời lúc độ đục tăng sáng (0,05–0,9; mặc định 0,15 như trước đây). Chỉ dùng khi `fade` và `originX = AMBIENT`. */
  fadeIn: number;
  /** Số hạt mỗi giây khi `originX = 'AMBIENT'` (0,5–200). */
  rate: number;
  colorMode: 'TRACK' | 'SOLID'; color: string;
  opacity: number; fade: boolean; glow: number;
  /** Nơi hạt sinh ra: theo cao độ nốt trải trên bề rộng widget, giữa widget, rải đều ngẫu nhiên, hoặc `NOTE` = tại điểm nốt chạm vạch phát của Piano Roll
   * (cao độ theo hàng của nốt, ngang theo vạch phát lúc nốt bắt đầu; không có Piano Roll thì như CENTER); độ cao theo tỉ lệ chiều cao (0 = trên, 1 = dưới).
   * `AMBIENT` = hạt nền: sinh liên tục `rate` hạt/giây, KHÔNG theo nốt, vị trí đầu ngẫu nhiên đều trong khung widget (tuyết, bụi, bokeh). */
  originX: 'PITCH' | 'CENTER' | 'SPREAD' | 'NOTE' | 'AMBIENT'; originY: number;
  pitchMin: number; pitchMax: number;
  seed: number; maxParticles: number;
}
export const DEFAULT_PARTICLES: Readonly<ParticleProps> = Object.freeze({
  perNote: 6, velocityScale: true, life: 1.6, speed: 220, speedSpread: 0.5, angle: 0, spread: 60, gravity: 160, sizeStart: 8, sizeEnd: 2,
  shape: 'CIRCLE', sizeSpread: 0, twinkle: 0, twinkleHz: 1.5, fadeIn: 0.15, rate: 20, colorMode: 'TRACK', color: '#ffffff', opacity: 0.9, fade: true, glow: 0.3,
  originX: 'PITCH', originY: 1, pitchMin: 21, pitchMax: 108, seed: 1, maxParticles: 1500,
});

/** Băm 32 bit (kiểu murmur/xorshift-multiply), thuần số nguyên nên giống nhau ở mọi trình duyệt. */
export function hash32(a: number, b: number, c: number): number {
  let h = Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b | 0, 0x85ebca6b) ^ Math.imul(c | 0, 0xc2b2ae35);
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
}
/** Số "ngẫu nhiên" ổn định trong [0, 1). */
export const unit = (a: number, b: number, c: number): number => hash32(a, b, c) / 4294967296;
/** FNV-1a của chuỗi (định danh nốt → số). */
export function strHash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const countFor = (p: ParticleProps, n: ASTNote) => Math.max(1, Math.round(p.perNote * (p.velocityScale ? 0.3 + 0.7 * Math.min(1, Math.max(0, n.velocity / 127)) : 1)));

/** `emitter`: (cao độ, giây) → điểm xuất phát, hoặc null khi nốt nằm ngoài tầm của Piano Roll (không sinh hạt). Toạ độ theo widget; riêng `NOTE` theo KHUNG VIDEO. */
export type ParticleEmitter = (pitch: number, startSec: number) => { x: number; y: number } | null;

/** Đẩy primitive của một hạt theo `shape`. CIRCLE/SQUARE giữ nguyên như trước (một RectPrim đặc). */
function pushParticle(out: RectPrim[], p: ParticleProps, px: number, py: number, size: number, alpha: number, fill: string): void {
  const x = px - size / 2, y = py - size / 2, glowBlur = p.glow > 0 ? p.glow * size * 2 : 0;
  if (p.shape === 'RING') { // vòng rỗng: nét ~12% cỡ, nằm trọn trong hộp `size`
    const sw = Math.max(0.5, size * 0.12), d = size - sw;
    out.push({ kind: 'rect', x: x + sw / 2, y: y + sw / 2, w: d, h: d, fill: 'transparent', alpha, radius: d / 2, glowColor: fill, glowBlur: 0, stroke: fill, strokeWidth: sw });
  } else if (p.shape === 'BOKEH') { // đĩa trong mờ ~35% + viền sáng
    const sw = Math.max(0.5, size * 0.06), d = size - sw;
    out.push({ kind: 'rect', x, y, w: size, h: size, fill, alpha: alpha * 0.35, radius: size / 2, glowColor: fill, glowBlur, stroke: '', strokeWidth: 0 });
    out.push({ kind: 'rect', x: x + sw / 2, y: y + sw / 2, w: d, h: d, fill: 'transparent', alpha, radius: d / 2, glowColor: fill, glowBlur: 0, stroke: fill, strokeWidth: sw });
  } else if (p.shape === 'STAR') { // lấp lánh 4 cánh: nét ngang + nét dọc dài ~2,2× cỡ, mảnh, thêm chấm giữa
    const len = size * 2.2, th = Math.max(0.5, size * 0.2), dot = size * 0.6;
    out.push({ kind: 'rect', x: px - len / 2, y: py - th / 2, w: len, h: th, fill, alpha, radius: th / 2, glowColor: fill, glowBlur, stroke: '', strokeWidth: 0 });
    out.push({ kind: 'rect', x: px - th / 2, y: py - len / 2, w: th, h: len, fill, alpha, radius: th / 2, glowColor: fill, glowBlur: 0, stroke: '', strokeWidth: 0 });
    out.push({ kind: 'rect', x: px - dot / 2, y: py - dot / 2, w: dot, h: dot, fill, alpha, radius: dot / 2, glowColor: fill, glowBlur: 0, stroke: '', strokeWidth: 0 });
  } else {
    out.push({ kind: 'rect', x, y, w: size, h: size, fill, alpha, radius: p.shape === 'CIRCLE' ? size / 2 : 0, glowColor: fill, glowBlur, stroke: '', strokeWidth: 0 });
  }
}
/** Hệ số cỡ riêng của hạt (tất định); `sizeSpread = 0` thì luôn 1 và không đụng tới băm. */
const sizeFactor = (p: ParticleProps, nid: number, k: number): number => (p.sizeSpread > 0 ? Math.max(0, 1 + (unit(p.seed, nid, k * 4 + 3) - 0.5) * 2 * p.sizeSpread) : 1);

/** Hệ số nhấp nháy ∈ [1 − twinkle, 1] (tất định theo (seed, id, k, tuổi)); `twinkle = 0` thì luôn 1 và không đụng tới băm. Băm dùng khoá seed riêng nên không đổi các số ngẫu nhiên cũ. */
const twinkleFactor = (p: ParticleProps, nid: number, k: number, age: number): number => {
  if (!(p.twinkle > 0)) return 1;
  const hz = Math.max(0.05, p.twinkleHz) * (0.7 + 0.6 * unit(p.seed + 7919, nid, k * 2)), ph = unit(p.seed + 7919, nid, k * 2 + 1);
  return 1 - p.twinkle * (0.5 - 0.5 * Math.sin(2 * Math.PI * (age * hz + ph)));
};

/** Hạt nền: hạt thứ i (nguyên) sinh ở i / rate, sống khi tuổi ∈ [0, life); vị trí đầu băm từ (seed, i); độ đục dạng chuông theo tuổi khi `fade`. */
function ambientPrims(p: ParticleProps, W: number, H: number, t: number, out: RectPrim[]): void {
  const rate = Math.max(0.5, p.rate), rad = Math.PI / 180;
  const iHi = Math.floor(t * rate), iLo = Math.max(0, Math.floor((t - p.life) * rate) + 1);
  const fill = p.color; // không có nốt nên không có màu track
  let budget = p.maxParticles;
  for (let i = iHi; i >= iLo && budget > 0; i--) { // mới nhất trước: vượt giới hạn thì bỏ hạt cũ nhất
    const age = t - i / rate, u = age / p.life;
    if (age < 0 || u >= 1) continue;
    const size = lerp(p.sizeStart, p.sizeEnd, u) * sizeFactor(p, i, 0);
    const alpha = p.opacity * (p.fade ? Math.min(1, u / Math.max(0.05, Math.min(0.9, p.fadeIn))) * (1 - u) : 1) * twinkleFactor(p, i, 0, age);
    if (size < 0.3 || alpha < 0.004) continue;
    budget--;
    const th = (p.angle + (unit(p.seed, i, 4) - 0.5) * p.spread) * rad, sp = p.speed * (1 + (unit(p.seed, i, 5) - 0.5) * 2 * p.speedSpread);
    const x0 = unit(p.seed, i, 6) * W, y0 = unit(p.seed, i, 7) * H;
    pushParticle(out, p, x0 + Math.sin(th) * sp * age, y0 - Math.cos(th) * sp * age + 0.5 * p.gravity * age * age, size, alpha, fill);
  }
}

export function particlePrims(p: ParticleProps, W: number, H: number, t: number, tracks: LayoutCtx['tracks'], emitter?: ParticleEmitter): Primitive[] {
  const out: RectPrim[] = [];
  if (t < 0) return out;
  if (p.originX === 'AMBIENT') { ambientPrims(p, W, H, t, out); return out; }
  if (p.originX === 'NOTE' && !emitter) return out; // không có Piano Roll để chạm: không có hạt
  const born: { n: ASTNote; color: string }[] = [];
  for (const ti of tracks) {
    if (!ti.track.isVisible) continue;
    for (const n of notesInRange(ti, t - p.life, t)) if (n.startTimeSeconds <= t && n.startTimeSeconds > t - p.life) born.push({ n, color: ti.track.color });
  }
  born.sort((a, b) => b.n.startTimeSeconds - a.n.startTimeSeconds || (a.n.id < b.n.id ? -1 : 1)); // mới nhất trước: vượt giới hạn thì bỏ hạt cũ nhất
  let budget = p.maxParticles;
  const span = Math.max(1, p.pitchMax - p.pitchMin), rad = Math.PI / 180;
  for (const { n, color } of born) {
    if (budget <= 0) break;
    const at = p.originX === 'NOTE' && emitter ? emitter(n.pitch, n.startTimeSeconds) : undefined;
    if (at === null) continue; // nốt ngoài tầm Piano Roll: không có điểm chạm
    const cnt = Math.min(budget, countFor(p, n)); budget -= cnt;
    const nid = strHash(n.id), age = t - n.startTimeSeconds, u = age / p.life;
    const size = lerp(p.sizeStart, p.sizeEnd, u), alpha = p.opacity * (p.fade ? 1 - u : 1);
    if (size * (1 + p.sizeSpread) < 0.3 || alpha < 0.004) continue;
    const x0 = at ? at.x : p.originX === 'CENTER' || p.originX === 'NOTE' ? W / 2 : p.originX === 'PITCH' ? Math.min(1, Math.max(0, (n.pitch - p.pitchMin) / span)) * W : -1, y0 = at ? at.y : p.originY * H;
    const fill = p.colorMode === 'TRACK' ? color : p.color;
    for (let k = 0; k < cnt; k++) {
      const th = (p.angle + (unit(p.seed, nid, k * 4) - 0.5) * p.spread) * rad, sp = p.speed * (1 + (unit(p.seed, nid, k * 4 + 1) - 0.5) * 2 * p.speedSpread);
      const ox = x0 < 0 ? unit(p.seed, nid, k * 4 + 2) * W : x0;
      const px = ox + Math.sin(th) * sp * age, py = y0 - Math.cos(th) * sp * age + 0.5 * p.gravity * age * age;
      const sz = size * sizeFactor(p, nid, k);
      if (sz >= 0.3) pushParticle(out, p, px, py, sz, alpha * twinkleFactor(p, nid, k, age), fill);
    }
  }
  return out;
}

export const particleRenderer: WidgetRenderer<ParticleProps> = {
  type: 'PARTICLES',
  layout({ tracks, emitter }: LayoutCtx, spec: WidgetSpec<ParticleProps>, t: number) {
    // `NOTE`: điểm chạm và hạt đều ở toạ độ khung video (renderFrame không dời/xoay/cắt theo khung widget); khung widget chỉ để sắp xếp.
    return particlePrims(spec.properties, spec.layout.width, spec.layout.height, t, tracks, emitter);
  },
};

/** Hạt `NOTE` vẽ thẳng trong toạ độ khung video: không dời, không xoay, không cắt theo khung widget. */
export const particlesInCanvasSpace = (w: { type: string; properties: unknown }): boolean => w.type === 'PARTICLES' && (w.properties as ParticleProps).originX === 'NOTE';
