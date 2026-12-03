// Lệnh "Chuyển thành Ô chữ" (T-138 phần 2, D-76, WIDGET-REVAMP §5 điểm 4): đổi một widget chữ cũ có tương đương Ô chữ thành Ô chữ (`TEXT`)
// cùng chỗ. Giữ id (cha, mặt nạ, timeline vẫn trỏ đúng), tên, vị trí, cỡ, góc, khoảng hiển thị, chuyển động cấp widget, hiệu ứng lớp, hoà trộn, track;
// kiểu chữ của từng dòng thành kiểu theo dòng; mẫu chữ đổi chỗ giữ riêng sang chỗ giữ chung; keyframe nào Ô chữ animate được thì giữ.
// Loại có phần vẽ riêng (thanh, chấm, đuôi mờ, dòng nốt, chữ chưa hát, đường tempo) thì không chuyển: trả lý do. Hàm thuần, không DOM.
import { animatablePaths, widgetDefaults, type SceneDocument, type TextRef, type WidgetSpec, type WidgetType } from '@dawviz/render-core';
import { TEXT_WIDGET_TYPES } from './textTemplates.ts';

type Obj = Record<string, unknown>;
/** Lý do không chuyển được (khoá `web.toText.reason.<lý do>`). */
export type ToTextBlock = 'TIME_BAR' | 'LIVE_TRIGGER' | 'CHORD_DETECTION' | 'LYRICS' | 'BAR_BEAT' | 'tempoCurve';
/** Phần không giữ được khi chuyển (khoá `web.toText.lost.<phần>`): báo trong chú thích của nút, không chặn. */
export type ToTextLoss = 'flash' | 'fade' | 'noKey' | 'keyWindow' | 'keyLabels' | 'fixedKey' | 'keys';
export type ToTextResult = { ok: true; widget: WidgetSpec; lost: ToTextLoss[] } | { ok: false; reason: ToTextBlock };

/** Loại có nút "Chuyển thành Ô chữ" (widget chữ cũ, trừ chính Ô chữ). */
export const canOfferToTextBox = (type: WidgetType): boolean => type !== 'TEXT' && TEXT_WIDGET_TYPES.has(type);

const withId = (r: unknown, id: string): TextRef => { const o = (r && typeof r === 'object' ? r : {}) as TextRef; return o.styleId ? { ...o } : { styleId: id, ...o }; };
/** Đổi tên chỗ giữ trong mẫu (giữ định dạng: `{next_in:m:ss}` → `{next_section_in:m:ss}`). */
const rename = (s: string, map: Record<string, string>) => s.replace(/\{([A-Za-z][A-Za-z0-9_]*)(:[^{}]*)?\}/g, (m, n: string, f?: string) => (map[n] ? `{${map[n]}${f ?? ''}}` : m));
/** `{pct}` của Bộ đếm hiện "12.34%" theo số chữ số thập phân; chỗ giữ chung `{pct}` hiện số tròn không "%": thêm định dạng và dấu %. */
const pctOf = (s: string, decimals: number) => { const f = decimals > 0 ? `0.${'0'.repeat(Math.min(4, decimals))}` : '0'; return s.replace(/\{(pct|events_pct)\}/g, (_m, n: string) => `{${n}:${f}}%`); };

interface Plan { text: string; style: TextRef; valueStyle?: TextRef; lineStyles?: TextRef[]; lost: ToTextLoss[]; styleMap: Record<string, string> }
function plan(w: WidgetSpec, scene: SceneDocument): Plan | ToTextBlock {
  const P = (w.properties ?? {}) as Obj, str = (k: string) => String(P[k] ?? '');
  switch (w.type) {
    case 'TRACK_INFO':
      return { text: `${str('titleText') || '{title}'}\n${str('artistText') || '{artist}'}`, style: withId(P.titleStyle, 'title'), lineStyles: [{}, withId(P.artistStyle, 'subtitle')], lost: [], styleMap: { titleStyle: 'style' } };
    case 'EVENT_COUNTER': {
      const L = (P.lines ?? {}) as Record<string, { enabled?: boolean; template?: string }>, dec = Number(P.decimals ?? 2);
      const rows = ['played', 'total', 'progress', 'tempo'].filter((k) => L[k]?.enabled).map((k) => pctOf(String(L[k].template ?? ''), dec));
      const lh = Number(P.lineHeight ?? 1.45);
      return { text: rows.join('\n'), style: { ...withId(P.style, 'counter'), leading: lh }, valueStyle: (P.valueStyle ?? {}) as TextRef, lost: [], styleMap: { style: 'style', valueStyle: 'valueStyle' } };
    }
    case 'TEMPO_INFO':
      if (P.showCurve) return 'tempoCurve';
      return { text: str('template'), style: withId(P.style, 'clock'), lost: P.flash ? ['flash'] : [], styleMap: { style: 'style' } };
    case 'KEY_SCALE': {
      const lost: ToTextLoss[] = [];
      if (Number(P.minConfidence ?? 0) > 0) lost.push('noKey');
      if (Number(P.windowSec ?? 16) !== 16) lost.push('keyWindow');
      if ((P.majorLabel ?? 'major') !== 'major' || (P.minorLabel ?? 'minor') !== 'minor') lost.push('keyLabels');
      if (scene.tonic !== undefined && scene.tonic !== null) lost.push('fixedKey');
      const map = { confidence: 'key_confidence' }, lines = [rename(str('template'), map)];
      if (P.showConfidence) lines.push(rename(str('confTemplate'), map));
      return { text: lines.join('\n'), style: withId(P.nameStyle, 'heading'), lineStyles: lines.length > 1 ? [{}, withId(P.confStyle, 'caption')] : undefined, lost, styleMap: { nameStyle: 'style' } };
    }
    case 'SECTION': {
      const map = { next: 'next_section', next_in: 'next_section_in' }, lines = [rename(str('template'), map)];
      if (P.showNext) lines.push(rename(str('nextTemplate'), map));
      return { text: lines.join('\n'), style: withId(P.style, 'heading'), lineStyles: lines.length > 1 ? [{}, withId(P.nextStyle, 'caption')] : undefined, lost: Number(P.fadeMs ?? 0) > 0 ? ['fade'] : [], styleMap: { style: 'style' } };
    }
    case 'TIME_BAR': case 'LIVE_TRIGGER': case 'CHORD_DETECTION': case 'LYRICS': case 'BAR_BEAT': return w.type;
    default: return 'TIME_BAR';
  }
}

/** Ô chữ tương đương với widget `w` (hoặc lý do không chuyển được). */
export function toTextBox(w: WidgetSpec, scene: SceneDocument): ToTextResult {
  const p = plan(w, scene);
  if (typeof p === 'string') return { ok: false, reason: p };
  const P = (w.properties ?? {}) as Obj, lost = [...p.lost];
  const properties: Obj = { ...widgetDefaults('TEXT'), align: P.align ?? 'left', text: p.text, style: p.style, valueStyle: p.valueStyle ?? {} };
  if (p.lineStyles) properties.lineStyles = p.lineStyles;
  // Keyframe/binding: bố cục, độ đục, hiệu ứng lớp giữ nguyên; thuộc tính chữ đổi theo tên chỗ chữ mới; cái Ô chữ không animate được thì bỏ.
  let animate: Record<string, unknown> | undefined;
  if (w.animate) {
    const ok = animatablePaths('TEXT'), out: Record<string, unknown> = {};
    for (const [k, a] of Object.entries(w.animate)) {
      const head = k.split('.')[0], to = p.styleMap[head] ? `${p.styleMap[head]}${k.slice(head.length)}` : k;
      const keep = ok.has(to) && (head in p.styleMap || head === 'align' || !(head in P)); // thuộc tính riêng của loại cũ (trùng tên hay không) thì bỏ
      if (keep) out[to] = a; else lost.push('keys');
    }
    if (Object.keys(out).length) animate = out;
  }
  const { animate: _a, ...rest } = w;
  const widget = { ...rest, type: 'TEXT', properties, ...(animate ? { animate } : {}) } as WidgetSpec;
  return { ok: true, widget, lost: [...new Set(lost)] };
}
