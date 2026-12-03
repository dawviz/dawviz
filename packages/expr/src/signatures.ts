// Chữ ký hàm có sẵn để HIỂN THỊ ở trình soạn biểu thức (T-29, gợi ý tự hoàn thành). Chỉ là chuỗi mô tả; kiểm kiểu thật nằm ở compile.ts.
// Test (expr.test.ts) bảo đảm mỗi hàm trong BUILTIN_NAMES có chữ ký ở đây và số đối số khớp bảng hàm.
const S: Record<string, readonly string[]> = {
  abs: ['abs(x)', 'abs(v)'], sign: ['sign(x)'], floor: ['floor(x)'], ceil: ['ceil(x)'], round: ['round(x)'], fract: ['fract(x)'],
  sqrt: ['sqrt(x)'], exp: ['exp(x)'], log: ['log(x)'], sin: ['sin(x)'], cos: ['cos(x)'], tan: ['tan(x)'],
  asin: ['asin(x)'], acos: ['acos(x)'], atan: ['atan(x)'], atan2: ['atan2(y, x)'], pow: ['pow(x, y)'], mod: ['mod(x, y)'],
  min: ['min(a, b)'], max: ['max(a, b)'], clamp: ['clamp(x, min, max)'], step: ['step(edge, x)'], smoothstep: ['smoothstep(e0, e1, x)'],
  map: ['map(v, a, b, c, d)'], linear: ['linear(v, a, b, c, d)'], ease: ['ease(x, "name")', 'ease(v, a, b, c, d, "name")'],
  random: ['random()', 'random(min, max)'], noise: ['noise(x)', 'noise(x, y)'], wiggle: ['wiggle(freq, amp)'],
  oscillate: ['oscillate(freq, amp)', 'oscillate(freq, amp, "sine|triangle|square|saw")'], pick: ['pick(i, a, b, …)'],
  loop: ['loop("cycle|pingpong|offset")'], valueAt: ['valueAt(time)'], beatsToSec: ['beatsToSec(beats)'], secToBeats: ['secToBeats(sec)'],
  rgb: ['rgb(r, g, b)', 'rgb(r, g, b, a)'], hsl: ['hsl(h, s, l)'], oklch: ['oklch(l, c, h)'], mix: ['mix(a, b, k)'], lerp: ['lerp(a, b, k)'],
  lighten: ['lighten(color, amount)'], darken: ['darken(color, amount)'], saturate: ['saturate(color, amount)'], hue: ['hue(color, degrees)'], alpha: ['alpha(color, a)'],
  vec: ['vec(x, y)'], length: ['length(v)'], normalize: ['normalize(v)'], dot: ['dot(a, b)'], rotate: ['rotate(v, degrees)'],
};
/** Tên hàm → các dạng gọi (để hiện trong danh sách gợi ý). */
export const SIGNATURES: ReadonlyMap<string, readonly string[]> = new Map(Object.entries(S));
/** Hằng số có sẵn. */
export const CONST_NAMES: readonly string[] = Object.freeze(['PI', 'TAU']);
/** Từ khoá. */
export const KEYWORD_NAMES: readonly string[] = Object.freeze(['let', 'true', 'false']);
