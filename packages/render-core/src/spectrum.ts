// Widget Audio Spectrum (T-53, REQ-WIDGET-07): MỘT widget, hai hình dạng — LINE (cột xếp thẳng theo một đường, xoay mọi góc 0–360°)
// và CIRCLE (cột toả quanh tâm). Mỗi hình có kích thước riêng (LINE: chiều dài đường + độ cao cột; CIRCLE: bán kính trong + độ dài cột).
// 1.1 (T-53): thêm XOẮN ỐC (SPIRAL, xoắn Archimedes từ bán kính trong ra ngoài, số vòng tuỳ chọn) và ĐƯỜNG VẼ (PATH, cột mọc dọc một đường Bézier
// lưu trong props, cùng định dạng với lớp Hình PATH); cột rải đều theo độ dài cung, mọc theo pháp tuyến của đường. Sprite cột: thân cột vẽ bằng ảnh
// của phiên (T-21), kéo giãn hoặc lặp theo chiều cao.
// Layout là hàm thuần của (props, t, bảng đặc trưng): không FFT lúc vẽ. Chưa có âm thanh thì vẽ cột thấp nhất, để thấy chỗ đặt widget.
import type { Derived, ImagePrim, LayoutCtx, PathPrim, Primitive, RectPrim, WidgetRenderer } from './prims.ts';
import { elKindsIn } from './elementPath.ts';
/** Gắn thẻ phần tử `bar` (D-66, chỉ số = dải tần k trong N cột) vào primitive của một cột. */
const tagBar = <T extends Primitive>(ps: T[], k: number, n: number): T[] => { const el = { kind: 'bar' as const, index: k, count: n }; for (const q of ps) q.el = el; return ps; };
import { flattenPath, type ShapePath } from './shape.ts';
import type { WidgetSpec } from './scene.ts';
import { frameAt, u8ToDb, type AudioFeatures } from './audioFeatures.ts';
import { mixHexRgb } from './color.ts';
import { applyRough, roughAt, type RoughProps } from './rough.ts';
import type { TrackIndex } from './notes.ts';
import { fallDrop, noteColumnLevels, releaseSeconds, type NoteColumns, type NoteRelease } from './noteEnvelope.ts';

/** Kiểu hiển thị (REQ-WIDGET-07, T-53): cột, vùng, đường, chấm (phổ tại t); dao động ký (sóng tức thời); sóng âm cả bài; đồng hồ đỉnh/RMS. */
export type SpectrumStyle = 'BARS' | 'AREA' | 'LINE' | 'DOTS' | 'OSCILLOSCOPE' | 'WAVEFORM' | 'METER';
export const SPECTRUM_STYLES: readonly SpectrumStyle[] = ['BARS', 'AREA', 'LINE', 'DOTS', 'OSCILLOSCOPE', 'WAVEFORM', 'METER'];
/** Hình chấm đỉnh (T-130). */
export type PeakStyle = 'LINE' | 'DOT';
export const PEAK_STYLES: readonly PeakStyle[] = ['LINE', 'DOT'];
/** Hình đặt cột (T-53): đường thẳng, vòng tròn, xoắn ốc Archimedes, đường tự vẽ (Bézier trong `path`). */
export const SPECTRUM_SHAPES = ['LINE', 'CIRCLE', 'SPIRAL', 'PATH'] as const;
export type SpectrumShape = typeof SPECTRUM_SHAPES[number];
/** Cách đặt ảnh sprite vào thân cột: kéo giãn cả ảnh theo chiều cao cột, hoặc lặp ảnh (giữ tỉ lệ theo bề rộng cột) từ chân lên đỉnh. */
export const SPRITE_FITS = ['STRETCH', 'TILE'] as const;
export type SpriteFit = typeof SPRITE_FITS[number];
/** Đường nền mặc định của hình PATH: một đường cong chữ S qua khung (toạ độ 0..1 theo khung widget, như lớp Hình). */
export const DEFAULT_SPECTRUM_PATH: Readonly<ShapePath> = Object.freeze({ d: [0.05, 0.75, 0.05, 0.75, 0.35, 0.15, 0.95, 0.45, 0.65, 1.05, 0.95, 0.45], closed: false });
/** Màu các ô của cột LED (T-141): theo màu cột, hoặc dải theo hàng ô từ dưới lên. */
export const SEG_COLOR_MODES = ['BAR', 'ROWS'] as const;
export type SegColorMode = typeof SEG_COLOR_MODES[number];
/** Nguồn mức của cột (T-141): phổ âm thanh, hoặc nốt của các track widget. */
export const SPECTRUM_SOURCES = ['AUDIO', 'NOTES'] as const;
export type SpectrumSource = typeof SPECTRUM_SOURCES[number];
/** Thang tần số của trục cột. */
export type FreqScale = 'LOG' | 'LINEAR' | 'MEL';
/** Nét tay (T-94): `rough`/`boilFps`/`roughSeed` tuỳ chọn, chỉ áp cho kiểu Đường và Dao động ký. */
export interface SpectrumProps extends Partial<RoughProps> {
  style: SpectrumStyle;
  scale: FreqScale;
  /** Chấm đỉnh rơi chậm trên mỗi cột (BARS/DOTS). */
  peakCap: boolean;
  /** Tốc độ rơi của chấm đỉnh (phần thang mỗi giây). */
  capFall: number;
  /** Hình đỉnh (T-130): vạch mảnh ngang bề rộng cột (mặc định, như trước) hoặc chấm tròn lơ lửng. */
  peakStyle: PeakStyle;
  /** Số giây đỉnh đứng yên trước khi rơi (0 = rơi ngay, như trước). */
  peakHold: number;
  /** Gia tốc rơi (phần thang mỗi giây²; 0 = rơi đều theo `capFall`, như trước). */
  peakGravity: number;
  /** Màu đỉnh; rỗng = theo màu cột. */
  peakColor: string;
  /** Oscilloscope: cửa sổ thời gian hiển thị (ms). */
  scopeMs: number;
  /** Waveform: màu phần đã phát. */
  playedColor: string;
  shape: SpectrumShape;
  /** SPIRAL: bán kính vòng ngoài (pt; vòng trong là `radius`) và số vòng xoắn. */
  outerRadius: number; turns: number;
  /** PATH: đường nền (một đường Bézier, toạ độ 0..1 theo khung widget, cùng định dạng `ShapePath` của lớp Hình). */
  path: ShapePath;
  /** Sprite cột: ảnh của phiên (`sha256:…`) vẽ thay thân cột ở kiểu Cột và Sóng âm cả bài; '' = cột màu. Thiếu ảnh trong phiên thì vẽ cột màu. */
  sprite: string;
  spriteFit: SpriteFit;
  /** Số cột 8–128 (nội suy/gộp từ bảng 128 dải log). */
  bars: number;
  /** Dải tần hiển thị (Hz), thang log; ngoài dải của bảng thì kẹp. */
  minHz: number; maxHz: number;
  /** Đảo chiều trục tần số. */
  reverse: boolean;
  /** LINE: cột mọc về hai phía của đường. CIRCLE: đối xứng trái–phải (tần thấp ở đỉnh, cao ở đáy). */
  mirror: boolean;
  /** LINE: hướng của đường (độ, 0 = ngang từ trái sang phải, quay theo chiều kim đồng hồ). Cột mọc về phía "trên" của đường. */
  angle: number;
  /** LINE: chiều dài đường (pt). */
  length: number;
  /** CIRCLE/SPIRAL: bán kính vòng trong (pt) và góc đặt cột đầu tiên (độ, 0 = đỉnh, theo chiều kim đồng hồ). */
  radius: number; startAngle: number;
  /** Độ cao tối đa của cột (LINE) / độ dài tối đa của cột (CIRCLE), pt. */
  thickness: number;
  /** Độ cao tối thiểu khi im lặng (pt). */
  minLen: number;
  /** Phần của ô cột mà cột chiếm (0.1–1; 1 = liền nhau). */
  barWidth: number;
  /** Bo góc (0–1 của nửa bề rộng cột). */
  roundness: number;
  attackMs: number; releaseMs: number;
  /** Thang mức: dưới `floorDb` là 0, trên `ceilDb` là đầy. */
  floorDb: number; ceilDb: number;
  colorMode: 'SOLID' | 'GRADIENT';
  color: string; colorB: string;
  opacity: number;
  /** 0 = không phát sáng. */
  glow: number;
  /** Cột LED (T-141, chỉ kiểu Cột): số ô trên thang `thickness` (0 = cột liền, 1–64) và khe giữa hai ô (0–0.9, phần của một ô). */
  segments: number; segmentGap: number;
  /** `ROWS`: màu ô theo hàng, dải `color` → `segMid` ('' = chỉ hai màu) → `segTop`. */
  segColorMode: SegColorMode; segMid: string; segTop: string;
  /** Cột rơi: 0 = làm mượt theo `releaseMs` như cũ; > 0 = rơi (phần thang mỗi giây) với gia tốc `barGravity` (mỗi giây²). */
  barFall: number; barGravity: number;
  /** `NOTES` (chỉ Cột/Chấm/Đường/Vùng): mức = velocity × đường bao nốt (`attackMs` lên, `releaseMs` xuống), mỗi cột một track hoặc một phím. */
  source: SpectrumSource; noteColumns: NoteColumns;
}
export const DEFAULT_SPECTRUM: Readonly<SpectrumProps> = Object.freeze<SpectrumProps>({
  style: 'BARS', scale: 'LOG', peakCap: false, capFall: 0.6, peakStyle: 'LINE', peakHold: 0, peakGravity: 0, peakColor: '', scopeMs: 30, playedColor: '#7aa2ff',
  shape: 'LINE', outerRadius: 300, turns: 3, path: DEFAULT_SPECTRUM_PATH, sprite: '', spriteFit: 'STRETCH', bars: 48, minHz: 40, maxHz: 14000, reverse: false, mirror: false, angle: 0, length: 800, radius: 120, startAngle: 0,
  thickness: 160, minLen: 2, barWidth: 0.6, roundness: 0, attackMs: 15, releaseMs: 180, floorDb: -70, ceilDb: -25,
  colorMode: 'SOLID', color: '#e6e6e6', colorB: '#7aa2ff', opacity: 1, glow: 0, rough: 0, boilFps: 0, roughSeed: 1,
  segments: 0, segmentGap: 0.2, segColorMode: 'BAR', segMid: '', segTop: '#ff4d4d', barFall: 0, barGravity: 0, source: 'AUDIO', noteColumns: 'TRACK',
});
/** Kiểu đọc dải mức theo cột (chạy được với nguồn nốt). */
const columnStyle = (s: SpectrumStyle) => s === 'BARS' || s === 'DOTS' || s === 'LINE' || s === 'AREA';
const MIN_BAR_FALL = 0.1;
const barRelease = (p: SpectrumProps): NoteRelease => (p.barFall > 0 ? { fall: Math.max(MIN_BAR_FALL, p.barFall), gravity: p.barGravity } : { releaseSec: p.releaseMs / 1000 });

/** Bảng đặc trưng trong `Derived` + offset (giây; dương = âm thanh trễ so với dự án, như audioOffsetMs). */
export interface DerivedAudio { features: AudioFeatures; offsetSec: number }

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Gradient của cột: trộn sRGB (như trước), giữ alpha khi mã có `#rrggbbaa`. */
const mix = (a: string, b: string, k: number): string => mixHexRgb(a, b, k);

/** Giá trị mượt (0..255, kiểu số thực) của mọi dải tại khung `f`: bám lên theo attack, xuống theo release; đọc ngược tối đa ~6 hằng số thời gian. */
export function smoothedBands(ft: AudioFeatures, f: number, attackMs: number, releaseMs: number): Float64Array {
  const out = new Float64Array(ft.bands);
  if (f < 0) return out;
  const hopMs = ft.hop * 1000, tau = Math.max(attackMs, releaseMs, hopMs);
  const K = Math.min(f, Math.min(400, Math.ceil(6 * tau / hopMs)));
  const aA = attackMs <= 0 ? 1 : 1 - Math.exp(-hopMs / attackMs), aR = releaseMs <= 0 ? 1 : 1 - Math.exp(-hopMs / releaseMs);
  const first = (f - K) * ft.bands;
  for (let b = 0; b < ft.bands; b++) {
    let y = ft.spectrum[first + b];
    for (let i = f - K + 1; i <= f; i++) { const x = ft.spectrum[i * ft.bands + b]; y += (x - y) * (x > y ? aA : aR); }
    out[b] = y;
  }
  return out;
}

/** Gộp các dải log của bảng thành `n` cột trong [minHz, maxHz]: lấy lớn nhất trong khoảng; khoảng hẹp hơn một dải thì nội suy tuyến tính. */
const mel = (hz: number) => 2595 * Math.log10(1 + hz / 700), melHz = (m: number) => 700 * (10 ** (m / 2595) - 1);
/** Biên tần số (Hz) thứ `k`/`n` giữa minHz và maxHz theo thang. */
export function scaleEdge(scale: FreqScale, minHz: number, maxHz: number, k: number, n: number): number {
  const u = k / n;
  if (scale === 'LINEAR') return minHz + (maxHz - minHz) * u;
  if (scale === 'MEL') return melHz(mel(minHz) + (mel(maxHz) - mel(minHz)) * u);
  return minHz * Math.pow(maxHz / minHz, u);
}
export function poolBands(bands: Float64Array, ft: Pick<AudioFeatures, 'minHz' | 'maxHz' | 'bands'>, n: number, minHz: number, maxHz: number, scale: FreqScale = 'LOG'): Float64Array {
  const B = ft.bands, span = Math.log(ft.maxHz / ft.minHz);
  const pos = (hz: number) => Math.min(B, Math.max(0, Math.log(Math.max(hz, 1e-6) / ft.minHz) / span * B));
  const out = new Float64Array(n);
  for (let j = 0; j < n; j++) {
    const a = pos(scaleEdge(scale, minHz, maxHz, j, n)), b = Math.max(a + 1e-6, pos(scaleEdge(scale, minHz, maxHz, j + 1, n)));
    if (b - a < 1) { // nội suy giữa tâm các dải
      const c = (a + b) / 2 - 0.5, i0 = Math.min(B - 1, Math.max(0, Math.floor(c))), i1 = Math.min(B - 1, i0 + 1), k = clamp01(c - i0);
      out[j] = lerp(bands[i0], bands[i1], k);
    } else {
      let m = 0;
      for (let i = Math.floor(a); i < Math.min(B, Math.ceil(b)); i++) if (bands[i] > m) m = bands[i];
      out[j] = m;
    }
  }
  return out;
}

/** Mức 0..1 của từng cột tại `t` (trục thời gian dự án). Không có âm thanh → toàn 0. */
export function spectrumLevels(p: SpectrumProps, audio: Derived['audio'], t: number): Float64Array {
  const out = new Float64Array(p.bars);
  if (!audio) return out;
  const ft = audio.features, f = frameAt(ft, t - audio.offsetSec);
  if (f < 0) return out;
  if (p.barFall > 0) return fallingLevels(p, ft, f);
  const pooled = poolBands(smoothedBands(ft, f, p.attackMs, p.releaseMs), ft, p.bars, p.minHz, p.maxHz, p.scale);
  const lo = p.floorDb, hi = Math.max(p.ceilDb, lo + 1);
  for (let j = 0; j < p.bars; j++) out[j] = pooled[j] <= 0 ? 0 : clamp01((u8ToDb(pooled[j]) - lo) / (hi - lo));
  return out;
}

/** Mức cột rơi (T-141): lớn nhất của (mức tại khung trước đó − quãng đã rơi tới khung `f`); `attackMs` vẫn làm mượt chiều lên. */
function fallingLevels(p: SpectrumProps, ft: AudioFeatures, f: number): Float64Array {
  const out = new Float64Array(p.bars), fall = Math.max(MIN_BAR_FALL, p.barFall), hopMs = ft.hop * 1000;
  const first = Math.max(0, f - Math.ceil(releaseSeconds({ fall, gravity: p.barGravity }) / ft.hop));
  const warm = p.attackMs > 0 ? Math.ceil(6 * p.attackMs / hopMs) : 0, from = Math.max(0, first - warm), aA = p.attackMs <= 0 ? 1 : 1 - Math.exp(-hopMs / p.attackMs);
  const y = new Float64Array(ft.bands), lo = p.floorDb, hi = Math.max(p.ceilDb, lo + 1);
  for (let i = from; i <= f; i++) {
    for (let b = 0; b < ft.bands; b++) { const x = ft.spectrum[i * ft.bands + b]; y[b] = i === from || x <= y[b] ? x : y[b] + (x - y[b]) * aA; }
    if (i < first) continue;
    const drop = fallDrop(fall, p.barGravity, 0, (f - i) * ft.hop);
    if (drop >= 1) continue;
    const pooled = poolBands(y, ft, p.bars, p.minHz, p.maxHz, p.scale);
    for (let j = 0; j < p.bars; j++) { const v = (pooled[j] <= 0 ? 0 : clamp01((u8ToDb(pooled[j]) - lo) / (hi - lo))) - drop; if (v > out[j]) out[j] = v; }
  }
  return out;
}

function bar(cx: number, cy: number, w: number, h: number, rot: number, fill: string, p: SpectrumProps): RectPrim {
  const r = p.roundness > 0 ? p.roundness * Math.min(w, h) / 2 : 0;
  const prim: RectPrim = { kind: 'rect', x: cx - w / 2, y: cy - h / 2, w, h, fill, alpha: p.opacity, radius: r, glowColor: fill, glowBlur: p.glow > 0 ? p.glow * 24 : 0, stroke: '', strokeWidth: 0 };
  if (rot !== 0) prim.rotation = rot;
  return prim;
}

/** Ảnh sprite đã nạp (kích thước bitmap); thiếu = vẽ cột màu. */
export interface SpriteInfo { asset: string; width: number; height: number }
const curved = (p: Pick<SpectrumProps, 'shape'>) => p.shape === 'SPIRAL' || p.shape === 'PATH';
/** Hình kín (đường nối điểm cuối về điểm đầu): vòng tròn, hoặc đường vẽ có `closed`. */
const closedShape = (p: SpectrumProps) => p.shape === 'CIRCLE' || (p.shape === 'PATH' && p.path.closed);
const MAX_SPIRAL_PTS = 4096;
/** Đường nền của SPIRAL/PATH: điểm (pt, toạ độ widget) và độ dài cộng dồn. Đường suy biến (độ dài ~0) thì về đoạn ngang qua tâm khung. */
export function spectrumCurve(p: SpectrumProps, W: number, H: number): { pts: number[]; cum: number[]; total: number } {
  let pts: number[];
  if (p.shape === 'SPIRAL') {
    const n = Math.min(MAX_SPIRAL_PTS, Math.max(64, Math.ceil(p.turns * 128))), rad = Math.PI / 180, cx = W / 2, cy = H / 2;
    pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n, a = (p.startAngle + u * p.turns * 360) * rad, r = p.radius + u * (p.outerRadius - p.radius); pts.push(cx + r * Math.sin(a), cy - r * Math.cos(a)); }
  } else pts = flattenPath(p.path, 0, 0, W, H);
  const cum = [0];
  for (let i = 2; i + 1 < pts.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
  const total = cum[cum.length - 1];
  if (!(total > 1e-6)) return { pts: [0, H / 2, W, H / 2], cum: [0, W], total: Math.max(W, 1e-6) };
  return { pts, cum, total };
}
/** Điểm ở phần `frac` (0..1) độ dài đường và pháp tuyến đơn vị (nx, ny) = phía "trên" của chiều đi (như hình Thẳng: đi trái sang phải thì mọc lên). */
function sampleCurve(c: ReturnType<typeof spectrumCurve>, frac: number): { x: number; y: number; nx: number; ny: number } {
  const s = clamp01(frac) * c.total, n = c.cum.length;
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c.cum[m] <= s) lo = m; else hi = m; }
  let i = lo;
  while (i + 1 < n - 1 && c.cum[i + 1] - c.cum[i] <= 1e-9) i++; // bỏ đoạn dài 0 (điểm trùng)
  const x0 = c.pts[2 * i], y0 = c.pts[2 * i + 1], x1 = c.pts[2 * i + 2], y1 = c.pts[2 * i + 3], len = c.cum[i + 1] - c.cum[i];
  const k = len > 1e-9 ? clamp01((s - c.cum[i]) / len) : 0, tx = len > 1e-9 ? (x1 - x0) / len : 1, ty = len > 1e-9 ? (y1 - y0) / len : 0;
  return { x: lerp(x0, x1, k), y: lerp(y0, y1, k), nx: ty, ny: -tx };
}
/** Hình học chung của mọi hình: điểm `at(frac, out)` (lệch `out` pt về phía cột mọc), góc xoay cột `rot(frac)` (độ) và bước giữa hai cột. */
function shapeGeom(p: SpectrumProps, W: number, H: number): { at: (frac: number, out: number) => [number, number]; rot: (frac: number) => number; pitch: number } {
  const N = p.bars;
  if (curved(p)) {
    const c = spectrumCurve(p, W, H), deg = 180 / Math.PI;
    return {
      at: (frac, out) => { const q = sampleCurve(c, frac); return [q.x + q.nx * out, q.y + q.ny * out]; },
      rot: (frac) => { const q = sampleCurve(c, frac); return Math.atan2(q.nx, -q.ny) * deg; },
      pitch: c.total / N,
    };
  }
  const at = placer(p, W, H);
  if (p.shape === 'CIRCLE') return { at, rot: (frac) => p.startAngle + frac * 360, pitch: (2 * Math.PI * Math.max(1, p.radius)) / N };
  return { at, rot: () => p.angle, pitch: p.length / N };
}
const MAX_TILES = 64;
/** Thân một cột: hình chữ nhật màu, hoặc ảnh sprite (kéo giãn / lặp từ chân cột lên đỉnh) khi có `sprite`. Cùng hộp và góc xoay như `bar`. */
function body(cx: number, cy: number, w: number, h: number, rot: number, fill: string, p: SpectrumProps, sprite: SpriteInfo | undefined, alpha = 1): Primitive[] {
  if (!sprite || !(sprite.width > 0 && sprite.height > 0)) return [alpha === 1 ? bar(cx, cy, w, h, rot, fill, p) : bar(cx, cy, w, h, rot, fill, { ...p, opacity: p.opacity * alpha })];
  if (!(h > 0 && w > 0)) return [];
  const a = p.opacity * alpha, iw = sprite.width, ih = sprite.height, mk = (x: number, y: number, hh: number, sy: number, sh: number): ImagePrim => {
    const prim: ImagePrim = { kind: 'image', asset: sprite.asset, sx: 0, sy, sw: iw, sh, x: x - w / 2, y: y - hh / 2, w, h: hh, alpha: a, smooth: true };
    if (rot !== 0) prim.rotation = rot;
    return prim;
  };
  if (p.spriteFit !== 'TILE') return [mk(cx, cy, h, 0, ih)];
  const r = rot * Math.PI / 180, ux = Math.sin(r), uy = -Math.cos(r); // hướng mọc của cột
  const th = Math.max(w * ih / iw, h / MAX_TILES), bx = cx - ux * h / 2, by = cy - uy * h / 2, out: Primitive[] = [];
  for (let s0 = 0; s0 < h - 1e-6; s0 += th) {
    const seg = Math.min(th, h - s0), sh = ih * seg / th, m = s0 + seg / 2;
    out.push(mk(bx + ux * m, by + uy * m, seg, ih - sh, sh)); // ô dở dang ở đỉnh cột: lấy phần dưới của ảnh
  }
  return out;
}

export function spectrumPrims(p: SpectrumProps, W: number, H: number, levels: ArrayLike<number>, sprite?: SpriteInfo, tag = false): Primitive[] {
  const out: Primitive[] = [], N = p.bars, cx = W / 2, cy = H / 2, rad = Math.PI / 180;
  const lenOf = (v: number) => p.minLen + v * Math.max(0, p.thickness - p.minLen);
  const colorOf = (j: number) => (p.colorMode === 'GRADIENT' ? mix(p.color, p.colorB, N > 1 ? j / (N - 1) : 0) : p.color);
  if (p.shape === 'LINE') {
    const th = p.angle * rad, ux = Math.cos(th), uy = Math.sin(th), gx = Math.sin(th), gy = -Math.cos(th); // u: dọc đường; g: phía cột mọc
    const pitch = p.length / N, w = Math.max(0.5, pitch * p.barWidth);
    const base = p.mirror ? 0 : p.thickness / 2; // đặt cả hình quanh tâm khung: khi cột chỉ mọc một phía, đường nền lùi nửa độ cao về phía ngược chiều mọc
    for (let j = 0; j < N; j++) {
      const k = p.reverse ? N - 1 - j : j, s = -p.length / 2 + (j + 0.5) * pitch, L = lenOf(levels[k]);
      const along = p.mirror ? 0 : L / 2;
      const b = body(cx + ux * s - gx * base + gx * along, cy + uy * s - gy * base + gy * along, w, L, p.angle, colorOf(k), p, sprite);
      out.push(...(tag ? tagBar(b, k, N) : b));
    }
  } else if (curved(p)) {
    // Xoắn ốc / đường vẽ: cột rải đều theo độ dài cung, chân cột nằm trên đường, mọc theo pháp tuyến; đối xứng thì mọc về hai phía.
    const g = shapeGeom(p, W, H), w = Math.max(0.5, g.pitch * p.barWidth);
    for (let j = 0; j < N; j++) {
      const k = p.reverse ? N - 1 - j : j, fr = (j + 0.5) / N, L = lenOf(levels[k]), [x, y] = g.at(fr, p.mirror ? 0 : L / 2);
      const b = body(x, y, w, L, g.rot(fr), colorOf(k), p, sprite);
      out.push(...(tag ? tagBar(b, k, N) : b));
    }
  } else {
    const w = Math.max(0.5, 2 * Math.PI * Math.max(1, p.radius) / N * p.barWidth);
    for (let j = 0; j < N; j++) {
      const frac = (j + 0.5) / N; // vị trí quanh vòng
      const idx = p.mirror ? Math.min(N - 1, Math.floor((frac < 0.5 ? frac * 2 : (1 - frac) * 2) * N)) : j;
      const k = p.reverse ? N - 1 - idx : idx, L = lenOf(levels[k]);
      const phi = p.startAngle + frac * 360, dx = Math.sin(phi * rad), dy = -Math.cos(phi * rad), mid = p.radius + L / 2;
      const b = body(cx + dx * mid, cy + dy * mid, w, L, phi, colorOf(k), p, sprite);
      out.push(...(tag ? tagBar(b, k, N) : b));
    }
  }
  return out;
}

// ───────────── kiểu hiển thị khác (T-53) ─────────────
const MAX_SCOPE_POINTS = 512, HOLD_SEC = 1.5;
/** Điểm trên hình: LINE = vị trí `frac` dọc đường, lệch `out` (pt) về phía cột mọc; CIRCLE = góc `frac` quanh vòng, cách tâm radius + out. */
function placer(p: SpectrumProps, W: number, H: number): (frac: number, out: number) => [number, number] {
  if (curved(p)) return shapeGeom(p, W, H).at;
  const cx = W / 2, cy = H / 2, rad = Math.PI / 180;
  if (p.shape === 'CIRCLE') return (frac: number, out: number): [number, number] => { const phi = (p.startAngle + frac * 360) * rad; return [cx + Math.sin(phi) * (p.radius + out), cy - Math.cos(phi) * (p.radius + out)]; };
  const th = p.angle * rad, ux = Math.cos(th), uy = Math.sin(th), gx = Math.sin(th), gy = -Math.cos(th), base = p.mirror ? 0 : p.thickness / 2;
  return (frac: number, out: number): [number, number] => { const sAl = -p.length / 2 + frac * p.length; return [cx + ux * sAl - gx * base + gx * out, cy + uy * sAl - gy * base + gy * out]; };
}
/** Đường/vùng bằng PathPrim (cùng primitive với Bản nhạc): k = 0 tô, 1 nét. */
function poly(pts: [number, number][], closed: boolean, fill: boolean, color: string, p: SpectrumProps, lw = 2): PathPrim {
  const d: number[] = [];
  pts.forEach(([x, y], i) => d.push(i ? 1 : 0, x, y));
  if (closed) d.push(4);
  const prim: PathPrim = { kind: 'path', item: { o: -1, k: fill ? 0 : 1, d, lw, cap: 1 }, glyphs: [], color, alpha: p.opacity, tx: 0, ty: 0, s: 1 };
  if (p.glow > 0) prim.glow = { mode: 'SOFT', color, width: p.glow * 24, alpha: 0.8 };
  return prim;
}
/** Quãng đỉnh đã rơi (phần thang) sau `dt` giây kể từ khi đạt: đứng yên `peakHold` giây, rồi rơi với vận tốc đầu `capFall` và gia tốc `peakGravity`. */
export function peakDrop(p: Pick<SpectrumProps, 'capFall' | 'peakHold' | 'peakGravity'>, dt: number): number {
  return fallDrop(p.capFall, p.peakGravity, p.peakHold, dt);
}
/** Chấm đỉnh rơi chậm (tất định, không giữ trạng thái giữa các khung): đỉnh của từng cột là lớn nhất của (mức thô tại khung trước đó − quãng đã rơi từ khung đó tới t),
 *  xét trong cửa sổ ~1,5 s + `peakHold` trước t. Dùng mức thô (không làm mượt) của từng khung. Mặc định (giữ 0, gia tốc 0) đúng như trước T-130. */
export function peakCaps(p: SpectrumProps, audio: Derived['audio'], t: number): Float64Array {
  const out = new Float64Array(p.bars);
  if (!audio) return out;
  const ft = audio.features, f = frameAt(ft, t - audio.offsetSec);
  if (f < 0) return out;
  const plain = !(p.peakHold > 0) && !(p.peakGravity > 0);
  const K = Math.min(f, Math.round((HOLD_SEC + Math.max(0, p.peakHold || 0)) / ft.hop)), lo = p.floorDb, hi = Math.max(p.ceilDb, lo + 1), row = new Float64Array(ft.bands);
  for (let k = 0; k <= K; k++) {
    const drop = plain ? p.capFall * k * ft.hop : peakDrop(p, k * ft.hop); // rơi đều không giữ: cùng thứ tự phép nhân như trước T-130 (khớp từng bit)
    if (drop >= 1) break; // mức ≤ 1 nên mọi khung xa hơn chỉ cho giá trị ≤ 0 (quãng rơi tăng dần theo k)
    const g = f - k;
    for (let b = 0; b < ft.bands; b++) row[b] = ft.spectrum[g * ft.bands + b];
    const pooled = poolBands(row, ft, p.bars, p.minHz, p.maxHz, p.scale);
    for (let j = 0; j < p.bars; j++) { const v = (pooled[j] <= 0 ? 0 : clamp01((u8ToDb(pooled[j]) - lo) / (hi - lo))) - drop; if (v > out[j]) out[j] = v; }
  }
  return out;
}
/** Mẫu dạng sóng (−1…1) trong cửa sổ `scopeMs` kết thúc tại t; bảng cũ không có `scope` → rỗng. */
export function scopeSamples(p: SpectrumProps, audio: Derived['audio'], t: number): Float64Array {
  const ft = audio?.features;
  if (!ft?.scope || !ft.scopeRate) return new Float64Array(0);
  const rate = ft.scopeRate, end = Math.floor((t - audio!.offsetSec) * rate), n = Math.max(2, Math.round((p.scopeMs / 1000) * rate)), m = Math.min(MAX_SCOPE_POINTS, n);
  const out = new Float64Array(m);
  for (let i = 0; i < m; i++) { const k = end - n + Math.floor((i * n) / m); out[i] = k >= 0 && k < ft.scope.length ? ft.scope[k] / 127 : 0; }
  return out;
}
const waveCache = new WeakMap<AudioFeatures, Map<number, Float64Array>>();
/** Bao sóng cả bài chia `n` cột (biên độ tuyến tính 0..1 từ đỉnh mỗi khung), đệm theo bảng đặc trưng. */
export function waveformColumns(ft: AudioFeatures, n: number): Float64Array {
  let m = waveCache.get(ft); if (!m) waveCache.set(ft, m = new Map());
  const hit = m.get(n); if (hit) return hit;
  const out = new Float64Array(n);
  for (let j = 0; j < n; j++) {
    const a = Math.floor((j * ft.frames) / n), b = Math.max(a + 1, Math.floor(((j + 1) * ft.frames) / n));
    let v = 0; for (let f = a; f < Math.min(b, ft.frames); f++) if (ft.peak[f] > v) v = ft.peak[f];
    out[j] = v <= 0 ? 0 : Math.pow(10, u8ToDb(v) / 20);
  }
  m.set(n, out);
  return out;
}
/** Đồng hồ: đỉnh, RMS (0..1 theo sàn/trần dB) tại t và đỉnh giữ trong ~1,5 s. */
export function meterLevels(p: SpectrumProps, audio: Derived['audio'], t: number): { peak: number; rms: number; hold: number } {
  if (!audio) return { peak: 0, rms: 0, hold: 0 };
  const ft = audio.features, f = frameAt(ft, t - audio.offsetSec);
  if (f < 0) return { peak: 0, rms: 0, hold: 0 };
  const lo = p.floorDb, hi = Math.max(p.ceilDb, lo + 1), lv = (u: number) => (u <= 0 ? 0 : clamp01((u8ToDb(u) - lo) / (hi - lo)));
  let hold = 0; for (let k = 0, K = Math.min(f, Math.round(HOLD_SEC / ft.hop)); k <= K; k++) hold = Math.max(hold, lv(ft.peak[f - k]));
  return { peak: lv(ft.peak[f]), rms: lv(ft.rms[f]), hold };
}

/** Chấm đỉnh của kiểu Cột/Chấm (cả hình Thẳng lẫn Tròn): LINE = vạch dày 2 pt ngang bề rộng cột, nằm ngay trên đỉnh;
 *  DOT = chấm tròn đường kính bằng bề rộng cột, lơ lửng trên đỉnh. Màu `peakColor`, rỗng thì theo màu cột. */
function capPrims(p: SpectrumProps, caps: Float64Array, g: ReturnType<typeof shapeGeom>, lenOf: (v: number) => number, colorOf: (j: number, v: number) => string, tag = false): RectPrim[] {
  const N = p.bars, out: RectPrim[] = [], at = g.at;
  const w = Math.max(0.5, g.pitch * p.barWidth), dot = p.peakStyle === 'DOT';
  const ring = p.shape === 'CIRCLE' && p.mirror && p.style === 'BARS'; // khớp cách spectrumPrims soi gương cột quanh vòng
  for (let j = 0; j < N; j++) {
    const f0 = (j + 0.5) / N, idx = ring ? Math.min(N - 1, Math.floor((f0 < 0.5 ? f0 * 2 : (1 - f0) * 2) * N)) : j, k = p.reverse ? N - 1 - idx : idx;
    if (caps[k] <= 0) continue;
    const fr = f0, [x, y] = at(fr, lenOf(caps[k]) + (dot ? w / 2 + 2 : 2)), fill = p.peakColor || colorOf(k, caps[k]);
    const c = dot ? bar(x, y, w, w, 0, fill, { ...p, roundness: 1 }) : bar(x, y, w, 2, g.rot(fr), fill, { ...p, roundness: 0 });
    out.push(tag ? tagBar([c], k, N)[0] : c);
  }
  return out;
}

/** Cột LED (T-141): thang cố định chia `segments` ô, ô i sáng khi mức đạt tới nó (ô dưới cùng luôn sáng), nên các cột thẳng hàng.
 *  Đối xứng (trừ hình Tròn): mỗi phía một nửa thang, hai phía sáng cùng nhau. Chấm đỉnh nằm ngay trên ô cao nhất mà đỉnh đạt tới. */
function segmentPrims(p: SpectrumProps, W: number, H: number, levels: Float64Array, caps: Float64Array | null, colorOf: (j: number) => string, tag: boolean): Primitive[] {
  const N = p.bars, n = p.segments, g = shapeGeom(p, W, H), both = p.mirror && p.shape !== 'CIRCLE';
  const step = p.thickness / n / (both ? 2 : 1), h = step * (1 - p.segmentGap), w = Math.max(0.5, g.pitch * p.barWidth);
  const lit = (v: number) => Math.min(n, Math.max(1, Math.ceil(v * n - 1e-9)));
  const ramp = (u: number) => (!p.segMid ? mix(p.color, p.segTop, u) : u < 0.5 ? mix(p.color, p.segMid, u * 2) : mix(p.segMid, p.segTop, u * 2 - 1));
  const rows = p.segColorMode === 'ROWS' ? Array.from({ length: n }, (_, i) => ramp(n > 1 ? i / (n - 1) : 0)) : null;
  const out: Primitive[] = [];
  for (let j = 0; j < N; j++) {
    const fr = (j + 0.5) / N, ring = p.mirror && p.shape === 'CIRCLE';
    const idx = ring ? Math.min(N - 1, Math.floor((fr < 0.5 ? fr * 2 : (1 - fr) * 2) * N)) : j, k = p.reverse ? N - 1 - idx : idx;
    const cells: RectPrim[] = [], rot = g.rot(fr);
    for (let i = 0, m = lit(levels[k]); i < m; i++) {
      const fill = rows ? rows[i] : colorOf(k);
      for (const side of both ? [1, -1] : [1]) { const [x, y] = g.at(fr, side * (i * step + h / 2)); cells.push(bar(x, y, w, h, rot, fill, p)); }
    }
    out.push(...(tag ? tagBar(cells, k, N) : cells));
  }
  if (caps) {
    const capLen = (v: number) => (lit(v) - 1) * step + h;
    out.push(...capPrims(p, caps, g, capLen, (k, v) => (rows ? rows[lit(v) - 1] : colorOf(k)), tag));
  }
  return out;
}

/** `tag`: gắn thẻ phần tử `bar` (D-66) cho cột (Cột, Chấm, Dạng sóng, chấm đỉnh); Vùng/Đường/Dao động ký/Đồng hồ không có cột riêng. */
export function styledPrims(props: SpectrumProps, W: number, H: number, audio: Derived['audio'], t: number, images?: Derived['images'], tag = false, tracks: readonly TrackIndex[] = []): Primitive[] {
  // Nguồn nốt: số cột là số track/phím, không phải `bars`.
  const notes = props.source === 'NOTES' && columnStyle(props.style);
  const fromNotes = notes ? noteColumnLevels(tracks, props.noteColumns, t, props.attackMs / 1000, barRelease(props)) : null;
  if (fromNotes && !fromNotes.length) return [];
  const p = fromNotes ? { ...props, bars: fromNotes.length } : props;
  const levelsAt = () => fromNotes ?? spectrumLevels(p, audio, t);
  /** Đỉnh không bao giờ thấp hơn cột (cột rơi chậm hơn đỉnh, hoặc nguồn nốt). */
  const capsAt = (lv: Float64Array) => {
    const caps = notes ? noteColumnLevels(tracks, p.noteColumns, t, p.attackMs / 1000, { fall: p.capFall, gravity: p.peakGravity, hold: p.peakHold }) : peakCaps(p, audio, t);
    if (notes || p.barFall > 0) for (let j = 0; j < caps.length; j++) caps[j] = Math.max(caps[j], lv[j]);
    return caps;
  };
  const N = p.bars, g = shapeGeom(p, W, H), at = g.at, lenOf = (v: number) => p.minLen + v * Math.max(0, p.thickness - p.minLen);
  const colorOf = (j: number) => (p.colorMode === 'GRADIENT' ? mix(p.color, p.colorB, N > 1 ? j / (N - 1) : 0) : p.color);
  const frac = (j: number) => (p.reverse ? 1 - (j + 0.5) / N : (j + 0.5) / N);
  const lw = Math.max(1, p.barWidth * 4), closed = closedShape(p), lineLike = p.shape !== 'CIRCLE';
  const img = p.sprite ? images?.get(p.sprite) : undefined, sprite: SpriteInfo | undefined = img ? { asset: p.sprite, width: img.width, height: img.height } : undefined;
  switch (p.style) {
    case 'AREA': case 'LINE': case 'DOTS': {
      const lv = levelsAt(), out: Primitive[] = [];
      const pts: [number, number][] = Array.from({ length: N }, (_, j) => at(frac(j), lenOf(lv[j])));
      if (p.style === 'DOTS') {
        const d = Math.max(1, g.pitch * p.barWidth);
        const dot = (x: number, y: number, j: number) => { const q = bar(x, y, d, d, 0, colorOf(j), { ...p, roundness: 1 }); return tag ? tagBar([q], j, N)[0] : q; };
        pts.forEach(([x, y], j) => out.push(dot(x, y, j)));
        if (p.mirror && lineLike) lv.forEach((v, j) => { const [x, y] = at(frac(j), -lenOf(v)); out.push(dot(x, y, j)); });
        if (p.peakCap) out.push(...capPrims(p, capsAt(lv), g, lenOf, colorOf, tag));
      } else if (p.style === 'LINE') {
        out.push(poly(pts, closed, false, p.color, p, lw));
        if (p.mirror && lineLike) out.push(poly(Array.from(lv, (v, j) => at(frac(j), -lenOf(v))), false, false, p.color, p, lw));
      } else if (closed) {
        const inner = Array.from({ length: N }, (_, j) => at(frac(N - 1 - j), 0));
        out.push(poly([...pts, pts[0], inner[0], ...inner], true, true, p.color, p));
      } else {
        // đường nền: từ đầu tới cuối theo thứ tự các điểm (đảo chiều thì từ phải sang trái); đối xứng thì đáy là các điểm soi gương
        const start = at(p.reverse ? 1 : 0, 0), end = at(p.reverse ? 0 : 1, 0);
        // đường nền cong (xoắn ốc, đường vẽ): đáy vùng đi ngược theo chính đường nền
        const low: [number, number][] = p.mirror ? Array.from(lv, (v, j) => at(frac(j), -lenOf(v))).reverse()
          : curved(p) ? [end, ...Array.from({ length: N }, (_, j) => at(frac(N - 1 - j), 0))] : [end];
        out.push(poly(p.mirror ? [...pts, ...low] : [start, ...pts, ...low], true, true, p.color, p));
      }
      return out;
    }
    case 'OSCILLOSCOPE': {
      const sm = scopeSamples(p, audio, t), half = p.thickness / 2;
      if (!sm.length) return [poly(curved(p) ? Array.from({ length: 65 }, (_, i) => at(i / 64, 0)) : [at(0, 0), at(1, 0)], closed, false, p.color, p, lw)];
      const pts = Array.from(sm, (v, i) => at(sm.length > 1 ? i / (sm.length - 1) : 0, (p.shape !== 'LINE' || p.mirror ? 0 : half) + v * half));
      return [poly(pts, closed, false, p.color, p, lw)];
    }
    case 'WAVEFORM': {
      const ft = audio?.features, out: Primitive[] = [];
      if (!ft || !ft.frames) return out;
      const cols = waveformColumns(ft, N), audioDur = ft.frames * ft.hop, playedFrac = clamp01((t - audio!.offsetSec) / Math.max(audioDur, 1e-6));
      const w = Math.max(0.5, g.pitch * p.barWidth);
      for (let j = 0; j < N; j++) {
        const fr = (j + 0.5) / N, L = lenOf(cols[j]), played = fr <= playedFrac;
        const [x, y] = at(fr, p.mirror || p.shape === 'CIRCLE' ? 0 : L / 2);
        const [cx2, cy2] = p.shape === 'CIRCLE' ? at(fr, L / 2) : [x, y];
        // sprite: phần chưa phát mờ đi một nửa (ảnh không đổi màu theo Màu phần đã phát)
        const b = body(cx2, cy2, w, p.mirror && lineLike ? L * 2 : L, g.rot(fr), played ? p.playedColor : p.color, p, sprite, sprite && !played ? 0.5 : 1);
        out.push(...(tag ? tagBar(b, j, N) : b));
      }
      if (lineLike) { const [x, y] = at(playedFrac, p.mirror ? 0 : p.thickness / 2); out.push(bar(x, y, 2, p.mirror ? p.thickness * 2 : p.thickness, g.rot(playedFrac), p.playedColor, { ...p, glow: 0, roundness: 0 })); }
      return out;
    }
    case 'METER': {
      // Hai thanh song song dọc đường (đồng hồ luôn theo hình LINE): đỉnh ở nửa trên, RMS ở nửa dưới; vạch giữ đỉnh màu `playedColor`.
      const m = meterLevels(p, audio, t), half = Math.max(1, p.thickness / 2 - 2), out: Primitive[] = [];
      const on = placer({ ...p, shape: 'LINE', mirror: true }, W, H);
      const seg = (v: number, off: number, color: string) => { if (v <= 0) return; const [x, y] = on(v / 2, off); out.push(bar(x, y, v * p.length, half, p.angle, color, p)); };
      seg(m.peak, p.thickness / 4, colorOf(N - 1));
      seg(m.rms, -p.thickness / 4, colorOf(0));
      if (m.hold > 0) { const [x, y] = on(m.hold, p.thickness / 4); out.push(bar(x, y, 2, half, p.angle, p.playedColor, { ...p, glow: 0, roundness: 0 })); }
      return out;
    }
    default: {
      const lv = levelsAt();
      if (p.segments > 0) return segmentPrims(p, W, H, lv, p.peakCap ? capsAt(lv) : null, colorOf, tag);
      const out = spectrumPrims(p, W, H, lv, sprite, tag);
      if (p.peakCap) out.push(...capPrims(p, capsAt(lv), g, lenOf, colorOf, tag));
      return out;
    }
  }
}

export const spectrumRenderer: WidgetRenderer<SpectrumProps> = {
  type: 'AUDIO_SPECTRUM',
  layout({ derived, tracks }: LayoutCtx, spec: WidgetSpec<SpectrumProps>, t: number) {
    const p = { ...DEFAULT_SPECTRUM, ...spec.properties }, out = styledPrims(p, spec.layout.width, spec.layout.height, derived.audio, t, derived.images, elKindsIn(spec.animate).has('bar'), tracks);
    return p.style === 'LINE' || p.style === 'OSCILLOSCOPE' ? applyRough(out, roughAt(p, t, spec.id), (q) => q.kind === 'path') : out;
  },
};
