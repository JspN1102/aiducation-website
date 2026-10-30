import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

// Shared frame of the round-3 reading trails for grades 5–6 (石灰吟, 長歌行, 勸學, 熟讀精思).
// A trail is a few rounds, one painting each, built from the EDB 誦讀材料: how the text is read
// (平/翹舌, 前/後鼻音, n/l, tone, 輕聲, 一/不變調, 多音字, 通假, 句讀停頓), what the 注釋 say,
// how the characters are written for 默書, and a last round from 賞析重點、跟進活動、想一想.
// Question kinds:
//   pick  – the phrase is shown with one character marked; choose its pinyin.
//   tone  – a character is heard; choose its tone.
//   hear  – a character is heard; tap it in the phrase.
//   spot  – the phrase carries pinyin and one syllable is wrong; tap it (「不可誤一字」).
//   pause – choose where the phrase pauses when read aloud.
//   quiz  – a question with written answers (注釋、賞析); with `any` every answer is welcome and
//           gets its own reply (想一想).
//   form  – 默寫: the phrase has a gap; choose the right character among look-alikes.
//   order – tap the pieces of the text in order (默書 the sentence order).
// A round ends with the official reading of its lines. Speech is always a recording:
// {text} resolves to the official reading, {char,pinyin} to a pre-recorded character.
// The poem module supplies the questions and an overlay on its paintings; the overlay's
// update() is told the round, the progress and each correct answer.
export const media = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
export const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const TONE_PATH = {1:'M6 9H42', 2:'M6 33L42 9', 3:'M6 17L22 35L42 11', 4:'M6 9L42 35'};
const TONE_NAME = {1:'第一聲', 2:'第二聲', 3:'第三聲', 4:'第四聲'};
const toneSVG = n => `<svg class="gt-tone-mark" viewBox="0 0 48 44" aria-hidden="true" focusable="false"><path d="${TONE_PATH[n]}"/></svg>`;
export const toneOf = pinyin => /[āēīōūǖ]/.test(pinyin) ? 1 : /[áéíóúǘ]/.test(pinyin) ? 2 : /[ǎěǐǒǔǚ]/.test(pinyin) ? 3 : /[àèìòùǜ]/.test(pinyin) ? 4 : 0;
const LISTEN_FIRST = '先按「聽一聽」。';
const PRAISE = ['答對了！', '讀得真準！', '好耳朵！', '真棒！', '對喔！'];
const COMBO = {3: '連對三題，好厲害！', 5: '連對五題！越讀越準了。', 8: '連對八題！真是讀書小能手。'};
const ASK = {
  pick: char => `「${char}」在這裏怎樣讀？`,
  tone: () => '聽一聽，這個字讀第幾聲？',
  hear: () => '聽一聽，讀的是哪一個字？點一點。',
  spot: () => '不可誤一字！哪一個拼音標錯了？點一點。',
  pause: () => '朗讀時，在哪裏停一停最好？',
  form: () => '默寫時，空格裏該寫哪個字？',
  order: () => '按原文的次序，一句一句點出來。'
};
const TEXT_OPTIONS = new Set(['pick', 'pause', 'quiz', 'form']);
// Options keep a fixed, mixed order per question, so a saved round looks the same when reopened.
const order = (id, n) => {
  let seed = [...id].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 2147483647, 7) || 7;
  const list = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {seed = seed * 16807 % 2147483647;const j = seed % (i + 1);[list[i], list[j]] = [list[j], list[i]];}
  return list;
};
const mixed = (id, n) => {const list = order(id, n);return list.every((k, i) => k === i) ? [...list.slice(1), list[0]] : list;};

export function mountChantTrail(holder, options = {}, spec) {
  const {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = options;
  const doc = holder.ownerDocument, view = doc.defaultView, abort = new view.AbortController(), signal = abort.signal, timers = new Set();
  const loadImages = createGameImageLoader({signal});
  const rounds = spec.rounds, items = rounds.flatMap((round, r) => round.items.map(item => ({...item, round: r}))), total = items.length;
  const firstOf = r => items.findIndex(item => item.round === r);
  const raw = initialState && typeof initialState === 'object' && !Array.isArray(initialState) ? initialState : {};
  // at = questions solved in order; between rounds the finished round's reading is shown.
  // A saved last answer is asked again until the app confirms the trail (gameCompleted).
  let at = 0, between = false, best = 0;
  if (readOnly || raw.gameCompleted === true) at = total;
  else if (raw.version === 1 && Number.isInteger(raw.at)) {
    at = Math.max(0, Math.min(total - 1, raw.at));
    between = raw.between === true && at > 0 && items[at - 1].round !== items[at].round;
    best = Number.isInteger(raw.best) ? Math.max(0, Math.min(total, raw.best)) : 0;
  }
  let reported = at === total, dead = false, ready = false, loadId = 0, solvedNow = false, wrong = new Set(), combo = 0, speaking = false, audioGen = 0, audioContext = null, noise = null, heard = false, readingLine = -1, misses = 0, placed = [], chosen = null;
  const research = createProcessResearch(onResearch, {prefix: spec.prefix, alive: () => !dead && !readOnly});
  const scenes = [...new Set([...rounds.map(round => round.scene), spec.finalScene])];
  const root = doc.createElement('section');
  root.className = `poem-trail-game ${spec.className || ''}${reducedMotion ? ' is-reduced' : ''}${readOnly ? ' is-readonly' : ''}`;
  root.setAttribute('aria-label', spec.title);
  root.innerHTML = `<div class="gt-layout">
    <div class="gt-stage" aria-busy="true">
      ${scenes.map(path => `<img class="gt-scene" data-gt-scene="${esc(path)}" alt="" width="1536" height="1024" draggable="false" decoding="async">`).join('')}
      <div class="gt-overlay" aria-hidden="true">${spec.overlay?.html || ''}</div>
      <div class="gt-burst" aria-hidden="true"></div>
      <span class="gt-badge"></span>
      <div class="gt-loading" role="status"><span>畫卷正在展開…</span><button type="button" data-gt-retry hidden>再試一次</button></div>
    </div>
    <div class="gt-panel">
      <header class="gt-head"><div><span class="gt-eyebrow">${esc(spec.title)}</span><h3 class="gt-round-name"></h3></div><span class="gt-chip"></span></header>
      <div class="gt-steps" aria-hidden="true">${items.map(() => '<i></i>').join('')}</div>
      <div class="gt-card"></div>
      <p class="gt-feedback" role="status" aria-live="polite"></p>
    </div>
  </div>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], stageEl = q('.gt-stage'), card = q('.gt-card');
  const later = (fn, ms) => {const id = view.setTimeout(() => {timers.delete(id);if (!dead) fn();}, ms);timers.add(id);return id;};
  const tell = text => {if (!dead) q('.gt-feedback').textContent = text;};
  const state = () => ({version: 1, at, between, best, solved: at});
  const save = () => {if (!readOnly && !dead) onState?.(state());};
  const progress = () => {if (!readOnly && !dead) onProgress?.({completed: at, total});};
  // After a correct answer `at` has moved on, but the solved question stays on screen until 下一題.
  const finished = () => at === total && !solvedNow && !between;
  const roundNow = () => solvedNow || between ? items[at - 1].round : at === total ? rounds.length : items[at].round;
  const live = () => ready && !dead && !readOnly;
  const overlay = () => {
    const r = roundNow(), inRound = r < rounds.length ? items.filter((item, i) => item.round === r && i < at).length : 0;
    // The overlays have four stages (0–3); longer rounds pass through them proportionally.
    const roundTotal = rounds[r]?.items.length || 0;
    root.dataset.step = String(roundTotal > 3 ? Math.min(3, Math.ceil(inRound * 3 / roundTotal)) : inRound);root.dataset.solved = String(at);
    try {spec.overlay?.update?.(root, {round: r, inRound, roundTotal: rounds[r]?.items.length || 0, solved: at, total, combo, between, done: finished()});} catch {}
  };

  // Sound: tiny WebAudio cues for taps (silent on a muted iPad, which is fine) and recorded speech.
  function ac() {audioContext ??= new (view.AudioContext || view.webkitAudioContext)();if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});return audioContext;}
  function chime(freqs, {gap = .09, peak = .08, len = .7, type = 'sine'} = {}) {
    try {const c = ac(), t0 = c.currentTime;freqs.forEach((f, k) => {const o = c.createOscillator(), g = c.createGain(), t = t0 + k * gap;o.type = type;o.frequency.setValueAtTime(f, t);g.gain.setValueAtTime(.0001, t);g.gain.exponentialRampToValueAtTime(peak, t + .012);g.gain.exponentialRampToValueAtTime(.0001, t + len);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t + len + .05);});} catch {}
  }
  function hiss({from = 400, to = 1400, len = .6, peak = .06, q: Q = .8} = {}) {
    try {
      const c = ac(), t = c.currentTime;
      if (!noise) {noise = c.createBuffer(1, c.sampleRate, c.sampleRate);const d = noise.getChannelData(0);for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;}
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();s.buffer = noise;f.type = 'bandpass';f.Q.value = Q;
      f.frequency.setValueAtTime(from, t);f.frequency.exponentialRampToValueAtTime(to, t + len * .6);
      g.gain.setValueAtTime(.0001, t);g.gain.exponentialRampToValueAtTime(peak, t + .02);g.gain.exponentialRampToValueAtTime(.0001, t + len);
      s.connect(f);f.connect(g);g.connect(c.destination);s.start(t);s.stop(t + len + .05);
    } catch {}
  }
  const cue = {
    chime: () => chime([784, 1046.5, 1318.5], {gap: .08}),
    hammer: () => {hiss({from: 1800, to: 500, len: .22, peak: .12, q: 1.4});chime([196, 147], {gap: .03, peak: .09, len: .35, type: 'triangle'});},
    fire: () => {hiss({from: 300, to: 900, len: .9, peak: .07});chime([523.25, 659.25], {gap: .1, peak: .05});},
    drop: () => chime([1318.5, 1760, 2093], {gap: .07, peak: .06, len: .5}),
    earth: () => {hiss({from: 200, to: 420, len: .3, peak: .09, q: .6});chime([262, 392], {gap: .06, peak: .06, len: .4, type: 'triangle'});},
    lamp: () => chime([659.25, 987.77, 1318.5], {gap: .12, peak: .06, len: 1.1})
  };
  const hit = () => (cue[spec.sound] || cue.chime)();
  async function speak(target) {
    let ok = false, timer = 0;
    try {ok = await Promise.race([Promise.resolve().then(() => playAudio?.(target)), new Promise(r => {timer = later(() => r(false), 15000);})]);}
    catch {ok = false;} finally {view.clearTimeout(timer);timers.delete(timer);}
    return ok;
  }
  // true: played; false: could not play; null: cut off by a newer clip, a page change or the game closing.
  async function say(targets, step, {lines = null} = {}) {
    if (dead || typeof playAudio !== 'function') return false;
    const gen = ++audioGen;speaking = true;render();
    let ok = false;
    for (let k = 0; k < targets.length; k++) {
      readingLine = lines ? lines[k] : -1;if (lines) paintReading();
      ok = await speak(targets[k]);if (dead || gen !== audioGen) return null;
      if (ok !== true) break;
    }
    speaking = false;readingLine = -1;if (lines) paintReading();render();
    if (ok === false) research.error(step, 'audio_unavailable');
    return ok;
  }
  // 輕聲 and 變調 only sound right inside their words, so such questions play the word (item.say).
  const charTarget = item => item.say ? {text: item.say} : {char: item.char, pinyin: item.pinyin};
  const lineTarget = n => ({text: spec.lines[n].text});
  // What a question plays: its character or word, or the lines it is about; null when it has no sound.
  const itemTargets = item => {
    if (item.type === 'pause') return [lineTarget(item.line)];
    if (item.type === 'order' || (item.type === 'quiz' && !item.char)) {
      const lines = item.lines || (Number.isInteger(item.line) ? [item.line] : null);
      return lines ? lines.map(lineTarget) : null;
    }
    return [charTarget(item)];
  };
  const rightOf = (item, value) => String(item.type === 'tone' ? toneOf(item.pinyin) : item.type === 'hear' || item.type === 'spot' ? item.at : item.type === 'quiz' && item.any ? value : 0);

  // Rendering: the stage shows the round's painting; the card holds the question or the round's reading.
  function sceneFor() {return finished() ? spec.finalScene : rounds[roundNow()].scene;}
  function paintStage() {
    const path = sceneFor(), r = roundNow();
    all('.gt-scene').forEach(img => {const on = img.dataset.gtScene === path;img.classList.toggle('is-on', on);img.alt = on ? (finished() ? spec.finalAlt : rounds[r].alt) || '' : '';});
    root.dataset.round = String(r);root.classList.toggle('is-done', finished());root.classList.toggle('is-between', between);
    const badge = q('.gt-badge');badge.textContent = finished() ? spec.finalBadge || '完成' : rounds[r].badge || `第${'一二三四五六七'[r]}關`;
    overlay();
  }
  function paintHead() {
    const r = roundNow();
    q('.gt-round-name').textContent = finished() ? spec.finalTitle : rounds[r].name;
    const chip = q('.gt-chip'), n = Math.min(at + (solvedNow || between ? 0 : 1), total);
    chip.textContent = `${finished() ? total : n} / ${total}`;
    chip.setAttribute('aria-label', finished() ? `${total}題全部完成` : `第${n}題，共${total}題`);
    all('.gt-steps i').forEach((dot, i) => {dot.className = i < at ? 'is-done' : i === at && !between && !solvedNow ? 'is-now' : '';});
  }
  const pinyinLine = (n, cls = '') => {
    const line = spec.lines[n], chars = Array.from(line.text + (line.punctuation || ''));let k = 0;
    return `<p class="gt-reading ${cls}" data-gt-line="${n}">${chars.map(c => /\p{Script=Han}/u.test(c) ? `<ruby>${esc(c)}<rt>${esc(line.pinyin[k++] || '')}</rt></ruby>` : `<span class="gt-punct">${esc(c)}</span>`).join('')}</p>`;
  };
  // Long readings scroll inside their box; the line being read is kept in view.
  function paintReading() {
    all('[data-gt-line]').forEach(p => p.classList.toggle('is-reading', +p.dataset.gtLine === readingLine));
    const box = q('.gt-readings'), line = q('.gt-reading.is-reading');
    if (box && line && box.scrollHeight > box.clientHeight + 1 && (line.offsetTop < box.scrollTop || line.offsetTop + line.offsetHeight > box.scrollTop + box.clientHeight)) {
      box.scrollTo({top: Math.max(0, line.offsetTop - 4), behavior: reducedMotion ? 'auto' : 'smooth'});
    }
  }
  const listenButton = (label, kind = '') => `<button type="button" class="gt-listen ${kind}" data-gt-listen>${EAR}<span>${label}</span></button>`;
  function questionHTML(item) {
    const chars = item.phrase ? Array.from(item.phrase) : [], mark = item.type === 'pick' || item.type === 'tone' || item.type === 'quiz';
    const phrase = item.type === 'pause' || item.type === 'order' || !chars.length ? '' : `<p class="gt-phrase is-${item.type}" lang="zh-Hant">${chars.map((c, i) => {
      if (item.type === 'hear') return `<button type="button" class="gt-char" data-gt-char="${i}">${esc(c)}</button>`;
      if (item.type === 'spot') return `<button type="button" class="gt-char has-pinyin" data-gt-char="${i}"><ruby>${esc(c)}<rt>${esc(item.shown[i])}</rt></ruby></button>`;
      if (item.type === 'form' && i === item.at) return '<span class="gt-char is-blank" data-gt-blank aria-label="空格"></span>';
      return `<span class="gt-char${mark && i === item.at ? ' is-target' : ''}">${esc(c)}</span>`;
    }).join('')}</p>`;
    let choices = '';
    if (TEXT_OPTIONS.has(item.type)) {
      const opts = item.options;
      choices = `<div class="gt-options is-${item.type}${item.type === 'quiz' && opts.some(o => o.length > 6) ? ' is-long' : ''}" role="group" aria-label="選一個答案">${order(item.id, opts.length).map(k => `<button type="button" class="gt-option" data-gt-option="${k}"${item.type === 'pick' ? ' lang="zh-Latn-pinyin"' : ''}>${item.type === 'pause' ? opts[k].split('／').map(part => `<span>${esc(part)}</span>`).join('<i class="gt-slash" aria-label="停頓">／</i>') : esc(opts[k])}</button>`).join('')}</div>`;
    } else if (item.type === 'tone') {
      choices = `<div class="gt-options is-tone" role="group" aria-label="選聲調">${[1, 2, 3, 4].map(n => `<button type="button" class="gt-option" data-gt-option="${n}">${toneSVG(n)}<span>${TONE_NAME[n]}</span></button>`).join('')}</div>`;
    } else if (item.type === 'order') {
      // Placed pieces stay where they are and show their number, so the card never grows.
      choices = `<div class="gt-options is-order" role="group" aria-label="按次序點">${mixed(item.id, item.pieces.length).map(k => `<button type="button" class="gt-option" data-gt-piece="${k}"><b aria-hidden="true"></b><span>${esc(item.pieces[k])}</span></button>`).join('')}</div>`;
    }
    const heardFirst = item.type === 'tone' || item.type === 'hear';
    const lineSound = item.type === 'pause' || item.type === 'order' || (item.type === 'quiz' && !item.char);
    const listen = !itemTargets(item) ? '' : lineSound ? listenButton('聽朗讀', 'is-hint') : listenButton(heardFirst ? '聽一聽' : '聽讀音', heardFirst ? 'is-main' : 'is-hint');
    return `<p class="gt-ask">${esc(item.ask || ASK[item.type](chars[item.at]))}</p>${phrase}${choices}
      <div class="gt-actions">${listen}<span class="gt-combo" aria-live="off"></span><button type="button" class="gt-next" data-gt-next hidden>下一題 <span aria-hidden="true">→</span></button></div>`;
  }
  function roundEndHTML(r) {
    const round = rounds[r];
    return `<p class="gt-ask">${esc(round.done)}</p><div class="gt-readings${round.lines.reduce((sum, n) => sum + Array.from(spec.lines[n].text).length, 0) > 24 ? ' is-long' : ''}">${round.lines.map(n => pinyinLine(n)).join('')}</div>
      <div class="gt-actions">${listenButton(round.lines.length > 1 ? '聽這幾句' : '聽這一句', 'is-main')}<button type="button" class="gt-next" data-gt-next>${r + 1 < rounds.length ? '下一關' : '看看結果'} <span aria-hidden="true">→</span></button></div>`;
  }
  function doneHTML() {
    return `<p class="gt-ask gt-final">${esc(spec.finalText)}</p>${best ? `<p class="gt-best">最多連對 <b>${best}</b> 題</p>` : ''}
      <div class="gt-actions">${listenButton(spec.wholeLabel || '聽全文', 'is-main')}${readOnly ? '' : '<button type="button" class="gt-next is-replay" data-gt-replay>再玩一次</button>'}</div>`;
  }
  let cardKey = '';
  function render() {
    paintStage();paintHead();
    const key = solvedNow ? cardKey : finished() ? 'done' : between ? `end${items[at - 1].round}` : `q${at}`;
    if (cardKey !== key) {
      cardKey = key;wrong = new Set();solvedNow = false;heard = false;misses = 0;placed = [];chosen = null;
      card.dataset.kind = finished() ? 'done' : between ? 'end' : items[at].type;
      card.innerHTML = finished() ? doneHTML() : between ? roundEndHTML(items[at - 1].round) : questionHTML(items[at]);
      paintReading();
    }
    const listen = q('[data-gt-listen]');
    if (listen) {listen.disabled = !ready || speaking;listen.setAttribute('aria-busy', String(speaking));}
    const asking = !between && (solvedNow || at < total), item = asking ? items[solvedNow ? at - 1 : at] : null;
    all('[data-gt-option],[data-gt-char]').forEach(button => {
      const value = button.dataset.gtOption ?? button.dataset.gtChar;
      const right = item && (item.type === 'quiz' && item.any ? value === chosen : rightOf(item, value) === value);
      button.classList.toggle('is-wrong', wrong.has(value));button.classList.toggle('is-right', solvedNow && right);
      button.disabled = !live() || solvedNow || wrong.has(value) || ((item?.type === 'tone' || item?.type === 'hear') && !heard && typeof playAudio === 'function');
    });
    all('[data-gt-piece]').forEach(button => {
      const rank = placed.indexOf(+button.dataset.gtPiece);
      button.classList.toggle('is-placed', rank >= 0);button.disabled = !live() || solvedNow || rank >= 0;
      button.querySelector('b').textContent = rank >= 0 ? String(rank + 1) : '';
    });
    const next = q('[data-gt-next]');if (next && asking) next.hidden = !solvedNow;
    if (next && !asking) next.disabled = !ready;
    const replay = q('[data-gt-replay]');if (replay) replay.disabled = !ready;
    const comboEl = q('.gt-combo');if (comboEl) {comboEl.textContent = combo >= 2 ? `連對 ×${combo}` : '';comboEl.classList.toggle('is-on', combo >= 2);}
  }

  function present() {
    if (!ready || readOnly || dead || at === total || between) return;
    const item = items[at];research.present(item.id, {position: at, total, focus: item.focus || null});
  }
  function intro() {
    if (at === total) return spec.finalFeedback || '';
    if (between) return '';
    const item = items[at], r = item.round;
    if (at === firstOf(r)) return rounds[r].intro;
    return item.type === 'tone' || item.type === 'hear' ? LISTEN_FIRST : '';
  }
  function burst() {
    if (reducedMotion) return;
    const layer = q('.gt-burst'), dot = doc.createElement('span');
    dot.className = 'gt-spark';dot.style.setProperty('--x', `${spec.burstAt?.[roundNow()]?.[0] ?? 50}%`);dot.style.setProperty('--y', `${spec.burstAt?.[roundNow()]?.[1] ?? 50}%`);
    layer.append(dot);later(() => dot.remove(), 1000);
  }
  function miss(item, label, el) {
    misses++;combo = 0;research.answer(item.id, label, false);
    chime([330, 262], {gap: .12, peak: .04, len: .4});
    tell(misses > 1 && item.hint2 ? item.hint2 : item.tip);
    el?.classList.remove('is-shake');void el?.offsetWidth;el?.classList.add('is-shake');
  }
  function choose(value) {
    if (!live() || at === total || between || solvedNow) return;
    const item = items[at];
    if (item.type === 'order') return;
    const label = TEXT_OPTIONS.has(item.type) ? item.options[+value] : item.type === 'tone' ? `tone${value}` : `char${value}`;
    if (value !== rightOf(item, value)) {
      wrong.add(value);miss(item, label, root.querySelector(`[data-gt-option="${value}"],[data-gt-char="${value}"]`));
      render();return;
    }
    chosen = value;solve(item, label);
  }
  // 按序排句: a piece tapped out of turn only shakes; it stays available for its own place.
  function place(k) {
    if (!live() || at === total || between || solvedNow) return;
    const item = items[at];
    if (item.type !== 'order' || placed.includes(k)) return;
    if (k !== placed.length) {miss(item, `piece${k}@${placed.length}`, root.querySelector(`[data-gt-piece="${k}"]`));return;}
    placed.push(k);
    if (placed.length < item.pieces.length) {chime([660 + placed.length * 90], {peak: .05, len: .35});tell(`第${placed.length}句對了，下一句呢？`);render();return;}
    solve(item, 'order');
  }
  function solve(item, label) {
    research.answer(item.id, label, true);
    if (!misses) {combo++;best = Math.max(best, combo);}
    solvedNow = true;at++;
    const roundOver = at === total || items[at].round !== item.round;
    hit();burst();render();save();progress();
    if (item.type === 'spot') {const rt = q(`[data-gt-char="${item.at}"] rt`);if (rt) rt.textContent = item.pinyin;}
    if (item.type === 'form') {const gap = q('[data-gt-blank]');if (gap) {gap.textContent = item.char;gap.classList.add('is-filled');}}
    stageEl.classList.remove('is-hit');void stageEl.offsetWidth;stageEl.classList.add('is-hit');
    const praise = !misses && COMBO[combo] ? COMBO[combo] : PRAISE[at % PRAISE.length];
    tell(item.type === 'quiz' && item.any ? `說得好！${item.replies[+chosen]}${item.why}` : `${praise}${item.why}`);
    const sound = itemTargets(item);
    if (sound) void say(sound, item.id);
    const next = q('[data-gt-next]');
    if (next) {next.innerHTML = `${roundOver ? '聽聽這一關的句子' : '下一題'} <span aria-hidden="true">→</span>`;next.focus({preventScroll: true});}
  }
  function nextStep() {
    if (!live()) return;
    if (between) {
      between = false;solvedNow = false;audioGen++;speaking = false;
      if (at === total) finish(); else {cardKey = '';render();present();tell(intro());autoListen();}
      save();return;
    }
    if (!solvedNow) return;
    const prev = items[at - 1];solvedNow = false;
    if (at === total || items[at].round !== prev.round) {
      between = true;cardKey = '';render();save();
      tell(rounds[prev.round].doneFeedback || '');
      const lines = rounds[prev.round].lines;void say(lines.map(lineTarget), 'round', {lines});
    } else {cardKey = '';render();present();tell(intro());autoListen();}
    q('[data-gt-next],[data-gt-listen]')?.focus({preventScroll: true});
  }
  // A listening question plays at once when reached by a tap; its button replays.
  function autoListen() {const item = items[at];if (item && (item.type === 'tone' || item.type === 'hear')) void listen();}
  function finish() {
    cardKey = '';render();tell(spec.finalFeedback || '');root.classList.add('is-celebrate');later(() => root.classList.remove('is-celebrate'), 2400);
    chime([1046.5, 1318.5, 1568, 2093], {gap: .13, peak: .07, len: 1.2});
    if (!reported) {reported = true;research.complete();onComplete?.({correct: true, response: state(), knowledge: spec.knowledge});}
  }
  async function listen() {
    if (!ready || dead) return;
    if (finished()) {await say(spec.lines.map((_, n) => lineTarget(n)), 'game');return;}
    if (between) {const lines = rounds[items[at - 1].round].lines;research.hint('round', 'audio');await say(lines.map(lineTarget), 'round', {lines});return;}
    const item = items[solvedNow ? at - 1 : at], still = () => items[solvedNow ? at - 1 : at] === item && !between;
    const sound = itemTargets(item);if (!sound) return;
    if (!solvedNow && item.type !== 'tone' && item.type !== 'hear') research.hint(item.id, 'audio');
    const ok = await say(sound, item.id);
    if (dead || !still() || solvedNow) return;
    if (ok === true) {
      if (!heard) {heard = true;render();}
      if (q('.gt-feedback').textContent === LISTEN_FIRST) tell(item.type === 'hear' ? '聽到了嗎？點一點剛才讀的字。' : '聽到了嗎？選一選它讀第幾聲。');
    }
    else if (ok === false && (item.type === 'tone' || item.type === 'hear')) {
      // No sound: show the reading so the question can still be finished by reading.
      heard = true;render();tell(`聲音暫時未能播放。這個字讀 ${item.pinyin}，看着拼音想一想。`);
    } else if (ok === false) tell('聲音暫時未能播放，可以看着題目想一想。');
  }

  async function load() {
    if (loadId) research.retry('assets');
    const request = ++loadId, box = q('.gt-loading'), retry = q('[data-gt-retry]');
    ready = false;box.hidden = false;box.querySelector('span').textContent = '畫卷正在展開…';retry.hidden = true;stageEl.setAttribute('aria-busy', 'true');render();
    const unavailable = () => {if (dead || request !== loadId) return;research.error('assets');box.querySelector('span').textContent = '圖片還在載入，可以再試一次。';retry.hidden = false;stageEl.setAttribute('aria-busy', 'false');};
    const source = (img, again) => {const url = new URL(media(img.dataset.gtScene));if (again) url.searchParams.set('retry', String(request));if (again || !img.getAttribute('src')) img.src = url.href;};
    try {
      const first = all('.gt-scene').find(img => img.dataset.gtScene === sceneFor());first.fetchPriority = 'high';source(first, request > 1);
      await loadImages([first], {onTimeout: unavailable});
      if (dead || request !== loadId) return;
      ready = true;box.hidden = true;stageEl.setAttribute('aria-busy', 'false');all('.gt-scene').forEach(img => source(img, false));
      render();present();progress();
    } catch {unavailable();}
  }

  root.addEventListener('click', event => {
    const t = event.target;
    const option = t.closest?.('[data-gt-option]'), char = t.closest?.('[data-gt-char]'), piece = t.closest?.('[data-gt-piece]');
    if (piece) place(+piece.dataset.gtPiece);
    else if (option) choose(option.dataset.gtOption);
    else if (char) choose(char.dataset.gtChar);
    else if (t.closest?.('[data-gt-listen]')) void listen();
    else if (t.closest?.('[data-gt-next]')) nextStep();
    else if (t.closest?.('[data-gt-replay]')) api.reset();
    else if (t.closest?.('[data-gt-retry]')) void load();
  }, {signal});
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, event => {if (event.target.closest?.('.gt-stage') && event.cancelable) event.preventDefault();}, {signal});

  function quiet() {
    timers.forEach(id => view.clearTimeout(id));timers.clear();audioGen++;speaking = false;readingLine = -1;
    all('.gt-spark').forEach(n => n.remove());root.classList.remove('is-celebrate');stageEl.classList.remove('is-hit');
  }
  const api = {
    showSolution() {
      if (dead || readOnly) return;quiet();
      if (at < total) {research.hint('game', 'reveal');reported = true;}
      at = total;between = false;solvedNow = false;cardKey = '';render();tell(spec.finalFeedback || '');
    },
    reset() {
      if (dead || readOnly) return;quiet();
      at = 0;between = false;solvedNow = false;combo = 0;best = 0;reported = false;cardKey = '';
      research.reset();render();present();tell(intro());save();progress();
    },
    destroy() {
      if (dead) return;dead = true;loadId++;audioGen++;abort.abort();timers.forEach(id => view.clearTimeout(id));timers.clear();
      try {void audioContext?.close().catch(() => {});} catch {}root.remove();
    }
  };
  tell(intro());render();void load();
  return api;
}
