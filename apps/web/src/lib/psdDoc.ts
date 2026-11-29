// Kiểu dữ liệu, giới hạn và lỗi của bộ nạp PSD (D-79), tách khỏi lib/psdRead.ts để giao diện dùng mà không kéo ag-psd vào gói chính
// (ag-psd chỉ nằm trong gói của psd.worker).
export interface PsdBox { left: number; top: number; right: number; bottom: number }
export interface PsdNode {
  name: string; hidden: boolean; opacity: number; blend: string; clipping: boolean;
  kind: 'pixel' | 'group' | 'adjustment' | 'empty';
  box?: PsdBox;
  /** Chỉ số ảnh trong `PsdDoc.images`. */
  image?: number;
  /** Mặt nạ điểm ảnh, đã trải ra trùng hộp của lớp (ngoài phần mặt nạ lấy màu mặc định): ảnh xám đục, sáng = hiện. */
  mask?: { image: number; box: PsdBox };
  /** Tên các hiệu ứng lớp đang bật (bóng đổ, phát sáng…): không vẽ lại được. */
  effects: string[];
  text: boolean;
  children?: PsdNode[];
}
export interface PsdImage { name: string; bytes: Uint8Array; width: number; height: number }
export interface PsdDoc { width: number; height: number; nodes: PsdNode[]; images: PsdImage[]; composite?: number; warnings: { code: string; details?: Record<string, unknown> }[] }
export type PsdMode = 'layers' | 'flat';
/** Ảnh RGBA 8 bit → bytes PNG. */
export type Encode = (data: Uint8ClampedArray, width: number, height: number) => Promise<Uint8Array>;

export const PSD_LIMITS = Object.freeze({ maxBytes: 200 * 1024 * 1024, maxLayers: 512, maxEdge: 8192 });
export class PsdError extends Error {
  code: string; details?: Record<string, unknown>;
  constructor(code: string, message: string, details?: Record<string, unknown>) { super(message); this.code = code; this.details = details; }
}

/** Chữ ký `8BPS`, phiên bản 1 (PSD). Phiên bản 2 là PSB (tệp lớn): chưa nhận. */
export function checkHeader(b: Uint8Array): void {
  if (b.length < 26 || b[0] !== 0x38 || b[1] !== 0x42 || b[2] !== 0x50 || b[3] !== 0x53) throw new PsdError('ERR_PSD_INVALID', 'not a PSD file');
  const ver = (b[4] << 8) | b[5];
  if (ver === 2) throw new PsdError('ERR_PSD_UNSUPPORTED', 'PSB (large document) is not supported', { version: ver });
  if (ver !== 1) throw new PsdError('ERR_PSD_INVALID', 'unknown PSD version', { version: ver });
  if (b.length > PSD_LIMITS.maxBytes) throw new PsdError('ERR_PSD_TOO_LARGE', 'PSD file too large', { size: b.length, max: PSD_LIMITS.maxBytes });
}

export type Pixels = { width: number; height: number; data: ArrayLike<number> };
/** Điểm ảnh 8/16/32 bit của ag-psd → RGBA 8 bit. */
export function to8bit(p: Pixels): Uint8ClampedArray {
  if (p.data instanceof Uint8ClampedArray) return p.data;
  const out = new Uint8ClampedArray(p.width * p.height * 4), d = p.data;
  if (p.data instanceof Uint16Array) for (let i = 0; i < out.length; i++) out[i] = d[i] >> 8;
  else if (p.data instanceof Float32Array) for (let i = 0; i < out.length; i++) out[i] = Math.round(Math.min(1, Math.max(0, d[i])) * 255);
  else for (let i = 0; i < out.length; i++) out[i] = d[i];
  return out;
}

