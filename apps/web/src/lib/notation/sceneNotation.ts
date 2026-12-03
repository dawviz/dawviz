// Yêu cầu dựng bản nhạc cho mọi widget Bản nhạc của một scene (D-63): dùng chung cho khung xem trước (useNotation) và ảnh xem trước
// (ảnh thu nhỏ cột Phong cách video, thẻ Thư viện). Module NHẸ: không React, không Worker, không VexFlow, nên chạy được trong node --test.
import { flattenScene, tracksFor, type NotationLayout, type NotationProps, type SceneDocument, type TimelineIndex, type UnifiedProjectAST, type WidgetSpec } from '@dawviz/render-core';
import { notationKey, type NotationRequest } from './key.ts';

/** Yêu cầu dựng cho một widget (thuần: test được). */
export function notationRequestFor(w: WidgetSpec<NotationProps>, ast: UnifiedProjectAST, index: TimelineIndex): { tracks: number[]; req: NotationRequest } {
  const tis = tracksFor(w, index).filter((ti) => ti.track.isVisible && !ti.notes.every((n) => n.channel === 9)); // bỏ track trống (kênh 10)
  const notes = tis.flatMap((ti) => ti.notes.map((n) => ({ id: n.id, pitch: n.pitch, startTick: n.startTick, endTick: n.endTick, startTimeSeconds: n.startTimeSeconds, endTimeSeconds: n.endTimeSeconds, velocity: n.velocity, track: ti.track.index })));
  const p = w.properties;
  return { tracks: tis.map((ti) => ti.track.index), req: { notes, tempoMap: ast.tempoMap, props: { division: p.division, triplets: p.triplets, simplify: p.simplify, splitPitch: p.splitPitch, voices: p.voices, keyMode: p.keyMode, keyFifths: p.keyFifths, keyMinor: p.keyMinor, layoutMode: p.layoutMode, scrollSpeed: p.scrollSpeed, scrollStretch: p.scrollStretch, barsPerSystem: p.barsPerSystem, systemsPerPage: p.systemsPerPage, musicFont: p.musicFont, measureNumbers: p.measureNumbers, measureNumberSize: p.measureNumberSize, tempoMark: p.tempoMark } } };
}

export interface NotationJob { id: string; key: string; req: NotationRequest }

/**
 * Việc dựng của mọi widget Bản nhạc trong scene `flat` (đã trải precomp). Khoá = (dự án + tempo, tập track, thuộc tính khắc):
 * cùng khoá thì dùng chung bản dựng, nên ảnh xem trước của phong cách đang dùng không dựng lại lần nữa.
 */
export function notationJobs(flat: SceneDocument, ast: UnifiedProjectAST, index: TimelineIndex, projectId: string): NotationJob[] {
  const tempoSig = JSON.stringify(ast.tempoMap.map((p) => [p.tick, p.bpm, p.timeSigNumerator, p.timeSigDenominator]));
  return flat.widgets.filter((w): w is WidgetSpec<NotationProps> => w.type === 'NOTATION').map((w) => {
    const { tracks, req } = notationRequestFor(w, ast, index);
    return { id: w.id, key: notationKey(projectId + '|' + tempoSig, tracks, w.properties), req };
  });
}

/** Scene (kể cả precomp) có widget Bản nhạc đang hiện không: có thì ảnh xem trước cần bản dựng mới thấy bản nhạc. */
export const sceneHasNotation = (scene: SceneDocument): boolean => flattenScene(scene).widgets.some((w) => w.type === 'NOTATION' && w.visible);

/** Hàm lấy bản dựng theo khoá (notationClient.get: Worker, bộ đệm theo khoá). Tiêm vào để test. */
export type NotationGetter = (key: string, req: NotationRequest) => Promise<NotationLayout>;

/** Dựng (hoặc lấy từ bộ đệm của getter) bản nhạc cho mọi widget Bản nhạc của scene; widget dựng lỗi thì bỏ qua (vẽ trống như khung xem trước). */
export async function loadSceneNotation(scene: SceneDocument, ast: UnifiedProjectAST, index: TimelineIndex, projectId: string, get: NotationGetter): Promise<Map<string, NotationLayout>> {
  const jobs = notationJobs(flattenScene(scene), ast, index, projectId);
  const out = new Map<string, NotationLayout>();
  const got = await Promise.all(jobs.map((j) => get(j.key, j.req).then((l) => l, () => undefined)));
  jobs.forEach((j, i) => { const l = got[i]; if (l) out.set(j.id, l); });
  return out;
}
