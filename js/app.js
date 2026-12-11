// えいご ぽぽ ― 画面・学習の流れ・記録
(() => {
  'use strict';

  const KEY = 'eigo-popo-v1';
  const STEP_INFO = {
    talk: { icon: '👂', label: 'きく' },
    words: { icon: '🔤', label: 'たんご' },
    write: { icon: '✏️', label: 'えいさくぶん' },
    end: { icon: '🌟', label: 'おわり' },
  };
  const DAILY_STEPS = ['talk', 'words', 'write', 'end'];
  const DAY_NAMES = ['げつ', 'か', 'すい', 'もく', 'きん', 'ど', 'にち'];
  const PRAISE = ['じょうず！', 'すごい！', 'いいね！', 'ばっちり！', 'かんぺき！'];

  // ---------------- 記録（localStorage） ----------------
  const DEFAULTS = {
    startMonday: null,        // 1週目が始まった週の月曜日（YYYY-MM-DD）
    unitOffset: 0,            // 保護者が単元を変えたときのずれ
    settings: { rate: 0.85, jaGuide: true, mic: true, voiceURI: null, goalMin: 10 },
    checked: null,            // 端末チェックの結果 { tts, ja, mic, at }
    days: {},                 // { 'YYYY-MM-DD': { sec, unit, count } }
    resume: null,             // { date, step, sec }
  };
  let S = load();
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && typeof raw === 'object') return { ...DEFAULTS, ...raw, settings: { ...DEFAULTS.settings, ...(raw.settings || {}) } };
    } catch (e) { /* 壊れていたら作り直す */ }
    return JSON.parse(JSON.stringify(DEFAULTS));
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 容量不足など */ } }

  // ---------------- 日付・単元 ----------------
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => ymd(new Date());
  function mondayOf(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function weekDates() { const m = mondayOf(new Date()); return Array.from({ length: 7 }, (_, i) => { const x = new Date(m); x.setDate(m.getDate() + i); return ymd(x); }); }
  function weekIndex() {
    if (!S.startMonday) { S.startMonday = ymd(mondayOf(new Date())); save(); }
    const diff = Math.round((mondayOf(new Date()) - parse(S.startMonday)) / 864e5 / 7);
    return Math.max(0, diff) + S.unitOffset;
  }
  const N = UNIT_DATA.length;
  const unitNo = () => ((weekIndex() % N) + N) % N;
  const unit = () => UNIT_DATA[unitNo()];
  const lap = () => Math.floor(weekIndex() / N); // 2周目以降は「おさらい」
  const doneToday = () => !!(S.days[today()] && S.days[today()].count);
  const doneThisWeek = () => weekDates().filter((d) => S.days[d] && S.days[d].count && d < today()).length;

  // 今日の分：会話は毎日同じ（くり返して覚える）、単語と英作文は日ごとにずらす
  function todaysSet(u) {
    const v = doneThisWeek();
    const words = [0, 1, 2, 3].map((i) => u.words[(v * 2 + i) % u.words.length]);
    const write = [0, 1, 2].map((i) => u.write[(v + i) % u.write.length]);
    return { talk: u.talk, words, write };
  }

  // ---------------- 小さな道具 ----------------
  const app = document.getElementById('app');
  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
    return el;
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  function fmt(sec) { return `${Math.floor(sec / 60)}:${pad(Math.floor(sec % 60))}`; }

  // 案内役「ぽぽ」（オリジナルキャラクター）
  function popoSVG() {
    return `<svg viewBox="0 0 120 124" aria-hidden="true"><g class="pp-body">
      <path d="M61 24 q-1-8 3-13" stroke="#3E9A4E" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path class="pp-leaf" d="M63 13 C62 4 71-1 80 2 C78 11 71 15 63 13Z" fill="#5BBF6A"/>
      <ellipse class="pp-wing-l" cx="22" cy="72" rx="10" ry="17" fill="#F2AE2E"/>
      <ellipse class="pp-wing-r" cx="98" cy="72" rx="10" ry="17" fill="#F2AE2E"/>
      <path d="M48 108 l-5 8 M48 108 l0 9 M48 108 l5 8 M72 108 l-5 8 M72 108 l0 9 M72 108 l5 8" stroke="#F07D2E" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="60" cy="68" rx="41" ry="43" fill="#FFCD45"/>
      <ellipse cx="60" cy="84" rx="26" ry="23" fill="#FFF2C4"/>
      <g class="pp-eyes"><ellipse cx="45" cy="60" rx="6" ry="7.5" fill="#2B2B3A"/><circle cx="47.2" cy="57.2" r="2.3" fill="#fff"/>
      <ellipse cx="75" cy="60" rx="6" ry="7.5" fill="#2B2B3A"/><circle cx="77.2" cy="57.2" r="2.3" fill="#fff"/></g>
      <ellipse cx="34" cy="72" rx="6.5" ry="4" fill="#FF9AA2" opacity=".75"/><ellipse cx="86" cy="72" rx="6.5" ry="4" fill="#FF9AA2" opacity=".75"/>
      <path class="pp-beak-b" d="M54 71 L66 71 L60 77Z" fill="#E36A24"/>
      <path class="pp-beak-t" d="M53 66 L67 66 L60 73Z" fill="#FF8A3D"/>
    </g></svg>`;
  }
  function popo(cls = '') { return h('div', { class: `popo ${cls}`, html: popoSVG() }); }

  // 読み上げ（設定を反映）
  const set = () => S.settings;
  function en(text, { slow = false, who = 'p' } = {}) {
    return Speech.speak(text, { lang: 'en-US', rate: set().rate * (slow ? 0.8 : 1), pitch: who === 'p' ? 1.25 : 1, voiceURI: set().voiceURI });
  }
  function ja(text) {
    if (!set().jaGuide) return Promise.resolve();
    return Speech.speak(text.replace(/[（(].*?[）)]/g, ''), { lang: 'ja-JP', rate: 1.05, pitch: 1.2 });
  }
  const micOn = () => set().mic && Speech.canListen() && !(S.checked && S.checked.mic === false);

  // ---------------- ルーター ----------------
  let session = null; // 実行中の学習
  function route() {
    const r = location.hash.replace(/^#\/?/, '');
    if (session && r !== 'play') endSession(false);
    if (r === 'check') return renderCheck();
    if (r === 'parent') return renderParent();
    if (r === 'play' && session) return;
    if (r === 'play') { location.replace('#/'); return; }
    renderHome();
  }
  window.addEventListener('hashchange', route);

  // ---------------- ホーム ----------------
  function renderHome() {
    Speech.stop();
    document.body.dataset.screen = 'home';
    const u = unit();
    const done = doneToday();
    const resume = S.resume && S.resume.date === today() && !done ? S.resume : null;
    const wk = weekIndex() + 1;
    const dates = weekDates();

    const stamps = h('div', { class: 'stamps' }, dates.map((d, i) =>
      h('div', { class: `stamp ${S.days[d] && S.days[d].count ? 'on' : ''} ${d === today() ? 'today' : ''}` },
        h('span', { class: 'stamp-mark' }, S.days[d] && S.days[d].count ? '🌟' : ''),
        h('span', { class: 'stamp-day' }, DAY_NAMES[i]))));

    const bubbleText = done ? 'きょうは もう できたね！ また あした あそぼう！'
      : resume ? 'つづきから やろう！'
        : 'こんにちは！ ぼく ぽぽ。 いっしょに えいごを しよう！';

    app.replaceChildren(h('div', { class: 'home' },
      h('div', { class: 'guide' }, popo('idle'), h('div', { class: 'bubble' }, bubbleText)),
      h('section', { class: 'unit-card' },
        h('div', { class: 'unit-top' },
          h('span', { class: 'unit-week' }, `だい${wk}しゅう`),
          lap() > 0 ? h('span', { class: 'unit-tag' }, 'おさらい') : null,
          h('span', { class: 'unit-goal' }, `⏱ めやす ${set().goalMin}ぷん`)),
        h('div', { class: 'unit-main' },
          h('span', { class: 'unit-icon' }, u.icon),
          h('span', { class: 'unit-theme' }, u.theme)),
        stamps),
      h('ol', { class: 'flow' }, DAILY_STEPS.map((k, i) => h('li', {},
        h('span', { class: 'flow-icon' }, STEP_INFO[k].icon), h('span', {}, STEP_INFO[k].label),
        i < DAILY_STEPS.length - 1 ? h('span', { class: 'flow-arrow', 'aria-hidden': 'true' }, '→') : null))),
      h('button', {
        class: `big-btn ${done ? 'again' : ''}`, id: 'start',
        onclick: () => startDaily(resume),
      }, done ? 'もういちど やる' : resume ? 'つづきから ▶' : 'はじめる ▶'),
      h('a', { class: 'parent-link', href: '#/parent' }, 'おうちの かたへ')));

    // はじめて開いたときは、端末チェックへ（保護者向け）
    if (!S.checked) setTimeout(() => { if (location.hash.replace(/^#\/?/, '') === '') location.hash = '#/check'; }, 50);
  }

  // ---------------- 学習（共通の器） ----------------
  class Abort extends Error {}

  function startDaily(resume) {
    Speech.sfx.unlock();
    const u = unit();
    const setT = todaysSet(u);
    beginSession({
      kind: 'daily', unit: u, steps: DAILY_STEPS, data: setT,
      step: resume ? resume.step : 0, sec: resume ? resume.sec : 0,
    });
  }
  function startPractice(kind, unitIdx) {
    Speech.sfx.unlock();
    const u = UNIT_DATA[unitIdx];
    beginSession({
      kind, unit: u, steps: [kind, 'end'],
      data: { talk: u.talk, words: u.words, write: u.write }, step: 0, sec: 0,
    });
  }

  function beginSession(opts) {
    const s = {
      ...opts, alive: true, sec: opts.sec || 0, last: performance.now(), timer: null,
      mic: micOn(),
    };
    session = s;
    document.body.dataset.screen = 'play';
    if (location.hash !== '#/play') history.pushState(null, '', '#/play');

    // 画面の器を作る
    s.el = {};
    const stepsEl = h('ol', { class: 'steps' }, s.steps.map((k) => h('li', { 'data-k': k },
      h('span', { class: 'step-icon' }, STEP_INFO[k].icon), h('span', { class: 'step-label' }, STEP_INFO[k].label))));
    s.el.fill = h('div', { class: 'tfill' });
    s.el.ttext = h('span', { class: 'ttext' }, '0:00');
    s.el.popo = popo('idle');
    s.el.bubble = h('div', { class: 'bubble' }, '');
    s.el.stage = h('section', { class: 'stage' });
    s.el.dots = h('div', { class: 'dots' });
    s.el.action = h('div', { class: 'action' });
    s.el.steps = stepsEl;
    app.replaceChildren(h('div', { class: 'session' },
      h('div', { class: 'sbar' },
        h('button', { class: 'quit', 'aria-label': 'やめる', onclick: () => askQuit(s) }, '✕'),
        stepsEl),
      h('div', { class: 'timer', 'aria-label': 'たいまー' },
        h('div', { class: 'ttrack' }, s.el.fill, h('span', { class: 'tgoal' }, '🏁')), s.el.ttext),
      h('div', { class: 'guide small' }, s.el.popo, s.el.bubble),
      s.el.stage, s.el.dots, s.el.action));

    // タイマーは自動で動く（画面が隠れている間は止まる）
    s.timer = setInterval(() => tick(s), 250);
    tick(s);
    run(s).catch((e) => { if (!(e instanceof Abort)) console.error(e); });
  }
  function tick(s) {
    const now = performance.now();
    if (!document.hidden && s.running !== false) s.sec += (now - s.last) / 1000;
    s.last = now;
    const goal = set().goalMin * 60;
    s.el.fill.style.width = `${Math.min(100, (s.sec / goal) * 100)}%`;
    s.el.fill.classList.toggle('full', s.sec >= goal);
    s.el.ttext.textContent = fmt(s.sec);
  }
  function endSession(goHome = true) {
    const s = session;
    if (!s) return;
    if (s.kind === 'daily' && s.steps[s.step] !== 'end') { S.resume = { date: today(), step: s.step, sec: Math.round(s.sec) }; save(); }
    s.alive = false;
    clearInterval(s.timer);
    Speech.stop();
    Speech.abortListen();
    session = null;
    if (goHome) location.hash = '#/';
  }
  function guard(s) { if (!s.alive) throw new Abort(); }

  async function run(s) {
    for (; s.step < s.steps.length; s.step++) {
      guard(s);
      const k = s.steps[s.step];
      [...s.el.steps.children].forEach((li, i) => {
        li.classList.toggle('done', i < s.step);
        li.classList.toggle('now', i === s.step);
      });
      if (s.kind === 'daily' && k !== 'end') { S.resume = { date: today(), step: s.step, sec: Math.round(s.sec) }; save(); }
      if (k === 'talk') await stepTalk(s);
      if (k === 'words') await stepWords(s);
      if (k === 'write') await stepWrite(s);
      if (k === 'end') await stepEnd(s);
    }
  }

  // ---- 器の操作 ----
  function setPopo(s, mood) { s.el.popo.className = `popo ${mood}`; }
  async function talk(s, text, { speak = true } = {}) {
    guard(s);
    s.el.bubble.textContent = text;
    if (!speak) return;
    setPopo(s, 'talk');
    await ja(text);
    guard(s);
    setPopo(s, 'idle');
  }
  async function sayEn(s, text, opts = {}) {
    guard(s);
    if ((opts.who || 'p') === 'p') setPopo(s, 'talk');
    await en(text, opts);
    guard(s);
    setPopo(s, 'idle');
  }
  function dots(s, total, at) {
    s.el.dots.replaceChildren(...Array.from({ length: total }, (_, i) =>
      h('span', { class: i < at ? 'dot done' : i === at ? 'dot now' : 'dot' })));
  }
  // 大きなボタンを1つだけ出して、押されるのを待つ
  function bigButton(s, label, cls = '') {
    guard(s);
    return new Promise((resolve, reject) => {
      const b = h('button', {
        class: `big-btn ${cls}`,
        onclick: () => { if (!s.alive) return reject(new Abort()); Speech.sfx.tap(); s.el.action.replaceChildren(); resolve(); },
      }, label);
      s.el.action.replaceChildren(b);
      s.cancelWait = () => reject(new Abort());
    });
  }
  function clearAction(s) { s.el.action.replaceChildren(); }
  async function praise(s, extra) {
    Speech.sfx.good();
    setPopo(s, 'happy');
    s.el.bubble.textContent = extra || pick(PRAISE);
    await wait(900);
    guard(s);
    setPopo(s, 'idle');
  }

  // まねして言う。マイクが使えるときは判定、使えないときは「いえた！」ボタン
  async function tryToSay(s, target, { extra = [], replay, who = 'p' } = {}) {
    if (!s.mic) {
      await talk(s, 'まねして いってみよう！', { speak: false });
      await bigButton(s, '👍 いえた！', 'ok');
      await praise(s);
      return;
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      guard(s);
      s.el.bubble.textContent = attempt === 0 ? 'まねして いってみよう！' : 'もういちど いってみよう！';
      await bigButton(s, '🎤 いってみよう', 'mic');
      Speech.stop();
      setPopo(s, 'listen');
      s.el.bubble.textContent = 'きいてるよ…';
      const listening = h('div', { class: 'big-btn listening', role: 'status' }, h('span', { class: 'wave' }), 'きいてるよ');
      s.el.action.replaceChildren(listening);
      const res = await Speech.listen();
      guard(s);
      clearAction(s);
      setPopo(s, 'idle');
      if (Speech.judge(target, res.alts, extra)) { await praise(s); return; }
      if (res.error === 'not-allowed' || res.error === 'service-not-allowed' || res.error === 'unsupported' || res.error === 'start') {
        s.mic = false; // この回はマイクなしで続ける
        await talk(s, 'まいくが つかえないみたい。 いえたら ぼたんを おしてね', { speak: true });
        await bigButton(s, '👍 いえた！', 'ok');
        await praise(s);
        return;
      }
      if (attempt >= 1) { await praise(s, 'がんばったね！'); return; }
      Speech.sfx.oops();
      await talk(s, res.alts.length ? 'おしい！ もういちど きいてね' : 'きこえなかったよ。 もういちど きいてね');
      if (replay) await replay(); else await sayEn(s, target, { slow: true, who });
    }
  }

  // ---------------- 1. きく（会話の音読） ----------------
  async function stepTalk(s) {
    const lines = s.data.talk;
    const list = h('div', { class: 'chat' });
    const rows = lines.map((l) => {
      const row = h('div', { class: `line ${l.who}` },
        h('span', { class: 'avatar' }, l.who === 'p' ? h('span', { class: 'mini-popo', html: popoSVG() }) : '🧒'),
        h('button', { class: 'line-bubble', onclick: () => en(l.en, { who: l.who }) },
          h('span', { class: 'line-en' }, l.en), h('span', { class: 'line-ja' }, l.ja)));
      list.append(row);
      return row;
    });
    s.el.stage.replaceChildren(list);
    dots(s, lines.length, 0);
    await talk(s, 'ぽぽと おはなし しよう。 きいて、 まねしてね！');
    for (let i = 0; i < lines.length; i++) {
      guard(s);
      rows.forEach((r, j) => { r.classList.toggle('now', j === i); r.classList.toggle('later', j > i); });
      rows[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      dots(s, lines.length, i);
      const l = lines[i];
      s.el.bubble.textContent = l.who === 'p' ? 'ぽぽが いうよ。 よく きいてね' : 'きみの ばん！ まずは きいてね';
      await sayEn(s, l.en, { who: l.who });
      await tryToSay(s, l.en, { who: l.who });
      rows[i].classList.add('ok');
    }
    dots(s, lines.length, lines.length);
  }

  // ---------------- 2. たんご ----------------
  async function stepWords(s) {
    const words = s.data.words;
    const all = s.unit.words;
    await talk(s, 'つぎは たんご。 きいて、 いってみよう！');

    // 2-1 おぼえる
    for (let i = 0; i < words.length; i++) {
      guard(s);
      const w = words[i];
      dots(s, words.length * 2, i);
      const say = () => sayEn(s, w.en);
      s.el.stage.replaceChildren(h('div', { class: 'word-card pop' },
        h('div', { class: 'word-pic' }, w.pic),
        h('div', { class: 'word-en' }, w.en),
        h('div', { class: 'word-ja' }, w.ja),
        h('button', { class: 'replay', 'aria-label': 'もういちど きく', onclick: () => en(w.en) }, '🔊')));
      s.el.bubble.textContent = 'よく きいてね';
      await say();
      await wait(250);
      await sayEn(s, w.en, { slow: true });
      await tryToSay(s, w.en, { extra: w.alt, replay: say });
    }

    // 2-2 どれかな？（きいて えをえらぶ）
    await talk(s, 'どれかな？ きいて、 えを タッチしてね');
    const order = shuffle(words);
    for (let i = 0; i < order.length; i++) {
      guard(s);
      const w = order[i];
      dots(s, words.length * 2, words.length + i);
      const others = shuffle(all.filter((x) => x.en !== w.en)).slice(0, 2);
      const choices = shuffle([w, ...others]);
      await new Promise((resolve, reject) => {
        let locked = false;
        let misses = 0;
        const btns = choices.map((c) => h('button', {
          class: 'choice',
          'aria-label': c.ja,
          onclick: async (ev) => {
            if (locked || !s.alive) return;
            const b = ev.currentTarget;
            if (c.en === w.en) {
              locked = true;
              b.classList.add('right');
              b.append(h('span', { class: 'choice-en' }, w.en));
              try { await praise(s); resolve(); } catch (e) { reject(e); }
            } else {
              misses++;
              Speech.sfx.oops();
              b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
              if (misses >= 2) btns.find((x) => x.dataset.en === w.en).classList.add('hint');
              en(w.en).catch(() => {});
            }
          },
        }, h('span', { class: 'choice-pic' }, c.pic)));
        btns.forEach((b, j) => { b.dataset.en = choices[j].en; });
        s.el.stage.replaceChildren(h('div', { class: 'quiz' },
          h('button', { class: 'replay big', 'aria-label': 'もういちど きく', onclick: () => en(w.en) }, '🔊'),
          h('div', { class: 'choices' }, btns)));
        s.cancelWait = () => reject(new Abort());
        en(w.en).catch(() => {});
      });
    }
    dots(s, words.length * 2, words.length * 2);
  }

  // ---------------- 3. えいさくぶん ----------------
  async function stepWrite(s) {
    const items = s.data.write;
    await talk(s, 'さいごは えいさくぶん。 ことばを ならべて ぶんを つくろう！');
    for (let i = 0; i < items.length; i++) {
      guard(s);
      const it = items[i];
      dots(s, items.length, i);
      const slots = it.tiles.map(() => h('span', { class: 'slot' }));
      const bank = h('div', { class: 'bank' });
      s.el.stage.replaceChildren(h('div', { class: 'write-card pop' },
        h('div', { class: 'write-pic' }, it.pic),
        h('div', { class: 'write-ja' }, it.ja),
        h('button', { class: 'replay', 'aria-label': 'えいごを きく', onclick: () => en(it.en) }, '🔊'),
        h('div', { class: 'slots' }, slots)), bank);
      await talk(s, it.ja);
      s.el.bubble.textContent = 'えいごで いうと…';
      await sayEn(s, it.en);
      s.el.bubble.textContent = 'ことばを じゅんばんに タッチしてね';

      await new Promise((resolve, reject) => {
        let pos = 0;
        let misses = 0;
        const tiles = shuffle(it.tiles.map((t, idx) => ({ t, idx })));
        const btns = tiles.map(({ t }) => h('button', {
          class: 'tile',
          onclick: async (ev) => {
            if (!s.alive) return;
            const b = ev.currentTarget;
            if (b.disabled) return;
            en(t, { slow: true }).catch(() => {});
            if (t === it.tiles[pos]) {
              b.disabled = true;
              b.classList.remove('hint');
              slots[pos].textContent = t;
              slots[pos].classList.add('filled');
              pos++;
              misses = 0;
              btns.forEach((x) => x.classList.remove('hint'));
              if (pos === it.tiles.length) {
                try { await wait(500); guard(s); resolve(); } catch (e) { reject(e); }
              }
            } else {
              misses++;
              Speech.sfx.oops();
              b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
              s.el.bubble.textContent = 'つぎは どれかな？';
              if (misses >= 2) btns.find((x) => !x.disabled && x.dataset.t === it.tiles[pos]).classList.add('hint');
            }
          },
        }, t));
        btns.forEach((b, j) => { b.dataset.t = tiles[j].t; });
        bank.replaceChildren(...btns);
        s.cancelWait = () => reject(new Abort());
      });

      guard(s);
      Speech.sfx.good();
      s.el.stage.querySelector('.slots').classList.add('complete');
      s.el.bubble.textContent = 'できた！ みんなで いってみよう';
      await sayEn(s, it.en);
      await tryToSay(s, it.en);
    }
    dots(s, items.length, items.length);
  }

  // ---------------- 4. おわり（ほめる画面） ----------------
  async function stepEnd(s) {
    clearInterval(s.timer);
    tick(s);
    s.running = false;
    const sec = Math.round(s.sec);
    let isNewStamp = false;
    if (s.kind === 'daily') {
      const d = today();
      const rec = S.days[d] || { sec: 0, unit: s.unit.no, count: 0 };
      isNewStamp = !rec.count;
      rec.sec += sec;
      rec.count += 1;
      rec.unit = s.unit.no;
      S.days[d] = rec;
      S.resume = null;
      save();
    }
    [...s.el.steps.children].forEach((li) => { li.classList.add('done'); li.classList.remove('now'); });
    s.el.dots.replaceChildren();
    clearAction(s);

    const learned = s.kind === 'write' ? [] : s.data.words;
    const dates = weekDates();
    const card = h('div', { class: 'finish' },
      h('div', { class: 'confetti', 'aria-hidden': 'true' }, Array.from({ length: 24 }, (_, i) =>
        h('i', { style: `--x:${(i * 37) % 100}%;--d:${(i % 6) * 0.15}s;--c:${['#FF8A3D', '#5BBF6A', '#4DA3FF', '#FFCD45', '#FF7FA8'][i % 5]}` }))),
      h('div', { class: 'finish-popo' }, popo('cheer')),
      h('h1', { class: 'finish-title' }, s.kind === 'daily' ? 'よく がんばったね！' : 'れんしゅう おしまい！'),
      h('p', { class: 'finish-sub' }, s.kind === 'daily' ? 'きょうは おしまい。 また あしたね！' : 'よく できました！'),
      s.kind === 'daily' ? h('div', { class: 'stamps big' }, dates.map((d, i) =>
        h('div', { class: `stamp ${S.days[d] && S.days[d].count ? 'on' : ''} ${d === today() ? 'today' : ''} ${d === today() && isNewStamp ? 'new' : ''}` },
          h('span', { class: 'stamp-mark' }, S.days[d] && S.days[d].count ? '🌟' : ''),
          h('span', { class: 'stamp-day' }, DAY_NAMES[i])))) : null,
      h('p', { class: 'finish-time' }, `⏱ ${Math.max(1, Math.round(sec / 60))}ぷん がんばった`),
      learned.length ? h('div', { class: 'learned' }, learned.map((w) =>
        h('button', { class: 'learned-chip', onclick: () => en(w.en) }, h('span', {}, w.pic), h('span', {}, w.en)))) : null);
    s.el.stage.replaceChildren(card);
    s.el.popo.parentElement.classList.add('hide');
    Speech.sfx.fanfare();
    await wait(600);
    guard(s);
    s.el.bubble.textContent = '';
    if (s.kind === 'daily') await ja('よく がんばったね！ きょうは おしまい。 また あしたね！');
    else await ja('よく できました！');
    guard(s);
    await en('Great job!');
    guard(s);
    await bigButton(s, '🏠 おしまい', 'home');
    endSession(true);
  }

  // やめるか確認（保護者の操作を想定）
  function askQuit(s) {
    if (document.querySelector('.dialog')) return;
    s.running = false;
    Speech.stop();
    const close = () => { dlg.remove(); s.running = true; s.last = performance.now(); };
    const dlg = h('div', { class: 'dialog', role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'dialog-box' },
        h('p', { class: 'dialog-title' }, 'やめる？'),
        h('p', { class: 'dialog-text' }, s.kind === 'daily' ? 'つぎは つづきから できるよ' : ''),
        h('button', { class: 'big-btn', onclick: close }, 'つづける'),
        h('button', { class: 'text-btn', onclick: () => { dlg.remove(); if (s.kind === 'daily') { S.resume = { date: today(), step: s.step, sec: Math.round(s.sec) }; save(); } endSession(true); } }, 'やめる')));
    document.body.append(dlg);
  }
  window.addEventListener('popstate', () => { /* hashchange 側で処理 */ });

  // ---------------- 端末チェック（保護者向け） ----------------
  async function renderCheck() {
    Speech.stop();
    document.body.dataset.screen = 'parent';
    await Speech.ready;
    const r = { tts: null, ja: null, mic: null, ...(S.checked || {}) };
    const enV = Speech.pickVoice('en-US', set().voiceURI);
    const jaV = Speech.pickVoice('ja-JP');
    const canMic = Speech.canListen();

    const ttsRes = h('div', { class: 'check-res' });
    const micRes = h('div', { class: 'check-res' });
    const finishBtn = h('button', { class: 'big-btn', onclick: finish }, 'チェックおわり → はじめる');

    function ttsButtons() {
      ttsRes.replaceChildren(
        h('p', {}, '英語と日本語が聞こえましたか？'),
        h('div', { class: 'row' },
          h('button', { class: `pill ${r.tts === true ? 'sel' : ''}`, onclick: () => { r.tts = true; r.ja = true; ttsButtons(); } }, '両方きこえた'),
          h('button', { class: `pill ${r.tts === true && r.ja === false ? 'sel' : ''}`, onclick: () => { r.tts = true; r.ja = false; set().jaGuide = false; save(); ttsButtons(); } }, '英語だけ'),
          h('button', { class: `pill ${r.tts === false ? 'sel' : ''}`, onclick: () => { r.tts = false; ttsButtons(); } }, 'きこえない')),
        r.tts === false ? h('div', { class: 'note warn' },
          h('p', {}, '・音量、マナーモード（iPhone/iPad の消音スイッチ）を確認して、もう一度ためしてください。'),
          h('p', {}, '・それでも聞こえない場合、このブラウザでは読み上げが使えません。Safari（iPhone/iPad）または Chrome（Android/PC）で開くと動くことが多いです。')) : null,
        r.tts === true && r.ja === false ? h('p', { class: 'note' }, '日本語の案内の声はオフにしました（画面の文字で案内します）。') : null);
    }
    async function playTest() {
      Speech.sfx.unlock();
      await Speech.speak("Hello! I'm Popo. Let's learn English!", { lang: 'en-US', rate: set().rate, pitch: 1.25, voiceURI: set().voiceURI });
      await Speech.speak('こんにちは。 ぼく ぽぽ だよ。', { lang: 'ja-JP', rate: 1.05, pitch: 1.2 });
      ttsButtons();
    }
    async function micTest(btn) {
      Speech.stop();
      btn.disabled = true;
      btn.textContent = '🎤 きいています…「apple」と言ってください';
      const res = await Speech.listen({ timeout: 6000 });
      btn.disabled = false;
      btn.textContent = '🎤 もう一度ためす';
      const ok = Speech.judge('apple', res.alts);
      const msg = {
        'not-allowed': 'マイクの使用が許可されていません。ブラウザのアドレスバー付近や端末の設定で、このサイトのマイクを「許可」にしてください。',
        'service-not-allowed': 'このブラウザ／アプリの中では音声認識が使えないようです。',
        'no-speech': '声が聞き取れませんでした。端末に近づいて、もう一度ためしてください。',
        'audio-capture': 'マイクが見つかりません。',
        network: '音声認識にはインターネット接続が必要です（Chrome など）。接続を確認してください。',
      }[res.error];
      micRes.replaceChildren(
        h('p', {}, `聞き取り結果：${res.alts.length ? res.alts.slice(0, 3).map((a) => `「${a}」`).join(' ') : '（なし）'}`),
        h('p', { class: ok ? 'good' : 'warn' }, ok ? '✅ 判定できました。マイク判定が使えます。' : msg || '⚠ うまく判定できませんでした。もう一度ためすか、マイク判定を使わない設定にしてください。'),
        h('div', { class: 'row' },
          h('button', { class: `pill ${r.mic === true ? 'sel' : ''}`, onclick: () => { r.mic = true; set().mic = true; save(); micRes.querySelectorAll('.pill').forEach((p, i) => p.classList.toggle('sel', i === 0)); } }, 'マイク判定を使う'),
          h('button', { class: `pill ${r.mic === false ? 'sel' : ''}`, onclick: () => { r.mic = false; set().mic = false; save(); micRes.querySelectorAll('.pill').forEach((p, i) => p.classList.toggle('sel', i === 1)); } }, '使わない（「いえた！」ボタンで進む）')));
      if (ok && r.mic == null) { r.mic = true; set().mic = true; save(); micRes.querySelector('.pill').classList.add('sel'); }
    }
    function finish() {
      if (r.mic == null) { r.mic = canMic ? !!set().mic : false; }
      if (!canMic) { r.mic = false; set().mic = false; }
      S.checked = { tts: r.tts, ja: r.ja, mic: r.mic, at: today(), ua: navigator.userAgent.slice(0, 160) };
      save();
      location.hash = '#/';
    }

    const micBtn = h('button', { class: 'check-btn', onclick: (e) => micTest(e.currentTarget) }, '🎤 テスト開始（「apple」と言う）');
    app.replaceChildren(h('div', { class: 'parent' },
      h('div', { class: 'guide' }, popo('idle'), h('div', { class: 'bubble' }, 'はじめに、この たんまつで うごくか たしかめるよ。 おうちの ひとと いっしょに やってね。')),
      h('h1', {}, '端末チェック（おうちの方へ）'),
      h('p', { class: 'lead' }, 'このアプリは、ブラウザの「音声読み上げ」と「音声認識（マイク判定）」を使います。お子さんが使う端末・開き方（museから開く場合はその状態）で確認してください。'),
      h('section', { class: 'panel' },
        h('h2', {}, '1. 音声読み上げ'),
        h('p', { class: 'small' }, `英語の声：${enV ? `${enV.name}（${enV.lang}）` : '見つかりません'} ／ 日本語の声：${jaV ? `${jaV.name}` : '見つかりません'}`),
        !Speech.hasSynth ? h('p', { class: 'warn' }, '⚠ このブラウザは読み上げに対応していません。Safari / Chrome で開いてください。') : null,
        !enV && Speech.hasSynth ? h('p', { class: 'warn' }, '⚠ 英語の声が見つかりません。端末の設定（読み上げ／音声）で英語の音声を追加すると改善することがあります。') : null,
        h('button', { class: 'check-btn', onclick: playTest }, '▶ 音を鳴らす'),
        ttsRes),
      h('section', { class: 'panel' },
        h('h2', {}, '2. マイク判定'),
        canMic
          ? h('div', {}, h('p', { class: 'small' }, 'ボタンを押すとマイクの許可を聞かれることがあります。「許可」を選んで、「apple（アップル）」と言ってください。'), micBtn, micRes)
          : h('div', { class: 'note warn' },
            h('p', {}, 'このブラウザ／アプリの中では音声認識（マイク判定）が使えません。'),
            h('p', {}, 'このままでも使えます：英語を聞いてまねしたあと、大きな「👍 いえた！」ボタンで次へ進む方式になります。'),
            h('p', {}, 'マイク判定を使いたい場合は、iPhone/iPad は Safari、Android/PC は Chrome で開いてみてください。'))),
      h('section', { class: 'panel' },
        h('h2', {}, '3. おわり'),
        h('p', { class: 'small' }, '結果はこの端末に保存されます。あとから「おうちのかたへ」→「端末チェックをやり直す」でもう一度ためせます。'),
        finishBtn)));
    if (r.tts != null) ttsButtons();
  }

  // ---------------- おうちのかたへ（保護者メニュー） ----------------
  function renderParent() {
    Speech.stop();
    document.body.dataset.screen = 'parent';
    const u = unit();
    const days = Object.entries(S.days).filter(([, v]) => v.count).sort((a, b) => (a[0] < b[0] ? 1 : -1));
    const total = days.length;
    let streak = 0;
    for (let d = new Date(); ; d.setDate(d.getDate() - 1)) {
      const k = ymd(d);
      if (S.days[k] && S.days[k].count) streak++;
      else if (k !== today()) break;
      if (streak > 400) break;
    }
    const unitOptions = () => UNIT_DATA.map((x, i) => h('option', { value: i, selected: i === unitNo() ? true : null }, `${x.no}. ${x.icon} ${x.theme}`));
    const practiceSel = h('select', { class: 'sel-unit', 'aria-label': '練習する単元' }, unitOptions());
    const weekSel = h('select', { class: 'sel-unit', 'aria-label': '今週の単元' }, unitOptions());
    const enVoices = Speech.voicesFor('en');
    const voiceSel = h('select', { 'aria-label': '英語の声', onchange: (e) => { set().voiceURI = e.target.value || null; save(); en('Hello! Apple, banana.'); } },
      h('option', { value: '' }, '自動で選ぶ'),
      enVoices.map((v) => h('option', { value: v.voiceURI, selected: v.voiceURI === set().voiceURI ? true : null }, `${v.name}（${v.lang}）`)));

    app.replaceChildren(h('div', { class: 'parent' },
      h('a', { class: 'back', href: '#/' }, '← もどる'),
      h('h1', {}, 'おうちの方へ'),

      h('section', { class: 'panel' },
        h('h2', {}, '学習のきろく'),
        h('div', { class: 'stats' },
          h('div', {}, h('b', {}, `${total}`), h('span', {}, '日 学習')),
          h('div', {}, h('b', {}, `${streak}`), h('span', {}, '日 連続')),
          h('div', {}, h('b', {}, `${Math.round(days.reduce((a, [, v]) => a + v.sec, 0) / 60)}`), h('span', {}, '分 合計'))),
        days.length ? h('ul', { class: 'log' }, days.slice(0, 14).map(([d, v]) =>
          h('li', {}, `${d.slice(5).replace('-', '/')}　${UNIT_DATA[v.unit - 1] ? UNIT_DATA[v.unit - 1].icon + ' ' + UNIT_DATA[v.unit - 1].theme : ''}　${Math.max(1, Math.round(v.sec / 60))}分${v.count > 1 ? `（${v.count}回）` : ''}`)))
          : h('p', { class: 'small' }, 'まだ記録はありません。')),

      h('section', { class: 'panel' },
        h('h2', {}, '部分練習'),
        h('p', { class: 'small' }, '毎日の流れとは別に、単語だけ・英作文だけを練習できます（スタンプは付きません）。'),
        practiceSel,
        h('div', { class: 'row' },
          h('button', { class: 'check-btn', onclick: () => startPractice('words', +practiceSel.value) }, '🔤 単語だけ'),
          h('button', { class: 'check-btn', onclick: () => startPractice('write', +practiceSel.value) }, '✏️ 英作文だけ'),
          h('button', { class: 'check-btn', onclick: () => startPractice('talk', +practiceSel.value) }, '👂 会話だけ'))),

      h('section', { class: 'panel' },
        h('h2', {}, '今週の単元'),
        h('p', { class: 'small' }, `いまは 第${weekIndex() + 1}週：${u.no}. ${u.icon} ${u.theme}。単元は毎週月曜日に自動で1つ進みます（全${N}単元、終わると1から「おさらい」）。`),
        weekSel,
        h('button', {
          class: 'check-btn', onclick: () => {
            const target = +weekSel.value;
            S.unitOffset += target - unitNo();
            save();
            renderParent();
          },
        }, 'この単元に変える'),
        h('details', {}, h('summary', {}, '単元の一覧と内容'),
          h('ol', { class: 'unit-list' }, UNIT_DATA.map((x) => h('li', {},
            h('b', {}, `${x.icon} ${x.theme}`), h('br'),
            h('span', { class: 'small' }, `単語：${x.words.map((w) => w.en).join(', ')}`), h('br'),
            h('span', { class: 'small' }, `会話：${x.talk.map((t) => t.en).join(' / ')}`), h('br'),
            h('span', { class: 'small' }, `英作文：${x.write.map((w) => w.en).join(' / ')}`)))))),

      h('section', { class: 'panel' },
        h('h2', {}, '設定'),
        h('label', { class: 'opt' }, '読み上げの速さ',
          h('select', { onchange: (e) => { set().rate = +e.target.value; save(); en('I like apples.'); } },
            [[0.7, 'とてもゆっくり'], [0.85, 'ゆっくり（おすすめ）'], [1, 'ふつう']].map(([v, l]) => h('option', { value: v, selected: set().rate === v ? true : null }, l)))),
        h('label', { class: 'opt' }, '英語の声', voiceSel),
        h('label', { class: 'opt' }, h('input', { type: 'checkbox', checked: set().jaGuide ? true : null, onchange: (e) => { set().jaGuide = e.target.checked; save(); } }), '日本語の案内を声でも読む'),
        h('label', { class: 'opt' }, h('input', { type: 'checkbox', checked: set().mic ? true : null, disabled: Speech.canListen() ? null : true, onchange: (e) => { set().mic = e.target.checked; if (S.checked) S.checked.mic = e.target.checked; save(); } }),
          Speech.canListen() ? 'マイクで発音を判定する（オフ：「いえた！」ボタンで進む）' : 'マイク判定（このブラウザでは使えません）'),
        h('label', { class: 'opt' }, '目安の時間',
          h('select', { onchange: (e) => { set().goalMin = +e.target.value; save(); } },
            [5, 10, 15].map((v) => h('option', { value: v, selected: set().goalMin === v ? true : null }, `${v}分`))))),

      h('section', { class: 'panel' },
        h('h2', {}, 'その他'),
        h('div', { class: 'row' },
          h('a', { class: 'check-btn', href: '#/check' }, '端末チェックをやり直す'),
          h('button', {
            class: 'check-btn danger', onclick: () => {
              if (!confirm('学習の記録と設定をすべて消して、第1週から始め直します。よろしいですか？')) return;
              localStorage.removeItem(KEY);
              S = load();
              save();
              location.hash = '#/';
            },
          }, '記録を消す')),
        h('p', { class: 'small' }, '記録はこの端末のブラウザの中だけに保存され、どこにも送信されません。マイクの音声はブラウザの音声認識機能に渡されます（Chrome では Google のサーバーで認識されます）。'),
        h('p', { class: 'small' }, '案内役「ぽぽ」と教材はこのアプリのオリジナルです。'))));
  }

  // ---------------- 起動 ----------------
  document.addEventListener('visibilitychange', () => { if (document.hidden) Speech.stop(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  route();
})();
