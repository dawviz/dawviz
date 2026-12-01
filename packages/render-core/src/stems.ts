// Các hàng sóng (STEMS, T-108, nửa "nhiều nguồn"): mỗi track là một hàng, đường sóng dựng từ NỐT của track (không cần âm thanh).
// Ta chỉ có một tệp âm thanh nên "stem" là từng track MIDI/DAW; hình theo ô 01 STEMS của video 3. Mỗi hàng là đường bao biên độ theo thời gian
// trong cửa sổ `windowSec` giây quanh vạch phát: biên độ cột = tổng (cường độ/127) của các nốt vang trong cột, bão hoà mềm 1 − e^(−x), nhân nhiễu
// thấp tần tất định theo (hàng, thời gian tuyệt đối) cho giống đường sóng. Mỗi hàng chỉ có tối đa HAI đường kín (đã chơi / sắp tới) và một nhãn,
// nên số primitive mỗi khung ≤ 3·maxRows + 1 bất kể bài nặng cỡ nào. Hàm thuần của (spec, t, AST, derived): không trạng thái tích luỹ.
import { activeNotes, notesInRange, type TrackIndex } from './notes.ts';
import { shown, typo } from './hud.ts';
import { poly, type Primitive, type RectPrim, type WidgetRenderer } from './prims.ts';
import type { TextRef } from './typography.ts';

export const STEM_LABELS = ['NONE', 'SHORT', 'FULL'] as const;
export const STEM_COLOR_MODES = ['ACCENT', 'TRACK'] as const;
export type StemLabels = typeof STEM_LABELS[number];

export interface StemsProps {
  /** Số hàng tối đa (track thừa ở cuối bị bỏ); thứ tự hàng theo thứ tự track trong dự án. */
  maxRows: number;
  /** Cửa sổ thời gian (giây) và vị trí vạch phát trong cửa sổ (0–1). */
  windowSec: number; playheadRatio: number;
  /** Số cột thời gian của mỗi hàng. */
  cols: number;
  /** Biên độ nhiễu thấp tần (0 = đường bao trơn, 1 = nhiễu tới 100% biên độ). */
  texture: number;
  /** ACCENT: hàng có nốt đang vang tô `activeColor`, hàng khác `playedColor` (xám). TRACK: màu track (hàng im mờ đi một nửa). */
  colorMode: typeof STEM_COLOR_MODES[number];
  activeColor: string; playedColor: string;
  /** Màu phần sắp tới; rỗng = màu của phần đã chơi. Nhân thêm `upcomingAlpha`. */
  upcomingColor: string; upcomingAlpha: number;
  rowGap: number;
  /** Nhãn bên phải mỗi hàng: không có, 3 chữ cái đầu in hoa của tên track, hoặc cả tên (cắt theo `labelWidth` pt). */
  labels: StemLabels; labelWidth: number; labelStyle: TextRef; labelSize: number;
  /** Vạch phát dọc; màu rỗng hoặc dày 0 = không vẽ. */
  playhead: boolean; playheadColor: string; playheadWidth: number;
}

export const DEFAULT_STEMS: Readonly<StemsProps> = Object.freeze({
  maxRows: 12, windowSec: 20, playheadRatio: 0.62, cols: 200, texture: 0.35, colorMode: 'ACCENT', activeColor: '#ff3d8b', playedColor: '#8e8e9b',
  upcomingColor: '', upcomingAlpha: 0.45, rowGap: 6, labels: 'SHORT', labelWidth: 56, labelStyle: { styleId: 'tiny' }, labelSize: 0,
  playhead: true, playheadColor: '#ff3d8b', playheadWidth: 1.5,
}) as Readonly<StemsProps>;

/** Độ đục của hàng im khi tô theo màu track. */
export const STEM_IDLE_ALPHA = 0.5;
/** Biên độ tối thiểu (pt, nửa bề dày) để hàng im vẫn có đường nền mảnh. */
const MIN_HALF = 0.6;

/**
 * Biên độ thô của một track theo `cols` cột bắt đầu từ `t0`, mỗi cột `dt` giây: tổng (cường độ/127) × tỉ lệ nốt phủ cột, rồi bão hoà mềm 1 − e^(−x).
 * Nốt ngắn hơn cột vẫn hiện (mờ hơn) chứ không biến mất. Chỉ quét nốt trong cửa sổ (notesInRange), không quét cả bài.
 */
export function stemAmplitudes(ti: TrackIndex, t0: number, dt: number, cols: number): Float64Array {
  const acc = new Float64Array(cols), t1 = t0 + dt * cols;
  for (const n of notesInRange(ti, t0, t1)) {
    const s = Math.max(n.startTimeSeconds, t0), e = Math.min(n.endTimeSeconds, t1);
    if (!(e > s)) continue;
    const a = Math.max(0, Math.floor((s - t0) / dt)), b = Math.min(cols - 1, Math.ceil((e - t0) / dt) - 1), v = n.velocity / 127;
    for (let c = a; c <= b; c++) { const o = Math.min(e, t0 + (c + 1) * dt) - Math.max(s, t0 + c * dt); if (o > 0) acc[c] += v * o / dt; }
  }
  for (let c = 0; c < cols; c++) acc[c] = 1 - Math.exp(-acc[c]);
  return acc;
}

/** Nhiễu giá trị mượt, tất định theo (hàng, i): [0, 1). */
const hash01 = (row: number, i: number) => { let h = Math.imul(row + 1, 374761393) ^ Math.imul(i, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Nhiễu thấp tần theo thời gian tuyệt đối `tau` (đơn vị bước nhiễu): nội suy mượt giữa hai giá trị băm, [0, 1). */
export function stemNoise(row: number, tau: number): number {
  const i = Math.floor(tau), f = tau - i, k = f * f * (3 - 2 * f), a = hash01(row, i), b = hash01(row, i + 1);
  return a + (b - a) * k;
}

/** Nhãn của hàng: 3 chữ cái đầu in hoa (bỏ ký tự không phải chữ/số ở đầu), hoặc cả tên. */
export function stemLabel(name: string, index: number, mode: StemLabels): string {
  const clean = name.trim();
  if (mode === 'FULL') return clean || `T${index + 1}`;
  const chars = Array.from(clean.replace(/^[^\p{L}\p{N}]+/u, ''));
  return (chars.slice(0, 3).join('') || `T${index + 1}`).toLocaleUpperCase();
}

const rect = (x: number, y: number, w: number, h: number, fill: string, alpha = 1): RectPrim =>
  ({ kind: 'rect', x, y, w, h, fill, alpha, radius: 0, glowColor: '', glowBlur: 0, stroke: '', strokeWidth: 0 });

export const stemsRenderer: WidgetRenderer<StemsProps> = {
  type: 'STEMS',
  layout({ tracks, measure, textStyles, fonts }, spec, t) {
    const p = spec.properties, { width: W, height: H } = spec.layout, out: Primitive[] = [];
    const list = shown(tracks).slice(0, Math.max(1, Math.round(p.maxRows)));
    if (!list.length || !(W > 0) || !(H > 0)) return out;
    const T = typo(textStyles, measure, fonts), lst = T.style(p.labelStyle, 'tiny'), st = p.labelSize > 0 ? { ...lst, size: p.labelSize } : lst;
    const labelW = p.labels === 'NONE' ? 0 : Math.min(p.labelWidth, W * 0.6), waveW = Math.max(1, W - labelW);
    const cols = Math.max(2, Math.round(p.cols)), dt = p.windowSec / cols, t0 = t - p.playheadRatio * p.windowSec, dx = waveW / cols, xp = p.playheadRatio * waveW;
    const rows = list.length, rh = Math.max(1, (H - p.rowGap * (rows - 1)) / rows), half = rh / 2 * 0.92, noiseStep = Math.max(0.08, dt * 1.5);
    // x của điểm lấy mẫu: hai mép + tâm các cột (đường bao nội suy thẳng giữa chúng).
    const X = new Float64Array(cols + 2); X[0] = 0; X[cols + 1] = waveW; for (let c = 0; c < cols; c++) X[c + 1] = (c + 0.5) * dx;
    list.forEach((ti, r) => {
      const A = stemAmplitudes(ti, t0, dt, cols), Y = new Float64Array(cols + 2);
      for (let c = 0; c < cols; c++) {
        const nz = p.texture > 0 ? stemNoise(r, (t0 + (c + 0.5) * dt) / noiseStep) : 0;
        Y[c + 1] = Math.max(MIN_HALF, A[c] * (1 - p.texture * nz) * half);
      }
      Y[0] = Y[1]; Y[cols + 1] = Y[cols];
      const yAt = (x: number) => { // nội suy tuyến tính trên (X, Y)
        let i = 1; while (i < cols + 1 && X[i] < x) i++;
        const x0 = X[i - 1], x1 = X[i]; return x1 > x0 ? Y[i - 1] + (Y[i] - Y[i - 1]) * (x - x0) / (x1 - x0) : Y[i];
      };
      const cy = r * (rh + p.rowGap) + rh / 2, on = activeNotes(ti, t).length > 0;
      const played = p.colorMode === 'TRACK' ? ti.track.color : on ? p.activeColor : p.playedColor, rowAlpha = p.colorMode === 'TRACK' && !on ? STEM_IDLE_ALPHA : 1;
      const band = (xa: number, xb: number, fill: string, alpha: number) => {
        if (!(xb - xa > 0.01)) return;
        const xs = [xa]; for (let i = 1; i <= cols; i++) if (X[i] > xa && X[i] < xb) xs.push(X[i]); xs.push(xb);
        const ys = xs.map(yAt), pts: number[] = [];
        xs.forEach((x, i) => pts.push(x, cy - ys[i])); for (let i = xs.length - 1; i >= 0; i--) pts.push(xs[i], cy + ys[i]);
        out.push(poly(pts, { closed: true, fill, fillAlpha: alpha }));
      };
      band(0, Math.min(waveW, xp), played, rowAlpha);
      band(Math.min(waveW, xp), waveW, p.upcomingColor || played, rowAlpha * p.upcomingAlpha);
      if (p.labels !== 'NONE') T.text(out, stemLabel(ti.track.name, r, p.labels), waveW + 6, cy + st.size * 0.35, { ...st, color: played }, 'left', Math.max(1, labelW - 6), rowAlpha);
    });
    if (p.playhead && p.playheadColor && p.playheadWidth > 0 && xp >= 0 && xp <= waveW) out.push(rect(Math.max(0, xp - p.playheadWidth / 2), 0, p.playheadWidth, H, p.playheadColor, 0.95));
    return out;
  },
};
