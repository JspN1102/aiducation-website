'use strict';
// Round 3 chant-trail games (石灰吟, 長歌行, 勸學, 熟讀精思): the poem text in each game must be the one in
// poems-round3.json, every item must point at the right character with its reading, every answer must be
// offered, and the stage art must be in budget. Quiz (注釋/賞析/想一想), form (默寫字形) and order (按序排句)
// items come from the 教育局 PDF; every game ends with a 想一想 round.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const root = path.join(__dirname, '..', 'maanshan');
const games = path.join(root, 'poem-games');
const poems = JSON.parse(fs.readFileSync(path.join(root, 'poems-round3.json'), 'utf8')).poems;
const GAMES = [
 {slug: 'shi-hui-yin', file: 'limestone', spec: 'LIMESTONE', mount: 'mountLimestone'},
 {slug: 'chang-ge-xing', file: 'morning-dew', spec: 'MORNING_DEW', mount: 'mountMorningDew'},
 {slug: 'quan-xue', file: 'earth-mountain', spec: 'EARTH_MOUNTAIN', mount: 'mountEarthMountain'},
 {slug: 'shu-du-jing-si', file: 'three-arrivals', spec: 'THREE_ARRIVALS', mount: 'mountThreeArrivals'}
];
const ID = /^[a-z0-9][a-z0-9-]*$/;
const HAN = /\p{Script=Han}/u;
const load = file => import(pathToFileURL(path.join(games, `${file}.mjs`)).href);

// Pinyin skips punctuation inside a line (勸學、熟讀精思 have 「，；：」 mid-line).
function readings(line) {
 let k = 0;
 return Array.from(line.text).map(ch => (HAN.test(ch) ? line.pinyin[k++] : null));
}

// Every place the phrase appears in the round's lines, with the readings of its characters.
function occurrences(spec, round, phrase) {
 const found = [];
 for (const n of round.lines) {
  const line = spec.lines[n];
  const chars = Array.from(line.text);
  const read = readings(line);
  const len = Array.from(phrase).length;
  for (let i = 0; i + len <= chars.length; i++) {
   if (chars.slice(i, i + len).join('') === phrase) found.push({n, read: read.slice(i, i + len)});
  }
 }
 return found;
}

for (const game of GAMES) {
 test(`${game.slug}: ${game.file} uses the poem text of poems-round3.json`, async () => {
  const mod = await load(game.file);
  assert.equal(typeof mod[game.mount], 'function');
  const spec = mod[game.spec];
  const poem = poems.find(p => p.slug === game.slug);
  assert.ok(poem, `poem ${game.slug} in poems-round3.json`);
  assert.equal(spec.lines.length, poem.lines.length);
  spec.lines.forEach((line, i) => {
   assert.equal(line.text, poem.lines[i].text, `line ${i}`);
   assert.deepEqual(line.pinyin, poem.lines[i].pinyin, `line ${i} pinyin`);
   assert.equal(line.punctuation, poem.lines[i].punctuation || '', `line ${i} punctuation`);
  });
 });

 test(`${game.slug}: ${game.file} items point at the right readings`, async () => {
  const {toneOf} = await load('chant-trail');
  const spec = (await load(game.file))[game.spec];
  assert.equal(spec.burstAt.length, spec.rounds.length);
  const seen = new Set();
  let total = 0;
  const covered = new Set();
  for (const round of spec.rounds) {
   assert.ok(round.items.length >= 3 && round.items.length <= 6, `${round.name}: 3 to 6 items`);
   round.lines.forEach(n => covered.add(n));
   for (const item of round.items) {
    total++;
    assert.match(item.id, ID);
    assert.ok(!seen.has(item.id), `duplicate id ${item.id}`);
    seen.add(item.id);
    assert.ok(item.tip && item.why && item.focus, `${item.id}: tip, why and focus`);
    if (item.type === 'pause') {
     assert.ok(round.lines.includes(item.line), `${item.id}: line ${item.line} is in the round`);
     assert.ok(spec.lines[item.line].text.includes(item.phrase), `${item.id}: ${item.phrase} is in the line`);
     assert.equal(new Set(item.options).size, item.options.length, `${item.id}: options are unique`);
     item.options.forEach(o => {
      assert.equal(o.replace('／', ''), item.phrase, `${item.id}: ${o}`);
      assert.equal(o.split('／').length, 2, `${item.id}: one pause in ${o}`);
     });
     continue;
    }
    if (item.type === 'order') {
     const lines = item.lines || [item.line];
     lines.forEach(n => assert.ok(round.lines.includes(n), `${item.id}: line ${n} is in the round`));
     const text = lines.map(n => spec.lines[n].text).join('|');
     assert.ok(item.pieces.length >= 3, `${item.id}: at least 3 pieces`);
     let from = 0;
     item.pieces.forEach(piece => {
      const k = text.indexOf(piece, from);
      assert.ok(k >= from, `${item.id}: ${piece} follows in the text`);
      from = k + piece.length;
     });
     continue;
    }
    if (item.type === 'quiz') {
     assert.ok(item.ask && item.options.length >= 3, `${item.id}: question with at least 3 answers`);
     assert.equal(new Set(item.options).size, item.options.length, `${item.id}: options are unique`);
     if (item.any) assert.equal(item.replies.length, item.options.length, `${item.id}: a reply for every answer`);
     (item.lines || (Number.isInteger(item.line) ? [item.line] : [])).forEach(n => assert.ok(spec.lines[n], `${item.id}: line ${n}`));
     if (!item.char) {
      if (item.phrase) assert.ok(occurrences(spec, round, item.phrase).length, `${item.id}: ${item.phrase} is in the round`);
      continue;
     }
    }
    const found = occurrences(spec, round, item.phrase);
    assert.ok(found.length, `${item.id}: ${item.phrase} is in the round's lines`);
    assert.equal(Array.from(item.phrase)[item.at], item.char, `${item.id}: ${item.phrase}[${item.at}] is ${item.char}`);
    found.forEach(({n, read}) => assert.equal(read[item.at], item.pinyin, `${item.id}: ${item.char} reads ${item.pinyin} in line ${n}`));
    if (item.say) {
     assert.ok(item.say.includes(item.char), `${item.id}: ${item.say} contains ${item.char}`);
     assert.ok(round.lines.some(n => spec.lines[n].text.includes(item.say)), `${item.id}: ${item.say} is in the round`);
    }
    if (item.type === 'pick') {
     assert.equal(item.options[0], item.pinyin, `${item.id}: first option is the answer`);
     assert.ok(item.options.length >= 3, `${item.id}: at least 3 options`);
     assert.equal(new Set(item.options).size, item.options.length, `${item.id}: options are unique`);
    } else if (item.type === 'tone') {
     assert.ok([1, 2, 3, 4].includes(toneOf(item.pinyin)), `${item.id}: ${item.pinyin} has a full tone`);
    } else if (item.type === 'spot') {
     const read = found[0].read;
     assert.equal(item.shown.length, read.length, `${item.id}: one pinyin per character`);
     item.shown.forEach((p, i) => (i === item.at
      ? assert.notEqual(p, item.pinyin, `${item.id}: the marked reading is wrong`)
      : assert.equal(p, read[i], `${item.id}: ${item.phrase}[${i}] is shown right`)));
    } else if (item.type === 'form') {
     assert.equal(item.options[0], item.char, `${item.id}: first option is the character`);
     assert.equal(new Set(item.options).size, item.options.length, `${item.id}: options are unique`);
     assert.ok(item.options.length >= 3, `${item.id}: at least 3 options`);
    } else if (item.type !== 'quiz') {
     assert.equal(item.type, 'hear', `${item.id}: known type`);
    }
   }
  }
  assert.ok(total >= 12 && total <= 25, `${game.slug}: ${total} items`);
  assert.equal(covered.size, spec.lines.length, `${game.slug}: rounds cover the poem`);
  // PDF-based parts: word meanings, 默寫 characters, the order of the lines, and 想一想 last.
  const items = spec.rounds.flatMap(r => r.items);
  assert.ok(items.filter(i => i.type === 'quiz' && i.focus === '字詞解釋').length >= 2, `${game.slug}: 注釋 questions`);
  assert.ok(items.filter(i => i.type === 'form').length >= 3, `${game.slug}: 默寫 characters`);
  assert.ok(items.some(i => i.type === 'order'), `${game.slug}: order of the lines`);
  const last = spec.rounds.at(-1);
  assert.equal(last.badge, '想一想');
  assert.ok(last.items.some(i => i.any), `${game.slug}: an open 想一想 question`);
 });

 test(`${game.slug}: stage art and styles`, async () => {
  const spec = (await load(game.file))[game.spec];
  const scenes = new Set([...spec.rounds.map(r => r.scene), spec.finalScene]);
  for (const scene of scenes) {
   assert.match(scene, new RegExp(`^${game.slug}/game/[a-z]+\\.webp$`));
   const art = path.join(root, 'media', scene);
   const size = fs.statSync(art).size;
   assert.ok(size > 1000 && size <= 120 * 1024, `${art} is ${size} bytes`);
   assert.equal(fs.readFileSync(art).subarray(8, 12).toString('latin1'), 'WEBP');
  }
  assert.ok(fs.existsSync(path.join(root, 'media', game.slug, 'game', 'ASSET-SOURCES.md')));
  assert.ok(fs.statSync(path.join(games, `${game.file}.css`)).size > 0);
 });
}

test('student text uses 喔, never 哦, and no simplified UI words', () => {
 for (const file of ['chant-trail', ...GAMES.map(g => g.file)]) {
  const src = fs.readFileSync(path.join(games, `${file}.mjs`), 'utf8');
  assert.ok(!src.includes('哦'), `${file}.mjs has 哦`);
  for (const ch of '听读这选声时开发对还过灯钟关题错爱见') assert.ok(!src.includes(ch), `${file}.mjs has simplified ${ch}`);
 }
 assert.ok(fs.statSync(path.join(games, 'chant-trail.css')).size > 0);
});
