import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

// Shared frame of the round-3 sound games (遊子吟 縫衣, 贈劉景文 分果, 楓橋夜泊 敲鐘, 金縷衣 摘花).
// Questions follow the Education Bureau notes of each poem: a character's reading (平/翹舌, 前/後鼻音, tone,
// 多音字, 變調), a word's meaning from 注釋 (span marks the word), the right character for 默書 (blank hides
// it), ordering the verses (order) and a closing 想一想 with no wrong answer (think).
// A poem module supplies the questions and the overlay on its painting; the frame keeps progress,
// saved state, audio, research events and the end card. Items with data-sq-item / data-sq-n in the
// overlay follow the game (is-now, is-done, is-wilt; data-answer = the option the child chose).
// Speech is always a recording: {text} resolves to the official reading, {char,pinyin} to a
// pre-recorded character. The bell hums of the tone game are WebAudio tones, not speech.
export const media = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
export const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const PRAISE = ['答對了！', '讀得真準！', '好耳朵！', '太棒了！', '對喔！'];
// Meanings, 默書 characters and verse orders are not about hearing.
const PRAISE_WORD = ['答對了！', '真聰明！', '太棒了！', '對喔！', '想得真好！'];
// Tone contours for the bell hums (Hz over the hum): 1 high level, 2 rising, 3 dipping, 4 falling.
const CONTOURS = {t1:[[0,392],[1,392]], t2:[[0,262],[1,392]], t3:[[0,247],[.45,196],[1,330]], t4:[[0,440],[1,220]]};

// 注釋: a word of the verse (index, span) and its meaning among others; options are a/b/c in label order.
export const wordItem = (id, line, index, span, prompt, right, wrongs, explain, hint, extra = {}) => {
 const options = [right, ...wrongs].sort((a, b) => a.localeCompare(b)).map((label, i) => ({id: 'abcd'[i], label}));
 return {id, kind: 'choice', line, index, span, answer: options.find(o => o.label === right).id, options, prompt, explain, hint, ...extra};
};
// 默書: the character is a blank in the verse; the options (shown in the given order) look or sound alike,
// and the right one is the poem's own character.
export const writeItem = (id, line, index, pinyin, choices, explain, hint, extra = {}) => {
 const options = choices.map(([label, small], i) => ({id: 'abcd'[i], label, small}));
 return {id, kind: 'choice', line, index, pinyin, blank: true, answer: options.find(o => o.label === Array.from(line)[index]).id, options,
  prompt: '空格裏應該寫哪一個字？', explain, hint, ...extra};
};
// The label a question wears on the painting (a fruit, a flower): its character or word; a 默書 blank shows
// ？ until it is answered, 想一想 shows 想, a verse order shows 序.
export const markOf = item => {
 if (item.kind === 'think') return {html: '想', long: false};
 if (item.kind === 'order') return {html: '序', long: false};
 if (item.mark || !Number.isInteger(item.index)) return {html: esc(item.mark || '詩'), long: Array.from(item.mark || '詩').length > 1};
 const text = Array.from(item.line).slice(item.index, item.index + (item.span || 1)).join('');
 return {html: item.blank ? `<i class="sq-q">？</i><i class="sq-a">${esc(text)}</i>` : esc(text), long: Array.from(text).length > 1};
};
// A sequence (one tone per character) and an order question (one verse per step) are answered step by step.
const stepped = item => item.kind === 'sequence' || item.kind === 'order';
export function mountSoundQuest(holder, options = {}, spec) {
 const {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = options;
 const doc = holder.ownerDocument, view = doc.defaultView, abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
 const loadImages = createGameImageLoader({signal: abort.signal});
 const items = spec.items, total = items.length;
 const init = initialState && typeof initialState === 'object' && !Array.isArray(initialState) ? initialState : {};
 // Progress is the count of questions solved in order; inside a tone sequence, the characters already struck.
 let at = 0, seq = 0;
 if (readOnly || init.gameCompleted === true) at = total;
 else if (init.version === 1 && Number.isInteger(init.at)) {
  // A saved last question is asked again until the app confirms the round (gameCompleted).
  at = Math.max(0, Math.min(total - 1, init.at));
  const item = items[at];
  seq = stepped(item) && Number.isInteger(init.seq) ? Math.max(0, Math.min(item.answer.length - 1, init.seq)) : 0;
 }
 let dead = false, ready = false, solved = false, reported = at === total, picked = null, wrongs = new Set(), speaking = false, speakGen = 0, loadGen = 0;
 let audioContext = null, timeLeft = 0, timerId = 0, wilted = false, drag = null, raf = 0, suppressUntil = 0;
 const finished = () => at >= total || solved;
 const live = () => !dead && ready && !finished() && !readOnly;
 const research = createProcessResearch(onResearch, {prefix: `game.${spec.id}`, alive: () => !dead && !readOnly});
 const root = doc.createElement('section');
 root.className = `sound-quest sq-${spec.id}${reducedMotion ? ' is-reduced' : ''}`;
 root.setAttribute('aria-label', spec.title);
 root.innerHTML = `<div class="sq-layout"><header class="sq-head"><p class="sq-instruction"></p><span class="sq-progress"></span></header>
 <div class="sq-stage" aria-busy="true">
  <img class="sq-scene" src="${media(spec.image)}" width="${spec.width || 1200}" height="${spec.height || 800}" alt="${esc(spec.alt)}" draggable="false">
  <div class="sq-overlay">${spec.stageHTML()}</div>
  <div class="sq-end" aria-hidden="true"><b>${esc(spec.endTitle)}</b><small>${esc(spec.endLine)}</small></div>
  <div class="sq-loading" role="status"><span>畫卷正在展開…</span><button type="button" data-sq-retry hidden>再試一次</button></div>
 </div>
 <div class="sq-side">
  <div class="sq-card"><span class="sq-round"></span><div class="sq-verse" aria-live="off"></div><p class="sq-prompt"></p></div>
  ${spec.timer ? '<div class="sq-timer" aria-hidden="true"><i></i></div>' : ''}
  <div class="sq-options" role="group"></div>
  <div class="sq-summary" hidden><b>${esc(spec.endTitle)}</b><p>${esc(spec.knowledge)}</p></div>
  <div class="sq-actionline"><button type="button" class="sq-next" data-sq-next hidden>下一題 <span aria-hidden="true">→</span></button>
   <button type="button" class="sq-listen" data-sq-listen="char">${EAR}<span>聽字音</span></button>
   <button type="button" class="sq-listen" data-sq-listen="line">${EAR}<span>聽詩句</span></button></div>
  <p class="sq-feedback" role="status" aria-live="polite"></p>
 </div></div>`;
 holder.append(root);
 const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], stage = q('.sq-stage'), scene = q('.sq-scene');
 const tell = text => {if (!dead) q('.sq-feedback').textContent = text;};
 const later = (fn, ms) => {const id = view.setTimeout(() => {timers.delete(id); if (!dead) fn();}, ms); timers.add(id); return id;};
 const current = () => items[Math.min(at, total - 1)];
 const state = () => ({version: 1, at: Math.min(at, total), seq});
 const save = () => {if (!readOnly && !solved && !dead) onState?.(state());};
 const progress = () => onProgress?.({completed: Math.min(at, total), total});
 const isDone = item => finished() || items.indexOf(item) < at;
 const answerOf = item => item.kind === 'think' ? null : Array.isArray(item.answer) ? item.answer[seq] : item.answer;
 const optionsOf = item => item.options || spec.options;
 // Before the answer, a polyphone question (reveal) offers only the verse: the character's own reading is the answer.
 const charListen = item => item.kind === 'sequence' || !!item.pinyin && item.kind !== 'order' && (!item.reveal || !!picked);
 const timed = item => !!spec.timer && item.kind !== 'think' && item.kind !== 'order';
 const piece = (item, id) => item.options.find(o => o.id === id);

 function verseHTML(item) {
  // Order: the verses placed so far, then empty slots.
  if (item.kind === 'order') return item.answer.map((id, i) => i < seq || isDone(item) ? `<span class="sq-slot is-filled">${esc(piece(item, id).label)}</span>` : `<span class="sq-slot${i === seq ? ' is-now' : ''}" aria-label="第 ${i + 1} 句"></span>`).join('');
  if (!Number.isInteger(item.index) && item.kind !== 'sequence') return `<span class="sq-line">${esc(item.line)}</span>`;
  const chars = Array.from(item.line), mark = item.kind === 'sequence' ? item.from + seq : item.index, span = item.span || 1;
  const hide = item.blank && !picked && !isDone(item);
  return `<span class="sq-line">${chars.map((c, i) => {
   const cls = item.kind === 'sequence' ? (i >= item.from && i < item.from + item.answer.length ? (i < mark || isDone(item) ? 'is-struck' : i === mark ? 'is-now' : 'is-in') : '') : i >= mark && i < mark + span ? 'is-now' : '';
   if (hide && i === mark) return '<b class="is-now is-blank" aria-label="空格"></b>';
   return cls ? `<b class="${cls}">${esc(c)}</b>` : esc(c);
  }).join('')}</span>`;
 }
 function render() {
  const had = root.contains(doc.activeElement) ? doc.activeElement : null, fin = finished(), item = current(), index = Math.min(at, total - 1);
  root.classList.toggle('is-done', fin);
  root.dataset.round = fin ? 'done' : String(item.round || 1);
  q('.sq-instruction').textContent = fin ? spec.doneText : item.task || spec.task;
  const chip = q('.sq-progress'), shown = fin ? total : at + 1;
  chip.textContent = `${shown} / ${total}`; chip.setAttribute('aria-label', fin ? `${total} 題全部完成` : `第 ${shown} 題，共 ${total} 題`);
  q('.sq-card').hidden = fin; q('.sq-summary').hidden = !fin;
  q('.sq-round').textContent = fin ? '' : item.roundName || '';
  q('.sq-verse').innerHTML = fin ? '' : verseHTML(item);
  q('.sq-prompt').textContent = fin ? '' : item.prompt;
  const box = q('.sq-options'), opts = fin ? [] : optionsOf(item), right = !!picked;
  box.hidden = fin; box.setAttribute('aria-label', fin ? '' : item.prompt);
  box.dataset.count = String(opts.length);
  // Verses go two per row; seven-character verses take a row each beside a landscape painting.
  const long = item.kind === 'order' && opts.some(o => Array.from(o.label).length > 5);
  box.dataset.wide = fin ? '' : item.kind === 'order' ? (long ? 'verses' : 'order') : opts.some(o => Array.from(o.label).length > 4) ? 'text' : '';
  q('.sq-verse').classList.toggle('is-order', !fin && item.kind === 'order');
  q('.sq-verse').classList.toggle('is-long', !fin && long);
  // Buttons are rebuilt only for a new question, so focus and a running shake survive other updates.
  const key = fin ? 'done' : `${index}`;
  if (box.dataset.key !== key) {box.dataset.key = key; box.innerHTML = opts.map(o => `<button type="button" class="sq-option" data-sq-option="${esc(o.id)}">${o.art || ''}<span class="sq-label">${esc(o.label)}</span>${o.small ? `<small>${esc(o.small)}</small>` : ''}</button>`).join('');}
  const used = !fin && item.kind === 'order' ? item.answer.slice(0, seq) : [];
  box.querySelectorAll('[data-sq-option]').forEach(b => {
   const id = b.dataset.sqOption;
   b.classList.toggle('is-used', used.includes(id)); if (used.includes(id)) {b.disabled = true; return;}
   b.classList.toggle('is-right', right && id === picked); b.classList.toggle('is-wrong', !right && wrongs.has(id));
   b.disabled = !live() || right; b.setAttribute('aria-pressed', String(right && id === picked));
  });
  all('[data-sq-choose]').forEach(el => {el.disabled = !live() || !!right || !opts.some(o => o.id === el.dataset.sqChoose);});
  // The painting shows a right answer at once (a stitch, a fruit in its basket), before 下一題.
  const shownDone = fin ? total : at + (right ? 1 : 0);
  all('[data-sq-item]').forEach(el => {
   const k = items.findIndex(i => i.id === el.dataset.sqItem), it = items[k], done = !!it && k < shownDone;
   el.classList.toggle('is-done', done); el.classList.toggle('is-now', !done && k === at);
   el.classList.toggle('is-wilt', !done && k === at && wilted);
   if (done && it.kind === 'binary') el.dataset.answer = it.answer; else delete el.dataset.answer;
   if (el.matches('button')) el.disabled = !live() || right || k !== at;
  });
  all('[data-sq-n]').forEach(el => el.classList.toggle('is-on', +el.dataset.sqN <= shownDone));
  const next = q('[data-sq-next]');
  next.hidden = fin || !right || at >= total;
  next.innerHTML = index === total - 1 ? '完成 <span aria-hidden="true">✓</span>' : '下一題 <span aria-hidden="true">→</span>';
  const cl = q('[data-sq-listen="char"]'), ll = q('[data-sq-listen="line"]');
  cl.hidden = fin || !charListen(item); ll.hidden = false;
  ll.querySelector('span').textContent = fin || item.kind === 'order' ? '聽全詩' : '聽詩句';
  for (const b of [cl, ll]) {b.classList.toggle('is-busy', speaking); b.setAttribute('aria-disabled', String(speaking));}
  q('.sq-end').classList.toggle('is-on', fin);
  spec.paint?.(root, {at, seq, total, finished: fin, item, picked: right, solved: shownDone});
  if (had && (had.disabled || had.closest('[hidden]') || !had.isConnected)) {
   const to = [next, ...all('[data-sq-option]'), ll].find(el => !el.disabled && !el.closest('[hidden]'));
   to?.focus({preventScroll: true});
  }
 }
 function ctx() {try {audioContext ??= new (view.AudioContext || view.webkitAudioContext)(); if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {}); return audioContext;} catch {return null;}}
 function tone(freq, delay = 0, dur = .4, type = 'sine', vol = .12, path) {
  const c = ctx(); if (!c) return;
  try {
   const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
   o.type = type; o.frequency.setValueAtTime(path ? path[0][1] : freq, t);
   if (path) path.slice(1).forEach(([p, f]) => o.frequency.linearRampToValueAtTime(f, t + p * dur));
   g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.setValueAtTime(vol, t + dur * .8); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
   o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .03);
  } catch {}
 }
 const chime = () => {tone(659, 0, .5); tone(988, .1, .6, 'sine', .08);};
 const fanfare = () => {[523, 659, 784].forEach((f, i) => tone(f, i * .14, .5, 'sine', .1)); tone(1047, .45, .9, 'sine', .08);};
 const soft = () => tone(220, 0, .26, 'triangle', .07);
 // A bell hum follows the tone's contour, so the child can hear each tone's shape.
 const hum = id => {const path = CONTOURS[id]; if (!path) return; tone(0, 0, .55, 'triangle', .1, path); tone(0, 0, .55, 'sine', .05, path.map(([p, f]) => [p, f * 2]));};

 async function speak(target, auto = false) {
  if (!target || dead || (speaking && !auto)) return;
  const token = ++speakGen; speaking = true; pauseTimer(); render(); let ok = false, timer;
  try {ok = await Promise.race([Promise.resolve(playAudio?.(target)), new Promise(resolve => {timer = later(() => resolve(false), 15000);})]);} catch {ok = false;}
  view.clearTimeout(timer); timers.delete(timer); if (dead || token !== speakGen) return;
  speaking = false;
  // null: cut off by a newer clip or the page hiding; only false is a real failure.
  if (ok === false) {research.error('audio', 'audio_unavailable'); if (!auto) tell('聲音暫時未能播放，可以先看字想一想，稍後再試喔。');}
  render(); resumeTimer();
 }
 const lineTarget = () => finished() || current().kind === 'order' ? {text: spec.fullText} : {text: current().line};
 const charTarget = () => {const item = current(), i = item.kind === 'sequence' ? item.from + Math.min(seq, item.answer.length - 1) : item.index; return {char: Array.from(item.line)[i], pinyin: item.kind === 'sequence' ? item.pinyin[Math.min(seq, item.pinyin.length - 1)] : item.pinyin};};
 // After a right answer: the character for a reading or a 默書 character, the verse for a word or a sequence.
 const rewardTarget = item => item.kind === 'think' ? null : item.kind === 'sequence' || !item.pinyin ? {text: item.line} : charTarget();

 // 金縷衣: each flower stays open for a while. A flower that fades is not a mistake; a fresh one opens with the same question.
 function stopTimer() {view.clearInterval(timerId); timerId = 0;}
 function paintTimer() {const left = Math.max(0, timeLeft / spec.timer); root.style.setProperty('--sq-left', left.toFixed(3)); root.classList.toggle('is-hurry', left < .3);}
 function startTimer() {stopTimer(); wilted = false; root.classList.toggle('is-untimed', !timed(current())); if (!timed(current()) || !live()) return; timeLeft = spec.timer; paintTimer(); resumeTimer();}
 function pauseTimer() {stopTimer();}
 function resumeTimer() {
  if (!timed(current()) || timerId || !live() || picked || wilted || speaking || timeLeft <= 0 || doc.hidden) return;
  timerId = view.setInterval(() => {
   if (dead || !live() || picked || speaking || doc.hidden) {stopTimer(); return;}
   timeLeft -= .25; paintTimer();
   if (timeLeft <= 0) wilt();
  }, 250);
 }
 function wilt() {
  stopTimer(); wilted = true; research.action(current().id, 'timeout'); soft(); render();
  tell(spec.wiltText || '花謝了，又開了一朵。再試一次喔！');
  later(() => {if (!live() || current() !== items[at]) return; wilted = false; render(); startTimer();}, reducedMotion ? 300 : 1300);
 }

 function present() {
  if (!ready || finished() || readOnly) return;
  const item = current();
  research.present(item.id, {position: at, total, optionOrder: optionsOf(item).map(o => o.id)});
  startTimer();
 }
 function choose(id) {
  const item = current();
  if (!live() || picked || wilted || !optionsOf(item).some(o => o.id === id)) return;
  if (item.kind === 'tone' || item.kind === 'sequence') hum(id);
  if (item.kind === 'order' && item.answer.slice(0, seq).includes(id)) return;
  const want = answerOf(item);
  if (want !== null && id !== want) {
   research.answer(item.id, stepped(item) ? `c${seq}.${id}` : id, false); research.hint(item.id);
   wrongs.add(id); soft(); render();
   const button = q(`[data-sq-option="${id}"]`);
   if (button && !reducedMotion) {button.classList.add('is-shake'); later(() => button.classList.remove('is-shake'), 500);}
   tell(item.kind === 'sequence' ? item.hints?.[seq] || '再聽聽這個字的聲調喔。' : item.kind === 'order' ? item.hint || '想想上一句後面接甚麼，再試一次喔。' : item.hints?.[id] || item.hint || '再聽聽看喔，你一定可以！');
   return;
  }
  if (stepped(item) && seq < item.answer.length - 1) {
   research.action(item.id, `c${seq}.${id}`); seq++; wrongs.clear(); save(); render();
   if (item.kind === 'order') {tone(523 + seq * 60, 0, .3); tell(['對了！下一句呢？', '接得好！', '繼續排下去。'][seq % 3]); void speak({text: piece(item, id).say || piece(item, id).label}, true);}
   else tell(['敲對了！', '叮——對！', '下一個字。'][seq % 3]);
   return;
  }
  research.answer(item.id, stepped(item) ? `c${seq}.${id}` : id, true);
  stopTimer(); picked = id; wrongs.clear();
  const last = at === total - 1;
  // Saved progress already counts this question, so leaving now resumes at the next one.
  at++; seq = 0; save(); progress(); at--;
  if (stepped(item)) seq = item.answer.length;
  render(); chime();
  tell(item.kind === 'think' ? item.replies?.[id] || item.explain : `${(item.pinyin && !item.blank || item.kind === 'sequence' ? PRAISE : PRAISE_WORD)[at % PRAISE.length]}${item.explain}`);
  const reward = item.kind === 'order' ? {text: piece(item, id).say || piece(item, id).label} : rewardTarget(item);
  if (reward) void speak(reward, true);
  if (last) later(finish, reducedMotion ? 200 : 900);
 }
 function next() {
  if (!picked || finished()) return;
  if (at === total - 1) {finish(); return;}
  at++; seq = 0; picked = null; wrongs.clear(); wilted = false; tell(''); render(); present();
  q('[data-sq-option]')?.focus({preventScroll: true});
 }
 function finish() {
  if (at >= total) return;
  at = total; picked = null; seq = 0; stopTimer(); render(); fanfare(); tell(spec.doneFeedback);
  if (!reported) {reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: spec.knowledge});}
 }

 // Dragging a piece (fruit) onto a [data-sq-choose] target in the painting answers too; a tap reads the character.
 function down(e) {
  const el = e.target.closest?.('[data-sq-drag]');
  if (!el || drag || !live() || picked || el.disabled || e.button > 0 || e.isPrimary === false) return;
  if (e.cancelable) e.preventDefault();
  drag = {id: e.pointerId, el, x: e.clientX, y: e.clientY, dx: 0, dy: 0, moved: 0};
  try {el.setPointerCapture(e.pointerId);} catch {}
  el.classList.add('is-held');
 }
 function paintDrag() {raf = 0; if (!drag) return; drag.el.style.setProperty('--dx', `${drag.dx}px`); drag.el.style.setProperty('--dy', `${drag.dy}px`);}
 function move(e) {
  if (!drag || e.pointerId !== drag.id) return; if (e.cancelable) e.preventDefault();
  drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(drag.dx, drag.dy));
  const over = targetAt(e.clientX, e.clientY);
  all('[data-sq-choose]').forEach(t => t.classList.toggle('is-over', t === over));
  if (!raf) raf = view.requestAnimationFrame(paintDrag);
 }
 function targetAt(x, y) {
  return all('[data-sq-choose]').find(t => {const r = t.getBoundingClientRect(); return !t.disabled && x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12;}) || null;
 }
 function cancelDrag() {
  const d = drag; drag = null; view.cancelAnimationFrame(raf); raf = 0; if (!d) return null;
  try {d.el.releasePointerCapture(d.id);} catch {}
  d.el.classList.remove('is-held'); d.el.style.removeProperty('--dx'); d.el.style.removeProperty('--dy');
  all('[data-sq-choose]').forEach(t => t.classList.remove('is-over'));
  suppressUntil = Date.now() + 500; return d;
 }
 function release(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = cancelDrag();
  if (e.type !== 'pointerup') return;
  if (d.moved <= 10) {research.hint(current().id, 'audio'); void speak(charTarget()); return;}
  const over = targetAt(e.clientX, e.clientY);
  if (over) choose(over.dataset.sqChoose);
 }

 async function load(retry = false) {
  const box = q('.sq-loading'), ok = scene.complete && scene.naturalWidth > 0;
  if (!retry && ok) {loadGen++; ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); render(); present(); return;}
  if (retry) research.retry('assets');
  const token = ++loadGen; ready = false; box.hidden = false; box.querySelector('span').textContent = '畫卷正在展開…'; q('[data-sq-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
  const unavailable = () => {if (dead || token !== loadGen) return; research.error('assets'); box.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-sq-retry]').hidden = false; stage.setAttribute('aria-busy', 'false');};
  try {
   if (retry) {const u = new URL(scene.src); u.searchParams.set('retry', String(token)); scene.src = u.href;}
   await loadImages([scene], {onTimeout: unavailable});
   if (dead || token !== loadGen) return;
   ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); render(); present();
  } catch {unavailable();}
 }

 root.addEventListener('pointerdown', down, opt);
 root.addEventListener('pointermove', move, {signal: abort.signal, passive: false});
 for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, release, opt);
 for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => {if (e.target.closest?.('.sq-stage') && e.cancelable) e.preventDefault();}, opt);
 doc.addEventListener('visibilitychange', () => {if (doc.hidden) {cancelDrag(); pauseTimer();} else resumeTimer();}, opt);
 view.addEventListener('blur', () => cancelDrag(), opt);
 root.addEventListener('click', e => {
  const t = e.target, option = t.closest?.('[data-sq-option]'), target = t.closest?.('[data-sq-choose]'), piece = t.closest?.('[data-sq-drag]'), listen = t.closest?.('[data-sq-listen]');
  if (option) choose(option.dataset.sqOption);
  if (target && !target.disabled) choose(target.dataset.sqChoose);
  // Keyboard activation of a piece (detail 0) reads it; pointer taps were handled on pointerup.
  if (piece && e.detail === 0 && Date.now() > suppressUntil && live()) void speak(charTarget());
  if (t.closest?.('[data-sq-next]')) next();
  if (t.closest?.('[data-sq-retry]')) void load(true);
  if (listen && !speaking) {
   if (!finished()) research.hint(current().id, 'audio');
   void speak(listen.dataset.sqListen === 'char' && !finished() ? charTarget() : lineTarget());
  }
 }, opt);
 render(); tell(finished() ? spec.doneFeedback : spec.intro || ''); void load();
 return {
  showSolution() {if (dead || solved) return; research.hint('game', 'reveal'); cancelDrag(); stopTimer(); solved = true; picked = null; render(); tell(spec.solutionText || spec.doneFeedback);},
  reset() {
   if (dead || readOnly) return;
   research.reset(); cancelDrag(); stopTimer(); timers.forEach(id => view.clearTimeout(id)); timers.clear();
   at = 0; seq = 0; picked = null; wrongs.clear(); wilted = false; solved = false; speaking = false; speakGen++;
   render(); tell(spec.replayText || '再玩一次吧！'); onState?.(state()); onProgress?.({completed: 0, total}); present();
  },
  destroy() {if (dead) return; dead = true; loadGen++; speakGen++; cancelDrag(); stopTimer(); abort.abort(); timers.forEach(id => view.clearTimeout(id)); timers.clear(); try {void audioContext?.close().catch(() => {});} catch {} root.remove();}
 };
}
