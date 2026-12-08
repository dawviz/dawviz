// Kiểm trợ năng tự động (M5, G8): axe-core (WCAG 2.0/2.1/2.2 mức A–AA, gồm vùng bấm 24 px `target-size`) trên ứng dụng thật (Vite dev + Chromium),
// ở thẻ Dựng (Timeline đóng như Cơ bản mở sẵn; rồi widget đang chọn, Timeline mở), Thư viện (danh mục cùng origin của dev server, một thẻ đang chọn), Cài đặt, hộp thoại Xuất video, menu Thêm, menu Lịch sử, hộp thoại Chữ và Photoshop, mẫu Chia sẻ preset; theme tối và sáng. Kèm một vòng phím Tab:
// mỗi điểm dừng phải có vòng focus nhìn thấy. Không phải mã ứng dụng, không vào bản build.
// node scripts/a11y/run.mjs [tệp dự án] [--json]   (thoát mã 1 nếu có vi phạm mức serious/critical, hoặc điểm dừng Tab không thấy focus)
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(import.meta.url);
const axeSource = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const root = path.resolve(import.meta.dirname, '../..');
const file = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? path.join(root, 'test/fixtures/Reaper/BigProject4.rpp');
const asJson = process.argv.includes('--json');
const PORT = 5299;
const vite = spawn(path.join(root, 'node_modules/.bin/vite'), ['--port', String(PORT), '--strictPort'], { cwd: path.join(root, 'apps/web'), stdio: ['ignore', 'pipe', 'pipe'] });
process.on('exit', () => vite.kill());
await new Promise((ok) => { vite.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); setTimeout(ok, 20000); });

const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const results = [];
const audit = async (pg, state) => {
  await pg.addScriptTag({ content: axeSource });
  const r = await pg.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] });
    return res.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 6).map((n) => ({ target: n.target.join(' '), summary: n.failureSummary?.split('\n').slice(0, 2).join(' ') })), count: v.nodes.length }));
  });
  results.push({ state, violations: r });
};
// Vòng Tab: tối đa 60 điểm dừng; mỗi điểm phải đổi outline hoặc box-shadow so với lúc không focus (vòng focus nhìn thấy).
const tabWalk = async (pg, state) => {
  const bad = [];
  await pg.mouse.click(2, 2);
  for (let i = 0; i < 60; i++) {
    await pg.keyboard.press('Tab');
    const info = await pg.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const visible = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none') || el.matches(':focus-visible') && (cs.borderColor !== '' );
      const r = el.getBoundingClientRect();
      return { tag: el.tagName.toLowerCase(), label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40), testid: el.getAttribute('data-testid'), visible: !!visible, w: Math.round(r.width), h: Math.round(r.height) };
    });
    if (!info) continue;
    if (!info.visible) bad.push(info);
  }
  results.push({ state: `${state} · Tab`, tabProblems: bad });
};

for (const theme of ['dark', 'light']) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
  await ctx.addInitScript((th) => { localStorage.setItem('dawviz.prefs.v1.theme', JSON.stringify({ mode: th, palette: 'studio' })); localStorage.setItem('dawviz.lang', 'vi'); if (!localStorage.getItem('dawviz.prefs.v1.ui')) localStorage.setItem('dawviz.prefs.v1.ui', JSON.stringify({ modeChosen: true })); }, theme); // ui: bỏ qua hộp chọn chế độ lần đầu (T-60)
  const pg = await ctx.newPage();
  await pg.goto(`http://localhost:${PORT}/`, { timeout: 120000 });
  await pg.locator('[data-testid="file-input"]').first().setInputFiles(file);
  await pg.waitForTimeout(2500);
  await audit(pg, `${theme} · Dựng (Timeline đóng)`);
  if (theme === 'dark') await tabWalk(pg, `${theme} · Dựng (Timeline đóng)`);
  await pg.locator('#tab-build').click(); await pg.waitForTimeout(500);
  if (!(await pg.locator('[data-testid="timeline-panel"][data-open]').count())) await pg.locator('[data-testid="timeline-toggle"]').click();
  await pg.waitForTimeout(300);
  await pg.locator('li[data-layer] button[aria-pressed]').first().click(); await pg.waitForTimeout(300);
  await audit(pg, `${theme} · Dựng (Timeline mở)`);
  // Menu và hộp thoại của Editor (T-87 mục 10): menu Thêm, menu Lịch sử, hộp thoại Chữ, hộp thoại ảnh Photoshop.
  await pg.locator('[data-testid="layers-add"]').click(); await pg.locator('[data-testid="add-menu"]').waitFor();
  await audit(pg, `${theme} · Menu Thêm`);
  await pg.locator('[data-testid="add-text"]').click(); await pg.locator('[role="dialog"]').waitFor(); await pg.waitForTimeout(300);
  await audit(pg, `${theme} · Hộp thoại Chữ`);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  await pg.locator('[data-testid="psd-file"]').setInputFiles({ name: 'x.psd', mimeType: 'image/vnd.adobe.photoshop', buffer: Buffer.from('8BPS') });
  await pg.locator('[role="dialog"]').waitFor(); await pg.waitForTimeout(300);
  await audit(pg, `${theme} · Hộp thoại Photoshop`);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  await pg.locator('[data-testid="history-toggle"]').click(); await pg.locator('[data-testid="history-menu"]').waitFor();
  await audit(pg, `${theme} · Menu Lịch sử`);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  await pg.locator('#tab-library').click(); await pg.waitForTimeout(1500);
  await pg.locator('[data-testid^=library-card-]').first().click().catch(() => {}); await pg.waitForTimeout(800);
  await audit(pg, `${theme} · Thư viện`);
  await pg.locator('#tab-settings').click(); await pg.waitForTimeout(500);
  await audit(pg, `${theme} · Cài đặt`);
  await pg.locator('#tab-build').click(); await pg.waitForTimeout(300);
  await pg.locator('[data-testid="preset-share"]').first().click(); await pg.locator('[data-testid="preset-share-form"]').waitFor();
  await pg.waitForTimeout(400); // chờ hiệu ứng mở (phóng dần) xong: đo giữa chừng cho vùng bấm 23,9 px giả
  await audit(pg, `${theme} · Chia sẻ preset`);
  await pg.locator('button', { hasText: /Xuất video/ }).first().click(); await pg.locator('[data-testid="export-dialog"]').waitFor();
  await pg.waitForTimeout(600);
  await audit(pg, `${theme} · Hộp thoại Xuất`);
  await ctx.close();
}
await b.close(); vite.kill();

let serious = 0, tabBad = 0;
if (asJson) console.log(JSON.stringify(results, null, 2));
else for (const r of results) {
  if (r.tabProblems) { tabBad += r.tabProblems.length; console.log(`\n# ${r.state}: ${r.tabProblems.length ? `${r.tabProblems.length} điểm dừng không thấy focus` : 'mọi điểm dừng có focus'}`); for (const t of r.tabProblems) console.log(`  - <${t.tag}> ${t.testid ?? ''} "${t.label}" ${t.w}×${t.h}`); continue; }
  console.log(`\n# ${r.state}: ${r.violations.length} quy tắc vi phạm`);
  for (const v of r.violations) {
    if (v.impact === 'serious' || v.impact === 'critical') serious++;
    console.log(`  [${v.impact}] ${v.id} (${v.count}): ${v.help}`);
    for (const n of v.nodes) console.log(`      ${n.target} — ${n.summary ?? ''}`);
  }
}
process.exit(serious || tabBad ? 1 : 0);
