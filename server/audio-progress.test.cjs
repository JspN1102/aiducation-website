'use strict';
// Run the production player against a controllable media clock, without DOM,
// network, credentials or real-time sleeps.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../maanshan/app.js'), 'utf8');
const playSource = source.slice(source.indexOf('function playSource('), source.indexOf('function shouldTryStaticAudio('));

function fixture(t) {
  const clock = t.mock.timers;
  clock.enable({apis: ['Date', 'setTimeout']});
  const events = [], attempts = [];
  const player = {
    currentTime: 0, duration: 60, ended: false,
    load() {this.currentTime = 0; this.ended = false;},
    play() {attempts.push(this.src); return Promise.resolve();},
    pause() {}, removeAttribute() {}
  };
  const context = {
    sharedAudio: player, finishTransient: null, publishedSpeech: new Map(),
    audioCandidates: url => [{url, route: 'local'}, {url: url + '-copy', route: 'public'}],
    speechResearchContext: {activity: 'challenge'}, activeSpeechButton: null, AUDIO_TRIGGERS: [],
    research: {touch() {}, emit(type, fields) {events.push({type, ...fields});}},
    researchExtra: fn => fn(), rememberRoute() {},
    setTimeout, clearTimeout, performance: {now: () => Date.now()}
  };
  const play = vm.runInNewContext('(' + playSource.trim() + ')', context);
  return {player, play, events, attempts, tick: ms => clock.tick(ms), stop: () => context.finishTransient(false)};
}

test('long playback survives delayed timeupdate and ends successfully', async t => {
  const {player, play, events, tick} = fixture(t);
  const done = play('poem');
  player.onplaying();
  for (const time of [14, 29, 44]) {
    player.currentTime = time; // media moves even when the browser throttles events
    tick(15000);
  }
  assert.equal(events.length, 1);
  player.onended();
  assert.equal(await done, true);
  assert.equal(events[1].result.status, 'completed');
  assert.equal(player.ontimeupdate, null);
  tick(60000);
  assert.equal(events.length, 2);
});

test('silent stall fails once, 15 seconds after the last advance, without replaying', async t => {
  const {player, play, events, attempts, tick} = fixture(t);
  const done = play('poem');
  player.onplaying();
  tick(2000);
  player.currentTime = 2;
  player.ontimeupdate();
  tick(11000);
  player.ontimeupdate(); // a duplicate at the same position cannot extend the limit
  player.onplaying();
  tick(3999);
  assert.equal(events.length, 1);
  tick(1);
  assert.equal(await done, false);
  assert.deepEqual(attempts, ['poem']);
  assert.equal(events[1].error.code, 'audio_unavailable');
  assert.equal(events[1].metrics.playbackMs, 2000);
  tick(60000);
  assert.equal(events.length, 2);
});

test('a silent first route falls back, then buffering can recover', async t => {
  const {player, play, attempts, events, tick} = fixture(t);
  const done = play('line');
  tick(7000);
  player.onwaiting();
  tick(1000);
  assert.deepEqual(attempts, ['line', 'line-copy']);
  tick(14000);
  player.onplaying();
  tick(3000);
  player.currentTime = 3;
  player.onwaiting();
  tick(14000);
  player.onplaying();
  tick(500);
  player.currentTime = 3.5;
  player.ontimeupdate();
  tick(2000);
  player.onended();
  assert.equal(await done, true);
  assert.equal(events[0].metrics.fallbackCount, 1);
  assert.equal(events[1].metrics.playbackMs, 5500);
  assert.equal(events.length, 2);
});

test('a replacement clip and an explicit stop cancel pending watchdogs', async t => {
  const {player, play, events, tick, stop} = fixture(t);
  const first = play('first');
  player.onplaying();
  tick(14000);
  const second = play('second');
  player.onplaying();
  tick(2000);
  stop();
  tick(60000);
  assert.equal(await first, false);
  assert.equal(await second, false);
  assert.deepEqual(events.filter(e => e.type === 'playback_ended').map(e => e.result.status), ['cancelled', 'cancelled']);
  assert.equal(events.some(e => e.error), false);
});
