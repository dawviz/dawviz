// Ảnh xem trước của gói preset (T-31) ở phía ứng dụng web: Render Core vẽ (renderPackPreview) lên canvas rồi mã hoá PNG.
// Dùng ở ba nơi: "Chia sẻ thành preset…" (nhúng preview.png vào gói), hộp xem trước trước khi áp gói (gói thiếu ảnh thì dựng tại chỗ),
// và thư viện easing. Không vẽ được (không có canvas: jsdom, trình duyệt cũ) thì trả undefined; gói vẫn đóng được, hộp vẫn hiện tóm tắt.
import { PACK_PREVIEW_BOX, packPreviewScene, packPreviewSize, previewDerived, previewSampleAst, renderPackPreview, type Derived, type PackPreviewKind, type RenderCtx, type UnifiedProjectAST } from '@dawviz/render-core';
import { loadSceneNotation, sceneHasNotation, type NotationGetter } from './notation/sceneNotation.ts';
import { PRESET_PREVIEW_LIMITS, type PresetPayload } from './presetPack.ts';
import { createScratch } from './scratchCanvas.ts';

/** Dữ liệu dự án đang mở để vẽ ảnh của loại scene (khung thật của bài). Thiếu thì dùng bài mẫu của Render Core. */
export interface PackPreviewSource { ast?: UnifiedProjectAST | null; derived?: Derived | null }

/** Loại + dữ liệu đưa vào Render Core cho một nội dung gói. */
export function previewInput(p: PresetPayload): { kind: PackPreviewKind; data: unknown } {
  switch (p.kind) {
    case 'scene': return { kind: 'scene', data: p.scene };
    case 'note-style': return { kind: 'note-style', data: p.style };
    case 'easing': return { kind: 'easing', data: p.bezier };
    case 'particle': return { kind: 'particle', data: p.properties };
    case 'note-transition': return { kind: 'note-transition', data: p.transition };
  }
}

/** Data URL PNG của ảnh xem trước (320×180 hoặc vừa khít khung đó), hoặc undefined khi không vẽ được. Chờ phông web nạp xong là việc của nơi gọi (`await fontsReady()`). */
export function packPreviewDataUrl(payload: PresetPayload, src: PackPreviewSource = {}): string | undefined {
  if (typeof document === 'undefined') return undefined;
  try {
    const { kind, data } = previewInput(payload), size = packPreviewSize(packPreviewScene(kind, data), PACK_PREVIEW_BOX);
    const c = document.createElement('canvas'); c.width = size.width; c.height = size.height;
    const ctx = c.getContext('2d'); if (!ctx) return undefined;
    renderPackPreview(kind, data, { ctx: ctx as unknown as RenderCtx, scratch: createScratch() }, { ast: src.ast ?? undefined, derived: src.derived ?? undefined });
    return c.toDataURL('image/png');
  } catch { return undefined; }
}

/** Gói scene có widget Bản nhạc đang hiện: ảnh dựng tại chỗ cần bản dựng bản nhạc (bất đồng bộ) mới thấy bản nhạc. */
export const packNeedsNotation = (p: PresetPayload): boolean => p.kind === 'scene' && sceneHasNotation(p.scene);

/**
 * Như packPreviewDataUrl nhưng gói scene có Bản nhạc thì dựng bản nhạc trên bài mẫu qua `get` (Worker của ứng dụng) rồi mới vẽ.
 * Dựng lỗi thì trả ảnh không có bản nhạc. Gói khác: như packPreviewDataUrl.
 */
export async function packPreviewDataUrlWithNotation(payload: PresetPayload, get: NotationGetter): Promise<string | undefined> {
  if (payload.kind !== 'scene' || !packNeedsNotation(payload)) return packPreviewDataUrl(payload);
  try {
    const ast = previewSampleAst(), derived = previewDerived(payload.scene, ast);
    const notation = await loadSceneNotation(payload.scene, ast, derived.index, 'pack-sample', get);
    return packPreviewDataUrl(payload, { ast, derived: notation.size ? { ...derived, notation } : derived });
  } catch { return packPreviewDataUrl(payload); }
}

/** Giải data URL PNG thành byte (undefined nếu không phải data URL base64). */
export function bytesOfDataUrl(url: string | undefined): Uint8Array | undefined {
  const m = url && /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(url);
  if (!m) return undefined;
  const bin = atob(m[1]), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
/** Byte PNG → data URL để hiện trong <img>. */
export function dataUrlOfBytes(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000) as unknown as number[]);
  return `data:image/png;base64,${btoa(s)}`;
}

/** Ảnh PNG để nhúng vào gói (chờ phông xong rồi mới vẽ). undefined = không dựng được: gói đóng không kèm ảnh. */
export async function packPreviewPng(payload: PresetPayload, src: PackPreviewSource = {}): Promise<Uint8Array | undefined> {
  try { await (typeof document !== 'undefined' ? document.fonts?.ready : undefined); } catch { /* bỏ qua: vẽ bằng phông dự phòng */ }
  const b = bytesOfDataUrl(packPreviewDataUrl(payload, src));
  return b && b.length <= PRESET_PREVIEW_LIMITS.maxBytes ? b : undefined; // quá cỡ thì gói không kèm ảnh, không làm hỏng việc chia sẻ
}
