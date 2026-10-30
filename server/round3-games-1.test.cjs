'use strict';
// Round 3 ear games (春曉, 憫農, 小池, 望梅止渴) on ear-core.mjs: every character and every right reading must
// agree with poems-round3.json, wrong readings must really differ, text must stay in common characters, and
// the stage art must be in budget.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const repo = path.join(__dirname, '..');
const root = path.join(repo, 'maanshan');
const games = path.join(root, 'poem-games');
const poems = JSON.parse(fs.readFileSync(path.join(root, 'poems-round3.json'), 'utf8')).poems;
const common = new Set(fs.readFileSync(path.join(repo, 'scripts', 'font-common-chars.txt'), 'utf8').split('\n')
  .filter(line => line && !line.startsWith('#')).join(''));
const GAMES = [
  {slug: 'chun-xiao', file: 'spring-birds', mount: 'mountSpringBirds', config: 'SPRING_BIRDS'},
  {slug: 'min-nong', file: 'rice-bowls', mount: 'mountRiceBowls', config: 'RICE_BOWLS'},
  {slug: 'xiao-chi', file: 'pond-dragonfly', mount: 'mountPondDragonfly', config: 'POND_DRAGONFLY'},
  {slug: 'wang-mei-zhi-ke', file: 'plum-march', mount: 'mountPlumMarch', config: 'PLUM_MARCH'}
];
const HAN = /\p{Script=Han}/u;
// 憫農 has only one 平舌 character (飧), so the brown bowl also takes everyday words; each carries a note.
const EXTRA = {'min-nong': {早: 'zǎo', 草: 'cǎo', 菜: 'cài'}};

// Character -> readings in the poem; pinyin skips punctuation inside a line (望梅止渴 has 「，」 mid-line).
function poemReadings(poem) {
  const map = new Map();
  for (const line of poem.lines) {
    let k = 0;
    for (const ch of line.text) {
      if (!HAN.test(ch)) continue;
      if (!map.has(ch)) map.set(ch, new Set());
      map.get(ch).add(line.pinyin[k++]);
    }
  }
  return map;
}

function lineReadings(line) {
  let k = 0;
  return Array.from(line.text).map(ch => (HAN.test(ch) ? line.pinyin[k++] : null));
}

function strings(value, out = []) {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach(v => strings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach(v => strings(v, out));
  return out;
}

for (const game of GAMES) {
  test(`${game.slug}: ${game.file} exports and readings match the poem`, async () => {
    const mod = await import(pathToFileURL(path.join(games, `${game.file}.mjs`)).href);
    assert.equal(typeof mod[game.mount], 'function');
    const cfg = mod[game.config];
    assert.ok(cfg && Object.isFrozen(cfg));
    const poem = poems.find(p => p.slug === game.slug);
    assert.ok(poem, `poem ${game.slug} in poems-round3.json`);
    const reads = poemReadings(poem);
    assert.deepEqual(cfg.lines, poem.lines.map(l => l.text));

    const targets = new Set((cfg.targets || []).map(t => t.id));
    for (const t of cfg.targets || []) {
      if (reads.has(t.example.char)) assert.ok(reads.get(t.example.char).has(t.example.pinyin), `example ${t.example.char}`);
    }
    for (const item of cfg.items || []) {
      const extra = (EXTRA[game.slug] || {})[item.char];
      if (extra) {
        assert.equal(item.pinyin, extra, `${item.char} reads ${extra}`);
        assert.ok(item.note && common.has(item.char), `${item.char} is common and explained`);
        assert.ok(targets.has(item.target));
        continue;
      }
      assert.ok(reads.has(item.char), `${item.char} is in the poem`);
      assert.ok(reads.get(item.char).has(item.pinyin), `${item.char} reads ${item.pinyin}`);
      assert.ok(targets.has(item.target), `${item.char} goes to ${item.target}`);
    }
    if (cfg.items) assert.ok(cfg.items.length >= 8);

    assert.ok(cfg.picks.length >= 2);
    for (const pick of cfg.picks) {
      const line = poem.lines.find(l => l.text === pick.line);
      assert.ok(line, `${pick.word}: line ${pick.line}`);
      const at = Array.from(line.text).join('').indexOf(pick.word);
      assert.ok(at >= 0, `${pick.word} is in ${pick.line}`);
      const want = lineReadings(line).slice(at, at + pick.word.length).join(' ');
      const right = pick.choices[pick.answer];
      assert.equal(right.char, pick.word);
      assert.equal(right.pinyin, want, `${pick.word} reads ${want}`);
      assert.ok(pick.word.includes(pick.focus));
      pick.choices.forEach((c, i) => { if (i !== pick.answer) assert.notEqual(c.pinyin, want, `${pick.word}: wrong reading differs`); });
    }
  });

  // The 教育局 parts: 注釋 words, 默書 (lines in order, look-alike characters) and the 想一想 question.
  test(`${game.slug}: 注釋, 默書 and 想一想 parts fit the poem`, async () => {
    const mod = await import(pathToFileURL(path.join(games, `${game.file}.mjs`)).href);
    const cfg = mod[game.config];
    const poem = poems.find(p => p.slug === game.slug);
    const texts = poem.lines.map(l => l.text);
    assert.ok(cfg.meanings.length >= 2);
    for (const m of cfg.meanings) {
      assert.ok(m.choices.length >= 2 && new Set(m.choices).size === m.choices.length, `${m.word}: distinct meanings`);
      assert.ok(Number.isInteger(m.answer) && m.choices[m.answer], `${m.word}: answer`);
      assert.ok(m.explain && m.task, `${m.word}: explained`);
      if (!m.line) continue;
      const line = poem.lines.find(l => l.text === m.line);
      assert.ok(line, `${m.word}: line ${m.line}`);
      const at = line.text.indexOf(m.word);
      assert.ok(at >= 0, `${m.word} is in ${m.line}`);
      assert.equal(m.pinyin, lineReadings(line).slice(at, at + m.word.length).join(' '), `${m.word} pinyin`);
    }
    assert.equal(cfg.sequence, true);
    assert.deepEqual(cfg.lines, texts);
    assert.ok(cfg.glyphs.length >= 2);
    for (const g of cfg.glyphs) {
      assert.ok(texts.includes(g.line), `glyph line ${g.line}`);
      const shown = g.text || g.line;
      assert.ok(g.line.includes(shown), `${shown} is part of ${g.line}`);
      assert.equal(Array.from(shown)[g.index], g.choices[g.answer], `${shown}[${g.index}]`);
      assert.equal(new Set(g.choices).size, g.choices.length);
      g.choices.forEach(ch => assert.ok(ch.length === 1 && (common.has(ch) || g.line.includes(ch)), `${ch} is a common character`));
      assert.ok(g.explain);
    }
    assert.ok(cfg.think && cfg.think.task && cfg.think.choices.length >= 2);
    cfg.think.choices.forEach(c => assert.ok(c.text && c.reply, `think: ${c.text} has a reply`));
    for (const key of ['meaning', 'order', 'orderDone', 'glyph']) assert.ok(cfg.say[key], `say.${key}`);
  });

  test(`${game.slug}: text is Traditional, uses 喔 and common characters`, async () => {
    const mod = await import(pathToFileURL(path.join(games, `${game.file}.mjs`)).href);
    const cfg = mod[game.config];
    const poemChars = new Set(poems.find(p => p.slug === game.slug).lines.map(l => l.text).join(''));
    const src = fs.readFileSync(path.join(games, `${game.file}.mjs`), 'utf8');
    const text = strings(cfg).join('') + src;
    assert.ok(!text.includes('哦'), `${game.file} has 哦`);
    for (const ch of '听读这选声时开发对还过鸟树叶风') assert.ok(!text.includes(ch), `${game.file} has simplified ${ch}`);
    const rare = [...new Set([...text].filter(ch => HAN.test(ch) && !poemChars.has(ch) && !common.has(ch)))];
    assert.deepEqual(rare, [], `${game.file} uses uncommon ${rare.join('')}`);
  });

  test(`${game.slug}: game art exists, is webp and within 120KB`, async () => {
    const mod = await import(pathToFileURL(path.join(games, `${game.file}.mjs`)).href);
    const art = strings(mod[game.config]).filter(s => s.endsWith('.webp'));
    assert.ok(art.length >= 4);
    for (const rel of new Set(art)) {
      assert.ok(rel.startsWith(`${game.slug}/game/`), rel);
      const file = path.join(root, 'media', rel);
      const size = fs.statSync(file).size;
      assert.ok(size > 1000 && size <= 120 * 1024, `${rel} is ${size} bytes`);
      assert.equal(fs.readFileSync(file).subarray(8, 12).toString('latin1'), 'WEBP');
    }
    assert.ok(fs.statSync(path.join(games, `${game.file}.css`)).size > 0);
  });
}

test('ear-core exports the shared mount and its styles exist', async () => {
  const core = await import(pathToFileURL(path.join(games, 'ear-core.mjs')).href);
  assert.equal(typeof core.mountEarGame, 'function');
  assert.equal(typeof core.toneSVG, 'function');
  const src = fs.readFileSync(path.join(games, 'ear-core.mjs'), 'utf8');
  assert.ok(!src.includes('哦'));
  for (const ch of '听读这选声时开发对还过题') assert.ok(!src.includes(ch), `ear-core has simplified ${ch}`);
  const rare = [...new Set([...src].filter(ch => HAN.test(ch) && !common.has(ch)))];
  assert.deepEqual(rare, [], `ear-core uses uncommon ${rare.join('')}`);
  assert.ok(fs.statSync(path.join(games, 'ear-core.css')).size > 0);
});
