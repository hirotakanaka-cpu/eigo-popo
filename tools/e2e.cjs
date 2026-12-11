// 通しの動作確認（読み上げ・マイクは模擬）: node tools/e2e.cjs [出力フォルダ]
// python3 -m http.server 8765 などで配信しておくか、自動で起動します。
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'tools', 'shots');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

// 読み上げとマイクの模擬。mode=perfect: 最後に読み上げた英語をそのまま「言えた」ことにする
const MOCK = (mode) => `
  window.__spoken = [];
  window.__mode = ${JSON.stringify(mode)};
  const fakeVoices = [{ name: 'Samantha', lang: 'en-US', voiceURI: 'sam', localService: true }, { name: 'Kyoko', lang: 'ja-JP', voiceURI: 'kyo', localService: true }];
  Object.defineProperty(window, 'speechSynthesis', { value: {
    speaking: false, pending: false,
    getVoices: () => fakeVoices, addEventListener() {}, cancel() {},
    speak(u) { window.__spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 20); },
  }});
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  window.webkitSpeechRecognition = function () {
    const self = this;
    this.start = () => setTimeout(() => {
      const lastEn = [...window.__spoken].reverse().find((t) => /^[A-Za-z0-9' ,.!?-]+$/.test(t)) || '';
      const said = window.__mode === 'perfect' ? lastEn : window.__mode === 'mumble' ? 'blah' : '';
      if (said) self.onresult && self.onresult({ results: [[{ transcript: said }]] });
      else self.onerror && self.onerror({ error: 'no-speech' });
      self.onend && self.onend();
    }, 60);
    this.stop = () => {}; this.abort = () => {};
  };
  window.SpeechRecognition = window.webkitSpeechRecognition;
`;

async function playThrough(page, shots, tag) {
  const seen = new Set();
  for (let guard = 0; guard < 1500; guard++) {
    await page.waitForTimeout(120);
    const step = await page.$eval('.steps li.now', (e) => e.dataset.k).catch(() => null);
    const finished = await page.$('.finish');
    const key = finished ? 'end' : step;
    if (key && !seen.has(key)) {
      await page.waitForTimeout(400);
      seen.add(key);
      if (shots) await page.screenshot({ path: path.join(OUT, `${tag}-${key}.png`) });
    }
    const big = await page.$('.action .big-btn:not(.listening)');
    if (big) {
      const label = (await big.textContent()).trim();
      if (label.includes('おしまい')) {
        if (shots) { await page.waitForTimeout(1200); await page.screenshot({ path: path.join(OUT, `${tag}-end-final.png`) }); }
        await big.click({ force: true });
        return seen;
      }
      await big.click({ force: true });
      continue;
    }
    const choices = await page.$$('.choice:not(.right)');
    if (choices.length && !(await page.$('.choice.right'))) {
      if (shots && !seen.has('quiz')) { seen.add('quiz'); await page.screenshot({ path: path.join(OUT, `${tag}-quiz.png`) }); }
      // 最後に読み上げた単語の絵を押す（aria-label ではなく data-en で判定）
      const target = await page.evaluate(() => [...window.__spoken].reverse().find((t) => /^[A-Za-z' ]+$/.test(t)));
      const btn = await page.$(`.choice[data-en="${target}"]`);
      if (btn) await btn.click({ force: true });
      continue;
    }
    const tiles = await page.$$('.tile:not([disabled])');
    if (tiles.length) {
      if (shots && !seen.has('tiles')) { seen.add('tiles'); await page.screenshot({ path: path.join(OUT, `${tag}-tiles.png`) }); }
      // まちがいも混ぜて押す：光っている（ヒントの）カードがあればそれ、なければでたらめに
      const hint = await page.$('.tile.hint:not([disabled])');
      await (hint || tiles[Math.floor(Math.random() * tiles.length)]).click({ force: true });
      continue;
    }
  }
  const st = await page.evaluate(() => ({ hash: location.hash, bubble: document.querySelector('.bubble') && document.querySelector('.bubble').textContent, stage: document.querySelector('#app').innerText.slice(0, 300), spoken: window.__spoken.slice(-4) }));
  throw new Error('おわりまで進めませんでした ' + JSON.stringify(st));
}

(async () => {
  await new Promise((r) => server.listen(8765, r));
  const browser = await chromium.launch();
  const errors = [];
  const results = [];
  for (const [mode, vp] of [['perfect', { width: 390, height: 844 }], ['mumble', { width: 1024, height: 768 }], ['nomic', { width: 820, height: 1180 }]]) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
    await ctx.addInitScript(MOCK(mode));
    if (mode === 'nomic') await ctx.addInitScript('window.webkitSpeechRecognition = undefined; window.SpeechRecognition = undefined;');
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${mode}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${mode}: ${m.text()}`); });
    await page.goto('http://localhost:8765/');
    await page.waitForURL(/#\/check/);
    await page.screenshot({ path: path.join(OUT, `${mode}-0-check.png`), fullPage: true });
    await page.click('text=音を鳴らす', { force: true });
    await page.click('text=両方きこえた', { force: true });
    if (mode !== 'nomic') {
      await page.click('text=テスト開始', { force: true });
      await page.waitForSelector('.check-res .good, .check-res .warn');
    }
    await page.click('text=チェックおわり', { force: true });
    await page.waitForSelector('#start');
    await page.screenshot({ path: path.join(OUT, `${mode}-1-home.png`) });
    const t0 = Date.now();
    await page.click('#start', { force: true });
    const seen = await playThrough(page, true, mode);
    await page.waitForSelector('#start');
    await page.screenshot({ path: path.join(OUT, `${mode}-9-home-after.png`) });
    const store = await page.evaluate(() => JSON.parse(localStorage.getItem('eigo-popo-v1')));
    results.push({ mode, steps: [...seen].join(','), sec: Object.values(store.days)[0], wall: Math.round((Date.now() - t0) / 1000), btn: await page.textContent('#start') });

    if (mode === 'perfect') {
      // 保護者メニューから「単語だけ」
      await page.click('.parent-link', { force: true });
      await page.screenshot({ path: path.join(OUT, `parent.png`), fullPage: true });
      await page.click('button:has-text("単語だけ")', { force: true });
      await playThrough(page, false, 'practice');
      await page.waitForSelector('#start');
      // やめる→つづきから
      await page.click('#start', { force: true });
      await page.waitForSelector('.action .big-btn');
      await page.click('.quit', { force: true });
      await page.screenshot({ path: path.join(OUT, `quit-dialog.png`) });
      await page.click('.dialog .text-btn', { force: true });
      await page.waitForSelector('#start');
      results.push({ mode: 'after-quit', btn: await page.textContent('#start') });
    }
    await ctx.close();
  }
  await browser.close();
  server.close();
  console.log(JSON.stringify(results, null, 1));
  console.log(errors.length ? `ERRORS:\n${errors.join('\n')}` : 'no page errors');
})().catch((e) => { console.error(e); process.exit(1); });
