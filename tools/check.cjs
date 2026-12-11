// 教材データのチェック: node tools/check.cjs
// ・子どもに見せる日本語に漢字が入っていないか
// ・単元ごとの数（会話4・単語6・英作文4）がそろっているか
// ・単語クイズで同じ絵が2つ出ないか、など
const { UNIT_DATA } = require('../js/units.js');

const KANJI = /[一-鿿㐀-䶿]/;
let errors = 0;
const err = (u, msg) => { errors++; console.log(`✗ ${u.no}. ${u.theme}: ${msg}`); };

for (const u of UNIT_DATA) {
  if (KANJI.test(u.theme)) err(u, `テーマに漢字: ${u.theme}`);
  if (u.talk.length !== 4) err(u, `会話が ${u.talk.length} 行`);
  if (u.words.length !== 6) err(u, `単語が ${u.words.length} 個`);
  if (u.write.length !== 4) err(u, `英作文が ${u.write.length} 個`);
  for (const t of u.talk) {
    if (!['p', 'k'].includes(t.who)) err(u, `話す人が不正: ${t.who}`);
    if (KANJI.test(t.ja)) err(u, `会話の日本語に漢字: ${t.ja}`);
  }
  const pics = new Set();
  const ens = new Set();
  for (const w of u.words) {
    if (KANJI.test(w.ja)) err(u, `単語の日本語に漢字: ${w.ja}`);
    if (pics.has(w.pic)) err(u, `同じ絵が2つ: ${w.pic}`);
    if (ens.has(w.en)) err(u, `同じ単語が2つ: ${w.en}`);
    pics.add(w.pic); ens.add(w.en);
  }
  for (const s of u.write) {
    if (KANJI.test(s.ja)) err(u, `英作文の日本語に漢字: ${s.ja}`);
    if (s.tiles.length < 2 || s.tiles.length > 5) err(u, `並べる単語の数: ${s.tiles.join(' ')}`);
    const flat = (x) => x.toLowerCase().replace(/[^a-z']/g, '');
    if (flat(s.tiles.join('')) !== flat(s.en)) err(u, `並べた単語と英文が合わない: ${s.tiles.join(' ')} / ${s.en}`);
  }
}
console.log(errors ? `\n${errors} 件の問題があります` : `OK: ${UNIT_DATA.length} 単元すべて問題なし`);
process.exit(errors ? 1 : 0);
