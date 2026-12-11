// 音声まわり：読み上げ（speechSynthesis）、マイク判定（SpeechRecognition）、効果音（WebAudio）
const Speech = (() => {
  const synth = window.speechSynthesis || null;
  const Recog = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let voices = [];
  let keep = null; // Chrome で読み上げ中のオブジェクトが消えないように持っておく

  function loadVoices() { voices = synth ? synth.getVoices() : []; return voices; }
  const ready = new Promise((resolve) => {
    if (!synth) return resolve();
    if (loadVoices().length) return resolve();
    synth.addEventListener?.('voiceschanged', () => { loadVoices(); resolve(); });
    setTimeout(() => { loadVoices(); resolve(); }, 1500);
  });

  // 英語の声の好み（上ほど優先）。見つからなければ en-US → en の順に選ぶ
  const EN_PREF = ['Samantha', 'Google US English', 'Microsoft Jenny', 'Microsoft Aria', 'Karen', 'Moira', 'Daniel', 'Google UK English Female'];
  const JA_PREF = ['Kyoko', 'O-ren', 'Google 日本語', 'Microsoft Nanami', 'Microsoft Haruka'];

  function voicesFor(lang) {
    const base = lang.slice(0, 2);
    return loadVoices().filter((v) => (v.lang || '').replace('_', '-').toLowerCase().startsWith(base));
  }
  function pickVoice(lang, uri) {
    const list = voicesFor(lang);
    if (!list.length) return null;
    if (uri) { const v = list.find((x) => x.voiceURI === uri); if (v) return v; }
    const pref = lang.startsWith('en') ? EN_PREF : JA_PREF;
    for (const name of pref) { const v = list.find((x) => x.name.includes(name)); if (v) return v; }
    const exact = list.filter((x) => x.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
    const pool = exact.length ? exact : list;
    return pool.find((x) => x.localService) || pool[0];
  }

  // 読み上げ。終わったら resolve（onend が来ない端末のために時間でも打ち切る）
  function speak(text, { lang = 'en-US', rate = 0.9, pitch = 1, voiceURI = null } = {}) {
    return new Promise((resolve) => {
      if (!synth || !text) return setTimeout(resolve, 200);
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      const v = pickVoice(lang, voiceURI);
      if (v) u.voice = v;
      u.rate = rate;
      u.pitch = pitch;
      let done = false;
      const finish = () => { if (done) return; done = true; clearTimeout(timer); resolve(); };
      u.onend = finish;
      u.onerror = finish;
      const timer = setTimeout(finish, 2500 + (text.length * 120) / rate);
      keep = u;
      if (synth.speaking || synth.pending) synth.cancel();
      synth.speak(u);
    });
  }
  function stop() { try { synth && synth.cancel(); } catch (e) { /* なにもしない */ } }

  // ---- マイク判定 ----
  let current = null;
  function canListen() { return !!Recog; }

  // 1回きく。{ alts: [聞き取った文字列...], error: null|'no-speech'|'not-allowed'|... }
  function listen({ timeout = 7000 } = {}) {
    return new Promise((resolve) => {
      if (!Recog) return resolve({ alts: [], error: 'unsupported' });
      const r = new Recog();
      r.lang = 'en-US';
      r.interimResults = false;
      r.maxAlternatives = 5;
      r.continuous = false;
      const alts = [];
      let error = null;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        current = null;
        resolve({ alts, error });
      };
      r.onresult = (e) => {
        for (const res of e.results) for (let i = 0; i < res.length; i++) alts.push(res[i].transcript);
      };
      r.onerror = (e) => { error = e.error || 'error'; };
      r.onend = finish;
      const timer = setTimeout(() => { try { r.stop(); } catch (e) { /* */ } setTimeout(finish, 1200); }, timeout);
      current = r;
      try { r.start(); } catch (e) { error = 'start'; finish(); }
    });
  }
  function abortListen() { if (current) { try { current.abort(); } catch (e) { /* */ } } }

  // ---- 判定（子どもの発音なので、かなり甘めにする） ----
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const EXPAND = {
    "i'm": 'i am', "it's": 'it is', "let's": 'let us', "don't": 'do not', "you're": 'you are',
    "what's": 'what is', "how's": 'how is', "here's": 'here is', "can't": 'can not', "that's": 'that is',
  };
  const SKIP = new Set(['a', 'an', 'the']);
  // キャラクターの名前は聞き取りがぶれやすいので、似た聞き取り結果を同じ言葉とみなす
  const ALIAS = { drama: 'daruma', dharma: 'daruma', daroma: 'daruma', darma: 'daruma', karuma: 'daruma' };

  function norm(s) {
    let t = String(s).toLowerCase().replace(/[’‘`]/g, "'");
    t = t.replace(/\d+/g, (d) => (+d <= 12 ? ` ${NUM[+d]} ` : ` ${d} `));
    t = t.replace(/[^a-z' ]+/g, ' ');
    return t.split(/\s+/).filter(Boolean).flatMap((w) => (EXPAND[w] || ALIAS[w] || w.replace(/'/g, '')).split(' '));
  }
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  function sim(a, b) { const L = Math.max(a.length, b.length); return L ? 1 - lev(a, b) / L : 1; }

  // target（正解の英語）と alts（聞き取り結果）を比べて 0〜1 の点数を返す
  function score(target, alts, extra = []) {
    let best = 0;
    const targets = [target, ...extra];
    for (const tg of targets) {
      let tw = norm(tg);
      const content = tw.filter((w) => !SKIP.has(w));
      if (content.length) tw = content;
      const tJoined = tw.join('');
      for (const alt of alts) {
        const aw = norm(alt);
        if (!aw.length) continue;
        let hit = 0;
        for (const w of tw) {
          const need = w.length <= 3 ? 0.66 : 0.6;
          if (aw.some((x) => x === w || sim(x, w) >= need)) hit++;
        }
        const s = Math.max(hit / tw.length, sim(aw.join(''), tJoined));
        if (s > best) best = s;
      }
    }
    return best;
  }
  function judge(target, alts, extra = []) {
    const words = norm(target).filter((w) => !SKIP.has(w)).length;
    return score(target, alts, extra) >= (words <= 2 ? 0.6 : 0.5);
  }

  // ---- 効果音 ----
  let ctx = null;
  function audio() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type = 'sine', vol = 0.18) {
    const c = audio();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    const t = c.currentTime + start;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  const sfx = {
    good() { tone(784, 0, 0.18); tone(1047, 0.12, 0.3); },
    oops() { tone(330, 0, 0.18, 'triangle', 0.15); tone(262, 0.14, 0.25, 'triangle', 0.15); },
    tap() { tone(660, 0, 0.08, 'sine', 0.1); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.35)); },
    unlock() { audio(); },
  };

  return { ready, speak, stop, voicesFor, pickVoice, canListen, listen, abortListen, score, judge, norm, sfx, hasSynth: !!synth };
})();

if (typeof module !== 'undefined') module.exports = { Speech };
