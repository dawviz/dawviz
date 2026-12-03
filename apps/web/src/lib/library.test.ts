// T-25: tầng dữ liệu Thư viện cộng đồng: index hỏng, đường dẫn nguy hiểm, sai băm, ngoại tuyến, trạng thái, cài/gỡ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { buildIndex } from '../../../../scripts/community/build-index.mjs';
import { pruneInstalled, libraryAssetId, libraryAssetName, libraryPayload, previewEntry,
  applyLibraryInstall, fetchLibraryEntry, installLibraryEntry, installedRevocations, isSafeLibraryPath, libraryEntryState, loadLibraryIndex, parseLibraryIndex,
  uninstallLibraryEntry, LibraryError, type InstalledItem, type LibraryCache, type LibraryDeps, type LibraryEntry, type LibraryStore,
} from './library.ts';
import type { UserPreset } from './userPresets.ts';

const root = path.join(import.meta.dirname, '..', '..', '..', '..');
const { index } = buildIndex(root) as { index: { entries: LibraryEntry[] } };
const sceneEntry = index.entries.find((e) => e.kind === 'scene')!, styleEntry = index.entries.find((e) => e.path.endsWith('note-style/neon.json'))!;
const file = (e: LibraryEntry) => new Uint8Array(fs.readFileSync(path.join(root, e.path)));
const goodIndex = { format: 'dawviz-community-index', formatVersion: 1, entries: index.entries };
const enc = (o: unknown) => new TextEncoder().encode(JSON.stringify(o));
const ok = (b: Uint8Array) => ({ ok: true, status: 200, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer });
const memCache = (): LibraryCache & { map: Map<string, Uint8Array> } => { const map = new Map<string, Uint8Array>(); return { map, get: async (k) => map.get(k), put: async (k, b) => void map.set(k, b) }; };
/** fetch giả theo bảng url → bytes; thiếu thì ném lỗi mạng và đếm số lần gọi. */
const mkFetch = (routes: Record<string, Uint8Array>) => { const calls: string[] = []; return { calls, fetch: async (u: string) => { calls.push(u); if (u in routes) return ok(routes[u]); throw new TypeError('network down'); } }; };
const BASE = '/app/community/';
const deps = (routes: Record<string, Uint8Array>, cache: LibraryCache | null = null): LibraryDeps & { calls: string[] } => { const f = mkFetch(routes); return { fetch: f.fetch, calls: f.calls, cache, baseUrl: BASE, crypto: crypto.webcrypto as unknown as LibraryDeps['crypto'] }; };

test('parse: index tốt giữ mọi mục; index hỏng ném mã ERR_LIBRARY_*', () => {
  const r = parseLibraryIndex(goodIndex);
  assert.equal(r.entries.length, index.entries.length); assert.deepEqual(r.warnings, []);
  for (const bad of [null, [], 'x', { format: 'khac', formatVersion: 1, entries: [] }, { format: 'dawviz-community-index', formatVersion: 'a', entries: [] }, { format: 'dawviz-community-index', formatVersion: 1 }])
    assert.throws(() => parseLibraryIndex(bad), (e: LibraryError) => e.code === 'ERR_LIBRARY_INDEX_INVALID');
  assert.throws(() => parseLibraryIndex({ ...goodIndex, formatVersion: 2 }), (e: LibraryError) => e.code === 'ERR_LIBRARY_INDEX_VERSION');
});

test('parse: đường dẫn nguy hiểm, băm/cỡ/loại sai và trùng bị bỏ kèm cảnh báo có mã; mục tốt còn lại', () => {
  const good = index.entries[0];
  const evil = ['../etc/passwd', '/presets/a.json', 'presets/../../x.json', 'presets//a.json', 'other/a.json', 'presets\\a.json', 'https://x.test/presets/a.json', 'presets/a.json?x=1', 'presets/%2e%2e/a.json', 'presets/./a.json', 'presets/a\x01.json'];
  for (const p of evil) assert.equal(isSafeLibraryPath(p), false, p);
  assert.equal(isSafeLibraryPath('assets/fonts/x/a.woff2'), true);
  const r = parseLibraryIndex({ ...goodIndex, entries: [
    ...evil.map((p) => ({ ...good, path: p })),
    { ...good, path: 'presets/x/a.json', sha256: 'ABC' }, { ...good, path: 'presets/x/b.json', bytes: 0 }, { ...good, path: 'presets/x/c.json', bytes: 1.5 },
    { ...good, path: 'presets/x/d.json', kind: 'virus' }, { ...good, path: 'presets/x/e.json', name: 5 }, 7, good, good,
  ] });
  assert.equal(r.entries.length, 1);
  const codes = r.warnings.map((w) => w.code);
  assert.equal(codes.filter((c) => c === 'WARN_LIBRARY_PATH_UNSAFE').length, evil.length);
  assert.ok(codes.includes('WARN_LIBRARY_KIND_UNKNOWN') && codes.includes('WARN_LIBRARY_DUPLICATE'));
  assert.equal(codes.filter((c) => c === 'WARN_LIBRARY_ENTRY_INVALID').length, 5);
});

test('parse: revoked hợp lệ được giữ; revoked hỏng vẫn tính là thu hồi (an toàn) kèm cảnh báo', () => {
  const r = parseLibraryIndex({ ...goodIndex, entries: [{ ...index.entries[0], revoked: { reason: 'Sai giấy phép', date: '2026-12-01' } }, { ...index.entries[1], revoked: 'x' }] });
  assert.deepEqual(r.entries[0].revoked, { reason: 'Sai giấy phép', date: '2026-12-01' });
  assert.ok(r.entries[1].revoked); assert.equal(r.warnings[0].code, 'WARN_LIBRARY_REVOKED_MALFORMED');
});

test('loadLibraryIndex: trực tuyến → đệm lại; mất mạng → dùng đệm (offline); không đệm → rỗng (unavailable)', async () => {
  const cache = memCache(), url = BASE + 'index.json';
  const on = await loadLibraryIndex(deps({ [url]: enc(goodIndex) }, cache));
  assert.equal(on.status, 'online'); assert.equal(on.entries.length, index.entries.length); assert.ok(cache.map.has(url));
  const off = await loadLibraryIndex(deps({}, cache));
  assert.equal(off.status, 'offline'); assert.equal(off.entries.length, index.entries.length); assert.equal(off.error?.code, 'ERR_LIBRARY_FETCH');
  assert.ok(off.warnings.some((w) => w.code === 'WARN_LIBRARY_OFFLINE'));
  const none = await loadLibraryIndex(deps({}, memCache()));
  assert.deepEqual([none.status, none.entries.length, none.error?.code], ['unavailable', 0, 'ERR_LIBRARY_FETCH']);
  const nocache = await loadLibraryIndex(deps({}, null));
  assert.equal(nocache.status, 'unavailable');
});

test('loadLibraryIndex: HTTP lỗi hoặc index hỏng không ghi đè đệm tốt và rơi về đệm', async () => {
  const cache = memCache(), url = BASE + 'index.json';
  await loadLibraryIndex(deps({ [url]: enc(goodIndex) }, cache));
  const before = cache.map.get(url);
  const broken = await loadLibraryIndex(deps({ [url]: new TextEncoder().encode('{không phải json') }, cache));
  assert.equal(broken.status, 'offline'); assert.equal(broken.error?.code, 'ERR_LIBRARY_INDEX_INVALID'); assert.equal(cache.map.get(url), before);
  const d = deps({}, cache); d.fetch = async () => ({ ok: false, status: 404, arrayBuffer: async () => new ArrayBuffer(0) });
  const nf = await loadLibraryIndex(d);
  assert.equal(nf.status, 'offline'); assert.equal(nf.error?.details?.status, 404);
  const cold = await loadLibraryIndex({ ...deps({ [url]: enc({ format: 'x' }) }), cache: memCache() });
  assert.equal(cold.status, 'unavailable'); assert.equal(cold.error?.code, 'ERR_LIBRARY_INDEX_INVALID');
});

test('fetchLibraryEntry: đúng băm trả dữ liệu và đệm; lần sau dùng đệm, không gọi mạng', async () => {
  const cache = memCache(), d = deps({ [BASE + styleEntry.path]: file(styleEntry) }, cache);
  assert.deepEqual(await fetchLibraryEntry(styleEntry, d), file(styleEntry));
  assert.equal(d.calls.length, 1);
  assert.deepEqual(await fetchLibraryEntry(styleEntry, d), file(styleEntry));
  assert.equal(d.calls.length, 1);
  const offline = deps({}, cache);
  assert.deepEqual(await fetchLibraryEntry(styleEntry, offline), file(styleEntry));
});

test('fetchLibraryEntry: sai băm hoặc sai cỡ → ERR_LIBRARY_HASH_MISMATCH, không trả dữ liệu, không đệm', async () => {
  const tampered = file(styleEntry).slice(); tampered[tampered.length - 3] ^= 1; // cùng cỡ, khác nội dung
  const cache = memCache();
  await assert.rejects(fetchLibraryEntry(styleEntry, deps({ [BASE + styleEntry.path]: tampered }, cache)), (e: LibraryError) => e.code === 'ERR_LIBRARY_HASH_MISMATCH');
  await assert.rejects(fetchLibraryEntry(styleEntry, deps({ [BASE + styleEntry.path]: new Uint8Array([...file(styleEntry), 32]) }, cache)), (e: LibraryError) => e.code === 'ERR_LIBRARY_HASH_MISMATCH');
  assert.equal(cache.map.size, 0);
  // đệm bị sửa: bỏ qua đệm, tải lại bản đúng
  cache.map.set(BASE + styleEntry.path + '#' + styleEntry.sha256, tampered);
  assert.deepEqual(await fetchLibraryEntry(styleEntry, deps({ [BASE + styleEntry.path]: file(styleEntry) }, cache)), file(styleEntry));
  await assert.rejects(fetchLibraryEntry(styleEntry, deps({}, null)), (e: LibraryError) => e.code === 'ERR_LIBRARY_FETCH');
});

test('fetchLibraryEntry: đường dẫn nguy hiểm và mục thu hồi bị từ chối trước khi gọi mạng', async () => {
  const d = deps({});
  await assert.rejects(fetchLibraryEntry({ ...styleEntry, path: '../x.json' }, d), (e: LibraryError) => e.code === 'ERR_LIBRARY_INDEX_INVALID');
  await assert.rejects(fetchLibraryEntry({ ...styleEntry, revoked: { reason: 'x', date: '2026-12-01' } }, d), (e: LibraryError) => e.code === 'ERR_LIBRARY_REVOKED');
  assert.equal(d.calls.length, 0);
});

const item = (e: LibraryEntry, extra: Partial<InstalledItem> = {}): InstalledItem => ({ path: e.path, sha256: e.sha256, kind: e.kind, name: e.name, installedAt: '2026-12-02T00:00:00.000Z', ...extra });
test('trạng thái: available / installed / update / revoked (thu hồi thắng) và cảnh báo mục đã cài bị thu hồi', () => {
  const rev = { ...styleEntry, revoked: { reason: 'Vi phạm', date: '2026-12-02' } };
  assert.equal(libraryEntryState(styleEntry, []), 'available');
  assert.equal(libraryEntryState(styleEntry, [item(styleEntry)]), 'installed');
  assert.equal(libraryEntryState({ ...styleEntry, sha256: 'a'.repeat(64) }, [item(styleEntry)]), 'update');
  assert.equal(libraryEntryState(rev, []), 'revoked'); assert.equal(libraryEntryState(rev, [item(styleEntry)]), 'revoked');
  assert.deepEqual(installedRevocations([rev], []), []);
  const w = installedRevocations([rev], [item(styleEntry)]);
  assert.equal(w.length, 1); assert.equal(w[0].code, 'WARN_LIBRARY_INSTALLED_REVOKED'); assert.equal(w[0].details?.reason, 'Vi phạm');
});

const memStore = (): LibraryStore & { st: { installed: InstalledItem[]; presets: UserPreset[] } } => { const st = { installed: [] as InstalledItem[], presets: [] as UserPreset[] }; return { st, loadInstalled: () => st.installed, saveInstalled: (x) => void (st.installed = x), loadUserPresets: () => st.presets, saveUserPresets: (x) => void (st.presets = x) }; };

test('cài scene: vào userPresets (Video styles) ngay, nhớ path+băm+ngày; gỡ thì xoá khỏi đó, không đụng preset khác', async () => {
  const store = memStore(), d = deps({ [BASE + sceneEntry.path]: file(sceneEntry) });
  store.st.presets = [{ id: 'mine', name: 'Của tôi', scene: (await installLibraryEntry(sceneEntry, d, memStore())).userPresets[0].scene }];
  const r = await installLibraryEntry(sceneEntry, d, store, () => new Date('2026-12-02T10:00:00Z'));
  assert.equal(store.st.presets.length, 2); assert.equal(r.item.userPresetId, store.st.presets[1].id);
  assert.deepEqual([store.st.installed[0].path, store.st.installed[0].sha256, store.st.installed[0].installedAt], [sceneEntry.path, sceneEntry.sha256, '2026-12-02T10:00:00.000Z']);
  assert.equal(libraryEntryState(sceneEntry, store.st.installed), 'installed');
  const u = uninstallLibraryEntry(sceneEntry.path, store);
  assert.equal(u.removed?.path, sceneEntry.path); assert.deepEqual(store.st.presets.map((p) => p.id), ['mine']); assert.deepEqual(store.st.installed, []);
  assert.equal(uninstallLibraryEntry(sceneEntry.path, store).removed, undefined);
});

test('cài lại bản mới (update) thay tại chỗ, giữ id preset; kiểu nốt lưu style đã làm sạch', async () => {
  const store = memStore(), d = deps({ [BASE + sceneEntry.path]: file(sceneEntry), [BASE + styleEntry.path]: file(styleEntry) });
  const a = await installLibraryEntry(sceneEntry, d, store);
  const id = a.item.userPresetId;
  const again = applyLibraryInstall({ ...sceneEntry, sha256: 'b'.repeat(64) }, file(sceneEntry), { installed: store.st.installed, userPresets: store.st.presets }, new Date());
  assert.equal(again.userPresets.length, 1); assert.equal(again.item.userPresetId, id); assert.equal(again.installed.length, 1); assert.equal(again.installed[0].sha256, 'b'.repeat(64));
  const s = await installLibraryEntry(styleEntry, d, store);
  assert.equal(s.item.kind, 'note-style'); assert.equal(typeof s.item.style?.glow, 'number'); assert.equal(store.st.presets.length, 1);
  assert.equal(uninstallLibraryEntry(styleEntry.path, store).removed?.kind, 'note-style'); assert.equal(store.st.installed.length, 1);
});

test('cài: nội dung hỏng, loại chưa hỗ trợ và mục thu hồi bị từ chối bằng mã; kho không đổi', async () => {
  const store = memStore(), junk = new TextEncoder().encode('không phải JSON'), jh = crypto.createHash('sha256').update(junk).digest('hex');
  const bad: LibraryEntry = { ...sceneEntry, path: 'presets/scene/junk.json', bytes: junk.length, sha256: jh };
  await assert.rejects(installLibraryEntry(bad, deps({ [BASE + bad.path]: junk }), store), (e: LibraryError) => e.code === 'ERR_LIBRARY_ENTRY_INVALID');
  await assert.rejects(installLibraryEntry({ ...bad, kind: 'note-style' }, deps({ [BASE + bad.path]: junk }), store), (e: LibraryError) => e.code === 'ERR_LIBRARY_ENTRY_INVALID');
  const font: LibraryEntry = { ...styleEntry, kind: 'font' };
  await assert.rejects(installLibraryEntry(font, deps({ [BASE + font.path]: file(styleEntry) }), store), (e: LibraryError) => e.code === 'ERR_LIBRARY_UNSUPPORTED_KIND');
  await assert.rejects(installLibraryEntry({ ...sceneEntry, revoked: { reason: 'x', date: '2026-12-02' } }, deps({}), store), (e: LibraryError) => e.code === 'ERR_LIBRARY_REVOKED');
  assert.deepEqual([store.st.installed, store.st.presets], [[], []]);
});

test('pruneInstalled: scene đã cài mà preset bị xoá ở Phong cách video thì bỏ khỏi danh sách đã cài; kiểu nốt và preset còn thì giữ', () => {
  const sha = 'a'.repeat(64);
  const items = [
    { path: 'presets/scene/a.json', sha256: sha, kind: 'scene', name: 'A', installedAt: '2026-12-02', userPresetId: 'u1' },
    { path: 'presets/scene/b.json', sha256: sha, kind: 'scene', name: 'B', installedAt: '2026-12-02', userPresetId: 'u2' },
    { path: 'presets/note-style/c.json', sha256: sha, kind: 'note-style', name: 'C', installedAt: '2026-12-02' },
  ] as const;
  const out = pruneInstalled(items as never, new Set(['u1']));
  assert.deepEqual(out.map((x) => x.path), ['presets/scene/a.json', 'presets/note-style/c.json']);
  assert.equal(pruneInstalled(items as never, new Set(['u1', 'u2'])), items, 'không đổi thì trả cùng mảng');
});

// ───── T-25 phần thêm (2026-12-03) ─────
const mk = (o: object, path: string, kind: LibraryEntry['kind']): { e: LibraryEntry; b: Uint8Array } => {
  const b = enc(o); return { b, e: { path, kind, name: (o as { name: string }).name, author: 'A', license: 'CC0-1.0', credit: null, bytes: b.length, sha256: crypto.createHash('sha256').update(b).digest('hex'), trust: 'community', reviewedBy: null, aspect: null } };
};

test('parse: trust/aspect/preview; thiếu hoặc lạ thì mức "community" (thấp nhất), aspect null, preview hỏng bị bỏ', () => {
  const g = index.entries[0], sha = 'c'.repeat(64);
  const r = parseLibraryIndex({ ...goodIndex, entries: [
    { ...g, path: 'presets/a.json', trust: 'official' },
    { ...g, path: 'presets/b.json', trust: 'reviewed', reviewedBy: ['alice', 'có dấu', 5] },
    { ...g, path: 'presets/c.json', trust: 'sieu-cap', aspect: '16:9', preview: { path: 'presets/c.preview.png', bytes: 10, sha256: sha } },
    { ...g, path: 'presets/d.json', trust: undefined, aspect: '16/9', preview: { path: '../x.png', bytes: 10, sha256: sha } },
    { ...g, path: 'presets/e.json', preview: { path: 'presets/e.png', bytes: 10_000_000, sha256: sha } },
  ] });
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.entries.map((e) => e.trust), ['official', 'reviewed', 'community', 'community', 'community']);
  assert.deepEqual(r.entries[1].reviewedBy, ['alice']); assert.equal(r.entries[2].reviewedBy, null);
  assert.deepEqual(r.entries.map((e) => e.aspect), [g.aspect ?? null, g.aspect ?? null, '16:9', null, g.aspect ?? null]);
  assert.deepEqual(r.entries[2].preview, { path: 'presets/c.preview.png', bytes: 10, sha256: sha });
  assert.equal(r.entries[3].preview, undefined); assert.equal(r.entries[4].preview, undefined);
  const pe = previewEntry(r.entries[2])!;
  assert.deepEqual([pe.path, pe.bytes, pe.sha256], ['presets/c.preview.png', 10, sha]);
  assert.equal(previewEntry({ ...r.entries[2], revoked: { reason: 'x', date: '2026-12-03' } }), null);
});

test('libraryPayload: easing/hạt/chuyển động nốt qua đúng bộ đọc của gói; sai loại hoặc hỏng → ERR_LIBRARY_ENTRY_INVALID', () => {
  const ea = mk({ kind: 'easing', name: 'Soft', bezier: [1.5, 0, 0.2, 1] }, 'presets/easing/soft.json', 'easing');
  assert.deepEqual(libraryPayload(ea.e, ea.b), { kind: 'easing', bezier: [1, 0, 0.2, 1] });
  const pa = mk({ kind: 'particle', name: 'Dust', properties: { count: 40 } }, 'presets/particle/dust.json', 'particle');
  assert.equal(libraryPayload(pa.e, pa.b).kind, 'particle');
  const nt = mk({ kind: 'note-transition', name: 'Pop', transition: { enter: { ms: 200, ease: 'linear' } } }, 'presets/note-transition/pop.json', 'note-transition');
  const p = libraryPayload(nt.e, nt.b); assert.equal(p.kind, 'note-transition'); assert.equal((p as { transition: { name: string } }).transition.name, 'Pop');
  for (const [o, kind] of [[{ kind: 'particle', name: 'X', properties: {} }, 'easing'], [{ kind: 'easing', name: 'X' }, 'easing'], [{ kind: 'note-transition', name: 'X' }, 'note-transition']] as const) {
    const x = mk(o, 'presets/x/x.json', kind);
    assert.throws(() => libraryPayload(x.e, x.b), (e: LibraryError) => e.code === 'ERR_LIBRARY_ENTRY_INVALID');
  }
  assert.throws(() => libraryPayload({ ...ea.e, kind: 'font' }, ea.b), (e: LibraryError) => e.code === 'ERR_LIBRARY_UNSUPPORTED_KIND');
});

test('easing: cài vào thư viện easing (thay đúng bản cũ khi cập nhật), gỡ chỉ xoá đường cong cùng tên cùng hình; xoá ở Graph Editor thì prune', async () => {
  const ea = mk({ kind: 'easing', name: 'Soft', bezier: [0.2, 0, 0.2, 1] }, 'presets/easing/soft.json', 'easing');
  const eases = { list: [{ name: 'Của tôi', bezier: [0, 0, 1, 1] as [number, number, number, number] }] };
  const store = { ...memStore(), loadEases: () => eases.list, saveEases: (x: typeof eases.list) => void (eases.list = x) };
  const r = await installLibraryEntry(ea.e, deps({ [BASE + ea.e.path]: ea.b }), store);
  assert.deepEqual(eases.list.map((x) => x.name), ['Của tôi', 'Soft']); assert.deepEqual(r.item.bezier, [0.2, 0, 0.2, 1]);
  assert.equal(libraryEntryState(ea.e, store.st.installed), 'installed');
  assert.equal(pruneInstalled(store.st.installed, new Set(), new Set(['Soft'])), store.st.installed);
  assert.equal(pruneInstalled(store.st.installed, new Set(), new Set(['Của tôi'])).length, 0);
  // không có thư viện easing trong kho → không cài được
  await assert.rejects(installLibraryEntry(ea.e, deps({ [BASE + ea.e.path]: ea.b }), memStore()), (e: LibraryError) => e.code === 'ERR_LIBRARY_UNSUPPORTED_KIND');
  // người dùng sửa đường cong cùng tên: gỡ không xoá bản của họ
  eases.list = eases.list.map((x) => (x.name === 'Soft' ? { ...x, bezier: [0.5, 0, 0.5, 1] } : x));
  uninstallLibraryEntry(ea.e.path, store);
  assert.deepEqual(eases.list.map((x) => x.name), ['Của tôi', 'Soft']); assert.deepEqual(store.st.installed, []);
  await installLibraryEntry(ea.e, deps({ [BASE + ea.e.path]: ea.b }), store);
  uninstallLibraryEntry(ea.e.path, store);
  assert.deepEqual(eases.list.map((x) => x.name), ['Của tôi']);
});

test('phông/ảnh nền: trạng thái theo tài nguyên phiên (id sha256:…), tên tệp = tên mục + đuôi gốc', () => {
  const f: LibraryEntry = { ...styleEntry, path: 'assets/fonts/inter/Inter-Var.woff2', kind: 'font', name: 'Inter: Var/1' };
  assert.equal(libraryEntryState(f, []), 'available');
  assert.equal(libraryEntryState(f, [], new Set([libraryAssetId(f)])), 'installed');
  assert.equal(libraryEntryState({ ...f, revoked: { reason: 'x', date: '2026-12-03' } }, [], new Set([libraryAssetId(f)])), 'revoked');
  assert.equal(libraryAssetId(f), 'sha256:' + f.sha256);
  assert.equal(libraryAssetName(f), 'Inter Var 1.woff2');
  assert.equal(libraryAssetName({ ...f, kind: 'background', path: 'assets/backgrounds/sky/sky.JPG', name: 'Sky' }), 'Sky.jpg');
});
