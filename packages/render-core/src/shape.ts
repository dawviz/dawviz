// Lớp Hình (SHAPE, D-74, T-134; WIDGET-REVAMP §4.1): chữ nhật bo góc, elip, đa giác đều, sao, đường thẳng và đường tự do (Bézier, do Bút/Cọ vẽ hoặc
// viết trong preset); tô màu hoặc gradient, nét (độ dày, đầu nét, góc nối, nét đứt), **cắt nét** start/end/offset kiểu After Effects (thanh/vòng tiến độ,
// nét hiện dần), phát sáng; phần mở rộng: lặp lưới hoặc quanh tâm. Thuần theo props và kích thước; theo nhạc bằng keyframe/binding như mọi widget.
import type { LayoutCtx, PolyPrim, Primitive, WidgetRenderer } from './prims.ts';
import type { WidgetSpec } from './scene.ts';
import type { TextGradient } from './typography.ts';
import { applyRough, roughAt, type RoughProps } from './rough.ts';

export const SHAPE_KINDS = ['RECT', 'ELLIPSE', 'POLYGON', 'STAR', 'LINE', 'PATH'] as const;
export type ShapeKind = typeof SHAPE_KINDS[number];
export const SHAPE_REPEATS = ['NONE', 'GRID', 'RADIAL', 'REPEATER'] as const;
/** Trần số bản của Repeater (kẹp khi đọc preset và khi animate). */
export const MAX_REPEATER_COPIES = 64;
/**
 * Repeater (0.16.0, D-81 phần A, kiểu After Effects): bản thứ i (0 = bản gốc) là bản gốc qua phép biến đổi T áp i lần, với
 * T = dời (offsetX, offsetY) · xoay `rotate` · co giãn `scale` quanh **tâm của bản gốc** (tâm khung widget). Vì T cộng dồn nên xoay
 * kèm dời cho xoắn ốc, co giãn &lt; 100% cho các bản lồng nhau. Bản gốc là hình thu nhỏ `size` (phần khung widget) đặt giữa khung; bản
 * sao ra ngoài khung widget bị cắt như mọi nội dung của lớp. Độ đục đi tuyến tính từ `opacityStart` (bản gốc) tới `opacityEnd` (bản cuối);
 * nét, nét đứt và độ toả phát sáng co theo cùng tỉ lệ. Bản sau vẽ đè lên bản trước.
 */
export interface ShapeRepeater {
  /** Số bản kể cả bản gốc, 1…MAX_REPEATER_COPIES. */
  copies: number;
  /** Cỡ bản gốc so với khung widget, 0,05…1. */
  size: number;
  /** Dời mỗi bước (pt). */
  offsetX: number; offsetY: number;
  /** Xoay mỗi bước (độ, chiều kim đồng hồ). */
  rotate: number;
  /** Co giãn mỗi bước (%, 100 = giữ cỡ). */
  scale: number;
  /** Độ đục của bản gốc và bản cuối, 0…1. */
  opacityStart: number; opacityEnd: number;
}
export const REPEATER_LIMITS = { copies: [1, MAX_REPEATER_COPIES], size: [0.05, 1], offset: [-4000, 4000], rotate: [-360, 360], scale: [0, 200], opacity: [0, 1] } as const;
export const DEFAULT_REPEATER: Readonly<ShapeRepeater> = Object.freeze({ copies: 6, size: 1, offsetX: 0, offsetY: 0, rotate: 15, scale: 85, opacityStart: 1, opacityEnd: 0.25 });
/** Bo góc tối đa của Đa giác/Sao/Đường kín (pt). */
export const MAX_CORNER = 2000;
export const STROKE_CAPS = ['butt', 'round', 'square'] as const;
export const STROKE_JOINS = ['miter', 'round', 'bevel'] as const;
/** Một đường của PATH: điểm neo kèm tay nắm, toạ độ chuẩn hoá 0..1 theo khung widget: [x, y, inX, inY, outX, outY]… (tay nắm tuyệt đối). */
export interface ShapePath { d: number[]; closed: boolean }
export interface ShapeProps extends Partial<RoughProps> {
  kind: ShapeKind;
  /** RECT: bo góc (pt). POLYGON/STAR: số cạnh/cánh (3–24); STAR: bán kính trong / ngoài. */
  radius: number; sides: number; innerRatio: number;
  /**
   * (0.16.0) Bo góc của POLYGON, STAR và đường PATH khép kín (pt): mỗi đỉnh thay bằng cung tròn tiếp xúc hai cạnh, bán kính co lại khi cạnh
   * quá ngắn. RECT bo bằng `radius` như trước (tách hai trường để preset cũ vẽ y hệt). 0 = góc nhọn.
   */
  corner: number;
  paths: ShapePath[];
  /** Màu rỗng và không gradient = không tô. */
  fill: { color: string; gradient: TextGradient | null };
  /** width 0 hoặc màu rỗng = không nét. dash: [vạch, khoảng, …] (pt), rỗng = liền. dashOffset (0.16.0): dời mẫu nét đứt dọc đường (pt; animate để nét chạy). */
  stroke: { width: number; color: string; cap: (typeof STROKE_CAPS)[number]; join: (typeof STROKE_JOINS)[number]; dash: number[]; dashOffset: number };
  /** Cắt nét: chỉ vẽ phần [start, end] (0..1 theo độ dài đường), dời vòng theo offset (đường kín). */
  trim: { start: number; end: number; offset: number };
  /** Phát sáng 0..1; màu rỗng = theo màu nét, không có thì theo màu tô; glowRadius = độ toả (pt). */
  glow: number; glowColor: string; glowRadius: number;
  /** Lặp (mở rộng): GRID = cols × rows ô; RADIAL = count bản quay quanh tâm, mỗi bản nhân falloff; REPEATER (0.16.0) = biến đổi tích luỹ `repeater`. */
  repeat: (typeof SHAPE_REPEATS)[number]; cols: number; rows: number; count: number; falloff: number;
  repeater: ShapeRepeater;
}
export const DEFAULT_SHAPE: Readonly<ShapeProps> = Object.freeze({
  kind: 'ELLIPSE', radius: 12, sides: 6, innerRatio: 0.45, corner: 0, paths: [],
  fill: { color: '#4f7cff', gradient: null }, stroke: { width: 0, color: '#ffffff', cap: 'round', join: 'round', dash: [], dashOffset: 0 },
  trim: { start: 0, end: 1, offset: 0 }, glow: 0, glowColor: '', glowRadius: 24,
  repeat: 'NONE', cols: 3, rows: 3, count: 8, falloff: 1, repeater: { ...DEFAULT_REPEATER }, rough: 0, boilFps: 0, roughSeed: 1,
} as ShapeProps);

type Contour = { pts: number[]; closed: boolean };
const BEZ_STEPS = 16;
/** Các đường (đã chia nhỏ thành đoạn thẳng, tất định) của hình trong hộp (x, y, w, h). */
export function shapeContours(p: ShapeProps, x: number, y: number, w: number, h: number): Contour[] {
  const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
  const ring = (n: number, k: (i: number) => number) => { const out: number[] = []; for (let i = 0; i < n; i++) { const a = ((360 * i) / n) * Math.PI / 180; out.push(cx + rx * k(i) * Math.sin(a), cy - ry * k(i) * Math.cos(a)); } return out; };
  switch (p.kind) {
    case 'RECT': {
      const r = Math.max(0, Math.min(p.radius, w / 2, h / 2));
      if (r < 0.01) return [{ pts: [x, y, x + w, y, x + w, y + h, x, y + h], closed: true }];
      const out: number[] = [], seg = 8;
      const corner = (ccx: number, ccy: number, a0: number) => { for (let i = 0; i <= seg; i++) { const a = (a0 + (90 * i) / seg) * Math.PI / 180; out.push(ccx + r * Math.cos(a), ccy + r * Math.sin(a)); } };
      corner(x + w - r, y + r, -90); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, 90); corner(x + r, y + r, 180);
      return [{ pts: out, closed: true }];
    }
    case 'POLYGON': return [{ pts: roundCorners(ring(Math.round(p.sides), () => 1), p.corner ?? 0), closed: true }];
    case 'STAR': { const n = Math.round(p.sides); return [{ pts: roundCorners(ring(2 * n, (i) => (i % 2 ? p.innerRatio : 1)), p.corner ?? 0), closed: true }]; }
    case 'LINE': return [{ pts: [x, cy, x + w, cy], closed: false }];
    case 'PATH': return p.paths.map((q) => ({ pts: q.closed && (p.corner ?? 0) > 0 ? roundCorners(flattenPath(q, x, y, w, h, true), p.corner) : flattenPath(q, x, y, w, h), closed: q.closed })).filter((c) => c.pts.length >= 4);
    default: return [{ pts: ring(96, () => 1), closed: true }];
  }
}
const CORNER_STEPS = 8;
/**
 * Bo góc một đa giác kín (0.16.0): mỗi đỉnh thay bằng cung tròn bán kính `r` tiếp xúc hai cạnh kề, chia CORNER_STEPS đoạn (tất định).
 * Đoạn tiếp tuyến bị kẹp ở nửa cạnh ngắn hơn nên hai góc kề không chồng nhau (bán kính thực co lại). Đỉnh thẳng hàng hoặc trùng giữ nguyên.
 * Bo nằm trong khâu dựng đường nên Cắt nét đo độ dài trên đường đã bo.
 */
export function roundCorners(pts: number[], r: number): number[] {
  const n = pts.length >> 1;
  if (!(r > 0.01) || n < 3) return pts;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const px = pts[2 * i], py = pts[2 * i + 1], j = (i + n - 1) % n, k = (i + 1) % n;
    let ax = pts[2 * j] - px, ay = pts[2 * j + 1] - py, bx = pts[2 * k] - px, by = pts[2 * k + 1] - py;
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    if (!(la > 1e-9) || !(lb > 1e-9)) { out.push(px, py); continue; }
    ax /= la; ay /= la; bx /= lb; by /= lb;
    const th = Math.acos(Math.min(1, Math.max(-1, ax * bx + ay * by))); // góc trong tại đỉnh
    if (th < 1e-4 || th > Math.PI - 1e-4) { out.push(px, py); continue; }
    const tanH = Math.tan(th / 2), d = Math.min(r / tanH, Math.min(la, lb) / 2), rr = d * tanH;
    if (!(rr > 1e-6)) { out.push(px, py); continue; }
    const mx = ax + bx, my = ay + by, ml = Math.hypot(mx, my), dc = rr / Math.sin(th / 2);
    const cx = px + (mx / ml) * dc, cy = py + (my / ml) * dc;
    const a1 = Math.atan2(py + ay * d - cy, px + ax * d - cx), a2 = Math.atan2(py + by * d - cy, px + bx * d - cx);
    let da = a2 - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da <= -Math.PI) da += 2 * Math.PI;
    for (let s = 0; s <= CORNER_STEPS; s++) { const a = a1 + (da * s) / CORNER_STEPS; out.push(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); }
  }
  return out;
}

/** Bézier bậc ba của một đường PATH → điểm (pt). `noRepeat`: đường kín không lặp lại điểm đầu ở cuối (cho bo góc). */
export function flattenPath(q: ShapePath, x: number, y: number, w: number, h: number, noRepeat = false): number[] {
  const d = q.d, n = Math.floor(d.length / 6), out: number[] = [];
  if (n < 1) return out;
  const X = (u: number) => x + u * w, Y = (v: number) => y + v * h;
  out.push(X(d[0]), Y(d[1]));
  const seg = (i: number, j: number) => {
    const [x0, y0, ox, oy] = [d[i * 6], d[i * 6 + 1], d[i * 6 + 4], d[i * 6 + 5]], [ix, iy, x1, y1] = [d[j * 6 + 2], d[j * 6 + 3], d[j * 6], d[j * 6 + 1]];
    if (noRepeat && ox === x0 && oy === y0 && ix === x1 && iy === y1) { out.push(X(x1), Y(y1)); return; } // đoạn thẳng: một điểm, để góc giữa hai đoạn thẳng bo đủ bán kính
    for (let s = 1; s <= BEZ_STEPS; s++) { const t = s / BEZ_STEPS, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
      out.push(X(a * x0 + b * ox + c * ix + e * x1), Y(a * y0 + b * oy + c * iy + e * y1)); }
  };
  for (let i = 0; i + 1 < n; i++) seg(i, i + 1);
  if (q.closed && n > 1) { seg(n - 1, 0); if (noRepeat) out.length -= 2; }
  return out;
}

/** Cắt nét: phần [start, end] của đường theo độ dài (đường kín dời vòng theo offset). Trả các đoạn hở (đường kín bị cắt có thể thành hai đoạn). */
export function trimContour(c: Contour, start: number, end: number, offset: number): Contour[] {
  let a = Math.min(start, end), b = Math.max(start, end);
  if (a <= 0 && b >= 1) return [c];
  if (b - a <= 1e-6) return [];
  const pts = c.closed ? [...c.pts, c.pts[0], c.pts[1]] : c.pts, n = pts.length >> 1, cum = [0];
  for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(pts[2 * i] - pts[2 * i - 2], pts[2 * i + 1] - pts[2 * i - 1]));
  const L = cum[n - 1]; if (!(L > 0)) return [];
  const at = (s: number): [number, number] => { let i = 1; while (i < n - 1 && cum[i] < s) i++; const k = cum[i] > cum[i - 1] ? (s - cum[i - 1]) / (cum[i] - cum[i - 1]) : 0; return [pts[2 * i - 2] + (pts[2 * i] - pts[2 * i - 2]) * k, pts[2 * i - 1] + (pts[2 * i + 1] - pts[2 * i - 1]) * k]; };
  const piece = (s0: number, s1: number): Contour => { const out = [...at(s0)]; for (let i = 0; i < n; i++) if (cum[i] > s0 && cum[i] < s1) out.push(pts[2 * i], pts[2 * i + 1]); out.push(...at(s1)); return { pts: out, closed: false }; };
  if (!c.closed) return [piece(Math.max(0, a) * L, Math.min(1, b) * L)];
  const o = ((offset % 1) + 1) % 1; a += o; b += o;
  if (b <= 1) return [piece(a * L, b * L)];
  if (a >= 1) return [piece((a - 1) * L, (b - 1) * L)];
  return [piece(a * L, L), piece(0, (b - 1) * L)];
}

const rotPts = (pts: number[], deg: number, ox: number, oy: number) => {
  if (!deg) return pts;
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return pts.map((v, i) => (i % 2 ? oy + (pts[i - 1] - ox) * s + (v - oy) * c : ox + (v - ox) * c - (pts[i + 1] - oy) * s));
};

/**
 * Khoảng thu vào của hình so với mép widget (pt) trước khi kẹp: có phát sáng thì bằng độ toả, để quầng sáng không bị cắt ở mép widget;
 * nét nằm giữa mép hình nên thu thêm nửa độ dày nét. Khi vẽ, khoảng này bị kẹp ở 1/4 cạnh ngắn của widget. Bút/Cọ dùng để đặt khung vừa nét.
 */
export function shapeInset(p: Pick<ShapeProps, 'stroke' | 'glow' | 'glowRadius'>): number {
  const half = p.stroke.color && p.stroke.width > 0 ? p.stroke.width / 2 : 0;
  return (p.glow > 0 && p.glowRadius > 0 ? p.glowRadius * Math.min(1, p.glow) : 0) + half;
}
type Mat = readonly [number, number, number, number, number, number];
const mulMat = (A: Mat, B: Mat): Mat => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
const clampN = (v: number, [lo, hi]: readonly [number, number], d: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
/** Một bản của hình: hộp dựng đường, góc xoay quanh tâm khung (GRID/RADIAL), ma trận tích luỹ (REPEATER), tỉ lệ cộng dồn `k` và độ đục. */
interface ShapeCopy { x: number; y: number; w: number; h: number; rot: number; m?: Mat; k: number; alpha: number }
/**
 * Các bản của Repeater (0.16.0) trong khung W × H: bản i = T^i (xem ShapeRepeater). Bản quá nhỏ (tỉ lệ &lt; 1e-4) hoặc trong suốt bị bỏ.
 * Số kẹp theo REPEATER_LIMITS ở đây nữa vì giá trị animate có thể vượt khoảng của ô.
 */
export function repeaterCopies(R0: ShapeRepeater | undefined, W: number, H: number): ShapeCopy[] {
  const R = R0 ?? DEFAULT_REPEATER, L = REPEATER_LIMITS, d = DEFAULT_REPEATER;
  const n = Math.round(clampN(R.copies, L.copies, d.copies)), sz = clampN(R.size, L.size, d.size), s = clampN(R.scale, L.scale, d.scale) / 100;
  const ox = clampN(R.offsetX, L.offset, 0), oy = clampN(R.offsetY, L.offset, 0), a = (clampN(R.rotate, L.rotate, 0) * Math.PI) / 180;
  const o0 = clampN(R.opacityStart, L.opacity, 1), o1 = clampN(R.opacityEnd, L.opacity, 1);
  const bw = W * sz, bh = H * sz, cx = W / 2, cy = H / 2, cs = Math.cos(a) * s, sn = Math.sin(a) * s;
  const T: Mat = [cs, sn, -sn, cs, cx + ox - (cs * cx - sn * cy), cy + oy - (sn * cx + cs * cy)]; // dời · xoay · co giãn quanh tâm bản gốc
  const out: ShapeCopy[] = [];
  let m: Mat = [1, 0, 0, 1, 0, 0], k = 1;
  for (let i = 0; i < n; i++) {
    const alpha = n > 1 ? o0 + ((o1 - o0) * i) / (n - 1) : o0;
    if (k > 1e-4 && alpha > 0) out.push({ x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh, rot: 0, ...(i ? { m } : {}), k, alpha });
    m = mulMat(T, m); k *= s;
  }
  return out;
}

/** Thuộc tính tô, nét, phát sáng dùng chung (Hình, Đường cong). */
export type ShapePaint = Pick<ShapeProps, 'fill' | 'stroke' | 'glow' | 'glowColor' | 'glowRadius'>;
/** Dựng PolyPrim theo thuộc tính tô/nét/nét đứt/phát sáng. `k`: tỉ lệ của bản sao (nét, nét đứt, độ toả co theo); `gbox`: hộp gradient. */
export function shapePainter(p: ShapePaint, fillOn: boolean) {
  const sw = p.stroke.color && p.stroke.width > 0 ? p.stroke.width : 0;
  const glowColor = p.glow > 0 && p.glowRadius > 0 ? (p.glowColor || (sw ? p.stroke.color : p.fill.color || p.fill.gradient?.stops[0]?.color || '')) : '';
  const dash = p.stroke.dash.filter((v) => v >= 0), dashOn = dash.length > 0 && dash.some((v) => v > 0), dOff = Number.isFinite(p.stroke.dashOffset) ? p.stroke.dashOffset : 0;
  return (pts: readonly number[], closed: boolean, k: number, alpha: number, gbox: [number, number, number, number]): PolyPrim => ({
    kind: 'poly', pts, closed, fill: fillOn ? p.fill.color : '', fillAlpha: 1, stroke: sw ? p.stroke.color : '', width: sw * k, alpha,
    cap: p.stroke.cap, join: p.stroke.join,
    ...(dashOn ? { dash: k === 1 ? dash : dash.map((v) => v * k), ...(dOff ? { dashOffset: dOff * k } : {}) } : {}),
    ...(fillOn && p.fill.gradient ? { fillGradient: { ...p.fill.gradient, box: gbox } } : {}),
    ...(glowColor ? { glowColor, glowBlur: p.glowRadius * Math.min(1, p.glow) * k } : {}) });
}

/** Primitive của lớp Hình trong khung W × H. */
export function shapePrims(p: ShapeProps, W0: number, H0: number): Primitive[] {
  const pad = Math.min(shapeInset(p), Math.min(W0, H0) / 4);
  const W = Math.max(1, W0 - 2 * pad), H = Math.max(1, H0 - 2 * pad);
  let boxes: ShapeCopy[] = [];
  if (p.repeat === 'GRID') {
    const c = Math.max(1, Math.round(p.cols)), r = Math.max(1, Math.round(p.rows)), cw = W / c, ch = H / r;
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) boxes.push({ x: i * cw, y: j * ch, w: cw, h: ch, rot: 0, k: 1, alpha: 1 });
  } else if (p.repeat === 'RADIAL') {
    const n = Math.max(1, Math.round(p.count)), s = Math.min(W, H) / 4;
    for (let i = 0; i < n; i++) { const k = Math.pow(Math.max(0.05, p.falloff), i); boxes.push({ x: W / 2 - (s * k) / 2, y: H / 2 - Math.min(W, H) / 2 + (s * (1 - k)) / 2, w: s * k, h: s * k, rot: (360 * i) / n, k: 1, alpha: 1 }); }
  } else if (p.repeat === 'REPEATER') boxes = repeaterCopies(p.repeater, W, H);
  else boxes.push({ x: 0, y: 0, w: W, h: H, rot: 0, k: 1, alpha: 1 });
  const paint = shapePainter(p, !!(p.fill.color || p.fill.gradient) && p.kind !== 'LINE');
  const out: Primitive[] = [];
  for (const b of boxes) {
    const m = b.m, k = b.k, apply = (q: readonly number[]) => (m ? q.map((v, i) => (i % 2 ? m[1] * q[i - 1] + m[3] * v + m[5] : m[0] * v + m[2] * q[i + 1] + m[4])) : q);
    let gbox: [number, number, number, number] = [b.x + pad, b.y + pad, b.w, b.h];
    if (m) { const [gx, gy] = apply([b.x + b.w / 2, b.y + b.h / 2]); gbox = [gx - (b.w * k) / 2 + pad, gy - (b.h * k) / 2 + pad, b.w * k, b.h * k]; }
    for (const c0 of shapeContours(p, b.x, b.y, b.w, b.h)) {
      for (const c of trimContour(c0, p.trim.start, p.trim.end, p.trim.offset)) {
        const pts = apply(rotPts(c.pts, b.rot, W / 2, H / 2)).map((v) => v + pad);
        out.push(paint(pts, c.closed, k, b.alpha, gbox));
      }
    }
  }
  return out;
}

export const shapeRenderer: WidgetRenderer<ShapeProps> = {
  type: 'SHAPE',
  layout(_ctx: LayoutCtx, spec: WidgetSpec<ShapeProps>, t: number) { return applyRough(shapePrims(spec.properties, spec.layout.width, spec.layout.height), roughAt(spec.properties, t, spec.id)); },
};
