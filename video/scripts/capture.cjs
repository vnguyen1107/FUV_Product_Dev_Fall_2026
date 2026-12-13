/* Captures the real screens of version A (the MVP) for the ad video.
 *
 * It opens ../prototype-mvp.html (the locked version A build), walks through the same story the video tells,
 * and saves a high-resolution picture of the phone at each step, plus the position of the UI pieces the
 * camera zooms to. Nothing is drawn by hand: every app pixel in the video comes from the prototype.
 *
 *   node scripts/capture.cjs        (from video/; needs Playwright: `npm i -D playwright && npx playwright install chromium`)
 *
 * Output: public/app/*.jpg, public/brand/* (official logo + mascot copied from ../src/assets), src/data/app.json
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const REPO = path.resolve(ROOT, '..');
const PROTOTYPE = path.join(REPO, 'prototype-mvp.html');
const OUT_APP = path.join(ROOT, 'public', 'app');
const OUT_BRAND = path.join(ROOT, 'public', 'brand');
const MANIFEST = path.join(ROOT, 'src', 'data', 'app.json');
const KEY = 'quy-momo-ui-v2-A';

// The story starts three days after payday (the 5th), months before Tết: "lương mới về 3 bữa…".
const STORY_NOW = '2026-10-08T21:08:00+07:00';
const SCALE = 3; // device pixels per CSS pixel, so close-ups stay sharp

(async () => {
  for (const d of [OUT_APP, OUT_BRAND, path.dirname(MANIFEST)]) fs.mkdirSync(d, { recursive: true });
  for (const f of fs.readdirSync(OUT_APP)) fs.unlinkSync(path.join(OUT_APP, f));

  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1300, height: 950 }, deviceScaleFactor: SCALE, timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN',
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { throw e; });
  await page.clock.setFixedTime(new Date(STORY_NOW));
  await page.goto('file://' + PROTOTYPE);
  await page.waitForTimeout(400);
  // Scenario: the viewer already has a spending Quỹ and a group Quỹ, and no Tết Quỹ yet.
  await page.evaluate((k) => {
    const st = JSON.parse(localStorage.getItem(k));
    st.quys = st.quys.filter((q) => !/Tết/.test(q.name));
    st.events = [];
    localStorage.setItem(k, JSON.stringify(st));
  }, KEY);
  await page.reload();
  await page.waitForTimeout(600);

  const phone = page.locator('.phone');
  const shots = {};
  const wait = (ms) => page.waitForTimeout(ms);
  const settle = async () => { // let toasts and mascot speech bubbles go away
    await page.waitForFunction(() => !document.querySelector('.phone .toast'), null, { timeout: 8000 }).catch(() => {});
    await wait(250);
  };

  /** Save a picture of the phone and the rectangles of the named pieces (CSS px, relative to the phone). */
  const snap = async (name, pieces = {}, { keepToast = false } = {}) => {
    if (!keepToast) await settle();
    const file = `app/${name}.jpg`;
    await phone.screenshot({ path: path.join(ROOT, 'public', file), type: 'jpeg', quality: 92 });
    const rects = await page.evaluate((pieces) => {
      const root = document.querySelector('.phone');
      const ph = root.getBoundingClientRect();
      const out = {};
      for (const [key, spec] of Object.entries(pieces)) {
        const s = typeof spec === 'string' ? { sel: spec } : spec;
        let els = [...root.querySelectorAll(s.sel)].filter((e) => e.getBoundingClientRect().width > 0);
        if (s.text) els = els.filter((e) => (e.innerText || '').replace(/\s+/g, ' ').trim().includes(s.text));
        if (s.exact) els = els.filter((e) => (e.innerText || '').replace(/\s+/g, ' ').trim() === s.exact);
        const el = els[s.nth || 0];
        if (!el) { out[key] = null; continue; }
        const b = el.getBoundingClientRect();
        out[key] = {
          x: +(b.x - ph.x).toFixed(1), y: +(b.y - ph.y).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1),
          r: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
        };
      }
      return out;
    }, pieces);
    const missing = Object.entries(rects).filter(([, v]) => !v).map(([k]) => k);
    if (missing.length) throw new Error(`capture "${name}": could not find ${missing.join(', ')}`);
    shots[name] = { file, rects };
    process.stdout.write(`  ${name}\n`);
  };

  const btn = (name) => phone.getByRole('button', { name, exact: true }).first();
  const tapBtn = async (name, ms = 450) => { await btn(name).click(); await wait(ms); };
  const tap = async (sel, ms = 450) => { await phone.locator(sel).first().click(); await wait(ms); };
  const keyOf = (d) => phone.locator('.keypad .key').filter({ has: page.locator(`.kd:text-is("${d}")`) }).first();
  const back = async () => { await btn('Quay lại').click(); await wait(600); };
  const closeCelebration = async () => {
    const c = phone.locator('.celebrate-layer');
    if (await c.count()) { await c.click({ position: { x: 20, y: 70 } }); await wait(400); }
  };
  const scrollTo = async (sel, offset = 0) => {
    await page.evaluate(({ sel, offset }) => {
      const sc = document.querySelector('.phone .page-scroll');
      const el = sel ? document.querySelector('.phone ' + sel) : null;
      sc.scrollTo(0, el ? Math.max(0, el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - offset) : 0);
    }, { sel, offset });
    await wait(350);
  };
  const runNextTransfer = async () => { // the demo panel's "run the next scheduled transfer" control
    await page.getByText('Chạy lần tự động góp tiếp theo').first().click();
    await wait(700);
  };
  const BTN = (text) => ({ sel: 'button', exact: text });
  const DETAIL = { card: '.balance-card', streak: '.shero', balance: '.balance', acts: '.act-row', auto: '.apr-card', out: BTN('Rút / Chuyển') };

  console.log('Capturing version A…');

  // ── 1. Start: Bắt đầu nhanh ────────────────────────────────────────────────────────────────────────────
  await snap('home0', { create: { sel: '.list-head button, .list-head [role=button], .list-head span', text: 'Tạo quỹ' }, split: '.home-split', spend: { sel: '.fund-card', nth: 0 }, group: { sel: '.fund-card', nth: 1 } });
  await phone.getByText('Tạo quỹ', { exact: true }).first().click(); await wait(500);
  await snap('create0', { mot: '.type-card.type-mot' });
  await tap('.type-card.type-mot');
  await snap('create0sel', { mot: '.type-card.type-mot', next: BTN('Tiếp tục') });
  await tapBtn('Tiếp tục');
  await snap('create1', { qs: '.qs', head: '.qs-head', tet: { sel: '.qs-card', nth: 0 }, preview: '.preview-card' });
  await tap('.qs-card');
  await snap('create1tet', { qs: '.qs', head: '.qs-head', tet: '.qs-card.on', note: '.qs-note', preview: '.preview-card', next: BTN('Tiếp tục') });
  await tapBtn('Tiếp tục');
  await snap('create2', { create: BTN('Tạo Quỹ') });
  await tapBtn('Tạo Quỹ');

  // ── 2. Automate: Tự động góp ───────────────────────────────────────────────────────────────────────────
  await snap('auto0', { intro: '.ap-intro', amount: '.amount-display', suggest: '.ap-suggest', cta: BTN('Bật tự động góp') });
  await scrollTo('.ap-settings', 70);
  await snap('auto1', { source: '.ap-src', remind: { sel: '.ap-row', text: 'Nhắc trước 1 ngày' }, summary: '.ap-summary', proj: '.ap-proj', cta: BTN('Bật tự động góp') });
  await tapBtn('Bật tự động góp', 700);
  await snap('plan', { sheet: '.sheet', title: '.pr-title', lines: '.pr-lines', kick: BTN('Góp 100.000đ để khởi động') });
  await tapBtn('Góp 100.000đ để khởi động', 700);
  await snap('detail0', DETAIL);

  await runNextTransfer(); // the day before the first transfer: the heads-up
  await snap('notice1', { sheet: '.sheet', when: '.an-when', list: '.an-list', wallet: '.an-wallet', ok: BTN('Để nguyên, chuyển như lịch'), skip: BTN('Bỏ qua lần này'), foot: '.an-foot' });
  await tapBtn('Để nguyên, chuyển như lịch', 1100);
  await snap('cele1', { card: '.celebrate-card' }, { keepToast: true });
  await closeCelebration();
  await snap('detail1', DETAIL);
  await scrollTo('.track-row', 330);
  await snap('track1', { gauge: '.goal-widget' });
  await scrollTo(null);

  // ── 3. Protect: "Khoan đã nè!" on the spending Quỹ ─────────────────────────────────────────────────────
  await back();
  await snap('home1', { tet: { sel: '.fund-card', text: 'Tết 2027' }, spend: { sel: '.fund-card', text: 'Chi tiêu' } });
  await phone.locator('.fund-card', { hasText: 'Chi tiêu' }).first().click(); await wait(600);
  await snap('spend0', { card: '.balance-card', balance: '.balance', out: BTN('Rút / Chuyển') });
  await tapBtn('Rút / Chuyển', 600);
  const keyRects = {};
  for (const d of ['4', '5', '0']) keyRects['key' + d] = { sel: '.keypad .key', exact: d === '4' ? '4 GHI' : d === '5' ? '5 JKL' : '0' };
  await snap('pay0', { sheet: '.sheet', card: '.amt-card', amount: '.amt-big', cta: BTN('Chuyển tiền'), ...keyRects });
  let i = 0;
  for (const d of '450000') {
    await keyOf(d).click(); await wait(140); i += 1;
    await snap('pay' + i, { sheet: '.sheet', card: '.amt-card', amount: '.amt-big', cta: BTN('Chuyển tiền') });
  }
  await tapBtn('Chuyển tiền', 800);
  await snap('khoan', { card: '.lbd', title: '.lbd-title', msg: '.lbd-msg', stay: BTN('Để mình xem lại'), go: BTN('Vẫn chuyển 450.000đ') });
  await tapBtn('Để mình xem lại', 600);
  await snap('payBack', { sheet: '.sheet', card: '.amt-card', amount: '.amt-big' });
  await tap('.sheet-x');
  await back();

  // ── 3b. Protect: taking money out of the Tết Quỹ shows what it costs ───────────────────────────────────
  await phone.locator('.fund-card', { hasText: 'Tết 2027' }).first().click(); await wait(600);
  await tapBtn('Rút / Chuyển', 600);
  await snap('raid0', { sheet: '.sheet', card: '.amt-card', amount: '.amt-big' });
  for (const d of '500000') { await keyOf(d).click(); await wait(100); }
  await wait(300);
  await snap('raid1', { sheet: '.sheet', card: '.amt-card', amount: '.amt-big', delay: '.goal-delay', tip: '.buffer-tip' });
  await tap('.sheet-x');

  // ── 4. Result: the next transfers run by themselves until the goal is full ─────────────────────────────
  await runNextTransfer();
  await snap('notice2', { sheet: '.sheet', when: '.an-when', list: '.an-list', ok: BTN('Để nguyên, chuyển như lịch') });
  await tapBtn('Để nguyên, chuyển như lịch', 1100);
  await closeCelebration();
  await snap('detail2', DETAIL);
  await scrollTo('.track-row', 330);
  await snap('track2', { gauge: '.goal-widget' });
  await scrollTo(null);
  await runNextTransfer();
  await snap('notice3', { sheet: '.sheet', when: '.an-when', list: '.an-list', ok: BTN('Để nguyên, chuyển như lịch') });
  await tapBtn('Để nguyên, chuyển như lịch', 1100);
  await snap('cele3', { card: '.celebrate-card' }, { keepToast: true });
  await closeCelebration();
  await snap('detail3', { card: '.balance-card', streak: '.shero', balance: '.balance', acts: '.act-row', auto: '.apr-card' });
  await scrollTo('.track-row', 330);
  await snap('track3', { gauge: '.goal-widget' });
  await scrollTo(null);
  await back();
  await snap('home2', { tet: { sel: '.fund-card', text: 'Tết 2027' } });

  const state = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const tet = state.quys.find((q) => /Tết/.test(q.name));
  await browser.close();

  // Official MoMo logo and mascot, as used in the prototype (team decision 04/12/2026).
  for (const f of ['momo-logo-clean.png', 'momo-pose-cheer.png', 'momo-pose-wave.png', 'momo-pose-jump.png', 'momo-pose-curious.png']) {
    fs.copyFileSync(path.join(REPO, 'src', 'assets', f), path.join(OUT_BRAND, f));
  }

  fs.writeFileSync(MANIFEST, JSON.stringify({
    capturedFrom: 'prototype-mvp.html',
    storyNow: STORY_NOW,
    phone: { w: 393, h: 852, radius: 55, scale: SCALE },
    result: { goal: tet.goal.amount, balance: tet.balance, streak: tet.streak.streakCount },
    shots,
  }, null, 1) + '\n');
  const bytes = fs.readdirSync(OUT_APP).reduce((t, f) => t + fs.statSync(path.join(OUT_APP, f)).size, 0);
  console.log(`Done: ${Object.keys(shots).length} screens, ${(bytes / 1e6).toFixed(1)} MB → public/app, manifest → src/data/app.json`);
})().catch((e) => { console.error(e); process.exit(1); });
