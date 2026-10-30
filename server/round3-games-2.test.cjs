'use strict';
// Round 3 sound-quest games (遊子吟, 贈劉景文, 楓橋夜泊, 金縷衣): every item must point at the right character of
// the poem with its reading in poems-round3.json, answers must be offered, 默書 blanks must hide the poem's own
// character, verse orders must spell the poem, every 想一想 answer gets a reply, and the stage art must be in budget.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const root = path.join(__dirname, '..', 'maanshan');
const games = path.join(root, 'poem-games');
const poems = JSON.parse(fs.readFileSync(path.join(root, 'poems-round3.json'), 'utf8')).poems;
const GAMES = [
 {slug: 'you-zi-yin', id: 20, grade: 2, file: 'stitch-robe', mount: 'mountStitchRobe', defaults: ['flat', 'curl']},
 {slug: 'zeng-liu-jing-wen', id: 21, grade: 3, file: 'fruit-sort', mount: 'mountFruitSort', defaults: ['front', 'back']},
 {slug: 'feng-qiao-ye-bo', id: 16, grade: 4, file: 'bell-tones', mount: 'mountBellTones', defaults: ['t1', 't2', 't3', 't4']},
 {slug: 'jin-lv-yi', id: 15, grade: 3, file: 'flower-pick', mount: 'mountFlowerPick', defaults: []}
];
const ID = /^[a-zA-Z0-9][a-zA-Z0-9._:/-]*$/;
const HAN = /\p{Script=Han}/u;
const bare = text => Array.from(text).filter(ch => HAN.test(ch)).join('');

// Pinyin in poems-round3.json skips punctuation inside a line (遊子吟 has 「，」 mid-line).
function readings(line) {
 const chars = Array.from(line.text);
 let k = 0;
 return chars.map(ch => (HAN.test(ch) ? line.pinyin[k++] : null));
}

for (const game of GAMES) {
 test(`${game.slug}: ${game.file} items match the poem`, async () => {
  const mod = await import(pathToFileURL(path.join(games, `${game.file}.mjs`)).href);
  assert.equal(typeof mod[game.mount], 'function');
  assert.ok(Array.isArray(mod.ITEMS) && mod.ITEMS.length >= 8);
  const poem = poems.find(p => p.slug === game.slug);
  assert.ok(poem, `poem ${game.slug} in poems-round3.json`);
  assert.equal(poem.id, game.id); assert.equal(poem.grade, game.grade);
  const kinds = new Set(mod.ITEMS.map(i => i.blank ? 'blank' : i.kind));
  for (const k of ['blank', 'order', 'think']) assert.ok(kinds.has(k), `${game.slug} has a ${k} round (默書/排句/想一想)`);
  assert.equal(mod.ITEMS.at(-1).kind, 'think', '想一想 is the last round');
  const seen = new Set();
  for (const item of mod.ITEMS) {
   assert.match(item.id, ID);
   assert.ok(!seen.has(item.id), `duplicate id ${item.id}`);
   seen.add(item.id);
   const line = poem.lines.find(l => l.text === item.line);
   assert.ok(line, `${item.id}: line ${item.line} is in the poem`);
   const read = readings(line);
   const offered = (item.options || []).map(o => o.id);
   offered.forEach(id => assert.match(id, ID));
   if (item.kind === 'order') {
    item.answer.forEach(id => assert.ok(offered.includes(id), `${item.id}: ${id} offered`));
    assert.equal(new Set(item.answer).size, item.options.length);
    assert.equal(item.answer.map(id => item.options.find(o => o.id === id).label).join(''), bare(poem.lines.map(l => l.text).join('')), `${item.id}: verses spell the poem`);
    continue;
   }
   if (item.kind === 'think') {
    assert.ok(offered.length >= 2);
    offered.forEach(id => assert.ok(item.replies?.[id], `${item.id}: reply for ${id}`));
    continue;
   }
   if (item.kind === 'sequence') {
    assert.equal(item.answer.length, item.pinyin.length);
    item.pinyin.forEach((p, i) => assert.equal(read[item.from + i], p, `${item.id}[${i}]`));
    item.answer.forEach(a => assert.ok(game.defaults.includes(a), `${item.id}: ${a}`));
    continue;
   }
   if (Number.isInteger(item.index)) {
    assert.ok(read[item.index], `${item.id}: index on a character`);
    if (item.span) assert.ok(read.slice(item.index, item.index + item.span).every(Boolean), `${item.id}: span inside the line`);
   }
   if (item.pinyin) assert.equal(read[item.index], item.pinyin, `${item.id}: ${Array.from(item.line)[item.index]} reads ${item.pinyin}`);
   assert.ok((offered.length ? offered : game.defaults).includes(item.answer), `${item.id}: answer offered`);
   if (item.reveal) assert.equal(item.options.find(o => o.id === item.answer).label, item.pinyin, `${item.id}: right reading shown`);
   if (item.blank) {
    assert.equal(item.options.find(o => o.id === item.answer).label, Array.from(item.line)[item.index], `${item.id}: blank hides the poem's character`);
    assert.equal(new Set(item.options.map(o => o.label)).size, item.options.length);
   }
   if (item.span) assert.ok(!item.options.some(o => o.id === 'right'), `${item.id}: option ids do not leak the answer`);
  }
 });

 test(`${game.slug}: stage art and styles`, () => {
  const art = path.join(root, 'media', game.slug, 'game', 'stage.webp');
  const size = fs.statSync(art).size;
  assert.ok(size > 1000 && size <= 120 * 1024, `${art} is ${size} bytes`);
  assert.equal(fs.readFileSync(art).subarray(8, 12).toString('latin1'), 'WEBP');
  assert.ok(fs.statSync(path.join(games, `${game.file}.css`)).size > 0);
 });
}

test('student text uses 喔, never 哦, and no simplified UI words', () => {
 for (const file of ['sound-quest', ...GAMES.map(g => g.file)]) {
  const src = fs.readFileSync(path.join(games, `${file}.mjs`), 'utf8');
  assert.ok(!src.includes('哦'), `${file}.mjs has 哦`);
  for (const ch of '听读这选声时开发对还过灯钟') assert.ok(!src.includes(ch), `${file}.mjs has simplified ${ch}`);
 }
 assert.ok(fs.statSync(path.join(games, 'sound-quest.css')).size > 0);
});
