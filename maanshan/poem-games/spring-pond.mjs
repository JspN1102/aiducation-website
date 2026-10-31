import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

/** 《小池》「小池塘的早晨」: four actions on the poem's own four paintings, one per line.
 *  1 泉眼無聲惜細流 — drag slowly down from the spring (too fast splashes); hold or tap also works.
 *  2 樹陰照水愛晴柔 — pull the tree's shade onto the pond; its reflection appears (scene-2).
 *  3 小荷才露尖尖角 — tap the ripple three times; the rolled leaf tip rises, scene-3 fades in, camera pushes in.
 *  4 早有蜻蜓立上頭 — bring the dragonfly to the tip (the big pad is a gentle story detour); scene-4 fades in.
 *  All overlay coordinates are % of the 1600×900 scenes; overlays live inside the camera box and zoom with it. */
const SLUG = 'xiao-chi';
const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;

export const SPRING_POND = Object.freeze({
  slug: SLUG,
  title: '小池塘的早晨',
  art: Object.freeze({
    scenes: Object.freeze(['xiao-chi/scene-1.webp', 'xiao-chi/scene-2.webp', 'xiao-chi/scene-3.webp', 'xiao-chi/scene-4.webp']),
    springDry: 'xiao-chi/game/spring-dry.webp',
    shade: 'xiao-chi/game/shade.webp',
    tip: 'xiao-chi/game/leaf-tip.webp',
    dragonfly: 'xiao-chi/game/dragonfly-fly.webp'
  }),
  // text + punctuation exactly as poems-round3.json, so playAudio plays the official recitation.
  lines: Object.freeze(['泉眼無聲惜細流，', '樹陰照水愛晴柔。', '小荷才露尖尖角，', '早有蜻蜓立上頭。']),
  // Reading points: `at` is the character's index in its line; it lights up during that line's action (sound only when tapped).
  focus: Object.freeze([
    Object.freeze([{char: '泉', pinyin: 'quán', at: 0}, {char: '眼', pinyin: 'yǎn', at: 1}, {char: '細', pinyin: 'xì', at: 5}, {char: '流', pinyin: 'liú', at: 6}]),
    Object.freeze([{char: '陰', pinyin: 'yīn', at: 1}, {char: '晴', pinyin: 'qíng', at: 5}]),
    Object.freeze([{char: '尖', pinyin: 'jiān', at: 4}]),
    Object.freeze([{char: '蜓', pinyin: 'tíng', at: 3}])
  ]),
  say: Object.freeze({
    fast: '輕一點，泉眼捨不得讓水流走喔。',
    pad: '大荷葉又平又穩，可是蜻蜓想站在剛露出來的小荷尖上喔。'
  }),
  knowledge: '才露、早有：蜻蜓比我們更早發現了夏天。'
});

const {lines: LINES, focus: FOCUS, say: SAY, knowledge: KNOWLEDGE} = SPRING_POND;
const TOTAL = 4;
// task: the always-visible instruction (verb first, names what is on screen); method: the quiet tap alternative;
// help: the exact hint shown (with the right things glowing) after two misses in a step.
const STEPS = [
  {task: '把水滴慢慢往下拖', method: '也可以按住水滴，或點三下水滴。', help: '按住發亮的水滴不放，水就會慢慢流下去。'},
  {task: '把樹陰拖到水面上', method: '也可以先點樹陰，再點水面。', help: '按住樹陰，拖到發亮的水面圈裏。'},
  {task: '點三下水面的漣漪', method: '水下有東西，點一點看看。', help: '點發亮的漣漪，一共點三下。'},
  {task: '把蜻蜓拖到小荷尖上', method: '也可以先點蜻蜓，再點小荷尖。', help: '按住蜻蜓，拖到發亮的小荷尖上。'}
];
const HOWTO = [['drag', '拖水滴慢慢往下流'], ['move', '把樹陰、蜻蜓拖進虛線圈'], ['tap', '點三下水面的漣漪']];
// Geometry (scene %).
const STREAM = {x0: 22.5, y0: 36.67, x1: 26.13, y1: 63.89};            // spring mouth → where the trickle meets the pond
const DRY = {l: 16.75, t: 35.333, w: 19.375, m0: 2, m1: 62.7};         // spring-dry patch over scene-1; mask stops in patch %
const SHADE = {x: 77.5, y: 15, w: 15};
const WATER = {x: 66, y: 70, w: 30, h: 17};
const RIPPLE = {x: 45.31, y: 89, w: 9, h: 8};
const WELL = {l: 43.125, t: 66.667, w: 4.5, h: 25.778};                // clip box whose bottom edge is the waterline
const FLY = {x: 27, y: 38, w: 16};
const TIP = {x: 45.31, y: 72, w: 7, h: 10, landX: 45.31, landY: 70.6, landW: 6.2};
const PAD = {x: 74, y: 79, w: 11, h: 8};
const FLY4 = {x: 48.6, y: 54, w: 8.5};                                 // where scene-4 paints its dragonfly
const CAMS = [{z: 2, x: 25, y: 50}, {z: 1, x: 50, y: 50}, {z: 1, x: 50, y: 50}, {z: 1, x: 50, y: 50}, {z: 1, x: 50, y: 50}];
const CAM_TIP = {z: 2.2, x: 45.3, y: 80}, CAM_LAND = {z: 1.6, x: 48.6, y: 62};
const DEMO = [null, [SHADE.x, SHADE.y, WATER.x, WATER.y], [RIPPLE.x, RIPPLE.y, RIPPLE.x, RIPPLE.y], [FLY.x, FLY.y, TIP.x, TIP.y]];   // line 1 starts wherever the drop is
const ICON = {
  drag: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle class="sp-i-f" cx="16" cy="7" r="5"/><path class="sp-i-a" d="M16 14v13m-5-5 5 5 5-5"/></svg>',
  move: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle class="sp-i-f" cx="8" cy="9" r="5"/><path class="sp-i-a" d="m13 14 13 12m-7 0h7v-7"/></svg>',
  tap: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle class="sp-i-f" cx="16" cy="16" r="5"/><circle class="sp-i-r" cx="16" cy="16" r="10"/><circle class="sp-i-r" cx="16" cy="16" r="14.5"/></svg>'
};
const ear = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const dropSvg = '<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10 1.5C7 7 2.5 12.4 2.5 18.2a7.5 7.5 0 0 0 15 0C17.5 12.4 13 7 10 1.5Z"/><path class="sp-shine" d="M6.6 17.5c0-2 .9-3.8 2-5.2"/></svg>';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const focusKeys = FOCUS.flatMap((list, line) => list.map(f => ({...f, line, key: `w${line}${f.at}`})));

export function mountSpringPond(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView;
  const abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});

  // 1. State: {version, step 0–4, flow 0–100 (line 1), taps 0–3 (line 3)}. Anything else in a draft is ignored.
  const raw = initialState && typeof initialState === 'object' ? initialState : {};
  let step = 0, flow = 0, taps = 0;
  if (readOnly || raw.gameCompleted === true) step = TOTAL;
  else if (raw.version === 1 && Number.isInteger(raw.step)) {
    step = clamp(raw.step, 0, TOTAL - 1);           // an unconfirmed finish replays line 4 so onComplete can fire
    if (step === 0 && Number.isInteger(raw.flow)) flow = clamp(raw.flow, 0, 95) / 100;
    if (step === 2 && Number.isInteger(raw.taps)) taps = clamp(raw.taps, 0, 2);
  }
  let reported = step === TOTAL, dead = false, ready = false, solved = false, busy = false, stepDone = false;
  let selected = null, drag = null, suppressUntil = 0, loadGen = 0, speakGen = 0, audioContext = null, idleId = 0, demoId = 0;
  let fastCount = 0, picked = false, landed = false, padTries = 0, misses = 0;
  // 怎麼玩 card: shown on a fresh start (and after reset); play waits for 開始.
  let intro = !readOnly && step === 0 && flow === 0;
  const heard = new Set(), revealed = new Set(focusKeys.filter(f => f.line < step).map(f => f.key));
  const research = createProcessResearch(onResearch, {prefix: 'game.pond2', alive: () => !dead});

  // 2. DOM
  const root = doc.createElement('section');
  root.className = `poem-spring-pond${reducedMotion ? ' is-reduced' : ''}`;
  root.setAttribute('aria-label', SPRING_POND.title);
  const pos = o => `--x:${o.x}%;--y:${o.y}%;--w:${o.w}%${o.h ? `;--h:${o.h}%` : ''}`;
  root.innerHTML = `<div class="sp-layout">
   <div class="sp-head"><p class="sp-instruction"></p><button type="button" class="sp-help" data-sp-howto-open>怎麼玩？</button><span class="sp-progress"></span></div>
   <div class="sp-stage" aria-busy="true">
    <div class="sp-cam">
     ${SPRING_POND.art.scenes.map((p, i) => `<img class="sp-scene" data-sp-scene="${i + 1}" src="${file(p)}" width="1600" height="900" alt="${['池塘邊的泉眼，細細的泉水流進池塘', '大樹的樹陰照在水面上', '水面露出一支捲着的小荷葉尖', '一隻紅蜻蜓停在小荷葉尖上'][i]}" draggable="false">`).join('')}
     <img class="sp-dry" src="${file(SPRING_POND.art.springDry)}" alt="" width="310" height="410" style="--l:${DRY.l}%;--t:${DRY.t}%;--w:${DRY.w}%" draggable="false">
     <div class="sp-well" style="--l:${WELL.l}%;--t:${WELL.t}%;--w:${WELL.w}%;--h:${WELL.h}%"><img class="sp-tip" src="${file(SPRING_POND.art.tip)}" alt="" width="47" height="185" draggable="false"></div>
     <i class="sp-sun" aria-hidden="true"></i>
     <i class="sp-anchor" data-sp-a="0" style="--x:${STREAM.x0}%;--y:${STREAM.y0}%" aria-hidden="true"></i>
     <i class="sp-anchor" data-sp-a="1" data-mg-target style="--x:${STREAM.x1}%;--y:${STREAM.y1}%" aria-hidden="true"></i>
     <button type="button" class="sp-drop" data-sp-drag="drop" aria-label="水滴：慢慢往下拖，或按住、點一點">${dropSvg}</button>
     <button type="button" class="sp-target sp-water" data-sp-target="water" style="${pos(WATER)}" aria-label="水面"><span>水面</span></button>
     <button type="button" class="sp-shade" data-sp-drag="shade" style="${pos(SHADE)}" aria-label="樹陰"><img src="${file(SPRING_POND.art.shade)}" alt="" width="270" height="180" draggable="false"><span>樹陰</span></button>
     <button type="button" class="sp-target sp-ripple" data-sp-target="ripple" style="${pos(RIPPLE)}" aria-label="水面的漣漪"><i></i><i></i></button>
     <button type="button" class="sp-target sp-pad" data-sp-target="pad" style="${pos(PAD)}" aria-label="大荷葉"><span>大荷葉</span></button>
     <button type="button" class="sp-target sp-tipspot" data-sp-target="tip" style="${pos(TIP)}" aria-label="小荷尖"><span>小荷尖</span></button>
     <button type="button" class="sp-fly" data-sp-drag="fly" style="${pos(FLY)}" aria-label="蜻蜓"><img src="${file(SPRING_POND.art.dragonfly)}" alt="" width="420" height="271" draggable="false"></button>
     <i class="sp-hand" aria-hidden="true"></i>
     <div class="sp-fx" aria-hidden="true"></div>
    </div>
    <p class="sp-caption" aria-hidden="true"></p>
    <div class="sp-howto" data-sp-howto role="dialog" aria-labelledby="sp-howto-title-${SLUG}" hidden><div class="sp-howto-card">
     <h3 class="sp-howto-title" id="sp-howto-title-${SLUG}">怎麼玩</h3>
     <ol class="sp-howto-steps">${HOWTO.map(([icon, text], i) => `<li><span class="sp-howto-n">${i + 1}</span>${ICON[icon]}<span>${text}</span></li>`).join('')}</ol>
     <button type="button" class="sp-howto-go" data-sp-start>開始</button>
    </div></div>
    <div class="sp-loading" role="status"><span>小池塘正在打開…</span><button type="button" data-sp-retry hidden>再試一次</button></div>
   </div>
   <div class="sp-side">
    <ol class="sp-poem" aria-label="小池">${LINES.map((t, i) => `<li data-sp-line="${i}">${[...t].map((ch, k) => `<span class="sp-ch${/[，。]/.test(ch) ? ' sp-punct' : ''}" data-k="${k}">${ch}</span>`).join('')}</li>`).join('')}</ol>
    <div class="sp-summary" hidden><p><b>完成啦！</b>${KNOWLEDGE}</p></div>
    <div class="sp-actions"><button type="button" class="sp-listen" data-sp-listen>${ear}<span>聽這句詩</span></button></div>
    <p class="sp-feedback" role="status" aria-live="polite"></p>
   </div></div>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
  const stage = q('.sp-stage'), cam = q('.sp-cam'), fx = q('.sp-fx');
  const btn = {drop: q('[data-sp-drag="drop"]'), shade: q('[data-sp-drag="shade"]'), fly: q('[data-sp-drag="fly"]'), water: q('[data-sp-target="water"]'), ripple: q('[data-sp-target="ripple"]'), pad: q('[data-sp-target="pad"]'), tip: q('[data-sp-target="tip"]')};
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const clear = id => { if (id) { view.clearTimeout(id); timers.delete(id); } };
  const wait = ms => new Promise(resolve => later(resolve, ms));
  let fbText = '';
  // The feedback line doubles as the "how to play" hint whenever there is nothing new to say.
  const showFeedback = () => { const el = q('.sp-feedback'), hint = !fbText && !finished(); el.textContent = fbText || (hint ? STEPS[step].method : ''); el.classList.toggle('is-hint', hint); };
  const tell = text => { if (!dead) { fbText = text; showFeedback(); } };
  const state = () => ({version: 1, step: Math.min(step, TOTAL), flow: step === 0 ? Math.round(flow * 100) : 0, taps: step === 2 ? taps : 0});
  const finished = () => step >= TOTAL || solved || readOnly;
  const live = () => !dead && ready && !busy && !intro && !finished();
  const save = () => { if (!readOnly && !solved && !dead) onState?.(state()); };
  const progress = () => onProgress?.({completed: finished() ? TOTAL : step, total: TOTAL});
  const motion = ms => reducedMotion ? Math.min(ms, 250) : ms;

  // Camera: zoom z around scene point (x, y). Big stages zoom a little less so the 1600px painting stays sharp.
  function setCam({z, x, y}) {
    const big = stage.getBoundingClientRect().width >= 640, k = big && z > 1 ? 1 + (z - 1) * .8 : z;
    const zl = clamp(x - 50 / k, 0, 100 - 100 / k), zt = clamp(y - 50 / k, 0, 100 - 100 / k);
    cam.style.transform = k === 1 ? 'none' : `translate(${-zl * k}%,${-zt * k}%) scale(${k})`;
    root.style.setProperty('--k', String(k));
  }

  // How many characters of each line are lit: finished lines all, the current line follows the action.
  function litCount(line) {
    if (finished() || line < step) return 7;
    if (line > step) return 0;
    if (stepDone) return 7;
    if (step === 0) return Math.min(7, Math.floor(flow * 7 + 1e-6));
    if (step === 1) return picked ? 2 : 0;
    if (step === 2) return [0, 2, 4, 7][taps];
    return picked ? 4 : 0;
  }

  // 3. render
  function render() {
    const had = root.contains(doc.activeElement) ? doc.activeElement : null, fin = finished(), cur = Math.min(step, TOTAL - 1);
    root.classList.toggle('is-done', fin);
    root.dataset.step = String(fin ? TOTAL : step);
    root.classList.toggle('is-step-done', stepDone && !fin);
    if (fin) intro = false;
    root.classList.toggle('is-intro', intro);
    q('[data-sp-howto]').hidden = !intro;
    q('[data-sp-howto-open]').hidden = fin;
    q('.sp-instruction').textContent = fin ? '小池塘的早晨，你都看到了！' : STEPS[step].task;
    const chip = q('.sp-progress'), n = fin ? TOTAL : step + (stepDone ? 1 : 0);
    chip.textContent = `${n} / ${TOTAL}`;
    chip.setAttribute('aria-label', `完成 ${n} 句，共 ${TOTAL} 句`);
    // scenes: every painting up to the current one stays on, so a new one fades in over the last.
    const base = fin ? 4 : [1, 1, 2, 3][step] + (stepDone && step > 0 ? 1 : 0);
    all('[data-sp-scene]').forEach(img => img.classList.toggle('is-on', +img.dataset.spScene <= base));
    all('[data-sp-line]').forEach(li => {
      const line = +li.dataset.spLine, lit = litCount(line);
      li.classList.toggle('is-current', !fin && line === cur);
      li.querySelectorAll('.sp-ch').forEach(ch => ch.classList.toggle('is-lit', +ch.dataset.k < lit || (ch.classList.contains('sp-punct') && lit >= 7)));
    });
    all('[data-sp-word]').forEach(w => { const on = fin || revealed.has(w.dataset.spWord); w.disabled = !on || !ready; w.classList.toggle('is-said', on); });
    showFeedback();
    // Set on the camera box (the only place they are used), so a pointermove does not restyle the side panel.
    cam.style.setProperty('--f', String(step === 0 && !stepDone ? flow : 1));
    cam.style.setProperty('--rise', String(step === 2 ? (stepDone ? 1 : taps / 3) : 0));
    const can = live();
    const show = (el, on) => { el.hidden = !on; el.disabled = !on || !can; };
    show(btn.drop, step === 0 && !fin);
    show(btn.shade, step === 1 && !fin && !stepDone);
    show(btn.water, step === 1 && !fin && !stepDone);
    show(btn.ripple, step === 2 && !fin && !stepDone);
    show(btn.fly, step === 3 && !fin);
    show(btn.tip, step === 3 && !fin && !stepDone);
    show(btn.pad, step === 3 && !fin && !stepDone);
    btn.shade.setAttribute('aria-pressed', String(selected === 'shade'));
    btn.fly.setAttribute('aria-pressed', String(selected === 'fly'));
    btn.water.classList.toggle('is-cue', can && selected === 'shade');
    [btn.tip, btn.pad].forEach(el => el.classList.toggle('is-cue', can && selected === 'fly'));
    q('.sp-summary').hidden = !fin;
    if (had && (had.disabled || had.closest('[hidden]'))) all('button').find(el => !el.disabled && !el.closest('[hidden]'))?.focus({preventScroll: true});
  }

  // 4. Sound. One clip at a time: items wait for the previous one to finish; an interruption (null) clears the line.
  const queue = [];
  let pumping = false;
  function enqueue(target) {
    return new Promise(resolve => {
      if (dead) { resolve(null); return; }
      queue.push({target, resolve});
      while (queue.length > 4) queue.shift().resolve(null);
      if (!pumping) void pump();
    });
  }
  async function pump() {
    pumping = true;
    const token = speakGen;
    while (queue.length && !dead && token === speakGen) {
      const item = queue.shift();
      let ok = false, timer;
      try { ok = await Promise.race([Promise.resolve(playAudio?.(item.target)), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
      clear(timer);
      if (dead || token !== speakGen) { item.resolve(null); break; }
      if (ok === false) research.error('audio', 'audio_unavailable');
      item.resolve(ok);
      if (ok === null) { queue.splice(0).forEach(x => x.resolve(null)); break; }
    }
    if (token === speakGen) pumping = false;
  }
  function stopQueue() { speakGen++; pumping = false; queue.splice(0).forEach(x => x.resolve(null)); }
  async function listen(target) {           // pupil pressed a 聽 button: interrupt, play, report a real failure.
    stopQueue();
    const token = speakGen;
    pumping = true;
    let ok = false, timer;
    try { ok = await Promise.race([Promise.resolve(playAudio?.(target)), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
    clear(timer);
    if (dead || token !== speakGen) return null;
    pumping = false;
    if (ok === false) { research.error('audio', 'audio_unavailable'); tell('朗讀暫時未能播放，可以先看詩句，稍後再試。'); }
    if (queue.length) void pump();
    return ok;
  }
  function tone(freq, delay = 0, dur = .35, vol = .1) {
    try {
      audioContext ??= new (view.AudioContext || view.webkitAudioContext)();
      if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});
      const c = audioContext, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  }
  // Light characters of the current line; newly lit reading points show their pinyin (silently: sound only when tapped).
  function lightUp() {
    const lit = litCount(step);
    FOCUS[step]?.forEach(f => { if (f.at < lit) revealed.add(`w${step}${f.at}`); });
  }
  // Two misses in a step: the right thing and its target glow, and the exact hint shows.
  function miss() {
    misses++;
    if (misses >= 2 && !finished()) { root.classList.add('is-help'); tell(STEPS[step].help); }
  }

  // Effects (never created with reducedMotion).
  function spawn(cls, x, y, html = '', ms = 1400) {
    if (reducedMotion || dead) return;
    const el = doc.createElement('i');
    el.className = cls; el.style.setProperty('--x', `${x}%`); el.style.setProperty('--y', `${y}%`); el.innerHTML = html;
    fx.append(el); later(() => el.remove(), ms);
  }
  const rings = (x, y) => spawn('sp-rings', x, y, '<i></i><i></i><i></i>', 1800);
  const flowPoint = f => ({x: STREAM.x0 + (STREAM.x1 - STREAM.x0) * f, y: STREAM.y0 + (STREAM.y1 - STREAM.y0) * f});

  // Demo finger: once as each step begins (now = true), then again after 5 s without a touch.
  // It uses the same scene % as the overlays, inside the camera box, so it lands on them at any size.
  function poke(now = false) {
    root.classList.remove('is-demo'); clear(idleId); clear(demoId);
    if (!live()) return;
    idleId = later(() => {
      if (!live()) return;
      if (drag) { poke(); return; }
      const p = flowPoint(flow), [x0, y0, x1, y1] = DEMO[step] || [p.x, p.y, STREAM.x1, STREAM.y1];
      const hand = q('.sp-hand');
      ['--hx0', '--hy0'].forEach((k, i) => hand.style.setProperty(k, `${[x0, y0][i]}%`));
      hand.style.setProperty('--hdx', `${(x1 - x0) * cam.offsetWidth / 100}px`); hand.style.setProperty('--hdy', `${(y1 - y0) * cam.offsetHeight / 100}px`);   // moved with transform (px, so it runs on the GPU), not left/top
      root.classList.add('is-demo');
      demoId = later(() => poke(), 3400);
    }, now ? 450 : 5000);
  }
  function openHowto() {
    if (dead || finished()) return;
    endDrag(); selected = null; intro = true; poke(); render();
    q('[data-sp-start]').focus({preventScroll: true});
  }
  function closeHowto() {
    if (!intro) return;
    const inside = root.contains(doc.activeElement);
    intro = false; render();
    if (inside) [btn.drop, btn.shade, btn.ripple, btn.fly][step]?.focus({preventScroll: true});
    poke(true);
  }

  // 5. The four actions.
  function setFlow(f, how) {
    if (!live() || step !== 0) return;
    const before = flow;
    flow = clamp(f, 0, 1);
    if (flow > .94) flow = 1;   // the last few pixels count: reaching the pond finishes the stream
    if (flow > before) {
      if (Math.floor(flow * 6) > Math.floor(before * 6)) tone(1320 + flow * 400, 0, .18, .05);
      lightUp();
    }
    render();
    if (flow >= 1) { research.answer('step.1', how || 'slow', true); tell('泉水細細地流進池塘了。'); finishStep(); }
  }
  function tapFlow() {
    if (!live() || step !== 0) return;
    research.action('flow', 'tap');
    tell('水細細地流出來了。');
    poke();
    setFlow(Math.min(1, Math.round((flow + 1 / 3) * 3) / 3), 'tap');   // three taps fill the stream
    if (step === 0 && !stepDone) save();
  }
  function tooFast(x, y) {
    fastCount++;
    research.action('flow', 'fast');
    tone(330, 0, .2, .08);
    for (let i = 0; i < 2; i++) spawn('sp-splash', x, y, '<i></i><i></i><i></i><i></i><i></i><i></i>', 900);
    tell(SAY.fast);
    if (fastCount === 1) void enqueue({text: SAY.fast});   // the spoken reminder once, then text only
    miss();
  }

  function pick(kind) {
    if (!live()) return;
    selected = selected === kind ? null : kind;
    research.action(kind === 'fly' ? 'dragonfly' : 'shade', selected ? 'select' : 'deselect', 'option_selected');
    if (selected && !picked) { picked = true; lightUp(); }
    render(); poke();
    tell(selected ? (kind === 'fly' ? '再點小荷尖。' : '再點水面。') : '');
  }
  function placeShade(dropAt) {
    if (!live() || step !== 1) return;
    if (!picked) { picked = true; lightUp(); }
    selected = null;
    research.answer('step.2', 'water', true);
    const s = btn.shade;
    if (dropAt) { s.style.setProperty('--x', `${dropAt.x}%`); s.style.setProperty('--y', `${dropAt.y}%`); }
    s.classList.add('is-placed');
    view.requestAnimationFrame?.(() => { if (!dead) { s.style.setProperty('--x', `${WATER.x}%`); s.style.setProperty('--y', `${WATER.y + 6}%`); } });
    q('[data-sp-scene="2"]').style.removeProperty('--rv');
    tone(660); tone(990, .1);
    tell('樹陰照在水上，水面出現了樹的倒影。');
    finishStep();
  }
  function tapRipple() {
    if (!live() || step !== 2) return;
    taps = Math.min(3, taps + 1);
    research.action('ripple', `tap${taps}`);
    rings(RIPPLE.x, RIPPLE.y + 1);
    tone(520 + taps * 120, 0, .3, .08);
    lightUp(); render(); poke();
    if (taps < 3) { save(); tell(taps === 1 ? '咦，水下有東西在動。' : '再點一下！'); return; }
    research.answer('step.3', 'tip', true);
    tell('一片捲着的小荷葉，才露出尖尖角。');
    finishStep();
  }
  function land(where, dropAt) {
    if (!live() || step !== 3) return;
    if (!picked) { picked = true; lightUp(); }
    selected = null;
    const f = btn.fly;
    if (dropAt) { f.style.setProperty('--x', `${dropAt.x}%`); f.style.setProperty('--y', `${dropAt.y}%`); }
    if (where === 'pad') {
      padTries++;
      research.answer('step.4', 'pad', false);
      busy = true; f.classList.add('is-flying'); render();
      view.requestAnimationFrame?.(() => { if (!dead) { f.style.setProperty('--x', `${PAD.x}%`); f.style.setProperty('--y', `${PAD.y - 5}%`); } });
      tell(SAY.pad);
      if (padTries === 1) void enqueue({text: SAY.pad});
      miss();
      later(() => {
        f.style.setProperty('--x', `${FLY.x}%`); f.style.setProperty('--y', `${FLY.y}%`);
        later(() => { f.classList.remove('is-flying'); busy = false; render(); poke(); }, motion(900));
      }, motion(1300));
      return;
    }
    research.answer('step.4', 'tip', true);
    landed = true;
    f.classList.add('is-flying', 'is-landing');
    view.requestAnimationFrame?.(() => { if (!dead) { f.style.setProperty('--x', `${TIP.landX}%`); f.style.setProperty('--y', `${TIP.landY}%`); f.style.setProperty('--w', `${TIP.landW}%`); } });
    tone(784); tone(1175, .12); tone(1568, .24);
    tell('蜻蜓早早就站在尖尖角上頭了！');
    finishStep();
  }

  // A line is done: show its picture, read the line, then move on.
  async function finishStep() {
    const n = step;
    busy = true; stepDone = true; selected = null; misses = 0; root.classList.remove('is-help'); poke(); lightUp(); render();
    const caption = q('.sp-caption');
    caption.textContent = LINES[n]; caption.classList.add('is-on');
    if (n === 0) { rings(STREAM.x1, STREAM.y1 + 1); later(() => setCam(CAMS[1]), motion(1500)); }
    if (n === 2) { rings(RIPPLE.x, RIPPLE.y + 1); later(() => setCam(CAM_TIP), motion(700)); }
    if (n === 3) {
      later(() => { const f = btn.fly; f.classList.add('is-morph'); f.style.setProperty('--x', `${FLY4.x}%`); f.style.setProperty('--y', `${FLY4.y}%`); f.style.setProperty('--w', `${FLY4.w}%`); root.classList.add('is-landed'); setCam(CAM_LAND); }, motion(950));
    }
    await wait(motion(n === 3 ? 1500 : 900));
    const verse = enqueue({text: LINES[n]});
    await Promise.all([wait(motion(1800)), Promise.race([verse, wait(9000)])]);
    if (dead) return;
    caption.classList.remove('is-on');
    if (n === 2) setCam(CAMS[3]);
    step = n + 1; stepDone = false; picked = false; flow = 0; taps = 0;
    if (step >= TOTAL) {
      busy = false; render(); save(); progress();
      tell(KNOWLEDGE);
      if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
      later(() => setCam(CAMS[4]), motion(2600));
      return;
    }
    render(); save(); progress();
    await wait(motion(n === 2 ? 1300 : 500));
    if (dead) return;
    busy = false; render();
    research.present(`step.${step + 1}`, {position: step + 1, total: TOTAL});
    tell('');
    poke(true);
  }

  // 6. Pointer: drop (slow drag along the stream / hold), shade and dragonfly (drag with a ghost).
  const camPoint = (x, y) => { const r = cam.getBoundingClientRect(); return {x: clamp((x - r.left) / r.width * 100, 0, 100), y: clamp((y - r.top) / r.height * 100, 0, 100)}; };
  // Drops count up to 32px outside a target (generous for small fingers).
  const over = (el, x, y) => { const r = el.getBoundingClientRect(), pad = 32; return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; };
  const targetsFor = kind => kind === 'shade' ? [btn.water] : kind === 'fly' ? [btn.tip, btn.pad] : [];
  function endDrag() {
    const d = drag; drag = null; if (!d) return null;
    clear(d.holdId);
    d.ghost?.remove(); d.el.classList.remove('is-source', 'is-holding');
    all('.sp-target').forEach(t => t.classList.remove('is-over'));
    if (step === 1) q('[data-sp-scene="2"]').style.removeProperty('--rv');
    try { d.el.releasePointerCapture(d.id); } catch {}
    return d;
  }
  function holdTick() {
    if (!drag || drag.kind !== 'drop' || !drag.holding || !live()) return;
    setFlow(flow + .05, 'hold');   // about two seconds of holding fills it
    if (drag && step === 0 && !stepDone) drag.holdId = later(holdTick, 100);
  }
  function down(e) {
    const el = e.target.closest?.('[data-sp-drag]');
    if (!el || drag || el.disabled || e.button > 0 || e.isPrimary === false || !live()) return;
    const kind = el.dataset.spDrag;
    drag = {id: e.pointerId, el, kind, x: e.clientX, y: e.clientY, moved: false, ghost: null, samples: [], fast: false, cool: 0, holding: false, holdId: 0};
    try { el.setPointerCapture(e.pointerId); } catch {}
    if (kind === 'drop') {
      const a = q('[data-sp-a="0"]').getBoundingClientRect(), b = q('[data-sp-a="1"]').getBoundingClientRect();
      drag.a = {x: a.left + a.width / 2, y: a.top + a.height / 2}; drag.b = {x: b.left + b.width / 2, y: b.top + b.height / 2};
      drag.len = Math.max(40, Math.hypot(drag.b.x - drag.a.x, drag.b.y - drag.a.y));
      drag.limit = fastCount >= 2 ? Infinity : Math.max(700, drag.len * 4) * (1 + .6 * fastCount);   // px per second; gentler after a warning, off after two
      drag.holdId = later(() => { if (drag && !drag.moved) { drag.holding = true; el.classList.add('is-holding'); research.action('flow', 'hold'); tell('按住了，水細細地流……'); holdTick(); } }, 420);
    }
    poke();
  }
  function moveDrop(e) {
    const d = drag, pts = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
    for (const p of pts.length ? pts : [e]) {
      const t = ((p.clientX - d.a.x) * (d.b.x - d.a.x) + (p.clientY - d.a.y) * (d.b.y - d.a.y)) / (d.len * d.len);
      d.samples.push({t: p.timeStamp || e.timeStamp, v: clamp(t, -.2, 1.2) * d.len});
    }
    const now = e.timeStamp, s = d.samples.filter(p => now - p.t <= 160);
    d.samples = s.slice(-12);
    const first = s[0], last = s[s.length - 1];
    const dt = Math.max(16, last.t - first.t), speed = s.length >= 2 ? Math.abs(last.v - first.v) / dt * 1000 : 0;
    const t = last.v / d.len;
    if (s.length >= 3 && speed > d.limit && t > flow + .02 && now > d.cool) {
      d.fast = true; d.cool = now + 500;
      const p = flowPoint(flow); tooFast(p.x, p.y); return;
    }
    if (now < d.cool) return;
    if (t > flow) setFlow(Math.min(t, flow + .06), d.fast ? 'slow' : 'slow');
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (drag.holding) return;
    if (!drag.moved) {
      drag.moved = true; clear(drag.holdId);
      if (drag.kind !== 'drop') {
        drag.el.classList.add('is-source');
        if (!picked) { picked = true; lightUp(); render(); }
        const ghost = doc.createElement('div'); ghost.className = `sp-ghost sp-ghost-${drag.kind}`; ghost.setAttribute('aria-hidden', 'true');
        const img = drag.el.querySelector('img').cloneNode(); ghost.append(img);
        const r = drag.el.getBoundingClientRect(); ghost.style.width = `${r.width}px`;
        root.append(ghost); drag.ghost = ghost;
      }
    }
    if (drag.kind === 'drop') { if (step === 0 && !stepDone) moveDrop(e); return; }
    drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
    targetsFor(drag.kind).forEach(t => t.classList.toggle('is-over', over(t, e.clientX, e.clientY)));
    if (drag.kind === 'shade') {      // the reflection grows as the shade nears the water
      const r = btn.water.getBoundingClientRect(), dist = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      q('[data-sp-scene="2"]').style.setProperty('--rv', String(clamp(1 - dist / (r.width * 1.6), 0, .55)));
    }
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag();
    if (d.holding) { suppressUntil = Date.now() + 600; if (live()) tell(flow > 0 ? '水細細地流出來了。' : ''); save(); return; }
    if (!d.moved) return;                                  // a tap: handled by click
    suppressUntil = Date.now() + 600;
    if (e.type !== 'pointerup') return;                    // cancelled: never counts
    if (d.kind === 'drop') { if (!d.fast && live()) research.action('flow', 'slow'); if (live()) save(); return; }
    const at = camPoint(e.clientX, e.clientY);
    if (d.kind === 'shade') {
      if (over(btn.water, e.clientX, e.clientY)) placeShade(at);
      else { research.action('drop', 'miss'); tell('樹陰要照在水面上喔，拖到水面的圈裏。'); miss(); poke(); }
      return;
    }
    if (over(btn.tip, e.clientX, e.clientY)) land('tip', at);
    else if (over(btn.pad, e.clientX, e.clientY)) land('pad', at);
    else { research.action('drop', 'miss'); tell('蜻蜓還在飛，帶牠停到小荷尖的圈裏。'); miss(); poke(); }
  }

  // 7. Images: all four paintings and the cut-outs, before the first action.
  async function load(retry = false) {
    const images = all('img').filter(img => !img.closest('.sp-ghost')), ok = img => img.complete && img.naturalWidth > 0, box = q('.sp-loading'), token = ++loadGen;
    const show = () => {
      ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false');
      setCam(finished() ? CAMS[4] : CAMS[step]); render();
      if (!finished()) { research.present(`step.${step + 1}`, {position: step + 1, total: TOTAL}); poke(true); }
    };
    if (!retry && images.every(ok)) { show(); return; }
    if (retry) research.retry('assets');
    ready = false; box.hidden = false; box.querySelector('span').textContent = '小池塘正在打開…'; q('[data-sp-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => {
      if (dead || token !== loadGen) return;
      research.error('assets');
      box.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-sp-retry]').hidden = false; stage.setAttribute('aria-busy', 'false');
    };
    try {
      if (retry) images.filter(img => !ok(img)).forEach(img => { const u = new URL(img.src); u.searchParams.set('retry', String(token)); img.src = u.href; });
      await loadImages(images, {onTimeout: unavailable});
      if (!dead && token === loadGen) show();
    } catch { unavailable(); }
  }

  // 8. Events
  root.addEventListener('pointerdown', down, opt);
  root.addEventListener('pointermove', move, {...opt, passive: false});
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up, opt);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.sp-stage') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) endDrag(); }, opt);
  view.addEventListener('blur', () => endDrag(), opt);
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-sp-retry]')) { void load(true); return; }
    if (t.closest('[data-sp-start]')) { closeHowto(); return; }
    if (t.closest('[data-sp-howto-open]')) { openHowto(); return; }
    if (t.closest('[data-sp-howto]')) return;
    if (t.closest('[data-sp-listen]')) {
      research.hint('game', 'audio');
      if (finished()) { void (async () => { for (const line of LINES) { if (await listen({text: line}) !== true) break; } })(); }
      else void listen({text: LINES[step]});
      return;
    }
    const word = t.closest('[data-sp-word]');
    if (word) { const f = focusKeys.find(x => x.key === word.dataset.spWord); if (f) { heard.add(f.key); research.hint(f.key, 'audio'); void listen({char: f.char, pinyin: f.pinyin}); } return; }
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    if (!live()) return;
    if (t.closest('[data-sp-drag="drop"]')) { tapFlow(); return; }
    if (t.closest('[data-sp-drag="shade"]')) { pick('shade'); return; }
    if (t.closest('[data-sp-drag="fly"]')) { pick('fly'); return; }
    if (t.closest('[data-sp-target="water"]')) { placeShade(); return; }
    if (t.closest('[data-sp-target="ripple"]')) { tapRipple(); return; }
    if (t.closest('[data-sp-target="tip"]')) { land('tip'); return; }
    if (t.closest('[data-sp-target="pad"]')) { land('pad'); return; }
    if (t.closest('.sp-stage') && !t.closest('button')) { miss(); poke(); }   // a tap on the bare picture
  }, opt);
  root.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (intro) { e.preventDefault(); closeHowto(); return; }
    if (selected && live()) { selected = null; render(); tell('放下了。'); }
  }, opt);

  render();
  tell(finished() ? KNOWLEDGE : '');
  void load();
  progress();

  // 9. Platform calls showSolution and destroy; reset is for tests and a future replay.
  return {
    showSolution() {
      if (dead || solved) return;
      endDrag(); research.hint('game', 'reveal'); solved = true; selected = null; busy = false; stepDone = false; intro = false;
      clear(idleId); clear(demoId); root.classList.remove('is-demo', 'is-help');
      if (ready) setCam(CAMS[4]);
      render(); tell(`看看答案：${KNOWLEDGE}`);
    },
    reset() {
      if (dead || readOnly) return;
      endDrag(); research.reset(); stopQueue(); timers.forEach(id => view.clearTimeout(id)); timers.clear();
      step = 0; flow = 0; taps = 0; reported = false; solved = false; busy = false; stepDone = false; selected = null; picked = false; landed = false; fastCount = 0; padTries = 0; misses = 0; intro = true;
      revealed.clear(); root.classList.remove('is-landed', 'is-demo', 'is-help');
      [btn.shade, btn.fly].forEach(el => { el.classList.remove('is-placed', 'is-flying', 'is-landing', 'is-morph'); el.removeAttribute('style'); });
      btn.shade.setAttribute('style', pos(SHADE)); btn.fly.setAttribute('style', pos(FLY));
      fx.replaceChildren(); q('.sp-caption').classList.remove('is-on');
      render(); tell(''); onState?.(state()); progress(); void load();
    },
    destroy() {
      if (dead) return;
      endDrag(); dead = true; loadGen++; stopQueue(); abort.abort();
      timers.forEach(id => view.clearTimeout(id)); timers.clear();
      try { void audioContext?.close().catch(() => {}); } catch {}
      root.remove();
    }
  };
}
