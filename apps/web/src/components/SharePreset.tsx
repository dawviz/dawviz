// "Chia sẻ thành preset…" (T-24): biểu mẫu dùng chung cho cột Phong cách video (cả khung), mục Hình thức (kiểu nốt), thư viện easing (đường cong) và Thiết lập hạt.
import { useState } from 'react';
import { PRESET_LICENSES, type PresetInfo } from '../lib/presetPack.ts';
import { Select } from './Select.tsx';
import { useI18n } from '../i18n/I18nProvider.tsx';

/**
 * "Chia sẻ thành preset" (T-24, CUSTOMIZATION §6.2): biểu mẫu tại chỗ (tên, tác giả, giấy phép SPDX bắt buộc, mô tả) rồi tải gói `.dawviz-preset.zip`
 * (khung hiện tại + ảnh/phông nó dùng, hoặc một kiểu nốt / đường cong easing / hạt — `onShare` quyết định nội dung). Tác giả nhớ cho lần sau (localStorage), không gửi đi đâu.
 * Ô "Kèm ảnh xem trước" (mặc định bật, T-31): `onShare` nhận `{ preview }` để nhúng `preview.png` vào gói; tắt thì gói không có ảnh.
 */
export function SharePreset({ onShare, defaultName, kind }: { onShare(info: PresetInfo, opts: { preview: boolean }): Promise<void>; defaultName: string; /** Loại preset (kiểu nốt, đường cong, hạt): thêm hậu tố vào data-testid để nhiều nút cùng hiện không trùng. */ kind?: string }) {
  const tid = (s: string) => (kind ? `${s}-${kind}` : s);
  const { i18n } = useI18n();
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState<string | null>(null);
  const [name, setName] = useState(defaultName), [author, setAuthor] = useState(() => { try { return localStorage.getItem(AUTHOR_KEY) ?? ''; } catch { return ''; } });
  const [license, setLicense] = useState('CC-BY-4.0'), [description, setDescription] = useState(''), [preview, setPreview] = useState(true);
  const field = 'field w-full text-xs';
  if (!open) return <button type="button" className="btn w-full justify-center" onClick={() => { setName(defaultName); setErr(null); setOpen(true); }} data-testid={tid('preset-share')}>{i18n.t('web.share.open')}</button>;
  const submit = async () => {
    if (!name.trim() || !author.trim()) { setErr('missing'); return; }
    setBusy(true); setErr(null);
    try { try { localStorage.setItem(AUTHOR_KEY, author.trim()); } catch { /* không lưu được: bỏ qua */ } await onShare({ name, author, license, description }, { preview }); setOpen(false); }
    catch (e) { setErr((e as { code?: string }).code ?? 'ERR_PRESET_INVALID'); }
    finally { setBusy(false); }
  };
  return (
    <form className="space-y-2 border border-line-strong bg-page p-2" onSubmit={(e) => { e.preventDefault(); void submit(); }} aria-label={i18n.t('web.share.title')} data-testid={tid('preset-share-form')}>
      <p className="text-xs font-bold uppercase tracking-[0.08em] text-fg">{i18n.t('web.share.title')}</p>
      <label className="block space-y-0.5 text-xs text-muted">{i18n.t('web.share.name')}<input className={field} value={name} maxLength={60} required onChange={(e) => setName(e.target.value)} data-testid={tid('share-name')} /></label>
      <label className="block space-y-0.5 text-xs text-muted">{i18n.t('web.share.author')}<input className={field} value={author} maxLength={60} required onChange={(e) => setAuthor(e.target.value)} data-testid={tid('share-author')} /></label>
      <label className="block space-y-0.5 text-xs text-muted">{i18n.t('web.share.license')}
        <Select value={license} onChange={(e) => setLicense(e.target.value)} wrapClassName="w-full" data-testid={tid('share-license')}>{PRESET_LICENSES.map((l) => <option key={l} value={l}>{l}</option>)}</Select>
      </label>
      <label className="block space-y-0.5 text-xs text-muted">{i18n.t('web.share.description')}<textarea className={field} rows={2} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} data-testid={tid('share-description')} /></label>
      <label className="flex items-start gap-2 text-xs text-fg" title={i18n.t('web.share.previewHint')}><input type="checkbox" className="mt-0.5" checked={preview} onChange={(e) => setPreview(e.target.checked)} data-testid={tid('share-preview')} /><span>{i18n.t('web.share.preview')}</span></label>
      {err && <p role="alert" className="text-xs text-danger" data-testid={tid('share-error')}>{err === 'missing' ? i18n.t('web.share.missing') : i18n.t(`errors.${err}`)}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-primary flex-1 justify-center" disabled={busy} title=".dawviz-preset.zip" data-testid={tid('share-download')}>{i18n.t('web.share.download')}</button>
        <button type="button" className="btn" onClick={() => setOpen(false)}>{i18n.t('web.share.cancel')}</button>
      </div>
    </form>
  );
}
export const AUTHOR_KEY = 'dawviz.share.author';
