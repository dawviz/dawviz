// Keyframe của NHIỀU lớp trên timeline lớp (tầng 1, T-23, D-64 bản 1.1; DESIGN.md "Timeline lớp"): dòng thuộc tính đang animate của mỗi lớp,
// keyframe tóm tắt khi gập, chọn bằng khung xuyên lớp, dời/xoá/sao chép/dán keyframe của nhiều lớp trong một bước hoàn tác. Keyframe mốc nhạc
// (beat, tick, ô nhịp.phách) giữ loại mốc khi dời. Không DOM; test ở layerKeys.test.ts.
import { buildBarGrid, isBinding, isExpr, isKeyAnim, keyTimeSec, type BarGrid, type InterpMode, type Key, type KeyAnimation, type KeyTime, type TempoPoint, type WidgetSpec } from '@dawviz/render-core';
import { SAME_TIME, clampShift, copyKeys, groupRefs, keyClipboard, keyRef, keySecs, parseKeyRef, pasteIntoWidget, type KeyClip } from './timeline.ts';
import { rowKeys, timelineRows, type RowDef, type VKey } from './timelineRows.ts';

/** Keyframe xuyên lớp: `<id lớp>\t<đường dẫn>#<chỉ số>` (id lớp không chứa ký tự tab). */
export const layerKeyRef = (id: string, ref: string): string => `${id}\t${ref}`;
export function parseLayerKeyRef(s: string): { id: string; ref: string; path: string; i: number } | null {
  const tab = s.indexOf('\t'); if (tab <= 0) return null;
  const ref = s.slice(tab + 1), p = parseKeyRef(ref);
  return p ? { id: s.slice(0, tab), ref, path: p.path, i: p.i } : null;
}
/** Nhóm vùng chọn theo lớp: id lớp → khoá `đường dẫn#chỉ số` (giữ thứ tự gặp). */
export function byLayer(refs: Iterable<string>): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const s of refs) { const p = parseLayerKeyRef(s); if (!p) continue; const a = m.get(p.id) ?? []; a.push(p.ref); m.set(p.id, a); }
  return m;
}

/** Một dòng thuộc tính đang animate của lớp: keyframe (hình thoi), hoặc thanh liền khi là Theo nhạc (`bind`) hay biểu thức (`expr`). */
export interface AnimLine {
  row: RowDef; mode: 'keys' | 'bind' | 'expr'; vkeys: VKey[];
  /** Theo từng hình thoi: cách đi tiếp của keyframe đầu (hình dạng: thoi/vuông/tròn) và có gắn mốc nhạc không. */
  marks: { interp: InterpMode; music: boolean }[];
  /** Nguồn của binding (vd. `beat.phase`) hoặc biểu thức rút gọn. */
  source?: string;
}
/** Dòng đang animate của một lớp, theo thứ tự của Timeline keyframe (Biến đổi trước, rồi nhóm thuộc tính). */
export function animLines(w: Pick<WidgetSpec, 'type' | 'animate'>, tempoMap: readonly TempoPoint[]): AnimLine[] {
  const animate = w.animate ?? {};
  if (!Object.keys(animate).length) return [];
  const times = new Map<string, number[]>();
  for (const [p, a] of Object.entries(animate)) if (isKeyAnim(a)) times.set(p, keySecs(a, tempoMap));
  const out: AnimLine[] = [];
  for (const row of timelineRows(w.type, animate)) {
    const anims = row.paths.map((p) => animate[p]).filter((a) => !!a);
    if (!anims.length) continue;
    if (anims.some(isKeyAnim)) {
      const vkeys = rowKeys(row, times);
      const marks = vkeys.map((v) => { const q = parseKeyRef(v.refs[0])!, a = animate[q.path], k = a && isKeyAnim(a) ? a.keys[q.i] : undefined; return { interp: k?.interp ?? 'linear', music: !!k && !('sec' in k.at) }; });
      out.push({ row, mode: 'keys', vkeys, marks }); continue;
    }
    const b = anims.find(isBinding), x = anims.find(isExpr);
    if (b) out.push({ row, mode: 'bind', vkeys: [], marks: [], source: b.bind });
    else if (x) out.push({ row, mode: 'expr', vkeys: [], marks: [], source: x.expr.replace(/\s+/g, ' ').trim().slice(0, 60) });
  }
  return out;
}
/** Có hoạt hình nào không (keyframe, binding hay biểu thức): hàng lớp có nút mở rộng. */
export const hasAnim = (w: Pick<WidgetSpec, 'animate'>): boolean => !!w.animate && Object.keys(w.animate).length > 0;
/** Mọi thời điểm có keyframe của lớp (đã sắp; cách nhau ≤ SAME_TIME tính là một): keyframe tóm tắt trên thanh khi hàng gập. */
export function summaryTimes(w: Pick<WidgetSpec, 'animate'>, tempoMap: readonly TempoPoint[]): number[] {
  const all: number[] = [];
  for (const a of Object.values(w.animate ?? {})) if (isKeyAnim(a)) for (const t of keySecs(a, tempoMap)) if (Number.isFinite(t)) all.push(t);
  all.sort((a, b) => a - b);
  const out: number[] = [];
  for (const t of all) if (!out.length || t - out[out.length - 1] > SAME_TIME) out.push(t);
  return out;
}

// ───────────── giữ loại mốc khi dời ─────────────
const PPQ = 960;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;
/** Giây → tick theo tempo map (như secToTick của parser-core). */
function secToTick(map: readonly TempoPoint[], sec: number): number {
  if (!map.length) return sec * 2 * PPQ; // không có tempo: 120 BPM
  let lo = 0, hi = map.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (map[mid].timeSeconds <= sec) lo = mid; else hi = mid - 1; }
  const p = map[lo];
  return p.tick + ((sec - p.timeSeconds) * p.bpm / 60) * PPQ;
}
/** Tick → ô nhịp.phách (đếm từ 1; phách có phần lẻ) theo lưới ô nhịp: ngược của barBeatToTick. */
function tickToBarBeat(g: BarGrid, tick: number): { bar: number; beat: number } {
  let sg = g.sigs[0];
  for (const s of g.sigs) if (s.tick <= tick + 1e-6) sg = s; else break;
  if (!sg) return { bar: 1, beat: 1 + tick / g.ppq };
  const perBeat = g.ppq * 4 / sg.den, beats = Math.max(0, (tick - sg.tick) / perBeat);
  const k = Math.floor(beats / sg.num + 1e-9);
  return { bar: sg.barStart + k + 1, beat: r6(1 + beats - k * sg.num) };
}
/** Mốc mới tại `sec` cùng loại với `at`: giây giữ giây, beat giữ beat, tick giữ tick, ô nhịp.phách giữ ô nhịp.phách. */
export function retime(at: KeyTime, sec: number, tempoMap: readonly TempoPoint[], grid?: BarGrid): KeyTime {
  if ('sec' in at) return { sec: r3(sec) };
  const tick = secToTick(tempoMap, sec);
  if ('tick' in at) return { tick: Math.max(0, Math.round(tick)) };
  if ('beat' in at && !('bar' in at)) return { beat: Math.max(0, r6(tick / PPQ)) };
  return tickToBarBeat(grid ?? buildBarGrid(tempoMap as TempoPoint[]), Math.max(0, tick));
}
/** Sắp keyframe theo thời điểm thật (mốc nhạc đổi qua tempo map), ổn định. */
function sortByTime(keys: readonly Key[], tempoMap: readonly TempoPoint[], grid: BarGrid): Key[] {
  const ctx = { tempoMap, grid };
  return keys.map((k, i) => ({ k, i, t: keyTimeSec(k.at, ctx) })).sort((a, b) => (Number.isFinite(a.t) ? a.t : 1e9) - (Number.isFinite(b.t) ? b.t : 1e9) || a.i - b.i).map((x) => x.k);
}
/**
 * Dời keyframe `idx` của một hoạt hình thêm `dt` giây (kẹp trong [0, duration]), GIỮ loại mốc (khác moveKeys của tầng 2 vốn đổi mốc nhạc thành giây).
 * Trả hoạt hình đã sắp lại và chỉ số mới của đúng những keyframe đó.
 */
export function moveKeysKeep(a: KeyAnimation, idx: readonly number[], dt: number, duration: number, tempoMap: readonly TempoPoint[], grid: BarGrid = buildBarGrid(tempoMap as TempoPoint[])): { anim: KeyAnimation; idx: number[] } {
  const secs = keySecs(a, tempoMap), pick = new Set(idx);
  const tagged = a.keys.map((k, i) => ({ k: pick.has(i) && Number.isFinite(secs[i]) ? { ...k, at: retime(k.at, Math.min(Math.max(0, duration), Math.max(0, secs[i] + dt)), tempoMap, grid) } : k, i }));
  const sorted = sortByTime(tagged.map((x) => x.k), tempoMap, grid);
  const where = new Map(tagged.map((x) => [x.k, x.i]));
  const next: number[] = [];
  sorted.forEach((k, j) => { if (pick.has(where.get(k)!)) next.push(j); });
  return { anim: { ...a, keys: sorted }, idx: next };
}

/** Thay đổi hoạt hình theo lớp (một lệnh editWidgetAnimation cho mọi lớp: một bước hoàn tác). */
export type LayerEdits = Record<string, Record<string, KeyAnimation | null>>;
const keyAnimOf = (w: WidgetSpec | undefined, p: string): KeyAnimation | null => { const a = w?.animate?.[p]; return a && isKeyAnim(a) ? a : null; };
/** Giây của các keyframe đang chọn (mốc hỏng: NaN). */
export function refTimes(widgets: readonly WidgetSpec[], refs: readonly string[], tempoMap: readonly TempoPoint[]): number[] {
  const byId = new Map(widgets.map((w) => [w.id, w])), cache = new Map<string, number[]>();
  return refs.map((s) => {
    const p = parseLayerKeyRef(s); if (!p) return NaN;
    const k = `${p.id}\t${p.path}`;
    let ts = cache.get(k);
    if (!ts) { const a = keyAnimOf(byId.get(p.id), p.path); ts = a ? keySecs(a, tempoMap) : []; cache.set(k, ts); }
    return ts[p.i] ?? NaN;
  });
}
/** Chỉ giữ keyframe còn tồn tại (sau hoàn tác, xoá thuộc tính…) và thuộc lớp không bị khoá (`skip`). */
export function liveRefs(widgets: readonly WidgetSpec[], refs: readonly string[], skip: ReadonlySet<string> = new Set()): string[] {
  const byId = new Map(widgets.map((w) => [w.id, w]));
  return refs.filter((s) => { const p = parseLayerKeyRef(s); if (!p || skip.has(p.id)) return false; const a = keyAnimOf(byId.get(p.id), p.path); return !!a && p.i < a.keys.length; });
}
/**
 * Dời mọi keyframe `refs` (nhiều lớp) thêm `dt` giây: kẹp chung để không keyframe nào ra ngoài [0, duration], giữ loại mốc. Trả thay đổi theo lớp,
 * vùng chọn mới (chỉ số đổi khi thứ tự đổi) và `dt` thật đã dùng.
 */
export function shiftLayerKeys(widgets: readonly WidgetSpec[], refs: readonly string[], dt: number, duration: number, tempoMap: readonly TempoPoint[]): { edits: LayerEdits; refs: string[]; dt: number } {
  const d = clampShift(refTimes(widgets, refs, tempoMap), dt, duration);
  const byId = new Map(widgets.map((w) => [w.id, w])), grid = buildBarGrid(tempoMap as TempoPoint[]);
  const edits: LayerEdits = {}, next: string[] = [];
  for (const [id, rs] of byLayer(refs)) {
    const w = byId.get(id); if (!w) continue;
    for (const [p, idx] of groupRefs(rs)) {
      const a = keyAnimOf(w, p); if (!a) continue;
      const m = moveKeysKeep(a, idx, d, duration, tempoMap, grid);
      (edits[id] ??= {})[p] = m.anim;
      next.push(...m.idx.map((j) => layerKeyRef(id, keyRef(p, j))));
    }
  }
  return { edits, refs: next, dt: d };
}
/** Xoá mọi keyframe `refs`; hoạt hình hết keyframe thì bỏ hẳn (`null`). */
export function removeLayerKeys(widgets: readonly WidgetSpec[], refs: readonly string[]): LayerEdits {
  const byId = new Map(widgets.map((w) => [w.id, w])), edits: LayerEdits = {};
  for (const [id, rs] of byLayer(refs)) for (const [p, idx] of groupRefs(rs)) {
    const a = keyAnimOf(byId.get(id), p); if (!a) continue;
    const drop = new Set(idx), keys = a.keys.filter((_, i) => !drop.has(i));
    (edits[id] ??= {})[p] = keys.length ? { ...a, keys } : null;
  }
  return edits;
}

/** Một dòng có keyframe trên màn hình (để chọn bằng khung): lớp, toạ độ dọc [top, top + height) và các hình thoi. */
export interface KeyLine { layer: string; top: number; height: number; vkeys: readonly VKey[] }
/** Keyframe nằm trong khung (toạ độ dọc [y0, y1], thời gian [t0, t1]) trên mọi dòng của mọi lớp. */
export function keysInRect(lines: readonly KeyLine[], y0: number, y1: number, t0: number, t1: number): string[] {
  const [ya, yb] = y0 <= y1 ? [y0, y1] : [y1, y0], [ta, tb] = t0 <= t1 ? [t0, t1] : [t1, t0];
  const out: string[] = [];
  for (const l of lines) {
    if (l.top + l.height <= ya || l.top >= yb) continue;
    for (const v of l.vkeys) if (v.t >= ta && v.t <= tb) for (const r of v.refs) out.push(layerKeyRef(l.layer, r));
  }
  return out;
}

// ───────────── sao chép/dán xuyên lớp ─────────────
/** Bản sao keyframe của nhiều lớp: mỗi lớp một nhóm (`off` = giây lệch của nhóm so với keyframe sớm nhất), kèm bản gộp `merged` cho tầng 2. */
export interface LayerClip { groups: { id: string; off: number; clip: KeyClip }[]; merged: KeyClip }
/** Sao chép keyframe `refs` của nhiều lớp. Rỗng → null. */
export function copyLayerKeys(widgets: readonly WidgetSpec[], refs: readonly string[], tempoMap: readonly TempoPoint[]): LayerClip | null {
  const byId = new Map(widgets.map((w) => [w.id, w]));
  const groups: { id: string; t0: number; clip: KeyClip }[] = [];
  for (const [id, rs] of byLayer(refs)) {
    const w = byId.get(id); if (!w) continue;
    const keyed: Record<string, KeyAnimation> = {};
    for (const p of groupRefs(rs).keys()) { const a = keyAnimOf(w, p); if (a) keyed[p] = a; }
    const clip = copyKeys(keyed, rs, tempoMap); if (!clip) continue;
    const t0 = Math.min(...rs.map((r) => { const q = parseKeyRef(r)!; const a = keyed[q.path]; return a ? keySecs(a, tempoMap)[q.i] ?? Infinity : Infinity; }).filter(Number.isFinite));
    groups.push({ id, t0, clip });
  }
  if (!groups.length) return null;
  const g0 = Math.min(...groups.map((g) => g.t0));
  const out = groups.map((g) => ({ id: g.id, off: r3(g.t0 - g0), clip: g.clip }));
  const merged: KeyClip = { kind: Object.assign({}, ...out.map((g) => g.clip.kind)), keys: out.flatMap((g) => g.clip.keys.map((k) => ({ ...k, dt: r3(k.dt + g.off) }))) };
  return { groups: out, merged };
}
/**
 * Dán tại `t`. Bản sao nhiều lớp (vừa sao chép ở tầng 1) dán về đúng lớp nguồn, giữ khoảng cách giữa các lớp; bản sao một lớp (hoặc sao chép ở tầng 2)
 * dán vào từng lớp `targets` (rỗng: lớp nguồn). Lớp trong `skip` (đã khoá) bỏ qua. Trả thay đổi theo lớp và các keyframe vừa dán (để chọn).
 */
export function pasteLayerKeys(widgets: readonly WidgetSpec[], clip: LayerClip | KeyClip, targets: readonly string[], t: number, duration: number, skip: ReadonlySet<string> = new Set()): { edits: LayerEdits; refs: string[] } {
  const byId = new Map(widgets.map((w) => [w.id, w]));
  const multi = 'groups' in clip && clip.groups.length > 1;
  const plan: { id: string; clip: KeyClip; at: number }[] = multi
    ? (clip as LayerClip).groups.map((g) => ({ id: g.id, clip: g.clip, at: t + g.off }))
    : (targets.length ? targets : 'groups' in clip ? clip.groups.map((g) => g.id) : []).map((id) => ({ id, clip: 'groups' in clip ? clip.merged : clip, at: t }));
  const edits: LayerEdits = {}, refs: string[] = [];
  for (const { id, clip: c, at } of plan) {
    const w = byId.get(id); if (!w || skip.has(id)) continue;
    const r = pasteIntoWidget(w, c, at, duration);
    if (!Object.keys(r.changes).length) continue;
    edits[id] = { ...(edits[id] ?? {}), ...r.changes };
    refs.push(...r.refs.map((x) => layerKeyRef(id, x)));
  }
  return { edits, refs };
}
/** Bản sao của tầng 1 trong phiên. Khi sao chép, bản gộp cũng vào bản sao chung của tầng 2 (`keyClipboard`) để dán được ở cả hai tầng. */
let layerClip: LayerClip | null = null;
export const layerClipboard = {
  /** Bản sao của tầng 1 nếu đó là lần sao chép gần nhất; sao chép ở tầng 2 sau đó thì trả bản sao của tầng 2. */
  get: (): LayerClip | KeyClip | null => (layerClip && keyClipboard.get() === layerClip.merged ? layerClip : keyClipboard.get()),
  set: (c: LayerClip | null) => { layerClip = c; keyClipboard.set(c ? c.merged : null); },
};
