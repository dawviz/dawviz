// Text animator cơ bản (T-35, ANIMATION-CATALOG §13, v1.0): áp hiệu ứng cho từng ký tự / từ / dòng của Ô chữ, lệch thời gian theo thứ tự
// (xuôi, ngược, từ giữa ra, ngẫu nhiên tất định) — tương đương một "range selector" quét qua các phần tử theo thời gian. Có sẵn: Gõ chữ (typewriter),
// Hiện dần, Trồi lên, Bật ra; Tuỳ chỉnh = tự đặt trạng thái "từ" (độ đục, dời, tỉ lệ, màu). "Đếm số" (counter): số trong chữ chạy từ 0 tới giá trị.
// v1.1 (T-35 phần còn lại): Scramble (ký tự ngẫu nhiên tất định rồi chốt), Karaoke (tô dần theo khoảng hiển thị/lời/marker), chữ chạy theo đường
// (elip, cung, đường của lớp Hình), Không hiệu ứng (chỉ đặt chữ lên đường hoặc đếm số).
// Mỗi phần tử được dàn bằng đúng textPrims (giữ tracking, gradient, viền…), rồi biến đổi primitive của phần tử đó. Thuần, tất định: hàm của (props, t).
import { EASINGS } from './motion.ts';
import { mixColor } from './keyframes.ts';
import { isHexColor } from './color.ts';
import { hash32 } from './particles.ts';
import { clusters, type TextSpan } from './typography.ts';
import type { Primitive, TextPrim } from './prims.ts';

export type AnimUnit = 'char' | 'word' | 'line';
export type AnimOrder = 'forward' | 'backward' | 'center' | 'random';
export type AnimEffect = 'typewriter' | 'fade' | 'rise' | 'pop' | 'scramble' | 'karaoke' | 'custom' | 'none';
/** Karaoke (v1.1): thời điểm tô từng phần tử theo khoảng hiển thị (chia đều), theo lời (âm tiết thứ k) hoặc theo marker (marker thứ k). */
export type KaraokeSource = 'range' | 'lyrics' | 'markers';
/** Chữ chạy theo đường (v1.1): không, elip nội tiếp khung, cung trên của khung, hoặc đường của một lớp Hình. */
export type TextPathKind = 'none' | 'circle' | 'arc' | 'layer';
export interface TextAnimator {
  enabled: boolean;
  effect: AnimEffect;
  unit: AnimUnit;
  order: AnimOrder;
  /** 'in' = từ trạng thái "từ" về chữ bình thường; 'out' = ngược lại. */
  direction: 'in' | 'out';
  /** Giây, tính từ đầu khoảng hiển thị của widget (vắng khoảng = đầu bài). */
  start: number;
  /** Giây mỗi phần tử đi hết hiệu ứng (0 = bật ngay, như gõ chữ). */
  duration: number;
  /** Giây lệch giữa hai phần tử liên tiếp. */
  stagger: number;
  ease: string;
  /** Trạng thái "từ" (chỉ dùng khi effect = custom). dx/dy pt, scale hệ số, color '' = giữ màu. */
  fromOpacity: number; fromX: number; fromY: number; fromScale: number; fromColor: string;
  /** Góc ban đầu (độ, chiều kim đồng hồ quanh tâm mỗi phần tử; chỉ effect = custom, chỉ chữ thường: chữ nhiều kiểu/rich không xoay). */
  fromRotate: number;
  /** Đếm số: mọi số trong chữ chạy từ 0 tới giá trị theo tiến độ chung của hiệu ứng. */
  countUp: boolean;
  seed: number;
  /** Scramble (v1.1): bộ ký tự ngẫu nhiên (cụm NFC) và số lần đổi ký tự mỗi giây. Tất định theo (seed, phần tử, khung đổi). */
  scrambleChars: string; scrambleRate: number;
  /** Karaoke (v1.1): nguồn thời điểm; màu của phần chưa tô ('' = giữ màu) và độ đục của phần chưa tô. Thời lượng = thời gian chuyển của mỗi phần tử. */
  karaokeSource: KaraokeSource; karaokeColor: string; karaokeDim: number;
  /** Chữ theo đường (v1.1): loại đường, id lớp Hình (path = layer), điểm bắt đầu (phần của độ dài đường) và tốc độ chạy (phần độ dài mỗi giây). */
  path: TextPathKind; pathLayer: string; pathOffset: number; pathSpeed: number;
}
export const DEFAULT_TEXT_ANIMATOR: Readonly<TextAnimator> = Object.freeze({
  enabled: false, effect: 'fade', unit: 'char', order: 'forward', direction: 'in', start: 0, duration: 0.4, stagger: 0.05, ease: 'easeOutCubic',
  fromOpacity: 0, fromX: 0, fromY: 24, fromScale: 1, fromColor: '', fromRotate: 0, countUp: false, seed: 1,
  scrambleChars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*', scrambleRate: 20, karaokeSource: 'range', karaokeColor: '', karaokeDim: 0.35,
  path: 'none', pathLayer: '', pathOffset: 0, pathSpeed: 0,
});
export const ANIM_UNITS: readonly AnimUnit[] = ['char', 'word', 'line'];
export const ANIM_ORDERS: readonly AnimOrder[] = ['forward', 'backward', 'center', 'random'];
export const ANIM_EFFECTS: readonly AnimEffect[] = ['typewriter', 'fade', 'rise', 'pop', 'scramble', 'karaoke', 'custom', 'none'];
export const KARAOKE_SOURCES: readonly KaraokeSource[] = ['range', 'lyrics', 'markers'];
export const TEXT_PATHS: readonly TextPathKind[] = ['none', 'circle', 'arc', 'layer'];
/** Độ dài tối đa của bộ ký tự scramble. */
export const MAX_SCRAMBLE_CHARS = 200;
export const MAX_ANIM_ELEMENTS = 2000;

interface From { opacity: number; x: number; y: number; scale: number; color: string; rotate: number }
/** Trạng thái "từ" của hiệu ứng (bộ dựng sẵn) và thời lượng thật (gõ chữ: bật ngay). */
export function effectFrom(a: TextAnimator): { from: From; duration: number } {
  switch (a.effect) {
    case 'none': return { from: { opacity: 1, x: 0, y: 0, scale: 1, color: '', rotate: 0 }, duration: 0 };
    case 'scramble': return { from: { opacity: 1, x: 0, y: 0, scale: 1, color: '', rotate: 0 }, duration: a.duration };
    case 'karaoke': return { from: { opacity: a.karaokeDim ?? 0.35, x: 0, y: 0, scale: 1, color: a.karaokeColor ?? '', rotate: 0 }, duration: a.duration };
    case 'typewriter': return { from: { opacity: 0, x: 0, y: 0, scale: 1, color: '', rotate: 0 }, duration: 0 };
    case 'fade': return { from: { opacity: 0, x: 0, y: 0, scale: 1, color: '', rotate: 0 }, duration: a.duration };
    case 'rise': return { from: { opacity: 0, x: 0, y: 24, scale: 1, color: '', rotate: 0 }, duration: a.duration };
    case 'pop': return { from: { opacity: 0, x: 0, y: 0, scale: 0.2, color: '', rotate: 0 }, duration: a.duration };
    default: return { from: { opacity: a.fromOpacity, x: a.fromX, y: a.fromY, scale: a.fromScale, color: a.fromColor, rotate: a.fromRotate ?? 0 }, duration: a.duration };
  }
}

/** Phần tử của một dòng: đoạn chữ (giữ kiểu của từng đoạn) và đoạn đứng trước nó (để đo vị trí). `visible` = không chỉ là khoảng trắng. */
export interface Element { spans: TextSpan[]; before: TextSpan[]; visible: boolean }
/** Cắt một dòng (đã thay chỗ giữ) thành phần tử theo đơn vị. Ký tự theo cụm NFC (dấu tiếng Việt không rời chữ); từ giữ khoảng trắng phía sau. */
export function splitLine(spans: readonly TextSpan[], unit: AnimUnit): Element[] {
  if (unit === 'line') return [{ spans: [...spans], before: [], visible: spans.some((s) => s.text.trim() !== '') }];
  const pieces: { text: string; style: TextSpan['style'] }[] = [];
  for (const s of spans) {
    if (unit === 'char') for (const c of clusters(s.text)) pieces.push({ text: c, style: s.style });
    else for (const w of s.text.match(/\S+\s*|\s+/g) ?? []) pieces.push({ text: w, style: s.style });
  }
  const out: Element[] = [], before: TextSpan[] = [];
  for (const p of pieces) {
    const sp: TextSpan = p.style ? { text: p.text, style: p.style } : { text: p.text };
    out.push({ spans: [sp], before: before.map((b) => ({ ...b })), visible: p.text.trim() !== '' });
    const last = before[before.length - 1];
    if (last && last.style === p.style) last.text += p.text; else before.push({ ...sp });
  }
  return out;
}

/** Thứ tự xuất hiện của n phần tử (rank[i] = lượt của phần tử i). Ngẫu nhiên: hoán vị tất định theo `seed`. */
export function ranks(n: number, order: AnimOrder, seed: number): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  if (order === 'backward') return idx.map((i) => n - 1 - i);
  if (order === 'center') { const mid = (n - 1) / 2; const sorted = [...idx].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b); const r = new Array<number>(n); sorted.forEach((i, k) => { r[i] = k; }); return r; }
  if (order === 'random') { const sorted = [...idx].sort((a, b) => hash32(seed, a, 77) - hash32(seed, b, 77) || a - b); const r = new Array<number>(n); sorted.forEach((i, k) => { r[i] = k; }); return r; }
  return idx;
}

/** Tiến độ (0..1, đã easing) của phần tử có lượt `rank` tại thời điểm tương đối `tt` (giây từ lúc bắt đầu hiệu ứng). */
export function elementProgress(tt: number, rank: number, duration: number, stagger: number, ease: string): number {
  const t0 = rank * stagger;
  if (duration <= 0) return tt >= t0 ? 1 : 0;
  const p = Math.min(1, Math.max(0, (tt - t0) / duration));
  return (EASINGS[ease] ?? EASINGS.linear)(p);
}

/** Đếm số: mọi số trong chuỗi (có thể có phần thập phân) nhân với k, giữ số chữ số thập phân. */
export function countUpText(s: string, k: number): string {
  return s.replace(/\d+(?:[.,]\d+)?/g, (m) => {
    const sep = m.includes(',') ? ',' : '.', dec = m.includes(sep) ? m.length - m.indexOf(sep) - 1 : 0;
    const v = Number(m.replace(',', '.')) * Math.min(1, Math.max(0, k));
    const out = v.toFixed(dec);
    return sep === ',' ? out.replace('.', ',') : out;
  });
}

/** Biến đổi các primitive chữ của một phần tử: tỉ lệ quanh (cx, cy), dời (dx, dy), nhân độ đục, pha màu về `color` theo `mix`, xoay `rot` độ quanh (cx, cy) (T-35; chữ thường quay quanh điểm neo (x, y), chữ `rich` quanh (rich.left, y) = đầu dòng ở baseline). */
export function transformText(prims: Primitive[], cx: number, cy: number, dx: number, dy: number, s: number, alpha: number, color: string, mix: number, rot = 0): void {
  const X = (x: number) => cx + (x - cx) * s + dx, Y = (y: number) => cy + (y - cy) * s + dy;
  const tint = (c: string) => (color && mix > 0 && isHexColor(c) ? mixColor(c, color, mix) : c);
  for (let i = 0; i < prims.length; i++) {
    const p = prims[i]; if (p.kind !== 'text') continue;
    const q: TextPrim = { ...p, x: X(p.x), y: Y(p.y), size: p.size * s, alpha: p.alpha * alpha, color: tint(p.color) };
    if (p.rich) {
      const r = p.rich;
      q.rich = { ...r, left: X(r.left), width: r.width * s, ascent: r.ascent * s, descent: r.descent * s, opacity: r.opacity * alpha,
        runs: r.runs.map((u) => ({ ...u, dx: u.dx * s, width: u.width * s, size: u.size * s, shift: u.shift * s, decoThickness: u.decoThickness * s, stroke: { ...u.stroke, width: u.stroke.width * s },
          ...(u.xs ? { xs: u.xs.map((x) => x * s) } : {}), color: tint(u.color) })) };
    }
    if (rot) { // xoay quanh tâm phần tử: dời điểm neo theo phép quay, rồi cộng góc (TextPrim.rotation quay quanh điểm neo)
      const a = rot * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), ax = q.rich ? q.rich.left : q.x;
      const ox = ax - (cx + dx), oy = q.y - (cy + dy), nx = cx + dx + ox * co - oy * si;
      q.x += nx - ax; q.y = cy + dy + ox * si + oy * co; q.rotation = (p.rotation ?? 0) + rot;
      if (q.rich) q.rich = { ...q.rich, left: nx };
    }
    prims[i] = q;
  }
}

/** Scramble: thay mỗi cụm không phải khoảng trắng bằng một ký tự của bộ `chars`, chọn bằng băm của (seed, phần tử, vị trí, khung đổi). Tất định. */
export function scrambleText(s: string, chars: readonly string[], seed: number, element: number, frame: number): string {
  if (!chars.length) return s;
  return clusters(s).map((c, i) => (/^\s+$/.test(c) ? c : chars[hash32(seed, element * 1031 + i, frame) % chars.length])).join('');
}

/**
 * Karaoke: thời điểm (giây, tuyệt đối) phần tử có lượt r bắt đầu được tô. 'range': chia đều [t0, end); 'lyrics'/'markers': sự kiện thứ r tính từ t0
 * (thiếu sự kiện thì không bao giờ tô: Infinity).
 */
export function karaokeTimes(src: KaraokeSource, n: number, t0: number, end: number, cues: readonly number[]): number[] {
  if (src === 'range') { const span = Math.max(0, end - t0); return Array.from({ length: n }, (_, r) => t0 + (n > 0 ? span * r / n : 0)); }
  const list = cues.filter((x) => x >= t0 - 1e-9).sort((a, b) => a - b);
  return Array.from({ length: n }, (_, r) => list[r] ?? Infinity);
}
/** Tiến độ tô (0..1, đã easing) của phần tử bắt đầu tô lúc `at`; thời lượng 0 = đổi ngay. */
export function karaokeProgress(t: number, at: number, duration: number, ease: string): number {
  if (!Number.isFinite(at)) return 0;
  if (duration <= 0) return t >= at ? 1 : 0;
  return (EASINGS[ease] ?? EASINGS.linear)(Math.min(1, Math.max(0, (t - at) / duration)));
}

/** Đường cho chữ chạy theo: độ dài và điểm + góc tiếp tuyến (radian) tại quãng đường s (đường kín: vòng lại; đường hở: kẹp). */
export interface TextPath { len: number; closed: boolean; at(s: number): { x: number; y: number; a: number } }
/** Đường gấp khúc [x0, y0, x1, y1, …] → TextPath; dưới 2 điểm hoặc độ dài 0 → null. */
export function polylinePath(pts: readonly number[], closed: boolean): TextPath | null {
  const P = closed && pts.length >= 4 ? [...pts, pts[0], pts[1]] : [...pts], n = P.length / 2;
  if (n < 2) return null;
  const cum = [0];
  for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(P[2 * i] - P[2 * i - 2], P[2 * i + 1] - P[2 * i - 1]));
  const len = cum[n - 1];
  if (!(len > 1e-9)) return null;
  return {
    len, closed,
    at(s0: number) {
      const s = closed ? ((s0 % len) + len) % len : Math.min(len, Math.max(0, s0));
      let lo = 0, hi = n - 1; // đoạn [lo, lo+1] chứa s
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
      while (lo < n - 2 && cum[lo + 1] - cum[lo] < 1e-12) lo++;
      const seg = cum[lo + 1] - cum[lo], k = seg > 0 ? (s - cum[lo]) / seg : 0;
      const x0 = P[2 * lo], y0 = P[2 * lo + 1], x1 = P[2 * lo + 2], y1 = P[2 * lo + 3];
      return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, a: Math.atan2(y1 - y0, x1 - x0) };
    },
  };
}
/** Điểm của cung elip tâm (cx, cy), bán kính (rx, ry), từ góc a0 tới a1 (độ, 0 = đỉnh, theo chiều kim đồng hồ). */
export function ellipsePts(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, segs = 192): number[] {
  const out: number[] = [];
  for (let i = 0; i <= segs; i++) { const a = (a0 + (a1 - a0) * i / segs) * Math.PI / 180; out.push(cx + rx * Math.sin(a), cy - ry * Math.cos(a)); }
  return out;
}
/**
 * Đường của Ô chữ (toạ độ widget W × H). 'circle': elip nội tiếp khung, lùi vào `inset` để chữ nằm trong khung, bắt đầu ở đỉnh theo chiều kim đồng hồ;
 * 'arc': nửa elip trên, chân ở đáy khung; 'layer': `layer` (đường của lớp Hình, đã đổi sang toạ độ widget).
 */
export function textPathOf(kind: TextPathKind, W: number, H: number, inset: number, layer?: { pts: readonly number[]; closed: boolean } | null): TextPath | null {
  if (kind === 'circle') { const rx = Math.max(1, W / 2 - inset), ry = Math.max(1, H / 2 - inset); const pts = ellipsePts(W / 2, H / 2, rx, ry, 0, 360); return polylinePath(pts.slice(0, -2), true); }
  if (kind === 'arc') return polylinePath(ellipsePts(W / 2, H, Math.max(1, W / 2 - inset), Math.max(1, H - inset), -90, 90), false);
  if (kind === 'layer' && layer) return polylinePath(layer.pts, layer.closed);
  return null;
}
