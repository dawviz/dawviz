// Đường cong (CURVE, T-143, VIZ-REFERENCE §7.1): đường cong tham số vẽ bằng PolyPrim, luôn co vừa khung widget. Nét, tô, phát sáng, cắt nét và
// nét đứt dùng chung thuộc tính và hàm của lớp Hình (shape.ts). Nguồn CHORD lấy tỉ lệ tần số từ hợp âm đang vang (cùng ChordTimeline với widget
// Hợp âm). Thuần theo (thuộc tính, dữ liệu dẫn xuất, t): không giữ trạng thái giữa các khung.
import { barPosAt, chordSegsOf, hudOf, type ChordSeg } from './hud.ts';
import { levelsAt } from './loudness.ts';
import { DEFAULT_SHAPE, shapeInset, shapePainter, trimContour, type ShapeProps } from './shape.ts';
import type { LayoutCtx, Primitive, WidgetRenderer } from './prims.ts';
import type { WidgetSpec } from './scene.ts';

export const CURVE_EQUATIONS = ['ROSE', 'LISSAJOUS', 'HARMONOGRAPH', 'HYPOTROCHOID', 'EPITROCHOID', 'SPIRAL', 'BUTTERFLY', 'TORUS_KNOT'] as const;
export type CurveEquation = typeof CURVE_EQUATIONS[number];
export const CURVE_SOURCES = ['FIXED', 'CHORD'] as const;
export const CURVE_BREATHE_SOURCES = ['LOUDNESS', 'BEAT'] as const;
export type CurveParam = 'c1' | 'c2' | 'c3' | 'c4';
/** Tham số mà mỗi phương trình dùng (ô khác ẩn ở mục Thiết lập). Ý nghĩa: xem `curveContours`. */
export const CURVE_PARAMS: Readonly<Record<CurveEquation, readonly CurveParam[]>> = Object.freeze({
  ROSE: ['c1'], LISSAJOUS: ['c1', 'c2', 'c3'], HARMONOGRAPH: ['c1', 'c2', 'c3', 'c4'], HYPOTROCHOID: ['c1', 'c2', 'c3'],
  EPITROCHOID: ['c1', 'c2', 'c3'], SPIRAL: ['c1', 'c2', 'c3'], BUTTERFLY: ['c3'], TORUS_KNOT: ['c1', 'c2', 'c3', 'c4'],
});
export const CURVE_CHORD_EQUATIONS: readonly CurveEquation[] = ['ROSE', 'LISSAJOUS', 'HARMONOGRAPH'];
export const CURVE_SAMPLES = [64, 4000] as const;

export interface CurveProps extends Pick<ShapeProps, 'fill' | 'stroke' | 'trim' | 'glow' | 'glowColor' | 'glowRadius'> {
  equation: CurveEquation;
  /** c1, c2: số cánh / tần số / bán kính (0,1..24). c3, c4: pha, khoảng cách bút, độ tắt, độ nghiêng (0..1). */
  c1: number; c2: number; c3: number; c4: number;
  /** Số điểm lấy mẫu của mỗi đường. */
  samples: number;
  source: (typeof CURVE_SOURCES)[number];
  /** Thời gian chuyển hình khi hợp âm đổi (ms). */
  morphMs: number;
  /** Nét đứt chạy dọc đường (pt/giây). */
  dashSpeed: number;
  /** Xoay quanh tâm (độ/giây). */
  rotateSpeed: number;
  /** 0..1: co lại khi nhỏ tiếng (LOUDNESS) hoặc giữa hai phách (BEAT). */
  breathe: number;
  breatheSource: (typeof CURVE_BREATHE_SOURCES)[number];
}
export const DEFAULT_CURVE: Readonly<CurveProps> = Object.freeze({
  equation: 'HARMONOGRAPH', c1: 5, c2: 3, c3: 0.5, c4: 0.3, samples: 3200, source: 'FIXED', morphMs: 300,
  fill: { color: '', gradient: null }, stroke: { ...DEFAULT_SHAPE.stroke, width: 2, color: '#7fd4ff', dash: [0, 0] },
  trim: { ...DEFAULT_SHAPE.trim }, glow: 0.5, glowColor: '', glowRadius: 18,
  dashSpeed: 0, rotateSpeed: 0, breathe: 0.3, breatheSource: 'BEAT',
} as CurveProps);

/** Widget đang lấy hình từ hợp âm không (nguồn CHORD và phương trình hỗ trợ). */
export const curveUsesChord = (p: { source?: unknown; equation?: unknown }): boolean =>
  p.source === 'CHORD' && CURVE_CHORD_EQUATIONS.includes((p.equation ?? DEFAULT_CURVE.equation) as CurveEquation);

const TAU = Math.PI * 2, MAX_TURNS = 24, HARMONOGRAPH_TURNS = 12;
const clamp = (v: number, lo: number, hi: number, d: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Số vòng 2π để đường tần số a, b khép kín (bước 0,01); quá MAX_TURNS thì cắt và để hở. */
function period(a: number, b: number): { turns: number; closed: boolean } {
  const T = 100 / gcd(gcd(Math.round(a * 100), Math.round(b * 100)), 100);
  return T <= MAX_TURNS ? { turns: T, closed: true } : { turns: MAX_TURNS, closed: false };
}

export interface CurveContour { pts: number[]; closed: boolean }
type Params = Pick<CurveProps, 'equation' | 'c1' | 'c2' | 'c3' | 'c4' | 'samples'>;
/**
 * Các đường của phương trình ở toạ độ riêng của nó (chưa co khung; trục y hướng xuống). Mỗi đường đúng `samples` điểm theo tham số đều
 * (điểm cuối trùng điểm đầu khi khép kín), nên hai bộ tham số nội suy được từng điểm.
 */
export function curveContours(p: Params): CurveContour[] {
  const n = Math.round(clamp(p.samples, CURVE_SAMPLES[0], CURVE_SAMPLES[1], DEFAULT_CURVE.samples));
  const a = clamp(p.c1, 0.1, 24, DEFAULT_CURVE.c1), b = clamp(p.c2, 0.1, 24, DEFAULT_CURVE.c2);
  const c = clamp(p.c3, 0, 1, DEFAULT_CURVE.c3), d = clamp(p.c4, 0, 1, DEFAULT_CURVE.c4);
  const trace = (turns: number, closed: boolean, f: (th: number, u: number) => [number, number]): CurveContour => {
    const pts = new Array<number>(2 * n);
    for (let i = 0; i < n; i++) { const u = i / (n - 1), q = f(u * turns * TAU, u); pts[2 * i] = q[0]; pts[2 * i + 1] = q[1]; }
    return { pts, closed };
  };
  const polar = (r: number, th: number): [number, number] => [r * Math.sin(th), -r * Math.cos(th)];
  switch (p.equation) {
    // Hoa hồng: c1 = số cánh.
    case 'ROSE': return [trace(1, Number.isInteger(a), (th) => polar(Math.abs(Math.cos((a * th) / 2)), th))];
    // Lissajous: c1, c2 = tần số ngang, dọc; c3 = lệch pha (0..π).
    case 'LISSAJOUS': { const T = period(a, b); return [trace(T.turns, T.closed, (th) => [Math.sin(a * th + c * Math.PI), -Math.sin(b * th)])]; }
    // Harmonograph: như Lissajous, tần số dọc lệch nhẹ để đường trôi, biên độ tắt dần theo c4.
    case 'HARMONOGRAPH': return [trace(HARMONOGRAPH_TURNS, false, (th) => { const e = Math.exp(-d * 0.05 * th); return [e * Math.sin(a * th + c * Math.PI), -e * Math.sin((b + 0.005) * th)]; })];
    // Hypotrochoid / Epitrochoid: c1 = bán kính vòng cố định, c2 = bán kính vòng lăn, c3 = khoảng cách bút.
    case 'HYPOTROCHOID': case 'EPITROCHOID': {
      const hypo = p.equation === 'HYPOTROCHOID', R = hypo ? a - b : a + b, pen = c * 3 * b;
      const turns = Math.round(b * 100) / gcd(Math.round(a * 100), Math.round(b * 100)); // khép kín sau b / ƯCLN(a, b) vòng
      return [trace(Math.min(turns, MAX_TURNS), turns <= MAX_TURNS, (th) => [R * Math.cos(th) + (hypo ? pen : -pen) * Math.cos((R / b) * th), R * Math.sin(th) - pen * Math.sin((R / b) * th)])];
    }
    // Xoắn ốc: c1 = số vòng, c2 = số nhánh, c3 = độ dồn (0,5 = đều kiểu Archimedes).
    case 'SPIRAL': {
      const arms = Math.max(1, Math.round(b)), k = 0.25 + 1.5 * c;
      return Array.from({ length: arms }, (_, j) => trace(a, false, (th, u) => polar(Math.pow(u, k), th + (j * TAU) / arms)));
    }
    // Con bướm (Temple Fay): c3 = độ nở của cánh (0,5 = đường gốc).
    case 'BUTTERFLY': return [trace(12, true, (th) => polar0(Math.exp(Math.sin(th)) - (1 + 2 * c) * Math.cos(4 * th) + Math.sin((2 * th - Math.PI) / 24) ** 5, th))];
    // Nút xuyến (c1, c2) chiếu 2D: c3 = độ dày ống, c4 = độ nghiêng.
    case 'TORUS_KNOT': {
      const T = period(a, b), tilt = (d * Math.PI) / 2, ct = Math.cos(tilt), st = Math.sin(tilt);
      return [trace(T.turns, T.closed, (th) => { const m = 1 + c * Math.cos(b * th); return [m * Math.cos(a * th), m * Math.sin(a * th) * ct - c * Math.sin(b * th) * st]; })];
    }
  }
}
/** Toạ độ cực với góc 0 ở bên phải, trục y lên (con bướm đứng thẳng). */
const polar0 = (r: number, th: number): [number, number] => [r * Math.cos(th), -r * Math.sin(th)];

/** Co các đường vừa hộp W × H, giữ tỉ lệ. `round` (đang xoay): co theo bán kính để cỡ không đổi và không tràn khi xoay. */
export function fitContours(cs: CurveContour[], W: number, H: number, round = false): CurveContour[] {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const c of cs) for (let i = 0; i < c.pts.length; i += 2) { x0 = Math.min(x0, c.pts[i]); x1 = Math.max(x1, c.pts[i]); y0 = Math.min(y0, c.pts[i + 1]); y1 = Math.max(y1, c.pts[i + 1]); }
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  let s: number;
  if (round) {
    let r = 0; for (const c of cs) for (let i = 0; i < c.pts.length; i += 2) r = Math.max(r, Math.hypot(c.pts[i] - mx, c.pts[i + 1] - my));
    s = Math.min(W, H) / 2 / r;
  } else s = Math.min(x1 - x0 > 1e-9 ? W / (x1 - x0) : Infinity, y1 - y0 > 1e-9 ? H / (y1 - y0) : Infinity);
  if (!Number.isFinite(s)) s = 0;
  return cs.map((c) => ({ closed: c.closed, pts: c.pts.map((v, i) => (i % 2 ? H / 2 + (v - my) * s : W / 2 + (v - mx) * s)) }));
}

/** Tỉ lệ tần số just intonation của quãng 0…11 nửa cung so với nốt trầm. */
export const JUST_RATIOS: readonly (readonly [number, number])[] = [[1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3], [7, 5], [3, 2], [8, 5], [5, 3], [9, 5], [15, 8]];
const MAX_TERM = 24;
/** Phân số tối giản num/den; số hạng lớn hơn MAX_TERM thì lấy phân số gần nhất có mẫu ≤ 16 (đường còn đủ mịn). */
function simpleRatio(num: number, den: number): [number, number] {
  const g = gcd(num, den), a = num / g, b = den / g;
  if (a <= MAX_TERM && b <= MAX_TERM) return [a, b];
  let best: [number, number] = [1, 1], err = Infinity;
  for (let q = 1; q <= 16; q++) { const p = Math.round((a / b) * q), e = Math.abs(p / q - a / b); if (p >= 1 && p <= MAX_TERM && e < err - 1e-12) { best = [p, q]; err = e; } }
  return best;
}
/**
 * Hình của một tập nốt (cao độ MIDI tăng dần): các lớp cao độ tính từ nốt trầm, trùng lớp chỉ tính một. `petals` = số lớp cao độ;
 * `a:b` = tỉ lệ tần số quãng thứ hai : quãng thứ nhất trên nốt trầm (một quãng thì quãng đó : 1; chỉ một lớp thì 1:1).
 */
export function chordFigure(pitches: readonly number[]): { a: number; b: number; petals: number } {
  const bass = Math.min(...pitches), iv = [...new Set(pitches.map((p) => (p - bass) % 12))].sort((x, y) => x - y);
  const r1 = JUST_RATIOS[iv[1] ?? 0], r2 = iv.length > 2 ? JUST_RATIOS[iv[2]] : null;
  const [a, b] = r2 ? simpleRatio(r2[0] * r1[1], r2[1] * r1[0]) : r1;
  return { a, b, petals: iv.length };
}

interface CurveChange { t: number; c1: number; c2: number }
const changeMemo = new WeakMap<readonly ChordSeg[], Map<boolean, CurveChange[]>>();
/** Các thời điểm hình đổi (đoạn im lặng và đoạn cho cùng hình không tính, nên hình gần nhất được giữ). */
function changesOf(segs: readonly ChordSeg[], rose: boolean): CurveChange[] {
  let m = changeMemo.get(segs); if (!m) changeMemo.set(segs, m = new Map());
  let out = m.get(rose); if (out) return out;
  m.set(rose, out = []);
  for (const s of segs) {
    if (!s.pitches.length) continue;
    const f = chordFigure(s.pitches), c1 = rose ? f.petals : f.a, c2 = rose ? 0 : f.b, last = out[out.length - 1];
    if (!last || last.c1 !== c1 || last.c2 !== c2) out.push({ t: s.start, c1, c2 });
  }
  return out;
}
/** Chuỗi đổi hình chồng nhau tối đa phải tính lại (đổi nhanh hơn `morphMs` liên tiếp). */
const MAX_CHAIN = 16;

/**
 * Đường theo hợp âm tại t, đã co khung: chuyển hình bằng cách nội suy VỊ TRÍ ĐIỂM (không nội suy tần số). Đổi tiếp khi đang chuyển thì
 * chuyển tiếp từ hình dở dang, nên không giật. Trước nốt đầu tiên là hình theo c1…c4.
 */
function chordContours(p: CurveProps, changes: CurveChange[], t: number, fit: (cs: CurveContour[]) => CurveContour[]): CurveContour[] {
  let i = changes.length - 1; while (i >= 0 && changes[i].t > t) i--;
  const at = (k: number) => fit(curveContours(k < 0 ? p : p.equation === 'ROSE' ? { ...p, c1: changes[k].c1 } : { ...p, c1: changes[k].c1, c2: changes[k].c2 }));
  const morph = Math.max(0, p.morphMs) / 1000;
  if (i < 0 || !(morph > 0)) return at(i);
  let first = i; // lần đổi cũ nhất còn ảnh hưởng
  while (first > 0 && i - first < MAX_CHAIN && changes[first].t - changes[first - 1].t < morph) first--;
  let cur = at(first - 1);
  for (let k = first; k <= i; k++) {
    const x = Math.min(1, Math.max(0, ((k < i ? changes[k + 1].t : t) - changes[k].t) / morph)), u = x * x * (3 - 2 * x), next = at(k);
    cur = u >= 1 ? next : next.map((c, j) => ({ closed: c.closed && cur[j].closed, pts: c.pts.map((v, m) => cur[j].pts[m] + (v - cur[j].pts[m]) * u) }));
  }
  return cur;
}

/** Mức cho `breathe` (0..1) tại t, hoặc null khi không có gì để theo. LOUDNESS: RMS 100 ms trong khoảng −36…−6 dBFS. */
function breatheLevel(p: CurveProps, ctx: LayoutCtx, t: number): number | null {
  if (p.breatheSource === 'BEAT') return (1 - barPosAt(hudOf(ctx.derived, ctx.ast).bars, t).beatPhase) ** 2;
  const l = levelsAt(ctx.derived.audio, t, 0.1);
  return l ? Math.min(1, Math.max(0, (l.short + 36) / 30)) : null;
}
/** Phần thu nhỏ lớn nhất của `breathe` = 1. */
const BREATHE_DEPTH = 0.4;

export const curveRenderer: WidgetRenderer<CurveProps> = {
  type: 'CURVE',
  layout(ctx: LayoutCtx, spec: WidgetSpec<CurveProps>, t: number): Primitive[] {
    const p = { ...DEFAULT_CURVE, ...spec.properties }, W0 = spec.layout.width, H0 = spec.layout.height;
    const pad = Math.min(shapeInset(p), Math.min(W0, H0) / 4), W = Math.max(1, W0 - 2 * pad), H = Math.max(1, H0 - 2 * pad);
    const fit = (cs: CurveContour[]) => fitContours(cs, W, H, p.rotateSpeed !== 0);
    const contours = curveUsesChord(p) ? chordContours(p, changesOf(chordSegsOf(hudOf(ctx.derived, ctx.ast), ctx.tracks), p.equation === 'ROSE'), t, fit) : fit(curveContours(p));
    const level = p.breathe > 0 ? breatheLevel(p, ctx, t) : null;
    const k = level === null ? 1 : 1 - BREATHE_DEPTH * Math.min(1, p.breathe) * (1 - level);
    const ang = ((p.rotateSpeed * t) % 360) * (Math.PI / 180), cs = Math.cos(ang) * k, sn = Math.sin(ang) * k, cx = W / 2, cy = H / 2;
    // Nét đứt chạy: chỉ khi có nét; mẫu toàn 0 = nét liền (shape.ts).
    const sw = p.stroke.color && p.stroke.width > 0;
    const stroke = { ...p.stroke, dash: sw ? p.stroke.dash : [], dashOffset: p.stroke.dashOffset - p.dashSpeed * t };
    const paint = shapePainter({ ...p, stroke }, !!(p.fill.color || p.fill.gradient)), box: [number, number, number, number] = [pad, pad, W, H];
    const out: Primitive[] = [];
    for (const c0 of contours) {
      const q = c0.pts.map((v, i) => pad + (i % 2 ? cy + (c0.pts[i - 1] - cx) * sn + (v - cy) * cs : cx + (v - cx) * cs - (c0.pts[i + 1] - cy) * sn));
      if (c0.closed) q.length -= 2;
      for (const c of trimContour({ pts: q, closed: c0.closed }, p.trim.start, p.trim.end, p.trim.offset)) out.push(paint(c.pts, c.closed, 1, 1, box));
    }
    return out;
  },
};
