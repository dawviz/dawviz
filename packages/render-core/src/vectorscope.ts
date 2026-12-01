// Widget Vectorscope / goniometer (T-105, 0.15.0): mỗi mẫu (L, R) của bảng `scopeL`/`scopeR` (audioFeatures.ts) thành một điểm
// x = (R − L)/√2, y = (L + R)/√2 trong khung vuông ở giữa widget, nên tín hiệu mono là đường THẲNG ĐỨNG, chỉ trái là đường chéo "\", chỉ phải là "/".
// Chỉ vẽ `trailMs` mẫu cuối tới t, chia vài đoạn có độ đục tăng dần về mẫu mới (vệt mờ dần). Thuần, tất định theo (bảng đặc trưng, t): không trạng thái.
// Số đo phụ cho chữ ({correlation}, {width}) cũng tính từ cùng bảng ở `stereoAt`.
import type { Derived, LayoutCtx, Primitive, WidgetRenderer } from './prims.ts';
import { poly } from './prims.ts';
import type { WidgetSpec } from './scene.ts';
import type { AudioFeatures } from './audioFeatures.ts';

export type VectorscopeStyle = 'LINE' | 'DOTS';
export const VECTORSCOPE_STYLES: readonly VectorscopeStyle[] = ['LINE', 'DOTS'];
export interface VectorscopeProps {
  /** LINE nối các mẫu bằng đường; DOTS chỉ chấm từng mẫu. */
  style: VectorscopeStyle;
  /** Độ dài vệt: cửa sổ mẫu cuối cùng được vẽ (ms). */
  trailMs: number;
  /** Hệ số khuếch đại hình (1 = mono đầy thang chạm mép khung). */
  gain: number;
  color: string;
  opacity: number;
  /** Bề dày nét (LINE) hoặc đường kính chấm / 1,6 (DOTS), pt. */
  lineWidth: number;
  /** 0 = không phát sáng. */
  glow: number;
  /** Khung vuông mảnh quanh vùng vẽ. */
  frame: boolean;
  /** Hai trục mờ (giữa khung, thẳng đứng và nằm ngang). */
  crosshair: boolean;
}
export const DEFAULT_VECTORSCOPE: Readonly<VectorscopeProps> = Object.freeze({
  style: 'LINE', trailMs: 60, gain: 2, color: '#9fe8ff', opacity: 1, lineWidth: 1.5, glow: 0, frame: false, crosshair: false,
});

/** Số đoạn của vệt (độ đục tăng dần từ cũ tới mới) và số điểm tối đa mỗi lần vẽ (bài nào cũng chỉ vài trăm primitive). */
const TRAIL_SEGS = 5, MAX_POINTS = 600;

/** Chỉ số mẫu cuối (gồm) của cửa sổ tại `t` và số mẫu trong cửa sổ `sec` giây; `ok` = cửa sổ chạm bảng. Bảng cũ chỉ có `scope` (mid) thì L = R = mid. */
function windowOf(ft: AudioFeatures, offsetSec: number, t: number, sec: number) {
  const L = ft.scopeL ?? ft.scope, R = ft.scopeR ?? ft.scope, rate = ft.scopeRate;
  if (!L || !R || !rate) return null;
  const end = Math.floor((t - offsetSec) * rate), n = Math.max(2, Math.round(sec * rate));
  return { L, R, end, n, ok: end >= 0 && end - n < L.length };
}

/** Các điểm (x, y) theo pt trong khung vuông cạnh `side`, tâm (0, 0), từ CŨ tới MỚI. Rỗng khi chưa có âm thanh ở cửa sổ. */
export function vectorscopePoints(p: Pick<VectorscopeProps, 'trailMs' | 'gain'>, audio: Derived['audio'], t: number, side: number): Float64Array {
  const w = audio ? windowOf(audio.features, audio.offsetSec, t, p.trailMs / 1000) : null;
  if (!w || !w.ok) return new Float64Array(0);
  const m = Math.min(MAX_POINTS, w.n), out = new Float64Array(m * 2), half = side / 2, k = (half * p.gain) / 254; // (L ± R)/√2 rồi nhân half·gain/√2: mono đầy thang (L = R = 127) cho y = half · gain, chạm mép khung ở gain 1
  const at = (a: Int8Array, i: number) => (i >= 0 && i < a.length ? a[i] : 0);
  for (let i = 0; i < m; i++) {
    const j = w.end - w.n + 1 + (m > 1 ? Math.round((i * (w.n - 1)) / (m - 1)) : 0), l = at(w.L, j), r = at(w.R, j);
    out[2 * i] = Math.max(-half, Math.min(half, (r - l) * k)); out[2 * i + 1] = Math.max(-half, Math.min(half, -(l + r) * k)); // y màn hình hướng xuống
  }
  return out;
}

/** Số đo stereo trong cửa sổ `sec` (mặc định 400 ms) kết thúc tại t: tương quan L/R (−1…1; 1 = mono, −1 = ngược pha; im lặng = 0) và độ rộng
 *  S/(M + S) theo RMS với M = (L + R)/2, S = (L − R)/2 (0 = mono, 0,5 = chỉ một kênh, 1 = ngược pha). Không có âm thanh → null. */
export function stereoAt(audio: Derived['audio'], t: number, sec = 0.4): { correlation: number; width: number } | null {
  const w = audio ? windowOf(audio.features, audio.offsetSec, t, sec) : null;
  if (!w || w.end < 0) return null;
  let ll = 0, rr = 0, lr = 0, mm = 0, ss = 0;
  for (let j = Math.max(0, w.end - w.n + 1), e = Math.min(w.L.length - 1, w.end); j <= e; j++) {
    const l = w.L[j] / 127, r = w.R[j] / 127, m = (l + r) / 2, s = (l - r) / 2;
    ll += l * l; rr += r * r; lr += l * r; mm += m * m; ss += s * s;
  }
  const den = Math.sqrt(ll * rr), rm = Math.sqrt(mm), rs = Math.sqrt(ss);
  return { correlation: den > 1e-12 ? Math.max(-1, Math.min(1, lr / den)) : 0, width: rm + rs > 1e-12 ? rs / (rm + rs) : 0 };
}

export function vectorscopePrims(p: VectorscopeProps, W: number, H: number, audio: Derived['audio'], t: number): Primitive[] {
  const side = Math.max(1, Math.min(W, H)), cx = W / 2, cy = H / 2, half = side / 2, out: Primitive[] = [];
  const guide = (pts: number[], alpha: number, closed = false) => out.push(poly(pts, { closed, stroke: p.color, width: 1, alpha: alpha * p.opacity }));
  if (p.frame) guide([cx - half, cy - half, cx + half, cy - half, cx + half, cy + half, cx - half, cy + half], 0.4, true);
  if (p.crosshair) { guide([cx, cy - half, cx, cy + half], 0.18); guide([cx - half, cy, cx + half, cy], 0.18); }
  const pts = vectorscopePoints(p, audio, t, side), n = pts.length / 2;
  if (!n) return out;
  const glow = p.glow > 0 ? { glowColor: p.color, glowBlur: p.glow * 24 } : {};
  for (let s = 0; s < TRAIL_SEGS; s++) {
    const a = Math.floor((s * n) / TRAIL_SEGS), b = Math.floor(((s + 1) * n) / TRAIL_SEGS), alpha = ((s + 1) / TRAIL_SEGS) ** 2 * p.opacity, lit = s >= TRAIL_SEGS - 2;
    if (p.style === 'DOTS') {
      const d = Math.max(1, p.lineWidth * 1.6);
      for (let i = a; i < b; i++) out.push({ kind: 'rect', x: cx + pts[2 * i] - d / 2, y: cy + pts[2 * i + 1] - d / 2, w: d, h: d, fill: p.color, alpha, radius: d / 2, glowColor: p.color, glowBlur: lit && p.glow > 0 ? p.glow * 24 : 0, stroke: '', strokeWidth: 0 });
    } else if (b - a >= 1) {
      const line: number[] = []; // đoạn nối liền với đoạn trước bằng điểm cuối của nó
      for (let i = Math.max(0, a - 1); i < b; i++) line.push(cx + pts[2 * i], cy + pts[2 * i + 1]);
      if (line.length === 2) line.push(line[0], line[1]);
      out.push(poly(line, { stroke: p.color, width: p.lineWidth, alpha, cap: 'round', join: 'round', ...(lit ? glow : {}) }));
    }
  }
  return out;
}

export const vectorscopeRenderer: WidgetRenderer<VectorscopeProps> = {
  type: 'VECTORSCOPE',
  layout({ derived }: LayoutCtx, spec: WidgetSpec<VectorscopeProps>, t: number) {
    return vectorscopePrims({ ...DEFAULT_VECTORSCOPE, ...spec.properties }, spec.layout.width, spec.layout.height, derived.audio, t);
  },
};
