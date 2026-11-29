// Nạp PSD trong Worker (D-79): mỗi lần nạp một Worker riêng, xong thì tắt (tệp PSD lớn giữ nhiều bộ nhớ). Tạo Worker qua Trusted Types như các Worker khác.
import workerUrl from '../workers/psd.worker.ts?worker&url';
import { trustedWorkerURL } from './trustedTypes.ts';
import { PsdError, type PsdDoc, type PsdMode } from './psdDoc.ts';
import type { PsdIn, PsdOut } from '../workers/psd.worker.ts';

export function readPsdInWorker(bytes: Uint8Array, mode: PsdMode): Promise<PsdDoc> {
  return new Promise((resolve, reject) => {
    const w = new Worker(trustedWorkerURL(workerUrl) as string, { type: 'module' });
    const done = () => w.terminate();
    w.onmessage = (e: MessageEvent<PsdOut>) => { done(); const m = e.data; if (m.ok) resolve(m.doc); else reject(new PsdError(m.code, m.message, m.details)); };
    w.onerror = (e) => { done(); reject(new PsdError('ERR_WORKER_CRASHED', e.message || 'PSD worker crashed')); };
    w.postMessage({ id: 1, bytes, mode } satisfies PsdIn, [bytes.buffer as ArrayBuffer]);
  });
}
