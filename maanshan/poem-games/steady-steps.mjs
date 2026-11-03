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
    // scene 3 is repainted with the path left empty: the scholar now walks it frame by frame
    scenes: Object.freeze([1, 2, 3, 4, 5, 6].map(n => n === 3 ? 'quan-xue/game/road-empty.webp' : `quan-xue/scene-${n}.webp`)),
    walk: Object.freeze([1, 2, 3, 4, 5, 6].map(n => `quan-xue/game/walk-${n}.webp`)),
    soil: 'quan-xue/game/soil-basket.webp', bowl: 'quan-xue/game/water-bowl.webp', peaches: 'quan-xue/game/peaches.webp',
    steedLeap: 'quan-xue/game/steed-leap.webp', steedRest: 'quan-xue/game/steed-graze.webp', cart: 'quan-xue/game/cart-horse.webp',
    wood: 'quan-xue/game/firewood.webp', boySad: 'quan-xue/game/boy-sad.webp', boyHappy: 'quan-xue/game/boy-happy.webp',
    grannyCold: 'quan-xue/game/granny-cold.webp', grannyHappy: 'quan-xue/game/granny-happy.webp', seal: 'quan-xue/game/seal-stamp.webp',
    grannyThirsty: 'quan-xue/game/granny-thirsty.webp', grannyDrink: 'quan-xue/game/granny-drink.webp',
    footL: 'quan-xue/game/foot-a.webp', footR: 'quan-xue/game/foot-b.webp', flowDry: 'quan-xue/game/flow-dry.webp', flowWet: 'quan-xue/game/flow-wet.webp', flowSea: 'quan-xue/game/flow-sea.webp'
  }),
  // Exactly poems-round3.json line.text, so playAudio({text}) plays the official recitation.
  lines: Object.freeze(['積土成山，風雨興焉；積水成淵，蛟龍生焉', '積善成德，而神明自得，聖心備焉', '故不積蹞步，無以至千里',
    '不積小流，無以成江海', '騏驥一躍，不能十步；駑馬十駕，功在不舍', '鍥而舍之，朽木不折；鍥而不舍，金石可鏤']),
  knowledge: '功在不舍：一直不停下來，比天生跑得快更重要。'
});
const C = STEADY_STEPS, TOTAL = 6, KNOWLEDGE = C.knowledge;
const HOLD_MS = 3200;           // a full carve with the finger held down the whole time
const TAP_CUT = .34;            // a quick tap still cuts a good bite, so three taps (or keyboard presses) also finish
const DRIVE_BATCH = 4;          // one tap on the cart walks up to four 駕, so 十駕 takes three taps
const DRIVES = 10;              // 駑馬十駕
const steps = [
  {id: 's1', short: '堆土、積水'}, {id: 's2', short: '積善'}, {id: 's3', short: '蹞步'},
  {id: 's4', short: '小流'}, {id: 's5', short: '十駕'}, {id: 's6', short: '鍥而不舍'}
];
// 積善成德: one person comes at a time — a thirsty grandmother (water), a hungry boy (peaches), a cold grandmother (firewood).
// Each gift fills one 善; when all three are filled the red seal comes down by itself and leaves 德.
const gifts = {water: {name: '一碗水', img: 'bowl', to: 'elder'}, peaches: {name: '兩個桃子', img: 'peaches', to: 'boy'}, wood: {name: '一捆柴', img: 'wood', to: 'granny'}};
const needs = {elder: '婆婆口渴了，要喝水喔。', boy: '小弟弟肚子餓了，要吃桃子喔。', granny: '老婆婆好冷，要柴來生火喔。'};
const VISIT = ['water', 'peaches', 'wood'];
const who = {water: '口渴的婆婆', peaches: '肚子餓的小弟弟', wood: '怕冷的老婆婆'};
const arrive = {peaches: '又有人來了：小弟弟肚子餓了。', wood: '又有人來了：老婆婆好冷。'};
const giftFor = where => Object.keys(gifts).find(k => gifts[k].to === where);
// traced on road-empty.webp: the footprints follow the middle of the path up the S-bend
const feet = [[42.5, 85.6, 3.4], [45, 75.6, 3], [47.8, 67.8, 2.7], [50.6, 61.1, 2.4], [53.8, 55.6, 2.1], [58.1, 53.6, 1.9]];
const trail = [[56.3, 50.6], [55.6, 47.8], [57.5, 45], [60, 42.2], [62.5, 40], [67.5, 37.8], [71.3, 34.4]];
// 小流: a dry valley (flow-dry). Each tapped spring fades in its own pre-cut wet stream (flow-a/b/c, revealed left to right
// with clip-path); the third one floods the whole valley (flow-wet) and the sea (flow-sea) fills the right side.
const springs = {
  a: {x: 19, y: 9},
  b: {x: 19, y: 36},
  c: {x: 14, y: 67}
};
const NUMS = '一二三四五六七八九十';
const DROPS = ['mount', 'pool', 'elder', 'boy', 'granny'];
const CUT_TOP = 584, CUT_H = 198; // 不舍 sit centred in the sunk panel on the stone face (x 1018–1132, y 568–796)
const cartX = k => 2 + k * 7.6, STEED_LAND = 30;
const ear = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const dropSvg = '<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10 1.5C7 7 2.5 12.4 2.5 18.2a7.5 7.5 0 0 0 15 0C17.5 12.4 13 7 10 1.5Z"/><path class="qx-shine" d="M6.6 17.5c0-2 .9-3.8 2-5.2"/></svg>';
const chiselSvg = '<svg viewBox="0 0 64 64" aria-hidden="true"><path class="qx-ch-handle" d="M40 6l10 10-14 14-10-10Z"/><path class="qx-ch-band" d="M27 19l10 10-3 3-10-10Z"/><path class="qx-ch-blade" d="M24 22l10 10L12 54c-2 2-5 2-6 0s-2-4 0-6Z"/></svg>';
const icon = body => `<svg class="qx-how-icon" viewBox="0 0 40 40" aria-hidden="true">${body}<path class="qx-how-hand" d="M17 36V20a2.6 2.6 0 0 1 5.2 0v8l1.4-.4v-2.2a2.6 2.6 0 0 1 5.2 0v2.6l1-.1a2.5 2.5 0 0 1 4.2 1.8V36"/></svg>`;
const howIcons = {
  drag: icon('<path class="qx-how-mark" d="M4 8h14m-4-4 4 4-4 4"/><rect class="qx-how-mark" x="3" y="14" width="9" height="7" rx="2"/>'),
  tap: icon('<path class="qx-how-mark" d="M13 12a7 7 0 0 1 13 0M9 10a11 11 0 0 1 21 0"/>'),
  hold: icon('<circle class="qx-how-mark" cx="19.6" cy="12" r="8" stroke-dasharray="38 50"/><path class="qx-how-mark" d="M19.6 7v5l3 2"/>')
};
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
  let stamping = false, linger = null, loadId = 0, suppressUntil = 0, lockUntil = 0, speakGen = 0, tapUntil = 0, ctx = null, idleId = 0, keyboard = false, raf = 0, leaping = false, driving = false;
  // 怎麼玩 card: shown on a fresh start; play (and the demo finger) waits until 開始.
  let howto = !finishedBefore && step === 0 && count === 0 && picks.size === 0, handRaf = 0, demos = 0, misses = 0, help = false;
  const uidv = `qx${++uid}`;
  const research = createProcessResearch(onResearch, {prefix: 'game.steady', alive: () => !dead});
  const art = key => file(C.art[key]);
  const root = doc.createElement('section');
  root.className = `poem-steady-steps${reducedMotion ? ' is-reduced' : ''}`;
  root.setAttribute('aria-label', '功在不舍');
  root.innerHTML = `<div class="qx-layout">
    <div class="qx-head"><p class="qx-instruction"></p><div class="qx-head-r"><button type="button" class="qx-howbtn" data-qx-howto aria-haspopup="dialog">怎麼玩？</button><span class="qx-progress"></span></div></div>
    <div class="qx-stage" aria-busy="true">
      <div class="qx-cam">
        ${C.art.scenes.map((p, i) => `<img class="qx-scene" data-qx-scene="${i}" src="${file(p)}" alt="" width="1600" height="900" draggable="false">`).join('')}
        <div class="qx-layer" data-qx-layer="0">
          <i class="qx-fog qx-fog-m"></i>
          <i class="qx-rain"></i>
          <svg class="qx-wash" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <radialGradient id="${uidv}-cl"><stop offset="0" stop-color="#5e6f73" stop-opacity=".5"/><stop offset=".6" stop-color="#7d8d90" stop-opacity=".22"/><stop offset="1" stop-color="#9aa8aa" stop-opacity="0"/></radialGradient>
              <radialGradient id="${uidv}-pl"><stop offset="0" stop-color="#2f6f78" stop-opacity=".42"/><stop offset=".35" stop-color="#5aa3ad" stop-opacity=".3"/><stop offset=".5" stop-color="#d9f3f5" stop-opacity=".34"/><stop offset=".62" stop-color="#6cb2bb" stop-opacity=".18"/><stop offset=".78" stop-color="#e6f7f8" stop-opacity=".22"/><stop offset="1" stop-color="#9fd3da" stop-opacity="0"/></radialGradient>
              <linearGradient id="${uidv}-sc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#dfe6e2"/></linearGradient>
              <filter id="${uidv}-s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
            </defs>
            <g class="qx-cloud" filter="url(#${uidv}-s)"><ellipse cx="330" cy="70" rx="300" ry="78" fill="url(#${uidv}-cl)"/><ellipse cx="170" cy="120" rx="190" ry="62" fill="url(#${uidv}-cl)"/><ellipse cx="560" cy="110" rx="210" ry="58" fill="url(#${uidv}-cl)"/></g>
            <g class="qx-deep"><ellipse cx="1120" cy="800" rx="380" ry="74" fill="url(#${uidv}-pl)"/></g>
          </svg>
          <i class="qx-fog qx-fog-d"></i><i class="qx-pool"></i><i class="qx-glow qx-glow-dragon"></i>
          <button type="button" class="qx-target" data-qx-target="mount" data-mg-target style="--x:27%;--y:41%;--w:21%;--h:22%"><span>山腳</span></button>
          <button type="button" class="qx-target" data-qx-target="pool" style="--x:64%;--y:89%;--w:22%;--h:16%"><span>水潭</span></button>
        </div>
        <div class="qx-layer" data-qx-layer="1">
          <b class="qx-thanks">謝謝你！</b>
          <span class="qx-person qx-elder" data-qx-person="water"><img class="qx-p-sad" src="${art('grannyThirsty')}" alt="" draggable="false"><img class="qx-p-happy" src="${art('grannyDrink')}" alt="" draggable="false"></span>
          <span class="qx-person qx-boy" data-qx-person="peaches"><img class="qx-p-sad" src="${art('boySad')}" alt="" draggable="false"><img class="qx-p-happy" src="${art('boyHappy')}" alt="" draggable="false"></span>
          <span class="qx-person qx-granny" data-qx-person="wood"><img class="qx-p-sad" src="${art('grannyCold')}" alt="" draggable="false"><img class="qx-p-happy" src="${art('grannyHappy')}" alt="" draggable="false"></span>
          <button type="button" class="qx-target" data-qx-target="elder" style="--x:58%;--y:72%;--w:14%;--h:46%;--ly:-2%"><span>口渴的婆婆</span></button>
          <button type="button" class="qx-target" data-qx-target="boy" style="--x:58%;--y:78%;--w:13%;--h:36%;--ly:-2%"><span>小弟弟</span></button>
          <button type="button" class="qx-target" data-qx-target="granny" style="--x:58%;--y:76%;--w:14%;--h:40%;--ly:-2%"><span>怕冷的老婆婆</span></button>
          <div class="qx-deedcard" aria-hidden="true">
            <img class="qx-stamp" src="${art('seal')}" alt="" draggable="false">
            <i class="qx-stampbox"><b class="qx-de">德</b></i>
            <b class="qx-de-word">積善成德</b>
            <span class="qx-deeds">${Object.keys(gifts).map(k => `<i data-qx-deed="${k}">善</i>`).join('')}</span>
          </div>
        </div>
        <div class="qx-layer" data-qx-layer="2">
          ${feet.map(([x, y, w], i) => `<i class="qx-foot${i % 2 ? ' is-right' : ''}" data-qx-foot="${i}" style="--x:${x}%;--y:${y}%;--w:${w}%"><img src="${art(i % 2 ? 'footR' : 'footL')}" alt="" draggable="false"></i>`).join('')}
          ${trail.map(([x, y], i) => `<i class="qx-foot is-trail${i % 2 ? ' is-right' : ''}" style="--x:${x}%;--y:${y}%;--w:${1.6 - i * .15}%;--d:${i * 140}ms"><img src="${art(i % 2 ? 'footR' : 'footL')}" alt="" draggable="false"></i>`).join('')}
          <span class="qx-flag" style="--x:74%;--y:29%">千里</span>
          <span class="qx-walker" style="--x:${feet[0][0]}%;--y:${feet[0][1]}%;--h:30%">${C.art.walk.map((p, i) => `<img data-qx-frame="${i}" data-qx-late="2" src="${file(p)}" alt="" draggable="false">`).join('')}</span>
          <button type="button" class="qx-target qx-target-foot" data-qx-target="foot" style="--x:${feet[1][0]}%;--y:${feet[1][1]}%;--w:8%;--h:11%"><span>半步</span></button>
        </div>
        <div class="qx-layer" data-qx-layer="3">
          <img class="qx-flowimg" data-qx-late="3" src="${art('flowDry')}" alt="" draggable="false">
          ${Object.keys(springs).map(k => `<img class="qx-wetimg" data-qx-stream="${k}" data-qx-late="3" src="${file(`quan-xue/game/flow-${k}.webp`)}" alt="" draggable="false">`).join('')}
          <img class="qx-wetall" data-qx-late="3" src="${art('flowWet')}" alt="" draggable="false">
          <img class="qx-seaimg" data-qx-late="3" src="${art('flowSea')}" alt="" draggable="false">
          <i class="qx-seaglint" aria-hidden="true"></i>
          ${Object.entries(springs).map(([k, sp]) => `<button type="button" class="qx-target qx-spring" data-qx-target="spring" data-qx-spring="${k}" style="--x:${sp.x}%;--y:${sp.y}%;--w:7.5%;--h:12%" aria-label="讓這條小溪流下去">${dropSvg}</button>`).join('')}
        </div>
        <div class="qx-layer" data-qx-layer="4">
          <i class="qx-mist qx-mist-a"></i><i class="qx-mist qx-mist-b"></i><i class="qx-track"></i>
          <svg class="qx-road" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><path d="M0 680C200 674 420 684 640 678S1100 672 1600 680"/><path d="M0 848C260 842 520 852 800 846S1300 840 1600 848"/></svg>
          ${[...NUMS].map((n, i) => `<span class="qx-tick" data-qx-tick="${i}" style="--x:${cartX(i + 1) + 19}%">${n}</span>`).join('')}
          <span class="qx-goal" style="--x:97.5%">十駕</span>
          <button type="button" class="qx-runner qx-steed" data-qx-target="steed" style="--x:2%" aria-label="騏驥，點一下讓牠跳">
            <img class="qx-steed-rest" src="${art('steedRest')}" alt="" draggable="false"><img class="qx-steed-leap" src="${art('steedLeap')}" alt="" draggable="false"></button>
          <button type="button" class="qx-runner qx-cart" data-qx-target="cart" style="--x:2%" aria-label="駑馬拉車，點一下走一駕"><img src="${art('cart')}" alt="" draggable="false"></button>
        </div>
        <div class="qx-layer" data-qx-layer="5">
          <i class="qx-glow qx-glow-gold"></i>
          <svg class="qx-carve" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <clipPath id="${uidv}-cut"><rect class="qx-cut-rect" x="1012" y="${CUT_TOP}" width="126" height="0"/></clipPath>
              <filter id="${uidv}-in" x="-20%" y="-20%" width="140%" height="140%"><feOffset dx="2.5" dy="3"/><feGaussianBlur stdDeviation="1.6" result="o"/><feComposite in="SourceGraphic" in2="o" operator="out" result="edge"/><feFlood flood-color="#f4efe2" flood-opacity=".75"/><feComposite in2="edge" operator="in" result="hl"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="hl"/></feMerge></filter>
            </defs>
            <g class="qx-plaque"><rect class="qx-plaque-hl" x="1020.5" y="570.5" width="114" height="228" rx="7"/><rect x="1018" y="568" width="114" height="228" rx="7"/></g>
            <g class="qx-guide"><text x="1075" y="630">不</text><text x="1075" y="734">舍</text></g>
            <g clip-path="url(#${uidv}-cut)" filter="url(#${uidv}-in)" class="qx-cutg"><text x="1075" y="630">不</text><text x="1075" y="734">舍</text></g>
          </svg>
          <i class="qx-tip" aria-hidden="true">${chiselSvg}</i>
          <button type="button" class="qx-target qx-stone" data-qx-target="stone" style="--x:67.2%;--y:75.8%;--w:7.1%;--h:25.3%" aria-label="石頭，按住刻刀"><span>按住</span></button>
        </div>
      </div>
      <div class="qx-fx" aria-hidden="true"></div>
      <div class="qx-caption" hidden></div>
      <div class="qx-howto" role="dialog" aria-labelledby="${uidv}-how" hidden><div class="qx-howto-card">
        <h3 id="${uidv}-how">怎麼玩</h3>
        <ol><li><b>1</b>${howIcons.drag}<span>把東西拖到發亮的圈圈</span></li><li><b>2</b>${howIcons.tap}<span>點一點發亮的東西</span></li><li><b>3</b>${howIcons.hold}<span>刻字時按住不放手</span></li></ol>
        <button type="button" class="qx-start" data-qx-start>開始</button>
      </div></div>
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
    </div><i class="qx-hand" aria-hidden="true">${handSvg}</i></div>`;
  holder.append(root);
  const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)], stage = q('.qx-stage'), cam = q('.qx-cam');
  const tell = t => { if (!dead) q('.qx-feedback').textContent = t; };
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const shown = () => (solved || readOnly ? TOTAL : step);
  const live = () => !dead && ready && !readOnly && !solved && step < TOTAL && !howto;
  const busy = () => Date.now() < lockUntil;
  const state = () => ({version: 1, step, count, picks: [...picks], carve: Math.round(carve * 100), releases, waiting});
  const save = () => { if (!dead && !readOnly && !solved) onState?.(state()); };
  function stepComplete() {
    return step === 0 ? count >= 6 : step === 1 ? picks.size === 3 && count >= 1 : step === 2 ? count >= 6 : step === 3 ? picks.size === 3 : step === 4 ? count >= 1 + DRIVES : step === 5 ? carve >= 1 : true;
  }
  const verseIndex = () => Math.min(shown(), TOTAL - 1);

  // ---------- view ----------
  function camFor(n) {
    if (n === 0 && count >= 6) return [1.22, 66, 30];
    if (n === 2) return [1 + Math.min(count, 6) * .065, 60, 46];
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
    root.style.setProperty('--soil', String(soil / 3)); root.style.setProperty('--qx-rise', String(soil / 3)); root.style.setProperty('--water', String(water / 3)); root.style.setProperty('--qx-wv', String(water / 3 * .92));
    root.classList.toggle('is-rain', scene === 0 && soil === 3); root.classList.toggle('is-dragon', scene === 0 && water === 3);
    root.classList.toggle('is-soil-done', soil === 3);
    // step 2
    const given = scene > 1 ? 3 : picks.size, guest = scene === 1 ? linger || VISIT.find(k => !picks.has(k)) || 'wood' : null;
    qa('[data-qx-person]').forEach(el => { const k = el.dataset.qxPerson; el.classList.toggle('is-happy', scene > 1 || picks.has(k)); el.classList.toggle('is-here', k === guest); });
    qa('[data-qx-deed]').forEach(el => el.classList.toggle('is-on', scene > 1 || picks.has(el.dataset.qxDeed)));
    root.classList.toggle('is-thanked', scene === 1 && !!linger);
    root.classList.toggle('is-deeds-full', given === 3); root.classList.toggle('is-stamped', scene > 1 || scene === 1 && count >= 1);
    // step 3
    const walked = scene > 2 ? 6 : scene === 2 ? count : 0;
    qa('[data-qx-foot]').forEach((el, i) => el.classList.toggle('is-on', i < walked));
    root.classList.toggle('is-far', scene === 2 && walked >= 6);
    // the walker stands where the next footprint will be left; one tap = one frame of the walk + one half step
    const spot = i => i < 6 ? feet[i] : trail[0], here = spot(walked), nextFoot = spot(Math.min(walked + 1, 6)), ft = q('[data-qx-target="foot"]'), wk = q('.qx-walker');
    ft.style.setProperty('--x', `${nextFoot[0]}%`); ft.style.setProperty('--y', `${nextFoot[1]}%`);
    wk.style.setProperty('--x', `${here[0]}%`); wk.style.setProperty('--y', `${here[1] + 1.5}%`); wk.style.setProperty('--h', `${(34 - (85 - here[1]) * .6).toFixed(1)}%`);
    qa('[data-qx-frame]').forEach(el => el.classList.toggle('is-on', +el.dataset.qxFrame === walked % 6));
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
    q('.qx-cut-rect').setAttribute('height', String(Math.round(cut * CUT_H)));
    root.style.setProperty('--carve', String(cut)); root.classList.toggle('is-carved', scene === 5 && cut >= 1);
    root.classList.toggle('is-holding', !!hold);
    // targets
    const targetsOn = {mount: scene === 0 && soil < 3, pool: scene === 0 && soil === 3 && water < 3, elder: scene === 1 && !linger && guest === 'water' && !picks.has('water'), boy: scene === 1 && !linger && guest === 'peaches',
      granny: scene === 1 && !linger && guest === 'wood' && !picks.has('wood'), seal: false,
      foot: scene === 2 && walked < 6, spring: scene === 3, steed: scene === 4, cart: scene === 4, stone: scene === 5};
    for (const el of qa('[data-qx-target]')) {
      const k = el.dataset.qxTarget; let show = !!targetsOn[k] && !done;
      if (k === 'spring') show = show && !picks.has(el.dataset.qxSpring);
      const usable = show && on && (k !== 'steed' || !leapt) && (k !== 'cart' || leapt && !driving);
      if (el.classList.contains('qx-runner')) { el.disabled = !usable; el.classList.toggle('is-calling', usable); continue; }
      el.hidden = !show || readOnly || solved; el.disabled = !usable;
      el.classList.toggle('is-calling', usable && (!!selected || ['seal', 'foot', 'spring', 'stone'].includes(k) || scene === 1));
      if (DROPS.includes(k)) el.setAttribute('aria-label', selected ? `放到${el.textContent.trim()}` : `${el.textContent.trim()}：可以把材料拖到這裏`);
    }
    // tray
    const trayItems = scene === 0 ? [soil < 3 ? 'soil' : 'drop'] : scene === 1 && picks.size < 3 && !linger ? [guest] : [];
    for (const el of qa('[data-qx-item]')) {
      const k = el.dataset.qxItem, show = trayItems.includes(k) && !done && !readOnly && !solved && !waiting, given1 = picks.has(k);
      el.hidden = !show; el.disabled = !on || given1; el.classList.toggle('is-given', given1); el.classList.toggle('is-draggable', show && !given1);
      el.setAttribute('aria-pressed', String(selected === k));
      el.setAttribute('aria-label', `${el.textContent.trim()}，可以拖動，也可以點一下再點${scene === 1 ? '要它的人' : k === 'soil' ? '山腳' : '水潭'}`);
    }
    const acts = {walk: scene === 2 && walked < 6, leap: scene === 4 && !leapt, drive: scene === 4 && leapt && drives < DRIVES, hold: scene === 5 && cut < 1, next: waiting};
    for (const el of qa('[data-qx-act]')) {
      const k = el.dataset.qxAct, show = !!acts[k] && !done && !readOnly && !solved && (k === 'next' || !waiting);
      el.hidden = !show; el.disabled = !show || !live() || (k !== 'next' && waiting) || (k === 'drive' && (leaping || driving));
    }
    q('.qx-summary').hidden = !done;
    // instruction, progress and meter
    // one concrete, verb-first action naming what is on screen
    const instr = done ? '六句做完：一點一點積累，一直不停下來！' : waiting ? '按「下一句」接着玩' : [soil < 3 ? '把一筐土拖到山腳' : '把一滴水拖到水潭',
      picks.size < 3 ? (linger ? '做了一件好事！' : (guest ? `把${gifts[guest].name}送給${who[guest]}` : "")) : '三件好事，蓋上「德」印', '點書生前面發亮的地方，走半步', '點山上發亮的水滴', leapt ? '點駑馬，走滿十駕' : '點白色的騏驥跳一下', '按住石頭，刻滿兩個字'][scene];
    q('.qx-instruction').innerHTML = instr.replace(/[，：？。！]/g, '$&|').split('|').filter(Boolean).map(t => `<span>${t}</span>`).join('');
    const pr = done ? TOTAL : step + (waiting ? 1 : 0);
    q('.qx-progress').textContent = `${pr} / ${TOTAL}`; q('.qx-progress').setAttribute('aria-label', `已完成 ${pr} 句，共 ${TOTAL} 句`);
    renderMeter(scene, done, {soil, water, given, walked, drives, cut});
    const method = done ? '再聽一次最後一句。' : waiting ? '' : scene === 0 ? '可以拖過去，也可以先點，再點發亮的圈。' : scene === 1 ? (picks.size < 3 ? '一次幫一個人：把下面的東西拖到他身上，也可以點一下再點他。' : '每做一件好事，就積一個「善」。')
      : scene === 2 ? '點一下，書生就走半步，後面留下腳印。' : scene === 3 ? '點山上發亮的水滴。' : scene === 4 ? (leapt ? '一直點駑馬，或按「駑馬走一駕」。' : '先點白色的騏驥。') : '按住石頭或「按住刻刀」，不要放手。';
    q('.qx-method').textContent = method;
    const cap = waiting || done ? C.lines[scene].split(/(?<=[，；])/) : [];
    const capEl = q('.qx-caption'); capEl.hidden = !cap.length;
    if (capEl.dataset.text !== cap.join('')) { capEl.dataset.text = cap.join(''); capEl.innerHTML = cap.map(t => `<span>${t}</span>`).join(''); }
    root.classList.toggle('is-howto', howto); q('.qx-howto').hidden = !howto; q('[data-qx-howto]').hidden = readOnly;
    qa('.is-glow').forEach(el => el.classList.remove('is-glow'));
    if (help && live()) { const d = demoParts(); d?.to.classList.add('is-glow'); d?.from?.classList.add('is-glow'); }
    stage.setAttribute('aria-label', ['雲霧中的高山和深潭，一位書生站在潭邊。', '書生坐在水邊的石頭上，要幫忙的人一個一個走過來。', '一條小路彎彎曲曲，伸向遠方的群山。', '山上的小溪流下來，遠處是大海。', '白色的騏驥和拉車的駑馬在路上。', '書生拿着刻刀，在青石上刻字。'][scene]);
  }
  function renderMeter(scene, done, v) {
    const m = done ? {label: '功在不舍', pips: [], seal: '舍'} : [
      {label: v.soil < 3 ? '堆土' : '積水', pips: [0, 1, 2].map(i => i < (v.soil < 3 ? v.soil : v.water)), seal: v.soil < 3 ? '山' : '淵', lit: v.water === 3},
      {label: '善行', pips: [0, 1, 2].map(i => i < v.given), seal: '德', lit: count >= 1},
      {label: v.walked ? `走了${NUMS[v.walked - 1]}個半步` : '一個半步也沒走', pips: [0, 1, 2, 3, 4, 5].map(i => i < v.walked), seal: '千里', lit: v.walked >= 6},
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

  // ---------- how to play: card, demo finger, hints ----------
  // The finger lives in the layout (not the stage), so it can travel from a tray item to its target on the picture.
  function demoParts() {
    if (waiting) { const n = q('[data-qx-act="next"]'); return visible(n) ? {to: n, kind: 'tap'} : null; }
    const to = qa('.qx-target').find(el => !el.hidden && !el.disabled) || qa('.qx-runner').find(el => !el.disabled);
    if (!to) return null;
    const tk = to.dataset.qxTarget, gk = giftFor(tk);
    const from = DROPS.includes(tk) ? (gk ? q(`[data-qx-item="${gk}"]`) : qa('[data-qx-item]').find(el => !el.hidden && !el.disabled)) : null;
    return {from: from || null, to, kind: from ? 'drag' : step === 5 ? 'hold' : 'tap'};
  }
  function stopIdle() {
    if (idleId) { view.clearTimeout(idleId); timers.delete(idleId); idleId = 0; }
    if (handRaf) { view.cancelAnimationFrame(handRaf); handRaf = 0; }
    q('.qx-hand').classList.remove('is-on'); qa('.is-hint').forEach(el => el.classList.remove('is-hint'));
  }
  function playDemo() {
    stopIdle(); if (!live() || drag || hold || leaping || driving) return;
    const d = demoParts(); if (!d) return;
    const hand = q('.qx-hand'), lay = q('.qx-layout'), t0 = performance.now(), T = d.from ? 2700 : 2200;
    d.to.classList.add('is-hint'); d.from?.classList.add('is-hint'); research.hint(steps[step].id, 'demo');
    const pt = el => { const l = lay.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left + r.width / 2 - l.left, r.top + r.height / 2 - l.top]; };
    const frame = now => {
      handRaf = 0; if (dead || !d.to.isConnected) return;
      const t = now - t0; if (t > T) { stopIdle(); if (demos < 4) waitIdle(); return; }
      let [x, y] = pt(d.to), press = 0;
      if (d.from) {
        const [fx, fy] = pt(d.from), m = reducedMotion ? (t < 1200 ? 0 : 1) : Math.min(1, Math.max(0, (t - 550) / 1250)), e = m < .5 ? 2 * m * m : 1 - (2 - 2 * m) ** 2 / 2;
        x = fx + (x - fx) * e; y = fy + (y - fy) * e; press = t < 1900 ? 1 : 0;
      } else if (d.kind === 'hold') press = t > 300 && t < 2000 ? 1 : 0;
      else press = reducedMotion ? 0 : Math.max(0, Math.sin(t / 1000 * Math.PI * 2.4));
      const w = hand.offsetWidth, h = hand.offsetHeight, top = Math.min(y - h * .08 + press * 5, lay.clientHeight - h);
      hand.style.transform = `translate(${Math.round(x - w * .44)}px,${Math.round(top)}px) scale(${1 - press * .08})`;
      hand.classList.add('is-on'); handRaf = view.requestAnimationFrame(frame);
    };
    handRaf = view.requestAnimationFrame(frame);
  }
  // the demo plays once as a step begins, then again after ~5 s without a touch (a few times at most)
  function waitIdle(ms = 5000) {
    stopIdle(); if (!live()) return;
    idleId = later(() => { idleId = 0; if (!live() || demos >= 4) return; demos++; playDemo(); }, ms);
  }
  function startDemo(ms = 400) { demos = 0; stopIdle(); if (!live()) return; idleId = later(() => { idleId = 0; playDemo(); }, reducedMotion ? 0 : ms); }
  function hintFor() {
    if (waiting) return '按「下一句」，去下一幅畫。';
    return step === 0 ? (count < 3 ? '按住「一筐土」，拖到發亮的山腳上。' : '按住「一滴水」，拖到發亮的水潭上。')
      : step === 1 ? '按住下面的東西，拖到發亮的人身上。'
      : step === 2 ? '點書生前面發亮的地方，或按「邁半步」。' : step === 3 ? '點山上發亮的水滴，三條都要點。'
      : step === 4 ? (count < 1 ? '點白色的騏驥，或按「讓騏驥跳」。' : '點拉車的駑馬，或按「駑馬走一駕」。') : '手指按住石頭，等字刻滿了才放開。';
  }
  // two misses in a step: light up the right thing and its target, and say exactly what to do
  function miss() {
    if (!live()) return;
    misses++; if (misses < 2) return;
    if (!help) { help = true; render(); playDemo(); }
    tell(hintFor());
  }
  function openHowto() {
    if (dead || readOnly) return;
    endDrag(); if (hold) holdEnd(false); stopIdle(); howto = true; selected = null; render();
    q('[data-qx-start]').focus({preventScroll: true});
  }
  function closeHowto() {
    if (!howto) return;
    howto = false; render();
    if (keyboard) refocus(true);
    startDemo();
    if (live() && step === 1 && picks.size === 3 && count < 1 && !waiting && !linger) later(stamp, reducedMotion ? 100 : 900);
  }

  // ---------- actions ----------
  function settle(message, lock = 380) { lockUntil = Date.now() + (reducedMotion ? Math.min(lock, 120) : lock); render(); save(); if (message) tell(message); waitIdle(); }
  function finishStep(message) {
    waiting = true; selected = null; stopIdle(); render(); save(); tone('ok'); tell(message);
    play([line(step)], true); // the whole verse once; no single characters
    help = false; misses = 0; demos = 0;
    onProgress?.({completed: step + 1, total: TOTAL});
    if (step === TOTAL - 1) finishGame();
    else { later(() => { if (live() && waiting) refocus(true); }, 50); waitIdle(7000); }
  }
  function finishGame() {
    step = TOTAL; waiting = false; save(); render(); refocus();
    if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
  }
  function nextStep() {
    if (!live() || !waiting) return;
    research.action(steps[step].id, 'next');
    step++; count = 0; picks = new Set(); linger = null; waiting = false; selected = null; carve = 0; releases = 0; misses = 0; help = false;
    lockUntil = Date.now() + (reducedMotion ? 150 : 600); save(); render(); refocus(true);
    tell(['', '有人走過來了：婆婆口渴了。', '書生要去很遠很遠的地方。', '山上有幾條小溪，水很少很少。', '白色的是騏驥，跑得最快；拉車的是駑馬，走得很慢。', '書生想在硬硬的石頭上刻字。'][step]);
    research.present(steps[step].id, {position: step, total: TOTAL}); startDemo(900);
  }
  function addSoil() {
    count = Math.min(3, count + 1); research.answer('s1', `soil.${count}`, true); tone('thud');
    fxAt('qx-clod', 27, 30, `<img src="${art('soil')}" alt="">`, 1100);
    if (count === 3) { settle('一筐一筐堆成了高山，山上風雨興起來了！'); }
    else settle(count === 1 ? '倒下一筐土，山長高了一點。再來！' : '山又高了一些，還差一筐。');
  }
  function addWater() {
    count = Math.min(6, count + 1); const w = count - 3; research.answer('s1', `drop.${w}`, true); tone('drip');
    fxAt('qx-fall', 64, 60, dropSvg, 1100); fxAt('qx-ripple', 64, 90, '', 1600, `--d:600ms`);
    if (w === 3) finishStep('積水成了深淵，蛟龍從水裏出來了！');
    else { settle(w === 1 ? '一滴水落下，潭水深了一點。' : '水越積越多，潭變深了。'); }
  }
  function give(key) {
    if (picks.has(key)) return;
    picks.add(key); linger = key; research.answer('s2', key, true); tone('ok');
    settle(key === 'water' ? '婆婆喝了水，說：「謝謝你！」積了一個「善」。' : key === 'peaches' ? '小弟弟吃到桃子，笑了！又積了一個「善」。' : '老婆婆生了火，不冷了！三個「善」都積滿了。', 600);
    stopIdle();
    later(() => {
      if (dead || step !== 1 || solved) return;
      if (picks.size < 3) { linger = null; render(); tell(arrive[VISIT.find(k => !picks.has(k))] || ''); waitIdle(2500); }
      else stamp();
    }, reducedMotion ? 300 : 1700);
  }
  // 德: a big red seal presses down on the paper (squash + thud) and leaves the 德 mark
  function stamp() {
    if (stamping || count >= 1 || picks.size < 3) return;
    stamping = true; stopIdle(); research.action('s2', 'seal'); root.classList.add('is-stamping'); render();
    later(() => tone('thud'), reducedMotion ? 0 : 380);
    later(() => { stamping = false; root.classList.remove('is-stamping'); count = 1; finishStep('積善成德：好事一件一件做，就成了好品德。'); }, reducedMotion ? 80 : 950);
  }
  // one tap = one half step: the walker shows the next frame, moves on, and leaves a footprint behind
  function walk() {
    if (count >= 6) return;
    count++; research.action('s3', `half.${count}`); tone('hoof');
    if (count === 6) finishStep('一個半步一個半步，積起來就走到千里之外了！');
    else settle(count === 1 ? '「蹞步」就是半步。看，後面留下一個腳印！' : count === 3 ? '腳印越來越多，路越走越遠了。' : count === 5 ? '還差一個半步！' : '再走半步。', 220);
  }
  function flow(key) {
    if (picks.has(key)) return;
    picks.add(key); research.action('s4', `stream.${key}`); tone('drip');
    if (picks.size === 3) { later(() => { if (!dead && step === 3) tone('ok'); }, 900); finishStep('三條小溪匯在一起，成了大江，流進大海！'); }
    else settle(picks.size === 1 ? '小溪流下來了，可是水還很少。' : '兩條小溪匯在一起，水多了。');
  }
  function leap() {
    if (count >= 1 || leaping) return;
    research.action('s5', 'leap'); leaping = true; stopIdle(); tone('hoof'); render();
    later(() => { leaping = false; count = 1; settle('騏驥一躍，跳得好遠！可是牠只跳一下，就停下來吃草了。輪到駑馬了。', 0); }, reducedMotion ? 50 : 900);
  }
  // one tap: the cart keeps walking, 駕 by 駕, for up to four 駕
  function drive() {
    if (count < 1 || leaping || driving) return;
    const goal = Math.min(1 + DRIVES, count + DRIVE_BATCH), start = count - 1;
    driving = true; stopIdle();
    const one = () => {
      if (dead || !driving || step !== 4 || solved) { driving = false; return; }
      count++; const k = count - 1; research.action('s5', `drive.${k}`); tone('hoof');
      fxAt('qx-dust', cartX(k) + 3, 92, '<i></i><i></i><i></i>', 900);
      if (k >= DRIVES) { driving = false; finishStep('駑馬走了十駕，比只跳一下的騏驥遠得多。功在不舍！'); return; }
      if (count < goal) { render(); save(); later(one, reducedMotion ? 120 : 420); return; }
      driving = false;
      settle(cartX(k) > STEED_LAND && cartX(start) <= STEED_LAND ? '駑馬追過騏驥了！不要停，再點一下。' : `走到第${NUMS[k - 1]}駕了，再點一下，繼續走。`, 220);
    };
    one();
  }
  // ---- 鍥而不舍: the chisel only cuts while held ----
  function holdStart(source) {
    if (!live() || waiting || step !== 5 || hold || carve >= 1) return;
    stopIdle(); hold = {t0: performance.now(), last: performance.now(), source, bites: 0};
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
  function chip() { const y = CUT_TOP + carve * CUT_H; fxAt('qx-chip', 66.9 + (Math.random() - .5) * 3, y / 9, '', 700, `--dx:${(Math.random() * 2 - 1) * 3}cqw`); }
  function paintCarve() {
    q('.qx-cut-rect').setAttribute('height', String(Math.round(carve * CUT_H))); root.style.setProperty('--carve', String(carve));
    const bar = q('.qx-bar>i'); if (bar) bar.style.width = `${Math.round(carve * 100)}%`;
  }
  function holdEnd(full = false) {
    if (!hold) return;
    const h = hold; hold = null; if (raf) { view.cancelAnimationFrame(raf); raf = 0; }
    if (dead) return;
    if (!full && carve < 1 && performance.now() - h.t0 < 350) { carve = Math.min(1, carve + TAP_CUT); tone('scrape'); chip(); paintCarve(); }
    if (carve >= 1) { carve = 1; research.answer('s6', 'carved', true); finishStep('鍥而不舍，金石可鏤：一直刻下去，連金石也能刻出花紋！'); return; }
    releases++; research.action('s6', `release.${Math.min(releases, 9)}`);
    settle('鍥而舍之，朽木不折——刻一下就停，連爛木頭也刻不斷。刻痕還在，再按住試試！');
  }
  function addFor(where) {
    if (!live() || waiting || busy()) return;
    if (step === 0 && where === 'mount') addSoil();
    else if (step === 0 && where === 'pool') addWater();
    else if (step === 1 && giftFor(where)) {
      if (!(selected && gifts[selected])) { research.hint('s2', `ask.${where}`); tell(`${needs[where]}先拿起東西，再送過去。`); return; }
      const k = selected; selected = null;
      if (picks.has(k)) return;
      if (gifts[k].to !== where) { research.answer('s2', `${k}.${where}`, false); tone('soft'); render(); tell(needs[where]); miss(); return; }
      give(k);
    }
  }
  function pickItem(key) {
    if (!live() || waiting) return;
    if (picks.has(key)) return;
    selected = selected === key ? null : key; render();
    if (selected) { refocus(true); tell(`拿起了${q(`[data-qx-item="${key}"]`).textContent.trim()}，再點${step === 1 ? '要它的人' : key === 'soil' ? '山腳' : '水潭'}。`); }
  }
  function hitTarget(el) {
    if (!live() || waiting || busy()) return;
    const k = el.dataset.qxTarget;
    if (DROPS.includes(k)) addFor(k);
    else if (k === 'seal') stamp();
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
  // forgiving drop: 44px around the glowing target, or anywhere on the picture when only one target is open
  function targetAt(x, y) {
    const open = qa('.qx-target').filter(el => !el.hidden && !el.disabled && DROPS.includes(el.dataset.qxTarget)), pad = step === 1 ? 24 : 44;
    const near = el => { const r = el.getBoundingClientRect(); return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; };
    const dist = el => { const r = el.getBoundingClientRect(); return Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2); };
    const hit = open.filter(near).sort((m, n) => dist(m) - dist(n))[0];
    if (hit) return hit;
    const sr = stage.getBoundingClientRect();
    return open.length === 1 && x >= sr.left && x <= sr.right && y >= sr.top && y <= sr.bottom ? open[0] : null;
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
    const d = endDrag(); if (!d.moved) return; suppressUntil = Date.now() + 350; // only the click the drop itself makes
    const t = e.type === 'pointerup' ? targetAt(e.clientX, e.clientY) : null;
    if (t) { selected = d.key; addFor(t.dataset.qxTarget); }
    else if (e.type === 'pointerup') { research.action('drop', 'miss'); tone('soft'); tell('放到發亮的圈圈上就可以了。'); miss(); }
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
      const scene = Math.min(shown(), TOTAL - 1), need = [...root.querySelectorAll('img')].filter(img => img.matches('.qx-scene') ? +img.dataset.qxScene === scene : !img.dataset.qxLate || +img.dataset.qxLate === scene);
      await loadImages(need, {onTimeout: unavailable});
      if (dead || id !== loadId) return;
      ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); render();
      if (live() && !waiting) research.present(steps[step].id, {position: step, total: TOTAL});
      if (!howto && !readOnly && step < TOTAL) startDemo(600);
      if (live() && step === 1 && picks.size === 3 && count < 1 && !waiting) later(stamp, reducedMotion ? 100 : 900);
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
    if (t.closest('[data-qx-start]')) { closeHowto(); return; }
    if (t.closest('[data-qx-howto]')) { openHowto(); return; }
    if (t.closest('[data-qx-listen]')) { if (!dead) { research.hint(shown() === TOTAL ? 'game' : steps[shown()].id, 'audio'); play([line(verseIndex())]); } return; }
    if (t.closest('[data-qx-act="hold"],[data-qx-target="stone"]')) return; // handled by pointer / key hold
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    const a = t.closest('[data-qx-act]'); if (a) { act(a.dataset.qxAct); return; }
    const item = t.closest('[data-qx-item]'); if (item) { pickItem(item.dataset.qxItem); return; }
    const target = t.closest('[data-qx-target]'); if (target) { hitTarget(target); return; }
    if (t.closest('.qx-stage') && !t.closest('button') && !waiting && !linger && !stamping && e.detail !== 0) miss(); // a tap on the picture that hit nothing
  }, opt);
  root.addEventListener('keydown', e => {
    keyboard = true;
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('[data-qx-act="hold"],[data-qx-target="stone"]')) { e.preventDefault(); if (!e.repeat && !hold) holdStart('key'); return; }
    if (e.key === 'Escape' && howto) { e.preventDefault(); closeHowto(); return; }
    if (e.key === 'Escape' && selected && live()) { selected = null; render(); tell('放下了。想再拿，就點一下。'); }
  }, opt);
  root.addEventListener('keyup', e => { if ((e.key === ' ' || e.key === 'Enter') && hold?.source === 'key') { e.preventDefault(); holdEnd(false); } }, opt);
  root.addEventListener('pointerdown', () => { keyboard = false; if (live() && !driving && !leaping) waitIdle(); }, {...opt, capture: true});
  render();
  tell(shown() === TOTAL ? '鍥而不舍，金石可鏤。' : step || count ? '接着做下去，不要停喔。' : '荀子說：學習要一點一點積累。先來堆一座山！');
  void load();
  return {
    showSolution() { if (dead || solved) return; endDrag(); if (hold) { hold = null; if (raf) view.cancelAnimationFrame(raf); raf = 0; } stopIdle(); research.hint('game', 'reveal'); solved = true; howto = false; driving = false; stamping = false; root.classList.remove('is-stamping'); help = false; selected = null; waiting = false; render(); tell('土積成山、水積成淵；半步積成千里，小流匯成江海；駑馬十駕，鍥而不舍。'); },
    reset() {
      if (dead || readOnly) return; endDrag(); hold = null; if (raf) view.cancelAnimationFrame(raf); raf = 0; research.reset();
      timers.forEach(id => view.clearTimeout(id)); timers.clear(); idleId = 0; q('.qx-fx').replaceChildren(); stopIdle();
      step = 0; count = 0; picks = new Set(); linger = null; carve = 0; releases = 0; waiting = false; leaping = false; driving = false; stamping = false; root.classList.remove('is-stamping'); solved = false; reported = false; selected = null; lockUntil = 0; speakGen++;
      howto = true; misses = 0; help = false; demos = 0;
      render(); tell('荀子說：學習要一點一點積累。先來堆一座山！'); save(); onProgress?.({completed: 0, total: TOTAL});
      if (ready) research.present('s1', {position: 0, total: TOTAL}); else void load();
    },
    destroy() { if (dead) return; endDrag(); hold = null; dead = true; loadId++; speakGen++; abort.abort(); if (raf) view.cancelAnimationFrame(raf); timers.forEach(id => view.clearTimeout(id)); timers.clear(); try { void ctx?.close().catch(() => {}); } catch {} root.remove(); }
  };
}
