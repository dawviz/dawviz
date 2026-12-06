// Kiểu primitive và hợp đồng widget (tách khỏi render.ts để widget và renderFrame không import vòng).
import type { TimelineIndex, TrackIndex } from './notes.ts';
import type { BrightnessConfig } from './brightness.ts';
import type { UnifiedProjectAST } from './types.ts';
import type { WidgetSpec, WidgetType } from './scene.ts';
import type { HudData } from './hud.ts';
import type { Measure } from './text.ts';
import type { Phase } from './visibility.ts';
import type { DerivedAudio } from './spectrum.ts';
import type { BackgroundImage } from './background.ts';
import type { RichText, TextStyleSet } from './typography.ts';
import type { NoteNaming } from './naming.ts';
import type { NotationItem, NotationLayout, PathData } from './notation/types.ts';
import type { Rough } from './rough.ts';

/** Loại phần tử bên trong widget animate được bằng khoá `el:` (D-66, T-22 bản 1.1): cột Phổ tần, track Piano Roll, ký tự/từ/dòng Ô chữ. */
export type ElKind = 'bar' | 'track' | 'char' | 'word' | 'line';
/**
 * Thẻ phần tử renderer gắn vào primitive (D-66): loại, chỉ số theo thứ tự ổn định của renderer và tổng số phần tử loại đó trong widget.
 * `up`: cùng phần tử theo đơn vị lớn hơn (Ô chữ: ký tự → từ → dòng). `box`: hộp bao [x0, y0, x1, y1] (pt, toạ độ widget) khi primitive không tự có
 * hình học đo được (chữ). Chỉ gắn khi widget có khoá `el:` cùng loại, nên widget không có khoá `el:` giữ nguyên primitive như trước.
 */
export interface ElTag { kind: ElKind; index: number; count: number; up?: ElTag; box?: readonly [number, number, number, number] }

/** Dữ liệu dẫn xuất: tính một lần ngoài vòng vẽ (Technical Design §4). */
export interface Derived {
  index: TimelineIndex; brightness: Record<string, BrightnessConfig>;
  /** Số đếm tích luỹ và lưới ô nhịp cho các widget chữ (buildHud). Vắng thì dựng một lần rồi đệm (hudOf). */
  hud?: HudData;
  /** false = phông chưa nạp xong: renderFrame bỏ qua mọi primitive chữ (vắng = sẵn sàng). */
  fontsReady?: boolean;
  /** Hàm đo chữ cho layout; vắng thì dùng FONT_METRICS (TECHNICAL-DESIGN 5.7). */
  measure?: Measure;
  /** Họ phông vẽ được (phông đóng gói + phông người dùng nạp, REQ-STORAGE-05). Vắng = phông đóng gói. */
  fonts?: ReadonlySet<string>;
  /** Phase của scene (layoutFrame gắn mỗi khung từ `scene.phases`); cho chỗ giữ `{phase}`… */
  phases?: readonly Phase[];
  /** Bảng đặc trưng âm thanh cho widget phổ (T-53); vắng = chưa có âm thanh hoặc đang phân tích. */
  audio?: DerivedAudio;
  /** Nốt chủ của bài (0 = C … 11 = B) từ `scene.tonic`; vắng = chưa đặt. Cho chỗ giữ `{bass}`. */
  tonic?: number;
  /** Cách ghi tên nốt/hợp âm của scene (P-12); vắng = cách ghi cũ của từng widget. */
  naming?: NoteNaming;
  /** Ảnh nền đã nạp của phiên (vẽ trước mọi widget theo `scene.canvas.backgroundImage`); vắng = không có ảnh. */
  background?: BackgroundImage;
  /** Báo biểu thức lỗi lúc chạy (T-30: vượt ngân sách khung, NaN/∞); Render Core đã dùng giá trị tĩnh. Vắng = không báo. */
  onExprIssue?(i: { widgetId: string; path: string; code: string }): void;
  /** Ảnh của phiên đã giải mã (T-21), khoá `sha256:<hex>`: widget Ảnh đọc từ đây. Vắng ảnh = không vẽ. */
  images?: ReadonlyMap<string, { image: unknown; width: number; height: number }>;
  /** Bản nhạc đã dựng theo id widget Bản nhạc (D-63); thiếu = đang dựng, widget không vẽ gì. */
  notation?: ReadonlyMap<string, NotationLayout>;
}

export interface RectPrim {
  kind: 'rect';
  x: number; y: number; w: number; h: number;
  fill: string; alpha: number;      // alpha đã gộp độ sáng × độ đục, 0..1
  radius: number;                   // 0 = góc vuông
  glowColor: string; glowBlur: number; // glowBlur 0 = không phát sáng
  stroke: string; strokeWidth: number; // strokeWidth 0 = không viền
  /** Độ, theo chiều kim đồng hồ quanh TÂM hình chữ nhật (x, y, w, h vẫn là hộp chưa xoay). Vắng/0 = không xoay. */
  rotation?: number;
  /** Nét tay (REQ-GRAPHICS-20, T-94): bước vẽ rung đường bao (tô và viền theo cùng đường). Vắng = hộp thẳng. */
  rough?: Rough;
  /** Phần tử chứa primitive này (D-66); bước vẽ bỏ qua. */
  el?: ElTag;
}
/** Chữ một dòng. `y` là đường baseline; `x` là điểm neo theo `align`. */
export interface TextPrim {
  kind: 'text'; text: string; x: number; y: number;
  font: string; size: number; weight: number; align: 'left' | 'center' | 'right';
  color: string; alpha: number;
  maxWidth?: number;                // layout đã cắt bằng bảng đo; bước vẽ truyền tiếp cho fillText để không bao giờ tràn
  /** Độ, chiều kim đồng hồ quanh điểm neo (x, y) (T-59: tên nốt xoay theo làn Piano Roll). Vắng/0 = không xoay. Chữ thường quay quanh (x, y); chữ `rich` (T-35) quay cả dòng (nền, bóng, chữ) quanh (rich.left, y). */
  rotation?: number;
  /** T-72: chữ có thuộc tính Canvas 2D không làm đồng nhất (tracking, chữ số đều, gạch, viền, gradient, bóng, nền, nhiều kiểu):
   *  Render Core tự vẽ theo vị trí đã dàn; `text`/`x`/`size`… vẫn điền để đọc/kiểm. Vắng = một lệnh fillText như trước. */
  rich?: RichText;
  el?: ElTag;
}
/**
 * Một phần tử bản nhạc (D-63): đường vẽ hoặc dãy glyph của NotationLayout, đặt bằng phép (tx, ty, s) vào toạ độ widget.
 * `zoom` phóng quanh (cx, cy) đơn vị trang; `glow` vẽ quầng (HALO: viền dày mờ; SOFT: shadowBlur); `rough` làm rung nét tất định.
 */
export interface PathPrim {
  kind: 'path';
  item: NotationItem; glyphs: readonly PathData[];
  color: string; alpha: number;
  tx: number; ty: number; s: number;
  zoom?: { k: number; cx: number; cy: number };
  glow?: { mode: 'HALO' | 'SOFT'; color: string; width: number; alpha: number };
  rough?: { amp: number; step: number; seed: number; id: number };
  /** T-132 (viết tay / xoá kiểu lau): chỉ vẽ phần có x < clipX (đơn vị trang, sau phóng to). Vắng = vẽ đủ. */
  clipX?: number;
  el?: ElTag;
}
/** Ảnh của phiên (T-21): vẽ ô nguồn (sx, sy, sw, sh) của bitmap `asset` (Derived.images) vào hộp (x, y, w, h). */
export interface ImagePrim {
  kind: 'image'; asset: string;
  sx: number; sy: number; sw: number; sh: number;
  x: number; y: number; w: number; h: number;
  alpha: number; smooth: boolean;
  /** Độ, theo chiều kim đồng hồ quanh TÂM hộp đích (x, y, w, h chưa xoay), như RectPrim. Vắng/0 = không xoay (sprite cột Phổ tần, T-53). */
  rotation?: number;
  el?: ElTag;
}
/**
 * Đường gấp khúc / đa giác (vòng quãng năm, cung tiến độ, lưới…): `pts` là toạ độ phẳng [x0, y0, x1, y1, …] (pt, toạ độ widget).
 * `closed` nối điểm cuối về điểm đầu; `fill` rỗng = không tô; `stroke` rỗng hoặc `width` 0 = không viền. `dash`: nét đứt [vạch, khoảng] (pt).
 * Cung tròn vẽ bằng nhiều đoạn thẳng (hàm `arcPts`), nên mọi trình duyệt và Export Worker vẽ như nhau.
 */
export interface PolyPrim {
  kind: 'poly'; pts: readonly number[]; closed: boolean;
  fill: string; fillAlpha: number;
  stroke: string; width: number; alpha: number;
  dash?: readonly number[];
  /** Dời mẫu nét đứt dọc đường (pt, `lineDashOffset`; 0.16.0); chỉ dùng khi có `dash`. */
  dashOffset?: number;
  /** Đầu nét (mặc định butt) và phát sáng quanh hình (\`glowBlur\` pt, 0/vắng = không). */
  cap?: 'butt' | 'round' | 'square'; join?: 'miter' | 'round' | 'bevel';
  glowColor?: string; glowBlur?: number;
  /** Gradient tô (lớp Hình) trải trên hộp \`box\` [x, y, w, h]; có thì thay \`fill\`. */
  fillGradient?: { kind: 'linear' | 'radial'; angle: number; stops: readonly { at: number; color: string }[]; box: readonly [number, number, number, number] };
  el?: ElTag;
}
/** Hình học thuần, đơn vị pt trong toạ độ widget. */
export type Primitive = RectPrim | TextPrim | PathPrim | ImagePrim | PolyPrim;
/** Điểm của cung tròn tâm (cx, cy) bán kính r, từ góc a0 tới a1 (độ, 0 = đỉnh, theo chiều kim đồng hồ); số đoạn theo độ dài cung. */
export function arcPts(cx: number, cy: number, r: number, a0: number, a1: number, segPerTurn = 96): number[] {
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / 360 * segPerTurn)), out: number[] = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; out.push(cx + r * Math.sin(a), cy - r * Math.cos(a)); }
  return out;
}
/** Primitive đa giác/đường với giá trị mặc định (không tô, không nét đứt). */
export const poly = (pts: readonly number[], o: Partial<Omit<PolyPrim, 'kind' | 'pts'>> = {}): PolyPrim =>
  ({ kind: 'poly', pts, closed: false, fill: '', fillAlpha: 1, stroke: '', width: 0, alpha: 1, ...o });

export interface LayoutCtx {
  ast: UnifiedProjectAST; derived: Derived; tracks: TrackIndex[]; measure: Measure;
  /** Bộ kiểu chữ của scene (REQ-GRAPHICS-18); vắng = DEFAULT_TEXT_STYLES. */
  textStyles?: TextStyleSet;
  /** Họ phông vẽ được (Derived.fonts); vắng = phông đóng gói. Họ khác được thay bằng phông mặc định. */
  fonts?: ReadonlySet<string>;
  /** Điểm một nốt chạm vạch phát của Piano Roll đầu tiên đang hiện, theo toạ độ khung (pt); null = ngoài tầm. Vắng = không có Piano Roll. Cho hạt `NOTE`. */
  emitter?: (pitch: number, startSec: number) => { x: number; y: number } | null;
  /** Đường của một lớp Hình theo id (toạ độ khung, pt; đã tính hoạt hình và góc xoay của lớp đó trong khung này), cho chữ chạy theo đường (T-35). Vắng hoặc null = không có. */
  pathOf?: (id: string) => { pts: number[]; closed: boolean } | null;
}

export interface WidgetRenderer<P = unknown> {
  type: WidgetType;
  /** Thuần: cùng (ctx, spec, t) → cùng danh sách. Toạ độ pt, gốc ở góc trên trái widget. */
  layout(ctx: LayoutCtx, spec: WidgetSpec<P>, t: number): Primitive[];
}
