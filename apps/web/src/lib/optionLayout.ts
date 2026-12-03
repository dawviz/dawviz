// Quy tắc bày một nhóm lựa chọn (2026-12-03, sửa chữ bị tràn ở ô lựa chọn): hàm thuần, không DOM; `OptionField` đo rồi gọi các hàm này.
// 1. Nhóm nút chọn (`.seg`) có hơn SEG_MAX lựa chọn, hoặc bề rộng tự nhiên (mọi nhãn trên một dòng) lớn hơn chỗ có, thì đổi sang ô thả xuống.
// 2. Ô thả xuống có nhãn lựa chọn dài hơn ô ở cạnh nhãn thì đưa nhãn lên trên và cho ô chiếm cả hàng, không cắt chữ.

/** Nhóm nút chọn tối đa bấy nhiêu lựa chọn; nhiều hơn thì luôn là ô thả xuống. */
export const SEG_MAX = 4;
/** Bề rộng tối đa của ô thả xuống đứng cạnh nhãn (9,5 rem, như lưới dòng thông số). */
export const SELECT_INLINE_REM = 9.5;

export type OptionMode = 'seg' | 'select';

/** Kiểu bày nhóm lựa chọn. `natural`: bề rộng nhóm nút khi mọi nhãn nằm trên một dòng và các ô rộng bằng nhau (số ô × ô rộng nhất); `avail`: bề rộng hàng. Chưa đo được (0) thì giữ nhóm nút. */
export function optionMode(count: number, natural: number, avail: number): OptionMode {
  if (count > SEG_MAX) return 'select';
  return avail > 0 && natural > avail + 0.5 ? 'select' : 'seg';
}

/** Bề rộng ô thả xuống khi đứng cạnh nhãn: lưới `1fr · 1.5rem · minmax(0, 9.5rem)`, khoảng cách 0,5 rem, nhãn giữ tối thiểu 4 rem. */
export function inlineSelectWidth(rowWidth: number, rem = 16): number {
  return Math.max(0, Math.min(SELECT_INLINE_REM * rem, rowWidth - 1.5 * rem - 2 * 0.5 * rem - 4 * rem));
}

/** Ô thả xuống có phải xếp nhãn lên trên không: nhãn lựa chọn dài nhất cộng phần đệm và mũi tên (`chrome`) không vừa ô cạnh nhãn. Chưa đo được thì không. */
export function selectStacked(longestText: number, chrome: number, rowWidth: number, rem = 16): boolean {
  if (rowWidth <= 0 || longestText <= 0) return false;
  return longestText + chrome > inlineSelectWidth(rowWidth, rem) + 0.5;
}

/** Khoá i18n của dòng giải thích một lựa chọn: `web.ws.ptShape.` + `BOKEH` → `web.ws.hint.ptShape.BOKEH`; tiền tố khác: `<tiền tố>hint.<giá trị>`. */
export function optionHintKey(prefix: string, value: string | number): string {
  return prefix.startsWith('web.ws.') ? `web.ws.hint.${prefix.slice('web.ws.'.length)}${value}` : `${prefix}hint.${value}`;
}
