// Ảnh xem trước cho TỪNG loại widget trong menu "Thêm" (T-31): Render Core vẽ widget với dữ liệu mẫu (renderWidgetPreview), bộ đệm theo loại.
// Tải lười: menu mở ngay với tên; ảnh dựng lần lượt sau đó, mỗi lượt một ảnh rồi nhường luồng chính (không làm chậm mở menu). Không vẽ được (không có canvas) thì không có ảnh.
import { NOTATION_ENGRAVE_KEYS, createThumbnailCache, renderWidgetPreview, widgetPreviewKey, widgetPreviewScene, type NotationLayout, type NotationProps, type RenderCtx, type TempoPoint, type WidgetType } from '@dawviz/render-core';
import { createScratch } from './scratchCanvas.ts';
import type { NotationNote, NotationRequest } from './notation/key.ts';

/** Bề rộng ảnh (điểm ảnh): gấp đôi ô hiển thị (80 px) cho màn hình mật độ cao. */
export const WIDGET_PREVIEW_WIDTH = 160;
const cache = createThumbnailCache<string>(64);
/** Đã thử mà không dựng được (không canvas…): không thử lại mỗi lần mở menu. */
const failed = new Set<string>();

/**
 * Yêu cầu dựng bản nhạc GIẢ cho ảnh xem trước widget Bản nhạc: vài ô nhịp 4/4 (giai điệu tay phải + bè trầm tay trái), 120 BPM; thuộc tính mặc định của widget.
 * Thuần và tất định. Không phải nhạc của ai.
 */
export function notationPreviewRequest(): { widgetId: string; req: NotationRequest } {
  const w = widgetPreviewScene('NOTATION').widgets[0], p = w.properties as unknown as NotationProps, Q = 960, sec = (beat: number) => beat * 0.5;
  const tempoMap: TempoPoint[] = [{ tick: 0, timeSeconds: 0, bpm: 120, timeSigNumerator: 4, timeSigDenominator: 4 }];
  const mk = (i: number, [pitch, beat, len]: number[], track: number): NotationNote =>
    ({ id: `np${i}`, pitch, startTick: Math.round(beat * Q), endTick: Math.round((beat + len) * Q), startTimeSeconds: sec(beat), endTimeSeconds: sec(beat + len), velocity: 90, track });
  const melody = [[72, 0, 1], [74, 1, 1], [76, 2, 1], [77, 3, 1], [79, 4, 2], [76, 6, 2], [77, 8, 1], [76, 9, 1], [74, 10, 1], [72, 11, 1], [74, 12, 2], [67, 14, 2]];
  const bass = [[48, 0, 4], [45, 4, 4], [53, 8, 4], [43, 12, 4]];
  const props = Object.fromEntries(NOTATION_ENGRAVE_KEYS.map((k) => [k, p[k]])) as unknown as NotationRequest['props'];
  return { widgetId: w.id, req: { notes: [...melody.map((n, i) => mk(i, n, 0)), ...bass.map((n, i) => mk(100 + i, n, 1))], tempoMap, props, width: Math.round(w.layout.width) } };
}

/** Bản nhạc giả đã dựng (undefined khi chưa dựng xong hoặc dựng lỗi). */
let notationPreview: { widgetId: string; layout: NotationLayout } | undefined, notationJob: Promise<void> | undefined;
/**
 * Dựng bản nhạc giả MỘT lần, tải lười, trong Worker bản nhạc của ứng dụng (không nạp VexFlow lên luồng chính khi mở menu).
 * Không có Worker (node --test, trình duyệt cũ) thì dựng tại chỗ. Không bao giờ ném lỗi.
 */
export function ensureNotationPreview(): Promise<void> {
  return (notationJob ??= (async () => {
    const { widgetId, req } = notationPreviewRequest();
    try {
      if (typeof Worker === 'undefined') throw new Error('no worker');
      const { notationClient } = await import('./notation/notationWorker.ts');
      notationPreview = { widgetId, layout: await notationClient.get(`widget-preview|${JSON.stringify(req.props)}|${req.width}`, req) };
      return;
    } catch { /* thử dựng tại chỗ */ }
    try {
      const { buildNotation } = await import('./notation/buildNotation.ts');
      notationPreview = { widgetId, layout: buildNotation(req) };
    } catch { /* không dựng được: ô Bản nhạc để trống như trước */ }
  })());
}

/** Chờ phông web nạp xong (chữ và khoá nhạc vẽ đúng phông); không có document.fonts thì xong ngay. */
const fontsSettled = (): Promise<unknown> => (typeof document !== 'undefined' && document.fonts ? document.fonts.ready.catch(() => undefined) : Promise.resolve());

/** Ảnh đã có trong bộ đệm (data URL), hoặc undefined. */
export const cachedWidgetPreview = (type: WidgetType, width = WIDGET_PREVIEW_WIDTH): string | undefined => cache.get(widgetPreviewKey(type, width));

/** Dựng (nếu chưa có) và trả ảnh data URL của loại `type`; undefined khi không dựng được. Đồng bộ, vài mili giây mỗi loại. */
export function widgetPreview(type: WidgetType, width = WIDGET_PREVIEW_WIDTH): string | undefined {
  const key = widgetPreviewKey(type, width), hit = cache.get(key);
  if (hit) return hit;
  if (failed.has(key) || typeof document === 'undefined') return undefined;
  // Phông web đang nạp thì chữ sẽ vẽ bằng phông dự phòng: chưa dựng, để lượt sau (không đánh dấu thất bại).
  if (document.fonts && document.fonts.status === 'loading') return undefined;
  try {
    const c = document.createElement('canvas'), ctx = c.getContext('2d');
    if (!ctx) { failed.add(key); return undefined; }
    c.width = width; c.height = Math.round(width * 9 / 16);
    // Bản nhạc dựng ngoài Render Core: chưa có bản dựng giả thì chưa vẽ (lượt sau, sau ensureNotationPreview).
    if (type === 'NOTATION' && !notationPreview) return undefined;
    renderWidgetPreview(type, { ctx: ctx as unknown as RenderCtx, scratch: createScratch() }, width, undefined, type === 'NOTATION' && notationPreview ? { notation: new Map([[notationPreview.widgetId, notationPreview.layout]]) } : {});
    const url = c.toDataURL('image/png');
    cache.set(key, url);
    return url;
  } catch { failed.add(key); return undefined; }
}

/**
 * Dựng lần lượt ảnh của `types` (bỏ qua loại đã có), mỗi lượt một loại rồi `schedule` lượt kế (mặc định setTimeout 0) để giao diện không bị chặn.
 * `onEach(type, url)` gọi sau mỗi ảnh. Trả hàm huỷ (menu đóng giữa chừng thì dừng, ảnh đã dựng vẫn nằm trong bộ đệm).
 */
export function queueWidgetPreviews(types: readonly WidgetType[], onEach: (type: WidgetType, url: string) => void, opts: { width?: number; schedule?: (fn: () => void) => unknown; build?: (type: WidgetType, width: number) => string | undefined | Promise<string | undefined> } = {}): () => void {
  const schedule = opts.schedule ?? ((fn) => setTimeout(fn, 0)), width = opts.width ?? WIDGET_PREVIEW_WIDTH;
  // Mặc định: Bản nhạc chờ bản dựng giả (bất đồng bộ, Worker) rồi mới vẽ; các loại khác vẽ ngay. Phông web đang nạp thì chờ nạp xong rồi vẽ
  // (trước đây widgetPreview trả undefined và hàng đợi bỏ qua luôn loại đó: ô ảnh trống tới lần mở menu sau).
  const fontsLoading = () => typeof document !== 'undefined' && document.fonts?.status === 'loading';
  const build = opts.build ?? ((t: WidgetType, w: number) => (t === 'NOTATION' && !notationPreview ? ensureNotationPreview().then(fontsSettled).then(() => widgetPreview(t, w))
    : fontsLoading() ? fontsSettled().then(() => widgetPreview(t, w)) : widgetPreview(t, w)));
  const todo = types.filter((t) => !cache.get(widgetPreviewKey(t, width)));
  let i = 0, stopped = false;
  const step = () => {
    if (stopped || i >= todo.length) return;
    const t = todo[i++], url = build(t, width);
    if (url && typeof url !== 'string') { void url.then((u) => { if (u && !stopped) onEach(t, u); }).catch(() => {}).finally(() => schedule(step)); return; }
    if (url) onEach(t, url as string);
    schedule(step);
  };
  schedule(step);
  return () => { stopped = true; };
}
