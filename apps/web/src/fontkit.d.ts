// Khai báo tối thiểu cho fontkit (không có @types): Worker dựng bản nhạc chỉ dùng create() để đọc đường viền phông SMuFL người dùng (T-94, userFont.ts).
declare module 'fontkit' {
  export function create(buffer: Uint8Array, postscriptName?: string): unknown;
}
