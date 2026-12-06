// Graph Editor cơ bản (T-33, ANIMATION-CATALOG §3, DESIGN.md "Graph Editor"): chế độ "Đồ thị" của panel Timeline. Vẽ đường cong của dòng đang chọn
// (Vị trí: hai đường x và y) theo thời gian: đồ thị GIÁ TRỊ (kéo keyframe đổi thời điểm + giá trị, kéo tay cầm bezier của đoạn) hoặc đồ thị TỐC ĐỘ
// (độ lớn đạo hàm; kéo tay cầm ngang = ảnh hưởng, dọc = vận tốc). Ô số vận tốc/ảnh hưởng vào/ra cho keyframe đang chọn (D-49), bắt dính
// (vạch phát, phách, keyframe khác, khung hình 1/30 s, giá trị tròn; giữ Alt để tắt), sao chép/dán easing, thư viện easing (dựng sẵn + đường cong đã lưu).
// Mọi chỉnh sửa đi qua `onAnimateMany` (lệnh editWidgetAnimation): một lần kéo = một bước hoàn tác (bọc trong cử chỉ).
// Vùng chọn dùng chung với chế độ Danh sách (KeySel). Logic thuần ở lib/graphEditor.ts. Tải lười (Editor.tsx) nên không vào gói đầu.
// Bản 1.1 (lib/graphOps.ts): vẽ chồng nhiều thuộc tính (nút Thuộc tính; mỗi đường một kiểu nét + nhãn ở mép phải), Chuẩn hoá (mỗi đường về
// 0–100% theo tầm riêng, kéo vẫn ghi giá trị thật), đồ thị Gia tốc (chỉ xem), Làm phẳng / Thẳng hàng / Tách tay cầm (tay cầm của keyframe thẳng hàng
// kéo theo tay kia; nút Tách tay cầm hoặc giữ Ctrl/⌘ khi kéo thì không), đổi Cách đi hàng loạt, khung kéo chọn + co giãn thời gian vùng chọn
// (kéo mép khung bao; Ctrl/⌘ quanh vạch phát), đường cong "ma" (trước lần sửa gần nhất), Bake dòng Theo nhạc/biểu thức thành keyframe.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react';
import { isKeyAnim, type Animation, type EaseSpec, type InterpMode, type KeyAnimation, type KeyValue, type TempoPoint, type WidgetSpec } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { SharePreset } from './SharePreset.tsx';
import { buildPresetPack, presetFileName, type PresetInfo } from '../lib/presetPack.ts';
import { packPreviewPng } from '../lib/packPreview.ts';
import { downloadBytes } from '../lib/session.ts';
import { usePlayback, type Playback } from '../lib/playback.ts';
import type { Gesture } from '../lib/storeReact.ts';
import { isTextEntry } from '../lib/a11y.ts';
import { formatClock } from '../lib/timeFormat.ts';
import { EASE_OPTIONS, bezierOf, easeOfName, easeName, type Bezier } from '../lib/easeCurve.ts';
import { DRAG_SLOP, beatTimes, copyKeys, groupRefs, keyClipboard, pasteIntoWidget, keyRef, keySecs, moveKeys, parseKeyRef, removeKeys, rulerLabel, rulerStep, rulerTicks, snapTime } from '../lib/timeline.ts';
import { rowLabel as rowTitle, rowOfPath, timelineRows, type RowDef } from '../lib/timelineRows.ts';
import {
  EASE_LIBRARY_KEY, addSavedEase, applyEase, bezierFromHandle, easeClipboard, easeOfKeys, graphable, handlePoints, keyVelocity, nextEaseName, niceTicks,
  parseEaseLibrary, sampleGraph, segmentHandles, startSlope, endSlope, segments, setSegmentBezier, setVelocity, snapValue, tickStep, valueRange, type GraphMode, type SavedEase, type Segment,
} from '../lib/graphEditor.ts';
import { alignKeys, bakePath, bakeSpan, flattenKeys, followHandle, fromNorm, interpOfKeys, keysInRect, normRange, sampleAccel, scaleFactor, scaleKeys, setInterp, spreadLabels, toNorm } from '../lib/graphOps.ts';
import { clipsOf } from '../lib/layerTimeline.ts';
import { NumberField } from './NumberField.tsx';
import { Select } from './Select.tsx';
import { EaseThumb } from './EaseThumb.tsx';
import { FitWidth } from './Icons.tsx';
import { NO_SEL, type KeySel } from './KeyframeTimeline.tsx';

export interface GraphEditorProps {
  widget: WidgetSpec;
  tempoMap: readonly TempoPoint[];
  duration: number;
  playback: Playback;
  locked: boolean;
  sel: KeySel;
  onSel(s: KeySel): void;
  onAnimateMany(changes: Record<string, Animation | null>, key?: string): void;
  gesture: Gesture;
  /** Bộ lấy mẫu giá trị hiện tại của một đường dẫn (Render Core animationSampler) để Bake dòng Theo nhạc/biểu thức. Vắng = chưa mở dự án. */
  sample?(path: string, t: number): KeyValue | undefined;
}

const FRAME = 1 / 30;
const M = { l: 48, r: 12, t: 22, b: 8 }; // lề trong của vùng vẽ (px): trái chứa nhãn giá trị, trên là thước
/** Kiểu nét của từng đường (DESIGN.md "Graph Editor": không dùng màu nhấn; phân biệt bằng mực, độ đậm và nét đứt, kèm nhãn ở mép phải). */
const STROKES = [
  { cls: 'stroke-fg', w: 2, dash: undefined },
  { cls: 'stroke-muted', w: 1.5, dash: '5 3' },
  { cls: 'stroke-fg', w: 1.5, dash: '1.5 3' },
  { cls: 'stroke-muted', w: 1.5, dash: '8 3 2 3' },
  { cls: 'stroke-fg', w: 1.25, dash: '10 4' },
  { cls: 'stroke-muted', w: 1.25, dash: '2 2' },
] as const;
type View = { t0: number; t1: number } | null;
type Mode = GraphMode | 'accel';
const MIXED = '__mixed';

export function GraphEditor({ widget, tempoMap, duration, playback, locked, sel, onSel, onAnimateMany, gesture, sample }: GraphEditorProps) {
  const { i18n } = useI18n();
  const animate = widget.animate ?? {};
  const rows = useMemo(() => timelineRows(widget.type, animate, { clone: widget.clone, echo: widget.echo }), [widget.type, animate, widget.clone, widget.echo]);
  const keyAnim = (p: string): KeyAnimation | null => { const a = animate[p]; return a && isKeyAnim(a) ? a : null; };
  // Dòng hiện trên đồ thị: dòng đang chọn, hoặc dòng của keyframe đang chọn, hoặc dòng đầu tiên có đường cong số.
  const firstSelPath = sel.keys.map((r) => parseKeyRef(r)?.path).find((p): p is string => !!p);
  const row: RowDef | undefined = rows.find((r) => r.id === sel.row && r.paths.some((p) => graphable(keyAnim(p))))
    ?? (firstSelPath ? rowOfPath(rows, firstSelPath) : undefined)
    ?? rows.find((r) => r.paths.some((p) => graphable(keyAnim(p))));
  // Vẽ chồng (1.1): dòng chính + các dòng người dùng ghim thêm (nút Thuộc tính). Ghim nhớ theo widget trong phiên.
  const graphRows = rows.filter((r) => r.paths.some((p) => graphable(keyAnim(p))));
  const [pinnedRaw, setPinned] = useState<{ wid: string; ids: string[] }>({ wid: widget.id, ids: [] });
  const pinned = pinnedRaw.wid === widget.id ? pinnedRaw.ids : [];
  const shownRows = graphRows.filter((r) => r.id === row?.id || pinned.includes(r.id));
  const paths = shownRows.flatMap((r) => r.paths.filter((p) => graphable(keyAnim(p))));
  const label = (r: RowDef) => rowTitle(i18n, r);
  const rowLabel = (p: string) => { const r = rowOfPath(rows, p); return r ? label(r) : p; };
  const axisOf = (p: string) => ((rowOfPath(rows, p)?.paths.length ?? 1) > 1 ? p.split('.').pop()! : '');
  /** Tên đường ở mép phải: một dòng thì chỉ tên trục (x/y của Vị trí); nhiều dòng thì tên dòng (+ trục). */
  const curveName = (p: string) => (shownRows.length > 1 ? `${rowLabel(p)}${axisOf(p) ? ` ${axisOf(p)}` : ''}` : axisOf(p));
  const keyName = (p: string) => `${rowLabel(p)}${axisOf(p) ? ` ${axisOf(p)}` : ''}`;

  const [mode, setMode] = useState<Mode>('value');
  const [normalize, setNormalize] = useState(false);
  const [broken, setBroken] = useState(false);
  const [ghostOn, setGhostOn] = useState(false);
  const [dragging, setDragging] = useState(false);
  // Đường cong "ma": các hoạt hình trước lần sửa gần nhất (theo widget).
  const [ghost, setGhost] = useState<{ wid: string; anims: Record<string, Animation | null> } | null>(null);
  const [view, setView] = useState<View>(null);
  const [size, setSize] = useState({ w: 640, h: 180 });
  // Vùng vẽ chỉ có khi đồ thị có đường để vẽ (nhánh "trống" không dựng nó): theo dõi bằng ref gọi lại + state phần tử để mỗi lần khối được dựng lại
  // (đổi widget rồi quay về) thì đo lại và gắn lại ResizeObserver; effect [] cũ gắn vào phần tử đã gỡ nên cỡ giữ nguyên giá trị cũ.
  const [boxEl, setBoxEl] = useState<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    if (!boxEl) return;
    const apply = (w: number, h: number) => { if (w > 0 && h > 0) setSize((s) => { const n = { w: Math.max(200, w), h: Math.max(100, h) }; return s.w === n.w && s.h === n.h ? s : n; }); };
    apply(boxEl.clientWidth, boxEl.clientHeight);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => { if (e) apply(e.contentRect.width, e.contentRect.height); });
    ro.observe(boxEl); return () => ro.disconnect();
  }, [boxEl]);
  const live = useRef({ animate, locked, sel }); live.current = { animate, locked, sel };

  // ── khung nhìn thời gian ──
  const allTimes = paths.flatMap((p) => keySecs(keyAnim(p)!, tempoMap).filter(Number.isFinite));
  const fit = (): { t0: number; t1: number } => {
    if (!allTimes.length) return { t0: 0, t1: Math.max(1, Math.min(duration || 10, 10)) };
    const lo = Math.min(...allTimes), hi = Math.max(...allTimes), span = Math.max(1, hi - lo);
    return { t0: lo - span * 0.08, t1: hi + span * 0.08 };
  };
  const v = view ?? fit();
  const plotW = Math.max(40, size.w - M.l - M.r), plotH = Math.max(40, size.h - M.t - M.b);
  const pps = plotW / (v.t1 - v.t0);
  const xOf = (t: number) => M.l + (t - v.t0) * pps;
  const tOf = (x: number) => v.t0 + (x - M.l) / pps;

  // ── đường cong ──
  const n = Math.min(600, Math.max(40, Math.round(plotW / 2)));
  const sampleOf = (a: KeyAnimation) => (mode === 'accel' ? sampleAccel(a, tempoMap, v.t0, v.t1, n) : sampleGraph(a, tempoMap, v.t0, v.t1, n, mode));
  const raw = paths.map((p) => ({ p, pts: sampleOf(keyAnim(p)!) }));
  const selSet = new Set(sel.keys);
  const keyRaw = paths.flatMap((p) => {
    const a = keyAnim(p)!, secs = keySecs(a, tempoMap), tMax = Math.max(...secs.filter(Number.isFinite));
    return a.keys.map((k, i) => ({ p, i, t: secs[i], val: mode === 'value' ? (k.value as number) : mode === 'speed' ? speedAt(a, tempoMap, secs[i], secs[i] >= tMax) : accelAt(a, tempoMap, secs[i], secs[i] >= tMax), ref: keyRef(p, i) })).filter((x) => Number.isFinite(x.t));
  });
  // tay cầm của các đoạn kề keyframe đang chọn (không có ở đồ thị gia tốc)
  const handlesRaw = mode === 'accel' ? [] : paths.flatMap((p) => {
    const a = keyAnim(p)!;
    return segments(a, tempoMap).flatMap((s) => {
      const hd = segmentHandles(a, s); if (!hd) return [];
      const bz = hd.bezier, approx = hd.approx, ease = a.keys[s.b].ease;
      const out: { p: string; s: Segment; bz: Bezier; approx: boolean; ease: EaseSpec | undefined; which: 0 | 1; key: number; at: [number, number]; from: [number, number] }[] = [];
      const [h0, h1] = handlePoints(s, bz);
      if (selSet.has(keyRef(p, s.a))) out.push({ p, s, bz, approx, ease, which: 0, key: s.a, at: mode === 'value' ? h0 : [h0[0], Math.abs(velOut(s, bz))], from: mode === 'value' ? [s.ta, s.va] : [s.ta, Math.abs(velOut(s, bz))] });
      if (selSet.has(keyRef(p, s.b))) out.push({ p, s, bz, approx, ease, which: 1, key: s.b, at: mode === 'value' ? h1 : [h1[0], Math.abs(velIn(s, bz))], from: mode === 'value' ? [s.tb, s.vb] : [s.tb, Math.abs(velIn(s, bz))] });
      return out;
    });
  });
  // Chuẩn hoá: mỗi đường co về 0–1 theo tầm riêng (mẫu trong khung nhìn + keyframe + tay cầm); tốc độ tính từ 0.
  const inView = (t: number) => t >= v.t0 && t <= v.t1;
  const nr = new Map(paths.map((p) => [p, normRange(raw.find((c) => c.p === p)!.pts,
    [...keyRaw.filter((k) => k.p === p && inView(k.t)).map((k) => k.val), ...handlesRaw.filter((h) => h.p === p).map((h) => h.at[1]), ...(mode === 'speed' ? [0] : [])])] as const));
  const disp = (p: string, val: number) => (normalize ? toNorm(val, nr.get(p)!) : val);
  const real = (p: string, d: number) => (normalize ? fromNorm(d, nr.get(p)!) : d);
  const curves = raw.map((c) => ({ p: c.p, pts: c.pts.map(([t, y]) => [t, disp(c.p, y)] as [number, number]) }));
  const keyPts = keyRaw.map((k) => ({ ...k, v: disp(k.p, k.val) }));
  const handles = handlesRaw.map((h) => ({ ...h, at: [h.at[0], disp(h.p, h.at[1])] as [number, number], from: [h.from[0], disp(h.p, h.from[1])] as [number, number] }));
  const ghostCurves = (dragging || ghostOn) && ghost?.wid === widget.id
    ? paths.flatMap((p) => { const g = ghost.anims[p]; return g && isKeyAnim(g) && graphable(g) && g !== keyAnim(p) ? [{ p, pts: sampleOf(g).map(([t, y]) => [t, disp(p, y)] as [number, number]) }] : []; })
    : [];
  const [vlo, vhi] = valueRange([...curves.flatMap((c) => c.pts), ...ghostCurves.flatMap((c) => c.pts)], [...keyPts.filter((k) => inView(k.t)).map((k) => k.v), ...handles.map((h) => h.at[1]), ...(mode === 'accel' ? [0] : [])], mode === 'speed');
  const yOf = (val: number) => M.t + plotH - ((val - vlo) / (vhi - vlo)) * plotH;
  const vOf = (y: number) => vlo + ((M.t + plotH - y) / plotH) * (vhi - vlo);
  const vticks = niceTicks(vlo, vhi, Math.max(2, Math.floor(plotH / 36)));
  const tickLabel = (x: number) => (normalize ? `${Math.round(x * 100)}%` : fmt(x));
  const step = rulerStep(pps), tticks = rulerTicks(Math.max(0, v.t0), v.t1, step).filter((t) => t >= v.t0);
  const pathD = (pts: [number, number][]) => pts.map(([t, y], k) => `${k ? 'L' : 'M'}${xOf(t).toFixed(1)} ${yOf(y).toFixed(1)}`).join('');
  // nhãn ở mép phải: tại giá trị cuối của đường, đẩy xa nhau để không chồng
  const labelYs = spreadLabels(curves.map((c) => yOf(c.pts[c.pts.length - 1][1]) - 4), 12, M.t + 10, M.t + plotH - 2);

  // ── thao tác ──
  const [snapLine, setSnapLine] = useState<{ t?: number; v?: number } | null>(null);
  const [chip, setChip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [marquee, setMarquee] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const local = (e: { clientX: number; clientY: number }) => { const r = svg.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  /** Ghi một sửa đổi (một bước hoàn tác) và nhớ bản trước đó cho đường cong "ma". */
  const commit = (ch: Record<string, Animation | null>, key?: string) => {
    if (!Object.keys(ch).length) return;
    setGhost({ wid: widget.id, anims: Object.fromEntries(Object.keys(ch).map((p) => [p, animate[p] ?? null])) });
    onAnimateMany(ch, key);
  };
  /** Kéo: một lần kéo = một cử chỉ (một bước hoàn tác). `orig` = bản trước khi kéo (đường cong "ma" lúc đang kéo). */
  const listen = (orig: Record<string, Animation | null>, move: (m: PointerEvent) => void, done: (moved: boolean) => void) => {
    const el: Window = window; let moved = false; const x0 = { v: NaN, y: NaN };
    const mv = (m: PointerEvent) => {
      if (Number.isNaN(x0.v)) { x0.v = m.clientX; x0.y = m.clientY; }
      if (!moved && Math.hypot(m.clientX - x0.v, m.clientY - x0.y) < DRAG_SLOP) return;
      if (!moved) { moved = true; gesture.begin(); setGhost({ wid: widget.id, anims: orig }); setDragging(true); }
      move(m);
    };
    const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); if (moved) { gesture.end(); setDragging(false); } setSnapLine(null); setChip(null); done(moved); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  const timeTargets = (exclude: Set<string>) => {
    const out = [playback.get().t, ...beatTimes(tempoMap, duration)];
    for (const k of keyPts) if (!exclude.has(k.ref)) out.push(k.t);
    return out;
  };
  /** Một đơn vị hiển thị ứng với bao nhiêu đơn vị thật (chuẩn hoá: tầm riêng của đường). */
  const spanOf = (p: string) => { const r = nr.get(p); return normalize && r ? r[1] - r[0] : 1; };

  const startKey = (e: RPointerEvent<SVGElement>, k: (typeof keyPts)[number]) => {
    if (e.button !== 0) return;
    e.stopPropagation(); e.preventDefault();
    const additive = e.shiftKey || e.ctrlKey || e.metaKey, on = selSet.has(k.ref);
    let keys = sel.keys;
    if (additive) { if (on) { onSel({ keys: sel.keys.filter((r) => r !== k.ref), row: row?.id ?? sel.row }); return; } keys = [...sel.keys, k.ref]; }
    else if (!on) keys = [k.ref];
    onSel({ keys, row: row?.id ?? sel.row });
    (e.currentTarget as unknown as HTMLElement).focus?.();
    if (locked || mode !== 'value') return;
    const groups = groupRefs(keys), orig = new Map<string, KeyAnimation>();
    for (const p of groups.keys()) { const a = keyAnim(p); if (a) orig.set(p, a); }
    const pick = new Set(keys), targets = timeTargets(pick);
    const p0 = local(e), vt = vticks, kSpan = spanOf(k.p), kr = nr.get(k.p);
    listen(Object.fromEntries(orig), (m) => {
      const q = local(m);
      let dt = (q.x - p0.x) / pps, dv = vOf(q.y) - vOf(p0.y); // dv: đơn vị hiển thị (chuẩn hoá: phần của tầm)
      if (m.shiftKey) { if (Math.abs(q.x - p0.x) > Math.abs(q.y - p0.y)) dv = 0; else dt = 0; } // Shift khi kéo: khoá theo một trục
      let snapT: number | undefined, snapV: number | undefined;
      if (!m.altKey) {
        const st = snapTime(k.t + dt, targets, pps);
        if (st.snapped) { dt = st.t - k.t; snapT = st.t; } else dt = Math.round((k.t + dt) / FRAME) * FRAME - k.t;
        // giá trị tròn theo đơn vị thật của keyframe đang kéo (chuẩn hoá: vạch chia của tầm riêng)
        const realStep = normalize && kr ? tickStep(niceTicks(kr[0], kr[1], 5)) : tickStep(vt);
        const sv = snapValue(k.val + dv * kSpan, realStep, ((vhi - vlo) * 6 / plotH) * kSpan);
        if (sv.snapped && dv !== 0) { dv = (sv.v - k.val) / kSpan; snapV = k.v + dv; }
      }
      const ch: Record<string, Animation> = {}, next: string[] = [];
      for (const [p, idx] of groups) {
        const a = orig.get(p); if (!a) continue;
        const mvd = dt !== 0 ? moveKeys(a, idx, dt, duration, tempoMap) : { anim: a, idx };
        const pickNew = new Set(mvd.idx), dReal = dv * spanOf(p);
        ch[p] = dv === 0 ? mvd.anim : { ...mvd.anim, keys: mvd.anim.keys.map((kk, j) => (pickNew.has(j) && typeof kk.value === 'number' ? { ...kk, value: r3(kk.value + dReal) } : kk)) };
        next.push(...mvd.idx.map((j) => keyRef(p, j)));
      }
      onAnimateMany(ch, 'gdrag');
      onSel({ keys: next, row: row?.id ?? live.current.sel.row });
      setSnapLine(snapT !== undefined || snapV !== undefined ? { t: snapT, v: snapV } : null);
      setChip({ x: q.x, y: q.y, text: `${formatClock(k.t + dt)} · ${fmt(k.val + dv * kSpan)}` });
    }, () => {});
  };

  const startHandle = (e: RPointerEvent<SVGElement>, h: (typeof handles)[number]) => {
    if (e.button !== 0 || locked) return;
    e.stopPropagation(); e.preventDefault();
    const a0 = keyAnim(h.p); if (!a0) return;
    const side = h.which === 0 ? 'out' : 'in';
    listen({ [h.p]: a0 }, (m) => {
      const q = local(m), t = tOf(q.x), val = real(h.p, vOf(q.y));
      let next: KeyAnimation;
      if (mode === 'value') next = setSegmentBezier(a0, h.s, bezierFromHandle(h.bz, h.s, h.which, t, val));
      else { // tốc độ: ngang = ảnh hưởng, dọc = vận tốc (giữ chiều của đoạn)
        const span = h.s.tb - h.s.ta, sign = Math.sign(h.s.vb - h.s.va) || 1;
        const inf = h.which === 0 ? (t - h.s.ta) / span : (h.s.tb - t) / span;
        next = setVelocity(a0, tempoMap, h.key, side, m.altKey ? null : Math.max(0, val) * sign, inf);
      }
      // Tay cầm liên kết: keyframe đang thẳng hàng thì tay bên kia đi theo; nút Tách tay cầm hoặc Ctrl/⌘ khi kéo thì không.
      next = followHandle(a0, next, tempoMap, h.key, side, broken || m.ctrlKey || m.metaKey);
      onAnimateMany({ [h.p]: next }, 'ghandle');
      const kv = keyVelocity(next, tempoMap, h.key);
      setChip({ x: q.x, y: q.y, text: `${fmt(kv[`${side}Vel`] ?? 0)}/s · ${Math.round((kv[`${side}Inf`] ?? 0) * 100)}%` });
    }, () => {});
  };

  // Khung bao vùng chọn (≥ 2 keyframe khác thời điểm, đồ thị giá trị): kéo mép để co giãn thời gian quanh mép đối diện (Ctrl/⌘: quanh vạch phát).
  const selPts = keyPts.filter((k) => selSet.has(k.ref));
  const sbox = mode === 'value' && selPts.length >= 2 && Math.max(...selPts.map((k) => k.t)) - Math.min(...selPts.map((k) => k.t)) > 1e-6
    ? { t0: Math.min(...selPts.map((k) => k.t)), t1: Math.max(...selPts.map((k) => k.t)), y0: Math.min(...selPts.map((k) => yOf(k.v))), y1: Math.max(...selPts.map((k) => yOf(k.v))) }
    : null;
  const startScale = (e: RPointerEvent<SVGElement>, edge: 'l' | 'r') => {
    if (e.button !== 0 || locked || !sbox) return;
    e.stopPropagation(); e.preventDefault();
    const refs = selPts.map((k) => k.ref), groups = groupRefs(refs), orig = new Map<string, KeyAnimation>();
    for (const p of groups.keys()) { const a = keyAnim(p); if (a) orig.set(p, a); }
    const others = sel.keys.filter((r) => !groups.has(parseKeyRef(r)?.path ?? '')), targets = timeTargets(new Set(refs));
    const from = edge === 'r' ? sbox.t1 : sbox.t0, opp = edge === 'r' ? sbox.t0 : sbox.t1, p0 = local(e);
    listen(Object.fromEntries(orig), (m) => {
      const q = local(m), anchor = m.ctrlKey || m.metaKey ? playback.get().t : opp;
      let to = from + (q.x - p0.x) / pps, snapT: number | undefined;
      if (!m.altKey) { const st = snapTime(to, targets, pps); if (st.snapped) { to = st.t; snapT = st.t; } else to = Math.round(to / FRAME) * FRAME; }
      const f = scaleFactor(anchor, from, to), ch: Record<string, Animation> = {}, next: string[] = [];
      for (const [p, idx] of groups) {
        const a = orig.get(p); if (!a) continue;
        const r = scaleKeys(a, idx, anchor, f, duration, tempoMap);
        ch[p] = r.anim; next.push(...r.idx.map((j) => keyRef(p, j)));
      }
      onAnimateMany(ch, 'gscale');
      onSel({ keys: [...others, ...next], row: row?.id ?? live.current.sel.row });
      setSnapLine(snapT !== undefined ? { t: snapT } : null);
      setChip({ x: q.x, y: q.y, text: `×${fmt(f)} · ${formatClock(Math.abs(from - anchor) * f)}` });
    }, () => {});
  };

  const startBg = (e: RPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    const p = local(e);
    if (p.y < M.t) { // thước: kéo để tua (bắt dính keyframe; Alt để tắt)
      const seek = (x: number, alt: boolean) => { const raw = Math.max(0, Math.min(duration, tOf(x))); const s = alt ? { t: raw, snapped: false } : snapTime(raw, keyPts.map((k) => k.t), pps); playback.seek(s.t); };
      seek(p.x, e.altKey);
      const el: Window = window;
      const mv = (m: PointerEvent) => seek(local(m).x, m.altKey);
      const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      return;
    }
    // Khung kéo chọn: kéo trên nền để chọn keyframe của mọi đường trong khung (Shift/Ctrl: thêm vào vùng chọn); nhấp nền: bỏ chọn.
    const additive = e.shiftKey || e.ctrlKey || e.metaKey, base = additive ? sel.keys : [];
    const pts = keyPts.map((k) => ({ ref: k.ref, x: xOf(k.t), y: yOf(k.v) }));
    const el: Window = window; let moved = false, last = p;
    const mv = (m: PointerEvent) => {
      const q = local(m); last = q;
      if (!moved && Math.hypot(q.x - p.x, q.y - p.y) < DRAG_SLOP) return;
      moved = true; setMarquee({ x0: p.x, y0: p.y, x1: q.x, y1: q.y });
    };
    const up = () => {
      el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      setMarquee(null);
      if (!moved) { if (!additive) onSel({ keys: [], row: row?.id ?? live.current.sel.row }); return; }
      onSel({ keys: [...new Set([...base, ...keysInRect(pts, p.x, p.y, last.x, last.y)])], row: row?.id ?? live.current.sel.row });
    };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  // Cuộn: đi ngang theo thời gian; Ctrl/⌘+cuộn: thu phóng quanh con trỏ. Nghe bằng listener không passive để chặn trình duyệt phóng cả trang
  // (onWheel của React là passive). Khung nhìn đọc qua ref để listener gắn một lần.
  const viewRef = useRef({ v, pps, duration }); viewRef.current = { v, pps, duration };
  useEffect(() => {
    const el = svg.current; if (!el) return;
    const h = (e: globalThis.WheelEvent) => {
      e.preventDefault();
      const { v: cv, pps: cp, duration: dur } = viewRef.current, r = el.getBoundingClientRect(), t = cv.t0 + (e.clientX - r.left - M.l) / cp;
      if (e.ctrlKey || e.metaKey) {
        const k = Math.exp(e.deltaY * 0.002), t0 = t - (t - cv.t0) * k, t1 = t + (cv.t1 - t) * k;
        if (t1 - t0 > 0.05 && t1 - t0 < Math.max(30, dur * 2)) setView({ t0, t1 });
      } else { const d = (e.deltaX || e.deltaY) / cp; setView({ t0: cv.t0 + d, t1: cv.t1 + d }); }
    };
    el.addEventListener('wheel', h, { passive: false });
    return () => el.removeEventListener('wheel', h);
  }, [row?.id]);

  // ── bàn phím ──
  const removeSelected = () => {
    if (locked || !sel.keys.length) return;
    const ch: Record<string, Animation | null> = {};
    for (const [p, idx] of groupRefs(sel.keys)) { const a = keyAnim(p); if (a) ch[p] = removeKeys(a, idx); }
    commit(ch);
    onSel({ keys: [], row: sel.row });
  };
  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (isTextEntry(e.target)) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); removeSelected(); return; }
    if (e.key === 'Escape' && sel.keys.length) { e.preventDefault(); e.stopPropagation(); onSel(NO_SEL); return; }
    const mod = e.ctrlKey || e.metaKey;
    if (mod && !e.shiftKey && !e.altKey && e.code === 'KeyC' && sel.keys.length) {
      e.preventDefault(); e.stopPropagation();
      const keyed: Record<string, KeyAnimation> = {}; for (const p of groupRefs(sel.keys).keys()) { const a = keyAnim(p); if (a) keyed[p] = a; }
      keyClipboard.set(copyKeys(keyed, sel.keys, tempoMap)); return;
    }
    if (mod && !e.shiftKey && !e.altKey && e.code === 'KeyV' && keyClipboard.get()) {
      e.preventDefault(); e.stopPropagation();
      if (locked) return;
      const r = pasteIntoWidget(widget, keyClipboard.get()!, playback.get().t, duration, { tempoMap });
      if (Object.keys(r.changes).length) { commit(r.changes); onSel({ keys: r.refs, row: row?.id ?? sel.row }); }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyA') { e.preventDefault(); e.stopPropagation(); onSel({ keys: keyPts.map((k) => k.ref), row: row?.id ?? sel.row }); }
  };
  const onKeyKey = (e: KeyboardEvent<SVGElement>, k: (typeof keyPts)[number]) => {
    if (locked || mode !== 'value' || e.ctrlKey || e.metaKey) return;
    const a = keyAnim(k.p); if (!a) return;
    const big = e.shiftKey, st = (tickStep(vticks) / 10 || 0.1) * spanOf(k.p);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); e.stopPropagation();
      const r = moveKeys(a, [k.i], (e.key === 'ArrowLeft' ? -1 : 1) * (big ? 1 : FRAME), duration, tempoMap);
      commit({ [k.p]: r.anim }); onSel({ keys: [keyRef(k.p, r.idx[0])], row: row?.id ?? sel.row });
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault(); e.stopPropagation();
      const dv = (e.key === 'ArrowUp' ? 1 : -1) * st * (big ? 10 : 1);
      commit({ [k.p]: { ...a, keys: a.keys.map((kk, j) => (j === k.i ? { ...kk, value: r3((kk.value as number) + dv) } : kk)) } });
    } else if (e.key === 'Enter') { e.preventDefault(); playback.seek(k.t); }
  };

  // ── easing: sao chép/dán, thư viện ──
  const selByPath = groupRefs(sel.keys);
  const copySource = [...selByPath].map(([p, idx]) => { const a = keyAnim(p); return a ? easeOfKeys(a, tempoMap, idx) : undefined; }).filter((x) => x !== undefined);
  const copyable = copySource.length > 0 && copySource.every((x) => x !== 'mixed' && JSON.stringify(x) === JSON.stringify(copySource[0]));
  const [clip, setClip] = useState(easeClipboard.get());
  const pasteTargets = [...selByPath].filter(([p, idx]) => { const a = keyAnim(p); return !!a && segments(a, tempoMap).some((s) => idx.includes(s.b)); });
  const applyToSel = (ease: EaseSpec | undefined) => {
    if (locked) return;
    const ch: Record<string, Animation> = {};
    for (const [p, idx] of pasteTargets) { const a = keyAnim(p); if (a) ch[p] = applyEase(a, tempoMap, idx, ease); }
    commit(ch);
  };
  const [lib, setLib] = useState<SavedEase[]>(() => { try { return parseEaseLibrary(localStorage.getItem(EASE_LIBRARY_KEY)); } catch { return []; } });
  const saveLib = (next: SavedEase[]) => { setLib(next); try { localStorage.setItem(EASE_LIBRARY_KEY, JSON.stringify(next)); } catch { /* đầy hoặc bị chặn: vẫn dùng được trong phiên */ } };
  const [libOpen, setLibOpen] = useState(false);
  const libBtn = useRef<HTMLButtonElement>(null);
  const closeLib = (refocus: boolean) => { setLibOpen(false); if (refocus) libBtn.current?.focus(); };
  const currentBez = copyable ? bezierOf(copySource[0] as EaseSpec) : null;

  // ── ô số vận tốc/ảnh hưởng (một keyframe) ──
  const one = sel.keys.length === 1 ? parseKeyRef(sel.keys[0]) : null;
  const oneAnim = one ? keyAnim(one.path) : null;
  const vel = one && oneAnim && graphable(oneAnim) ? keyVelocity(oneAnim, tempoMap, one.i) : null;
  const setVel = (side: 'in' | 'out', velV: number | null, inf: number | null) => { if (one && oneAnim && !locked) commit({ [one.path]: setVelocity(oneAnim, tempoMap, one.i, side, velV, inf) }); };

  // ── tay cầm và cách đi hàng loạt (1.1) ──
  const selGraph = [...selByPath].filter(([p]) => graphable(keyAnim(p)));
  const canHandles = !locked && mode !== 'accel' && selGraph.some(([p, idx]) => { const a = keyAnim(p)!, segs = segments(a, tempoMap); return idx.some((i) => segs.some((s) => s.a === i || s.b === i)); });
  const handleOp = (op: typeof flattenKeys) => {
    if (!canHandles) return;
    const ch: Record<string, Animation> = {};
    for (const [p, idx] of selGraph) ch[p] = op(keyAnim(p)!, tempoMap, idx);
    commit(ch);
  };
  const interpSel = [...selByPath].flatMap(([p, idx]) => { const a = keyAnim(p); const m = a ? interpOfKeys(a, idx) : undefined; return m ? [m] : []; });
  const interpNow = interpSel.length ? (interpSel.every((m) => m === interpSel[0]) ? interpSel[0] : 'mixed') : null;
  const setInterpSel = (m: InterpMode) => {
    if (locked) return;
    const ch: Record<string, Animation> = {};
    for (const [p, idx] of selByPath) { const a = keyAnim(p); if (a) ch[p] = setInterp(a, idx, m); }
    commit(ch);
  };

  // ── Bake (1.1): dòng đang chọn có Theo nhạc hoặc biểu thức → keyframe thật, lấy mẫu mỗi khung trên khoảng hiển thị của lớp ──
  const bakeRow = rows.find((r) => r.id === sel.row);
  const bakeFields = (bakeRow?.fields ?? []).filter((f) => { const a = animate[f.path]; return !!a && !isKeyAnim(a); });
  const [baked, setBaked] = useState<{ row: string; text: string } | null>(null);
  const canBake = !locked && !!sample && duration > 0 && bakeFields.length > 0;
  const doBake = () => {
    if (!canBake || !bakeRow) return;
    const span = bakeSpan(clipsOf(widget, duration), duration);
    const out = bakeFields.flatMap((f) => { const r = bakePath(f.kind, (t) => sample!(f.path, t), span, tempoMap); return r ? [{ f, r }] : []; });
    if (!out.length) return;
    commit(Object.fromEntries(out.map(({ f, r }) => [f.path, r.anim])), 'bake');
    const nk = Math.max(...out.map((x) => x.r.keys)), raised = out.find((x) => x.r.raised);
    setBaked({ row: bakeRow.id, text: raised ? i18n.t('web.expr.bake.raised', { n: nk, pct: i18n.number(raised.r.tolerancePct) }) : i18n.t('web.graph.baked', { n: nk }) });
  };
  const bakeBar = bakeFields.length > 0 && (
    <span className="flex items-center gap-2">
      <button type="button" className="btn-ghost" disabled={!canBake} onClick={doBake} title={!sample || !(duration > 0) ? i18n.t('web.expr.bake.noProject') : i18n.t('web.graph.bakeHint')} data-testid="graph-bake">{i18n.t('web.graph.bake')}</button>
    </span>
  );
  const bakedNote = baked && baked.row === bakeRow?.id ? <p className="px-2 py-1 text-xs leading-snug text-muted" role="status" data-testid="graph-baked">{baked.text}</p> : null;

  // ── chọn thuộc tính vẽ chồng ──
  const [propsOpen, setPropsOpen] = useState(false);
  const propsBtn = useRef<HTMLButtonElement>(null);
  const togglePin = (id: string) => setPinned({ wid: widget.id, ids: pinned.includes(id) ? pinned.filter((x) => x !== id) : [...pinned, id] });

  if (!row || !paths.length) {
    return (
      <div className="flex h-full min-h-0 flex-col" data-testid="graph-editor-empty">
        <p className="px-4 py-3 text-xs leading-snug text-muted" data-testid="graph-empty">{i18n.t('web.graph.empty')}</p>
        {bakeBar && <div className="px-3">{bakeBar}</div>}
        {bakedNote}
      </div>
    );
  }
  const strokeOf = (p: string) => STROKES[Math.max(0, paths.indexOf(p)) % STROKES.length];
  return (
    <div className="flex h-full min-h-0 flex-col outline-none" tabIndex={-1} onKeyDown={onKeys} data-testid="graph-editor">
      <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1 border-b border-line px-2 py-1">
        <span className="max-w-[10rem] truncate text-xs font-medium text-fg" title={label(row)} data-testid="graph-row">{label(row)}</span>
        <div className="relative">
          <button ref={propsBtn} type="button" className="btn-ghost" aria-expanded={propsOpen} aria-haspopup="dialog" onClick={() => setPropsOpen((o) => !o)} title={i18n.t('web.graph.propsHint')} data-testid="graph-props">
            {i18n.t('web.graph.props')}{shownRows.length > 1 ? ` (${shownRows.length})` : ''}
          </button>
          {propsOpen && <PropsPicker rows={graphRows.map((r) => ({ id: r.id, name: label(r), primary: r.id === row.id, on: shownRows.some((s) => s.id === r.id), stroke: shownRows.some((s) => s.id === r.id) ? strokeOf(r.paths.find((p) => paths.includes(p)) ?? '') : null }))}
            onToggle={togglePin} onClose={(refocus) => { setPropsOpen(false); if (refocus) propsBtn.current?.focus(); }} />}
        </div>
        <div className="seg" role="radiogroup" aria-label={i18n.t('web.graph.kind')}>
          {(['value', 'speed', 'accel'] as const).map((m) => <button key={m} type="button" role="radio" aria-checked={mode === m} className="seg-btn px-2" onClick={() => setMode(m)} data-testid={`graph-mode-${m}`}>{i18n.t(`web.graph.${m}`)}</button>)}
        </div>
        <button type="button" className="tog" aria-pressed={view === null} onClick={() => setView(null)} aria-label={i18n.t('web.graph.fit')} title={`${i18n.t('web.graph.fit')} (Ctrl+scroll)`} data-testid="graph-fit"><FitWidth className="h-3.5 w-3.5" /></button>
        <button type="button" className="tog !w-auto px-1.5 text-xs" aria-pressed={normalize} onClick={() => setNormalize((x) => !x)} title={i18n.t('web.graph.normalizeHint')} data-testid="graph-normalize">{i18n.t('web.graph.normalize')}</button>
        <button type="button" className="tog !w-auto px-1.5 text-xs" aria-pressed={ghostOn} onClick={() => setGhostOn((x) => !x)} title={i18n.t('web.graph.ghostHint')} data-testid="graph-ghost-toggle">{i18n.t('web.graph.ghost')}</button>
        <span aria-hidden className="mx-0.5 h-4 w-px bg-line" />
        <button type="button" className="btn-ghost" disabled={!canHandles} onClick={() => handleOp(flattenKeys)} title={i18n.t('web.graph.flattenHint')} data-testid="graph-flatten">{i18n.t('web.graph.flatten')}</button>
        <button type="button" className="btn-ghost" disabled={!canHandles} onClick={() => handleOp(alignKeys)} title={i18n.t('web.graph.alignHint')} data-testid="graph-align">{i18n.t('web.graph.align')}</button>
        <button type="button" className="tog !w-auto px-1.5 text-xs" aria-pressed={broken} onClick={() => setBroken((x) => !x)} title={i18n.t('web.graph.breakHint')} data-testid="graph-break">{i18n.t('web.graph.break')}</button>
        <Select aria-label={i18n.t('web.anim.interp')} title={i18n.t('web.anim.interp')} className="h-6 py-0 pl-1.5 pr-6 text-xs" value={interpNow === null || interpNow === 'mixed' ? MIXED : interpNow} disabled={locked || interpNow === null}
          onChange={(e) => { if (e.target.value !== MIXED) setInterpSel(e.target.value as InterpMode); }} data-testid="graph-interp">
          {(interpNow === null || interpNow === 'mixed') && <option value={MIXED} disabled>{interpNow === 'mixed' ? i18n.t('web.keyinsp.mixed') : i18n.t('web.anim.interp')}</option>}
          {(['linear', 'hold', 'smooth'] as const).map((m) => <option key={m} value={m}>{i18n.t(`web.anim.interp.${m}`)}</option>)}
        </Select>
        <span aria-hidden className="mx-0.5 h-4 w-px bg-line" />
        <button type="button" className="btn-ghost" disabled={!copyable} onClick={() => { easeClipboard.set(copySource[0] === 'linear' ? undefined : copySource[0] as EaseSpec); setClip(easeClipboard.get()); }} data-testid="graph-copy-ease">{i18n.t('web.graph.copyEase')}</button>
        <button type="button" className="btn-ghost" disabled={locked || clip === null || !pasteTargets.length} onClick={() => clip !== null && applyToSel(clip ?? undefined)} data-testid="graph-paste-ease">{i18n.t('web.graph.pasteEase')}</button>
        <div className="relative">
          <button ref={libBtn} type="button" className="btn-ghost" aria-expanded={libOpen} aria-haspopup="dialog" onClick={() => setLibOpen((o) => !o)} data-testid="graph-library">{i18n.t('web.graph.library')}</button>
          {libOpen && <EaseLibrary lib={lib} current={currentBez} onShare={currentBez ? async (info, opts) => { const payload = { kind: 'easing', bezier: currentBez } as const; downloadBytes(await buildPresetPack(info, payload, [], new Date(), opts.preview ? await packPreviewPng(payload) : undefined), presetFileName(info.name)); } : undefined} canApply={!locked && pasteTargets.length > 0}
            onApply={(e) => { applyToSel(e); }} onSave={() => currentBez && saveLib(addSavedEase(lib, nextEaseName(lib, i18n.t('web.graph.curveName')), currentBez))}
            onRemove={(name) => saveLib(lib.filter((x) => x.name !== name))} onClose={closeLib} />}
        </div>
        {bakeBar}
        {vel && (
          <div className="ml-auto flex flex-wrap items-center gap-x-3 gap-y-1" data-testid="graph-velocity">
            {(['in', 'out'] as const).map((side) => {
              const vv = vel[`${side}Vel`], inf = vel[`${side}Inf`];
              if (vv === null || inf === null) return null;
              return (
                <div key={side} className="flex items-center gap-1 text-xs text-muted">
                  <span className="shrink-0">{i18n.t(`web.graph.${side}`)}</span>
                  <span className="w-16 shrink-0" title={i18n.t('web.graph.velocity')}><NumberField label={`${i18n.t(`web.graph.${side}`)}: ${i18n.t('web.graph.velocity')}`} value={vv} spec={{ step: 1 }} disabled={locked} onChange={(x) => setVel(side, x, null)} /></span>
                  <span className="w-14 shrink-0" title={i18n.t('web.graph.influence')}><NumberField label={`${i18n.t(`web.graph.${side}`)}: ${i18n.t('web.graph.influence')}`} value={Math.round(inf * 1000) / 10} spec={{ min: 10, max: 100, step: 1, units: { '%': 1 } }} disabled={locked} onChange={(x) => setVel(side, null, x / 100)} /></span>
                </div>
              );
            })}
            <span className="sr-only">{i18n.t('web.graph.velocity')} · {i18n.t('web.graph.influence')}</span>
          </div>
        )}
      </div>
      {bakedNote}
      <div ref={setBoxEl} className="relative min-h-0 flex-1 overflow-hidden" data-testid="graph-plot">
        <svg ref={svg} width={size.w} height={size.h} className="absolute inset-0 block touch-none select-none" onPointerDown={startBg}
          role="group" aria-label={`${i18n.t('web.graph.region')}: ${shownRows.map(label).join(', ')}`}>
          {/* thước thời gian */}
          <rect x={0} y={0} width={size.w} height={M.t} className="fill-surface" />
          <line x1={0} y1={M.t} x2={size.w} y2={M.t} className="stroke-line" />
          {tticks.map((tt) => (
            <g key={tt}>
              <line x1={xOf(tt)} y1={M.t - 5} x2={xOf(tt)} y2={size.h} className="stroke-line" strokeOpacity={0.6} />
              <text x={xOf(tt) + 3} y={M.t - 7} className="fill-muted text-[11px] tabular-nums">{rulerLabel(tt, step)}</text>
            </g>
          ))}
          {/* trục giá trị (chuẩn hoá: phần trăm của tầm riêng từng đường) */}
          {vticks.map((vv) => (
            <g key={vv}>
              <line x1={M.l} y1={yOf(vv)} x2={size.w - M.r} y2={yOf(vv)} className="stroke-line" strokeOpacity={vv === 0 ? 1 : 0.5} />
              <text x={M.l - 6} y={yOf(vv) + 3.5} textAnchor="end" className="fill-muted text-[11px] tabular-nums">{tickLabel(vv)}</text>
            </g>
          ))}
          {/* đường cong "ma": trước lần sửa gần nhất, mờ, nét đứt mảnh */}
          {ghostCurves.map((c) => <path key={`ghost-${c.p}`} d={pathD(c.pts)} className="pointer-events-none fill-none stroke-muted" strokeWidth={1} strokeDasharray="3 3" strokeOpacity={0.6} data-testid={`graph-ghost-${c.p}`} />)}
          {/* đường cong: không dùng màu nhấn (DESIGN.md); mỗi đường một kiểu nét (mực, độ đậm, nét đứt) + nhãn ở mép phải */}
          {curves.map((c, k) => {
            const st = STROKES[k % STROKES.length], name = curveName(c.p);
            return (
              <g key={c.p}>
                <path d={pathD(c.pts)} className={`fill-none ${st.cls}`} strokeWidth={st.w} strokeDasharray={st.dash} strokeLinejoin="round" data-testid={`graph-curve-${c.p}`} />
                {name && <text x={size.w - M.r - 2} y={labelYs[k]} textAnchor="end" className="pointer-events-none fill-muted text-[11px]" data-testid={`graph-label-${c.p}`}>{name}</text>}
              </g>
            );
          })}
          {/* vạch dẫn bắt dính */}
          {snapLine?.t !== undefined && <line x1={xOf(snapLine.t)} y1={M.t} x2={xOf(snapLine.t)} y2={size.h} className="stroke-guide" />}
          {snapLine?.v !== undefined && <line x1={M.l} y1={yOf(snapLine.v)} x2={size.w - M.r} y2={yOf(snapLine.v)} className="stroke-guide" />}
          {/* vạch phát */}
          <Playhead playback={playback} t0={v.t0} t1={v.t1} xOf={xOf} y0={M.t} y1={size.h} />
          {/* khung bao vùng chọn: kéo hai mép để co giãn thời gian */}
          {sbox && (
            <g data-testid="graph-scale-box">
              <rect x={xOf(sbox.t0) - 8} y={sbox.y0 - 10} width={xOf(sbox.t1) - xOf(sbox.t0) + 16} height={sbox.y1 - sbox.y0 + 20} className="pointer-events-none fill-none stroke-control" strokeDasharray="3 2" />
              {(['l', 'r'] as const).map((edge) => {
                const x = edge === 'l' ? xOf(sbox.t0) - 8 : xOf(sbox.t1) + 8;
                return (
                  <g key={edge}>
                    <rect x={x - 1.5} y={(sbox.y0 + sbox.y1) / 2 - 8} width={3} height={16} className="pointer-events-none fill-fg" />
                    <rect x={x - 6} y={sbox.y0 - 10} width={12} height={sbox.y1 - sbox.y0 + 20} className={`fill-transparent ${locked ? '' : 'cursor-ew-resize'}`}
                      onPointerDown={(e) => startScale(e, edge)} aria-hidden data-testid={`graph-scale-${edge}`}><title>{i18n.t('web.graph.scaleHint')}</title></rect>
                  </g>
                );
              })}
            </g>
          )}
          {/* tay cầm */}
          {handles.map((h, k) => (
            <g key={`${h.p}-${h.s.a}-${h.which}-${k}`}>
              <line x1={xOf(h.from[0])} y1={yOf(h.from[1])} x2={xOf(h.at[0])} y2={yOf(h.at[1])} className="pointer-events-none stroke-control" strokeWidth={1.25} strokeDasharray={h.approx ? '3 2' : undefined} />
              {/* Xấp xỉ (easing có tên không phải bezier): chấm rỗng nét đứt; kéo thì đoạn chuyển thành cubic-bezier. */}
              <circle cx={xOf(h.at[0])} cy={yOf(h.at[1])} r={4.5} className={`pointer-events-none stroke-fg [stroke-width:1.5] ${h.approx ? 'fill-none' : 'fill-surface'}`} strokeDasharray={h.approx ? '2 1.5' : undefined} />
              <circle cx={xOf(h.at[0])} cy={yOf(h.at[1])} r={12} className={`fill-transparent ${locked ? '' : 'cursor-grab active:cursor-grabbing'}`}
                onPointerDown={(e) => startHandle(e, h)} aria-hidden data-testid={`graph-handle-${h.which}`} data-approx={h.approx || undefined}>
                {h.approx && <title>{i18n.t('web.graph.handleApprox', { name: easeName(h.ease) })}</title>}
              </circle>
            </g>
          ))}
          {/* keyframe */}
          {keyPts.filter((k) => k.t >= v.t0 - 1 && k.t <= v.t1 + 1).map((k) => {
            const on = selSet.has(k.ref), x = xOf(k.t), y = yOf(k.v);
            return (
              <g key={k.ref}>
                <rect x={x - 4.5} y={y - 4.5} width={9} height={9} className={`pointer-events-none ${on ? 'fill-accent stroke-accent' : 'fill-surface stroke-muted'}`} strokeWidth={1.5} />
                <rect x={x - 12} y={y - 12} width={24} height={24} tabIndex={0} role="button" aria-pressed={on}
                  aria-label={i18n.t('web.graph.key', { name: keyName(k.p), time: formatClock(k.t), value: fmt(keyAnim(k.p)!.keys[k.i].value as number) })}
                  className={`fill-transparent outline-none focus-visible:stroke-focus [stroke-width:2] ${locked || mode !== 'value' ? 'cursor-pointer' : 'cursor-move'}`}
                  onPointerDown={(e) => startKey(e, k)} onKeyDown={(e) => onKeyKey(e, k)} data-key={k.ref} data-testid="graph-key" />
              </g>
            );
          })}
          {/* khung kéo chọn */}
          {marquee && <rect x={Math.min(marquee.x0, marquee.x1)} y={Math.min(marquee.y0, marquee.y1)} width={Math.abs(marquee.x1 - marquee.x0)} height={Math.abs(marquee.y1 - marquee.y0)} className="pointer-events-none fill-none stroke-control" strokeDasharray="3 2" data-testid="graph-marquee" />}
        </svg>
        {chip && <span className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded border border-control bg-raised px-1.5 py-0.5 text-[11px] tabular-nums text-fg" style={{ left: Math.min(Math.max(chip.x, 64), size.w - 64), top: Math.max(chip.y - 10, 28) }} data-testid="graph-chip">{chip.text}</span>}
      </div>
    </div>
  );
}

/** Chọn thuộc tính vẽ chồng: mỗi dòng số có keyframe một ô đánh dấu, kèm mẫu kiểu nét đang dùng. Dòng đang chọn luôn hiện. */
function PropsPicker({ rows, onToggle, onClose }: {
  rows: { id: string; name: string; primary: boolean; on: boolean; stroke: (typeof STROKES)[number] | null }[]; onToggle(id: string): void; onClose(refocus: boolean): void;
}) {
  const { i18n } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('input:not([disabled])')?.focus();
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node) && !(e.target as HTMLElement)?.closest?.('[data-testid="graph-props"]')) onClose(false); };
    window.addEventListener('pointerdown', away); return () => window.removeEventListener('pointerdown', away);
  }, [onClose]);
  return (
    <div ref={ref} role="dialog" aria-label={i18n.t('web.graph.props')} className="absolute bottom-full left-0 z-40 mb-1 max-h-72 w-60 overflow-auto rounded border border-control bg-surface p-1.5"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(true); } }} data-testid="graph-props-list">
      <ul>
        {rows.map((r) => (
          <li key={r.id}>
            <label className="flex min-h-[var(--hit)] cursor-pointer items-center gap-2 rounded px-1.5 text-xs text-fg hover:bg-raised" title={r.primary ? i18n.t('web.graph.current') : r.name}>
              <input type="checkbox" checked={r.on} disabled={r.primary} onChange={() => onToggle(r.id)} data-testid={`graph-prop-${r.id}`} />
              <svg viewBox="0 0 24 8" className="h-2 w-6 shrink-0" aria-hidden>{r.stroke && <line x1={0} y1={4} x2={24} y2={4} className={r.stroke.cls} strokeWidth={r.stroke.w} strokeDasharray={r.stroke.dash} />}</svg>
              <span className="min-w-0 truncate">{r.name}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Vạch phát: thành phần riêng nên lúc đang phát chỉ nó vẽ lại, không phải cả đồ thị. */
function Playhead({ playback, t0, t1, xOf, y0, y1 }: { playback: Playback; t0: number; t1: number; xOf(t: number): number; y0: number; y1: number }) {
  const t = usePlayback(playback, (s) => s.t);
  if (t < t0 || t > t1) return null;
  return <line x1={xOf(t)} y1={y0} x2={xOf(t)} y2={y1} className="pointer-events-none stroke-fg" data-testid="graph-playhead" />;
}

/** Thư viện easing: đường cong dựng sẵn (cùng danh sách EASE_OPTIONS với ô Đường cong, áp đúng tên, không thay bằng bezier) và đường cong đã lưu, mỗi mục có hình thu nhỏ đúng hàm Render Core. */
function EaseLibrary({ lib, current, canApply, onApply, onSave, onRemove, onClose, onShare }: {
  lib: readonly SavedEase[]; current: Bezier | null; canApply: boolean; onShare?(info: PresetInfo, opts: { preview: boolean }): Promise<void>;
  onApply(e: EaseSpec | undefined): void; onSave(): void; onRemove(name: string): void; onClose(refocus: boolean): void;
}) {
  const { i18n } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button:not([disabled])')?.focus();
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node) && !(e.target as HTMLElement)?.closest?.('[data-testid="graph-library"]')) onClose(false); };
    window.addEventListener('pointerdown', away); return () => window.removeEventListener('pointerdown', away);
  }, [onClose]);
  const item = (key: string, name: string, ease: EaseSpec | undefined, remove?: () => void) => (
    <li key={key} className="flex items-center">
      <button type="button" className="flex min-h-[var(--hit)] min-w-0 flex-1 items-center gap-2 rounded px-1.5 text-left text-xs text-fg hover:bg-raised disabled:cursor-not-allowed disabled:opacity-50" disabled={!canApply}
        onClick={() => onApply(ease)} title={name} data-testid={`ease-lib-${key}`}>
        <EaseThumb ease={ease} /><span className="min-w-0 truncate">{name}</span>
      </button>
      {remove && <button type="button" className="btn-ghost shrink-0" onClick={remove} aria-label={i18n.t('web.graph.removeSaved', { name })} title={i18n.t('web.graph.removeSaved', { name })}>×</button>}
    </li>
  );
  return (
    <div ref={ref} role="dialog" aria-label={i18n.t('web.graph.library')} className="absolute bottom-full left-0 z-40 mb-1 max-h-72 w-64 overflow-auto rounded border border-control bg-surface p-1.5 shadow-none"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(true); } }} data-testid="ease-library">
      <button type="button" className="btn-ghost mb-1 w-full !justify-start text-left" disabled={!current} title={current ? undefined : i18n.t('web.graph.bezierOnly')} onClick={onSave} data-testid="ease-lib-save">{i18n.t('web.graph.save')}</button>
      <div className="mb-1">{onShare ? <SharePreset kind="easing" defaultName="" onShare={onShare} /> : <button type="button" className="btn btn-block" disabled title={i18n.t('web.graph.bezierOnly')} data-testid="preset-share-easing">{i18n.t('web.share.open')}</button>}</div>
      {lib.length > 0 && <>
        <p className="px-1.5 pb-0.5 pt-1 text-[11px] font-medium text-muted">{i18n.t('web.graph.saved')}</p>
        <ul>{lib.map((s) => item(`saved-${s.name}`, s.name, { cubicBezier: [...s.bezier] as Bezier }, () => onRemove(s.name)))}</ul>
      </>}
      <p className="px-1.5 pb-0.5 pt-1 text-[11px] font-medium text-muted">{i18n.t('web.graph.builtin')}</p>
      <ul>{EASE_OPTIONS.map((nm) => item(nm, nm, easeOfName(nm)))}</ul>
    </div>
  );
}
const r3 = (x: number) => Math.round(x * 1000) / 1000;
/** Số ngắn cho nhãn trục và chip: tối đa 3 chữ số thập phân, bỏ số 0 thừa. */
const fmt = (x: number) => String(Math.abs(x) >= 1000 ? Math.round(x) : r3(x));
const velOut = (s: Segment, bz: Bezier) => { const h = s.tb - s.ta; return h > 0 ? startSlope(bz) * (s.vb - s.va) / h : 0; };
const velIn = (s: Segment, bz: Bezier) => { const h = s.tb - s.ta; return h > 0 ? endSlope(bz) * (s.vb - s.va) / h : 0; };
/** Gia tốc tại keyframe (lệch vào trong đoạn như speedAt). */
function accelAt(a: KeyAnimation, tempoMap: readonly TempoPoint[], t: number, last: boolean): number {
  const e = 0.01, at = last ? t - e : t + e;
  return sampleAccel(a, tempoMap, at, at, 1)[0][1];
}
/** Tốc độ tại keyframe trên đồ thị tốc độ: tốc độ của đoạn đi ra (keyframe cuối: đoạn đi vào); lấy lệch một chút để không rơi vào điểm gãy. */
function speedAt(a: KeyAnimation, tempoMap: readonly TempoPoint[], t: number, last: boolean): number {
  const e = 0.01, at = last ? t - e : t + e; // lớn hơn bước sai phân của trackSpeed (1/240 s)
  return Math.abs(sampleGraph(a, tempoMap, at, at, 1, 'speed')[0][1]);
}
