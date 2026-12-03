// Trình soạn biểu thức (T-29, EXPRESSIONS §3): phần thuần của tô màu, gợi ý tự hoàn thành, vị trí lỗi, kiểm vòng `layer.*` và "Bake" (biểu thức →
// keyframe). Không DOM, không i18n (khoá mô tả do component dịch). Test: exprAssist.test.ts.
import {
  EASING_NAMES, EXPR_CONSTS, EXPR_FUNCTIONS, EXPR_SIGNATURES, EXPR_VARS, LAYER_PROPS, MAX_ANIM_KEYS, exprLex, flattenScene, keyTimeSec, layerCycleIds, layerKey, mixColor,
  type AnimKind, type Animation, type ExprLexKind, type ExprLexSpan, type Key, type KeyAnimation, type KeyValue, type SceneDocument, type TempoPoint, type WidgetSpec,
} from '@dawviz/render-core';

// ───────────── tô màu ─────────────
/** Lớp tô màu của một khoảng: thêm phân loại tên (hàm có sẵn, biến, hằng, biến `let`, `layer.*`) trên kết quả tách từ của @dawviz/expr. */
export type HlKind = Exclude<ExprLexKind, 'name' | 'call'> | 'fn' | 'var' | 'const' | 'local' | 'layer' | 'name';
export interface HlSpan { kind: HlKind; start: number; end: number; text: string }
const FN = new Set(EXPR_FUNCTIONS), CONSTS = new Set(EXPR_CONSTS);
/** Tên biến khai báo bằng `let` trong mã nguồn. */
export function localNames(src: string): string[] {
  const sp = exprLex(src).filter((s) => s.kind !== 'space' && s.kind !== 'comment'), out: string[] = [];
  sp.forEach((s, i) => { const n = sp[i + 1]; if (s.kind === 'keyword' && s.text === 'let' && n?.kind === 'name' && !n.text.includes('.')) out.push(n.text); });
  return out;
}
export function highlight(src: string): HlSpan[] {
  const locals = new Set(localNames(src));
  return exprLex(src).map((s: ExprLexSpan) => {
    let kind: HlKind = s.kind as HlKind;
    if (s.kind === 'call') kind = FN.has(s.text) ? 'fn' : 'name';
    else if (s.kind === 'name') kind = CONSTS.has(s.text) ? 'const' : EXPR_VARS.has(s.text) ? 'var' : s.text.startsWith('layer.') ? 'layer' : locals.has(s.text) ? 'local' : 'name';
    return { kind, start: s.start, end: s.end, text: s.text };
  });
}
/** Khoảng ký tự cần gạch chân cho lỗi ở `pos`: token chứa (hoặc bắt đầu tại) pos; cuối nguồn → [độ dài, độ dài] (vẽ dấu ở cuối). */
export function errorRange(src: string, pos: number): [number, number] {
  if (pos >= src.length) return [src.length, src.length];
  const s = exprLex(src).find((x) => x.kind !== 'space' && x.start <= pos && pos < x.end);
  return s ? [s.start, s.end] : [pos, pos + 1];
}

// ───────────── gợi ý ─────────────
export type SuggestKind = 'fn' | 'var' | 'const' | 'local' | 'layer' | 'layerProp' | 'keyword' | 'enum';
export interface Suggestion {
  kind: SuggestKind;
  /** Chữ chèn vào (hàm: tên, thêm "(" khi chèn). */
  name: string;
  /** Chữ hiện ở danh sách (hàm: chữ ký đầu tiên). */
  label: string;
  /** Mọi chữ ký (hàm). */
  signatures?: readonly string[];
  /** Khoá i18n của mô tả ngắn, hoặc tên lớp để hiện (layer). */
  descKey?: string;
  layerLabel?: string;
}
export interface LayerChoice { key: string; label: string }
/** Tên hằng đặt được trong chuỗi, theo hàm: `ease(…, "…")`, `oscillate(…, "…")`, `loop("…")`. */
const ENUMS: Readonly<Record<string, readonly string[]>> = { ease: EASING_NAMES, oscillate: ['sine', 'triangle', 'square', 'saw'], loop: ['cycle', 'pingpong', 'offset'] };
/** Hàm đang mở ngoặc bao quanh vị trí `pos` (đi lùi, đếm ngoặc). */
function enclosingCall(spans: readonly ExprLexSpan[], pos: number): string | null {
  let depth = 0;
  for (let i = spans.length - 1; i >= 0; i--) {
    const s = spans[i]; if (s.end > pos) continue;
    if (s.kind === 'op' && s.text === ')') depth++;
    else if (s.kind === 'op' && s.text === '(') { if (depth === 0) { const f = spans.slice(0, i).reverse().find((x) => x.kind !== 'space'); return f?.kind === 'call' ? f.text : null; } depth--; }
  }
  return null;
}
/**
 * Từ đang gõ tại con trỏ (chữ, số, _, dấu chấm). Trong chuỗi của `ease`/`oscillate`/`loop` → `enumOf` = tên hàm (gợi ý tên hằng).
 * Trong chú thích/số/màu hoặc chuỗi khác → null.
 */
export function wordAt(src: string, caret: number): { start: number; end: number; prefix: string; enumOf?: string; closed?: boolean } | null {
  const spans = exprLex(src);
  const str = spans.find((x) => x.start < caret && caret <= x.end && (x.kind === 'str' || (x.kind === 'error' && x.text.startsWith('"'))));
  if (str && (str.kind === 'error' || caret < str.end)) {
    const f = enclosingCall(spans, str.start), closeAt = src.indexOf('"', str.start + 1);
    if (!f || !ENUMS[f] || (closeAt >= 0 && closeAt < caret)) return null;
    const prefix = src.slice(str.start + 1, caret);
    if (!/^[A-Za-z0-9]*$/.test(prefix)) return null;
    let e = caret; while (e < src.length && /[A-Za-z0-9]/.test(src[e])) e++;
    return { start: str.start + 1, end: e, prefix, enumOf: f, closed: src[e] === '"' };
  }
  let s = caret; while (s > 0 && /[A-Za-z0-9_.]/.test(src[s - 1])) s--;
  let e = caret; while (e < src.length && /[A-Za-z0-9_]/.test(src[e])) e++;
  const prefix = src.slice(s, caret);
  if (!prefix || !/^[A-Za-z_]/.test(prefix)) return null;
  const sp = spans.find((x) => x.start < caret && caret <= x.end && x.kind !== 'space');
  if (sp && (sp.kind === 'str' || sp.kind === 'comment' || sp.kind === 'color' || sp.kind === 'num')) return null;
  if (s > 0 && src[s - 1] === '#') return null;
  return { start: s, end: e, prefix };
}
const KIND_ORDER: Record<SuggestKind, number> = { enum: 0, local: 0, layerProp: 0, layer: 1, var: 2, fn: 3, const: 4, keyword: 5 };
const VAR_NAMES = [...EXPR_VARS.keys()];
/** Gợi ý cho tiền tố `prefix` (≤ `max` mục): khớp đầu trước, rồi khớp giữa; `layer.` gợi ý tên lớp rồi thuộc tính. */
export function suggestions(prefix: string, opts: { src?: string; layers?: readonly LayerChoice[]; max?: number; enumOf?: string } = {}): Suggestion[] {
  const max = opts.max ?? 12, p = prefix.toLowerCase(), layers = opts.layers ?? [];
  if (opts.enumOf) {
    const vals = ENUMS[opts.enumOf] ?? [];
    return [...vals.filter((v) => v.toLowerCase().startsWith(p)), ...vals.filter((v) => !v.toLowerCase().startsWith(p) && p.length >= 2 && v.toLowerCase().includes(p))]
      .filter((v) => v !== prefix).slice(0, max).map((v) => ({ kind: 'enum' as const, name: v, label: `"${v}"` }));
  }
  const m = /^layer\.([A-Za-z0-9_]*)\.([A-Za-z]*)$/.exec(prefix);
  if (m) {
    const lay = layers.find((l) => l.key === m[1] || l.key.toLowerCase() === m[1].toLowerCase());
    return LAYER_PROPS.filter((x) => x.startsWith(m[2].toLowerCase())).map((x) => ({ kind: 'layerProp' as const, name: `layer.${m[1]}.${x}`, label: `layer.${m[1]}.${x}`, descKey: `web.expr.layerProp.${x}`, layerLabel: lay?.label }));
  }
  const all: Suggestion[] = [
    ...(opts.src ? localNames(opts.src).map((n) => ({ kind: 'local' as const, name: n, label: n })) : []),
    ...layers.map((l) => ({ kind: 'layer' as const, name: `layer.${l.key}.`, label: `layer.${l.key}`, layerLabel: l.label })),
    ...VAR_NAMES.map((n) => ({ kind: 'var' as const, name: n, label: n, descKey: `web.expr.var.${n}` })),
    ...EXPR_FUNCTIONS.map((n) => { const sig = EXPR_SIGNATURES.get(n) ?? [`${n}()`]; return { kind: 'fn' as const, name: n, label: sig[0], signatures: sig, descKey: `web.expr.fn.${n}` }; }),
    ...EXPR_CONSTS.map((n) => ({ kind: 'const' as const, name: n, label: n, descKey: `web.expr.const.${n}` })),
    ...['let', 'true', 'false'].map((n) => ({ kind: 'keyword' as const, name: n, label: n })),
  ];
  const head = all.filter((s) => s.name.toLowerCase().startsWith(p) && s.name !== prefix);
  const mid = all.filter((s) => !s.name.toLowerCase().startsWith(p) && s.name.toLowerCase().includes(p) && p.length >= 2);
  const sort = (a: Suggestion, b: Suggestion) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.name.length - b.name.length || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  return [...head.sort(sort), ...mid.sort(sort)].slice(0, max);
}
/** Chèn gợi ý vào chỗ từ đang gõ. Hàm: thêm "(" (nếu chưa có) và đặt con trỏ sau nó. */
export function applySuggestion(src: string, word: { start: number; end: number; closed?: boolean }, s: Suggestion): { text: string; caret: number } {
  if (s.kind === 'enum') { const tail = word.closed ? '' : '"', text = src.slice(0, word.start) + s.name + tail + src.slice(word.end); return { text, caret: word.start + s.name.length + 1 }; }
  let ins = s.name;
  const after = src.slice(word.end);
  if (s.kind === 'fn' && !/^\s*\(/.test(after)) ins += '(';
  const text = src.slice(0, word.start) + ins + after;
  const caret = word.start + ins.length + (s.kind === 'fn' && /^\s*\(/.test(after) ? after.indexOf('(') + 1 : 0);
  return { text, caret };
}
/** Các lớp gọi được bằng `layer.<key>` (trừ chính widget đang sửa): tên lớp nếu có, không thì id. */
export function layerChoices(widgets: readonly WidgetSpec[], selfId: string, nameOf?: (w: WidgetSpec) => string): LayerChoice[] {
  const seen = new Set<string>(), out: LayerChoice[] = [];
  for (const w of widgets) {
    if (w.id === selfId) continue;
    const key = layerKey(w.name ?? '') || layerKey(w.id);
    if (!key || seen.has(key.toLowerCase())) continue;
    seen.add(key.toLowerCase()); out.push({ key, label: nameOf ? nameOf(w) : (w.name ?? w.id) });
  }
  return out;
}
/** Biểu thức `src` đặt ở (widgetId, path) có tạo vòng phụ thuộc `layer.*` trong scene đang xem không. */
export function wouldCycle(scene: SceneDocument, widgetId: string, path: string, src: string): boolean {
  if (!src.includes('layer.')) return false;
  const widgets = flattenScene({ ...scene, widgets: scene.widgets.map((w) => (w.id === widgetId ? { ...w, animate: { ...(w.animate ?? {}), [path]: { expr: src } } } : w)) }).widgets;
  return layerCycleIds(widgets).has(widgetId);
}

// ───────────── Bake: biểu thức → keyframe ─────────────
export interface BakeOptions {
  /** Lấy mẫu theo khung (`fps`) hay theo phách (`perBeat` mẫu mỗi phách, ghi keyframe theo phách: đổi tempo vẫn khớp nhạc). */
  mode: 'frame' | 'beat';
  fps: number;
  perBeat: number;
  /** Ngưỡng bỏ keyframe thừa, theo phần trăm biên độ giá trị (số) hoặc của thang 0..255 (màu). */
  tolerancePct: number;
}
export const DEFAULT_BAKE: BakeOptions = { mode: 'frame', fps: 30, perBeat: 4, tolerancePct: 0.5 };
/** Số mẫu tối đa (khoảng 37 phút ở 30 khung/giây): bài dài hơn thì thưa mẫu ra. */
export const MAX_BAKE_SAMPLES = 66_000;
export interface BakeSample { at: Key['at']; t: number; v: KeyValue }
/** Các thời điểm lấy mẫu trong [0, duration], tất định. */
export function bakeTimes(o: BakeOptions, duration: number, tempoMap: readonly TempoPoint[]): { at: Key['at']; t: number }[] {
  const out: { at: Key['at']; t: number }[] = [], dur = Math.max(0, duration);
  if (o.mode === 'frame') {
    const fps = Math.max(1, o.fps), n = Math.ceil(dur * fps), step = Math.max(1, Math.ceil((n + 1) / MAX_BAKE_SAMPLES));
    for (let i = 0; i <= n; i += step) { const t = Math.min(dur, i / fps); out.push({ at: { sec: Math.round(t * 1e6) / 1e6 }, t }); }
    if (out[out.length - 1].t < dur) out.push({ at: { sec: dur }, t: dur });
    return out;
  }
  const per = Math.max(1, Math.round(o.perBeat)), ctx = { tempoMap: tempoMap as TempoPoint[] };
  for (let i = 0; out.length < MAX_BAKE_SAMPLES; i++) {
    const beat = i / per, t = keyTimeSec({ beat }, ctx);
    if (!(t <= dur + 1e-9)) break;
    out.push({ at: { beat }, t });
  }
  return out;
}
const hexRgb = (h: string): [number, number, number] => { const n = parseInt(String(h).slice(1, 7), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** Douglas–Peucker lặp (không đệ quy): giữ mẫu sao cho nội suy giữa hai mẫu giữ lại lệch mọi mẫu bỏ đi ≤ ngưỡng. `err(i, a, b)` = độ lệch của mẫu i. */
function simplify(n: number, err: (i: number, a: number, b: number) => number, tol: number): number[] {
  if (n <= 2) return Array.from({ length: n }, (_, i) => i);
  const keep = new Uint8Array(n); keep[0] = 1; keep[n - 1] = 1;
  const stack: [number, number][] = [[0, n - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    let worst = -1, wi = -1;
    for (let i = a + 1; i < b; i++) { const e = err(i, a, b); if (e > worst) { worst = e; wi = i; } }
    if (wi >= 0 && worst > tol) { keep[wi] = 1; stack.push([a, wi], [wi, b]); }
  }
  const out: number[] = []; keep.forEach((k, i) => { if (k) out.push(i); }); return out;
}
export interface BakeResult { anim: KeyAnimation; keys: number; samples: number; tolerancePct: number; raised: boolean }
/**
 * Mẫu → keyframe (nội suy thẳng; bật/tắt: chỉ chỗ đổi). Bỏ keyframe thừa trong ngưỡng; vượt MAX_ANIM_KEYS thì nới ngưỡng gấp đôi tới khi vừa
 * (`raised`). Màu: kiểm độ lệch bằng đúng phép trộn OKLab của Render Core. Không có mẫu → null.
 */
export function bakeKeys(kind: AnimKind, samples: readonly BakeSample[], tolerancePct: number): BakeResult | null {
  const S = samples.filter((s) => (kind === 'number' ? typeof s.v === 'number' && Number.isFinite(s.v) : kind === 'color' ? typeof s.v === 'string' : typeof s.v === 'boolean'));
  if (!S.length) return null;
  const key = (s: BakeSample): Key => ({ at: s.at, value: s.v });
  if (kind === 'bool' || kind === 'choice') {
    const idx = S.flatMap((s, i) => (i === 0 || s.v !== S[i - 1].v ? [i] : [])).slice(0, MAX_ANIM_KEYS);
    return { anim: { keys: idx.map((i) => ({ ...key(S[i]), interp: 'hold' as const })), kind: 'discrete' }, keys: idx.length, samples: S.length, tolerancePct, raised: false };
  }
  let err: (i: number, a: number, b: number) => number, span: number;
  const k = (i: number, a: number, b: number) => (S[b].t === S[a].t ? 0 : (S[i].t - S[a].t) / (S[b].t - S[a].t));
  if (kind === 'number') {
    const v = S.map((s) => s.v as number);
    span = Math.max(...v) - Math.min(...v) || Math.max(1e-6, Math.abs(v[0]));
    err = (i, a, b) => Math.abs(v[a] + (v[b] - v[a]) * k(i, a, b) - v[i]);
  } else {
    span = 255;
    err = (i, a, b) => { const m = hexRgb(mixColor(S[a].v as string, S[b].v as string, k(i, a, b))), x = hexRgb(S[i].v as string); return Math.max(Math.abs(m[0] - x[0]), Math.abs(m[1] - x[1]), Math.abs(m[2] - x[2])); };
  }
  let pct = Math.max(0, tolerancePct), idx = simplify(S.length, err, (pct / 100) * span), raised = false;
  for (let g = 0; idx.length > MAX_ANIM_KEYS && g < 40; g++) { pct = pct > 0 ? pct * 2 : 0.05; raised = true; idx = simplify(S.length, err, (pct / 100) * span); }
  if (idx.length > MAX_ANIM_KEYS) idx = idx.filter((_, i) => i % Math.ceil(idx.length / MAX_ANIM_KEYS) === 0);
  return { anim: { keys: idx.map((i) => key(S[i])) }, keys: idx.length, samples: S.length, tolerancePct: Math.round(pct * 1000) / 1000, raised };
}
/** Bake trọn một đường dẫn: lấy mẫu bằng `sample(t)` (animationSampler của Render Core) rồi bakeKeys. */
export function bakeExpression(kind: AnimKind, sample: (t: number) => KeyValue | undefined, o: BakeOptions, duration: number, tempoMap: readonly TempoPoint[]): BakeResult | null {
  const samples: BakeSample[] = [];
  for (const { at, t } of bakeTimes(o, duration, tempoMap)) { const v = sample(t); if (v !== undefined) samples.push({ at, t, v }); }
  return bakeKeys(kind, samples, o.tolerancePct);
}
export type { Animation };
