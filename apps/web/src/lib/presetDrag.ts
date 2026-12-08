// Kéo ô phong cách / preset của tôi (VideoStyles) thả lên thanh cảnh (Timeline lớp, dải Cảnh ở thẻ Xem trước): D-86 mục 5, T-168/T-167.
/** Loại dữ liệu kéo của một ô phong cách; giá trị là `style:<id>` (phong cách dựng sẵn) hoặc `user:<id>` (preset của tôi). */
export const PRESET_MIME = 'text/x-dawviz-preset';
export type PresetKind = 'style' | 'user';
export const presetPayload = (kind: PresetKind, id: string): string => `${kind}:${id}`;
export function parsePresetPayload(s: string): { kind: PresetKind; id: string } | null {
  const i = s.indexOf(':'), kind = s.slice(0, i), id = s.slice(i + 1);
  return i > 0 && id && (kind === 'style' || kind === 'user') ? { kind, id } : null;
}
/** Sự kiện kéo đang mang một ô phong cách (dùng ở dragover, khi chưa đọc được dữ liệu). */
export const carriesPreset = (e: { dataTransfer: Pick<DataTransfer, 'types'> | null }): boolean => !!e.dataTransfer && [...e.dataTransfer.types].includes(PRESET_MIME);
