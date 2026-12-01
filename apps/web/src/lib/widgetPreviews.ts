// Ảnh xem trước cho TỪNG loại widget trong menu "Thêm" (T-31): Render Core vẽ widget với dữ liệu mẫu (renderWidgetPreview), bộ đệm theo loại.
// Tải lười: menu mở ngay với tên; ảnh dựng lần lượt sau đó, mỗi lượt một ảnh rồi nhường luồng chính (không làm chậm mở menu). Không vẽ được (không có canvas) thì không có ảnh.
import { createThumbnailCache, renderWidgetPreview, widgetPreviewKey, type RenderCtx, type WidgetType } from '@dawviz/render-core';
import { createScratch } from './scratchCanvas.ts';

/** Bề rộng ảnh (điểm ảnh): gấp đôi ô hiển thị (80 px) cho màn hình mật độ cao. */
export const WIDGET_PREVIEW_WIDTH = 160;
const cache = createThumbnailCache<string>(64);
/** Đã thử mà không dựng được (không canvas…): không thử lại mỗi lần mở menu. */
const failed = new Set<string>();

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
    renderWidgetPreview(type, { ctx: ctx as unknown as RenderCtx, scratch: createScratch() }, width);
    const url = c.toDataURL('image/png');
    cache.set(key, url);
    return url;
  } catch { failed.add(key); return undefined; }
}

/**
 * Dựng lần lượt ảnh của `types` (bỏ qua loại đã có), mỗi lượt một loại rồi `schedule` lượt kế (mặc định setTimeout 0) để giao diện không bị chặn.
 * `onEach(type, url)` gọi sau mỗi ảnh. Trả hàm huỷ (menu đóng giữa chừng thì dừng, ảnh đã dựng vẫn nằm trong bộ đệm).
 */
export function queueWidgetPreviews(types: readonly WidgetType[], onEach: (type: WidgetType, url: string) => void, opts: { width?: number; schedule?: (fn: () => void) => unknown; build?: typeof widgetPreview } = {}): () => void {
  const schedule = opts.schedule ?? ((fn) => setTimeout(fn, 0)), build = opts.build ?? widgetPreview, width = opts.width ?? WIDGET_PREVIEW_WIDTH;
  const todo = types.filter((t) => !cache.get(widgetPreviewKey(t, width)));
  let i = 0, stopped = false;
  const step = () => {
    if (stopped || i >= todo.length) return;
    const t = todo[i++], url = build(t, width);
    if (url) onEach(t, url);
    schedule(step);
  };
  schedule(step);
  return () => { stopped = true; };
}
