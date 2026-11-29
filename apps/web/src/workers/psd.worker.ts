// Worker nạp PSD (D-79): ag-psd đọc tệp và từng lớp được mã hoá PNG bằng OffscreenCanvas, ngoài luồng giao diện. Một yêu cầu một lần trả lời.
// ag-psd chỉ nằm trong gói của Worker này (tải khi người dùng nạp PSD lần đầu), không vào gói chính.
import { readPsdDoc, type Encode, type PsdDoc, type PsdMode } from '../lib/psdRead.ts';

export type PsdIn = { id: number; bytes: Uint8Array; mode: PsdMode };
export type PsdOut = { id: number; ok: true; doc: PsdDoc } | { id: number; ok: false; code: string; message: string; details?: Record<string, unknown> };

const encode: Encode = async (data, w, h) => {
  const c = new OffscreenCanvas(w, h), g = c.getContext('2d');
  if (!g) throw new Error('2D context unavailable');
  g.putImageData(new ImageData(new Uint8ClampedArray(data), w, h), 0, 0);
  return new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer());
};

self.onmessage = async (e: MessageEvent<PsdIn>) => {
  const { id, bytes, mode } = e.data, post = (m: PsdOut, t: Transferable[] = []) => (self as unknown as Worker).postMessage(m, t);
  try {
    const doc = await readPsdDoc(bytes, mode, encode);
    post({ id, ok: true, doc }, doc.images.map((i) => i.bytes.buffer as ArrayBuffer));
  } catch (err) {
    const x = err as { code?: string; message?: string; details?: Record<string, unknown> };
    post({ id, ok: false, code: x.code ?? 'ERR_PSD_INVALID', message: x.message ?? String(err), ...(x.details ? { details: x.details } : {}) });
  }
};
