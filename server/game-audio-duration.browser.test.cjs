'use strict';
// Local fixture with the shipped recital, then a player that stalls or is interrupted.
// Run with node server/game-audio-duration.browser.test.cjs (PLAYWRIGHT_MODULE optional).
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '../maanshan');

(async () => {
  const browser = await chromium.launch({channel: 'msedge', headless: true});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Intercept every request, including pictures that normally have a remote copy.
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.pathname === '/fixture') return route.fulfill({contentType: 'text/html', body: '<main></main>'});
      if (route.request().resourceType() === 'image') return route.fulfill({
        contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>'
      });
      const file = path.resolve(root, '.' + url.pathname);
      const type = {'.mjs': 'text/javascript', '.mp3': 'audio/mpeg'}[path.extname(file)];
      if (!file.startsWith(root + path.sep) || !type || !fs.existsSync(file)) return route.abort();
      return route.fulfill({contentType: type, path: file});
    });
    await page.goto('http://127.0.0.1/fixture');
    await page.evaluate(async () => {
      const {mountPlumThirst} = await import('/poem-games/plum-thirst.mjs');
      const {getRecitationSequence} = await import('/recitation-audio.mjs');
      window.events = [];
      window.mode = 'real';
      window.game = mountPlumThirst(document.querySelector('main'), {
        readOnly: true, reducedMotion: true,
        onResearch: (type, fields) => events.push({type, ...fields}),
        playAudio: async target => {
          if (mode === 'pending') return new Promise(resolve => {window.finish = resolve;});
          const [file] = getRecitationSequence(target.text);
          window.played = new URL(file).pathname;
          const url = URL.createObjectURL(await (await fetch(file)).blob());
          try {
            const audio = window.audio = new Audio(url);
            return await new Promise((resolve, reject) => {
              audio.onended = () => resolve(true);
              audio.onerror = () => reject(new Error('Recital failed to load'));
              audio.play().catch(reject);
            });
          } finally { URL.revokeObjectURL(url); }
        }
      });
    });
    const tap = () => page.evaluate(() => document.querySelector('[data-pt-listen]').click());
    const state = () => page.evaluate(() => ({
      busy: document.querySelector('[data-pt-listen]').getAttribute('aria-disabled') === 'true',
      errors: events.filter(e => e.type === 'error' && e.error?.code === 'audio_unavailable').map(e => e.itemId),
      failure: document.querySelector('.pt-feedback').textContent.includes('未能播放')
    }));
    const clear = {busy: false, errors: [], failure: false};
    await page.locator('[data-pt-listen]').click();
    await page.waitForFunction(() => window.audio?.ended, null, {timeout: 30000});
    assert.equal(await page.evaluate(() => played), '/media/round3-readings-20261030/p22-poem.mp3');
    assert.ok(await page.evaluate(() => audio.currentTime > 18));
    assert.deepEqual(await state(), clear, 'the complete recording ends without a false error');

    await page.clock.install();
    await page.evaluate(() => {window.mode = 'pending';});
    await tap();
    await page.clock.fastForward(24000);
    assert.deepEqual(await state(), {...clear, busy: true}, 'slow loading does not count as failure');
    await page.evaluate(() => finish(null));
    assert.deepEqual(await state(), clear, 'cancellation is silent');
    await tap();
    await page.clock.fastForward(300000);
    assert.deepEqual(await state(), {busy: false, errors: ['game.plum.audio'], failure: true},
      'a player that never answers releases the button and reports one failure');
    await tap();
    await page.evaluate(() => {game.destroy(); finish(false);});
    assert.equal(await page.evaluate(() => events.filter(e => e.error?.code === 'audio_unavailable').length), 1);
    assert.deepEqual(errors, []);
    console.log('PASS: long recital, slow loading, interruption, stalled player and game closure');
  } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode = 1;});
