// Timeline lớp (tầng 1, D-69, T-112; UI-DIRECTION 5.3, DESIGN.md "Timeline lớp"): thay danh sách Lớp cũ. Bên trái là cột lớp (tay nắm đổi thứ tự,
// tên, mắt, khoá, nút mở keyframe), bên phải là thước và các thanh: mỗi thanh là một khoảng hiển thị của lớp, như clip trong Premiere/After Effects.
// Trên cùng là làn Phase (mốc đoạn bài, dùng cho chỗ giữ {phase}). Một vùng cuộn chung cho hai chiều: cột lớp dính trái, thước dính trên.
//
// Chuột: kéo giữa thanh để dời (mọi lớp đang chọn cùng dời, keyframe đi theo), kéo mép để cắt (keyframe đứng yên); bắt dính vạch phát, mép thanh khác,
// phase và phách (Alt để tắt). Nhấp đúp thanh: mở keyframe của lớp (tầng 2), hoặc mở precomp. Ctrl+cuộn thu phóng ngang, Alt+cuộn đổi độ cao hàng.
// Bàn phím (khi timeline có focus): Ctrl+K tách lớp tại vạch phát, Ctrl+G gom thành precomp, [ / ] đưa đầu/cuối thanh tới vạch phát,
// Alt+[ / Alt+] cắt đầu/cuối tại vạch phát, Alt+←/→ dời 1/30 s (thêm Shift: 1 s), ↑/↓ chọn lớp trên/dưới, Enter mở. Phép thuần ở lib/layerTimeline.ts.
// Nhiều lớp (T-23): mũi tên cạnh tên lớp (hoặc phím U với các lớp đang chọn) mở các dòng thuộc tính đang animate ngay dưới hàng lớp; keyframe là hình
// thoi chọn được xuyên lớp (nhấp, Shift/Ctrl thêm, kéo khung trên chỗ trống), kéo để dời mọi keyframe đang chọn trong một bước hoàn tác (bắt dính như
// thanh), Delete xoá, Ctrl+C/V sao chép/dán tại vạch phát, Alt+←/→ dời; nhấp đúp mở tầng 2 của lớp đó. Phép thuần ở lib/layerKeys.ts.
import { createPortal } from 'react-dom';
import { Fragment, memo, useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { PlayingBarcode } from './Barcode.tsx';
import { buildBarGrid, MAX_PHASES, MAX_PHASE_NAME, compOf, isKeyAnim, type Animation, type ChordSeg, type NoteStyle, type Phase, type ProjectTrack, type SceneDocument, type TempoPoint, type TrackIndex, type TrackRange, type WidgetSpec } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import type { Playback } from '../lib/playback.ts';
import type { Gesture } from '../lib/storeReact.ts';
import { isTextEntry } from '../lib/a11y.ts';
import { isContextClick } from '../lib/contextMenu.ts';
import { clickIsKeyboard } from '../lib/paintDrag.ts';
import { formatClock } from '../lib/timeFormat.ts';
import { DRAG_SLOP, ROW_H, barTicks, beatTimes, clampPps, fitPps, rulerLabel, rulerStep, rulerTicks, snapTime, xToTime, zoomAround } from '../lib/timeline.ts';
import { dragTrackRangeEdge } from '../lib/trackRanges.ts';
import { clipEdges, clipsOf, gridTimes, lengthTargets, markersToPhases, moveLayers, pickLayers, sceneBands, sceneGroup, setFade, splitAtTimes, trimLayer, trimMany, type Clip, type GridStep } from '../lib/layerTimeline.ts';
import type { AnimEdit, LayerEdit } from '../lib/commands.ts';
import { animLines, copyLayerKeys, hasAnim, keysInRect, layerClipboard, layerKeyRef, liveRefs, parseLayerKeyRef, pasteLayerKeys, removeLayerKeys, shiftLayerKeys, summaryTimes, type AnimLine, type KeyLine, type LayerEdits } from '../lib/layerKeys.ts';
import { sourceLabel } from '../lib/animateFields.ts';
import { rowLabel, type VKey } from '../lib/timelineRows.ts';
import { QuickMusicButton } from './QuickMusic.tsx';
import { PANEL_LIMITS } from '../lib/panelLayout.ts';
import { useFlip } from '../lib/useFlip.ts';
import { PRESET_MIME, carriesPreset } from '../lib/presetDrag.ts';
import { useMenuPlacement } from '../lib/useMenuPlacement.ts';
import { ColorField } from './ColorField.tsx';
import { isShown, type TrackView } from './TrackPanel.tsx';
import { Splitter } from './Splitter.tsx';
import { LaneScrollbar, useLaneWheel } from './LaneScroll.tsx';
import { PAD, PlayheadHead, PlayheadLine, type KeySel } from './KeyframeTimeline.tsx';
import { ChevronRight, Diamond, Download, Eye, EyeOff, FitWidth, Flag, Grip, Lock, Plus, Precomp, RowsShorter, RowsTaller, Scissors, Unlock, ZoomIn, ZoomOut } from './Icons.tsx';

const FRAME = 1 / 30;
const ROW_MIN = 24, ROW_MAX = 64, ROW_STEP = 8;
/** Bề rộng vùng nắm ở hai mép thanh (px). */
const EDGE = 6;
const LAYER_MIME = 'text/x-dawviz-layer';
/** Cùng loại dữ liệu kéo với tay nắm track của Xem trước (TrackPanel). */
const TRACK_MIME = 'text/x-dawviz-track';
/** Độ cao một làn tham chiếu nhạc (px). */
const MUSIC_H = 20;
/** Thước hai dòng (D-86): vị trí nhạc (ô nhịp) ở trên, thời gian ở dưới. */
const RULER_H = 36;
/** Độ cao một dòng thuộc tính đang animate dưới hàng lớp (px, như hàng của tầng keyframe). */
const SUB_H = ROW_H;
/** Chiều cao tối thiểu của hàng Cảnh khi có cảnh chồng nhau (hai nửa, mỗi nửa ≥ 17 px). */
const SCENE_SPLIT_H = 40;

export interface LayerTimelineProps {
  /** Khung nhìn đang mở (gốc hoặc một precomp, lib/compLens.ts): mốc thời gian theo toàn bài. */
  scene: SceneDocument;
  /** Thứ tự lớp như danh sách: trên cùng trước. */
  order: string[];
  duration: number;
  tempoMap: readonly TempoPoint[];
  playback: Playback;
  phases: Phase[];
  onPhases(list: Phase[], key?: string): void;
  /** Đổi các đoạn track của một lớp bằng cách kéo mép đoạn trên làn (T-52). Vắng: làn đoạn chỉ để xem. */
  onTrackRanges?(id: string, ranges: TrackRange[]): void;
  selected: string[];
  onSelect(ids: string[]): void;
  /** Chuột phải lên tên hoặc thanh của một lớp (T-138); `from` là nơi nhận lại tiêu điểm khi menu đóng. */
  onLayerMenu?(id: string, at: { x: number; y: number }, from: HTMLElement): void;
  locked: ReadonlySet<string>;
  onLock(id: string): void;
  onLockAll(): void;
  name(id: string): string;
  onVisible(id: string, v: boolean): void;
  onAllVisible(): void;
  /** Kéo qua các mắt/khoá (lib/paintDrag.ts), gắn ở cột lớp. */
  onPaint(e: RPointerEvent<HTMLElement>): void;
  onMoveLayer(id: string, to: number): void;
  onLayers(kind: LayerEdit, next: { widgets: WidgetSpec[] }, key?: string): void;
  onOpenKeys(id: string): void;
  /** Mở tầng 2 của lớp `id` với vùng chọn `sel` (nhấp đúp keyframe, hoặc dòng Theo nhạc/biểu thức để sửa ở mục Keyframe). */
  onOpenKey?(id: string, sel: KeySel): void;
  /** Sửa hoạt hình của nhiều lớp trong MỘT lệnh (editWidgetAnimation, T-23). Vắng: dòng thuộc tính chỉ để xem. */
  onAnimEdit?(edits: Record<string, AnimEdit>, key?: string): void;
  onOpenComp(id: string): void;
  onSplit(): void;
  /** Cắt các lớp `ids` tại các mốc `times` (Cắt mỗi…, Cảnh từ phase) kèm chép `layoutRef`/`propsRef` như Ctrl+K; một bước hoàn tác. Vắng: tự thay widget qua `onLayers`. */
  onSplitAt?(ids: string[], times: number[]): void;
  /** Thả một ô phong cách (`PRESET_MIME`, giá trị `style:<id>` / `user:<id>`) lên thanh của lớp precomp `layerId`. Vắng: thanh không nhận thả. */
  onDropPreset?(layerId: string, payload: string): void;
  /** Thả ô phong cách vào chỗ trống của Timeline gốc (D-87): `t` = giây tại điểm thả. Chỉ dùng khi không mở precomp (`bounds` rỗng). */
  onDropStyleAt?(t: number, payload: string): void;
  onPrecompose(): void;
  /** Đang ở trong precomp: các khoảng (thời gian toàn bài) mà lớp precomp đang hiện; ngoài đó làm mờ. */
  bounds: { from: number; to: number }[] | null;
  /** Làn tham chiếu nhạc (chỉ xem và bắt dính): nốt của từng track và hợp âm theo thời gian. Vắng = chưa có dự án. */
  music?: { tracks: readonly TrackIndex[]; chords: readonly ChordSeg[] };
  /** Marker của dự án (P-10): có thì làn Phase có nút "Lấy phase từ marker" (một bước hoàn tác, T-52). */
  markers?: readonly { name: string; timeSeconds: number }[];
  /** Khoá track (D-57, T-52): track đã khoá không đổi được ẩn/hiện, solo, màu, thứ tự, độ sáng ở bảng Track. Trạng thái phiên. */
  trackLocks?: ReadonlySet<string>;
  onLockTrack?(id: string): void;
  /** Chỉnh track ngay trên làn Nhạc (T-127), cùng Doc và cùng lệnh với danh sách Track của Xem trước: sửa ở đây thì Xem trước đổi theo. Vắng: hàng track chỉ có tên và khoá. */
  trackEdit?: TrackEdit;
  tree: number;
  onTree(px: number): void;
  onTreeReset(): void;
  gesture: Gesture;
  /** Nút Thêm widget (menu) ở góc trái trên. */
  addMenu: ReactNode;
  /** Ô đổi tên đang mở (id lớp) và cách áp/huỷ: logic kiểm tên ở Editor. */
  editing: string | null;
  onEdit(id: string | null): void;
  renameInput(id: string): ReactNode;
}

/** Track của dự án và các lệnh như danh sách Track ở Xem trước (App.tsx: moveTrack, toggleHidden, toggleSolo, patchTrackStyle). */
export interface TrackEdit {
  /** Mọi track theo thứ tự đang dùng, kể cả track đang ẩn. */
  tracks: readonly ProjectTrack[];
  view: TrackView;
  /** Ghi đè kiểu nốt theo track (màu riêng: `customColor`). */
  overrides: Readonly<Record<string, Partial<NoteStyle>>>;
  onMove(id: string, to: number): void;
  onToggleHidden(id: string): void;
  onToggleSolo(id: string): void;
  /** Kéo qua cột mắt hoặc S để đặt cùng một giá trị cho nhiều track (một bước hoàn tác cho cả lần kéo). */
  onPaint(kind: 'hide' | 'solo', id: string, on: boolean): void;
  /** Hàng "Tất cả track": mắt (hiện hết trước rồi mới ẩn hết), S (bỏ mọi solo), khoá (khoá hết rồi mở hết). Track đã khoá đứng yên. */
  onToggleAllHidden(): void;
  onClearSolo(): void;
  /** Đặt khoá cho một track (kéo qua cột khoá) và khoá/mở khoá tất cả. */
  onSetLock(id: string, on: boolean): void;
  onLockAll(): void;
  onStyle(id: string, patch: Partial<NoteStyle> | null): void;
}

/** Một hàng track của làn Nhạc: track, nốt đang vẽ (vắng khi track đang ẩn) và màu đang dùng. */
interface MusicRow { id: string; name: string; color: string; ti?: TrackIndex; shown: boolean }

type DragState =
  | { kind: 'clip'; mode: 'move' | 'in' | 'out'; id: string; clip: Clip; ids: string[]; snap0: WidgetSpec[]; x0: number; moved: boolean; targets: number[]; lens: { t: number; id: string; len: number }[] }
  | { kind: 'fade'; which: 'in' | 'out'; id: string; fade0: number; snap0: WidgetSpec[]; x0: number; moved: boolean }
  | { kind: 'range'; id: string; i: number; edge: 'from' | 'to'; snap0: TrackRange[]; x0: number; t0: number; moved: boolean; targets: number[] }
  | { kind: 'phase'; i: number; snap0: Phase[]; x0: number; moved: boolean; targets: number[] };

export function LayerTimeline(props: LayerTimelineProps) {
  const { scene, order, duration, tempoMap, playback, phases, onPhases, selected, onSelect, locked, name, onLayers, gesture, tree } = props;
  const { i18n } = useI18n();
  const byId = useMemo(() => new Map(scene.widgets.map((w) => [w.id, w])), [scene.widgets]);
  const layers = order.map((id) => byId.get(id)).filter((w): w is WidgetSpec => !!w);
  const sel = new Set(selected);
  const [rowH, setRowH] = useState(ROW_MIN + ROW_STEP);
  // ── dòng animate và keyframe nhiều lớp (T-23) ──
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
  const [keySelRaw, setKeySel] = useState<string[]>([]);
  // Dòng của mỗi lớp tính lại chỉ khi hoạt hình của lớp đó đổi (kéo một lớp không làm tính lại 50 lớp khác).
  const lineCache = useRef(new WeakMap<object, { tm: readonly TempoPoint[]; type: string; lines: AnimLine[] }>());
  const linesOf = (w: WidgetSpec): AnimLine[] => {
    if (!w.animate) return [];
    const c = lineCache.current.get(w.animate);
    if (c && c.tm === tempoMap && c.type === w.type) return c.lines;
    const lines = animLines(w, tempoMap);
    lineCache.current.set(w.animate, { tm: tempoMap, type: w.type, lines });
    return lines;
  };
  // Vùng chọn chỉ giữ keyframe còn tồn tại (sau hoàn tác, xoá thuộc tính…).
  const keySel = useMemo(() => liveRefs(scene.widgets, keySelRaw), [scene.widgets, keySelRaw]);
  const toggleExpand = (ids: readonly string[]) => setExpanded((s) => {
    const can = ids.filter((id) => { const w = byId.get(id); return !!w && hasAnim(w); });
    if (!can.length) return s;
    const n = new Set(s), close = can.every((id) => s.has(id));
    for (const id of can) if (close) n.delete(id); else n.add(id);
    return n;
  });
  // Nhóm "Nhạc" (làn hợp âm + một làn mỗi track) dưới làn Phase, đóng sẵn; mở thì các lớp lùi xuống.
  const [musicOpen, setMusicOpen] = useState(false);
  const music = props.music, trackEdit = props.trackEdit;
  // Hàng track: có trackEdit thì là mọi track theo thứ tự (kể cả track ẩn, để bật lại được), nốt lấy từ chỉ mục của track đang hiện.
  const trackRows = useMemo<MusicRow[]>(() => {
    if (!music) return [];
    if (!trackEdit) return music.tracks.map((ti) => ({ id: ti.track.id, name: ti.track.name, color: ti.track.color, ti, shown: true }));
    const idx = new Map(music.tracks.map((ti) => [ti.track.id, ti]));
    return trackEdit.tracks.map((t) => ({ id: t.id, name: t.name, color: trackEdit.overrides[t.id]?.customColor ?? t.color, ti: idx.get(t.id), shown: isShown(t.id, trackEdit.view) }));
  }, [music, trackEdit]);
  const musicAst = useMemo(() => ({ meta: { totalDurationSeconds: duration }, tracks: (music?.tracks ?? []).map((ti) => ti.track) }), [music, duration]);
  const hiddenIds = trackRows.filter((r) => !r.shown).map((r) => r.id);
  const musicShownKey = hiddenIds.join('|');
  const musicShown = useMemo(() => { const h = new Set(musicShownKey ? musicShownKey.split('|') : []); return (id: string) => !h.has(id); }, [musicShownKey]);
  const musicRows = music ? 1 + (trackEdit ? 1 : 0) + trackRows.length : 0; // hợp âm + (hàng Tất cả track) + mỗi track một làn
  const allRow = musicOpen && !!trackEdit;
  const tHidden = trackEdit ? trackRows.filter((r) => trackEdit.view.hidden.has(r.id)).length : 0, tLocked = props.trackLocks ? trackRows.filter((r) => props.trackLocks!.has(r.id)).length : 0;
  const tAllHidden = tHidden > 0 && tHidden === trackRows.length, tAllLocked = tLocked > 0 && tLocked === trackRows.length, tSolo = (trackEdit?.view.solo.size ?? 0) > 0;
  const tEyeLabel = i18n.t(tHidden ? 'web.tracks.allShow' : 'web.tracks.allHide'), tSoloLabel = i18n.t(tSolo ? 'web.tracks.soloClear' : 'web.tracks.soloNone'), tLockLabel = i18n.t(tAllLocked ? 'web.tracks.allUnlock' : 'web.tracks.allLock');
  const head = ROW_H + (music ? ROW_H + (musicOpen ? musicRows * MUSIC_H : 0) : 0);
  // Vị trí dọc của từng lớp (toạ độ trong vùng làn): hàng lớp, rồi khi mở rộng thêm một dòng SUB_H cho mỗi thuộc tính đang animate.
  const rowsLayout: { w: WidgetSpec; lines: AnimLine[]; top: number }[] = [];
  let bodyH = 0;
  // Hàng Cảnh (D-86 mục 3): các precomp không chồng nhau dùng chung MỘT hàng ở đầu danh sách lớp; mỗi thành viên có `top` của hàng đó và không có dòng animate.
  const [dropOver, setDropOver] = useState<string | null>(null); // thanh precomp đang có ô phong cách kéo qua (viền nét đứt)
  const [apart, setApart] = useState(false);
  const [styleAt, setStyleAt] = useState<number | null>(null); // ô phong cách đang kéo qua chỗ trống: vạch dọc tại thời điểm thả (D-87) // "Tách hàng": mỗi cảnh một hàng như thường (giữ trong phiên làm việc của Timeline)
  const sceneIds = sceneGroup(layers, duration);
  const sceneSet: ReadonlySet<string> | null = sceneIds.length && !apart ? new Set(sceneIds) : null;
  const sceneTop = head;
  // Cảnh chồng nhau ở chỗ chuyển cảnh nằm xen kẽ nửa trên / nửa dưới của hàng gộp; khi có thì hàng cao thêm để mỗi nửa vẫn đọc được tên.
  const bands = sceneSet ? sceneBands(layers, sceneIds, duration) : {};
  const sceneH = Object.keys(bands).length ? Math.max(rowH, SCENE_SPLIT_H) : rowH;
  const sceneNo = new Map(sceneIds.map((id, k) => [id, k + 1])); // số thứ tự theo thời gian, hiện ở hàng riêng khi Tách hàng
  if (sceneIds.length) bodyH += sceneSet ? sceneH : rowH; // hàng đầu luôn có chỗ: hàng Cảnh, hoặc (khi Tách hàng) dải có nút Gộp hàng
  for (const w of layers) {
    if (sceneSet?.has(w.id)) { rowsLayout.push({ w, lines: [], top: sceneTop }); continue; }
    const lines = expanded.has(w.id) ? linesOf(w) : []; rowsLayout.push({ w, lines, top: head + bodyH }); bodyH += rowH + lines.length * SUB_H;
  }
  const topOf = new Map(rowsLayout.map((r) => [r.w.id, r.top]));
  // Chọn lớp (cột tên, thanh lớp): Shift chọn dãy theo thứ tự hàng đang hiện (hàng Cảnh gộp ở đầu, theo thời gian), Ctrl/⌘ thêm/bớt một lớp.
  const anchor = useRef<string | null>(null);
  const pickLayer = (id: string, e: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }): string[] => {
    const rows = sceneSet ? [...sceneIds, ...layers.filter((w) => !sceneSet.has(w.id)).map((w) => w.id)] : layers.map((w) => w.id);
    const r = pickLayers(rows, selected, anchor.current, id, { shift: e.shiftKey, toggle: e.ctrlKey || e.metaKey });
    anchor.current = r.anchor;
    return r.selected;
  };
  // Dòng có keyframe của lớp không khoá (đích của khung chọn).
  const keyLines: KeyLine[] = rowsLayout.flatMap((r) => (locked.has(r.w.id) ? [] : r.lines.flatMap((l, k) => (l.mode === 'keys' ? [{ layer: r.w.id, top: r.top + rowH + k * SUB_H, height: SUB_H, vkeys: l.vkeys }] : []))));

  // ── kích thước và thu phóng (như KeyframeTimeline) ──
  const scroller = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ w: 0, left: 0, top: 0, h: 0 });
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const read = () => setView((v) => (v.w === el.clientWidth && v.left === el.scrollLeft && v.top === el.scrollTop && v.h === el.clientHeight ? v : { w: el.clientWidth, left: el.scrollLeft, top: el.scrollTop, h: el.clientHeight }));
    read();
    let raf = 0;
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(read); };
    el.addEventListener('scroll', onScroll, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(read) : null; ro?.observe(el);
    return () => { el.removeEventListener('scroll', onScroll); ro?.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  // Đổi thứ tự lớp hoặc track: hàng (cột trái) và làn của lớp trượt tới chỗ mới (FLIP 150 ms, lib/useFlip.ts).
  useFlip(scroller, order.join('\n'), 'data-layer');
  useFlip(scroller, order.join('\n'), 'data-lane');
  useFlip(scroller, trackRows.map((r) => r.id).join('\n'), 'data-music-track');
  const laneW = Math.max(120, view.w - tree - 16);
  const fit = fitPps(laneW - PAD, duration);
  const [zoom, setZoom] = useState<number | null>(null);
  const pps = zoom === null ? fit : clampPps(zoom, fit);
  const contentW = PAD + Math.max(laneW - PAD, duration * pps) + 16;
  // Đoạn thời gian đang thấy trên làn (giây), làm tròn theo 1/4 khung nhìn để không tính lại mã vạch ở mỗi pixel cuộn.
  const musicView = useMemo(() => {
    const vis = Math.max(1, view.w - tree), q = vis / 4;
    const left = Math.floor(Math.max(0, view.left - PAD) / q) * q;
    return { from: Math.min(duration, left / pps), to: Math.min(duration, (left + vis + q) / pps) };
  }, [view.left, view.w, tree, pps, duration]);
  const live = useRef({ pps, fit, tree, rowH, head, topOf, keySel, keyLines, laneW }); live.current = { pps, fit, tree, rowH, head, topOf, keySel, keyLines, laneW };
  // Phần đang thấy để chỉ vẽ dòng và hình thoi trong đó (bài dài, nhiều lớp). Chưa đo được (0) thì vẽ hết.
  const keyWin = view.w > 0 ? { from: musicView.from - 16 / pps, to: musicView.to + 16 / pps } : { from: -Infinity, to: Infinity };
  const vWin = view.h > 0 ? { from: view.top - RULER_H - 4 * SUB_H, to: view.top - RULER_H + view.h + 4 * SUB_H } : { from: -Infinity, to: Infinity };
  const zoomBy = (factor: number) => {
    const el = scroller.current, L = live.current; if (!el) return;
    const ax = Math.min(laneW, Math.max(0, playback.get().t * L.pps - el.scrollLeft));
    const z = zoomAround(L.pps, factor, ax, el.scrollLeft, L.fit);
    setZoom(z.pps <= L.fit * 1.0001 ? null : z.pps);
    requestAnimationFrame(() => { el.scrollLeft = z.scrollLeft; });
  };
  // Vào precomp (D-86): thu phóng để khoảng [min từ, max tới] của lớp COMP (cộng 20 % mỗi bên) vừa làn; thoát thì trả lại mức thu phóng và vị trí cuộn cũ của tầng đó.
  const boundsKey = props.bounds?.length ? `${Math.min(...props.bounds.map((b) => b.from))}|${Math.max(...props.bounds.map((b) => b.to))}` : '';
  const zoomStack = useRef<{ key: string; zoom: number | null; left: number }[]>([]);
  const zoomNow = useRef<number | null>(null); zoomNow.current = zoom;
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const st = zoomStack.current, L = live.current;
    const smooth = typeof matchMedia === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto';
    const go = (z: number | null, left: number) => { setZoom(z); requestAnimationFrame(() => { if (typeof el.scrollTo === 'function') el.scrollTo({ left, behavior: smooth }); else el.scrollLeft = left; }); };
    if (!boundsKey) { const first = st[0]; st.length = 0; if (first) go(first.zoom, first.left); return; }
    const back = st.findIndex((e) => e.key === boundsKey);
    if (back >= 0) { const e = st[back + 1]; st.length = back + 1; if (e) go(e.zoom, e.left); return; }
    const [a, b] = boundsKey.split('|').map(Number), pad = (b - a) * 0.2, span = b - a + 2 * pad;
    if (!(span > 0)) return;
    st.push({ key: boundsKey, zoom: zoomNow.current, left: el.scrollLeft });
    const target = clampPps((L.laneW - PAD) / span, L.fit);
    go(target <= L.fit * 1.0001 ? null : target, Math.max(0, (a - pad) * target));
  }, [boundsKey]);
  const rows = (d: number) => setRowH((h) => Math.min(ROW_MAX, Math.max(ROW_MIN, h + d * ROW_STEP)));
  // Cuộn thường trên làn: sang trái/phải khi đã phóng to (Shift: lên/xuống); thanh cuộn ngang bắt đầu ở vạch cột tên.
  useLaneWheel(scroller, () => live.current.tree);
  // Ctrl/⌘ + cuộn: thu phóng ngang quanh con trỏ; Alt + cuộn: đổi độ cao hàng (thu phóng dọc).
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const h = (e: WheelEvent) => {
      if (e.altKey && !(e.ctrlKey || e.metaKey)) { e.preventDefault(); setRowH((v) => Math.min(ROW_MAX, Math.max(ROW_MIN, v + (e.deltaY < 0 ? ROW_STEP : -ROW_STEP)))); return; }
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const r = el.getBoundingClientRect(), L = live.current, ax = e.clientX - r.left - L.tree - PAD;
      if (ax < -PAD) return;
      const z = zoomAround(L.pps, Math.exp(-e.deltaY * 0.0015), ax, el.scrollLeft, L.fit);
      setZoom(z.pps <= L.fit * 1.0001 ? null : z.pps);
      requestAnimationFrame(() => { el.scrollLeft = z.scrollLeft; });
    };
    el.addEventListener('wheel', h, { passive: false });
    return () => el.removeEventListener('wheel', h);
  }, []);

  // ── đích bắt dính ──
  const beats = useMemo(() => beatTimes(tempoMap, duration), [tempoMap, duration]);
  const chordStarts = useMemo(() => (musicOpen && music ? music.chords.filter((c) => c.name).map((c) => c.start) : []), [musicOpen, music]);
  const targetsFor = (skip: ReadonlySet<string>, skipPhase = -1) => [playback.get().t, 0, duration, ...phases.filter((_, k) => k !== skipPhase).map((p) => p.start), ...clipEdges(scene.widgets, skip, duration), ...chordStarts, ...beats];

  // ── kéo thanh / mép thanh / mốc phase ──
  const drag = useRef<DragState | null>(null);
  const [snapLine, setSnapLine] = useState<number | null>(null);
  const [chip, setChip] = useState<{ t: number; y: number; text?: string } | null>(null);
  const endDrag = () => {
    const d = drag.current; drag.current = null; setSnapLine(null); setChip(null);
    if (d?.moved) gesture?.end();
  };
  useEffect(() => () => { if (drag.current?.moved) gesture?.end(); }, [gesture]);
  const onMove = (e: PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x0;
    if (!d.moved) { if (Math.abs(dx) < DRAG_SLOP) return; d.moved = true; gesture?.begin(); }
    const L = live.current, raw = dx / L.pps;
    if (d.kind === 'phase') {
      const p0 = d.snap0[d.i], s = e.altKey ? { t: p0.start + raw, snapped: false } : snapTime(p0.start + raw, d.targets, L.pps);
      const t = Math.min(duration, Math.max(0, s.t));
      onPhases(d.snap0.map((p, k) => (k === d.i ? { ...p, start: Math.round(t * 1000) / 1000 } : p)).sort((a, b) => a.start - b.start), 'phasedrag');
      setSnapLine(s.snapped ? t : null); setChip({ t, y: 0 });
      return;
    }
    const y = L.topOf.get(d.id) ?? L.head; // dưới làn phase, làn nhạc và các lớp phía trên (kể cả dòng đã mở rộng)
    if (d.kind === 'range') {
      const want = d.t0 + raw, s = e.altKey ? { t: want, snapped: false } : snapTime(want, d.targets, L.pps);
      const next = dragTrackRangeEdge(d.snap0, d.i, d.edge, s.t);
      if (!next) return;
      const at = next[d.i][d.edge] as number;
      props.onTrackRanges?.(d.id, next);
      setSnapLine(s.snapped && Math.abs(at - s.t) < 1e-3 ? at : null); setChip({ t: at, y });
      return;
    }
    if (d.kind === 'fade') {
      // tay nắm hiện dần kéo sang phải thì dài hơn; tay nắm ẩn dần kéo sang trái thì dài hơn
      const w0 = d.snap0.find((w) => w.id === d.id)!, w1 = setFade(w0, d.which, d.fade0 + (d.which === 'in' ? raw : -raw), duration);
      onLayers('fadeClip', { widgets: d.snap0.map((w) => (w.id === d.id ? w1 : w)) }, 'clipfade');
      const f = d.which === 'in' ? w1.visibility!.fadeIn : w1.visibility!.fadeOut, c = clipsOf(w1, duration)[0];
      setChip({ t: d.which === 'in' ? c.from + f : c.to - f, y, text: i18n.t(d.which === 'in' ? 'web.layers.fadeInChip' : 'web.layers.fadeOutChip', { s: i18n.number(f, { maximumFractionDigits: 2 }) }) });
      return;
    }
    if (d.mode === 'move') {
      // bắt dính đầu hoặc cuối thanh đang nắm, đầu nào gần đích hơn
      const a = snapTime(d.clip.from + raw, d.targets, L.pps), b = snapTime(d.clip.to + raw, d.targets, L.pps);
      const pick = e.altKey ? { dt: raw, line: null } : a.snapped && (!b.snapped || Math.abs(a.t - d.clip.from - raw) <= Math.abs(b.t - d.clip.to - raw)) ? { dt: a.t - d.clip.from, line: a.t } : b.snapped ? { dt: b.t - d.clip.to, line: b.t } : { dt: raw, line: null };
      const r = moveLayers(d.snap0, d.ids, pick.dt, tempoMap);
      onLayers('moveClips', { widgets: r.widgets }, 'clipdrag');
      setSnapLine(pick.line !== null && r.dt === pick.dt ? pick.line : null); setChip({ t: d.clip.from + r.dt, y });
      return;
    }
    // cắt mép: bắt dính mép thanh khác, vạch phát, phase, phách; hoặc độ dài bằng một thanh khác (nhãn "= <lớp>")
    const edge0 = d.mode === 'in' ? d.clip.from : d.clip.to, want = edge0 + raw;
    const se = e.altKey ? { t: want, snapped: false } : snapTime(want, d.targets, L.pps);
    const sl = e.altKey ? { t: want, snapped: false } : snapTime(want, d.lens.map((x) => x.t), L.pps);
    const byLen = sl.snapped && (!se.snapped || Math.abs(sl.t - want) < Math.abs(se.t - want));
    const t = byLen ? sl.t : se.t, eq = byLen ? d.lens.find((x) => x.t === sl.t) : undefined;
    const ws = trimMany(d.snap0, d.ids, { id: d.id, clip: d.clip.i }, d.mode, t, duration);
    onLayers('trimClip', { widgets: ws }, 'cliptrim');
    const c1 = clipsOf(ws.find((w) => w.id === d.id)!, duration)[d.clip.i];
    const at = d.mode === 'in' ? c1.from : c1.to;
    setSnapLine(byLen || se.snapped ? at : null);
    setChip({ t: at, y, ...(eq && Math.abs(at - t) < 1e-6 ? { text: i18n.t('web.layers.sameLength', { name: name(eq.id), len: formatClock(eq.len) }) } : {}) });
  };
  const listen = () => {
    const up = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); endDrag(); };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  };
  const startClip = (e: RPointerEvent<HTMLElement>, w: WidgetSpec, clip: Clip) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    if (isContextClick(e)) return; // macOS Ctrl+bấm: menu chuột phải lo việc chọn
    const add = e.shiftKey || e.ctrlKey || e.metaKey;
    const picked = pickLayer(w.id, e);
    const nextSel = !add && sel.has(w.id) ? selected : picked; // bấm thường lên lớp đang chọn: giữ cả vùng chọn để kéo dời
    if (nextSel.join() !== selected.join()) onSelect(nextSel);
    if (!add && keySelRaw.length) setKeySel([]);
    if (locked.has(w.id) || add) return;
    const fade = (e.target as HTMLElement).closest<HTMLElement>('[data-fade]')?.dataset.fade as 'in' | 'out' | undefined;
    if (fade) {
      const v = w.visibility;
      drag.current = { kind: 'fade', which: fade, id: w.id, fade0: v ? (fade === 'in' ? v.fadeIn : v.fadeOut) : 0, snap0: scene.widgets, x0: e.clientX, moved: false };
      listen(); return;
    }
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect(), x = e.clientX - r.left;
    const mode = x <= EDGE ? 'in' : x >= r.width - EDGE ? 'out' : 'move';
    // dời: mọi lớp đang chọn; cắt mép: lớp này và các lớp đang chọn khác (cùng phía, cùng khoảng dời)
    const ids = nextSel.filter((id) => !locked.has(id) && byId.has(id));
    const skip = new Set(ids);
    const lens = mode === 'move' ? [] : lengthTargets(scene.widgets, skip, duration, mode === 'out' ? clip.from : clip.to, mode);
    drag.current = { kind: 'clip', mode, id: w.id, clip, ids, snap0: scene.widgets, x0: e.clientX, moved: false, targets: targetsFor(skip), lens };
    listen();
  };
  const startRange = (e: RPointerEvent<HTMLElement>, w: WidgetSpec, i: number, edge: 'from' | 'to') => {
    const r = w.trackRanges?.[i];
    if (e.button !== 0 || !r || locked.has(w.id)) return;
    e.stopPropagation();
    if (!sel.has(w.id)) onSelect([w.id]);
    drag.current = { kind: 'range', id: w.id, i, edge, snap0: w.trackRanges!, x0: e.clientX, t0: (edge === 'from' ? r.from : r.to) as number, moved: false, targets: targetsFor(new Set([w.id])) };
    listen();
  };
  const nudgeRange = (e: KeyboardEvent<HTMLElement>, w: WidgetSpec, i: number, edge: 'from' | 'to') => {
    const r = w.trackRanges?.[i];
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || !r || locked.has(w.id)) return;
    e.preventDefault(); e.stopPropagation();
    const next = dragTrackRangeEdge(w.trackRanges!, i, edge, (edge === 'from' ? r.from : (r.to as number)) + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : FRAME));
    if (next) props.onTrackRanges?.(w.id, next);
  };
  const startPhase = (e: RPointerEvent<HTMLElement>, i: number) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    drag.current = { kind: 'phase', i, snap0: phases, x0: e.clientX, moved: false, targets: targetsFor(new Set(), i) };
    listen();
  };

  // ── thước: kéo để tua; vạch phát bắt dính vào mép thanh và phase (Alt để tắt) ──
  const scrub = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const ruler = e.currentTarget, targets = targetsFor(new Set()).slice(1);
    const seek = (x: number, alt: boolean) => {
      const L = live.current, raw = xToTime(x - ruler.getBoundingClientRect().left - PAD, L.pps, duration);
      const s = alt ? { t: raw, snapped: false } : snapTime(raw, targets, L.pps);
      playback.seek(s.t); setSnapLine(s.snapped ? s.t : null);
    };
    seek(e.clientX, e.altKey);
    const move = (m: PointerEvent) => seek(m.clientX, m.altKey);
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); setSnapLine(null); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  };

  // ── phase ──
  const [phaseEdit, setPhaseEdit] = useState<number | null>(null);
  const addPhase = (t: number) => {
    if (phases.length >= MAX_PHASES) return;
    const at = Math.round(Math.min(duration, Math.max(0, t)) * 1000) / 1000;
    if (phases.some((p) => Math.abs(p.start - at) < 1e-3)) return;
    const n = phases.length + 1;
    const list = [...phases, { name: i18n.t('web.phase.defaultName', { n }), start: at }].sort((a, b) => a.start - b.start);
    onPhases(list); setPhaseEdit(list.findIndex((p) => p.start === at));
  };
  const renamePhase = (i: number, raw: string) => {
    setPhaseEdit(null);
    const v = raw.replace(/\s+/g, ' ').trim().slice(0, MAX_PHASE_NAME);
    if (!v || v === phases[i]?.name) return;
    onPhases(phases.map((p, k) => (k === i ? { ...p, name: v } : p)));
  };
  const removePhase = (i: number) => onPhases(phases.filter((_, k) => k !== i));

  // ── thao tác bàn phím trên lớp đang chọn ──
  const movable = selected.filter((id) => byId.has(id) && !locked.has(id));
  // Cắt mỗi… (D-86 mục 6): các lớp đang chọn bị cắt tại mọi mốc lưới nhạc nằm trong thanh; MỘT bước hoàn tác.
  const splitEvery = (step: GridStep) => {
    if (!movable.length) return;
    const times = gridTimes(tempoMap, duration, step);
    if (props.onSplitAt) { props.onSplitAt(movable, times); return; }
    const r = splitAtTimes(scene, movable, times, duration);
    if (r.copies.length) onLayers('splitLayer', { widgets: r.widgets });
  };
  // Cảnh từ phase: mọi lớp precomp chưa khoá bị cắt tại mỗi mốc phase nằm trong chúng, để mỗi phase bắt đầu một cảnh.
  const compIds = layers.filter((w) => compOf(w) && !locked.has(w.id)).map((w) => w.id);
  const scenesFromPhases = () => {
    const times = phases.map((p) => p.start);
    if (props.onSplitAt) { props.onSplitAt(compIds, times); return; }
    const r = splitAtTimes(scene, compIds, times, duration);
    if (r.copies.length) onLayers('splitLayer', { widgets: r.widgets });
  };
  // Thời điểm dưới con trỏ khi kéo ô phong cách qua làn (null: không mang ô phong cách, hoặc đang ở cột tên).
  const dropTime = (e: DragEvent<HTMLElement>): number | null => {
    const el = lanesRef.current; if (!el || !carriesPreset(e)) return null;
    if ((e.target as Element | null)?.closest?.('[data-comp-drop]')) return null; // thanh precomp tự nhận thả (áp vào cảnh đó)
    const sc = scroller.current?.getBoundingClientRect();
    if (sc && e.clientX < sc.left + tree) return null;
    return xToTime(e.clientX - el.getBoundingClientRect().left - PAD, pps, duration);
  };
  const nudge = (dt: number) => { if (movable.length) onLayers('moveClips', { widgets: moveLayers(scene.widgets, movable, dt, tempoMap).widgets }); };

  // ── keyframe nhiều lớp: mọi thay đổi của một thao tác là MỘT lệnh (một bước hoàn tác) ──
  const editKeys = (e: LayerEdits, key?: string) => {
    if (!props.onAnimEdit || !Object.keys(e).length) return;
    props.onAnimEdit(Object.fromEntries(Object.entries(e).map(([id, animate]) => [id, { animate }])), key);
  };
  const editableRefs = (refs: readonly string[]) => (props.onAnimEdit ? refs.filter((r) => { const p = parseLayerKeyRef(r); return !!p && byId.has(p.id) && !locked.has(p.id); }) : []);
  const nudgeKeys = (dt: number) => {
    const refs = editableRefs(keySel); if (!refs.length) return;
    const r = shiftLayerKeys(scene.widgets, refs, dt, duration, tempoMap);
    editKeys(r.edits, 'mknudge'); setKeySel(r.refs);
  };
  const deleteKeys = () => { const refs = editableRefs(keySel); if (!refs.length) return; editKeys(removeLayerKeys(scene.widgets, refs)); setKeySel([]); };
  const copyKeys = () => { const c = copyLayerKeys(scene.widgets, keySel, tempoMap); if (c) layerClipboard.set(c); };
  /** Dán tại vạch phát: bản sao nhiều lớp về lớp nguồn; bản sao một lớp vào các lớp đang chọn (không chọn: lớp nguồn). */
  const pasteKeys = () => {
    const c = layerClipboard.get(); if (!c || !props.onAnimEdit) return;
    const r = pasteLayerKeys(scene.widgets, c, movable, playback.get().t, duration, locked, { tempoMap });
    editKeys(r.edits); if (r.refs.length) setKeySel(r.refs);
  };
  /** Thời điểm keyframe khác (không nằm trong vùng đang kéo): dòng đã mở rộng theo từng hình thoi, lớp đang gập theo keyframe tóm tắt. */
  const otherKeyTimes = (picked: ReadonlySet<string>): number[] => {
    const out: number[] = [], busy = new Set([...picked].map((r) => parseLayerKeyRef(r)?.id));
    for (const r of rowsLayout) {
      if (r.lines.length) { for (const l of r.lines) for (const v of l.vkeys) if (!v.refs.some((x) => picked.has(layerKeyRef(r.w.id, x)))) out.push(v.t); }
      else if (!busy.has(r.w.id)) out.push(...summaryTimes(r.w, tempoMap));
    }
    return out;
  };
  /** Chọn (nhấp; Shift/Ctrl/⌘ thêm hoặc bớt) rồi kéo để dời mọi keyframe đang chọn ở mọi lớp; bắt dính như thanh (Alt để tắt). */
  const startKey = (e: RPointerEvent<HTMLElement>, id: string, lineTop: number, vk: VKey) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    if (locked.has(id)) return;
    const mine = vk.refs.map((r) => layerKeyRef(id, r)), cur = live.current.keySel, on = mine.some((r) => cur.includes(r));
    const add = e.shiftKey || e.ctrlKey || e.metaKey;
    if (add && on) { setKeySel(cur.filter((r) => !mine.includes(r))); return; }
    const next = add ? [...cur, ...mine] : on ? cur : mine;
    setKeySel(next);
    if (add) return;
    const pick = editableRefs(next); if (!pick.length) return;
    const snap0 = scene.widgets, picked = new Set(pick), grabT = vk.t, x0 = e.clientX;
    const targets = [...targetsFor(new Set()), ...otherKeyTimes(picked)];
    let moved = false;
    const move = (m: PointerEvent) => {
      const dx = m.clientX - x0;
      if (!moved) { if (Math.abs(dx) < DRAG_SLOP) return; moved = true; gesture?.begin(); }
      const L = live.current;
      let target = grabT + dx / L.pps, snapped = false;
      if (!m.altKey) ({ t: target, snapped } = snapTime(target, targets, L.pps));
      const r = shiftLayerKeys(snap0, pick, target - grabT, duration, tempoMap);
      editKeys(r.edits, 'mkdrag'); setKeySel(r.refs);
      setSnapLine(snapped && Math.abs(r.dt - (target - grabT)) < 1e-6 ? grabT + r.dt : null);
      setChip({ t: grabT + r.dt, y: lineTop });
    };
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      setSnapLine(null); setChip(null);
      if (moved) gesture?.end();
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  };
  /** Bàn phím trên hình thoi (Enter/Space): chọn (Shift thêm) và đưa vạch phát tới đó. */
  const pickKey = (id: string, vk: VKey, add: boolean) => {
    if (locked.has(id)) return;
    const mine = vk.refs.map((r) => layerKeyRef(id, r));
    setKeySel(add ? [...new Set([...live.current.keySel, ...mine])] : mine);
    playback.seek(vk.t);
  };
  /** Nhấp tên dòng: chọn mọi keyframe của dòng (Shift/Ctrl/⌘ thêm). */
  const pickLine = (id: string, l: AnimLine, add: boolean) => {
    if (locked.has(id) || l.mode !== 'keys') return;
    const mine = l.vkeys.flatMap((v) => v.refs.map((r) => layerKeyRef(id, r)));
    setKeySel(add ? [...new Set([...live.current.keySel, ...mine])] : mine);
  };
  const openKey = (id: string, s: KeySel) => { if (props.onOpenKey) props.onOpenKey(id, s); else open(id); };
  // Hàm gọi lại ổn định cho các làn đã memo (đọc trạng thái mới nhất qua ref).
  const act = useRef({ startKey, pickKey, openKey }); act.current = { startKey, pickKey, openKey };
  const onKeyDown = useCallback((e: RPointerEvent<HTMLElement>, id: string, top: number, vk: VKey) => act.current.startKey(e, id, top, vk), []);
  const onKeyPick = useCallback((id: string, vk: VKey, add: boolean) => act.current.pickKey(id, vk, add), []);
  const onKeyOpen = useCallback((id: string, s: KeySel) => act.current.openKey(id, s), []);

  // ── khung chọn keyframe: kéo trên chỗ trống của làn (xuyên mọi lớp đang mở rộng) ──
  const lanesRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const startLanes = (e: RPointerEvent<HTMLDivElement>) => {
    const tgt = e.target as HTMLElement, empty = tgt === e.currentTarget;
    if (e.button !== 0 || isContextClick(e) || !lanesRef.current || !(empty || tgt.hasAttribute('data-lane') || tgt.hasAttribute('data-sublane'))) return;
    const add = e.shiftKey || e.ctrlKey || e.metaKey;
    const r0 = lanesRef.current.getBoundingClientRect(), p0 = { x: e.clientX - r0.left, y: e.clientY - r0.top };
    const base = add ? live.current.keySel : [];
    let moved = false;
    const move = (m: PointerEvent) => {
      const rr = lanesRef.current?.getBoundingClientRect(); if (!rr) return;
      const p = { x: m.clientX - rr.left, y: m.clientY - rr.top }, q0 = { x: p0.x + (r0.left - rr.left), y: p0.y + (r0.top - rr.top) };
      if (!moved && Math.hypot(p.x - q0.x, p.y - q0.y) < DRAG_SLOP) return;
      moved = true;
      setBox({ x0: q0.x, y0: q0.y, x1: p.x, y1: p.y });
      const L = live.current;
      const picked = keysInRect(L.keyLines, q0.y, p.y, (Math.min(q0.x, p.x) - PAD) / L.pps, (Math.max(q0.x, p.x) - PAD) / L.pps);
      setKeySel([...new Set([...base, ...picked])]);
    };
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      setBox(null);
      if (moved || add) return;
      setKeySel([]);
      if (empty) onSelect([]); // nhấp chỗ trống: bỏ chọn lớp như trước
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  };
  const toPlayhead = (edge: 'in' | 'out', trim: boolean) => {
    const t = playback.get().t;
    if (!movable.length) return;
    let ws = scene.widgets;
    for (const id of movable) {
      const w = ws.find((x) => x.id === id)!, cs = clipsOf(w, duration);
      if (trim) {
        const i = cs.findIndex((c) => t > c.from && t < c.to); if (i < 0) continue;
        ws = ws.map((x) => (x.id === id ? trimLayer(x, i, edge, t, duration) : x));
      } else {
        const ref = edge === 'in' ? cs[0].from : cs[cs.length - 1].to;
        ws = moveLayers(ws, [id], t - ref, tempoMap).widgets;
      }
    }
    onLayers(trim ? 'trimClip' : 'moveClips', { widgets: ws });
  };
  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    if (isTextEntry(e.target)) return;
    const mod = e.ctrlKey || e.metaKey;
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (mod && !e.altKey && !e.shiftKey && e.code === 'KeyK') { stop(); props.onSplit(); return; }
    if (mod && !e.altKey && !e.shiftKey && e.code === 'KeyG') { stop(); props.onPrecompose(); return; }
    // U: mở/gập dòng thuộc tính đang animate của các lớp đang chọn (không chọn lớp nào: mọi lớp có hoạt hình), như After Effects.
    if (!mod && !e.altKey && e.code === 'KeyU') { stop(); toggleExpand(selected.length ? selected : layers.map((w) => w.id)); return; }
    if (mod && !e.altKey && !e.shiftKey && e.code === 'KeyC' && keySel.length) { stop(); copyKeys(); return; }
    if (mod && !e.altKey && !e.shiftKey && e.code === 'KeyV' && layerClipboard.get() && props.onAnimEdit) { stop(); pasteKeys(); return; }
    if (e.key === 'Escape' && keySel.length) { stop(); setKeySel([]); return; }
    if ((e.key === 'Delete' || e.key === 'Backspace') && keySel.length && (e.target as HTMLElement).dataset?.phase === undefined) { stop(); deleteKeys(); return; }
    if (e.altKey && !mod && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && keySel.length && (e.target as HTMLElement).dataset?.phase === undefined) {
      stop(); nudgeKeys((e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : FRAME)); return;
    }
    if (!mod && (e.code === 'BracketLeft' || e.code === 'BracketRight')) { stop(); toPlayhead(e.code === 'BracketLeft' ? 'in' : 'out', e.altKey); return; }
    if (e.altKey && !mod && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      stop();
      const dt = (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : FRAME), fp = (e.target as HTMLElement).dataset?.phase;
      if (fp === undefined) { nudge(dt); return; }
      // mốc phase đang có focus: dời mốc đó (giữ focus trên đúng mốc sau khi sắp lại)
      const k = Number(fp), p = phases[k]; if (!p) return;
      const start = Math.round(Math.min(duration, Math.max(0, p.start + dt)) * 1000) / 1000;
      if (phases.some((q, j) => j !== k && Math.abs(q.start - start) < 1e-3)) return;
      const list = phases.map((q, j) => (j === k ? { ...q, start } : q)).sort((a, c) => a.start - c.start);
      onPhases(list, 'phasenudge');
      const at = list.findIndex((q) => q.start === start && q.name === p.name);
      requestAnimationFrame(() => scroller.current?.querySelector<HTMLElement>(`[data-phase="${at}"]`)?.focus());
      return;
    }
    if (!mod && !e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && layers.length) {
      stop();
      const cur = layers.findIndex((w) => w.id === selected[selected.length - 1]);
      const j = cur < 0 ? 0 : Math.min(layers.length - 1, Math.max(0, cur + (e.key === 'ArrowUp' ? -1 : 1)));
      anchor.current = layers[j].id;
      onSelect([layers[j].id]);
      requestAnimationFrame(() => scroller.current?.querySelector<HTMLElement>(`[data-clip-of="${CSS.escape(layers[j].id)}"]`)?.focus());
      return;
    }
    if (e.key === 'Enter' && !mod && selected.length === 1 && byId.has(selected[0])) { stop(); open(selected[0]); return; }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      const focusedPhase = (e.target as HTMLElement).dataset?.phase;
      if (focusedPhase !== undefined) { stop(); removePhase(Number(focusedPhase)); }
    }
  };
  const onContextMenu = (e: ReactMouseEvent<HTMLElement>) => {
    if (!props.onLayerMenu || isTextEntry(e.target)) return;
    const hit = (e.target as HTMLElement).closest<HTMLElement>('li[data-layer], [data-clip-of], [data-ctx-layer]');
    const id = hit?.dataset.layer ?? hit?.dataset.clipOf ?? hit?.dataset.ctxLayer;
    if (!hit || !id) return; // không phải lớp: giữ menu của trình duyệt
    e.preventDefault();
    if (!sel.has(id)) { anchor.current = id; if (keySelRaw.length) setKeySel([]); }
    props.onLayerMenu(id, { x: e.clientX, y: e.clientY }, hit.matches('button') ? hit : hit.querySelector<HTMLElement>('button[aria-pressed]') ?? hit);
  };
  const open = (id: string) => { const w = byId.get(id); if (!w) return; if (compOf(w)) props.onOpenComp(id); else props.onOpenKeys(id); };

  // ── kéo thả đổi thứ tự lớp (tay nắm) ──
  const [drop, setDrop] = useState<{ i: number; after: boolean } | null>(null);
  const dragId = useRef<string | null>(null);
  const rowDrag = (i: number) => ({
    onDragOver: (e: DragEvent<HTMLLIElement>) => {
      if (!e.dataTransfer.types.includes(LAYER_MIME)) return;
      e.preventDefault(); e.dataTransfer.dropEffect = 'move';
      const r = e.currentTarget.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2;
      setDrop((d) => (d && d.i === i && d.after === after ? d : { i, after }));
    },
    onDragLeave: (e: DragEvent<HTMLLIElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrop((d) => (d?.i === i ? null : d)); },
    onDrop: (e: DragEvent<HTMLLIElement>) => {
      const id = e.dataTransfer.getData(LAYER_MIME) || dragId.current, d = drop;
      setDrop(null); dragId.current = null;
      if (!id || !d) return;
      e.preventDefault();
      const from = order.indexOf(id);
      let to = d.after ? d.i + 1 : d.i;
      if (from < to) to -= 1;
      props.onMoveLayer(id, to);
    },
  });

  // ── kéo thả đổi thứ tự track (tay nắm ở làn Nhạc, T-127): cùng lệnh với Xem trước (moveTrack), một bước hoàn tác ──
  const [trackDrop, setTrackDrop] = useState<{ i: number; after: boolean } | null>(null);
  const trackDragId = useRef<string | null>(null);
  const trackDrag = (i: number) => (trackEdit ? {
    onDragOver: (e: DragEvent<HTMLDivElement>) => {
      if (!e.dataTransfer.types.includes(TRACK_MIME)) return;
      e.preventDefault(); e.dataTransfer.dropEffect = 'move';
      const r = e.currentTarget.getBoundingClientRect(), after = e.clientY > r.top + r.height / 2;
      setTrackDrop((d) => (d && d.i === i && d.after === after ? d : { i, after }));
    },
    onDragLeave: (e: DragEvent<HTMLDivElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setTrackDrop((d) => (d?.i === i ? null : d)); },
    onDrop: (e: DragEvent<HTMLDivElement>) => {
      const id = e.dataTransfer.getData(TRACK_MIME) || trackDragId.current, d = trackDrop;
      setTrackDrop(null); trackDragId.current = null;
      if (!id || !d) return;
      e.preventDefault();
      const from = trackRows.findIndex((r) => r.id === id);
      if (from < 0) return;
      let to = d.after ? d.i + 1 : d.i;
      if (from < to) to -= 1;
      if (to !== from) trackEdit.onMove(id, to);
    },
  } : {});

  // Kéo trên tên lớp để chọn một dãy lớp (giữ Shift/Ctrl/⌘ để cộng vào vùng chọn đang có). Lần nhấp kèm theo của lần kéo bị bỏ qua.
  const dragged = useRef(false);
  const orderRef = useRef(order); orderRef.current = order;
  const selRef = useRef(selected); selRef.current = selected;
  const startNameSelect = (e: RPointerEvent<HTMLElement>, startId: string) => {
    if ((e.button ?? 0) !== 0 || e.isPrimary === false || isContextClick(e)) return;
    const baseSel = e.shiftKey || e.metaKey || e.ctrlKey ? selRef.current : [];
    const from = orderRef.current.indexOf(startId); if (from < 0) return;
    const prevSelect = document.body.style.userSelect;
    const idAt = (x: number, y: number) => (document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-layer]'))?.dataset.layer;
    const move = (m: PointerEvent) => {
      const id = idAt(m.clientX, m.clientY), to = id ? orderRef.current.indexOf(id) : -1;
      if (to < 0 || (to === from && !dragged.current)) return;
      if (!dragged.current) { dragged.current = true; document.body.style.userSelect = 'none'; if (!e.shiftKey) anchor.current = startId; }
      onSelect([...new Set([...baseSel, ...orderRef.current.slice(Math.min(from, to), Math.max(from, to) + 1)])]);
    };
    const done = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', done); window.removeEventListener('pointercancel', done);
      document.body.style.userSelect = prevSelect;
      setTimeout(() => { dragged.current = false; }, 0);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', done); window.addEventListener('pointercancel', done);
  };

  // ── vẽ ──
  const step = rulerStep(pps), from = view.left / pps - step, to = (view.left + laneW + tree) / pps + step;
  const ticks = rulerTicks(Math.max(0, from), Math.min(duration, to), step);
  const minor = pps * step / 4 >= 10 ? rulerTicks(Math.max(0, from), Math.min(duration, to), step / 4).filter((t) => !ticks.includes(t)) : [];
  const grid = useMemo(() => buildBarGrid(tempoMap as TempoPoint[]), [tempoMap]);
  const bars = barTicks(grid, Math.max(0, from), Math.min(duration, to), pps);
  const height = RULER_H + head + bodyH;
  const hiddenN = layers.filter((w) => !w.visible).length, lockedN = layers.filter((w) => locked.has(w.id)).length;
  const allLocked = lockedN === layers.length && layers.length > 0;
  const eyeLabel = i18n.t(hiddenN ? 'web.editor.allShow' : 'web.editor.allHide');
  const lockLabel = i18n.t(allLocked ? 'web.editor.allUnlock' : 'web.editor.allLock');
  const outside = props.bounds ? gaps(props.bounds, duration) : [];

  return (
    <div className="relative flex h-full min-h-0 flex-col outline-none" tabIndex={-1} onKeyDown={onKeys} onContextMenu={onContextMenu} data-testid="layer-timeline">
      <div ref={scroller} id="layer-scroller" className="tl-scroll relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain" data-testid="layer-scroller"
        {...(props.onDropStyleAt && !props.bounds ? {
          onDragOver: (e: DragEvent<HTMLElement>) => { const t = dropTime(e); if (t === null) { setStyleAt(null); return; } e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; setStyleAt(t); },
          onDragLeave: (e: DragEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setStyleAt(null); },
          onDrop: (e: DragEvent<HTMLElement>) => { const t = dropTime(e); setStyleAt(null); if (t === null) return; e.preventDefault(); const pl = e.dataTransfer.getData(PRESET_MIME); if (pl) props.onDropStyleAt!(t, pl); },
        } : {})}>
        <div className="relative flex flex-col" style={{ width: tree + contentW, minHeight: '100%', height }}>
          {/* Hàng thước: góc trái chứa Thêm, mắt/khoá tổng và thu phóng; bên phải là thước kéo để tua. */}
          <div className="sticky top-0 z-30 flex shrink-0" style={{ height: RULER_H }}>
            <div className="sticky left-0 z-40 flex shrink-0 items-center gap-0.5 border-b border-r border-line bg-surface pl-1 pr-1.5" style={{ width: tree }} role="group" aria-label={i18n.t('web.editor.layersHead')} data-testid="layers-head">
              <span className="min-w-0 flex-1">{props.addMenu}</span>
              <button type="button" className="tog" onClick={props.onSplit} disabled={!movable.length} aria-label={i18n.t('web.layers.split')} title={`${i18n.t('web.layers.split')} (Ctrl+K)`} data-testid="layers-split"><Scissors className="h-3.5 w-3.5" /></button>
              <SplitEveryMenu disabled={!movable.length} onPick={splitEvery} />
              <button type="button" className="tog" onClick={props.onPrecompose} disabled={!movable.length} aria-label={i18n.t('web.layers.precompose')} title={`${i18n.t('web.layers.precompose')} (Ctrl+G)`} data-testid="layers-precompose"><Precomp className="h-3.5 w-3.5" /></button>
              <span className="mx-0.5 h-4 w-px bg-line" aria-hidden />
              <button type="button" className="tog" onClick={() => zoomBy(1 / 1.5)} disabled={zoom === null} aria-label={i18n.t('web.timeline.zoomOut')} title={i18n.t('web.timeline.zoomHint', { name: i18n.t('web.timeline.zoomOut') })} data-testid="layers-zoom-out"><ZoomOut className="h-3.5 w-3.5" /></button>
              <button type="button" className="tog" onClick={() => setZoom(null)} aria-pressed={zoom === null} aria-label={i18n.t('web.timeline.zoomFit')} title={i18n.t('web.timeline.zoomFit')} data-testid="layers-zoom-fit"><FitWidth className="h-3.5 w-3.5" /></button>
              <button type="button" className="tog" onClick={() => zoomBy(1.5)} disabled={pps >= 2399} aria-label={i18n.t('web.timeline.zoomIn')} title={i18n.t('web.timeline.zoomHint', { name: i18n.t('web.timeline.zoomIn') })} data-testid="layers-zoom-in"><ZoomIn className="h-3.5 w-3.5" /></button>
              <button type="button" className="tog" onClick={() => rows(-1)} disabled={rowH <= ROW_MIN} aria-label={i18n.t('web.layers.rowsShorter')} title={i18n.t('web.layers.rowsHint', { name: i18n.t('web.layers.rowsShorter') })} data-testid="layers-rows-less"><RowsShorter className="h-3.5 w-3.5" /></button>
              <button type="button" className="tog" onClick={() => rows(1)} disabled={rowH >= ROW_MAX} aria-label={i18n.t('web.layers.rowsTaller')} title={i18n.t('web.layers.rowsHint', { name: i18n.t('web.layers.rowsTaller') })} data-testid="layers-rows-more"><RowsTaller className="h-3.5 w-3.5" /></button>
            </div>
            <div className="relative shrink-0 cursor-ew-resize touch-none border-b border-line bg-surface" style={{ width: contentW }} onPointerDown={scrub} data-testid="layers-ruler" aria-hidden title={i18n.t('web.timeline.rulerHint')}>
              {minor.map((t) => <span key={`m${t}`} className="absolute bottom-0 h-1.5 w-px bg-line" style={{ left: PAD + t * pps }} />)}
              {ticks.map((t) => (
                <span key={t} className="absolute bottom-0 flex h-full items-end" style={{ left: PAD + t * pps }}>
                  <span className="h-1.5 w-px bg-control" />
                  <span className="absolute bottom-1 left-1 whitespace-nowrap text-[11px] tabular-nums text-muted" data-testid="ruler-time">{rulerLabel(t, step)}</span>
                </span>
              ))}
              {bars.map((b) => (
                <span key={`b${b.t}`} className="absolute top-0 flex h-[18px] items-start" style={{ left: PAD + b.t * pps }}>
                  <span className={`w-px bg-control ${b.beat === 1 ? 'h-full' : 'h-2'}`} />
                  <span className={`absolute left-1 top-0.5 whitespace-nowrap text-[11px] leading-[14px] tabular-nums ${b.beat === 1 ? 'font-bold text-fg' : 'text-muted'}`} data-testid="ruler-bar">{b.label}</span>
                </span>
              ))}
              <PlayheadHead playback={playback} pps={pps} />
            </div>
          </div>

          <div aria-hidden className="pointer-events-none absolute bottom-0 z-0" style={{ left: tree + PAD, top: RULER_H, width: contentW - PAD }}>
            {ticks.map((t) => <span key={t} className="absolute inset-y-0 w-px bg-line/60" style={{ left: t * pps }} />)}
          </div>

          <div className="relative flex flex-1">
            {/* Cột lớp: dính trái. Hàng đầu là làn Phase. */}
            <div className="sticky left-0 z-20 shrink-0 bg-surface after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-line" style={{ width: tree }} onPointerDown={props.onPaint}>
              <div className="sticky z-10 flex items-center gap-1 border-b border-r border-line bg-surface pl-2 pr-1" style={{ height: ROW_H, top: RULER_H }} data-testid="phase-head">
                <Flag className="h-3.5 w-3.5 shrink-0 text-faint" />
                <span className="min-w-0 flex-1 truncate text-xs font-semibold text-fg">{i18n.t('web.phase.title')}</span>
                {phases.length > 0 && <span className="text-[11px] tabular-nums text-muted">{i18n.number(phases.length)}</span>}
                {!!props.markers?.length && (
                  <button type="button" className="tog" onClick={() => onPhases(markersToPhases(props.markers!, duration))} aria-label={i18n.t('web.phase.fromMarkers')}
                    title={i18n.t(phases.length ? 'web.phase.fromMarkersReplace' : 'web.phase.fromMarkersHint', { n: props.markers.length })} data-testid="phase-from-markers"><Download className="h-3.5 w-3.5" /></button>
                )}
                <button type="button" className="tog" disabled={!phases.length || !compIds.length} onClick={scenesFromPhases} aria-label={i18n.t('web.phase.scenes')} title={i18n.t('web.phase.scenesHint')} data-testid="scenes-from-phases"><Scissors className="h-3.5 w-3.5" /></button>
                <button type="button" className="tog" disabled={phases.length >= MAX_PHASES} onClick={() => addPhase(playback.get().t)} aria-label={i18n.t('web.phase.addHere')} title={i18n.t('web.phase.addHere')} data-testid="phase-add"><Plus className="h-3.5 w-3.5" /></button>
              </div>
              {music && (
                <>
                  <div className="sticky z-10 flex items-center border-b border-r border-line bg-surface" style={{ height: ROW_H, top: RULER_H + ROW_H }} data-testid="music-head">
                    <button type="button" aria-expanded={musicOpen} className="flex h-full min-w-0 flex-1 items-center gap-1.5 px-2 text-left text-xs font-semibold text-fg hover:bg-raised" onClick={() => setMusicOpen((o) => !o)} data-testid="music-toggle"
                      title={i18n.t('web.layers.musicHint')}>
                      <ChevronRight className={`h-3 w-3 shrink-0 text-faint transition-transform duration-75 ${musicOpen ? 'rotate-90' : ''}`} />
                      <span className="min-w-0 truncate">{i18n.t('web.layers.music')}</span>
                      <span className="ml-auto pr-1 font-normal tabular-nums text-muted">{i18n.number(music.tracks.length)}</span>
                    </button>
                  </div>
                  {allRow && trackEdit && (
                    <div className="flex items-center gap-1 border-b border-r border-line/70 bg-page/40 pl-2 pr-1 text-[11px] text-muted" style={{ height: MUSIC_H }} data-testid="music-row-all">
                      <span aria-hidden className="w-4 shrink-0" /><span aria-hidden className="w-3.5 shrink-0" />
                      <span className="min-w-0 flex-1 truncate">{i18n.t('web.tracks.all')}</span>
                      <button type="button" className="tog h-[18px] w-[18px]" aria-pressed={tAllHidden ? true : tHidden ? 'mixed' : false} aria-label={tEyeLabel} title={tEyeLabel} onClick={trackEdit.onToggleAllHidden} data-testid="music-all-hidden">
                        {tAllHidden ? <EyeOff className="h-3 w-3" /> : <Eye className={`h-3 w-3 ${tHidden ? 'opacity-50' : ''}`} />}
                      </button>
                      <button type="button" className="tog h-[18px] w-[18px] text-[11px] disabled:cursor-default disabled:opacity-40" aria-pressed={tSolo} disabled={!tSolo} aria-label={tSoloLabel} title={tSoloLabel} onClick={trackEdit.onClearSolo} data-testid="music-all-solo">
                        <span aria-hidden>{i18n.t('web.track.soloShort')}</span>
                      </button>
                      {props.onLockTrack && (
                        <button type="button" className="tog h-[18px] w-[18px]" aria-pressed={tAllLocked ? true : tLocked ? 'mixed' : false} aria-label={tLockLabel} title={tLockLabel} onClick={trackEdit.onLockAll} data-testid="music-all-lock">
                          {tAllLocked ? <Lock className="h-3 w-3" /> : <Unlock className={`h-3 w-3 ${tLocked ? 'opacity-50' : ''}`} />}
                        </button>
                      )}
                    </div>
                  )}
                  {musicOpen && (
                    <div className="flex items-center gap-1 border-b border-r border-line/70 pl-2 pr-1 text-[11px] text-muted" style={{ height: MUSIC_H }} data-testid="music-row-chords">
                      <span aria-hidden className="w-4 shrink-0" /><span aria-hidden className="w-3.5 shrink-0" />
                      <span className="min-w-0 flex-1 truncate" title={i18n.t('web.layers.chords')}>{i18n.t('web.layers.chords')}</span>
                    </div>
                  )}
                  {musicOpen && trackRows.map((r, i) => {
                    const lk = !!props.trackLocks?.has(r.id), lockTip = lk ? ` — ${i18n.t('web.track.lockedHint')}` : '';
                    const hidden = !!trackEdit?.view.hidden.has(r.id), solo = !!trackEdit?.view.solo.has(r.id);
                    return (
                      <div key={r.id} className="relative flex items-center gap-1 border-b border-r border-line/70 bg-surface pl-2 pr-1 text-[11px] text-muted" style={{ height: MUSIC_H }}
                        data-music-track={r.id} data-testid={`music-row-${r.id}`} data-locked={lk || undefined} {...trackDrag(i)}>
                        {trackDrop?.i === i && <span aria-hidden className={`pointer-events-none absolute inset-x-1 z-10 h-0.5 bg-focus ${trackDrop.after ? '-bottom-px' : '-top-px'}`} data-testid="track-drop" />}
                        {trackEdit ? (
                          <button type="button" draggable={!lk} disabled={lk} data-track-grip={r.id} className="hit grid h-4 w-4 shrink-0 cursor-grab place-items-center text-faint hover:text-fg active:cursor-grabbing disabled:cursor-default disabled:opacity-40"
                            aria-label={i18n.t('web.track.reorder', { name: r.name })} title={i18n.t('web.track.reorder', { name: r.name }) + lockTip} data-testid={`music-grip-${r.id}`}
                            onDragStart={(e) => { trackDragId.current = r.id; e.dataTransfer.setData(TRACK_MIME, r.id); e.dataTransfer.effectAllowed = 'move'; const row = e.currentTarget.closest('[data-music-track]'); if (row) e.dataTransfer.setDragImage(row, 16, 10); }}
                            onDragEnd={() => { setTrackDrop(null); trackDragId.current = null; }}
                            onKeyDown={(e) => {
                              if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
                              e.preventDefault(); e.stopPropagation(); trackEdit.onMove(r.id, i + (e.key === 'ArrowUp' ? -1 : 1));
                              requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-music-track="${CSS.escape(r.id)}"] [data-track-grip]`)?.focus());
                            }}><Grip className="h-3 w-3" /></button>
                        ) : <span aria-hidden className="w-4 shrink-0" />}
                        {trackEdit
                          ? <ColorField variant="swatch" label={`${i18n.t('web.track.color')}: ${r.name}`} disabled={lk} title={lk ? i18n.t('web.track.lockedHint') : undefined} testId={`music-color-${r.id}`}
                              value={r.color} onChange={(c) => trackEdit.onStyle(r.id, { colorMode: 'custom', customColor: c })} />
                          : <span aria-hidden className="mx-[3px] h-2 w-2 shrink-0 rounded-sm" style={{ background: r.color }} />}
                        <span className={`min-w-0 flex-1 truncate ${r.shown ? '' : 'line-through decoration-line-strong/40'}`} title={r.name}>{r.name}</span>
                        {trackEdit && (
                          <>
                            <button type="button" className="tog h-[18px] w-[18px] touch-none disabled:opacity-40" disabled={lk} aria-pressed={hidden} data-paint="hide" data-paint-id={r.id} onClick={(e) => { if (clickIsKeyboard(e)) trackEdit.onToggleHidden(r.id); }} data-testid={`music-hide-${r.id}`}
                              aria-label={i18n.t('web.track.hide', { name: r.name })} title={i18n.t('web.track.hide', { name: r.name }) + lockTip}>
                              {hidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                            <button type="button" className={`tog h-[18px] w-[18px] touch-none text-[11px] disabled:opacity-40`} disabled={lk} aria-pressed={solo} data-paint="solo" data-paint-id={r.id} onClick={(e) => { if (clickIsKeyboard(e)) trackEdit.onToggleSolo(r.id); }} data-testid={`music-solo-${r.id}`}
                              aria-label={i18n.t('web.track.solo', { name: r.name })} title={i18n.t('web.track.solo', { name: r.name }) + lockTip}>
                              <span aria-hidden>{i18n.t('web.track.soloShort')}</span>
                            </button>
                          </>
                        )}
                        {props.onLockTrack && (
                          <button type="button" className={"tog h-[18px] w-[18px] touch-none"} aria-pressed={lk} data-paint="tlock" data-paint-id={r.id} onClick={(e) => { if (clickIsKeyboard(e)) props.onLockTrack!(r.id); }} data-testid={`track-lock-${r.id}`}
                            aria-label={i18n.t(lk ? 'web.track.unlock' : 'web.track.lock', { name: r.name })} title={i18n.t(lk ? 'web.track.unlock' : 'web.track.lock', { name: r.name })}>
                            {lk ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </>
              )}
              <ul aria-label={i18n.t('web.editor.layers')} data-testid="layers">
                {sceneSet && (() => {
                  const on = sceneIds.some((id) => sel.has(id));
                  return (
                    <li data-testid="scene-row" className={`relative flex items-center gap-1 border-b border-r border-line/70 pl-2 pr-1 ${on ? 'row-inv bg-fg text-page' : ''}`} style={{ height: sceneH }}>
                      {on && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-accent" />}
                      <Precomp className={`ml-4 h-3.5 w-3.5 shrink-0 ${on ? 'text-page' : 'text-muted'}`} />
                      <button type="button" onClick={() => onSelect(sceneIds)} title={i18n.t('web.scene.selectAll')} data-testid="scene-select-all"
                        className={`flex min-h-[var(--hit)] min-w-0 flex-1 items-center gap-1 text-left text-sm ${on ? 'font-bold text-page' : 'text-muted hover:text-fg'}`}>
                        <span className="min-w-0 flex-1 truncate">{i18n.t('web.scene.row')}</span>
                        <span className="text-[11px] tabular-nums">{i18n.number(sceneIds.length)}</span>
                      </button>
                      <button type="button" className="tog w-auto px-1.5 text-[11px]" aria-pressed={false} onClick={() => setApart(true)} title={i18n.t('web.scene.apartHint')} data-testid="scene-row-toggle">{i18n.t('web.scene.apart')}</button>
                    </li>
                  );
                })()}
                {!sceneSet && sceneIds.length > 0 && (
                  <li className="flex items-center gap-1 border-b border-r border-line/70 pl-2 pr-1" style={{ height: rowH }} data-testid="scene-rows-apart">
                    <button type="button" onClick={() => onSelect(sceneIds)} title={i18n.t('web.scene.selectAll')} data-testid="scene-select-all"
                      className="min-h-[var(--hit)] min-w-0 flex-1 truncate text-left text-[11px] text-muted hover:text-fg">{i18n.t('web.scene.row')} · {i18n.number(sceneIds.length)}</button>
                    <button type="button" className="tog w-auto px-1.5 text-[11px]" aria-pressed={true} onClick={() => setApart(false)} title={i18n.t('web.scene.mergeHint')} data-testid="scene-row-toggle">{i18n.t('web.scene.merge')}</button>
                  </li>
                )}
                {rowsLayout.map(({ w, lines, top }, i) => {
                  if (sceneSet?.has(w.id)) return null;
                  const on = sel.has(w.id), lk = locked.has(w.id), comp = compOf(w), keyed = Object.values(w.animate ?? {}).some(isKeyAnim);
                  const animd = hasAnim(w), isOpen = expanded.has(w.id), subY = top + rowH, subH = lines.length * SUB_H;
                  const subShown = subY + subH >= vWin.from && subY <= vWin.to; // chỉ dựng nhãn dòng đang thấy (bài nhiều lớp)
                  return (
                    <Fragment key={w.id}>
                    <li data-layer={w.id} data-locked={lk || undefined} {...rowDrag(i)}
                      className={`group relative flex items-center gap-1 border-b border-r border-line/70 pl-1 pr-1 ${on ? 'row-inv bg-fg text-page' : 'hover:bg-raised'}`} style={{ height: rowH }}>
                      {on && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-accent" />}
                      {/* Tách hàng: hàng cảnh nằm đúng chỗ của nó trong chồng lớp; vạch 1 px bên trái + số thứ tự theo thời gian để tìm lại. */}
                      {sceneNo.has(w.id) && !on && <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-line-strong" data-testid={`scene-mark-${w.id}`} />}
                      {drop?.i === i && <span aria-hidden className={`pointer-events-none absolute inset-x-1 h-0.5 bg-focus ${drop.after ? '-bottom-px' : '-top-px'}`} data-testid="layer-drop" />}
                      {lk ? <span aria-hidden className="w-4 shrink-0" />
                        : <span draggable aria-hidden className={`grid h-6 w-4 shrink-0 cursor-grab place-items-center active:cursor-grabbing ${on ? 'text-page' : 'text-faint hover:text-fg'}`} data-testid="layer-grip" title={i18n.t('web.editor.layerDrag', { name: name(w.id) })}
                            onDragStart={(e) => { dragId.current = w.id; e.dataTransfer.setData(LAYER_MIME, w.id); e.dataTransfer.effectAllowed = 'move'; const row = e.currentTarget.closest('[data-layer]'); if (row) e.dataTransfer.setDragImage(row, 16, 12); }}
                            onDragEnd={() => { setDrop(null); dragId.current = null; }}><Grip className="h-3.5 w-3.5" /></span>}
                      {animd ? (
                        <button type="button" aria-expanded={isOpen} onClick={() => toggleExpand([w.id])} data-testid={`layer-expand-${w.id}`}
                          aria-label={i18n.t(isOpen ? 'web.layers.collapse' : 'web.layers.expand', { name: name(w.id) })} title={i18n.t(isOpen ? 'web.layers.collapse' : 'web.layers.expand', { name: name(w.id) })}
                          className={`hit grid h-6 w-4 shrink-0 place-items-center ${on ? 'text-page' : 'text-faint hover:text-fg'}`}>
                          <ChevronRight className={`h-3 w-3 transition-transform duration-75 ${isOpen ? 'rotate-90' : ''}`} />
                        </button>
                      ) : <span aria-hidden className="w-4 shrink-0" />}
                      {comp && <Precomp className={`h-3.5 w-3.5 shrink-0 ${on ? 'text-page' : 'text-muted'}`} />}
                      {props.editing === w.id ? props.renameInput(w.id) : (
                        <button type="button" aria-pressed={on} onDoubleClick={() => props.onEdit(w.id)} onPointerDown={(e) => startNameSelect(e, w.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'F2') { e.preventDefault(); e.stopPropagation(); props.onEdit(w.id); return; }
                            if (e.shiftKey && !e.altKey && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); onSelect(pickLayer(w.id, e)); return; } // chặn "Enter mở keyframe" của Timeline
                            if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
                            e.preventDefault(); e.stopPropagation(); props.onMoveLayer(w.id, i + (e.key === 'ArrowUp' ? -1 : 1));
                            requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-layer="${CSS.escape(w.id)}"] button[aria-pressed]`)?.focus());
                          }}
                          onClick={(e) => { if (dragged.current || isContextClick(e)) return; if (!(e.shiftKey || e.metaKey || e.ctrlKey) && keySelRaw.length) setKeySel([]); onSelect(pickLayer(w.id, e)); }}
                          className={`flex min-h-[var(--hit)] min-w-0 flex-1 items-center py-1 text-left text-sm ${on ? 'font-bold text-page' : 'text-muted hover:text-fg'}`}>
                          {sceneNo.has(w.id) && <span className={`mr-1.5 shrink-0 text-[11px] tabular-nums ${on ? 'text-page' : 'text-faint'}`} title={i18n.t('web.scene.no', { n: sceneNo.get(w.id)! })} data-testid={`scene-no-${w.id}`}>{sceneNo.get(w.id)}</span>}
                          <span className={`truncate ${w.visible ? '' : on ? 'line-through decoration-page/60' : 'line-through decoration-faint'}`}>{name(w.id)}</span>
                        </button>
                      )}
                      <button type="button" className={`tog ${keyed ? 'text-fg' : ''}`} onClick={() => open(w.id)} data-testid={`layer-open-${w.id}`}
                        aria-label={i18n.t(comp ? 'web.layers.openComp' : 'web.layers.openKeys', { name: name(w.id) })} title={i18n.t(comp ? 'web.layers.openComp' : 'web.layers.openKeys', { name: name(w.id) })}>
                        {comp ? <ChevronRight className="h-3.5 w-3.5" /> : <Diamond className="h-3 w-3" filled={keyed} />}
                      </button>
                      <button type="button" className="tog touch-none" data-paint="eye" data-paint-id={w.id} aria-pressed={!w.visible} aria-label={i18n.t(w.visible ? 'web.editor.hide' : 'web.editor.show', { name: name(w.id) })}
                        title={i18n.t(w.visible ? 'web.editor.hide' : 'web.editor.show', { name: name(w.id) })} onClick={(e) => { if (clickIsKeyboard(e)) props.onVisible(w.id, !w.visible); }}>
                        {w.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button type="button" className="tog touch-none" data-paint="lock" data-paint-id={w.id} aria-pressed={lk} aria-label={i18n.t(lk ? 'web.editor.unlock' : 'web.editor.lock', { name: name(w.id) })}
                        title={i18n.t(lk ? 'web.editor.unlock' : 'web.editor.lock', { name: name(w.id) })} onClick={(e) => { if (clickIsKeyboard(e)) props.onLock(w.id); }}>
                        {lk ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                      </button>
                    </li>
                    {lines.length > 0 && (
                      <li style={{ height: subH }} data-layer-lines={w.id}>
                        {subShown && (
                          <ul aria-label={i18n.t('web.layers.lines', { name: name(w.id) })}>
                            {lines.map((l) => (
                              <LineHead key={l.row.id} w={w} line={l} locked={lk} canEdit={!!props.onAnimEdit && !lk} onPick={(add) => pickLine(w.id, l, add)}
                                onOpen={() => openKey(w.id, { keys: [], row: l.row.id })} onQuick={(p, a) => props.onAnimEdit?.({ [w.id]: { animate: { [p]: a } } })} />
                            ))}
                          </ul>
                        )}
                      </li>
                    )}
                    </Fragment>
                  );
                })}
              </ul>
              {layers.length > 0 && (
                <div className="flex items-center justify-end gap-1 border-r border-line py-1 pl-2 pr-1">
                  <span className="min-w-0 flex-1 truncate text-[11px] text-muted">{i18n.t('web.layers.all')}</span>
                  <button type="button" className="tog" aria-pressed={hiddenN === layers.length && hiddenN > 0 ? true : hiddenN ? 'mixed' : false} aria-label={eyeLabel} title={eyeLabel} onClick={props.onAllVisible} data-testid="layers-all-visible">
                    {hiddenN === layers.length && hiddenN > 0 ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className={`h-3.5 w-3.5 ${hiddenN ? 'opacity-50' : ''}`} />}
                  </button>
                  <button type="button" className="tog" aria-pressed={allLocked ? true : lockedN ? 'mixed' : false} aria-label={lockLabel} title={lockLabel} onClick={props.onLockAll} data-testid="layers-lock-all">
                    {allLocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className={`h-3.5 w-3.5 ${lockedN ? 'opacity-50' : ''}`} />}
                  </button>
                </div>
              )}
            </div>

            {/* Làn: phase rồi một làn mỗi lớp. Nhấp chỗ trống bỏ chọn; nhấp đúp làn phase thêm phase. */}
            <div ref={lanesRef} className="relative shrink-0 touch-none" style={{ width: contentW, height: head + bodyH, ['--tl-tree' as string]: `${tree}px` }} data-testid="layer-lanes"
              onPointerDown={startLanes}>
              <div className="sticky z-[15] w-full border-b border-line bg-surface" style={{ height: ROW_H, top: RULER_H }} data-testid="phase-lane"
                onDoubleClick={(e) => { if (e.target !== e.currentTarget) return; const r = e.currentTarget.getBoundingClientRect(); addPhase(xToTime(e.clientX - r.left - PAD, pps, duration)); }}>
                {phases.map((p, k) => {
                  const end = phases[k + 1]?.start ?? duration, x = PAD + p.start * pps;
                  return (
                    <div key={`${k}:${p.start}`} className="absolute inset-y-0" style={{ left: x, width: Math.max(2, (end - p.start) * pps) }}>
                      {phaseEdit === k ? (
                        <input autoFocus aria-label={i18n.t('web.phase.name')} defaultValue={p.name} maxLength={MAX_PHASE_NAME} className="absolute left-1 top-0.5 h-5 w-40 border border-control bg-raised px-1 text-xs text-fg"
                          onFocus={(e) => e.currentTarget.select()} onBlur={(e) => renamePhase(k, e.currentTarget.value)}
                          onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); renamePhase(k, e.currentTarget.value); } else if (e.key === 'Escape') { e.preventDefault(); setPhaseEdit(null); } }} data-testid="phase-name-input" />
                      ) : (
                        <button type="button" data-phase={k} className="absolute inset-y-0 left-0 flex max-w-full cursor-grab items-center gap-1 border-l-2 border-fg pl-1 pr-2 text-left text-[11px] text-fg outline-none hover:bg-raised focus-visible:ring-2 focus-visible:ring-focus active:cursor-grabbing"
                          aria-label={i18n.t('web.phase.marker', { name: p.name, time: formatClock(p.start) })} title={`${p.name} · ${formatClock(p.start)} — ${i18n.t('web.phase.markerHint')}`}
                          onPointerDown={(e) => startPhase(e, k)} onDoubleClick={(e) => { e.stopPropagation(); setPhaseEdit(k); }} data-testid={`phase-${k}`}>
                          <span className="truncate">{p.name}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {music && (
                <div aria-hidden className="sticky z-[15] w-full border-b border-line bg-surface" style={{ top: RULER_H + ROW_H, height: ROW_H }} data-testid="music-lane">
                  {/* Mã vạch nốt của cả bài trong làn Nhạc (Datamatics, UI-DIRECTION 8.5): chỉ track đang hiện. */}
                  {/* Chỉ vẽ đoạn đang thấy: canvas cả bài × mức phóng vượt giới hạn trình duyệt và làm trắng cả trang khi phóng to Timeline. */}
                  {musicView.to > musicView.from && (
                    <div className="absolute inset-y-1" style={{ left: PAD + musicView.from * pps, width: (musicView.to - musicView.from) * pps }} data-testid="music-barcode">
                      <PlayingBarcode ast={musicAst} shown={musicShown} shownKey={musicShownKey} height={ROW_H - 8} playback={playback} range={musicView} />
                    </div>
                  )}
                </div>
              )}
              {music && musicOpen && <MusicLanes chords={music.chords} rows={trackRows} pps={pps} left={view.left} width={Math.max(0, view.w - tree)} top={2 * ROW_H} duration={duration} skip={allRow ? 1 : 0} />}
              {sceneSet && (
                <div className="absolute inset-x-0 border-b border-line/70" style={{ top: sceneTop, height: sceneH }} data-lane="scene" data-testid="scene-row-lane">
                  {rowsLayout.filter(({ w }) => sceneSet.has(w.id)).map(({ w }) => (
                    <Bars key={w.id} w={w} name={name(w.id)} pps={pps} duration={duration} tempoMap={tempoMap} on={sel.has(w.id)} locked={locked.has(w.id)} rowH={rowH} ranges={false}
                      box={bands[w.id] === 'top' ? { top: 3, bottom: sceneH / 2 + 1 } : bands[w.id] === 'bottom' ? { top: sceneH / 2 + 1, bottom: 3 } : undefined}
                      onDown={(e, c) => startClip(e, w, c)} onOpen={() => open(w.id)} dropOn={dropOver === w.id} onPresetOver={(on) => setDropOver((cur) => (on ? w.id : cur === w.id ? null : cur))} onPreset={props.onDropPreset ? (pl) => { setDropOver(null); props.onDropPreset!(w.id, pl); } : undefined} />
                  ))}
                </div>
              )}
              {rowsLayout.map(({ w, top }) => (sceneSet?.has(w.id) ? null : (
                <div key={w.id} className={`absolute inset-x-0 border-b border-line/70 ${sel.has(w.id) ? 'bg-raised/60' : ''}`} style={{ top, height: rowH }} data-lane={w.id}>
                  <Bars w={w} name={name(w.id)} pps={pps} duration={duration} tempoMap={tempoMap} on={sel.has(w.id)} locked={locked.has(w.id)} rowH={rowH} ranges={!props.bounds && !!w.trackRanges?.length}
                    onDown={(e, c) => startClip(e, w, c)} onOpen={() => open(w.id)} dropOn={dropOver === w.id} onPresetOver={(on) => setDropOver((cur) => (on ? w.id : cur === w.id ? null : cur))} onPreset={props.onDropPreset ? (pl) => { setDropOver(null); props.onDropPreset!(w.id, pl); } : undefined} />
                  {!props.bounds && !!w.trackRanges?.length && <RangeStrip w={w} pps={pps} duration={duration} on={sel.has(w.id)} locked={locked.has(w.id)} editable={!!props.onTrackRanges} onDown={(e, i, edge) => startRange(e, w, i, edge)} onKey={(e, i, edge) => nudgeRange(e, w, i, edge)} />}
                </div>
              )))}
              {rowsLayout.map(({ w, lines, top }) => lines.map((l, k) => {
                const y = top + rowH + k * SUB_H;
                if (y + SUB_H < vWin.from || y > vWin.to) return null;
                const mine = l.mode === 'keys' ? keySel.filter((r) => r.startsWith(`${w.id}\t`) && l.row.paths.includes(parseLayerKeyRef(r)?.path ?? '')).join('\n') : '';
                return <KeyLane key={`${w.id}:${l.row.id}`} id={w.id} name={name(w.id)} line={l} top={y} pps={pps} duration={duration} from={keyWin.from} to={keyWin.to} selSig={mine}
                  locked={locked.has(w.id)} visible={w.visible} onDown={onKeyDown} onPick={onKeyPick} onOpen={onKeyOpen} />;
              }))}
              {box && (
                <div aria-hidden className="pointer-events-none absolute z-30 border border-focus bg-accent/10" data-testid="layers-key-box"
                  style={{ left: Math.min(box.x0, box.x1), top: Math.min(box.y0, box.y1), width: Math.abs(box.x1 - box.x0), height: Math.abs(box.y1 - box.y0) }} />
              )}
              {outside.map((g) => <span key={`o${g.from}`} aria-hidden className="pointer-events-none absolute bottom-0 z-[5] bg-page/70" style={{ top: head, left: PAD + g.from * pps, width: (g.to - g.from) * pps }} data-testid="comp-outside" />)}
              {styleAt !== null && (
                <span aria-hidden className="pointer-events-none absolute inset-y-0 z-20 border-l-2 border-dashed border-fg" style={{ left: PAD + styleAt * pps - 1 }} data-testid="style-drop-at">
                  <span className="absolute left-1 whitespace-nowrap border border-control bg-raised px-1.5 py-0.5 text-[11px] tabular-nums text-fg" style={{ top: view.top + RULER_H + 2 }}>{formatClock(styleAt)}</span>
                </span>
              )}
              {snapLine !== null && <span aria-hidden className="pointer-events-none absolute inset-y-0 z-20 w-px bg-guide" style={{ left: PAD + snapLine * pps }} data-testid="layers-snap" />}
              {chip && (
                <div aria-hidden className="pointer-events-none absolute z-30 -translate-x-1/2 whitespace-nowrap rounded-sm border border-control bg-raised px-1.5 py-0.5 text-[11px] tabular-nums text-fg"
                  style={{ left: PAD + chip.t * pps, top: Math.max(0, chip.y - 22) }} data-testid="layers-drag-chip">{chip.text ?? formatClock(chip.t)}</div>
              )}
            </div>
          </div>
          <PlayheadLine playback={playback} pps={pps} tree={tree} scroller={scroller} laneW={laneW} />
        </div>
      </div>
      <LaneScrollbar scroller={scroller} tree={tree} contentW={contentW} viewW={view.w} testId="layer-hscroll" />
      <Splitter axis="x" grow={1} label={i18n.t('web.panel.resize', { name: i18n.t('web.editor.layers') })} title={i18n.t('web.panel.resizeHint')} controls="layer-scroller"
        value={tree} min={PANEL_LIMITS.tree[0]} max={PANEL_LIMITS.tree[1]} onResize={props.onTree} onReset={props.onTreeReset} testId="split-layer-tree" style={{ left: tree }} />
    </div>
  );
}

/** Phần ngoài các khoảng `bounds` trong [0, duration]. */
function gaps(bounds: readonly { from: number; to: number }[], duration: number): { from: number; to: number }[] {
  const out: { from: number; to: number }[] = [];
  let at = 0;
  for (const b of [...bounds].sort((a, c) => a.from - c.from)) { if (b.from > at) out.push({ from: at, to: Math.min(duration, b.from) }); at = Math.max(at, b.to); }
  if (at < duration) out.push({ from: at, to: duration });
  return out.filter((g) => g.to > g.from);
}

/** Các bước của menu "Cắt mỗi…" (D-86 mục 6). */
const SPLIT_STEPS: { key: string; step: GridStep }[] = [
  { key: 'beat1', step: { unit: 'beat', n: 1 } }, { key: 'beat2', step: { unit: 'beat', n: 2 } },
  { key: 'bar1', step: { unit: 'bar', n: 1 } }, { key: 'bar2', step: { unit: 'bar', n: 2 } }, { key: 'bar4', step: { unit: 'bar', n: 4 } },
];
/** Menu "Cắt mỗi…" cạnh nút kéo cắt: mẫu menu của DESIGN.md (portal + `fixed` + useMenuPlacement), vuông góc, không bóng. */
function SplitEveryMenu({ disabled, onPick }: { disabled: boolean; onPick(step: GridStep): void }) {
  const { i18n } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null), menuEl = useRef<HTMLDivElement>(null);
  const place = useMenuPlacement(open, menuEl, { anchor: box, fixed: true });
  const items = () => [...(menuEl.current?.querySelectorAll<HTMLButtonElement>('[role=menuitem]') ?? [])];
  useEffect(() => { if (disabled) setOpen(false); }, [disabled]);
  return (
    <span ref={box} className="relative inline-block" onBlur={(e) => { const to = e.relatedTarget as Node | null; if (!box.current?.contains(to) && !menuEl.current?.contains(to)) setOpen(false); }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); box.current?.querySelector<HTMLButtonElement>('button')?.focus(); }
        if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && open) { e.preventDefault(); const l = items(), i = l.indexOf(document.activeElement as HTMLButtonElement); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length]?.focus(); }
      }}>
      <button type="button" className="tog" disabled={disabled} aria-haspopup="menu" aria-expanded={open} aria-label={i18n.t('web.layers.splitEvery')} title={i18n.t('web.layers.splitEvery')}
        onClick={() => { setOpen((o) => !o); requestAnimationFrame(() => items()[0]?.focus()); }} data-testid="layers-split-every"><ChevronRight className="h-3 w-3 rotate-90" /></button>
      {open && createPortal(
        <div ref={menuEl} role="menu" aria-label={i18n.t('web.layers.splitEvery')} style={place.style ?? { position: 'fixed', visibility: 'hidden' }} className="z-50 min-w-[10rem] overflow-y-auto border border-line-strong bg-surface py-1" data-testid="split-every-menu">
          {SPLIT_STEPS.map(({ key, step }) => (
            <button key={key} type="button" role="menuitem" className="block w-full px-3 py-1.5 text-left text-xs text-fg hover:bg-raised focus:bg-raised focus:outline-none"
              onClick={() => { setOpen(false); onPick(step); }} data-testid={`split-every-${key}`}>{i18n.t(`web.layers.splitEvery.${key}`)}</button>
          ))}
        </div>,
        document.body)}
    </span>
  );
}

/** Các thanh của một lớp + vạch keyframe trên thanh. Mép thanh (EDGE px) là chỗ nắm để cắt. */
const Bars = memo(function Bars({ w, name, pps, duration, tempoMap, on, locked, rowH, ranges, box, onDown, onOpen, dropOn, onPresetOver, onPreset }: {
  w: WidgetSpec; name: string; pps: number; duration: number; tempoMap: readonly TempoPoint[]; on: boolean; locked: boolean; rowH: number; ranges: boolean;
  /** Vị trí dọc trong làn (px từ trên, từ dưới): nửa trên / nửa dưới của hàng Cảnh khi cảnh chồng nhau. Không có = cả hàng. */
  box?: { top: number; bottom: number };
  onDown(e: RPointerEvent<HTMLElement>, c: Clip): void; onOpen(): void;
  /** Thả ô phong cách lên thanh precomp (T-168): `dropOn` = đang kéo qua (viền nét đứt màu `text`, không dùng màu nhấn). */
  dropOn: boolean; onPresetOver(on: boolean): void; onPreset?(payload: string): void;
}) {
  const { i18n } = useI18n();
  const clips = clipsOf(w, duration), comp = compOf(w), fadeIn = w.visibility?.fadeIn ?? 0, fadeOut = w.visibility?.fadeOut ?? 0;
  // Keyframe tóm tắt: mọi thời điểm có keyframe của lớp (đọc được cả khi hàng đang gập).
  const keys = useMemo(() => summaryTimes(w, tempoMap), [w.animate, tempoMap]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {clips.map((c, k) => {
        const clipW = Math.max(4, (c.to - c.from) * pps), openLabel = i18n.t('web.layers.openComp', { name });
        const label = i18n.t('web.layers.clip', { name, from: formatClock(c.from), to: c.open ? i18n.t('web.layers.toEnd') : formatClock(c.to) });
        return (
          <Fragment key={c.i}>
          <button type="button" data-clip-of={w.id} data-clip={c.i} tabIndex={k === 0 ? 0 : -1} aria-pressed={on} aria-label={label}
            title={`${label}${locked ? '' : ` — ${i18n.t(comp ? 'web.layers.clipHintComp' : 'web.layers.clipHint')}`}`}
            onPointerDown={(e) => onDown(e, c)} onDoubleClick={(e) => { e.stopPropagation(); onOpen(); }}
            {...(comp && onPreset ? {
              onDragOver: (e: DragEvent<HTMLElement>) => { if (!carriesPreset(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; if (!dropOn) onPresetOver(true); },
              onDragLeave: () => onPresetOver(false),
              onDrop: (e: DragEvent<HTMLElement>) => { if (!carriesPreset(e)) return; e.preventDefault(); e.stopPropagation(); const pl = e.dataTransfer.getData(PRESET_MIME); onPresetOver(false); if (pl) onPreset(pl); },
            } : {})}
            data-drop={dropOn || undefined} data-comp-drop={comp && onPreset ? true : undefined}
            className={`group absolute flex items-center overflow-clip rounded-sm border text-left text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-focus ${w.visible ? '' : 'opacity-50'} ${on ? 'border-line-strong bg-raised font-bold text-fg ring-1 ring-line-strong' : 'border-control bg-raised text-muted hover:border-line-strong'} ${locked ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}
            style={{ left: PAD + c.from * pps, width: clipW, top: box?.top ?? 4, bottom: box?.bottom ?? (ranges ? RANGE_H + 4 : 4) }}>
            {dropOn && <span aria-hidden className="pointer-events-none absolute inset-0 z-10 border-2 border-dashed border-fg" data-testid="drop-outline" />}
            {!locked && <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 cursor-ew-resize group-hover:bg-control/60" />}
            {!locked && <span aria-hidden className="absolute inset-y-0 right-0 w-1.5 cursor-ew-resize group-hover:bg-control/60" />}
            {/* Hiện dần / ẩn dần (như Premiere): dốc mờ ở hai đầu thanh, tay nắm vuông nhỏ ở góc trên kéo để đổi. */}
            {fadeIn > 0 && <FadeRamp side="in" width={Math.min(fadeIn * pps, (c.to - c.from) * pps)} />}
            {fadeOut > 0 && <FadeRamp side="out" width={Math.min(fadeOut * pps, (c.to - c.from) * pps)} />}
            {!locked && (['in', 'out'] as const).map((f) => {
              const off = Math.min((c.to - c.from) * pps / 2 - 4, (f === 'in' ? fadeIn : fadeOut) * pps + 2);
              return (
                <span key={f} data-fade={f} aria-hidden title={i18n.t(f === 'in' ? 'web.layers.fadeInHint' : 'web.layers.fadeOutHint')} data-testid={`fade-${f}-${w.id}`}
                  className={`absolute top-0 z-10 h-2 w-2 cursor-ew-resize border border-fg bg-surface ${on || (f === 'in' ? fadeIn : fadeOut) > 0 ? 'block' : 'hidden group-hover:block'}`}
                  style={f === 'in' ? { left: Math.max(2, off) } : { right: Math.max(2, off) }} />
              );
            })}
            <span className="pointer-events-none sticky left-[calc(var(--tl-tree,0px)+0.5rem)] flex min-w-0 items-center gap-1 truncate px-2" data-testid="clip-label">
              {comp && <Precomp className="h-3 w-3 shrink-0" />}
              {rowH >= 32 || (c.to - c.from) * pps > 48 ? <span className="truncate">{name}</span> : null}
            </span>
            {keys.filter((t) => t >= c.from && t <= c.to).map((t) => (
              <span key={t} aria-hidden className="pointer-events-none absolute bottom-0.5 h-1.5 w-1.5 -translate-x-1/2 rotate-45 bg-muted" style={{ left: (t - c.from) * pps }} />
            ))}
          </button>
          {comp && clipW >= 44 && (
            <button type="button" tabIndex={-1} aria-label={openLabel} title={openLabel} data-testid={`bar-open-${w.id}`} data-ctx-layer={w.id}
              className={`absolute top-1 z-[1] grid w-5 place-items-center border-l border-control text-fg outline-none hover:bg-fg hover:text-page focus-visible:ring-2 focus-visible:ring-focus ${w.visible ? '' : 'opacity-50'}`}
              style={{ left: PAD + c.from * pps + clipW - 20, bottom: ranges ? RANGE_H + 4 : 4 }}
              onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); onOpen(); }}>
              <ChevronRight className="h-3 w-3" />
            </button>
          )}
          </Fragment>
        );
      })}
    </>
  );
});

/** Nhãn của một dòng thuộc tính đang animate (cột lớp, dưới hàng lớp): tên dòng (nhấp: chọn mọi keyframe của dòng; dòng Theo nhạc/biểu thức: nhấp đúp
 * mở mục Keyframe) và nút ♪ Gắn nhạc nhanh (T-137) cho dòng một thuộc tính số/màu. */
function LineHead({ w, line, locked, canEdit, onPick, onOpen, onQuick }: {
  w: WidgetSpec; line: AnimLine; locked: boolean; canEdit: boolean; onPick(add: boolean): void; onOpen(): void; onQuick(path: string, a: Animation | null): void;
}) {
  const { i18n } = useI18n();
  const label = rowLabel(i18n, line.row);
  const f = line.row.fields.length === 1 ? line.row.fields[0] : null;
  return (
    <li className="flex items-center gap-1 border-b border-r border-line/70 bg-surface pl-7 pr-1" style={{ height: SUB_H }} data-line={line.row.id} data-testid={`line-${w.id}-${line.row.id}`}>
      <button type="button" className={`min-w-0 flex-1 truncate py-0.5 text-left text-[11px] ${line.mode === 'keys' ? 'text-fg' : 'text-muted'} hover:text-fg disabled:cursor-default`}
        title={`${label} — ${i18n.t(line.mode === 'keys' ? 'web.layers.lineHint' : 'web.layers.sourceHint')}`} disabled={locked && line.mode === 'keys'}
        onClick={(e) => onPick(e.shiftKey || e.ctrlKey || e.metaKey)} onDoubleClick={onOpen}>{label}</button>
      {f && canEdit && <QuickMusicButton widget={w} field={f} label={label} onAnimate={onQuick} />}
    </li>
  );
}

/**
 * Làn của một dòng thuộc tính đang animate: hình thoi keyframe (hình dạng theo cách đi tiếp như tầng 2) nối bằng đoạn mảnh, hoặc thanh liền có nhãn nguồn
 * ("♪ beat.phase", "ƒx …") khi dòng Theo nhạc/biểu thức. Chỉ vẽ phần trong [from, to] (giây). Memo: vẽ lại khi dòng, thu phóng, phần đang thấy hoặc vùng
 * chọn của chính dòng này đổi.
 */
const KeyLane = memo(function KeyLane({ id, name, line, top, pps, duration, from, to, selSig, locked, visible, onDown, onPick, onOpen }: {
  id: string; name: string; line: AnimLine; top: number; pps: number; duration: number; from: number; to: number; selSig: string; locked: boolean; visible: boolean;
  onDown(e: RPointerEvent<HTMLElement>, id: string, top: number, vk: VKey): void; onPick(id: string, vk: VKey, add: boolean): void; onOpen(id: string, s: KeySel): void;
}) {
  const { i18n } = useI18n();
  const sel = useMemo(() => new Set(selSig ? selSig.split('\n') : []), [selSig]);
  const rowName = `${name} · ${rowLabel(i18n, line.row)}`;
  const lane = `absolute inset-x-0 border-b border-line/70 ${visible ? '' : 'opacity-50'}`;
  if (line.mode !== 'keys') {
    const text = line.mode === 'bind' ? `♪ ${line.source ?? ''}` : `ƒx ${line.source ?? ''}`;
    const what = line.mode === 'bind' ? i18n.t('web.timeline.bound', { source: sourceLabel(i18n, line.source as never) }) : i18n.t('web.timeline.expr', { expr: line.source ?? '' });
    const openIt = () => onOpen(id, { keys: [], row: line.row.id });
    return (
      <div className={lane} style={{ top, height: SUB_H }} data-sublane={line.row.id} data-testid={`sublane-${id}-${line.row.id}`}>
        <button type="button" aria-label={`${rowName}: ${what}`} title={`${rowName}: ${what} — ${i18n.t('web.layers.sourceHint')}`} data-testid={`source-${id}-${line.row.id}`}
          onPointerDown={(e) => e.stopPropagation()} onDoubleClick={openIt} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); openIt(); } }}
          className="absolute inset-y-1 flex items-center overflow-clip rounded-sm border border-control bg-raised text-left text-[11px] text-muted outline-none hover:border-line-strong focus-visible:ring-2 focus-visible:ring-focus"
          style={{ left: PAD, width: Math.max(4, duration * pps) }}>
          <span className="pointer-events-none sticky left-[calc(var(--tl-tree,0px)+0.5rem)] truncate px-2">{text}</span>
        </button>
      </div>
    );
  }
  const vk = line.vkeys, shown = vk.filter((v) => v.t >= from && v.t <= to);
  const stop = shown.find((v) => v.refs.some((r) => sel.has(`${id}\t${r}`))) ?? shown[0];
  return (
    <div className={lane} style={{ top, height: SUB_H }} data-sublane={line.row.id} data-testid={`sublane-${id}-${line.row.id}`}>
      {vk.slice(1).map((v, k) => {
        const prev = vk[k];
        if (v.t < from || prev.t > to) return null;
        return <span key={`s${k}`} aria-hidden className="pointer-events-none absolute top-1/2 h-px bg-control/70" style={{ left: PAD + prev.t * pps, width: (v.t - prev.t) * pps }} />;
      })}
      {shown.map((v) => {
        const on = v.refs.some((r) => sel.has(`${id}\t${r}`)), k = vk.indexOf(v), mk = line.marks[k];
        const shape = mk?.interp === 'hold' ? 'rounded-[1px]' : mk?.interp === 'smooth' ? 'rounded-full' : 'rotate-45 rounded-[1px]';
        const text = i18n.t('web.layers.keyLabel', { name: rowName, n: k + 1, time: formatClock(v.t) }) + (mk?.music ? ` · ${i18n.t('web.layers.musicAnchored')}` : '');
        return (
          <button key={v.refs[0]} type="button" data-key={`${id}\t${v.refs[0]}`} aria-pressed={on} aria-label={text} title={locked ? text : `${text} — ${i18n.t('web.layers.keyHint')}`} tabIndex={v === stop ? 0 : -1}
            onPointerDown={(e) => onDown(e, id, top, v)} onDoubleClick={(e) => { e.stopPropagation(); onOpen(id, { keys: v.refs, row: line.row.id }); }}
            onClick={(e) => { if (clickIsKeyboard(e)) onPick(id, v, e.shiftKey); }}
            className={`group absolute top-0 grid h-6 w-6 -translate-x-1/2 place-items-center outline-none ${locked ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`} style={{ left: PAD + v.t * pps }}>
            <span aria-hidden className={`block h-2.5 w-2.5 ${shape} border-[1.5px] transition-colors duration-75 ${on ? 'border-accent bg-accent' : 'border-muted bg-surface group-hover:border-fg'} group-focus-visible:ring-2 group-focus-visible:ring-focus group-focus-visible:ring-offset-1 group-focus-visible:ring-offset-surface`} />
            {mk?.music && <span aria-hidden className="absolute bottom-0.5 h-0.5 w-0.5 rounded-full bg-muted" />}
          </button>
        );
      })}
    </div>
  );
});

/** Cao dải đoạn track dưới thanh (px). Tay nắm 8 px như tay nắm hiện dần. */
const RANGE_H = 8;

/**
 * Dải "Đổi track theo đoạn" (T-52) dưới thanh của lớp có `trackRanges`: mỗi đoạn một ô, hai mép là tay nắm kéo được
 * (mốc chung giữa hai đoạn kề dời cùng nhau, bắt dính như thanh). Đoạn tới hết bài không có tay nắm cuối.
 */
const RangeStrip = memo(function RangeStrip({ w, pps, duration, on, locked, editable, onDown, onKey }: {
  w: WidgetSpec; pps: number; duration: number; on: boolean; locked: boolean; editable: boolean;
  onDown(e: RPointerEvent<HTMLElement>, i: number, edge: 'from' | 'to'): void; onKey(e: KeyboardEvent<HTMLElement>, i: number, edge: 'from' | 'to'): void;
}) {
  const { i18n } = useI18n();
  const ranges = w.trackRanges ?? [], grab = editable && !locked;
  return (
    <div className="pointer-events-none absolute inset-x-0 z-[6]" style={{ bottom: 2, height: RANGE_H }} data-testid={`ranges-${w.id}`}>
      {ranges.map((r, i) => {
        const to = r.to ?? duration, from = Math.min(r.from, duration);
        if (to <= from) return null;
        const label = i18n.t('web.layers.range', { n: i + 1, from: formatClock(r.from), to: r.to === null ? i18n.t('web.layers.toEnd') : formatClock(r.to), tracks: r.tracks.length });
        return (
          <div key={i} className={`absolute inset-y-0 border ${on ? 'border-line-strong bg-selection' : 'border-control bg-raised'} ${w.visible ? '' : 'opacity-50'}`} style={{ left: PAD + from * pps, width: Math.max(4, (to - from) * pps) }} title={label} data-range={i} data-testid={`range-${w.id}-${i}`}>
            {(['from', 'to'] as const).map((edge) => (edge === 'to' && r.to === null ? null : (
              <button key={edge} type="button" disabled={!grab} aria-label={i18n.t(edge === 'from' ? 'web.layers.rangeFrom' : 'web.layers.rangeTo', { n: i + 1 })}
                title={`${label} — ${i18n.t('web.layers.rangeHint')}`} data-range-edge={edge} data-testid={`range-${edge}-${w.id}-${i}`}
                onPointerDown={(e) => onDown(e, i, edge)} onKeyDown={(e) => onKey(e, i, edge)}
                className={`pointer-events-auto absolute inset-y-0 w-2 outline-none focus-visible:ring-2 focus-visible:ring-focus enabled:cursor-ew-resize enabled:hover:bg-control ${edge === 'from' ? '-left-1' : '-right-1'}`} />
            )))}
          </div>
        );
      })}
    </div>
  );
});

/** Màu từ token CSS (`--x: r g b`) theo theme đang dùng. */
const cssColor = (name: string, alpha = 1) => {
  const v = typeof document !== 'undefined' ? getComputedStyle(document.documentElement).getPropertyValue(name).trim() : '';
  return v ? `rgb(${v} / ${alpha})` : `rgba(128,128,128,${alpha})`;
};

/**
 * Làn tham chiếu nhạc: làn hợp âm (tên hợp âm theo đoạn) rồi một làn mỗi track (nốt như piano roll thu nhỏ, cao độ theo dải của track). Chỉ để nhìn
 * và căn thanh theo nhạc. Vẽ bằng một canvas đúng phần đang thấy (bài dài, phóng to vẫn nhẹ); vẽ lại khi cuộn, thu phóng hoặc đổi theme.
 */
const MusicLanes = memo(function MusicLanes({ chords, rows, pps, left, width, top, duration, skip }: { chords: readonly ChordSeg[]; rows: readonly MusicRow[]; pps: number; left: number; width: number; top: number; duration: number; skip: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const h = (skip + 1 + rows.length) * MUSIC_H; // `skip` hàng đầu (Tất cả track) để trống
  const [theme, setTheme] = useState(0);
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return;
    const mo = new MutationObserver(() => setTheme((n) => n + 1));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
    return () => mo.disconnect();
  }, []);
  useEffect(() => {
    const c = ref.current, g = c?.getContext?.('2d'); if (!c || !g || width <= 0) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = Math.round(width * dpr); c.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, skip * MUSIC_H * dpr); g.clearRect(0, -skip * MUSIC_H, width, h);
    const t0 = Math.max(0, (left - PAD) / pps), t1 = Math.min(duration, (left + width) / pps);
    const x = (t: number) => PAD + t * pps - left;
    const line = cssColor('--line', 0.7), muted = cssColor('--text-muted'), raised = cssColor('--surface-raised');
    g.font = '11px "Space Grotesk", sans-serif'; g.textBaseline = 'middle';
    // hợp âm
    let k = 0;
    for (const ch of chords) {
      if (ch.end < t0 || ch.start > t1 || !ch.name) continue;
      const a = x(ch.start), b = x(ch.end);
      g.fillStyle = k++ % 2 ? raised : 'transparent'; g.fillRect(a, 1, b - a, MUSIC_H - 2);
      g.fillStyle = line; g.fillRect(a, 2, 1, MUSIC_H - 4);
      if (b - a > 18) { g.save(); g.beginPath(); g.rect(a, 0, b - a - 2, MUSIC_H); g.clip(); g.fillStyle = muted; g.fillText(ch.name, a + 4, MUSIC_H / 2); g.restore(); }
    }
    // nốt của từng track (track đang ẩn: làn trống), màu theo màu đang dùng của track (kể cả màu riêng)
    rows.forEach((row, r) => {
      const y0 = (r + 1) * MUSIC_H;
      g.fillStyle = line; g.fillRect(0, y0, width, 1);
      const ti = row.ti; if (!ti) return;
      const lo = ti.track.pitchRange.min, span = Math.max(1, ti.track.pitchRange.max - lo);
      g.fillStyle = row.color || muted;
      for (const n of ti.notes) {
        if (n.endTimeSeconds < t0) continue;
        if (n.startTimeSeconds > t1) break; // nốt đã sắp theo thời điểm bắt đầu
        const y = y0 + 3 + (1 - (n.pitch - lo) / span) * (MUSIC_H - 8);
        g.fillRect(x(n.startTimeSeconds), y, Math.max(1, (n.endTimeSeconds - n.startTimeSeconds) * pps), 2);
      }
    });
  }, [chords, rows, pps, left, width, h, duration, theme, skip]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute" style={{ left, top, width, height: h }} data-testid="music-lanes" />;
});

/** Dốc hiện dần/ẩn dần trên thanh: vùng phủ phẳng (không gradient, Datamatics) kèm đường chéo (như Premiere), không nhận chuột. */
function FadeRamp({ side, width }: { side: 'in' | 'out'; width: number }) {
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-y-0 ${side === 'in' ? 'left-0' : 'right-0'} bg-page/40`} style={{ width }} data-testid={`fade-ramp-${side}`}>
      <svg className="absolute inset-0 h-full w-full text-muted" preserveAspectRatio="none" viewBox="0 0 100 100">
        <line x1={side === 'in' ? 0 : 100} y1={100} x2={side === 'in' ? 100 : 0} y2={0} stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}
