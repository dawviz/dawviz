// Phông SMuFL của người dùng cho widget Bản nhạc (T-94, SPIKE-4 §8): đọc đường viền glyph từ tệp phông trong tài nguyên phiên (T-21)
// bằng fontkit (chỉ trong Worker dựng bản nhạc, nạp khi cần), đổi sang cùng định dạng bảng glyph sinh sẵn (notationFonts.generated.ts) rồi
// đăng ký vào bảng đó. Bản dựng (NotationLayout) mang đường viền đã đổi, nên Render Core và Export Worker không cần chính tệp phông.
// Số đo dàn trang (độ dày gạch nối móc, khoảng cách…) của VexFlow không đọc metadata SMuFL: luôn theo mặc định Bravura (có cảnh báo).
import { NOTATION_FONTS, type FontRec, type GlyphRec } from './notationFonts.generated.ts';

export type UserFontErrorCode = 'ERR_NOTATION_FONT_DECODE' | 'ERR_NOTATION_FONT_NOT_SMUFL';
export class UserFontError extends Error {
  code: UserFontErrorCode; details?: Record<string, unknown>;
  constructor(code: UserFontErrorCode, message: string, details?: Record<string, unknown>) { super(code); this.name = 'UserFontError'; this.code = code; this.details = details; void message; }
}

/** Glyph SMuFL tối thiểu để vẽ một bản nhạc: đầu nốt đen/trắng/tròn, khoá Sol/Fa, lặng đen, thăng, giáng, cờ móc đơn. */
export const SMUFL_REQUIRED: Readonly<Record<string, number>> = Object.freeze({
  noteheadBlack: 0xe0a4, noteheadHalf: 0xe0a3, noteheadWhole: 0xe0a2, gClef: 0xe050, fClef: 0xe062,
  restQuarter: 0xe4e5, accidentalSharp: 0xe262, accidentalFlat: 0xe260, flag8thUp: 0xe240,
});

/** Mã glyph nhạc mà engraver có thể vẽ: đúng tập con của Bravura trong bảng sinh sẵn. */
export const smuflCodepoints = (): number[] => Object.keys(NOTATION_FONTS.Bravura.glyphs).map(Number);

/** Họ phông nội bộ của một tài nguyên (`sha256:<hex>` → `User-<16 hex>`). */
export const userFontFamily = (assetId: string): string => `User-${assetId.replace(/^sha256:/, '').slice(0, 16)}`;

/** Phần của fontkit mà hàm cần (tiêm vào để test không phụ thuộc cách nạp). */
export interface FontkitLike { create(buf: Uint8Array): unknown }
interface FkGlyph { advanceWidth: number; bbox: { minX: number; minY: number; maxX: number; maxY: number }; path: { commands: { command: string; args: number[] }[] } }
interface FkFont { unitsPerEm: number; ascent: number; descent: number; hasGlyphForCodePoint(cp: number): boolean; glyphForCodePoint(cp: number): FkGlyph; fonts?: FkFont[] }

const OP: Record<string, number> = { moveTo: 0, lineTo: 1, bezierCurveTo: 2, quadraticCurveTo: 3, closePath: 4 };

export interface UserFontResult { family: string; rec: FontRec; missing: number[] }
/**
 * Đọc tệp phông và đổi sang bảng glyph (nghìn em, y xuống dưới, như scripts/gen-notation-fonts.mjs). Ném UserFontError:
 * ERR_NOTATION_FONT_DECODE = không đọc được tệp; ERR_NOTATION_FONT_NOT_SMUFL = thiếu glyph SMuFL tối thiểu (`details.missing` = tên glyph).
 * `missing` = mã glyph engraver có thể dùng nhưng phông không có (sẽ lấy từ Bravura).
 */
export function readUserFont(fk: FontkitLike, assetId: string, bytes: Uint8Array): UserFontResult {
  let font: FkFont;
  try {
    const f = fk.create(bytes) as FkFont | null;
    font = (f && Array.isArray(f.fonts) && f.fonts.length ? f.fonts[0] : f) as FkFont;
    if (!font || typeof font.glyphForCodePoint !== 'function' || !(font.unitsPerEm > 0)) throw new Error('not a font');
  } catch { throw new UserFontError('ERR_NOTATION_FONT_DECODE', 'cannot read font', { asset: assetId }); }
  const lack = Object.entries(SMUFL_REQUIRED).filter(([, cp]) => !font.hasGlyphForCodePoint(cp)).map(([n]) => n);
  if (lack.length) throw new UserFontError('ERR_NOTATION_FONT_NOT_SMUFL', 'not a SMuFL font', { asset: assetId, missing: lack });
  const u = font.unitsPerEm, q = (n: number) => Math.round((n / u) * 1000);
  const glyphs: Record<number, GlyphRec> = {}, missing: number[] = [];
  for (const cp of smuflCodepoints()) {
    if (!font.hasGlyphForCodePoint(cp)) { missing.push(cp); continue; }
    try {
      const g = font.glyphForCodePoint(cp), bb = g.bbox, d: number[] = [];
      for (const c of g.path.commands) {
        const op = OP[c.command];
        if (op === undefined) continue;
        d.push(op);
        for (let i = 0; i < c.args.length; i += 2) d.push(q(c.args[i]), -q(c.args[i + 1]));
      }
      const empty = !isFinite(bb.minX) || bb.maxX <= bb.minX;
      glyphs[cp] = [q(g.advanceWidth), empty ? 0 : q(bb.minX), empty ? 0 : q(bb.minY), empty ? 0 : q(bb.maxX), empty ? 0 : q(bb.maxY), d];
    } catch { missing.push(cp); }
  }
  return { family: userFontFamily(assetId), rec: { asc: q(font.ascent), desc: q(-font.descent), glyphs }, missing };
}

/** Đăng ký phông vào bảng glyph (engraver đo và vẽ bằng bảng này). Gọi lại với cùng họ thì ghi đè. */
export function registerUserFont(r: UserFontResult): void { NOTATION_FONTS[r.family] = r.rec; }
