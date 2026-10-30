'use strict';
// Round 3 microgames (poems 13-24), one module per poem: each exports a frozen config and a mount function,
// keeps its text in traditional common characters, and keeps its art in budget.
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
const HAN = /\p{Script=Han}/u;
const GAMES = [
  ['chun-xiao', 'tone-branch', 'mountToneBranch', 'TONE_BRANCH'],
  ['min-nong', 'rice-sweat', 'mountRiceSweat', 'RICE_SWEAT'],
  ['xiao-chi', 'spring-pond', 'mountSpringPond', 'SPRING_POND'],
  ['you-zi-yin', 'needle-thread', 'mountNeedleThread', 'NEEDLE_THREAD'],
  ['jin-lv-yi', 'golden-scale', 'mountGoldenScale', 'GOLDEN_SCALE'],
  ['zeng-liu-jing-wen', 'season-dial', 'mountSeasonDial', 'SEASON_DIAL'],
  ['feng-qiao-ye-bo', 'night-bell', 'mountNightBell', 'NIGHT_BELL'],
  ['wang-mei-zhi-ke', 'plum-thirst', 'mountPlumThirst', 'PLUM_THIRST'],
  ['shi-hui-yin', 'lime-kiln', 'mountLimeKiln', 'LIME_KILN'],
  ['chang-ge-xing', 'east-river', 'mountEastRiver', 'EAST_RIVER'],
  ['quan-xue', 'steady-steps', 'mountSteadySteps', 'STEADY_STEPS'],
  ['shu-du-jing-si', 'study-desk', 'mountStudyDesk', 'STUDY_DESK']
];

test('index.mjs loads every round 3 poem from its own module', () => {
  const index = fs.readFileSync(path.join(games, 'index.mjs'), 'utf8');
  for (const [slug, file, mount] of GAMES) {
    assert.ok(index.includes(`'${slug}':()=>import('./${file}.mjs?v=`) && index.includes(`.then(m=>m.${mount})`), slug);
  }
  assert.equal(new Set(GAMES.map(g => g[1])).size, GAMES.length);
});

for (const [slug, file, mount, config] of GAMES) {
  test(`${slug}: ${file} text and art`, async () => {
    const mod = await import(pathToFileURL(path.join(games, `${file}.mjs`)).href);
    assert.equal(typeof mod[mount], 'function');
    assert.ok(mod[config] && Object.isFrozen(mod[config]));
    const poem = poems.find(p => p.slug === slug);
    assert.ok(poem);
    const poemChars = new Set([poem.title, poem.author, ...poem.lines.map(l => l.text)].join(''));
    const src = fs.readFileSync(path.join(games, `${file}.mjs`), 'utf8');
    const css = fs.readFileSync(path.join(games, `${file}.css`), 'utf8');
    assert.ok(!src.includes('哦'), 'use 喔');
    for (const ch of '听读这选声时开发对还过鸟树叶风') assert.ok(!src.includes(ch), `simplified ${ch}`);
    const rare = [...new Set([...src].filter(ch => HAN.test(ch) && !poemChars.has(ch) && !common.has(ch)))];
    assert.deepEqual(rare, [], 'characters outside the poem and the font subset');
    assert.ok(css.includes('.poem-'), 'css is scoped under .poem-*');
    const art = new Set([...src.matchAll(/['"`]((?:[a-z-]+\/)?game\/[A-Za-z0-9._-]+\.webp)/g)].map(m => m[1]));
    for (const rel of art) {
      const f = path.join(root, 'media', rel.startsWith('game/') ? `${slug}/${rel}` : rel);
      assert.ok(fs.existsSync(f), `${rel} exists`);
      const size = fs.statSync(f).size;
      assert.ok(size > 1000 && size <= 120 * 1024, `${rel} is ${size} bytes`);
    }
  });
}
