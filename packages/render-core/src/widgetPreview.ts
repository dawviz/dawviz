// Ảnh xem trước cho TỪNG loại widget (T-31): vẽ một widget với dữ liệu mẫu tất định tại một mốc đại diện, dùng chung renderFrame (thấy gì ở ảnh thì khung video ra thế đó).
// Thuần: không đọc đồng hồ, không DOM; cùng (loại, cỡ) → cùng chuỗi lệnh vẽ. Nơi gọi (ứng dụng web, scripts/preset-check) lo canvas và bộ đệm.
// Kèm băm "trung bình" 64 bit (averageHash) để kiểm ảnh xem trước trùng/gần trùng mà không phụ thuộc từng byte PNG (phông, khử răng cưa khác nhau theo máy).
import { buildIndex } from './notes.ts';
import { DEFAULT_BRIGHTNESS } from './brightness.ts';
import { createWidget, defaultScene, type SceneDocument, type WidgetType } from './scene.ts';
import { buildSceneHud, renderFrame, type RenderCtx, type RenderTarget } from './render.ts';
import type { Derived } from './prims.ts';
import type { DerivedAudio } from './spectrum.ts';
import type { UnifiedProjectAST } from './types.ts';
import { thumbnailTime } from './thumbnail.ts';

/** Thời lượng bài mẫu (giây) và mốc vẽ ảnh xem trước (40% như ảnh thu nhỏ của phong cách). */
export const PREVIEW_SAMPLE_SECONDS = 16;
export const WIDGET_PREVIEW_TIME = thumbnailTime(PREVIEW_SAMPLE_SECONDS);
/** Khung hình của mọi ảnh xem trước: 16:9, nền tối của khung mặc định. */
export const PREVIEW_ASPECT = 9 / 16;
/** Lề quanh widget (tỉ lệ cạnh widget) để thấy rõ bờ widget trong ảnh. */
const PREVIEW_MARGIN = 0.1;

/** Nền của ảnh xem trước: tối (nền khung mặc định) hoặc sáng (nền giấy của phong cách Paper). Mực mặc định của một số widget là mực tối nên cần nền sáng mới thấy. */
export type PreviewTone = 'dark' | 'light';
export const PREVIEW_BACKGROUND: Readonly<Record<PreviewTone, string>> = Object.freeze({ dark: '#0c0e16', light: '#ffffff' });
/** Loại widget có mực mặc định tối: vẽ trên nền sáng. Danh sách đo bằng cách vẽ cả hai nền và chọn nền cho nhiều điểm ảnh nhìn thấy hơn (2026-12-01, dữ liệu mẫu hiện tại). */
export const LIGHT_PREVIEW_TYPES: ReadonlySet<string> = new Set(['TRACK_INFO', 'CHORD_DETECTION', 'KEY_SCALE', 'PITCH_WHEEL', 'SECTION', 'LYRICS']);
export const previewTone = (type: WidgetType): PreviewTone => (LIGHT_PREVIEW_TYPES.has(type) ? 'light' : 'dark');

/** AST tổng hợp nhỏ, tất định: 120 BPM 4/4, 16 s. Track 1 chơi hợp âm (C, Am, F, G mỗi hợp âm 2 s, tức 1 ô nhịp), track 2-4 chơi giai điệu ngắn;
 *  có marker, lời, automation âm lượng/pan để widget phân tích có gì mà vẽ. Nguồn dữ liệu mẫu chung cho ảnh xem trước và dựng thử của preset:check. */
export function previewSampleAst(): UnifiedProjectAST {
  const colors = ['#4488ff', '#ff8844', '#44cc88', '#cc44aa'], TPS = 1920; // 120 BPM, PPQ 960: 1920 tick mỗi giây
  const mk = (id: string, st: number, d: number, pitch: number, velocity: number, ch?: number) => ({ id, pitch, startTick: Math.round(st * TPS), endTick: Math.round((st + d) * TPS), startTimeSeconds: st, endTimeSeconds: st + d, velocity, ...(ch === undefined ? {} : { channel: ch }) });
  const chords = [[48, 52, 55], [45, 52, 57], [53, 57, 60], [43, 55, 59]];
  const tracks = [0, 1, 2, 3].map((k) => {
    const notes = [];
    if (k === 0) for (let b = 0; b < 8; b++) chords[b % 4].forEach((p, j) => notes.push(mk(`n0-${b}-${j}`, b * 2, 1.9, p, 70 + j * 6)));
    else if (k === 3) for (let i = 0; i < 32; i++) notes.push(mk(`n3-${i}`, i * 0.5, 0.2, i % 4 === 0 ? 36 : i % 4 === 2 ? 38 : 42, 80 + ((i * 11) % 40), 9));
    else for (let i = 0; i < 48; i++) notes.push(mk(`n${k}-${i}`, i * 0.33 + k * 0.05, 0.28, 60 + k * 7 + ((i * 5 + (i >> 2)) % 12), 60 + ((i * 13) % 60)));
    const ps = notes.map((n) => n.pitch);
    const lane = (kind: 'volume' | 'pan', f: (t: number) => number) => ({ kind, points: Array.from({ length: 17 }, (_, i) => ({ tick: i * TPS, timeSeconds: i, value: f(i), shape: 0 })) });
    return { id: `t${k}`, index: k, name: ['Chords', 'Lead', 'Bass', 'Drums'][k], color: colors[k], isMuted: false, isVisible: true, notes, pitchRange: { min: Math.min(...ps), max: Math.max(...ps) },
      automation: { volume: lane('volume', (t) => 0.6 + 0.3 * Math.sin(t * 0.7 + k)), pan: lane('pan', (t) => 0.5 + 0.4 * Math.sin(t * 0.4 + k * 2)) } };
  });
  const markers = [['Intro', 0], ['Verse', 4], ['Chorus', 8], ['Outro', 12]].map(([name, t]) => ({ tick: (t as number) * TPS, timeSeconds: t as number, name: name as string }));
  const lyrics = ['la', 'la', 'la', 'laa', 'oh', 'oh', 'yeah', 'yeah'].map((text, i) => ({ tick: Math.round(i * 1.5 * TPS), timeSeconds: i * 1.5, text }));
  return { meta: { title: 'Preview', artist: 'DawViz', totalDurationSeconds: PREVIEW_SAMPLE_SECONDS, totalTicks: PREVIEW_SAMPLE_SECONDS * TPS, internalPPQ: 960, tempoSource: 'fallback', markers, lyrics },
    tempoMap: [{ tick: 0, timeSeconds: 0, bpm: 120, timeSigNumerator: 4, timeSigDenominator: 4 }], tracks } as unknown as UnifiedProjectAST;
}

/** Bảng đặc trưng âm thanh GIẢ (tất định) cho widget phổ, Vectorscope, độ ồn: chỉ để ảnh xem trước có hình, KHÔNG phải âm thanh của ai. */
export function previewSampleAudio(): DerivedAudio {
  const sampleRate = 44100, hopSamples = 1024, hop = hopSamples / sampleRate, frames = Math.ceil(PREVIEW_SAMPLE_SECONDS / hop), bands = 48, scopeRate = 4000, n = PREVIEW_SAMPLE_SECONDS * scopeRate;
  const spectrum = new Uint8Array(frames * bands), peak = new Uint8Array(frames), rms = new Uint8Array(frames), lufs = new Int16Array(frames);
  for (let f = 0; f < frames; f++) {
    let mx = 0;
    for (let b = 0; b < bands; b++) { const v = Math.round(255 * Math.min(1, Math.max(0, (0.85 - b / bands * 0.6) * (0.55 + 0.45 * Math.sin(f * 0.11 + b * 0.5))))); spectrum[f * bands + b] = v; mx = Math.max(mx, v); }
    peak[f] = mx; rms[f] = Math.round(mx * 0.7); lufs[f] = Math.round(-140 + 40 * Math.sin(f * 0.02));
  }
  const scope = new Int8Array(n), scopeL = new Int8Array(n), scopeR = new Int8Array(n);
  for (let i = 0; i < n; i++) { const t = i / scopeRate, env = 0.6 + 0.4 * Math.sin(2 * Math.PI * 1.5 * t); scope[i] = Math.round(100 * env * Math.sin(2 * Math.PI * 220 * t)); scopeL[i] = scope[i]; scopeR[i] = Math.round(100 * env * Math.sin(2 * Math.PI * 220 * t + 0.9)); }
  return { offsetSec: 0, features: { sampleRate, hopSamples, hop, frames, bands, minHz: 30, maxHz: 16000, spectrum, peak, rms, scope, scopeRate, scopeL, scopeR, lufsM: lufs, lufsS: lufs, lufsI: lufs } };
}

/**
 * Cỡ widget riêng cho ảnh xem trước (đơn vị thiết kế), thay cỡ mặc định khi thêm. Bản nhạc mặc định rất bẹt (80 % × 45 % khung):
 * thu vào ảnh 160 px thì khuông chỉ còn vài điểm ảnh; khung 640 × 360 vừa hai ô nhịp khuông kép nên nốt đọc được (lỗi "Bản nhạc không xem trước được").
 */
export const PREVIEW_LAYOUT: Readonly<Partial<Record<WidgetType, readonly [number, number]>>> = Object.freeze({ NOTATION: [640, 360] as const });

/** Scene chỉ có một widget `type` (thuộc tính mặc định), đặt giữa khung 16:9 vừa đủ chứa nó kèm lề; cỡ thiết kế giữ nguyên cỡ widget nên chữ đúng tỉ lệ. */
export function widgetPreviewScene(type: WidgetType, tone: PreviewTone = previewTone(type)): SceneDocument {
  const base = defaultScene('16:9');
  const empty: SceneDocument = { ...base, widgets: [] };
  const c0 = createWidget(empty, type), size = PREVIEW_LAYOUT[type];
  const w0 = size ? { ...c0, layout: { ...c0.layout, width: size[0], height: size[1] } } : c0;
  const { width: w, height: h } = w0.layout;
  // Khung nhỏ nhất theo tỉ lệ 16:9 chứa widget cộng lề.
  const H = Math.max(h * (1 + 2 * PREVIEW_MARGIN), (w * (1 + 2 * PREVIEW_MARGIN)) * PREVIEW_ASPECT), W = H / PREVIEW_ASPECT;
  const designWidth = Math.round(W), designHeight = Math.round(H);
  const widget = { ...w0, layout: { ...w0.layout, x: Math.round((designWidth - w) / 2), y: Math.round((designHeight - h) / 2) } };
  return { ...empty, presetName: `preview-${type}`, canvas: { ...base.canvas, backgroundColor: PREVIEW_BACKGROUND[tone], designWidth, designHeight, aspectRatio: `${designWidth}:${designHeight}` }, widgets: [widget] };
}

/** Cỡ điểm ảnh của ảnh xem trước bề rộng `widthPx` (tỉ lệ 16:9). */
export const widgetPreviewSize = (widthPx: number): { width: number; height: number } => {
  const width = Math.max(1, Math.round(widthPx));
  return { width, height: Math.max(1, Math.round(width * PREVIEW_ASPECT)) };
};

/** Derived cho một scene và AST mẫu (độ sáng mặc định, phông coi như đã nạp: nơi gọi tự bảo đảm). */
export function previewDerived(scene: SceneDocument, ast: UnifiedProjectAST): Derived {
  const index = buildIndex(ast.tracks, ast.meta.totalDurationSeconds);
  return { index, brightness: Object.fromEntries(ast.tracks.map((t) => [t.id, { ...DEFAULT_BRIGHTNESS }])), hud: buildSceneHud(scene, ast, index), fontsReady: true, audio: previewSampleAudio() };
}

/**
 * Biểu tượng khung ảnh mẫu (widget Ảnh chưa có ảnh nào để vẽ): khung bo, mặt trời và hai ngọn núi. Thuần, theo (rộng, cao); không dùng ảnh của ai.
 * Màu lấy từ nền tối của ảnh xem trước.
 */
export function drawImageIconPreview(ctx: RenderCtx, width: number, height: number): void {
  const u = Math.min(width, height / PREVIEW_ASPECT) / 160, fw = width * 0.56, fh = fw * 0.72, x = (width - fw) / 2, y = (height - fh) / 2;
  ctx.fillStyle = PREVIEW_BACKGROUND.dark; ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#1b2033'; ctx.fillRect(x, y, fw, fh);
  ctx.lineWidth = Math.max(1, 2 * u); ctx.strokeStyle = '#8b93b0';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + fw, y); ctx.lineTo(x + fw, y + fh); ctx.lineTo(x, y + fh); ctx.closePath(); ctx.stroke();
  const poly = (pts: number[][], fill: string) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x + pts[0][0] * fw, y + pts[0][1] * fh); for (const p of pts.slice(1)) ctx.lineTo(x + p[0] * fw, y + p[1] * fh); ctx.closePath(); ctx.fill(); };
  const sun: number[][] = [];
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; sun.push([0.27 + Math.cos(a) * 0.09 * 0.72, 0.28 + Math.sin(a) * 0.09]); }
  poly(sun, '#e8c468');
  poly([[0, 1], [0.34, 0.5], [0.58, 0.82], [0.66, 0.7], [1, 1]], '#5b7bb8');
  poly([[0.3, 1], [0.64, 0.62], [1, 1]], '#7da0d6');
}

/**
 * Vẽ ảnh xem trước của loại widget `type` vào `target.ctx` (cỡ `widthPx` × 16:9). Không bộ đệm: nơi gọi giữ theo loại.
 * `extra`: phần Derived bổ sung do nơi gọi dựng (ví dụ `notation` cho widget Bản nhạc, vốn dựng ngoài Render Core). Widget Ảnh vẽ biểu tượng khung ảnh mẫu.
 */
export function renderWidgetPreview(type: WidgetType, target: Omit<RenderTarget, 'width' | 'height'>, widthPx: number, ast: UnifiedProjectAST = previewSampleAst(), extra: Partial<Derived> = {}): { width: number; height: number } {
  const size = widgetPreviewSize(widthPx);
  if (type === 'IMAGE') { drawImageIconPreview(target.ctx, size.width, size.height); return size; }
  const scene = widgetPreviewScene(type);
  renderFrame(scene, { ...previewDerived(scene, ast), ...extra }, ast, WIDGET_PREVIEW_TIME, { ...target, ...size }, size.width / scene.canvas.designWidth);
  return size;
}

/** Khoá bộ đệm theo loại và bề rộng. */
export const widgetPreviewKey = (type: WidgetType, widthPx: number): string => `${type}@${Math.round(widthPx)}`;

/**
 * Băm trung bình 64 bit của ảnh RGBA: thu về lưới 8×8 (trung bình độ sáng mỗi ô), mỗi ô ≥ trung bình toàn ảnh là bit 1. 16 ký tự hex.
 * Bit 1 khi ô sáng hơn trung bình toàn ảnh (cộng 0,5 để nhiễu làm tròn không lật bit); ảnh trống hoặc phẳng cho toàn bit 0. Chịu được khác biệt khử răng cưa nhỏ.
 */
export function averageHash(rgba: ArrayLike<number>, width: number, height: number): string {
  if (!(width > 0 && height > 0) || rgba.length < width * height * 4) return '0'.repeat(16);
  const cells = new Float64Array(64), counts = new Float64Array(64);
  for (let y = 0; y < height; y++) {
    const cy = Math.min(7, Math.floor((y * 8) / height));
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4, a = rgba[i + 3] / 255;
      const lum = (0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2]) * a;
      const c = cy * 8 + Math.min(7, Math.floor((x * 8) / width));
      cells[c] += lum; counts[c]++;
    }
  }
  let mean = 0;
  for (let c = 0; c < 64; c++) { cells[c] = counts[c] ? cells[c] / counts[c] : 0; mean += cells[c] / 64; }
  let hex = '';
  for (let n = 0; n < 16; n++) { let v = 0; for (let b = 0; b < 4; b++) v = (v << 1) | (cells[n * 4 + b] > mean + 0.5 ? 1 : 0); hex += v.toString(16); }
  return hex;
}
/** Khoảng cách Hamming giữa hai băm 16 hex (0 = giống hệt, 64 = đối nhau). Băm sai dạng → 64. */
export function hashDistance(a: string, b: string): number {
  if (!/^[0-9a-f]{16}$/.test(a) || !/^[0-9a-f]{16}$/.test(b)) return 64;
  let d = 0;
  for (let i = 0; i < 16; i++) { let x = parseInt(a[i], 16) ^ parseInt(b[i], 16); while (x) { d += x & 1; x >>= 1; } }
  return d;
}
/** Hai ảnh xem trước coi là "gần trùng" khi khoảng cách băm không quá ngưỡng này (trên 64 bit). */
export const PREVIEW_NEAR_DUPLICATE = 4;
