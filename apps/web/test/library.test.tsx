// Màn Thư viện (T-25, T-160 e): danh mục cùng origin giả bằng fetch trong bộ nhớ, tệp preset thật của repo, kiểm băm thật (crypto.subtle).
import { afterEach, beforeAll, describe, it, expect, vi } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import sceneText from '../../../presets/scene/paper-16x9.json?raw';
import squareText from '../../../presets/scene/paper-1x1.json?raw';
import styleText from '../../../presets/note-style/flat.json?raw';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { LibraryPanel, catalogCodes } from '../src/components/LibraryPanel.tsx';
import type { LibraryDeps, LibraryEntry } from '../src/lib/library.ts';

// Tệp preset thật của repo (Vite `?raw`), băm bằng crypto.subtle như ứng dụng.
const enc = (s: string) => new TextEncoder().encode(s);
const scene = enc(sceneText), style = enc(styleText), square = enc(squareText);
const easing = enc(JSON.stringify({ kind: 'easing', name: 'Soft out', author: 'A', license: 'CC0-1.0', bezier: [0.2, 0, 0.2, 1] }));
const particle = enc(JSON.stringify({ kind: 'particle', name: 'Dust', author: 'A', license: 'CC0-1.0', properties: {} }));
const font = new Uint8Array([0x77, 0x4f, 0x46, 0x32, 1, 2, 3, 4]); // "wOF2…": chỉ cần đúng băm, không nạp thật trong jsdom
const wide2 = enc(sceneText + '\n'); // khác băm với `scene`: ảnh thu nhỏ được đệm theo băm giữa các test
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 9, 9]);
const hashes = new Map<Uint8Array, string>();
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');
beforeAll(async () => { for (const b of [scene, style, square, easing, particle, font, png, wide2]) hashes.set(b, hex(await crypto.subtle.digest('SHA-256', b as BufferSource))); });
const entry = (path: string, kind: string, name: string, b: Uint8Array, extra: object = {}) => ({ path, kind, name, author: 'DAW Visualizer team', license: 'Apache-2.0', bytes: b.length, sha256: hashes.get(b)!, ...extra });
afterEach(() => { vi.unstubAllGlobals(); });

function deps(files: Record<string, Uint8Array>, entries: object[]): LibraryDeps {
  const index = new TextEncoder().encode(JSON.stringify({ format: 'dawviz-community-index', formatVersion: 1, entries }));
  const all: Record<string, Uint8Array> = { 'index.json': index, ...files };
  return {
    baseUrl: '/community/', cache: null,
    fetch: async (url) => { const k = url.replace('/community/', ''); const b = all[k]; return { ok: !!b, status: b ? 200 : 404, arrayBuffer: async () => (b ?? new Uint8Array()).slice().buffer }; },
  };
}
const wrap = (ui: React.ReactElement) => render(<I18nProvider>{ui}</I18nProvider>);
const base = { userPresets: [], onUserPresets: () => {}, onApply: () => {}, onApplyNoteStyle: () => {}, active: true };

describe('Thư viện', () => {
  it('mã danh mục theo loại và thứ tự đường dẫn', () => {
    const c = catalogCodes([{ path: 'presets/scene/b.json', kind: 'scene' }, { path: 'presets/scene/a.json', kind: 'scene' }, { path: 'presets/note-style/x.json', kind: 'note-style' }] as LibraryEntry[]);
    expect(c.get('presets/scene/a.json')).toBe('VS-001'); expect(c.get('presets/scene/b.json')).toBe('VS-002'); expect(c.get('presets/note-style/x.json')).toBe('NS-001');
  });

  it('tải danh mục, đếm theo loại, cài preset scene sau khi kiểm băm (vào Phong cách video, không tải lại trang)', async () => {
    localStorage.clear();
    const onUserPresets = vi.fn();
    const d = deps({ 'presets/scene/paper-16x9.json': scene, 'presets/note-style/flat.json': style },
      [entry('presets/scene/paper-16x9.json', 'scene', 'Paper', scene), entry('presets/note-style/flat.json', 'note-style', 'Flat', style)]);
    wrap(<LibraryPanel {...base} deps={d} onUserPresets={onUserPresets} />);
    await waitFor(() => expect(screen.getByTestId('library-status').textContent).toMatch(/2/));
    expect(screen.getByTestId('library-kind-scene').textContent).toMatch(/1/);
    fireEvent.click(screen.getByTestId('library-install'));
    await waitFor(() => expect(onUserPresets).toHaveBeenCalled());
    const list = onUserPresets.mock.calls.at(-1)![0];
    expect(list).toHaveLength(1); expect(list[0].name).toBe('Paper');
    await waitFor(() => expect(screen.getByRole('radio', { name: /Installed \(1\)|Đã cài \(1\)/ })).toBeInTheDocument());
  });

  it('sai băm: không cài, báo lỗi kèm biểu tượng', async () => {
    localStorage.clear();
    const onUserPresets = vi.fn();
    const d = deps({ 'presets/scene/paper-16x9.json': scene }, [entry('presets/scene/paper-16x9.json', 'scene', 'Paper', scene, { sha256: '0'.repeat(64) })]);
    wrap(<LibraryPanel {...base} deps={d} onUserPresets={onUserPresets} />);
    await waitFor(() => screen.getByTestId('library-install'));
    fireEvent.click(screen.getByTestId('library-install'));
    await waitFor(() => expect(screen.getAllByText(/Not installed|Chưa cài được/).length).toBeGreaterThan(0));
    expect(onUserPresets).not.toHaveBeenCalled();
  });

  it('kiểu nốt: áp thẳng vào dự án (cần dự án mở); mục bị thu hồi không có nút cài', async () => {
    const onApplyNoteStyle = vi.fn();
    const d = deps({ 'presets/note-style/flat.json': style }, [entry('presets/note-style/flat.json', 'note-style', 'Flat', style), entry('presets/scene/x.json', 'scene', 'Old', scene, { revoked: { reason: 'licence', date: '2026-12-01' } })]);
    wrap(<LibraryPanel {...base} deps={d} ast={{ meta: {}, tracks: [] } as never} onApplyNoteStyle={onApplyNoteStyle} />);
    await waitFor(() => screen.getByTestId('library-apply-style'));
    fireEvent.click(screen.getByTestId('library-apply-style'));
    await waitFor(() => expect(onApplyNoteStyle).toHaveBeenCalled());
    expect(onApplyNoteStyle.mock.calls[0][0]).toBeTypeOf('object');
    expect(screen.queryAllByTestId('library-install')).toHaveLength(0);
    expect(screen.getByText(/Withdrawn|Đã thu hồi/)).toBeInTheDocument();
  });

  it('không tải được và không có bản đệm: báo, các phong cách dựng sẵn vẫn dùng được', async () => {
    const d: LibraryDeps = { baseUrl: '/community/', cache: null, fetch: async () => { throw new Error('offline'); } };
    wrap(<LibraryPanel {...base} deps={d} />);
    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/built-in|dựng sẵn/));
  });

  it('xoá phong cách đã cài ở cột Phong cách video thì Thư viện cho cài lại', async () => {
    localStorage.clear();
    let list: unknown[] = [];
    const d = deps({ 'presets/scene/paper-16x9.json': scene }, [entry('presets/scene/paper-16x9.json', 'scene', 'Paper', scene)]);
    const ui = (presets: unknown[]) => <I18nProvider><LibraryPanel {...base} deps={d} userPresets={presets as never} onUserPresets={(l) => { list = l; }} /></I18nProvider>;
    const r = render(ui([]));
    await waitFor(() => screen.getByTestId('library-install'));
    fireEvent.click(screen.getByTestId('library-install'));
    await waitFor(() => expect(list).toHaveLength(1));
    r.rerender(ui(list));
    await waitFor(() => expect(screen.queryByTestId('library-install')).toBeNull()); // đã cài
    r.rerender(ui([])); // người dùng xoá ở cột Phong cách video
    await waitFor(() => expect(screen.getByTestId('library-install')).toBeInTheDocument());
  });

  it('nhãn mức tin cậy trên thẻ; index thiếu hoặc sai trường thì là "Cộng đồng" (mức thấp nhất)', async () => {
    const d = deps({}, [entry('presets/note-style/a.json', 'note-style', 'A', style, { trust: 'official' }), entry('presets/note-style/b.json', 'note-style', 'B', style, { trust: 'reviewed', reviewedBy: ['alice'] }),
      entry('presets/note-style/c.json', 'note-style', 'C', style), entry('presets/note-style/d.json', 'note-style', 'D', style, { trust: 'sieu-cap' })]);
    wrap(<LibraryPanel {...base} deps={d} />);
    await waitFor(() => screen.getByTestId('library-trust-official'));
    expect(screen.getAllByTestId('library-trust-reviewed')).toHaveLength(1);
    expect(screen.getAllByTestId('library-trust-community')).toHaveLength(2);
    fireEvent.click(screen.getByTestId('library-card-NS-002'));
    expect(screen.getByTestId('library-detail').textContent).toMatch(/alice/);
  });

  it('lọc theo tỉ lệ khung lấy từ index (aspect)', async () => {
    const d = deps({}, [entry('presets/scene/a.json', 'scene', 'Wide', scene, { aspect: '16:9' }), entry('presets/scene/b.json', 'scene', 'Square', square, { aspect: '1:1' }), entry('presets/note-style/x.json', 'note-style', 'Flat', style)]);
    wrap(<LibraryPanel {...base} deps={d} />);
    await waitFor(() => screen.getByTestId('library-aspect-1:1'));
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    fireEvent.click(screen.getByTestId('library-aspect-1:1'));
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Square')).toBeInTheDocument();
  });

  it('công tắc Xem trên: chưa mở dự án thì chỉ Dự án mẫu; có dự án thì mặc định Dự án của tôi', async () => {
    const d = deps({}, [entry('presets/note-style/x.json', 'note-style', 'Flat', style)]);
    const r = wrap(<LibraryPanel {...base} deps={d} loadSampleAst={async () => null} />);
    await waitFor(() => screen.getByTestId('library-view-mine'));
    expect(screen.getByTestId('library-view-mine')).toBeDisabled();
    expect(screen.getByTestId('library-view-sample')).toHaveAttribute('aria-checked', 'true');
    r.unmount();
    wrap(<LibraryPanel {...base} deps={d} ast={{ meta: {}, tracks: [] } as never} />);
    await waitFor(() => expect(screen.getByTestId('library-view-mine')).toHaveAttribute('aria-checked', 'true'));
    fireEvent.click(screen.getByTestId('library-view-sample'));
    expect(screen.getByTestId('library-view-sample')).toHaveAttribute('aria-checked', 'true');
  });

  it('ảnh trên thẻ: lười (chỉ tải khi thẻ vào khung nhìn), dùng preview.png của index sau khi kiểm băm', async () => {
    const observed: { cb: IntersectionObserverCallback }[] = [];
    vi.stubGlobal('IntersectionObserver', class { cb: IntersectionObserverCallback; constructor(cb: IntersectionObserverCallback) { this.cb = cb; } observe() { observed.push({ cb: this.cb }); } disconnect() {} unobserve() {} });
    const d = deps({ 'presets/scene/a.preview.png': png, 'presets/scene/a.json': wide2 },
      [entry('presets/scene/a.json', 'scene', 'Wide', wide2, { aspect: '16:9', preview: { path: 'presets/scene/a.preview.png', bytes: png.length, sha256: hashes.get(png) } })]);
    const fetchSpy = vi.spyOn(d, 'fetch');
    wrap(<LibraryPanel {...base} deps={d} />);
    await waitFor(() => screen.getByTestId('library-thumb'));
    expect(fetchSpy.mock.calls.map((c) => c[0])).toEqual(['/community/index.json']);
    expect(screen.getByTestId('library-thumb')).toHaveAttribute('data-state', 'wait');
    act(() => { for (const o of observed) o.cb([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver); });
    await waitFor(() => expect(screen.getByTestId('library-thumb')).toHaveAttribute('data-state', 'ready'));
    expect(screen.getByTestId('library-thumb').querySelector('img')!.getAttribute('src')).toMatch(/^data:image\/png;base64,/);
    expect(fetchSpy.mock.calls.map((c) => c[0])).toContain('/community/presets/scene/a.preview.png');
  });

  it('easing: Cài thêm vào thư viện easing; Gỡ xoá đúng đường cong đó', async () => {
    localStorage.clear();
    const d = deps({ 'presets/easing/soft.json': easing }, [entry('presets/easing/soft.json', 'easing', 'Soft out', easing)]);
    wrap(<LibraryPanel {...base} deps={d} />);
    await waitFor(() => screen.getByTestId('library-install'));
    fireEvent.click(screen.getByTestId('library-install'));
    await waitFor(() => expect(JSON.parse(localStorage.getItem('dawviz.easeLibrary.v1') ?? '[]')).toEqual([{ name: 'Soft out', bezier: [0.2, 0, 0.2, 1] }]));
    fireEvent.click(screen.getByTestId('library-card-EA-001'));
    fireEvent.click(await screen.findByTestId('library-uninstall'));
    expect(JSON.parse(localStorage.getItem('dawviz.easeLibrary.v1') ?? '[]')).toEqual([]);
  });

  it('phông: Cài đưa tệp đã kiểm băm vào tài nguyên phiên (tên = tên mục); có trong phiên thì là Đã cài và Gỡ khỏi phiên', async () => {
    const add = vi.fn(async () => ({})), remove = vi.fn();
    const e = entry('assets/fonts/inter/inter.woff2', 'font', 'Inter', font, { license: 'OFL-1.1' });
    const d = deps({ 'assets/fonts/inter/inter.woff2': font }, [e]);
    const ui = (ids: Set<string>) => <I18nProvider><LibraryPanel {...base} deps={d} ast={{ meta: {}, tracks: [] } as never} assets={{ ids, add, remove }} /></I18nProvider>;
    const r = render(ui(new Set()));
    await waitFor(() => screen.getByTestId('library-install'));
    fireEvent.click(screen.getByTestId('library-install'));
    await waitFor(() => expect(add).toHaveBeenCalled());
    const f = (add.mock.calls[0] as unknown as [File])[0];
    expect(f.name).toBe('Inter.woff2'); expect(f.size).toBe(font.length);
    r.rerender(ui(new Set([`sha256:${e.sha256}`])));
    await waitFor(() => expect(screen.queryByTestId('library-install')).toBeNull());
    fireEvent.click(screen.getByTestId('library-card-FO-001'));
    fireEvent.click(await screen.findByTestId('library-uninstall'));
    expect(remove).toHaveBeenCalledWith(`sha256:${e.sha256}`);
  });

  it('hạt: Áp vào dự án gửi nội dung đã làm sạch; chưa mở dự án thì nút tắt; thiếu chỗ áp thì ghi Sẽ có sau', async () => {
    const onApplyPayload = vi.fn();
    const d = deps({ 'presets/particle/dust.json': particle }, [entry('presets/particle/dust.json', 'particle', 'Dust', particle)]);
    const r = wrap(<LibraryPanel {...base} deps={d} onApplyPayload={onApplyPayload} />);
    await waitFor(() => expect(screen.getByTestId('library-apply-effect')).toBeDisabled());
    r.unmount();
    const r2 = wrap(<LibraryPanel {...base} deps={d} ast={{ meta: {}, tracks: [] } as never} onApplyPayload={onApplyPayload} />);
    fireEvent.click(await screen.findByTestId('library-apply-effect'));
    await waitFor(() => expect(onApplyPayload).toHaveBeenCalled());
    expect(onApplyPayload.mock.calls[0][0].kind).toBe('particle'); expect(onApplyPayload.mock.calls[0][1]).toBe('Dust');
    r2.unmount();
    wrap(<LibraryPanel {...base} deps={d} ast={{ meta: {}, tracks: [] } as never} />);
    await waitFor(() => expect(screen.getByText(/Coming later|Sẽ có sau/)).toBeInTheDocument());
  });
});
