// Cỡ khung kiểu After Effects (Composition Settings): danh sách cỡ dựng sẵn, khoá tỉ lệ, đổi ngang/dọc, tỉ lệ rút gọn.
// Hàm thuần, không đụng scene; việc ghi vào tài liệu vẫn qua Cmds.setCanvasSize (một bước hoàn tác).

export const FRAME_MIN = 256;
export const FRAME_MAX = 4096;

/** Cỡ dựng sẵn của hộp chọn "Cỡ". `label` là khoá i18n phần mô tả (đi sau "rộng × cao"). */
export const FRAME_PRESETS = [
  { id: 'fhd', width: 1920, height: 1080, label: 'web.editor.framePre.fhd' },
  { id: 'hd', width: 1280, height: 720, label: 'web.editor.framePre.hd' },
  { id: 'uhd', width: 3840, height: 2160, label: 'web.editor.framePre.uhd' },
  { id: 'vertical', width: 1080, height: 1920, label: 'web.editor.framePre.vertical' },
  { id: 'square', width: 1080, height: 1080, label: 'web.editor.framePre.square' },
  { id: 'portrait45', width: 1080, height: 1350, label: 'web.editor.framePre.portrait45' },
  { id: 'portrait34', width: 1080, height: 1440, label: 'web.editor.framePre.portrait34' },
  { id: 'ultrawide', width: 2560, height: 1080, label: 'web.editor.framePre.ultrawide' },
] as const;

/** Mã Preset khớp đúng cỡ; không khớp cái nào thì 'custom'. */
export const matchFramePreset = (w: number, h: number): string => FRAME_PRESETS.find((p) => p.width === w && p.height === h)?.id ?? 'custom';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Tỉ lệ rút gọn, vd. 1920×1080 → "16:9". Tỉ lệ lẻ (số hạng > 32, vd. 1366×768) thì ghi dạng thập phân "1.78:1". */
export function frameRatioLabel(w: number, h: number): string {
  if (!(w > 0) || !(h > 0)) return '';
  const g = gcd(Math.round(w), Math.round(h)), a = Math.round(w) / g, b = Math.round(h) / g;
  return a <= 32 && b <= 32 ? `${a}:${b}` : `${(w / h).toFixed(2)}:1`;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Đổi một cạnh (`edge`) sang `value` và giữ tỉ lệ hiện tại (w/h). Cạnh còn lại làm tròn; nếu vượt 256–4096 thì kẹp cạnh vừa gõ
 * về khoảng còn giữ được tỉ lệ (thay vì bẻ tỉ lệ). Tỉ lệ cực đoan tới mức không có khoảng nào hợp lệ thì kẹp từng cạnh.
 */
export function lockedFrameSize(w: number, h: number, edge: 'w' | 'h', value: number): [number, number] {
  const v = Number.isFinite(value) ? value : (edge === 'w' ? w : h);
  const ratio = w / h;
  if (edge === 'w') {
    const lo = Math.max(FRAME_MIN, FRAME_MIN * ratio), hi = Math.min(FRAME_MAX, FRAME_MAX * ratio);
    if (lo > hi) return [clamp(Math.round(v), FRAME_MIN, FRAME_MAX), h];
    const nw = Math.round(clamp(v, Math.ceil(lo), Math.floor(hi)));
    return [nw, clamp(Math.round(nw / ratio), FRAME_MIN, FRAME_MAX)];
  }
  const lo = Math.max(FRAME_MIN, FRAME_MIN / ratio), hi = Math.min(FRAME_MAX, FRAME_MAX / ratio);
  if (lo > hi) return [w, clamp(Math.round(v), FRAME_MIN, FRAME_MAX)];
  const nh = Math.round(clamp(v, Math.ceil(lo), Math.floor(hi)));
  return [clamp(Math.round(nh * ratio), FRAME_MIN, FRAME_MAX), nh];
}

/** Đổi ngang/dọc: hoán rộng và cao (kẹp 256–4096 cho chắc). */
export const swapFrameSize = (w: number, h: number): [number, number] => [clamp(h, FRAME_MIN, FRAME_MAX), clamp(w, FRAME_MIN, FRAME_MAX)];
