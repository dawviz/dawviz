// Client của Export Worker (T-09): một lần xuất = một Worker; huỷ = gửi cancel rồi chờ Worker báo, quá hạn thì terminate.
// Worker tiêm vào (`makeWorker`) để test; bản thật ở lib/exportWorker.ts (Trusted Types).
import type { ExportIn, ExportJob, ExportOut, FileTarget } from './exportProtocol.ts';
import type { DirTarget } from './pngSequence.ts';
import type { ProgressInfo } from './exportPlan.ts';
import type { ExportReport, ExportStats } from './exportStats.ts';
import { createStallMonitor, FRAME_LIMITS, type StallMonitor, type WatchdogLimits } from './frameWatchdog.ts';

export interface ExportWorkerLike {
  postMessage(msg: ExportIn, transfer?: Transferable[]): void;
  terminate(): void;
  onmessage: ((e: { data: ExportOut }) => void) | null;
  onerror: ((e: unknown) => void) | null;
}
export type ExportResult = { status: 'done'; blob: Blob | null; bytes: number; ms: number; report?: ExportReport } | { status: 'cancelled' };
export class ExportError extends Error {
  /** ERR_EXPORT_STALLED: watchdog thời gian thật (T-30) đã huỷ Worker vì không khung nào hoàn tất trong hạn. */
  readonly code: 'ERR_EXPORT_FAILED' | 'ERR_EXPORT_STALLED';
  constructor(message: string, code: 'ERR_EXPORT_FAILED' | 'ERR_EXPORT_STALLED' = 'ERR_EXPORT_FAILED') { super(message); this.code = code; }
}
export interface ExportHandle {
  result: Promise<ExportResult>;
  cancel(): void;
}

export function startExport(
  job: ExportJob,
  makeWorker: () => ExportWorkerLike,
  opts: { file?: FileTarget; dir?: DirTarget; onProgress?: (p: ProgressInfo, stats?: ExportStats, thumb?: ImageBitmap) => void; cancelGraceMs?: number; /** Ngưỡng watchdog (mặc định FRAME_LIMITS); `false` = tắt. */ watchdog?: Partial<WatchdogLimits> | false } = {},
): ExportHandle {
  const w = makeWorker();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let finish: (r: ExportResult) => void = () => {};
  let dog: StallMonitor | null = null;
  const result = new Promise<ExportResult>((resolve, reject) => {
    const end = () => { dog?.stop(); if (timer) clearTimeout(timer); w.terminate(); };
    // Watchdog (T-30): Worker treo (vẽ/mã hoá không trả về) thì không tự báo được; luồng chính terminate và báo lỗi có mã. Tệp đang ghi dở bị bỏ (không đóng luồng ghi).
    if (opts.watchdog !== false) dog = createStallMonitor((phase, ms) => { end(); reject(new ExportError(`no progress for ${Math.round(ms / 1000)} s (${phase})`, 'ERR_EXPORT_STALLED')); }, { ...FRAME_LIMITS, ...(opts.watchdog || {}) });
    finish = (r) => { end(); resolve(r); };
    w.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'finalizing') dog?.phase('finalize');
      else if (m.type === 'progress') { dog?.beat(); opts.onProgress?.(m.progress, m.stats, m.thumb); }
      else if (m.type === 'done') finish({ status: 'done', blob: m.blob, bytes: m.bytes, ms: m.ms, ...(m.report ? { report: m.report } : {}) });
      else if (m.type === 'cancelled') finish({ status: 'cancelled' });
      else { end(); reject(new ExportError(m.message)); }
    };
    w.onerror = (e) => { end(); reject(new ExportError(e instanceof Error ? e.message : 'worker crashed')); };
  });
  const transfer: Transferable[] = [];
  if (job.audio) transfer.push(...job.audio.channels.map((c) => c.buffer as ArrayBuffer));
  if (job.background) transfer.push(job.background.image as ImageBitmap);
  for (const [, b] of job.images ?? []) transfer.push(b);
  try { w.postMessage({ type: 'start', job, file: opts.file, ...(opts.dir ? { dir: opts.dir } : {}) }, transfer); } catch (e) { w.terminate(); if (timer) clearTimeout(timer); throw e; }
  return {
    result,
    cancel() {
      dog?.stop(); // đã huỷ: bên huỷ có hạn chờ riêng (cancelGraceMs), watchdog không được báo nhầm thành lỗi
      w.postMessage({ type: 'cancel' });
      // Worker đang chờ encoder thì có thể không thấy cờ ngay; quá hạn thì dừng hẳn (đích ghi do Worker đã bị bỏ).
      timer = setTimeout(() => finish({ status: 'cancelled' }), opts.cancelGraceMs ?? 5000);
    },
  };
}
