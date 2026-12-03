// Bút và Cọ trên sân khấu (T-135, D-74, WIDGET-REVAMP §4.2): hàm thuần đổi nét vẽ (toạ độ thiết kế, pt) thành đường Bézier của lớp Hình (PATH),
// chuẩn hoá 0..1 theo phần trong của khung widget (trừ khoảng thu `shapeInset` mà Render Core dùng khi vẽ), và ngược lại.
import { shapeInset, type ShapePath, type ShapeProps, type WidgetLayout } from '@dawviz/render-core';

export type Pt = { x: number; y: number };
/** Điểm neo kèm hai tay nắm (toạ độ tuyệt đối, cùng hệ với điểm neo). */
export interface Anchor { x: number; y: number; inX: number; inY: number; outX: number; outY: number }
export interface DrawnPath { anchors: Anchor[]; closed: boolean }
export interface Box { x: number; y: number; width: number; height: number }

export const corner = (p: Pt): Anchor => ({ x: p.x, y: p.y, inX: p.x, inY: p.y, outX: p.x, outY: p.y });

/** Ramer–Douglas–Peucker: bỏ điểm cách đường nối hai đầu dưới `eps`. Giữ điểm đầu và cuối. Lặp bằng ngăn xếp (nét dài không tràn đệ quy). */
export function rdp(pts: readonly Pt[], eps: number): Pt[] {
  if (pts.length < 3) return [...pts];
  const keep = new Uint8Array(pts.length); keep[0] = 1; keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!, A = pts[a], B = pts[b], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy);
    let far = -1, dmax = eps;
    for (let i = a + 1; i < b; i++) {
      const P = pts[i], d = L > 1e-9 ? Math.abs(dy * (P.x - A.x) - dx * (P.y - A.y)) / L : Math.hypot(P.x - A.x, P.y - A.y);
      if (d > dmax) { dmax = d; far = i; }
    }
    if (far >= 0) { keep[far] = 1; stack.push([a, far], [far, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

/** Nối các điểm bằng Bézier trơn (Catmull–Rom đều → tay nắm = ±(điểm sau − điểm trước)/6). Đường hở: hai đầu không có tay nắm. */
export function smoothAnchors(pts: readonly Pt[], closed: boolean): Anchor[] {
  const n = pts.length;
  return pts.map((p, i) => {
    const prev = closed ? pts[(i - 1 + n) % n] : pts[i - 1], next = closed ? pts[(i + 1) % n] : pts[i + 1];
    if (!prev || !next) return corner(p);
    const tx = (next.x - prev.x) / 6, ty = (next.y - prev.y) / 6;
    return { x: p.x, y: p.y, inX: p.x - tx, inY: p.y - ty, outX: p.x + tx, outY: p.y + ty };
  });
}

/**
 * Nét cọ → đường: bỏ điểm sát nhau, làm gọn bằng RDP (`eps` pt), khớp Bézier trơn. Đầu và cuối gần nhau (≤ 2·eps) với ít nhất 4 điểm thì khép đường.
 * Nét quá ngắn (dưới 2·eps) → null.
 */
export function brushPath(raw: readonly Pt[], eps: number): DrawnPath | null {
  const pts: Pt[] = [];
  for (const p of raw) { const q = pts.at(-1); if (!q || Math.hypot(p.x - q.x, p.y - q.y) >= eps / 4) pts.push({ x: p.x, y: p.y }); }
  if (pts.length < 2) return null;
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  if (len < 2 * eps) return null;
  let s = rdp(pts, eps);
  const first = s[0], last = s.at(-1)!, closed = s.length >= 4 && Math.hypot(first.x - last.x, first.y - last.y) <= 2 * eps;
  if (closed) s = s.slice(0, -1);
  return { anchors: smoothAnchors(s, closed), closed };
}

/** Khung bao của các đường (gồm cả tay nắm: Bézier nằm trong bao lồi của điểm điều khiển). */
export function pathsBounds(paths: readonly DrawnPath[]): Box | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of paths) for (const a of p.anchors) for (const [x, y] of [[a.x, a.y], [a.inX, a.inY], [a.outX, a.outY]]) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  return Number.isFinite(x0) ? { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } : null;
}

type Look = Pick<ShapeProps, 'stroke' | 'glow' | 'glowRadius'>;
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const r6 = (v: number) => Math.round(v * 1e6) / 1e6;

/**
 * Đặt khung widget vừa các đường: phần trong = khung bao (mỗi cạnh tối thiểu max(4, 2·inset) để Render Core không phải kẹp khoảng thu), khung = phần trong
 * nới thêm `shapeInset` mỗi phía. Trả bố cục (x, y, rộng, cao, làm tròn 0,001 pt) và đường chuẩn hoá 0..1 theo phần trong.
 */
export function fitPaths(paths: readonly DrawnPath[], look: Look): { box: Box; paths: ShapePath[] } | null {
  const b = pathsBounds(paths); if (!b) return null;
  const inset = shapeInset(look), min = Math.max(4, 2 * inset);
  const iw = Math.max(min, b.width), ih = Math.max(min, b.height);
  const inner = { x: b.x - (iw - b.width) / 2, y: b.y - (ih - b.height) / 2, width: iw, height: ih };
  const box = { x: r3(inner.x - inset), y: r3(inner.y - inset), width: r3(iw + 2 * inset), height: r3(ih + 2 * inset) };
  // Chuẩn hoá theo phần trong của khung đã làm tròn (đúng như Render Core sẽ vẽ).
  const ix = box.x + inset, iy = box.y + inset, w = box.width - 2 * inset, h = box.height - 2 * inset;
  const U = (x: number) => r6((x - ix) / w), V = (y: number) => r6((y - iy) / h);
  return { box, paths: paths.map((p) => ({ closed: p.closed, d: p.anchors.flatMap((a) => [U(a.x), V(a.y), U(a.inX), V(a.inY), U(a.outX), V(a.outY)]) })) };
}

/** Đường đã lưu của một lớp Hình → toạ độ thiết kế (lớp không xoay). */
export function layerPaths(layout: Pick<WidgetLayout, 'x' | 'y' | 'width' | 'height'>, props: Pick<ShapeProps, 'paths'> & Look): DrawnPath[] {
  const inset = Math.min(shapeInset(props), Math.min(layout.width, layout.height) / 4);
  const ix = layout.x + inset, iy = layout.y + inset, w = Math.max(1, layout.width - 2 * inset), h = Math.max(1, layout.height - 2 * inset);
  const X = (u: number) => ix + u * w, Y = (v: number) => iy + v * h;
  return props.paths.map((q) => {
    const anchors: Anchor[] = [];
    for (let i = 0; i + 5 < q.d.length; i += 6) anchors.push({ x: X(q.d[i]), y: Y(q.d[i + 1]), inX: X(q.d[i + 2]), inY: Y(q.d[i + 3]), outX: X(q.d[i + 4]), outY: Y(q.d[i + 5]) });
    return { anchors, closed: q.closed };
  });
}

/**
 * Lớp Hình nhận thêm (hoặc sửa) đường được không: loại PATH, không xoay, không có cha hay chuyển động cấp widget, vị trí/cỡ/tỉ lệ không có hoạt hình.
 * Các trường hợp kia làm chỗ vẽ trên khung khác bố cục tĩnh, nên nét mới sẽ lệch; khi đó Bút/Cọ tạo lớp mới.
 */
export function canAppendTo(w: { type: string; layout: WidgetLayout; properties: unknown; animate?: Record<string, unknown>; parent?: string; motion?: unknown }): boolean {
  if (w.type !== 'SHAPE' || (w.properties as ShapeProps).kind !== 'PATH' || w.layout.rotation !== 0 || w.parent || w.motion) return false;
  return !['layout.x', 'layout.y', 'layout.width', 'layout.height', 'layout.rotation', 'scale'].some((k) => w.animate && k in w.animate);
}

/** Bố cục và đường mới của lớp sau khi thêm/đổi đường (khung bao lại cho vừa mọi đường). `paths` ở toạ độ thiết kế. */
export function refit(layout: WidgetLayout, props: ShapeProps, paths: readonly DrawnPath[]): { layout: WidgetLayout; paths: ShapePath[] } | null {
  const f = fitPaths(paths, props); if (!f) return null;
  return { layout: { ...layout, ...f.box }, paths: f.paths };
}

/** Bút: đường đang vẽ → chuỗi SVG `d` để xem trước (toạ độ thiết kế). */
export function svgPath(p: DrawnPath): string {
  const a = p.anchors; if (!a.length) return '';
  let d = `M${a[0].x} ${a[0].y}`;
  const seg = (i: number, j: number) => { d += `C${a[i].outX} ${a[i].outY} ${a[j].inX} ${a[j].inY} ${a[j].x} ${a[j].y}`; };
  for (let i = 0; i + 1 < a.length; i++) seg(i, i + 1);
  if (p.closed && a.length > 1) { seg(a.length - 1, 0); d += 'Z'; }
  return d;
}

/** Bút: kéo khi đặt điểm → tay nắm ra theo con trỏ, tay nắm vào đối xứng. */
export const dragHandles = (a: Anchor, p: Pt): Anchor => ({ ...a, outX: p.x, outY: p.y, inX: 2 * a.x - p.x, inY: 2 * a.y - p.y });

/** Kéo một điểm neo: tay nắm đi theo. Kéo một tay nắm: tay kia đối xứng (giữ góc trơn), trừ khi `free` (Alt). */
export function moveAnchor(a: Anchor, part: 'anchor' | 'in' | 'out', p: Pt, free = false): Anchor {
  if (part === 'anchor') { const dx = p.x - a.x, dy = p.y - a.y; return { x: p.x, y: p.y, inX: a.inX + dx, inY: a.inY + dy, outX: a.outX + dx, outY: a.outY + dy }; }
  if (part === 'out') return free ? { ...a, outX: p.x, outY: p.y } : dragHandles(a, p);
  return free ? { ...a, inX: p.x, inY: p.y } : { ...a, inX: p.x, inY: p.y, outX: 2 * a.x - p.x, outY: 2 * a.y - p.y };
}

/**
 * Đường nền cho Phổ tần hình Đường vẽ (T-53, 1.1): đường đầu tiên có ít nhất 2 điểm neo của một lớp Hình PATH, chuẩn hoá 0..1 theo CẢ khung lớp
 * (Phổ tần không thu vào như lớp Hình), kèm bố cục của lớp để Phổ tần đặt trùng chỗ (kể cả góc xoay). Không có đường dùng được thì null.
 */
export function spectrumPathOf(w: { type: string; layout: WidgetLayout; properties: unknown }): { layout: WidgetLayout; path: ShapePath } | null {
  if (w.type !== 'SHAPE') return null;
  const props = w.properties as ShapeProps;
  if (props?.kind !== 'PATH' || !Array.isArray(props.paths)) return null;
  const drawn = layerPaths(w.layout, props).find((p) => p.anchors.length >= 2);
  if (!drawn) return null;
  const L = w.layout, cl = (v: number) => r6(Math.min(5, Math.max(-4, v)));
  const U = (x: number) => cl((x - L.x) / Math.max(1, L.width)), V = (y: number) => cl((y - L.y) / Math.max(1, L.height));
  return { layout: { ...L, anchor: { ...L.anchor } }, path: { closed: drawn.closed, d: drawn.anchors.flatMap((a) => [U(a.x), V(a.y), U(a.inX), V(a.inY), U(a.outX), V(a.outY)]) } };
}
