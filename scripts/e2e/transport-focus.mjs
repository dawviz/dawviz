// Kiểm tay trên Chromium: đang phát, nhấp qua lại ô thời gian và ô vị trí nhạc (không gõ gì), kể cả khi bộ gõ chèn lại đúng chuỗi cũ lúc đổi tiêu điểm
// (CDP Input.insertText thay vùng chọn): đồng hồ không được lùi. Không phải mã ứng dụng.
// Tải nặng (bản ghi lỗi Mirror Panels): THROTTLE=5 (CDP Emulation.setCPUThrottlingRate) và JANK=1 (luồng chính bận xen kẽ ~45 ms mỗi 120 ms, như cảnh nặng + tính lại style lúc đổi tiêu điểm).
// Ngưỡng lùi tính là 1 ms. Đồng hồ không được lùi lần nào.
// node scripts/e2e/transport-focus.mjs [đường-dẫn-âm-thanh.wav]   (cần vite chạy ở cổng 5391: npm run dev -w @dawviz/web -- --port 5391)
import { chromium } from 'playwright-core';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '../..');
const wav = process.argv[2];
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
await ctx.addInitScript(() => { localStorage.setItem('dawviz.lang', 'vi'); localStorage.setItem('dawviz.prefs.v1.ui', JSON.stringify({ modeChosen: true })); });
const pg = await ctx.newPage();
await pg.goto('http://localhost:5391/');
await pg.locator('[data-testid="file-input"]').first().setInputFiles(path.join(root, 'test/fixtures/Reaper/BigProject4.rpp'));
await pg.waitForTimeout(3000);
if (wav) { await pg.locator('[data-testid="audio-input"], [data-testid="file-input"]').last().setInputFiles(wav); await pg.waitForTimeout(3000); }
await pg.evaluate(() => { window.__log = []; const f = () => { const t = document.querySelector('[data-testid="transport-time"]'); if (t) window.__log.push(t.value); requestAnimationFrame(f); }; f(); });
await pg.locator('[data-testid="play"]').first().click();
await pg.waitForTimeout(800);
const cdp = await ctx.newCDPSession(pg);
if (process.env.THROTTLE) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +process.env.THROTTLE });
if (process.env.JANK) await pg.evaluate((ms) => { setInterval(() => { const e = performance.now() + ms; while (performance.now() < e); }, 120); }, +process.env.JANK > 1 ? +process.env.JANK : 45);
for (let i = 0; i < 5; i++) for (const id of ['transport-time', 'transport-pos']) {
  const box = pg.locator('[data-testid="' + id + '"]').first();
  await box.click();
  const stale = await box.inputValue();
  await box.evaluate((el) => el.select());
  await cdp.send('Input.insertText', { text: stale }); // echo của bộ gõ: thay vùng chọn bằng chuỗi cũ
  await pg.waitForTimeout(300);
}
await pg.locator('[data-testid="play"]').first().focus();
const log = await pg.evaluate(() => window.__log);
const sec = (s) => { const m = s.match(/^(\d+):(\d+\.\d+)$/); return m ? +m[1] * 60 + +m[2] : null; };
let back = 0, prev = null;
for (const s of log) { const v = sec(s); if (v !== null && prev !== null && v < prev - 0.001) { back++; console.log('LÙI', prev.toFixed(3), '->', v.toFixed(3)); } if (v !== null) prev = v; }
console.log(back === 0 ? 'ĐẠT: ' + log.length + ' khung, đồng hồ không lùi' : 'TRƯỢT: ' + back + ' lần lùi');
await b.close();
process.exit(back === 0 ? 0 : 1);
