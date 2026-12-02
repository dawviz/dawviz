// Bộ đọc Adobe Swatch Exchange (.ase) cho bảng màu track (T-49, REQ-UI-11). Hàm thuần nhận Uint8Array, không gọi mạng.
// Bố cục (big-endian): "ASEF", bản (u16, u16), số khối (u32); mỗi khối: kiểu (u16), độ dài dữ liệu (u32), dữ liệu.
// 0xC001 bắt đầu nhóm (tên UTF-16BE), 0xC002 kết thúc nhóm, 0x0001 là một màu: tên, mô hình 4 byte, các số float32, kiểu màu (i16).
import { toHex } from './color.ts';
import { MAX_PALETTE_COLORS, MAX_PALETTE_NAME, type PaletteParse } from './palette.ts';

export class AseError extends Error { constructor(message: string) { super(message); this.name = 'AseError'; } }

const clamp01 = (x: number): number => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
const to255 = (x: number): number => Math.round(clamp01(x) * 255);

/** CMYK → RGB bằng công thức đơn giản r = (1-c)(1-k): chỉ là XẤP XỈ, không dùng hồ sơ màu ICC nên màu in thật sẽ khác. */
export function cmykToRgb(c: number, m: number, y: number, k: number): [number, number, number] {
  const kk = 1 - clamp01(k);
  return [to255((1 - clamp01(c)) * kk), to255((1 - clamp01(m)) * kk), to255((1 - clamp01(y)) * kk)];
}

/** CIE LAB (D50, L 0–100) → XYZ D50 → sRGB (ma trận sRGB đã thích nghi D50, Lindbloom), cắt về gam sRGB. */
export function labToRgb(L: number, a: number, b: number): [number, number, number] {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const e = 216 / 24389, k = 24389 / 27;
  const inv = (f: number): number => (f ** 3 > e ? f ** 3 : (116 * f - 16) / k);
  const X = 0.96422 * inv(fx), Y = L > k * e ? ((L + 16) / 116) ** 3 : L / k, Z = 0.82521 * inv(fz);
  const lin = [3.1338561 * X - 1.6168667 * Y - 0.4906146 * Z, -0.9787684 * X + 1.9161415 * Y + 0.033454 * Z, 0.0719453 * X - 0.2289914 * Y + 1.4052427 * Z];
  const g = lin.map((v) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; });
  return [to255(g[0]), to255(g[1]), to255(g[2])];
}

/** Đọc tệp .ase. Ném AseError nếu không phải ASE (thiếu chữ ký "ASEF" hoặc bản khác 1.0); mục hỏng chỉ tăng skipped. */
export function parseAse(bytes: Uint8Array): PaletteParse {
  if (bytes.length < 12 || bytes[0] !== 0x41 || bytes[1] !== 0x53 || bytes[2] !== 0x45 || bytes[3] !== 0x46) throw new AseError('not an ASE file');
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint16(4) !== 1) throw new AseError('unsupported ASE version');
  const count = dv.getUint32(8);
  const colors: string[] = [];
  let name: string | undefined, skipped = 0, pos = 12;

  const readName = (o: number, end: number): { text: string; next: number } | null => {
    if (o + 2 > end) return null;
    const n = dv.getUint16(o), next = o + 2 + n * 2;
    if (next > end) return null;
    let s = '';
    for (let i = 0; i < n; i++) { const ch = dv.getUint16(o + 2 + i * 2); if (ch) s += String.fromCharCode(ch); }
    return { text: s, next };
  };

  for (let i = 0; i < count; i++) {
    if (pos + 6 > bytes.length) { skipped += count - i; break; } // cắt cụt: các khối còn lại đều mất
    const type = dv.getUint16(pos), len = dv.getUint32(pos + 2), start = pos + 6, end = start + len;
    if (end > bytes.length) { skipped += count - i; break; }
    pos = end;
    if (type === 0xc002) continue;
    if (type === 0xc001) {
      const nm = readName(start, end);
      if (nm && name === undefined && nm.text.trim()) name = nm.text.trim();
      continue;
    }
    if (type !== 0x0001) { skipped++; continue; }
    const nm = readName(start, end);
    if (!nm || nm.next + 4 > end) { skipped++; continue; }
    const model = String.fromCharCode(bytes[nm.next], bytes[nm.next + 1], bytes[nm.next + 2], bytes[nm.next + 3]);
    const n = model === 'RGB ' || model === 'LAB ' ? 3 : model === 'CMYK' ? 4 : model === 'Gray' ? 1 : 0;
    if (!n || nm.next + 4 + n * 4 > end) { skipped++; continue; }
    const v = Array.from({ length: n }, (_, j) => dv.getFloat32(nm.next + 4 + j * 4));
    if (v.some((x) => !Number.isFinite(x))) { skipped++; continue; }
    let rgb: [number, number, number];
    if (model === 'RGB ') rgb = [to255(v[0]), to255(v[1]), to255(v[2])];
    else if (model === 'Gray') rgb = [to255(v[0]), to255(v[0]), to255(v[0])];
    else if (model === 'CMYK') rgb = cmykToRgb(v[0], v[1], v[2], v[3]);
    else rgb = labToRgb(v[0] * 100, v[1], v[2]); // ASE lưu L trong 0–1
    colors.push(toHex({ r: rgb[0], g: rgb[1], b: rgb[2], a: 1 }));
  }
  if (colors.length > MAX_PALETTE_COLORS) { skipped += colors.length - MAX_PALETTE_COLORS; colors.length = MAX_PALETTE_COLORS; }
  return { format: 'ase', name: name?.slice(0, MAX_PALETTE_NAME), colors, skipped };
}
