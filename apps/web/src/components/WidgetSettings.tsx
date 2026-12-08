// Mục "Thiết lập" của bảng Thuộc tính (T-68/T-06): thuộc tính riêng của từng loại widget (SRS REQ-WIDGET-02…08).
// Cơ bản: bật/tắt và lựa chọn hay dùng. Nâng cao: mẫu chữ, số chữ số, khoảng cách dòng, màu thanh… (REQ-UI-13).
// Mọi điều khiển đều vẽ từ bảng khai báo `lib/widgetFields.ts`, nên MỌI thiết lập đều có nút ↺ (về giá trị của bộ dựng sẵn áp gần nhất)
// và Alt+nhấp (Option+nhấp trên Mac) vào nhãn để khôi phục nhanh (làm trong `ResetButton`, dùng chung cho mọi bảng). Mỗi thay đổi là `patchWidgetProps` (gộp bước theo khoá thuộc tính);
// mỗi lần khôi phục là một bước hoàn tác riêng. Chữ của mẫu chỉ áp khi Enter hoặc rời ô.
import { useContext, useEffect, useId, useRef, useState } from 'react';
import { ColorField } from './ColorField.tsx';
import { BUNDLED_FONTS, GLOBAL_KEYS, MAX_TRACK_RANGES, type TrackRange, INSIGHT_TEMPLATE_KEYS, TEMPLATE_KEYS, type Animation, type WidgetSpec } from '@dawviz/render-core';
import { useI18n } from '../i18n/I18nProvider.tsx';
import { radioKeys, radioTab } from '../lib/a11y.ts';
import { clickIsKeyboard, startPaintDrag } from '../lib/paintDrag.ts';
import { GestureContext } from '../lib/storeReact.ts';
import { animFields, laneLabel, type LaneChoice } from '../lib/animateFields.ts';
import { QuickMusicButton } from './QuickMusic.tsx';
import { usesTracks, fieldChanged, fieldGroups, getIn, hasWidgetFields, resetPatch, sectionOn, setIn, withNestedDefaults, type FieldDef, type FieldGroup } from '../lib/widgetFields.ts';
import { useSectionOpen } from '../lib/sectionState.ts';
import { ChevronRight, Close, Plus, RotateReset } from './Icons.tsx';
import { TimeField } from './TimeField.tsx';
import { addTrackRange, removeTrackRange, setTrackRangeTime, toggleTrackRangeTrack, trackRangesOverlap } from '../lib/trackRanges.ts';
import { NumberField } from './NumberField.tsx';
import { ResetButton } from './Inspector.tsx';
import { Select } from './Select.tsx';
import { OptionField } from './OptionField.tsx';
import { optionHintKey } from '../lib/optionLayout.ts';
import { NotationStatusContext } from '../lib/notation/useNotation.ts';
import { useAssets } from '../lib/assetsRuntime.ts';
import { FONT_ACCEPT, IMAGE_ACCEPT } from '../lib/sessionAssets.ts';
import { matchesQuery, queryTerms } from '../lib/settingsSearch.ts';
import { useSettingsSearch } from './SettingsSearch.tsx';

type Obj = Record<string, unknown>;
const numRow = 'grid grid-cols-[minmax(0,1fr)_1.5rem_4.5rem] reset-left items-center gap-2 text-xs text-muted';
/** Dòng màu: cột ô rộng hơn ô số để mã hex (#RRGGBB, kể cả ô tick "hiện" đi kèm) hiện đủ, không bị cắt (Long-String Rule). */
const colorRow = 'grid grid-cols-[minmax(0,1fr)_1.5rem_7rem] reset-left items-center gap-2 text-xs text-muted';

/** Widget nào có mục Thiết lập. */
export const hasWidgetSettings = hasWidgetFields;
/** Tên chỗ giữ dùng được trong mẫu của widget: riêng của widget trước, rồi chỗ giữ chung (T-73). */
export const placeholderNames = (type: string): string[] => [...new Set([...((TEMPLATE_KEYS as Record<string, readonly string[]>)[type] ?? (INSIGHT_TEMPLATE_KEYS as Record<string, readonly string[]>)[type] ?? []), ...GLOBAL_KEYS])];

export interface TrackChoice { index: number; name: string }
export interface WidgetSettingsProps {
  widget: WidgetSpec; advanced: boolean; disabled?: boolean;
  /** Thuộc tính của widget trong bộ dựng sẵn áp gần nhất: đích của nút ↺. Thiếu thì không có ↺. */
  reference?: Obj;
  onProps(patch: Obj): void;
  tracks?: TrackChoice[];
  onTracks?(mode: 'ALL' | 'MANUAL', indices: number[]): void;
  /** Đổi tập track theo đoạn (T-52): thiếu thì không có mục "Đổi track theo đoạn". */
  onTrackRanges?(ranges: TrackRange[]): void;
  /** Lane automation của dự án (T-66): ô chọn lane của widget Automation liệt kê theo tên. */
  lanes?: readonly LaneChoice[];
  /** Lớp Hình của cảnh (chữ theo đường của Ô chữ, T-35): ô chọn lớp liệt kê theo tên. */
  shapes?: readonly { id: string; name: string }[];
  /** Gắn nhạc nhanh (T-137): gắn (hoặc bỏ, null) hoạt hình cho một ô. Thiếu thì không có nút ♪. */
  onAnimate?(path: string, anim: Animation | null): void;
  /** "Đặt lại cả widget" (1.0): đưa mọi thuộc tính về mặc định của loại, một bước hoàn tác. Thiếu thì không có nút. `atDefaults`: đã ở mặc định (nút tắt). */
  onResetAll?(): void;
  atDefaults?: boolean;
}

export function WidgetSettings({ widget, advanced, disabled, reference, onProps, tracks, onTracks, onTrackRanges, lanes = [], shapes = [], onAnimate, onResetAll, atDefaults }: WidgetSettingsProps) {
  const { i18n } = useI18n();
  const gesture = useContext(GestureContext);
  const P = withNestedDefaults(widget.type, widget.properties as Obj), groups = fieldGroups(widget.type);
  // Ô đang có keyframe/binding/biểu thức luôn hiện, kể cả khi điều kiện hiện hay công tắc nhóm đang tắt (D-71 quy tắc 5): không giấu hoạt hình của người dùng.
  const animated = new Set(Object.keys(widget.animate ?? {}));
  const isAnim = (f: FieldDef) => animated.has(f.path.join('.'));
  const T = (k: string) => i18n.t(`web.ws.${k}`);
  const names = placeholderNames(widget.type);
  const hint = i18n.t('web.ws.placeholders', { list: names.map((k) => `{${k}}`).join(' ') });
  // Tìm thiết lập (T-60): đang tìm thì chỉ giữ ô có nhãn khớp, kể cả ô nâng cao (ở Cơ bản cũng hiện, không cần "Thêm tuỳ chọn").
  const { query } = useSettingsSearch();
  const q = queryTerms(query).length ? query : '';
  const text = (f: FieldDef) => T(f.labelFor?.(P) ?? f.label);
  const name = (f: FieldDef) => (f.group ? `${T(f.group)}: ${text(f)}` : text(f));
  const showTracks = !!tracks?.length && !!onTracks && usesTracks(widget.type, P) && (q ? matchesQuery(i18n.t('web.ws.tracks'), q) : widget.type === 'TEXT' || widget.type === 'NOTATION' || advanced);
  const showRanges = showTracks && !!onTrackRanges && widget.type !== 'NOTATION' && (q ? matchesQuery(i18n.t('web.ws.ranges'), q) : advanced); // Bản nhạc bỏ qua trackRanges
  const changed = (f: FieldDef) => !disabled && fieldChanged(f, P, reference);
  // Một lần khôi phục là MỘT bước hoàn tác, không gộp với lần kéo/gõ trước đó.
  const reset = (f: FieldDef) => { if (!reference) return; gesture.begin(); onProps(resetPatch(f, P, reference)); gesture.end(); };
  const resetBtn = (f: FieldDef) => <ResetButton label={name(f)} changed={changed(f)} disabled={disabled} onReset={() => reset(f)} />;
  const set = (f: FieldDef) => (v: unknown) => onProps({ [f.path[0]]: setIn(P, f.path, v)[f.path[0]] });
  // ♪ Gắn nhạc nhanh: chỉ ô số/màu animate được của loại widget này.
  const animByPath = new Map(onAnimate ? animFields(widget.type).map((a) => [a.path, a] as const) : []);
  const music = (f: FieldDef, label: string) => { const a = animByPath.get(f.path.join('.')); return a && onAnimate ? <QuickMusicButton widget={widget} field={a} label={label} disabled={disabled} onAnimate={onAnimate} /> : null; };
  /** Giải thích một lựa chọn (khoá `web.ws.hint.*`): dòng chữ mờ dưới ô và chú thích khi rê chuột. Không có khoá thì không có dòng. */
  const optHint = (f: FieldDef, o: string | number) => { if (f.raw || !f.prefix) return undefined; const k = optionHintKey(f.prefix, o); return i18n.has(k) ? i18n.t(k) : undefined; };
  const labelCell = (f: FieldDef, label: string) => <span className="flex min-w-0 items-center justify-between gap-1"><span className="min-w-0 break-words leading-tight">{text(f)}</span>{music(f, label)}</span>;

  const control = (f: FieldDef) => {
    const v = getIn(P, f.path);
    const label = name(f);
    switch (f.kind) {
      case 'check': return (
        <div key={f.path.join('.')} className="flex items-center gap-2">
          <label className="flex min-w-0 flex-1 items-center gap-2 text-xs text-muted" data-testid={f.testId}>
            <input type="checkbox" checked={!!v} disabled={disabled} onChange={(e) => set(f)(e.target.checked)} />{text(f)}
          </label>
          {resetBtn(f)}
        </div>);
      case 'num': return (
        <div key={f.path.join('.')} className={numRow}>
          {labelCell(f, label)}
          <NumberField label={label} value={Number(v)} spec={f.num!} range={f.num!.range} disabled={disabled} onChange={set(f)} />
          {resetBtn(f)}
        </div>);
      case 'choice': case 'select': {
        // Một ô dùng chung (OptionField): nhóm nút hơn 4 lựa chọn hoặc không vừa hàng thì thành ô thả xuống; lựa chọn dài thì nhãn lên trên.
        // Lane automation (T-66): lựa chọn cố định + lane của dự án + giá trị đang dùng (đánh dấu khi dự án không có lane đó).
        const opts = f.lanes ? [...new Set([...f.options!.map(String), ...lanes.map((l) => l.id), String(v)])]
          : f.shapes ? [...new Set([...f.options!.map(String), ...shapes.filter((s) => s.id !== widget.id).map((s) => s.id), String(v)])] : f.options!;
        const optLabel = (o: string | number) => f.raw ? String(o)
          : f.shapes ? (o === '' ? i18n.t(`${f.prefix}none`) : shapes.find((s) => s.id === o)?.name ?? `${o} (${i18n.t(`${f.prefix}absent`)})`)
          : f.lanes && !i18n.has(`${f.prefix}${o}`) ? `${laneLabel(i18n, String(o), lanes)}${lanes.some((l) => l.id === o) ? '' : ` (${i18n.t('web.glow.lane.absent')})`}`
          : i18n.t(`${f.prefix}${o}`);
        return (
          <OptionField key={f.path.join('.')} kind={f.kind === 'choice' ? 'seg' : 'select'} label={labelCell(f, label)} aria={label} value={String(v)}
            options={opts.map((o) => ({ value: String(o), label: optLabel(o), hint: optHint(f, o) }))} disabled={disabled} testId={f.testId} reset={resetBtn(f)}
            onChange={(s) => set(f)(f.options!.find((o) => String(o) === s) ?? s)} />);
      }
      case 'color': case 'colorOpt': {
        const opt = f.kind === 'colorOpt', s = String(v ?? '');
        return (
          <div key={f.path.join('.')} className={colorRow}>
            {labelCell(f, label)}
            <span className="flex min-w-0 items-center gap-1.5">
              {opt && <input type="checkbox" aria-label={i18n.t('web.ws.show', { name: label })} checked={!!s} disabled={disabled} onChange={(e) => set(f)(e.target.checked ? '#E4E4E4' : '')} />}
              {(!opt || s) && <ColorField label={label} value={s || '#000000'} disabled={disabled} onChange={set(f)} testId={f.testId} />}
            </span>
            {resetBtn(f)}
          </div>);
      }
      case 'font': return <FontField key={f.path.join('.')} label={label} text={text(f)} value={String(v ?? '')} disabled={disabled} onChange={set(f)} testId={f.testId} reset={resetBtn(f)} />;
      case 'asset': return <AssetField key={f.path.join('.')} label={label} value={String(v ?? '')} disabled={disabled} onChange={set(f)} testId={f.testId} reset={resetBtn(f)} />;
      case 'fontAsset': return <AssetField fonts key={f.path.join('.')} label={label} value={String(v ?? '')} disabled={disabled} onChange={set(f)} testId={f.testId} reset={resetBtn(f)} />;
      case 'text': return (
        <TextInput key={f.path.join('.')} label={text(f)} aria={label} value={String(v ?? '')} onCommit={set(f)} disabled={disabled}
          placeholder={f.text?.placeholder ? T(f.text.placeholder) : undefined} title={hint} max={f.text?.max ?? 200} names={names} multiline={f.text?.multiline}
          reset={resetBtn(f)} />);
    }
  };

  /** Ô hiện được: khớp câu tìm (đang tìm) hoặc đúng chế độ Cơ bản/Nâng cao; điều kiện `when` đúng hoặc ô đang có hoạt hình. */
  const shown = (f: FieldDef, all = false) => (all || (q ? matchesQuery(name(f), q) : !f.adv || advanced)) && ((f.when?.(P) ?? true) || isAnim(f));
  /** Ô đứng ở tiêu đề nhóm: ô tick gọn hoặc danh sách thả xuống (rộng theo lựa chọn dài nhất, không cắt chữ; tên nhóm xuống dòng nếu chật), kèm ↺. */
  const headControl = (f: FieldDef, title: string) => {
    const v = getIn(P, f.path);
    if (f.kind === 'check') return (
      <span className="flex items-center gap-1">
        <input type="checkbox" checked={!!v} disabled={disabled} aria-label={i18n.t('web.ws.secToggle', { name: title })} onChange={(e) => set(f)(e.target.checked)} data-testid={f.testId ?? `ws-sec-toggle-${f.path.join('.')}`} />
        {resetBtn(f)}
      </span>);
    return (
      <span className="flex items-center gap-1">
        <Select value={String(v)} disabled={disabled} aria-label={name(f)} onChange={(e) => set(f)(f.options!.find((o) => String(o) === e.target.value) ?? e.target.value)} className="py-0.5 pl-2 text-xs" wrapClassName="shrink-0" data-testid={f.testId ?? `ws-sec-head-${f.path.join('.')}`}>
          {f.options!.map((o) => <option key={o} value={o} title={optHint(f, o)}>{f.raw ? String(o) : i18n.t(`${f.prefix}${o}`)}</option>)}
        </Select>
        {resetBtn(f)}
      </span>);
  };
  const group = (g: FieldGroup) => {
    if (!g.sec) return g.fields.filter((f) => shown(f)).map(control);
    const title = i18n.t(`web.ws.sec.${g.sec.id}`);
    const titleHit = !!q && matchesQuery(title, q); // khớp tên nhóm: hiện cả nhóm
    const on = sectionOn(g.sec, P);
    const body = g.fields.filter((f) => (on || isAnim(f)) && shown(f, titleHit));
    const headShown = !!g.head && (titleHit || shown(g.head));
    if (!body.length && !headShown) return null;
    return (
      <FieldSection key={g.sec.id} id={`ws.${widget.type}.${g.sec.id}`} title={title} forceOpen={!!q} hasBody={body.length > 0}
        head={g.head && headShown ? headControl(g.head, title) : null}>
        {body.map(control)}
      </FieldSection>
    );
  };

  return (
    <div className="space-y-2.5" data-testid="widget-settings">
      {widget.type === 'NOTATION' && !q && <NotationStatus id={widget.id} />}
      {groups.map(group)}
      {showTracks && <TrackPicker widget={widget} tracks={tracks!} disabled={disabled} onTracks={onTracks!} />}
      {showRanges && <TrackRangesEditor widget={widget} tracks={tracks!} disabled={disabled} onRanges={onTrackRanges!} />}
      {onResetAll && !q && (
        <button type="button" className="btn-ghost flex items-center gap-1.5" disabled={disabled || atDefaults} onClick={onResetAll} title={T('resetAllHint')} data-testid="reset-all">
          <RotateReset className="h-3.5 w-3.5" />{T('resetAll')}
        </button>
      )}
    </div>
  );
}

const MAJOR_TONICS = ['C♭', 'G♭', 'D♭', 'A♭', 'E♭', 'B♭', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'C♯'];
const MINOR_TONICS = ['A♭', 'E♭', 'B♭', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'C♯', 'G♯', 'D♯', 'A♯'];
/** Trạng thái bản dựng của widget Bản nhạc: đang viết / lỗi / số trang + cảnh báo (dịch theo mã). */
function NotationStatus({ id }: { id: string }) {
  const { i18n } = useI18n();
  const st = useContext(NotationStatusContext);
  if (!st) return null;
  const err = st.errors.get(id), lay = st.layouts.get(id), busy = st.busy.has(id);
  const key = lay ? i18n.t(`web.ws.ntKeyName.${lay.key.mode}`, { tonic: (lay.key.mode === 'major' ? MAJOR_TONICS : MINOR_TONICS)[lay.key.fifths + 7] }) : '';
  return (
    <div className="space-y-1 text-xs" data-testid="notation-status" role="status">
      {busy && <p className="text-muted">{i18n.t('web.ws.ntBusy')}</p>}
      {err && <p className="text-danger">{/^ERR_[A-Z_]+$/.test(err) ? i18n.t(`errors.${err}`) : i18n.t('web.ws.ntFailed', { message: err })}</p>}
      {lay && !busy && <p className="text-muted">{i18n.t('web.ws.ntPages', { pages: lay.pages.length, measures: lay.stats.measures, key })}</p>}
      {lay && lay.warnings.map((w) => <p key={w.code} className="text-warning">{i18n.t(`warn.${w.code}`, (w.details ?? {}) as Record<string, string | number>)}</p>)}
    </div>
  );
}

/** Chọn track cho widget: mọi track đang hiện, hoặc chỉ vài track. Bấm giữ rồi kéo qua các dòng để chọn/bỏ nhanh (cả lần kéo là một bước hoàn tác);
 *  **Chọn tất cả** / **Bỏ chọn tất cả** ở đầu danh sách. ↺ (hoặc Alt+nhấp nhãn) về "Mọi track đang hiện". */
function TrackPicker({ widget, tracks, disabled, onTracks }: { widget: WidgetSpec; tracks: TrackChoice[]; disabled?: boolean; onTracks(mode: 'ALL' | 'MANUAL', indices: number[]): void }) {
  const { i18n } = useI18n();
  const gesture = useContext(GestureContext);
  const manual = widget.trackMappingMode === 'MANUAL';
  const [draft, setDraft] = useState<Set<number> | null>(null); // trong lúc kéo: kết quả tạm, áp một lần khi thả
  const saved = new Set(widget.assignedTrackIndices);
  const chosen = draft ?? saved;
  const live = useRef<Set<number>>(saved); live.current = chosen;
  const label = i18n.t('web.ws.tracks');
  const commit = (next: Set<number>) => onTracks('MANUAL', [...next]);
  const back = () => { gesture.begin(); onTracks('ALL', []); gesture.end(); };
  const paint = (e: React.PointerEvent<HTMLElement>) => {
    if (disabled) return;
    startPaintDrag(e, {
      current: (_k, id) => live.current.has(Number(id)),
      apply: (_k, id, on) => setDraft((d) => { const n = new Set(d ?? live.current); if (on) n.add(Number(id)); else n.delete(Number(id)); live.current = n; return n; }),
      gesture: { begin: () => setDraft(new Set(live.current)), end: () => { const n = live.current; setDraft(null); commit(n); } },
    });
  };
  return (
    <div className="mt-2.5 space-y-1.5" data-testid="widget-tracks">
      <div className="flex items-center justify-between gap-2 text-xs text-muted">
        <span>{label}</span>
        <ResetButton label={label} changed={manual && !disabled} disabled={disabled} onReset={back} />
      </div>
      <div className="seg w-full" role="radiogroup" aria-label={label} onKeyDown={radioKeys}>
        {(['ALL', 'MANUAL'] as const).map((m) => (
          <button key={m} type="button" role="radio" aria-checked={manual === (m === 'MANUAL')} tabIndex={radioTab(manual === (m === 'MANUAL'))} className="seg-btn flex-1" disabled={disabled}
            onClick={() => onTracks(m, m === 'MANUAL' ? tracks.map((t) => t.index) : [])}>{i18n.t(`web.ws.tracks.${m}`)}</button>
        ))}
      </div>
      {manual && <>
        <div className="flex gap-3 text-xs">
          <button type="button" className="hit text-muted underline-offset-2 hover:text-fg hover:underline disabled:opacity-40" disabled={disabled || tracks.every((t) => chosen.has(t.index))}
            onClick={() => commit(new Set(tracks.map((t) => t.index)))} data-testid="tracks-all">{i18n.t('web.ws.tracks.selectAll')}</button>
          <button type="button" className="hit text-muted underline-offset-2 hover:text-fg hover:underline disabled:opacity-40" disabled={disabled || !tracks.some((t) => chosen.has(t.index))}
            onClick={() => commit(new Set())} data-testid="tracks-none">{i18n.t('web.ws.tracks.selectNone')}</button>
        </div>
        <ul className="space-y-0.5" onPointerDown={paint} data-testid="tracks-list">
          {tracks.map((t) => (
            <li key={t.index}>
              <button type="button" role="checkbox" aria-checked={chosen.has(t.index)} disabled={disabled} data-paint="trk" data-paint-id={t.index}
                onClick={(e) => { if (clickIsKeyboard(e)) { const n = new Set(chosen); if (n.has(t.index)) n.delete(t.index); else n.add(t.index); commit(n); } }}
                className="flex min-h-[var(--hit)] w-full touch-none items-center gap-2 text-left text-xs text-muted hover:text-fg">
                <span aria-hidden className={`grid h-3.5 w-3.5 shrink-0 place-items-center border border-control text-[10px] leading-none ${chosen.has(t.index) ? 'border-fg bg-fg text-page' : 'bg-raised'}`}>{chosen.has(t.index) ? '✓' : ''}</span>
                <span className="min-w-0 truncate">{t.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </>}
    </div>
  );
}

/**
 * Đổi tập track theo đoạn (T-52, REQ-GRAPHICS-14): mỗi đoạn có mốc Từ/Đến (trống = hết bài) và các track dùng trong đoạn; ngoài mọi đoạn
 * widget theo mục Track phía trên. Đoạn chồng nhau: đoạn bắt đầu trước thắng (báo ngay dưới danh sách). Mỗi thao tác là một bước hoàn tác.
 */
function TrackRangesEditor({ widget, tracks, disabled, onRanges }: { widget: WidgetSpec; tracks: TrackChoice[]; disabled?: boolean; onRanges(r: TrackRange[]): void }) {
  const { i18n } = useI18n();
  const ranges = widget.trackRanges ?? [];
  const label = i18n.t('web.ws.ranges');
  const base = widget.trackMappingMode === 'MANUAL' ? widget.assignedTrackIndices : tracks.map((t) => t.index);
  const apply = (next: TrackRange[] | null) => { if (next) onRanges(next); };
  return (
    <div className="mt-2.5 space-y-1.5" data-testid="widget-track-ranges">
      <div className="flex items-center justify-between gap-2 text-xs text-muted">
        <span>{label}</span>
        <ResetButton label={label} changed={ranges.length > 0 && !disabled} disabled={disabled} onReset={() => onRanges([])} />
      </div>
      <ul className="space-y-2">
        {ranges.map((r, i) => (
          <li key={i} className="space-y-1 border border-line p-2" data-testid={`track-range-${i}`}>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 text-xs text-muted">
              <label className="flex min-w-0 items-center gap-1.5"><span className="shrink-0">{i18n.t('web.ws.ranges.from')}</span>
                <TimeField label={`${label} ${i + 1}: ${i18n.t('web.ws.ranges.from')}`} value={r.from} disabled={disabled} onChange={(v) => v !== null && apply(setTrackRangeTime(ranges, i, 'from', v))} id={`track-range-from-${i}`} />
              </label>
              <label className="flex min-w-0 items-center gap-1.5"><span className="shrink-0">{i18n.t('web.ws.ranges.to')}</span>
                <TimeField label={`${label} ${i + 1}: ${i18n.t('web.ws.ranges.to')}`} value={r.to} emptyText={i18n.t('web.ws.ranges.end')} disabled={disabled} onChange={(v) => apply(setTrackRangeTime(ranges, i, 'to', v))} id={`track-range-to-${i}`} />
              </label>
              <button type="button" className="hit grid place-items-center text-muted hover:text-fg disabled:opacity-40" disabled={disabled} aria-label={i18n.t('web.ws.ranges.remove', { n: i + 1 })}
                title={i18n.t('web.ws.ranges.remove', { n: i + 1 })} onClick={() => onRanges(removeTrackRange(ranges, i))} data-testid={`track-range-remove-${i}`}><Close className="h-3.5 w-3.5" /></button>
            </div>
            <div className="flex flex-wrap gap-1" role="group" aria-label={`${label} ${i + 1}: ${i18n.t('web.ws.tracks')}`}>
              {tracks.map((t) => {
                const on = r.tracks.includes(t.index);
                return (
                  <button key={t.index} type="button" aria-pressed={on} disabled={disabled} onClick={() => apply(toggleTrackRangeTrack(ranges, i, t.index))}
                    className={`min-h-[var(--hit)] max-w-full truncate border px-2 text-xs ${on ? 'border-fg bg-fg font-bold text-page' : 'border-control bg-raised text-muted hover:text-fg'}`}>{t.name}</button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      {trackRangesOverlap(ranges) && <p role="status" className="text-xs leading-snug text-muted" data-testid="track-ranges-overlap">{i18n.t('web.ws.ranges.overlap')}</p>}
      <button type="button" className="hit flex items-center gap-1 text-xs text-muted hover:text-fg disabled:opacity-40" disabled={disabled || ranges.length >= MAX_TRACK_RANGES} onClick={() => apply(addTrackRange(ranges, base))} data-testid="track-range-add">
        <Plus className="h-3.5 w-3.5" />{i18n.t('web.ws.ranges.add')}
      </button>
    </div>
  );
}

/** Chỗ giữ hay dùng nhất, có nút chèn sẵn dưới ô chữ (chỉ hiện nếu widget hỗ trợ tên đó). */
const QUICK_PLACEHOLDERS = ['bpm', 'title'] as const;

/** Ô chữ: gõ thoải mái, Enter (ô một dòng) hoặc rời ô mới áp (một bước hoàn tác); Esc trả về chữ cũ.
 *  Gõ `{` thì hiện gợi ý tên chỗ giữ (T-73): bấm một tên để điền nốt `{tên}`. Nút ↺ nằm cạnh nhãn. */
function TextInput({ label, aria, value, onCommit, disabled, placeholder, title, max, names, multiline, reset }: { label: string; aria?: string; value: string; onCommit(v: string): void; disabled?: boolean; placeholder?: string; title?: string; max: number; names?: readonly string[]; multiline?: boolean; reset?: React.ReactNode }) {
  const { i18n } = useI18n();
  const id = useId();
  const [v, setV] = useState(value);
  const [caret, setCaret] = useState(0);
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const pending = useRef<number | null>(null);
  useEffect(() => setV(value), [value]);
  useEffect(() => { if (pending.current !== null && ref.current) { ref.current.setSelectionRange(pending.current, pending.current); pending.current = null; } });
  const commit = () => { if (v !== value) onCommit(v.slice(0, max)); };
  const open = names?.length ? /\{([A-Za-z][A-Za-z0-9_]*)?$/.exec(v.slice(0, caret)) : null; // đang gõ dở một tên sau dấu {
  const hits = open ? names!.filter((n) => n.startsWith(open[1] ?? '')).slice(0, 8) : [];
  const pick = (n: string) => {
    const start = caret - open![0].length, ins = `{${n}}`, next = (v.slice(0, start) + ins + v.slice(caret)).slice(0, max);
    pending.current = Math.min(next.length, start + ins.length); setV(next); setCaret(pending.current);
  };
  const quick = disabled ? [] : QUICK_PLACEHOLDERS.filter((n) => names?.includes(n)); // chèn một chạm: người dùng không phải biết cú pháp `{…}`
  const insert = (n: string) => {
    const el = ref.current, s = el?.selectionStart ?? v.length, e = el?.selectionEnd ?? s, ins = `{${n}}`;
    const next = (v.slice(0, s) + ins + v.slice(e)).slice(0, max);
    pending.current = Math.min(next.length, s + ins.length); setV(next); setCaret(pending.current); onCommit(next); el?.focus();
  };
  const common = {
    ref, id, 'aria-label': aria, className: 'w-full border border-control bg-raised px-2 py-1 text-xs text-fg', value: v, maxLength: max, disabled, placeholder, title,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setV(e.target.value); setCaret(e.target.selectionStart ?? e.target.value.length); },
    onSelect: (e: React.SyntheticEvent<HTMLInputElement | HTMLTextAreaElement>) => setCaret(e.currentTarget.selectionStart ?? 0),
    onBlur: commit,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !multiline) { e.preventDefault(); commit(); } else if (e.key === 'Escape') { e.stopPropagation(); setV(value); }
    },
  };
  return (
    <div className="space-y-1 text-xs text-muted">
      <div className="flex items-center justify-between gap-2"><label htmlFor={id}>{label}</label>{reset}</div>
      {multiline ? <textarea {...common} rows={4} className={`${common.className} resize-y`} /> : <input {...common} />}
      {quick.length > 0 && <span className="flex flex-wrap gap-1" data-testid="placeholder-quick">
        {quick.map((n) => <button key={n} type="button" className="min-h-[var(--hit)] border border-control px-1.5 text-xs text-fg hover:bg-raised" aria-label={i18n.t('web.ws.insert', { name: `{${n}}` })} title={i18n.t('web.ws.insert', { name: `{${n}}` })} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(n)}>{`{${n}}`}</button>)}
      </span>}
      {hits.length > 0 && <span className="flex flex-wrap gap-1" data-testid="placeholder-hints">
        {hits.map((n) => <button key={n} type="button" className="min-h-[var(--hit)] border border-control px-1.5 text-xs text-fg hover:bg-raised" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(n)}>{`{${n}}`}</button>)}
      </span>}
    </div>
  );
}

const BUNDLED_FAMILIES = [...new Set(BUNDLED_FONTS.map((f) => f.family))];
/** Ô chọn họ phông (T-51): "Mặc định" (giá trị rỗng) + phông đóng gói + phông đã nạp trong phiên; giá trị lạ (preset cũ) hiện kèm "không có sẵn". */
function FontField({ label, text, value, disabled, onChange, testId, reset }: { label: string; text: string; value: string; disabled?: boolean; onChange(v: string): void; testId?: string; reset: React.ReactNode }) {
  const { i18n } = useI18n();
  const assets = useAssets(), families = [...BUNDLED_FAMILIES, ...assets.list.filter((a) => a.family).map((a) => a.family!)];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_1.5rem_minmax(0,9.5rem)] reset-left items-center gap-2 text-xs text-muted">
      <label>{text}</label>
      <Select value={value} disabled={disabled} aria-label={label} onChange={(e) => onChange(e.target.value)} className="py-1 pl-2" wrapClassName="min-w-0" data-testid={testId ?? 'ws-font'}>
        <option value="">{i18n.t('web.ws.fontDefault')}</option>
        {[...new Set([...families, ...(value ? [value] : [])])].map((f) => <option key={f} value={f}>{families.includes(f) ? f : `${f} (${i18n.t('web.text.fontMissing')})`}</option>)}
      </Select>
      {reset}
    </div>
  );
}

/** Ô chọn ảnh của phiên (T-21): danh sách ảnh/SVG đã nạp + nút chọn tệp mới. Tệp bị từ chối thì báo theo mã lỗi ngay dưới ô.
 *  `fonts`: chọn phông của phiên thay vì ảnh (phông nhạc SMuFL của Bản nhạc, T-94); phông có phải SMuFL không do Worker dựng kiểm và báo ở trạng thái. */
function AssetField({ label, value, disabled, onChange, testId, reset, fonts }: { label: string; value: string; disabled?: boolean; onChange(v: string): void; testId?: string; reset: React.ReactNode; fonts?: boolean }) {
  const { i18n } = useI18n();
  const assets = useAssets(), images = assets.list.filter((a) => (fonts ? a.kind === 'font' : a.kind === 'image' || a.kind === 'svg'));
  const input = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState<string | null>(null), [busy, setBusy] = useState(false);
  const known = !value || images.some((a) => a.id === value);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setErr(null); setBusy(true);
    try { const m = await assets.add(file); if ((m.kind === 'font') !== !!fonts) setErr('ERR_ASSET_UNSUPPORTED'); else onChange(m.id); }
    catch (e) { setErr((e as { code?: string }).code ?? 'ERR_ASSET_DECODE'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  };
  return (
    <div className="space-y-1.5" data-testid={testId}>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] items-center gap-2 text-xs text-muted">
        <span className="min-w-0 break-words leading-tight">{label}</span>
        <Select value={value} disabled={disabled} aria-label={label} onChange={(e) => onChange(e.target.value)} className="py-1 pl-2" wrapClassName="min-w-0" data-testid="ws-asset-select">
          <option value="">{i18n.t(fonts ? 'web.asset.noneFont' : 'web.asset.none')}</option>
          {!known && <option value={value}>{i18n.t(fonts ? 'web.asset.missingFont' : 'web.asset.missing')}</option>}
          {images.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </Select>
        {reset}
      </div>
      <input ref={input} type="file" accept={fonts ? FONT_ACCEPT : IMAGE_ACCEPT} className="sr-only" tabIndex={-1} aria-label={i18n.t(fonts ? 'web.asset.pickFont' : 'web.asset.pick')} onChange={(e) => void pick(e.target.files?.[0])} data-testid="ws-asset-file" />
      <button type="button" className="btn-ghost border border-control" disabled={disabled || busy} onClick={() => input.current?.click()} data-testid="ws-asset-pick">{busy ? i18n.t('web.asset.loading') : i18n.t(fonts ? 'web.asset.pickFont' : 'web.asset.pick')}</button>
      {err && <p role="alert" className="text-xs leading-snug text-danger" data-testid="ws-asset-error">{i18n.t(`errors.${err}`)}</p>}
      {!known && <p className="text-xs leading-snug text-warning">{i18n.t(fonts ? 'web.asset.missingFontHint' : 'web.asset.missingHint')}</p>}
    </div>
  );
}

/**
 * Một nhóm thiết lập (D-71): tiêu đề con gấp được (nhớ theo `<loại widget>.<nhóm>`), điều khiển ở tiêu đề (công tắc hoặc danh sách có "Tắt") đứng bên phải.
 * Nhóm tắt (hoặc không còn ô nào hiện) chỉ còn dòng tiêu đề, không có mũi tên gấp. Đang tìm thiết lập thì luôn mở.
 */
function FieldSection({ id, title, head, hasBody, forceOpen, children }: { id: string; title: string; head: React.ReactNode; hasBody: boolean; forceOpen: boolean; children: React.ReactNode }) {
  const { i18n } = useI18n();
  const [open0, setOpen] = useSectionOpen(id);
  const open = (open0 || forceOpen) && hasBody;
  const bodyId = useId();
  return (
    <div className="space-y-2 border-t border-line pt-2" data-testid={`ws-sec-${id.split('.').pop()}`} data-collapsed={open ? undefined : true}>
      <div className="flex min-h-[var(--hit)] items-center gap-2">
        {hasBody ? (
          <button type="button" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open0)}
            title={i18n.t(open ? 'web.section.collapse' : 'web.section.expand', { name: title })}
            className="group -mx-1 flex min-h-[var(--hit)] min-w-0 flex-1 items-center gap-1.5 rounded px-1 text-left text-xs font-medium text-fg transition hover:bg-raised">
            <ChevronRight className={`h-3 w-3 shrink-0 text-faint transition-transform duration-75 group-hover:text-fg ${open ? 'rotate-90' : ''}`} />
            <span className="min-w-0 flex-1 break-words leading-tight">{title}</span>
          </button>
        ) : <span className="min-w-0 flex-1 break-words pl-[1.125rem] text-xs font-medium leading-tight text-fg">{title}</span>}
        {head}
      </div>
      {open && <div id={bodyId} className="space-y-2.5">{children}</div>}
    </div>
  );
}
