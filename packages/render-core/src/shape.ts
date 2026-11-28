// Widget Hình (SHAPE, VISUAL-LAYERS §2): chữ nhật bo góc, elip, đa giác đều, sao, vòng, cung, đường; lặp thành lưới hoặc toả tròn.
// Thuần theo props và kích thước; theo nhạc bằng keyframe/binding như mọi widget (mọi thuộc tính số và màu animate được).
import { arcPts, type LayoutCtx, type PolyPrim, type Primitive, type WidgetRenderer } from './prims.ts';
import type { WidgetSpec } from './scene.ts';

export const SHAPE_KINDS = ['RECT', 'ELLIPSE', 'POLYGON', 'STAR', 'RING', 'ARC', 'LINE'] as const;
export type ShapeKind = typeof SHAPE_KINDS[number];
export const SHAPE_REPEATS = ['NONE', 'GRID', 'RADIAL'] as const;
export interface ShapeProps {
  shape: ShapeKind;
  /** Số cạnh của đa giác / số cánh của sao (3–24). */
  sides: number;
  /** Sao: bán kính trong / ngoài; Vòng, Cung: độ dày / bán kính (0,05–0,95). */
  inner: number;
  /** Chữ nhật: bo góc (pt). */
  radius: number;
  /** Cung: góc bắt đầu và độ rộng (độ, 0 = đỉnh, chiều kim đồng hồ). */
  arcStart: number; arcSweep: number;
  /** Màu tô ('' = không tô) và viền ('' hoặc độ dày 0 = không viền); nét đứt: độ dài vạch (0 = liền). */
  fillColor: string; strokeColor: string; strokeWidth: number; dash: number;
  /** Phát sáng quanh hình: 0..1 và bán kính (pt). Màu theo viền, không có thì theo màu tô. */
  glow: number; glowRadius: number;
  /** Lặp: NONE; GRID = cols × rows ô; RADIAL = `count` bản quay quanh tâm widget. */
  repeat: (typeof SHAPE_REPEATS)[number]; cols: number; rows: number; count: number;
  /** Mỗi bản lặp nhỏ dần (RADIAL) theo tỉ lệ này: 1 = bằng nhau. */
  falloff: number;
}
export const DEFAULT_SHAPE: Readonly<ShapeProps> = Object.freeze({
  shape: 'ELLIPSE', sides: 6, inner: 0.45, radius: 12, arcStart: 0, arcSweep: 270,
  fillColor: '#4f7cff', strokeColor: '', strokeWidth: 4, dash: 0, glow: 0, glowRadius: 24,
  repeat: 'NONE', cols: 3, rows: 3, count: 8, falloff: 1,
});

/** Điểm của hình trong hộp (x, y, w, h), đơn vị pt. `closed` = đa giác kín. */
export function shapePts(p: ShapeProps, x: number, y: number, w: number, h: number): { pts: number[]; closed: boolean; holes?: number[] } {
  const cx = x + w / 2, cy = y + h / 2, rx = w / 2, ry = h / 2;
  const ring = (n: number, rIn: (i: number) => number, a0 = 0) => { const out: number[] = []; for (let i = 0; i < n; i++) { const a = (a0 + (360 * i) / n) * Math.PI / 180, k = rIn(i); out.push(cx + rx * k * Math.sin(a), cy - ry * k * Math.cos(a)); } return out; };
  const ell = (k: number, a0 = 0, a1 = 360) => { const pts = arcPts(cx, cy, 1, a0, a1, 96), out: number[] = []; for (let i = 0; i < pts.length; i += 2) out.push(cx + (pts[i] - cx) * rx * k, cy + (pts[i + 1] - cy) * ry * k); return out; };
  switch (p.shape) {
    case 'RECT': {
      const r = Math.max(0, Math.min(p.radius, w / 2, h / 2));
      if (r < 0.01) return { pts: [x, y, x + w, y, x + w, y + h, x, y + h], closed: true };
      const out: number[] = [], seg = 8;
      const corner = (ccx: number, ccy: number, a0: number) => { for (let i = 0; i <= seg; i++) { const a = (a0 + (90 * i) / seg) * Math.PI / 180; out.push(ccx + r * Math.cos(a), ccy + r * Math.sin(a)); } };
      corner(x + w - r, y + r, -90); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, 90); corner(x + r, y + r, 180);
      return { pts: out, closed: true };
    }
    case 'POLYGON': return { pts: ring(Math.round(p.sides), () => 1), closed: true };
    case 'STAR': { const n = Math.round(p.sides); return { pts: ring(2 * n, (i) => (i % 2 ? p.inner : 1)), closed: true }; }
    case 'RING': { const outer = ell(1), inner = ell(1 - p.inner).reverse(); return { pts: outer, closed: true, holes: inner }; }
    case 'ARC': return { pts: ell(1 - p.inner / 2, p.arcStart, p.arcStart + p.arcSweep), closed: false };
    case 'LINE': return { pts: [x, cy, x + w, cy], closed: false };
    default: return { pts: ell(1), closed: true };
  }
}

/** Primitive của widget Hình trong khung W × H. */
export function shapePrims(p: ShapeProps, W0: number, H0: number): Primitive[] {
  // Có phát sáng thì thu hình vào trong một khoảng bằng độ toả, để quầng sáng không bị cắt ở mép widget.
  const pad = p.glow > 0 && p.glowRadius > 0 ? Math.min(p.glowRadius * Math.min(1, p.glow), Math.min(W0, H0) / 4) : 0;
  const W = Math.max(1, W0 - 2 * pad), H = Math.max(1, H0 - 2 * pad);
  const boxes: { x: number; y: number; w: number; h: number; rot: number }[] = [];
  if (p.repeat === 'GRID') {
    const c = Math.max(1, Math.round(p.cols)), r = Math.max(1, Math.round(p.rows)), cw = W / c, ch = H / r;
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) boxes.push({ x: i * cw, y: j * ch, w: cw, h: ch, rot: 0 });
  } else if (p.repeat === 'RADIAL') {
    const n = Math.max(1, Math.round(p.count)), s = Math.min(W, H) / 4;
    for (let i = 0; i < n; i++) { const k = Math.pow(Math.max(0.05, p.falloff), i); boxes.push({ x: W / 2 - (s * k) / 2, y: H / 2 - Math.min(W, H) / 2 + (s * (1 - k)) / 2, w: s * k, h: s * k, rot: (360 * i) / n }); }
  } else boxes.push({ x: 0, y: 0, w: W, h: H, rot: 0 });
  const stroke = p.strokeColor && p.strokeWidth > 0 ? p.strokeColor : '';
  const line = p.shape === 'LINE' || p.shape === 'ARC';
  const glowColor = p.glow > 0 && p.glowRadius > 0 ? (stroke || p.fillColor) : '';
  const out: Primitive[] = [];
  for (const b of boxes) {
    const g = shapePts(p, b.x, b.y, b.w, b.h);
    let pts = g.pts;
    if (b.rot) { const a = b.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), ox = W / 2, oy = H / 2; pts = pts.map((v, i) => (i % 2 ? oy + (pts[i - 1] - ox) * s + (v - oy) * c : ox + (v - ox) * c - (pts[i + 1] - oy) * s)); }
    if (pad) pts = pts.map((v) => v + pad);
    const base: PolyPrim = { kind: 'poly', pts, closed: g.closed, fill: line ? '' : p.fillColor, fillAlpha: 1, stroke: line ? (stroke || p.fillColor) : stroke, width: line ? Math.max(1, p.strokeWidth) : stroke ? p.strokeWidth : 0, alpha: 1,
      ...(p.dash > 0 ? { dash: [p.dash, p.dash * 0.8] } : {}), ...(line ? { cap: 'round' as const } : {}),
      ...(glowColor ? { glowColor, glowBlur: p.glowRadius * Math.min(1, p.glow) } : {}) };
    if (g.holes) {
      let holes = g.holes;
      if (b.rot) { const a = b.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), ox = W / 2, oy = H / 2; holes = holes.map((v, i) => (i % 2 ? oy + (holes[i - 1] - ox) * s + (v - oy) * c : ox + (v - ox) * c - (holes[i + 1] - oy) * s)); }
      if (pad) holes = holes.map((v) => v + pad);
      out.push({ ...base, holes });
    } else out.push(base);
  }
  return out;
}

export const shapeRenderer: WidgetRenderer<ShapeProps> = {
  type: 'SHAPE',
  layout(_ctx: LayoutCtx, spec: WidgetSpec<ShapeProps>) { return shapePrims({ ...DEFAULT_SHAPE, ...spec.properties }, spec.layout.width, spec.layout.height); },
};
