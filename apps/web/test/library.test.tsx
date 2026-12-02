// Màn Thư viện (T-25, T-160 e): danh mục cùng origin giả bằng fetch trong bộ nhớ, tệp preset thật của repo, kiểm băm thật (crypto.subtle).
import { beforeAll, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import sceneText from '../../../presets/scene/paper-16x9.json?raw';
import styleText from '../../../presets/note-style/flat.json?raw';
import { I18nProvider } from '../src/i18n/I18nProvider.tsx';
import { LibraryPanel, catalogCodes } from '../src/components/LibraryPanel.tsx';
import type { LibraryDeps, LibraryEntry } from '../src/lib/library.ts';

// Tệp preset thật của repo (Vite `?raw`), băm bằng crypto.subtle như ứng dụng.
const enc = (s: string) => new TextEncoder().encode(s);
const scene = enc(sceneText), style = enc(styleText);
const hashes = new Map<Uint8Array, string>();
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');
beforeAll(async () => { for (const b of [scene, style]) hashes.set(b, hex(await crypto.subtle.digest('SHA-256', b as BufferSource))); });
const entry = (path: string, kind: string, name: string, b: Uint8Array, extra: object = {}) => ({ path, kind, name, author: 'DAW Visualizer team', license: 'Apache-2.0', bytes: b.length, sha256: hashes.get(b)!, ...extra });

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
});
