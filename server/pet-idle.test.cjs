'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {pathToFileURL} = require('node:url');
const {runInNewContext} = require('node:vm');

// Evaluate the garden's actual asset resolver without loading browser-only imports.
const base = pathToFileURL(require.resolve('../maanshan/pet-garden.mjs'));
const source = readFileSync(base, 'utf8');
const catalogue = source.slice(source.indexOf('const V ='), source.indexOf('const scene ='));
const {PETS, art, CLICK_MS} = runInNewContext(catalogue + '\n({PETS, art, CLICK_MS})');
const pets = Object.keys(PETS).filter(id => PETS[id].baby).map(id =>
  ({id, idle: art(id, 'idle'), click: art(id, 'click'), duration: PETS[id].clickMs || CLICK_MS}));

// Read the animation chunks directly so this test needs no image decoder.
function webp(url) {
  const data = readFileSync(new URL(url, base));
  assert.equal(data.toString('ascii', 0, 4), 'RIFF');
  assert.equal(data.toString('ascii', 8, 12), 'WEBP');
  assert.equal(data.readUInt32LE(4) + 8, data.length);
  const frames = [];
  let size, loop;
  for (let i = 12; i < data.length;) {
    const tag = data.toString('ascii', i, i + 4);
    const bytes = data.readUInt32LE(i + 4);
    const chunk = data.subarray(i + 8, i + 8 + bytes);
    assert.equal(chunk.length, bytes);
    if (tag === 'VP8X') size = [chunk.readUIntLE(4, 3) + 1, chunk.readUIntLE(7, 3) + 1];
    if (tag === 'ANIM') loop = chunk.readUInt16LE(4);
    if (tag === 'ANMF') frames.push(chunk.readUIntLE(12, 3));
    i += 8 + bytes + (bytes % 2);
  }
  return {frames, size, loop};
}

test('all 15 pets have distinct idle animations', () => {
  assert.equal(pets.length, 15);
  assert.equal(new Set(pets.map(pet => pet.id)).size, pets.length);
  assert.equal(new Set(pets.map(pet => pet.idle)).size, pets.length);
});

for (const {id, idle, click, duration} of pets) {
  test(id + ' loops without a long hold and keeps the tap canvas', () => {
    assert.ok(idle.includes('/' + id + '-idle-'), idle);
    const {frames, size, loop} = webp(idle);
    assert.equal(loop, 0, 'infinite playback');
    assert.ok(size && frames.length > 1);
    const tap = webp(click);
    assert.deepEqual(size, tap.size);
    assert.equal(duration, tap.frames.reduce((sum, ms) => sum + ms, 0), 'return to idle after one tap cycle');
    for (const ms of frames) assert.ok(ms > 0 && ms <= 200, 'idle frame held for ' + ms + ' ms');
  });
}
