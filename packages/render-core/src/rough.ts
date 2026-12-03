// Nét tay tất định cho widget ngoài Bản nhạc (REQ-GRAPHICS-20, T-94): Piano Roll (khung nốt), Hình, Phổ tần dạng đường, Khung ô.
// Nhiễu là hàm băm số nguyên của (id phần tử, vị trí dọc đường, bước boil, seed) nội suy mượt theo độ dài đường: nét lượn nhẹ như kẻ tay,
// không răng cưa. Cấm Math.random/Date: cùng t và seed ra cùng hình ở Preview và Export.
import { hashSigned } from './notation/draw.ts';
import type { PathPrim, Primitive } from './prims.ts';
import { strHash } from './particles.ts';

/** Thông số rung của một phần tử: amp = độ rung (0–6), step = bước boil, id = băm của widget + chỉ số phần tử. */
export interface Rough { amp: number; step: number; seed: number; id: number }
/** Ba thuộc tính tuỳ chọn chung (vắng = tắt): độ rung 0–6, số lần đổi nét mỗi giây 0–24 (0 = rung cố định), hạt giống. */
export interface RoughProps { rough: number; boilFps: number; roughSeed: number }
export const ROUGH_DEFAULTS: Readonly<RoughProps> = Object.freeze({ rough: 0, boilFps: 0, roughSeed: 1 });


/** Rung tại t của widget (vắng/0 = tắt). `key` thường là id widget. */
export function roughAt(p: Partial<RoughProps>, t: number, key = ''): Rough | undefined {
  const amp = Number(p.rough) || 0;
  if (!(amp > 0)) return undefined;
  const fps = Number(p.boilFps) || 0;
  return { amp: Math.min(6, amp), step: fps > 0 ? Math.floor(Math.max(0, t) * fps) : 0, seed: Math.round(Number(p.roughSeed) || 0), id: strHash(key) | 0 };
}
/** Bản rung riêng cho phần tử thứ k của widget (mỗi nốt, mỗi đường một nét khác nhau). */
export const roughItem = (r: Rough, k: number): Rough => ({ ...r, id: (r.id ^ Math.imul(k + 1, 0x9e3779b1)) | 0 });

/** pt lệch tối đa cho mỗi đơn vị độ rung; ô nhiễu (pt) dọc đường; bước chia đoạn (pt). */
const PT_PER_AMP = 0.8, CELL = 48, SUB = 8, MAX_PTS = 4000;
function noise(r: Rough, s: number, ch: number): number {
  const u = s / CELL, i = Math.floor(u), f = u - i, w = f * f * (3 - 2 * f);
  const a = hashSigned(r.id, i * 2 + ch, r.step, r.seed), b = hashSigned(r.id, (i + 1) * 2 + ch, r.step, r.seed);
  return a + (b - a) * w;
}

/**
 * Làm rung một đường gấp khúc [x0, y0, x1, y1, …]: chia đoạn dài thành bước ≤ 8 pt rồi dời mỗi điểm theo nhiễu mượt của quãng đường đã đi,
 * nên cạnh thẳng thành đường lượn nhẹ và góc lệch nhẹ. Đường kín: không lặp lại điểm đầu (closePath nối về).
 */
export function roughPoints(pts: readonly number[], closed: boolean, r: Rough): number[] {
  const n = pts.length >> 1;
  if (n < 2) return pts.slice();
  const segs = closed ? n : n - 1;
  let total = 0;
  for (let i = 0; i < segs; i++) { const j = (i + 1) % n; total += Math.hypot(pts[2 * j] - pts[2 * i], pts[2 * j + 1] - pts[2 * i + 1]); }
  const step = Math.max(SUB, total / MAX_PTS), A = r.amp * PT_PER_AMP, out: number[] = [];
  let s = 0;
  const push = (x: number, y: number) => { out.push(x + A * noise(r, s, 0), y + A * noise(r, s, 1)); };
  push(pts[0], pts[1]);
  for (let i = 0; i < segs; i++) {
    const j = (i + 1) % n, x0 = pts[2 * i], y0 = pts[2 * i + 1], x1 = pts[2 * j], y1 = pts[2 * j + 1];
    const len = Math.hypot(x1 - x0, y1 - y0), m = Math.max(1, Math.ceil(len / step));
    for (let q = 1; q <= m; q++) {
      s += len / m;
      if (closed && i === segs - 1 && q === m) break;
      push(x0 + ((x1 - x0) * q) / m, y0 + ((y1 - y0) * q) / m);
    }
  }
  return out;
}

/** Đường bao (đa giác) của hộp bo góc; góc bo xấp xỉ bằng 4 đoạn. */
export function rectPoints(x: number, y: number, w: number, h: number, radius: number): number[] {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  if (r < 0.5) return [x, y, x + w, y, x + w, y + h, x, y + h];
  const out: number[] = [];
  const corner = (cx: number, cy: number, a0: number) => { for (let i = 0; i <= 4; i++) { const a = ((a0 + 22.5 * i) * Math.PI) / 180; out.push(cx + r * Math.cos(a), cy + r * Math.sin(a)); } };
  corner(x + w - r, y + r, -90); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, 90); corner(x + r, y + r, 180);
  return out;
}

/** Đường PathData chỉ gồm M/L/Z → các đường gấp khúc; có lệnh cong thì trả null (không rung được bằng cách này). */
function pathToPolys(d: readonly number[]): { pts: number[]; closed: boolean }[] | null {
  const out: { pts: number[]; closed: boolean }[] = [];
  let cur: { pts: number[]; closed: boolean } | null = null;
  for (let i = 0; i < d.length;) {
    const op = d[i];
    if (op === 0) { cur = { pts: [d[i + 1], d[i + 2]], closed: false }; out.push(cur); i += 3; }
    else if (op === 1 && cur) { cur.pts.push(d[i + 1], d[i + 2]); i += 3; }
    else if (op === 4 && cur) { cur.closed = true; cur = null; i += 1; }
    else return null;
  }
  return out;
}

/**
 * Áp nét tay lên danh sách primitive (toạ độ widget, lúc layout): đa giác và đường PathPrim (chỉ đoạn thẳng) được rung ngay;
 * hình chữ nhật mang `rough` để bước vẽ rung đường bao (sau khi xoay). Chữ, ảnh và glyph giữ nguyên. `only` lọc phần tử cần rung.
 */
export function applyRough(prims: Primitive[], r: Rough | undefined, only: (p: Primitive) => boolean = () => true): Primitive[] {
  if (!r) return prims;
  return prims.map((p, k) => {
    if (!only(p)) return p;
    const rk = roughItem(r, k);
    if (p.kind === 'poly') return { ...p, pts: roughPoints(p.pts, p.closed, rk), join: 'round' as const };
    if (p.kind === 'rect') return { ...p, rough: rk };
    if (p.kind === 'path' && p.item.d && p.item.k !== 2) {
      const polys = pathToPolys(p.item.d);
      if (!polys) return p;
      const d: number[] = [];
      polys.forEach((c, ci) => { const q = roughPoints(c.pts, c.closed, roughItem(rk, ci)); for (let i = 0; i < q.length; i += 2) d.push(i ? 1 : 0, q[i], q[i + 1]); if (c.closed) d.push(4); });
      const out: PathPrim = { ...p, item: { ...p.item, d } };
      return out;
    }
    return p;
  });
}
