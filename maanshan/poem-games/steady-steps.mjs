import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';
const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;

// 勸學（節錄）: six actions, one per line, each played on that line's own painting (media/quan-xue/scene-N.webp).
// Nothing here is a quiz: every step is "keep adding a little" (土, 水, 善, 半步, 小流, 一駕) and the last one is
// "keep holding": the chisel only cuts while the finger stays down; letting go keeps the cut but says 鍥而舍之.
// Overlay coordinates are % of the 16:9 stage (the 1600×900 paintings), so they stay on the picture at any size.
export const STEADY_STEPS = Object.freeze({
  slug: 'quan-xue',
  art: Object.freeze({
    scenes: Object.freeze([1, 2, 3, 4, 5, 6].map(n => `quan-xue/scene-${n}.webp`)),
    soil: 'quan-xue/game/soil-basket.webp', bowl: 'quan-xue/game/water-bowl.webp', peaches: 'quan-xue/game/peaches.webp',
    steedLeap: 'quan-xue/game/steed-leap.webp', steedRest: 'quan-xue/game/steed-graze.webp', cart: 'quan-xue/game/cart-horse.webp'
  }),
  // Exactly poems-round3.json line.text, so playAudio({text}) plays the official recitation.
  lines: Object.freeze(['積土成山，風雨興焉；積水成淵，蛟龍生焉', '積善成德，而神明自得，聖心備焉', '故不積蹞步，無以至千里',
    '不積小流，無以成江海', '騏驥一躍，不能十步；駑馬十駕，功在不舍', '鍥而舍之，朽木不折；鍥而不舍，金石可鏤']),
  words: Object.freeze({
    xing: Object.freeze({char: '興', pinyin: 'xīng'}), yuan: Object.freeze({char: '淵', pinyin: 'yuān'}), jiao: Object.freeze({char: '蛟', pinyin: 'jiāo'}),
    de: Object.freeze({char: '得', pinyin: 'dé'}), kui: Object.freeze({char: '蹞', pinyin: 'kuǐ'}), jiang: Object.freeze({char: '江', pinyin: 'jiāng'}),
    qi: Object.freeze({char: '騏', pinyin: 'qí'}), ji: Object.freeze({char: '驥', pinyin: 'jì'}), nu: Object.freeze({char: '駑', pinyin: 'nú'}),
    jia: Object.freeze({char: '駕', pinyin: 'jià'}), qie: Object.freeze({char: '鍥', pinyin: 'qiè'}), she: Object.freeze({char: '舍', pinyin: 'shě'}),
    xiu: Object.freeze({char: '朽', pinyin: 'xiǔ'}), lou: Object.freeze({char: '鏤', pinyin: 'lòu'})
  }),
  knowledge: '功在不舍：一直不停下來，比天生跑得快更重要。'
});
const C = STEADY_STEPS, W = C.words, TOTAL = 6, KNOWLEDGE = C.knowledge;
const HOLD_MS = 5200;           // a full carve with the finger held down the whole time
const TAP_CUT = .17;            // a quick tap still cuts a little, so small hands (and keyboards) can finish
const DRIVES = 10;              // 駑馬十駕
const steps = [
  {id: 's1', task: '堆土成山，積水成淵。', short: '堆土、積水'},
  {id: 's2', task: '做兩件好事，積善成德。', short: '積善'},
  {id: 's3', task: '一個半步，一個半步，走向千里。', short: '蹞步'},
  {id: 's4', task: '讓三條小溪流下山，匯成江海。', short: '小流'},
  {id: 's5', task: '騏驥一躍，駑馬十駕：誰走得遠？', short: '十駕'},
  {id: 's6', task: '按住刻刀不放手，在石上刻字。', short: '鍥而不舍'}
];
const gifts = {water: {name: '一碗水', img: 'bowl', at: [29.5, 85, 6.5]}, peaches: {name: '兩個桃子', img: 'peaches', at: [10.5, 85, 5.6]}};
const feet = [[49.2, 80, 4.3], [52.6, 72.5, 3.9], [55.2, 65, 3.5], [57.8, 58.5, 3.1], [61, 52.5, 2.8], [64.4, 47.5, 2.5]];
const trail = [[67.6, 43.6], [70.4, 40.6], [73, 38.2], [75.6, 36.2], [78, 34.4], [80.4, 32.8], [82.6, 31.4]];
// streams follow the painted waterfalls of scene-4 and meet where the painted river turns toward the sea
const springs = {
  a: {x: 21, y: 19, d: 'M336 196C340 256 338 300 346 332S540 460 700 482'},
  b: {x: 32.5, y: 25, d: 'M520 250C524 300 526 330 538 352S640 420 700 482 820 620 930 650'},
  c: {x: 66, y: 27, d: 'M1056 252C1040 310 1020 360 1012 420S1010 540 1060 590'}
};
const RIVER = 'M930 650C990 640 1030 610 1060 590S1140 530 1200 470 1300 410 1360 395 1480 375 1540 368';
const NUMS = '一二三四五六七八九十';
const cartX = k => 2 + k * 7.6, STEED_LAND = 30;
const ear = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const footSvg = '<svg viewBox="0 0 24 36" aria-hidden="true"><path d="M12.4 11.6c4.5.2 6.7 4.5 6.2 10.4-.5 6.4-3.1 11.6-7.4 11.3-4.1-.3-6.2-5.3-5.7-11.2.5-6.3 2.6-10.7 6.9-10.5Z"/><circle cx="6.3" cy="10" r="2"/><circle cx="9.3" cy="6.6" r="2.2"/><circle cx="13.2" cy="5.1" r="2.5"/><circle cx="17.1" cy="6.3" r="2.1"/><circle cx="19.6" cy="9.6" r="1.8"/></svg>';
const dropSvg = '<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10 1.5C7 7 2.5 12.4 2.5 18.2a7.5 7.5 0 0 0 15 0C17.5 12.4 13 7 10 1.5Z"/><path class="qx-shine" d="M6.6 17.5c0-2 .9-3.8 2-5.2"/></svg>';
const chiselSvg = '<svg viewBox="0 0 64 64" aria-hidden="true"><path class="qx-ch-handle" d="M40 6l10 10-14 14-10-10Z"/><path class="qx-ch-band" d="M27 19l10 10-3 3-10-10Z"/><path class="qx-ch-blade" d="M24 22l10 10L12 54c-2 2-5 2-6 0s-2-4 0-6Z"/></svg>';
const handSvg = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 30V9a4 4 0 0 1 8 0v15l2-.6V20a4 4 0 0 1 8 0v4.4l1.6-.2a3.8 3.8 0 0 1 6.4 2.8v8.5c0 9-5 17-14 17h-3c-5 0-8.6-2.6-11.4-6.6L7.8 37a3.9 3.9 0 0 1 6-5Z"/></svg>';

let uid = 0;
/** 「功在不舍」: heap, drip, give, step, join, drive and hold — never stop adding. */
export function mountSteadySteps(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView, abort = new view.AbortController(), timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});
  const raw = initialState && typeof initialState === 'object' ? initialState : {}, init = raw.version === 1 ? raw : {};
  const finishedBefore = readOnly || raw.gameCompleted === true;
  let step = 0, count = 0, picks = new Set(), carve = 0, releases = 0, waiting = false;
  if (finishedBefore) step = TOTAL;
  else if (Number.isInteger(init.step) && init.step >= 0 && init.step < TOTAL) {
    step = init.step;
    const max = [6, 1, 6, 0, 1 + DRIVES, 0][step];
    count = Number.isInteger(init.count) ? Math.max(0, Math.min(max, init.count)) : 0;
    const valid = step === 1 ? Object.keys(gifts) : step === 3 ? Object.keys(springs) : [];
    if (Array.isArray(init.picks)) init.picks.slice(0, 3).forEach(id => { if (valid.includes(id)) picks.add(id); });
    if (step === 5 && Number.isInteger(init.carve)) carve = Math.max(0, Math.min(99, init.carve)) / 100;
    if (step === 5 && Number.isInteger(init.releases)) releases = Math.max(0, Math.min(99, init.releases));
    waiting = init.waiting === true && stepComplete();
  }
  let reported = step === TOTAL, dead = false, ready = false, solved = false, selected = null, drag = null, hold = null;
  let loadId = 0, suppressUntil = 0, lockUntil = 0, speakGen = 0, tapUntil = 0, ctx = null, idleId = 0, keyboard = false, raf = 0, leaping = false;
  const uidv = `qx${++uid}`;
  const research = createProcessResearch(onResearch, {prefix: 'game.steady', alive: () => !dead});
  const art = key => file(C.art[key]);
  const root = doc.createElement('section');
  root.className = `poem-steady-steps${reducedMotion ? ' is-reduced' : ''}`;
  root.setAttribute('aria-label', '功在不舍');
  const tag = (k, x, y, extra = '') => `<button type="button" class="qx-tag ${extra}" data-qx-word="${k}" style="--x:${x}%;--y:${y}%" aria-label="聽「${W[k].char}」的讀音 ${W[k].pinyin}"><b>${W[k].char}</b><span>${W[k].pinyin}</span></button>`;
  root.innerHTML = `<div class="qx-layout">
    <div class="qx-head"><p class="qx-instruction"></p><span class="qx-progress"></span></div>
    <div class="qx-stage" aria-busy="true">
      <div class="qx-cam">
        ${C.art.scenes.map((p, i) => `<img class="qx-scene" data-qx-scene="${i}" src="${file(p)}" alt="" width="1600" height="900" draggable="false">`).join('')}
        <div class="qx-layer" data-qx-layer="0">
          <i class="qx-fog qx-fog-m"></i>
          <i class="qx-rain"></i>
          <i class="qx-fog qx-fog-d"></i><i class="qx-pool"></i><i class="qx-glow qx-glow-dragon"></i>
          ${tag('xing', 22, 18)}${tag('yuan', 50, 72)}${tag('jiao', 86, 40)}
          <button type="button" class="qx-target" data-qx-target="mount" data-mg-target style="--x:27%;--y:41%;--w:21%;--h:22%"><span>山腳</span></button>
          <button type="button" class="qx-target" data-qx-target="pool" style="--x:64%;--y:89%;--w:22%;--h:16%"><span>水潭</span></button>
        </div>
        <div class="qx-layer" data-qx-layer="1">
          <i class="qx-glow qx-glow-heart"></i>
          ${Object.entries(gifts).map(([k, g]) => `<img class="qx-gift" data-qx-gift="${k}" src="${art(g.img)}" alt="" style="--x:${g.at[0]}%;--y:${g.at[1]}%;--w:${g.at[2]}%" draggable="false">`).join('')}
          ${tag('de', 58, 52)}
          <button type="button" class="qx-target" data-qx-target="elder" style="--x:20%;--y:61%;--w:15%;--h:46%;--ly:-2%"><span>老人家</span></button>
          <button type="button" class="qx-target" data-qx-target="book" style="--x:52%;--y:62%;--w:9%;--h:15%"><span>書</span></button>
        </div>
        <div class="qx-layer" data-qx-layer="2">
          ${feet.map(([x, y, w], i) => `<i class="qx-foot${i % 2 ? ' is-right' : ''}" data-qx-foot="${i}" style="--x:${x}%;--y:${y}%;--w:${w}%">${footSvg}</i>`).join('')}
          ${trail.map(([x, y], i) => `<i class="qx-foot is-trail${i % 2 ? ' is-right' : ''}" style="--x:${x}%;--y:${y}%;--w:${2.2 - i * .2}%;--d:${i * 140}ms">${footSvg}</i>`).join('')}
          <span class="qx-flag" style="--x:78%;--y:28%">千里</span>
          ${tag('kui', 66, 70)}
          <button type="button" class="qx-target qx-target-foot" data-qx-target="foot" style="--x:${feet[0][0]}%;--y:${feet[0][1]}%;--w:8%;--h:11%"><span>半步</span></button>
        </div>
        <div class="qx-layer" data-qx-layer="3">
          <svg class="qx-water" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
            <defs><filter id="${uidv}-b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6"/></filter></defs>
            <path class="qx-river-glow" d="${RIVER}" filter="url(#${uidv}-b)"/><path class="qx-river" d="${RIVER}" pathLength="1"/><path class="qx-flow qx-flow-river" d="${RIVER}" pathLength="1"/>
            ${Object.entries(springs).map(([k, s]) => `<path class="qx-stream-glow" data-qx-stream="${k}" d="${s.d}" pathLength="1" filter="url(#${uidv}-b)"/><path class="qx-stream" data-qx-stream="${k}" d="${s.d}" pathLength="1"/><path class="qx-flow" data-qx-stream="${k}" d="${s.d}" pathLength="1"/>`).join('')}
          </svg>
          <i class="qx-sea"></i>
          ${tag('jiang', 88, 29)}
          ${Object.entries(springs).map(([k, s]) => `<button type="button" class="qx-target qx-spring" data-qx-target="spring" data-qx-spring="${k}" style="--x:${s.x}%;--y:${s.y}%;--w:7.5%;--h:12%" aria-label="讓這條小溪流下去">${dropSvg}</button>`).join('')}
        </div>
        <div class="qx-layer" data-qx-layer="4">
          <i class="qx-mist qx-mist-a"></i><i class="qx-mist qx-mist-b"></i><i class="qx-track"></i>
          <svg class="qx-road" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><path d="M0 680C200 674 420 684 640 678S1100 672 1600 680"/><path d="M0 848C260 842 520 852 800 846S1300 840 1600 848"/></svg>
          ${[...NUMS].map((n, i) => `<span class="qx-tick" data-qx-tick="${i}" style="--x:${cartX(i + 1) + 19}%">${n}</span>`).join('')}
          <span class="qx-goal" style="--x:97.5%">十駕</span>
          <button type="button" class="qx-runner qx-steed" data-qx-target="steed" style="--x:2%" aria-label="騏驥，點一下讓牠跳">
            <img class="qx-steed-rest" src="${art('steedRest')}" alt="" draggable="false"><img class="qx-steed-leap" src="${art('steedLeap')}" alt="" draggable="false"></button>
          <button type="button" class="qx-runner qx-cart" data-qx-target="cart" style="--x:2%" aria-label="駑馬拉車，點一下走一駕"><img src="${art('cart')}" alt="" draggable="false"></button>
          ${tag('qi', 33.5, 44, 'is-pair')}${tag('ji', 41.5, 44, 'is-pair')}${tag('nu', 8, 64)}
        </div>
        <div class="qx-layer" data-qx-layer="5">
          <i class="qx-glow qx-glow-gold"></i>
          <svg class="qx-carve" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <clipPath id="${uidv}-cut"><rect class="qx-cut-rect" x="1010" y="508" width="180" height="0"/></clipPath>
              <filter id="${uidv}-in" x="-20%" y="-20%" width="140%" height="140%"><feOffset dx="2.5" dy="3"/><feGaussianBlur stdDeviation="1.6" result="o"/><feComposite in="SourceGraphic" in2="o" operator="out" result="edge"/><feFlood flood-color="#f4efe2" flood-opacity=".75"/><feComposite in2="edge" operator="in" result="hl"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="hl"/></feMerge></filter>
            </defs>
            <g class="qx-guide"><text x="1100" y="622">不</text><text x="1100" y="744">舍</text></g>
            <g clip-path="url(#${uidv}-cut)" filter="url(#${uidv}-in)" class="qx-cutg"><text x="1100" y="622">不</text><text x="1100" y="744">舍</text></g>
          </svg>
          <i class="qx-tip" aria-hidden="true">${chiselSvg}</i>
          ${tag('qie', 58, 46)}${tag('she', 78, 46)}${tag('xiu', 42, 84)}${tag('lou', 86, 52)}
          <button type="button" class="qx-target qx-stone" data-qx-target="stone" style="--x:68.5%;--y:66%;--w:11%;--h:30%" aria-label="石頭，按住刻刀"><span>按住</span></button>
        </div>
      </div>
      <i class="qx-hand" aria-hidden="true">${handSvg}</i>
      <div class="qx-fx" aria-hidden="true"></div>
      <div class="qx-caption" hidden></div>
      <div class="qx-loading" role="status"><span>畫卷正在展開…</span><button type="button" data-qx-retry hidden>再試一次</button></div>
    </div>
    <div class="qx-side">
      <div class="qx-meter" aria-hidden="true"><span class="qx-meter-label"></span><span class="qx-pips"></span><b class="qx-seal"></b></div>
      <div class="qx-tray" role="group" aria-label="材料">
        <button type="button" class="qx-item" data-qx-item="soil"><img src="${art('soil')}" alt="" draggable="false"><span>一筐土</span></button>
        <button type="button" class="qx-item" data-qx-item="drop"><i class="qx-drop-icon">${dropSvg}</i><span>一滴水</span></button>
        ${Object.entries(gifts).map(([k, g]) => `<button type="button" class="qx-item" data-qx-item="${k}"><img src="${art(g.img)}" alt="" draggable="false"><span>${g.name}</span></button>`).join('')}
        <button type="button" class="qx-act" data-qx-act="walk">邁半步</button>
        <button type="button" class="qx-act" data-qx-act="leap">讓騏驥跳</button>
        <button type="button" class="qx-act" data-qx-act="drive">駑馬走一駕</button>
        <button type="button" class="qx-act qx-hold" data-qx-act="hold">${chiselSvg}<span>按住刻刀</span></button>
        <button type="button" class="qx-act qx-next" data-qx-act="next">下一句</button>
        <div class="qx-summary" hidden><b>鍥而不舍，金石可鏤</b><p>${KNOWLEDGE}</p></div>
      </div>
      <div class="qx-actionline"><span class="qx-method"></span><button type="button" class="qx-audio" data-qx-listen>${ear}<span>聽這句詩</span></button></div>
      <p class="qx-feedback" role="status" aria-live="polite"></p>
    </div></div>`;
  holder.append(root);
  const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)], stage = q('.qx-stage'), cam = q('.qx-cam');
  const tell = t => { if (!dead) q('.qx-feedback').textContent = t; };
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const shown = () => (solved || readOnly ? TOTAL : step);
  const live = () => !dead && ready && !readOnly && !solved && step < TOTAL;
  const busy = () => Date.now() < lockUntil;
  const state = () => ({version: 1, step, count, picks: [...picks], carve: Math.round(carve * 100), releases, waiting});
  const save = () => { if (!dead && !readOnly && !solved) onState?.(state()); };
  function stepComplete() {
    return step === 0 ? count >= 6 : step === 1 ? picks.size === 2 && count >= 1 : step === 2 ? count >= 6 : step === 3 ? picks.size === 3 : step === 4 ? count >= 1 + DRIVES : step === 5 ? carve >= 1 : true;
  }
  const verseIndex = () => Math.min(shown(), TOTAL - 1);

  // ---------- view ----------
  function camFor(n) {
    if (n === 0 && count >= 6) return [1.22, 66, 30];
    if (n === 2) return [1 + Math.min(count, 6) * .065, 60, 46];
    if (n === 3) return picks.size === 3 ? [1, 50, 50] : [1.2, 36, 70];
    if (n >= 5) return [1.6, 85, 90];
    return [1, 50, 50];
  }
  function render() {
    const n = shown(), on = live() && !waiting, done = n === TOTAL, scene = Math.min(n, TOTAL - 1);
    root.dataset.step = String(scene); root.classList.toggle('is-done', done); root.classList.toggle('is-readonly', readOnly);
    root.classList.toggle('is-waiting', waiting && !done); root.classList.toggle('is-selecting', !!selected);
    qa('[data-qx-scene]').forEach(el => el.classList.toggle('is-on', +el.dataset.qxScene === scene));
    qa('[data-qx-layer]').forEach(el => el.classList.toggle('is-on', +el.dataset.qxLayer === scene));
    const [cs, cx, cy] = camFor(scene);
    cam.style.setProperty('--cs', String(cs)); cam.style.setProperty('--cx', String(cx)); cam.style.setProperty('--cy', String(cy));
    // step 1: soil 0–3 then water 0–3
    const soil = scene > 0 ? 3 : Math.min(3, count), water = scene > 0 ? 3 : Math.max(0, count - 3);
    root.style.setProperty('--soil', String(soil / 3)); root.style.setProperty('--qx-rise', String(soil / 3)); root.style.setProperty('--water', String(water / 3));
    root.classList.toggle('is-rain', scene === 0 && soil === 3); root.classList.toggle('is-dragon', scene === 0 && water === 3);
    root.classList.toggle('is-soil-done', soil === 3);
    // step 2
    const given = scene > 1 ? 2 : picks.size;
    qa('[data-qx-gift]').forEach(el => el.classList.toggle('is-on', scene > 1 || picks.has(el.dataset.qxGift)));
    root.style.setProperty('--deeds', String(given / 2)); root.classList.toggle('is-wise', scene === 1 && count >= 1);
    // step 3
    const walked = scene > 2 ? 6 : scene === 2 ? count : 0;
    qa('[data-qx-foot]').forEach((el, i) => el.classList.toggle('is-on', i < walked));
    root.classList.toggle('is-far', scene === 2 && walked >= 6);
    const nextFoot = feet[Math.min(walked, 5)], ft = q('[data-qx-target="foot"]');
    ft.style.setProperty('--x', `${nextFoot[0]}%`); ft.style.setProperty('--y', `${nextFoot[1]}%`);
    // step 4
    qa('[data-qx-stream]').forEach(el => el.classList.toggle('is-on', scene > 3 || picks.has(el.dataset.qxStream) && scene === 3));
    root.style.setProperty('--streams', String(scene > 3 ? 3 : scene === 3 ? picks.size : 0));
    root.classList.toggle('is-sea', scene === 3 && picks.size === 3);
    // step 5
    const leapt = scene === 4 ? count >= 1 : scene > 4, drives = scene === 4 ? Math.max(0, count - 1) : scene > 4 ? DRIVES : 0;
    q('.qx-steed').style.setProperty('--x', `${leapt || leaping ? STEED_LAND : 2}%`); q('.qx-cart').style.setProperty('--x', `${cartX(drives)}%`);
    root.classList.toggle('is-leapt', leapt); root.classList.toggle('is-leaping', leaping);
    root.classList.toggle('is-passed', cartX(drives) > STEED_LAND); root.classList.toggle('is-goal', drives >= DRIVES);
    qa('[data-qx-tick]').forEach((el, i) => el.classList.toggle('is-on', i < drives));
    // step 6
    const cut = scene === 5 ? (done ? 1 : carve) : 0;
    q('.qx-cut-rect').setAttribute('height', String(Math.round(cut * 260)));
    root.style.setProperty('--carve', String(cut)); root.classList.toggle('is-carved', scene === 5 && cut >= 1);
    root.classList.toggle('is-holding', !!hold);
    // words light up as the action reaches them
    const words = {xing: soil === 3 && scene === 0, yuan: water >= 2 && scene === 0, jiao: water === 3 && scene === 0, de: scene === 1 && count >= 1,
      kui: scene === 2 && walked >= 1, jiang: scene === 3 && picks.size === 3, qi: scene === 4 && leapt, ji: scene === 4 && leapt, nu: scene === 4 && drives >= 1,
      qie: scene === 5 && !done && (cut > 0 || releases > 0), she: scene === 5 && !done && releases > 0, xiu: scene === 5 && !done && releases > 0, lou: scene === 5 && cut >= 1};
    qa('[data-qx-word]').forEach(el => { const show = !!words[el.dataset.qxWord]; el.hidden = !show; el.disabled = !show || dead; });
    // targets
    const targetsOn = {mount: scene === 0 && soil < 3, pool: scene === 0 && soil === 3 && water < 3, elder: scene === 1 && picks.size < 2, book: scene === 1 && picks.size === 2 && count < 1,
      foot: scene === 2 && walked < 6, spring: scene === 3, steed: scene === 4, cart: scene === 4, stone: scene === 5};
    for (const el of qa('[data-qx-target]')) {
      const k = el.dataset.qxTarget; let show = !!targetsOn[k] && !done;
      if (k === 'spring') show = show && !picks.has(el.dataset.qxSpring);
      const usable = show && on && (k !== 'steed' || !leapt) && (k !== 'cart' || leapt);
      if (el.classList.contains('qx-runner')) { el.disabled = !usable; el.classList.toggle('is-calling', usable); continue; }
      el.hidden = !show || readOnly || solved; el.disabled = !usable;
      el.classList.toggle('is-calling', usable && (!!selected || ['book', 'foot', 'spring', 'stone'].includes(k)));
      if (k === 'mount' || k === 'pool' || k === 'elder') el.setAttribute('aria-label', selected ? `放到${el.textContent.trim()}` : `${el.textContent.trim()}：可以把材料拖到這裏`);
    }
    // tray
    const trayItems = scene === 0 ? [soil < 3 ? 'soil' : 'drop'] : scene === 1 && picks.size < 2 ? Object.keys(gifts) : [];
    for (const el of qa('[data-qx-item]')) {
      const k = el.dataset.qxItem, show = trayItems.includes(k) && !done && !readOnly && !solved && !waiting, given1 = picks.has(k);
      el.hidden = !show; el.disabled = !on || given1; el.classList.toggle('is-given', given1); el.classList.toggle('is-draggable', show && !given1);
      el.setAttribute('aria-pressed', String(selected === k));
      el.setAttribute('aria-label', `${el.textContent.trim()}，可以拖動，也可以點一下再點${scene === 1 ? '老人家' : k === 'soil' ? '山腳' : '水潭'}`);
    }
    const acts = {walk: scene === 2 && walked < 6, leap: scene === 4 && !leapt, drive: scene === 4 && leapt && drives < DRIVES, hold: scene === 5 && cut < 1, next: waiting};
    for (const el of qa('[data-qx-act]')) {
      const k = el.dataset.qxAct, show = !!acts[k] && !done && !readOnly && !solved && (k === 'next' || !waiting);
      el.hidden = !show; el.disabled = !show || !live() || (k !== 'next' && waiting) || (k === 'drive' && leaping);
    }
    q('.qx-summary').hidden = !done;
    // instruction, progress and meter
    const instr = done ? '六句做完：一點一點積累，一直不停下來！' : waiting ? '做到了！聽聽這句詩，再按「下一句」。' : scene === 0 && soil === 3 ? '風雨興起來了！再一滴一滴積水成淵。' : steps[scene].task;
    q('.qx-instruction').innerHTML = instr.replace(/[，：？。！]/g, '$&|').split('|').filter(Boolean).map(t => `<span>${t}</span>`).join('');
    const pr = done ? TOTAL : step + (waiting ? 1 : 0);
    q('.qx-progress').textContent = `${pr} / ${TOTAL}`; q('.qx-progress').setAttribute('aria-label', `已完成 ${pr} 句，共 ${TOTAL} 句`);
    renderMeter(scene, done, {soil, water, given, walked, drives, cut});
    const method = done ? '再聽一次最後一句。' : waiting ? '' : scene === 0 ? '可以拖過去，也可以先點，再點發亮的圈。' : scene === 1 ? (picks.size < 2 ? '把東西拖給老人家，或先點東西，再點老人家。' : '點一點書生手裏的書。')
      : scene === 2 ? '點路上發亮的腳印，或按「邁半步」。' : scene === 3 ? '點山上發亮的水滴。' : scene === 4 ? (leapt ? '一直點駑馬，或按「駑馬走一駕」。' : '先點白色的騏驥。') : '按住石頭或「按住刻刀」，不要放手。';
    q('.qx-method').textContent = method;
    const cap = waiting || done ? C.lines[scene].split(/(?<=[，；])/) : [];
    const capEl = q('.qx-caption'); capEl.hidden = !cap.length;
    if (capEl.dataset.text !== cap.join('')) { capEl.dataset.text = cap.join(''); capEl.innerHTML = cap.map(t => `<span>${t}</span>`).join(''); }
    stage.setAttribute('aria-label', ['雲霧中的高山和深潭，一位書生站在潭邊。', '背着柴的老人家，和坐在石上看書的書生。', '一條小路彎彎曲曲，伸向遠方的群山。', '山上的小溪流下來，遠處是大海。', '白色的騏驥和拉車的駑馬在路上。', '書生拿着刻刀，在青石上刻字。'][scene]);
  }
  function renderMeter(scene, done, v) {
    const m = done ? {label: '功在不舍', pips: [], seal: '舍'} : [
      {label: v.soil < 3 ? '堆土' : '積水', pips: [0, 1, 2].map(i => i < (v.soil < 3 ? v.soil : v.water)), seal: v.soil < 3 ? '山' : '淵', lit: v.water === 3},
      {label: '積善', pips: [0, 1].map(i => i < v.given), seal: '德', lit: count >= 1},
      {label: `${v.walked} 個半步`, pips: [0, 1, 2, 3, 4, 5].map(i => i < v.walked), seal: '千里', lit: v.walked >= 6},
      {label: '小流', pips: [0, 1, 2].map(i => i < picks.size), seal: '江海', lit: picks.size === 3},
      {label: v.drives ? `第${NUMS[v.drives - 1]}駕` : '駑馬十駕', pips: Array.from({length: DRIVES}, (_, i) => i < v.drives), seal: '十駕', lit: v.drives >= DRIVES},
      {label: '刻字', bar: v.cut, seal: '金石', lit: v.cut >= 1}][scene];
    q('.qx-meter-label').textContent = m.label;
    const pips = q('.qx-pips'); pips.classList.toggle('is-bar', m.bar !== undefined);
    const html = m.bar !== undefined ? `<i class="qx-bar"><i style="width:${Math.round(m.bar * 100)}%"></i></i>` : m.pips.map(p => `<i class="${p ? 'is-on' : ''}"></i>`).join('');
    if (pips.dataset.html !== html) { pips.dataset.html = html; pips.innerHTML = html; }
    const seal = q('.qx-seal'); seal.textContent = m.seal; seal.classList.toggle('is-lit', done || !!m.lit || waiting);
  }

  // ---------- sound ----------
  function tone(kind) {
    if (dead) return;
    try {
      ctx ??= new (view.AudioContext || view.webkitAudioContext)(); if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      if (kind === 'scrape') { // a short grainy tick for each bite of the chisel
        const len = Math.floor(ctx.sampleRate * .05), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = 2600; g.gain.value = .12;
        s.buffer = buf; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(now); return;
      }
      const notes = kind === 'ok' ? [[523, 0], [784, .1]] : kind === 'thud' ? [[150, 0]] : kind === 'drip' ? [[880, 0], [1320, .05]] : kind === 'hoof' ? [[220, 0], [196, .09]] : kind === 'soft' ? [[262, 0]] : [[392, 0]];
      for (const [fq, t] of notes) {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = kind === 'drip' ? 'sine' : 'triangle'; o.frequency.setValueAtTime(fq, now + t);
        if (kind === 'drip') o.frequency.exponentialRampToValueAtTime(fq * .6, now + t + .12);
        g.gain.setValueAtTime(.0001, now + t); g.gain.exponentialRampToValueAtTime(kind === 'soft' ? .07 : .13, now + t + .012);
        g.gain.exponentialRampToValueAtTime(.0001, now + t + (kind === 'ok' ? .35 : .2)); o.connect(g); g.connect(ctx.destination); o.start(now + t); o.stop(now + t + .4);
      }
    } catch {}
  }
  // One clip at a time. A chain (a word, then the line) stops as soon as something newer starts or a clip is interrupted.
  function play(targets, auto = false) {
    if (dead || !playAudio) return;
    const now = Date.now(); if (!auto && now < tapUntil) return; tapUntil = now + 600;
    const gen = ++speakGen;
    (async () => {
      for (const t of targets) {
        if (dead || gen !== speakGen) return;
        let ok; try { ok = await playAudio(t); } catch { ok = false; }
        if (dead || gen !== speakGen || ok === null) return;
        if (ok === false) { research.error('audio', 'audio_unavailable'); if (!auto) tell('朗讀暫時未能播放，可以先看詩句，稍後再試。'); return; }
      }
    })();
  }
  const line = i => ({text: C.lines[i]});

  // ---------- effects ----------
  function spawn(cls, style, html = '', ms = 1600) {
    if (reducedMotion || dead) return null;
    const el = doc.createElement('i'); el.className = cls; el.setAttribute('style', style); el.innerHTML = html; q('.qx-fx').append(el); later(() => el.remove(), ms); return el;
  }
  // fx live outside the camera, so a point in the painting is mapped through the current zoom
  function toStage(x, y) { const [s, cx, cy] = camFor(shown() === TOTAL ? 5 : shown()); return [cx + (x - cx) * s, cy + (y - cy) * s]; }
  function fxAt(cls, x, y, html = '', ms = 1600, extra = '') { const [sx, sy] = toStage(x, y); return spawn(cls, `--x:${sx}%;--y:${sy}%;${extra}`, html, ms); }

  // ---------- idle help ----------
  function stopIdle() { if (idleId) { view.clearTimeout(idleId); timers.delete(idleId); idleId = 0; } q('.qx-hand').classList.remove('is-on', 'is-press'); qa('.qx-target.is-hint').forEach(el => el.classList.remove('is-hint')); }
  function waitIdle(ms = 6000) {
    stopIdle(); if (!live() || waiting) return;
    idleId = later(() => {
      idleId = 0; if (!live() || waiting) return;
      const t = qa('.qx-target:not([hidden]):not(:disabled)')[0] || qa('.qx-runner:not(:disabled)')[0]; if (!t) return;
      const sr = stage.getBoundingClientRect(), r = t.getBoundingClientRect();
      if (!sr.width) return;
      const hand = q('.qx-hand');
      hand.style.setProperty('--x', `${(r.left + r.width / 2 - sr.left) / sr.width * 100}%`); hand.style.setProperty('--y', `${(r.top + r.height / 2 - sr.top) / sr.height * 100}%`);
      hand.classList.toggle('is-press', step === 5); hand.classList.add('is-on'); t.classList.add('is-hint'); research.hint(steps[step].id, 'demo');
      idleId = later(() => { idleId = 0; q('.qx-hand').classList.remove('is-on'); }, 4200);
    }, ms);
  }

  // ---------- actions ----------
  function settle(message, lock = 380) { lockUntil = Date.now() + (reducedMotion ? Math.min(lock, 120) : lock); render(); save(); if (message) tell(message); waitIdle(); }
  function finishStep(message, words) {
    waiting = true; selected = null; stopIdle(); render(); save(); tone('ok'); tell(message);
    play([...words, line(step)], true);
    onProgress?.({completed: step + 1, total: TOTAL});
    if (step === TOTAL - 1) finishGame();
    else later(() => { if (live() && waiting) refocus(true); }, 50);
  }
  function finishGame() {
    step = TOTAL; waiting = false; save(); render(); refocus();
    if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
  }
  function nextStep() {
    if (!live() || !waiting) return;
    research.action(steps[step].id, 'next');
    step++; count = 0; picks = new Set(); waiting = false; selected = null; carve = 0; releases = 0;
    lockUntil = Date.now() + (reducedMotion ? 150 : 600); save(); render(); refocus(true);
    tell(['', '老人家背着一大捆柴，走得好辛苦。', '書生要去很遠很遠的地方。', '山上有幾條小溪，水很少很少。', '白色的是騏驥，跑得最快；拉車的是駑馬，走得很慢。', '書生想在硬硬的石頭上刻字。'][step]);
    research.present(steps[step].id, {position: step, total: TOTAL}); waitIdle();
  }
  function addSoil() {
    count = Math.min(3, count + 1); research.answer('s1', `soil.${count}`, true); tone('thud');
    fxAt('qx-clod', 27, 30, `<img src="${art('soil')}" alt="">`, 1100);
    if (count === 3) { play([W.xing]); settle('一筐一筐堆成了高山，山上風雨興起來了！'); }
    else settle(count === 1 ? '倒下一筐土，山長高了一點。再來！' : '山又高了一些，還差一筐。');
  }
  function addWater() {
    count = Math.min(6, count + 1); const w = count - 3; research.answer('s1', `drop.${w}`, true); tone('drip');
    fxAt('qx-fall', 64, 60, dropSvg, 1100); fxAt('qx-ripple', 64, 90, '', 1600, `--d:600ms`);
    if (w === 3) finishStep('積水成了深淵，蛟龍從水裏出來了！', [W.jiao]);
    else { if (w === 2) play([W.yuan]); settle(w === 1 ? '一滴水落下，潭水深了一點。' : '水越積越多，潭變深了。'); }
  }
  function give(key) {
    if (picks.has(key)) return;
    picks.add(key); research.answer('s2', key, true); tone('ok');
    fxAt('qx-orb', 20, 52, '', 1500, '--tx:27cqw');
    settle(picks.size === 2 ? '老人家笑了。好事一件一件積起來，書生的心也亮了。點一點他的書。' : `把${gifts[key].name}送給老人家，做了一件好事。`);
  }
  function readBook() {
    count = 1; research.action('s2', 'book'); finishStep('積善成德：做好事成了習慣，自然越來越明白道理。', [W.de]);
  }
  function walk() {
    count = Math.min(6, count + 1); research.action('s3', `half.${count}`); tone('hoof');
    if (count === 1) play([W.kui]);
    if (count === 6) finishStep('一個半步一個半步，積起來就走到千里之外了！', []);
    else settle(['', '「蹞步」就是半步。再邁一步！', '又走了半步。', '一點一點向前走。', '路越走越遠了。', '還差一個半步！'][count], 220);
  }
  function flow(key) {
    if (picks.has(key)) return;
    picks.add(key); research.action('s4', `stream.${key}`); tone('drip');
    if (picks.size === 3) { later(() => { if (!dead && step === 3) tone('ok'); }, 900); finishStep('三條小溪匯在一起，成了大江，流進大海！', [W.jiang]); }
    else settle(picks.size === 1 ? '小溪流下來了，可是水還很少。' : '兩條小溪匯在一起，水多了。');
  }
  function leap() {
    if (count >= 1 || leaping) return;
    research.action('s5', 'leap'); leaping = true; tone('hoof'); render();
    play([W.qi, W.ji]);
    later(() => { leaping = false; count = 1; settle('騏驥一躍，跳得好遠！可是牠只跳一下，就停下來吃草了。輪到駑馬了。', 0); }, reducedMotion ? 50 : 900);
  }
  function drive() {
    if (count < 1 || leaping) return;
    count = Math.min(1 + DRIVES, count + 1); const k = count - 1; research.action('s5', `drive.${k}`); tone('hoof');
    if (k === 1) play([W.nu, W.jia]);
    fxAt('qx-pop', cartX(k) + 17, 76, '駕！', 900);
    if (k >= DRIVES) finishStep('駑馬走了十駕，比只跳一下的騏驥遠得多。功在不舍！', []);
    else settle(cartX(k) > STEED_LAND && cartX(k - 1) <= STEED_LAND ? '駑馬追過騏驥了！不要停，繼續走。' : `第${NUMS[k - 1]}駕，一天又一天地走。`, 220);
  }
  // ---- 鍥而不舍: the chisel only cuts while held ----
  function holdStart(source) {
    if (!live() || waiting || step !== 5 || hold || carve >= 1) return;
    stopIdle(); hold = {t0: performance.now(), last: performance.now(), source, bites: 0};
    if (carve === 0 && releases === 0) play([W.qie]);
    research.action('s6', 'hold'); tell('刻刀一點一點刻進石頭裏……不要放手！'); render();
    const tick = now => {
      if (dead || !hold) return;
      const dt = Math.min(80, now - hold.last); hold.last = now;
      carve = Math.min(1, carve + dt / HOLD_MS);
      const bite = Math.floor(carve * 40); if (bite !== hold.bites) { hold.bites = bite; tone('scrape'); if (bite % 3 === 0) chip(); }
      paintCarve();
      if (carve >= 1) { holdEnd(true); return; }
      raf = view.requestAnimationFrame(tick);
    };
    raf = view.requestAnimationFrame(tick);
  }
  function chip() { const y = 508 + carve * 260; fxAt('qx-chip', 68.4 + (Math.random() - .5) * 3, y / 9, '', 700, `--dx:${(Math.random() * 2 - 1) * 3}cqw`); }
  function paintCarve() {
    q('.qx-cut-rect').setAttribute('height', String(Math.round(carve * 260))); root.style.setProperty('--carve', String(carve));
    const bar = q('.qx-bar>i'); if (bar) bar.style.width = `${Math.round(carve * 100)}%`;
  }
  function holdEnd(full = false) {
    if (!hold) return;
    const h = hold; hold = null; if (raf) { view.cancelAnimationFrame(raf); raf = 0; }
    if (dead) return;
    if (!full && carve < 1 && performance.now() - h.t0 < 350) { carve = Math.min(1, carve + TAP_CUT); tone('scrape'); chip(); paintCarve(); }
    if (carve >= 1) { carve = 1; research.answer('s6', 'carved', true); finishStep('鍥而不舍，金石可鏤：一直刻下去，連金石也能刻出花紋！', [W.lou]); return; }
    releases++; research.action('s6', `release.${Math.min(releases, 9)}`);
    play([releases % 2 ? W.she : W.xiu]);
    settle('鍥而舍之，朽木不折——刻一下就停，連爛木頭也刻不斷。刻痕還在，再按住試試！');
  }
  function addFor(where) {
    if (!live() || waiting || busy()) return;
    if (step === 0 && where === 'mount') addSoil();
    else if (step === 0 && where === 'pool') addWater();
    else if (step === 1 && where === 'elder') { const k = selected && gifts[selected] ? selected : Object.keys(gifts).find(g => !picks.has(g)); if (k) { selected = null; give(k); } }
  }
  function pickItem(key) {
    if (!live() || waiting) return;
    if (picks.has(key)) return;
    selected = selected === key ? null : key; render();
    if (selected) { refocus(true); tell(`拿起了${q(`[data-qx-item="${key}"]`).textContent.trim()}，再點${step === 1 ? '老人家' : key === 'soil' ? '山腳' : '水潭'}。`); }
  }
  function hitTarget(el) {
    if (!live() || waiting || busy()) return;
    const k = el.dataset.qxTarget;
    if (k === 'mount' || k === 'pool' || k === 'elder') addFor(k);
    else if (k === 'book') readBook();
    else if (k === 'foot') walk();
    else if (k === 'spring') flow(el.dataset.qxSpring);
    else if (k === 'steed') leap();
    else if (k === 'cart') drive();
  }
  function act(k) {
    if (k === 'next') { nextStep(); return; }
    if (!live() || waiting) return;
    if (k === 'walk' && !busy()) walk();
    else if (k === 'leap') leap();
    else if (k === 'drive' && !busy()) drive();
  }

  // ---------- keyboard focus ----------
  const visible = el => !el.disabled && !el.closest('[hidden]');
  function refocus(force) {
    if (!keyboard) return; const a = doc.activeElement;
    if (!force && root.contains(a) && visible(a)) return;
    ['[data-qx-act="next"]', '[data-qx-item]', '[data-qx-act]', '.qx-target', '.qx-runner', '[data-qx-listen]'].flatMap(qa).find(visible)?.focus({preventScroll: true});
  }

  // ---------- pointer: drag items, hold the chisel ----------
  function targetAt(x, y) {
    return qa('.qx-target').find(el => { if (el.hidden || el.disabled) return false; const r = el.getBoundingClientRect(), pad = 14; return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; }) || null;
  }
  function endDrag() { const d = drag; drag = null; if (!d) return null; d.ghost?.remove(); d.over?.classList.remove('is-over'); d.item?.classList.remove('is-source'); try { d.item?.releasePointerCapture(d.id); } catch {} return d; }
  function down(e) {
    if (e.button > 0 || e.isPrimary === false) return;
    const holdEl = e.target.closest?.('[data-qx-act="hold"],[data-qx-target="stone"]');
    if (holdEl) { if (holdEl.disabled || hold || drag) return; try { holdEl.setPointerCapture(e.pointerId); } catch {} hold = null; holdStart(`p${e.pointerId}`); if (hold) hold.el = holdEl; if (e.cancelable) e.preventDefault(); return; }
    const item = e.target.closest?.('[data-qx-item]');
    if (!item || drag || item.disabled || !live() || waiting) return;
    drag = {id: e.pointerId, item, key: item.dataset.qxItem, x: e.clientX, y: e.clientY, moved: false, ghost: null, over: null};
    try { item.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    if (hold && hold.source === `p${e.pointerId}`) { if (e.cancelable) e.preventDefault(); return; }
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (!drag.moved) {
      drag.moved = true; selected = drag.key; render(); drag.item.classList.add('is-source');
      const g = doc.createElement('div'); g.className = 'qx-ghost'; g.setAttribute('aria-hidden', 'true');
      g.innerHTML = drag.key === 'drop' ? `<i class="qx-drop-icon">${dropSvg}</i>` : `<img src="${art(drag.key === 'soil' ? 'soil' : gifts[drag.key].img)}" alt="">`;
      root.append(g); drag.ghost = g;
    }
    drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
    const over = targetAt(e.clientX, e.clientY); if (over !== drag.over) { drag.over?.classList.remove('is-over'); over?.classList.add('is-over'); drag.over = over; }
  }
  function up(e) {
    if (hold && hold.source === `p${e.pointerId}`) { suppressUntil = Date.now() + 600; holdEnd(false); return; }
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag(); if (!d.moved) return; suppressUntil = Date.now() + 600;
    const t = e.type === 'pointerup' ? targetAt(e.clientX, e.clientY) : null;
    if (t) { selected = d.key; addFor(t.dataset.qxTarget); }
    else if (e.type === 'pointerup') { research.action('drop', 'miss'); tone('soft'); tell('放到發亮的圈圈上就可以了。'); }
    if (live() && selected === d.key && !t) { selected = null; render(); }
  }

  // ---------- images ----------
  async function load() {
    if (loadId) research.retry('assets');
    const id = ++loadId; ready = false; const box = q('.qx-loading'); box.hidden = false; box.querySelector('span').textContent = '畫卷正在展開…'; q('[data-qx-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => { if (dead || id !== loadId) return; research.error('assets'); box.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-qx-retry]').hidden = false; stage.setAttribute('aria-busy', 'false'); };
    try {
      if (id > 1) for (const img of root.querySelectorAll('img')) { if (img.complete && img.naturalWidth) continue; const u = new URL(img.src); u.searchParams.set('retry', String(id)); img.src = u.href; }
      // wait for this step's painting and the small sprites; the other paintings keep loading in the background
      const scene = Math.min(shown(), TOTAL - 1), need = [...root.querySelectorAll('img')].filter(img => !img.matches('.qx-scene') || +img.dataset.qxScene === scene);
      await loadImages(need, {onTimeout: unavailable});
      if (dead || id !== loadId) return;
      ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); render();
      if (live() && !waiting) { research.present(steps[step].id, {position: step, total: TOTAL}); waitIdle(); }
      onProgress?.({completed: shown(), total: TOTAL});
    } catch { unavailable(); }
  }

  const opt = {signal: abort.signal};
  root.addEventListener('pointerdown', down, opt); root.addEventListener('pointermove', move, {...opt, passive: false});
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up, opt);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.qx-stage,[data-qx-item],[data-qx-act]') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) { endDrag(); holdEnd(false); } }, opt);
  view.addEventListener('blur', () => { endDrag(); if (hold) holdEnd(false); }, opt);
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-qx-retry]')) { void load(); return; }
    if (t.closest('[data-qx-listen]')) { if (!dead) { research.hint(shown() === TOTAL ? 'game' : steps[shown()].id, 'audio'); play([line(verseIndex())]); } return; }
    const word = t.closest('[data-qx-word]'); if (word) { if (!dead) { research.hint(shown() === TOTAL ? 'game' : steps[shown()].id, 'audio'); play([W[word.dataset.qxWord]]); } return; }
    if (t.closest('[data-qx-act="hold"],[data-qx-target="stone"]')) return; // handled by pointer / key hold
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    const a = t.closest('[data-qx-act]'); if (a) { act(a.dataset.qxAct); return; }
    const item = t.closest('[data-qx-item]'); if (item) { pickItem(item.dataset.qxItem); return; }
    const target = t.closest('[data-qx-target]'); if (target) { hitTarget(target); return; }
  }, opt);
  root.addEventListener('keydown', e => {
    keyboard = true;
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('[data-qx-act="hold"],[data-qx-target="stone"]')) { e.preventDefault(); if (!e.repeat && !hold) holdStart('key'); return; }
    if (e.key === 'Escape' && selected && live()) { selected = null; render(); tell('放下了。想再拿，就點一下。'); }
  }, opt);
  root.addEventListener('keyup', e => { if ((e.key === ' ' || e.key === 'Enter') && hold?.source === 'key') { e.preventDefault(); holdEnd(false); } }, opt);
  root.addEventListener('pointerdown', () => { keyboard = false; }, {...opt, capture: true});
  render();
  tell(shown() === TOTAL ? '鍥而不舍，金石可鏤。' : step || count ? '接着做下去，不要停喔。' : '荀子說：學習要一點一點積累。先來堆一座山！');
  void load();
  return {
    showSolution() { if (dead || solved) return; endDrag(); if (hold) { hold = null; if (raf) view.cancelAnimationFrame(raf); raf = 0; } stopIdle(); research.hint('game', 'reveal'); solved = true; selected = null; waiting = false; render(); tell('土積成山、水積成淵；半步積成千里，小流匯成江海；駑馬十駕，鍥而不舍。'); },
    reset() {
      if (dead || readOnly) return; endDrag(); hold = null; if (raf) view.cancelAnimationFrame(raf); raf = 0; research.reset();
      timers.forEach(id => view.clearTimeout(id)); timers.clear(); idleId = 0; q('.qx-fx').replaceChildren(); stopIdle();
      step = 0; count = 0; picks = new Set(); carve = 0; releases = 0; waiting = false; leaping = false; solved = false; reported = false; selected = null; lockUntil = 0; speakGen++;
      render(); tell('荀子說：學習要一點一點積累。先來堆一座山！'); save(); onProgress?.({completed: 0, total: TOTAL});
      if (ready) { research.present('s1', {position: 0, total: TOTAL}); waitIdle(); } else void load();
    },
    destroy() { if (dead) return; endDrag(); hold = null; dead = true; loadId++; speakGen++; abort.abort(); if (raf) view.cancelAnimationFrame(raf); timers.forEach(id => view.clearTimeout(id)); timers.clear(); try { void ctx?.close().catch(() => {}); } catch {} root.remove(); }
  };
}
