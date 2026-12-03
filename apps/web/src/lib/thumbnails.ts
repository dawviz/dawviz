// Ảnh thu nhỏ cho cột "Video styles": Render Core vẽ một khung nhỏ của dự án đang mở tại mốc cố định (thumbnailTime), có bộ đệm.
// Cùng renderFrame với khung xem trước, nên thấy gì ở ảnh thu nhỏ thì khung video ra thế đó. Không vẽ được (không có canvas) thì trả undefined.
import { buildSceneHud, buildIndex, pianoRollGeometry, createThumbnailCache, DEFAULT_BRIGHTNESS, renderThumbnail, thumbnailKey, type Derived, type NotationLayout, type PianoRollProps, type RenderCtx, type SceneDocument, type TimelineIndex, type UnifiedProjectAST } from '@dawviz/render-core';

import { createScratch } from './scratchCanvas.ts';
import { loadSceneNotation, sceneHasNotation, type NotationFonts, type NotationGetter } from './notation/sceneNotation.ts';

const cache = createThumbnailCache<string>();
/** Khoá dự án cho bộ đệm: đổi tệp hoặc nội dung thì ảnh vẽ lại. */
export const projectKey = (name: string, ast: UnifiedProjectAST) => `${name}|${ast.meta.totalDurationSeconds}|${ast.tracks.length}|${ast.tracks.reduce((n, t) => n + t.notes.length, 0)}`;

/** Phóng 2 lần quanh vạch phát: ảnh nhỏ thấy nốt và chữ rõ thay vì cả khung thu nhỏ. */
export const THUMB_ZOOM = 2;
/** Mọi ảnh thu nhỏ cùng một hình chữ nhật 16:9 dù phong cách là 9:16, 1:1 hay 16:9: cột Video styles giữ nhịp đều (cao/thấp theo tỉ lệ khung sẽ lộn xộn). */
export const THUMB_ASPECT = 9 / 16;
type Pt = { x: number; y: number };
/** Tâm cắt (đơn vị thiết kế) = vạch phát của Piano Roll đầu tiên; không có Piano Roll thì giữa khung. */
export function playheadCenter(scene: SceneDocument): Pt {
  const w = scene.widgets.find((x) => x.type === 'PIANO_ROLL' && x.visible);
  if (!w) return { x: scene.canvas.designWidth / 2, y: scene.canvas.designHeight / 2 };
  const { playX } = pianoRollGeometry(w.properties as PianoRollProps, w.layout.width);
  return { x: w.layout.x + playX, y: w.layout.y + w.layout.height / 2 };
}

/** Chỉ mục dòng thời gian theo dự án: dựng một lần cho mọi ảnh của cùng dự án (đổi dự án thì dựng lại). */
const indexCache = new WeakMap<UnifiedProjectAST, TimelineIndex>();
const indexOf = (ast: UnifiedProjectAST) => { let i = indexCache.get(ast); if (!i) indexCache.set(ast, (i = buildIndex(ast.tracks, ast.meta.totalDurationSeconds))); return i; };

/** Khoá đệm của ảnh có bản nhạc: tách khỏi ảnh chưa có bản nhạc (ảnh tạm vẽ khi bản dựng chưa xong). */
const withNotationKey = (styleId: string) => `${styleId}|notation`;

/**
 * Ảnh thu nhỏ một phong cách (đồng bộ, có bộ đệm). `notation` = bản dựng của các widget Bản nhạc (theo id widget); vắng thì widget Bản nhạc
 * vẽ trống như khung xem trước khi chưa dựng xong. Bản có bản nhạc đệm riêng (khoá khác), nên ảnh tạm không che ảnh đầy đủ.
 */
export function styleThumbnail(styleId: string, scene: SceneDocument, ast: UnifiedProjectAST, pkey: string, width: number, notation?: ReadonlyMap<string, NotationLayout>): string | undefined {
  const key = thumbnailKey(notation ? withNotationKey(styleId) : styleId, pkey, width);
  const hit = cache.get(key); if (hit) return hit;
  if (typeof document === 'undefined') return undefined;
  const H = scene.canvas.designHeight, W = scene.canvas.designWidth;
  const out = document.createElement('canvas'); out.width = Math.round(width); out.height = Math.max(1, Math.round(width * THUMB_ASPECT));
  const octx = out.getContext('2d'); if (!octx) return undefined;
  // Vẽ cả khung ở độ phân giải gấp THUMB_ZOOM rồi cắt cửa sổ cỡ (W/zoom × H/zoom) quanh vạch phát.
  const full = document.createElement('canvas'), fw = Math.round(width * THUMB_ZOOM);
  full.width = fw; full.height = Math.max(1, Math.round(fw * H / W));
  const ctx = full.getContext('2d'); if (!ctx) return undefined;
  const index = indexOf(ast);
  const derived: Derived = { index, brightness: Object.fromEntries(ast.tracks.map((t) => [t.id, { ...DEFAULT_BRIGHTNESS }])), hud: buildSceneHud(scene, ast, index), fontsReady: true, ...(notation?.size ? { notation } : {}) };
  renderThumbnail(scene, derived, ast, { ctx: ctx as unknown as RenderCtx, scratch: createScratch() }, fw);
  const k = full.width / W, c = playheadCenter(scene), cw = out.width, ch = out.height;
  const sx = Math.max(0, Math.min(Math.max(c.x * k - cw / 2, 0), full.width - cw)), sy = Math.max(0, Math.min(Math.max(c.y * k - ch / 2, 0), full.height - ch));
  octx.drawImage(full, sx, sy, Math.min(cw, full.width), Math.min(ch, full.height), 0, 0, Math.min(cw, full.width), Math.min(ch, full.height));
  const url = out.toDataURL('image/png'); cache.set(key, url);
  return url;
}

/** Ảnh có bản nhạc đã có trong bộ đệm chưa (không dựng). */
export const cachedNotationThumbnail = (styleId: string, pkey: string, width: number): string | undefined => cache.get(thumbnailKey(withNotationKey(styleId), pkey, width));

/**
 * Ảnh thu nhỏ có cả bản nhạc (bất đồng bộ). Scene không có widget Bản nhạc thì như styleThumbnail. Có thì dựng bản nhạc qua `get`
 * (Worker của ứng dụng, đệm theo khoá: thuộc tính khắc + dự án + tập track) rồi mới vẽ; dựng lỗi thì trả ảnh không có bản nhạc.
 * `projectId` là khoá dự án cho bản dựng (cùng khoá với khung xem trước thì dùng chung bản đã dựng).
 */
export async function styleThumbnailWithNotation(styleId: string, scene: SceneDocument, ast: UnifiedProjectAST, pkey: string, width: number, get: NotationGetter, projectId = pkey, fonts?: NotationFonts): Promise<string | undefined> {
  if (!sceneHasNotation(scene)) return styleThumbnail(styleId, scene, ast, pkey, width);
  const hit = cachedNotationThumbnail(styleId, pkey, width); if (hit) return hit;
  let notation: Map<string, NotationLayout>;
  try { notation = await loadSceneNotation(scene, ast, indexOf(ast), projectId, get, fonts); } catch { return styleThumbnail(styleId, scene, ast, pkey, width); }
  return styleThumbnail(styleId, scene, ast, pkey, width, notation.size ? notation : undefined);
}
