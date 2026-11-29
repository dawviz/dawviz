// Hộp thoại Nạp ảnh Photoshop (D-79, VISUAL-LAYERS §1.3): chọn Tách lớp (mỗi lớp một lớp Ảnh trong một precomp) hoặc Một ảnh (ảnh ghép);
// đang nạp thì báo; xong thì báo số lớp và những gì không dựng lại được (cảnh báo theo mã, dịch được). Cùng khung với ConfirmDialog.
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/I18nProvider.tsx';
import type { PsdMode } from '../lib/psdDoc.ts';
import type { PsdWarning } from '../lib/psdModel.ts';

export interface PsdResult { layers: number; warnings: PsdWarning[] }
interface Props { fileName: string; onImport(mode: PsdMode): Promise<PsdResult>; onClose(): void }

const btn = 'flex min-h-[var(--hit)] items-center rounded border px-3 text-xs transition';
const secondary = `${btn} border-control bg-raised font-medium text-fg hover:border-line-strong`;
const primary = `${btn} border-accent bg-accent font-semibold text-on-accent hover:ring-2 hover:ring-line-strong`;

export function PsdDialog({ fileName, onImport, onClose }: Props) {
  const { i18n } = useI18n();
  const [state, setState] = useState<{ k: 'choose' } | { k: 'busy' } | { k: 'done'; r: PsdResult } | { k: 'error'; code: string }>({ k: 'choose' });
  const box = useRef<HTMLDivElement>(null), first = useRef<HTMLButtonElement>(null);
  useEffect(() => { const back = document.activeElement as HTMLElement | null; first.current?.focus(); return () => { back?.focus?.(); }; }, []);
  useEffect(() => { if (state.k !== 'busy') box.current?.querySelector<HTMLButtonElement>('button')?.focus(); }, [state.k]);
  const run = async (mode: PsdMode) => {
    setState({ k: 'busy' });
    try { setState({ k: 'done', r: await onImport(mode) }); }
    catch (e) { setState({ k: 'error', code: (e as { code?: string }).code ?? 'ERR_PSD_INVALID' }); }
  };
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && state.k !== 'busy') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
    if (e.key !== 'Tab') return;
    const f = [...(box.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? [])]; if (!f.length) return;
    const a = f[0], z = f[f.length - 1], at = document.activeElement;
    if (e.shiftKey && at === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && at === z) { e.preventDefault(); a.focus(); }
  };
  const warnText = (w: PsdWarning) => i18n.t(`warn.${w.code}`, Object.fromEntries(Object.entries(w.details ?? {}).map(([k, v]) => [k, String(v)])));
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" data-testid="psd-dialog" onKeyDown={keys}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby="psd-title" aria-busy={state.k === 'busy'} className="w-full max-w-md space-y-3 rounded border border-line bg-surface p-5 text-fg">
        <h2 id="psd-title" className="text-[16px] font-semibold">{i18n.t('web.psd.title')}</h2>
        <p className="break-words text-[13px] text-muted">{fileName}</p>
        {state.k === 'choose' && (
          <div className="flex justify-end gap-2 pt-1">
            <button ref={first} type="button" className={secondary} onClick={onClose} data-testid="psd-cancel">{i18n.t('web.confirm.cancel')}</button>
            <button type="button" className={secondary} title={i18n.t('web.psd.flatHint')} onClick={() => void run('flat')} data-testid="psd-flat">{i18n.t('web.psd.flat')}</button>
            <button type="button" className={primary} title={i18n.t('web.psd.layersHint')} onClick={() => void run('layers')} data-testid="psd-layers">{i18n.t('web.psd.layers')}</button>
          </div>
        )}
        {state.k === 'busy' && <p role="status" className="text-[13px] text-muted" data-testid="psd-busy">{i18n.t('web.psd.busy')}</p>}
        {state.k === 'error' && <p role="alert" className="text-[13px] leading-snug text-danger" data-testid="psd-error">{i18n.t(`errors.${state.code}`)}</p>}
        {state.k === 'done' && <>
          <p role="status" className="text-[13px]" data-testid="psd-done">{i18n.t('web.psd.done', { n: state.r.layers })}</p>
          {state.r.warnings.length > 0 && (
            <ul className="max-h-40 list-disc space-y-1 overflow-y-auto pl-5 text-xs leading-snug text-warning" data-testid="psd-warnings">
              {state.r.warnings.map((w, i) => <li key={i}>{warnText(w)}</li>)}
            </ul>
          )}
        </>}
        {(state.k === 'done' || state.k === 'error') && (
          <div className="flex justify-end pt-1"><button type="button" className={primary} onClick={onClose} data-testid="psd-close">{i18n.t('web.psd.close')}</button></div>
        )}
      </div>
    </div>
  );
}
