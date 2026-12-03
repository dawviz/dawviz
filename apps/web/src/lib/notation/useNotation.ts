// Hook dựng bản nhạc cho mọi widget Bản nhạc của scene (D-63). Dựng lại chỉ khi đổi thứ ảnh hưởng bản dựng
// (dự án, tempo, tập track, thuộc tính NOTATION_ENGRAVE_KEYS); đổi màu/phóng to/nét tay chỉ vẽ lại. Giữ bản cũ tới khi bản mới xong.
import { createContext, useEffect, useMemo, useState } from 'react';
import type { NotationLayout, SceneDocument, TimelineIndex, UnifiedProjectAST } from '@dawviz/render-core';
import { notationClient } from './notationWorker.ts';
import { notationJobs, runNotationJob, type NotationFonts } from './sceneNotation.ts';

export { notationRequestFor, type NotationFonts } from './sceneNotation.ts';

export interface NotationState { layouts: ReadonlyMap<string, NotationLayout>; busy: ReadonlySet<string>; errors: ReadonlyMap<string, string> }
/** Trạng thái dựng cho mục Thiết lập của widget Bản nhạc (đang viết, lỗi, số trang, cảnh báo). */
export const NotationStatusContext = createContext<NotationState | null>(null);

export function useNotation(scene: SceneDocument, ast: UnifiedProjectAST | null, index: TimelineIndex | null, projectId: string, fonts?: NotationFonts): NotationState {
  const jobs = useMemo(() => {
    if (!ast || !index) return [];
    return notationJobs(scene, ast, index, projectId, fonts?.ids);
  }, [scene.widgets, ast, index, projectId, fonts?.ids]); // eslint-disable-line react-hooks/exhaustive-deps
  const sig = jobs.map((j) => j.id + '=' + j.key).join('\n');
  const [done, setDone] = useState<ReadonlyMap<string, { key: string; layout: NotationLayout }>>(new Map());
  const [errors, setErrors] = useState<ReadonlyMap<string, string>>(new Map());
  useEffect(() => {
    let live = true;
    for (const j of jobs) {
      runNotationJob(j, notationClient.get, fonts).then(
        (layout) => { if (live) { setDone((m) => new Map(m).set(j.id, { key: j.key, layout })); setErrors((m) => { if (!m.has(j.id)) return m; const n = new Map(m); n.delete(j.id); return n; }); } },
        (e: Error) => { if (live) setErrors((m) => new Map(m).set(j.id, e.message)); },
      );
    }
    return () => { live = false; };
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(() => {
    const layouts = new Map<string, NotationLayout>(), busy = new Set<string>();
    for (const j of jobs) {
      const d = done.get(j.id);
      if (d) layouts.set(j.id, d.layout);
      if (!d || d.key !== j.key) busy.add(j.id);
    }
    return { layouts, busy, errors };
  }, [jobs, done, errors]);
}
