// poem-games/season-dial.mjs：《贈劉景文》練習小遊戲「季節盤」。
// 四步，每步做一句詩的動作：① 自由轉季節盤看四季的畫，找到荷葉沒了的「秋」，按「確認」；② 把霜拖到菊枝上，枝被壓彎又彈回挺立（三次）；
// ③ 蘇軾對朋友說「君須記」，再轉季節盤找到橙黃橘綠的「冬」，按「確認」；④ 點樹上的橙和橘，霜霧散開，亮起金黃和青綠。
// 所有疊加物都用 16:9 畫面的 % 座標（scene-N.webp 都是 1600×900）。
import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

const SLUG = 'zeng-liu-jing-wen';
const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
const KNOWLEDGE = '荷盡對菊殘、擎雨蓋對傲霜枝，兩兩相對；冬天也有好景，蘇軾用它鼓勵朋友。';
const FAIL = '朗讀暫時未能播放，可以先看詩句，稍後再試。';

/** 導出配置：圖片、詩句（逐字等於 poems-round3.json 的 text+標點 → 播官方真人朗讀）、會念的字。 */
export const SEASON_DIAL = Object.freeze({
  slug: SLUG,
  art: Object.freeze({
    scenes: Object.freeze([1, 2, 3, 4].map(n => `${SLUG}/scene-${n}.webp`)),
    summer: `${SLUG}/game/summer.webp`, leaf: `${SLUG}/game/leaf.webp`, rim: `${SLUG}/game/rim.webp`, frost: `${SLUG}/game/frost.webp`,
    bloom: `${SLUG}/game/bloom.webp`, stemmid: `${SLUG}/game/stemmid.webp`, stemlow: `${SLUG}/game/stemlow.webp`,
    orange: `${SLUG}/game/orange.webp`, tangerine: `${SLUG}/game/tangerine.webp`
  }),
  lines: Object.freeze(['荷盡已無擎雨蓋，', '菊殘猶有傲霜枝。', '一年好景君須記，', '最是橙黃橘綠時。']),
  chars: Object.freeze({
    jin: Object.freeze({char: '盡', pinyin: 'jìn'}), qing: Object.freeze({char: '擎', pinyin: 'qíng'}),
    can: Object.freeze({char: '殘', pinyin: 'cán'}), ao: Object.freeze({char: '傲', pinyin: 'ào'}), shuang: Object.freeze({char: '霜', pinyin: 'shuāng'}),
    yi: Object.freeze({char: '一', pinyin: 'yì'}),
    cheng: Object.freeze({char: '橙', pinyin: 'chéng'}), huang: Object.freeze({char: '黃', pinyin: 'huáng'}),
    ju: Object.freeze({char: '橘', pinyin: 'jú'}), lv: Object.freeze({char: '綠', pinyin: 'lǜ'})
  }),
  knowledge: KNOWLEDGE
});
const C = SEASON_DIAL.chars, LINES = SEASON_DIAL.lines, TOTAL = 4;
const art = key => file(SEASON_DIAL.art[key]);

// 季節盤像時鐘：春夏秋冬順時針排在盤邊（春在上、夏在右、秋在下、冬在左），字不動；中間的紅指針跟着手指轉，
// 順時針轉一格就到下一季（春→夏→秋→冬）。rot 是指針角度（順時針，0° 指着上面的春），第 k 季在 90k 度。
const SEASONS = [
  {id: 'spring', name: '春', cap: '春：桃花開'},
  {id: 'summer', name: '夏', cap: '夏：荷葉像傘'},
  {id: 'autumn', name: '秋', cap: '秋：荷葉枯了'},
  {id: 'winter', name: '冬', cap: '冬：橙橘滿樹'}
];
const GOAL = {0: 2, 2: 3};   // 第一步要找「秋」，第三步要找「冬」
// 每步：指示（動詞開頭、說出畫面上的東西）、做法、兩次不對後的提示、詩句裏會亮起的字（孩子自己點才念）。
const STEPS = [
  {id: 's1', task: '轉季節盤，找到荷葉沒了的季節', method: '夏天荷葉像雨傘。轉一轉季節盤，看看四季的畫，找到了就按「確認」。', help: '點盤上發亮的「秋」，再按「確認」。', keys: {1: 'jin', 4: 'qing'}},
  {id: 's2', task: '把霜拖到菊枝上，壓三次', method: '寒霜落下來了。可以把霜拖過去，也可以先點霜，再點菊枝。', help: '先點發亮的霜，再點發亮的菊枝。', keys: {1: 'can', 4: 'ao', 5: 'shuang'}},
  {id: 's3', task: '轉季節盤，找到橙黃橘綠的季節', method: '蘇軾對朋友說：一年裏的好景，你要記住喔。轉一轉季節盤，找到了就按「確認」。', help: '點盤上發亮的「冬」，再按「確認」。', keys: {0: 'yi'}},
  {id: 's4', task: '點樹上的橙和橘，共四個', method: '初冬清早，果子還藏在霜霧裏。點黃色的橙和綠色的橘。', help: '點樹上有虛線圈的果子。', keys: {2: 'cheng', 3: 'huang', 4: 'ju', 5: 'lv'}}
];
// 「怎麼玩」卡：三步，每步配一個手勢小圖。
const HOW = [
  ['turn', '轉季節盤看四季，再按「確認」'],
  ['drag', '把霜拖到菊枝上'],
  ['tap', '點樹上的橙和橘']
];
const GESTURE = {
  tap: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="13" cy="9" r="5.5" class="sd-g-ring"/><path d="M13 9v12.5l-2.6-2.4a2 2 0 0 0-2.8 2.8l5.4 6.1h9.2l1.8-7.4a2.4 2.4 0 0 0-1.9-2.9L17 16.6V9a2 2 0 0 0-4 0Z"/></svg>',
  drag: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 7h12m-3.5-3.5L15 7l-3.5 3.5" class="sd-g-ring"/><path d="M15 12v9.5l-2.6-2.4a2 2 0 0 0-2.8 2.8l5.4 6.1h9.2l1.8-7.4a2.4 2.4 0 0 0-1.9-2.9L19 15.6V12a2 2 0 0 0-4 0Z"/></svg>',
  turn: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 16A11 11 0 0 1 24.5 9m0-5v5h-5" class="sd-g-ring"/><path d="M14 14v8.5l-2.6-2.4a2 2 0 0 0-2.8 2.8l5 5.6h9.2l1.8-7.4a2.4 2.4 0 0 0-1.9-2.9L18 17.6V14a2 2 0 0 0-4 0Z"/></svg>'
};
// 按「確認」選錯了：一句溫和的提示，說這句詩寫的是哪一季。
const WRONG = [
  {0: '春天桃花開。荷花謝了、菊花還開着，是秋天喔。', 1: '夏天荷葉還撐着雨傘呢。荷葉沒了，是秋天喔。', 3: '冬天的果園很美。荷花剛謝、菊花還開，是秋天喔。'},
  {},
  {0: '春天花開很美。不過蘇軾說最好的是橙黃橘綠，在初冬喔。', 1: '夏天荷葉滿塘。不過橙黃橘綠的好景，在初冬喔。', 2: '這是荷盡菊殘的秋天。橙黃橘綠，還要再過一季，在初冬喔。'}
];
// 畫面座標（% of 16:9）。
const LEAF = {l: 33, t: 40, w: 19};
const RIPPLES = [[14, 82], [28, 68], [50, 79], [8, 63], [36, 91], [61, 66], [22, 94]];
const BEADS = [[30, 14], [52, 9], [71, 17]];
const BRANCH = {l: 63.2, t: 42, w: 13.54, h: 58};
const FROST = {x: 45, y: 42, w: 8};
const FRUITS = [
  {id: 'o1', kind: 'orange', x: 47, y: 21}, {id: 't1', kind: 'tangerine', x: 88, y: 10},
  {id: 'o2', kind: 'orange', x: 57.5, y: 33}, {id: 't2', kind: 'tangerine', x: 9, y: 67}
];
const PRESSES = 3;
const ear = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
// 紅指針：從盤心指向上方，跟着 .sd-wheel 一起轉。
const HAND = '<svg class="sd-hand" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 13 60 30H54.2V58H45.8V30H40Z"/><circle cx="50" cy="50" r="8"/><circle cx="50" cy="50" r="3" class="sd-hand-pin"/></svg>';
// 春天：沒有現成的春景圖，用夏荷塘調淡、加一枝桃花和飄落的花瓣。
const BLOSSOMS = [[22, 30, 1], [40, 22, .85], [58, 36, 1.1], [74, 20, .8], [33, 48, .75], [86, 34, .95]];
const PEACH = `<svg class="sd-peach" viewBox="0 0 100 60" aria-hidden="true"><path class="sd-peach-twig" d="M-4 6C14 14 28 30 46 30S74 22 96 30M28 24c4-8 8-12 14-16M60 28c2 6 8 10 16 10"/>${BLOSSOMS.map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map(r => `<ellipse rx="3.2" ry="4.6" cy="-4.2" transform="rotate(${r})"/>`).join('')}<circle r="1.8" class="sd-peach-heart"/></g>`).join('')}</svg>`;

const mod = (n, m) => ((n % m) + m) % m;
const near = (f, k) => { const d = Math.abs(mod(f, 4) - k); return Math.max(0, 1 - Math.min(d, 4 - d)); };

export function mountSeasonDial(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView;
  const abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});

  // 1. 狀態：{version:1, step, presses, lit}；只收能驗證的欄位。
  const raw = initialState && typeof initialState === 'object' ? initialState : {};
  let step = 0, presses = 0;
  const lit = [];
  if (readOnly || raw.gameCompleted === true) step = TOTAL;
  else if (raw.version === 1) {
    step = Number.isInteger(raw.step) ? Math.max(0, Math.min(TOTAL - 1, raw.step)) : 0;  // 未確認的完成：回到最後一步再做
    if (step === 1 && Number.isInteger(raw.presses)) presses = Math.max(0, Math.min(PRESSES - 1, raw.presses));
    if (step === 3 && Array.isArray(raw.lit)) raw.lit.forEach(id => { if (FRUITS.some(f => f.id === id) && !lit.includes(id) && lit.length < FRUITS.length - 1) lit.push(id); });
  }
  let reported = step === TOTAL, dead = false, ready = false, solved = false, busy = false, selected = false, drag = null;
  let suppressUntil = 0, lockUntil = 0, loadGen = 0, speakGen = 0, audioContext = null, idleId = 0, keyboard = false;
  const startRot = n => n === 0 ? 90 : n >= 3 ? 270 : 180;   // 第一步從「夏」開始，第三步從「秋」開始，做完停在「冬」
  let rot = startRot(step);
  let howOpen = !readOnly && step === 0, misses = 0, turned = false;   // 新開的遊戲先看「怎麼玩」；misses：這一步按錯幾次；turned：這一步轉過盤沒有
  const heard = new Set();
  const research = createProcessResearch(onResearch, {prefix: 'game.seasondial', alive: () => !dead});

  // 2. DOM
  const root = doc.createElement('section');
  root.className = `poem-season-dial${reducedMotion ? ' is-reduced' : ''}`;
  root.setAttribute('aria-label', '季節盤：贈劉景文');
  const pct = (x, y) => `--x:${x}%;--y:${y}%`;
  const sectorPos = k => { const a = 90 * k * Math.PI / 180, r = 38; return `--sx:${(50 + Math.sin(a) * r).toFixed(2)}%;--sy:${(50 - Math.cos(a) * r).toFixed(2)}%`; };
  root.innerHTML = `<div class="sd-layout">
   <header class="sd-head"><p class="sd-instruction"></p><button type="button" class="sd-howbtn" data-sd-how aria-label="怎麼玩？看玩法">怎麼玩？</button><span class="sd-progress"></span></header>
   <div class="sd-stage" aria-busy="true">
    <div class="sd-cam">
     <img class="sd-scene sd-scene-1" src="${file(SEASON_DIAL.art.scenes[0])}" width="1600" height="900" alt="" draggable="false">
     <img class="sd-scene sd-scene-2" src="${file(SEASON_DIAL.art.scenes[1])}" width="1600" height="900" alt="" draggable="false">
     <img class="sd-scene sd-scene-3" src="${file(SEASON_DIAL.art.scenes[2])}" width="1600" height="900" alt="" draggable="false">
     <img class="sd-summer" src="${art('summer')}" width="1080" height="600" alt="" draggable="false">
     <div class="sd-spring" aria-hidden="true"><img src="${art('summer')}" width="1080" height="600" alt="" draggable="false">${PEACH}
      ${Array.from({length: 9}, (_, i) => `<i style="--px:${(8 + i * 9.5).toFixed(1)}%;--pd:${(i * 0.53 % 3).toFixed(2)}s;--pr:${i % 2 ? 1 : -1}"></i>`).join('')}</div>
     <img class="sd-scene sd-scene-4" src="${file(SEASON_DIAL.art.scenes[3])}" width="1600" height="900" alt="" draggable="false">
     <div class="sd-rain" aria-hidden="true">${Array.from({length: 16}, (_, i) => `<i style="--rx:${(i * 4.4 + (i % 3) * 1.3).toFixed(1)}%;--rd:${((i * 0.37) % 1.1).toFixed(2)}s"></i>`).join('')}</div>
     ${RIPPLES.map(([x, y], i) => `<i class="sd-ripple" style="${pct(x, y)};--d:${(i * 0.29).toFixed(2)}s" aria-hidden="true"></i>`).join('')}
     <div class="sd-leaf" style="--l:${LEAF.l}%;--t:${LEAF.t}%;--w:${LEAF.w}%" aria-hidden="true"><img src="${art('leaf')}" width="480" height="530" alt="" draggable="false">
      ${BEADS.map(([x, y], i) => `<i class="sd-bead" style="${pct(x, y)};--d:${(i * 0.41).toFixed(2)}s"></i>`).join('')}</div>
     <div class="sd-branch" style="--l:${BRANCH.l}%;--t:${BRANCH.t}%;--w:${BRANCH.w}%;--h:${BRANCH.h}%" aria-hidden="true">
      <div class="sd-seg sd-seg-low"><img class="sd-part" src="${art('stemlow')}" style="--pl:13.19%;--pt:60.22%;--pw:64.11%" alt="" draggable="false">
       <div class="sd-seg sd-seg-mid"><img class="sd-part" src="${art('stemmid')}" style="--pl:7.68%;--pt:35.27%;--pw:80.3%" alt="" draggable="false">
        <div class="sd-seg sd-seg-top"><img class="sd-part sd-bloom" src="${art('bloom')}" style="--pl:.33%;--pt:.14%;--pw:99.33%" alt="" draggable="false">
         <img class="sd-frost-on" src="${art('frost')}" alt="" draggable="false"></div></div></div>
     </div>
     <button type="button" class="sd-target" data-sd-target style="--l:${BRANCH.l}%;--t:${BRANCH.t}%;--w:${BRANCH.w}%;--h:${BRANCH.h * 0.62}%" aria-label="菊枝，把霜放到這裏" hidden></button>
     <button type="button" class="sd-frost" data-sd-frost style="${pct(FROST.x, FROST.y)};--w:${FROST.w}%" aria-label="一團霜，可以拖到菊枝上" aria-pressed="false" hidden><img src="${art('frost')}" width="256" height="255" alt="" draggable="false"><span>霜</span></button>
     ${FRUITS.map(f => `<button type="button" class="sd-fruit is-${f.kind}" data-sd-fruit="${f.id}" style="${pct(f.x, f.y)}" aria-label="${f.kind === 'orange' ? '黃色的橙' : '綠色的橘'}" hidden><img src="${art(f.kind)}" alt="" draggable="false"></button>`).join('')}
     <p class="sd-bubble" aria-hidden="true">君須記！</p>
     <div class="sd-fx" aria-hidden="true"></div>
     <i class="sd-touch" aria-hidden="true"></i>
    </div>
    <div class="sd-how" role="dialog" aria-label="怎麼玩" hidden><div class="sd-how-box">
     <h3 class="sd-how-title">怎麼玩</h3>
     <ol class="sd-how-steps">${HOW.map(([g, t], i) => `<li><b>${i + 1}</b>${GESTURE[g]}<span>${t}</span></li>`).join('')}</ol>
     <button type="button" class="sd-how-go" data-sd-how-go>開始</button>
    </div></div>
    <div class="sd-loading" role="status"><span>畫面正在展開…</span><button type="button" data-sd-retry hidden>再試一次</button></div>
   </div>
   <div class="sd-side">
    <div class="sd-verserow"><p class="sd-verse"></p><button type="button" class="sd-listen" data-sd-listen aria-label="聽這句詩" title="聽這句詩">${ear}</button></div>
    <div class="sd-card">
     <div class="sd-dialbox" hidden>
      <div class="sd-dial" role="slider" tabindex="0" aria-label="季節盤" aria-valuemin="0" aria-valuemax="3">
       <i class="sd-face" aria-hidden="true"></i>
       <div class="sd-nudge"><div class="sd-wheel"><img class="sd-rim" src="${art('rim')}" width="440" height="440" alt="" draggable="false">${HAND}</div></div>
       ${SEASONS.map((s, k) => `<button type="button" class="sd-sector is-${s.id}" data-sd-season="${k}" style="${sectorPos(k)}" aria-label="轉到${s.name}天">${s.name}</button>`).join('')}
       <i class="sd-orbit" aria-hidden="true"><b></b></i>
      </div>
      <p class="sd-cap" aria-live="polite"></p>
      <button type="button" class="sd-confirm" data-sd-confirm>確認</button>
     </div>
     <div class="sd-presses" hidden><span class="sd-press-icons">${Array.from({length: PRESSES}, () => `<img src="${art('frost')}" alt="" draggable="false">`).join('')}</span><span class="sd-press-text"></span></div>
     <div class="sd-fruits" hidden><span class="sd-fruit-icons">${FRUITS.map(f => `<img class="is-${f.kind}" src="${art(f.kind)}" alt="" draggable="false">`).join('')}</span><span class="sd-fruit-text"></span></div>
     <div class="sd-summary" hidden><b>冬天也有好景</b><p>${KNOWLEDGE}</p></div>
    </div>
    <p class="sd-feedback" role="status" aria-live="polite"></p>
   </div></div>`;
  holder.append(root);
  const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)], stage = q('.sd-stage'), dial = q('.sd-dial'), wheel = q('.sd-wheel');
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const tell = text => { if (!dead) q('.sd-feedback').textContent = text; };
  const shown = () => (solved || readOnly) ? TOTAL : step;
  const finished = () => step === TOTAL || solved || readOnly;
  const live = () => !dead && ready && !finished() && !busy && !howOpen;
  const state = () => ({version: 1, step, ...(step === 1 && presses ? {presses} : {}), ...(step === 3 && lit.length ? {lit: [...lit]} : {})});
  const save = () => { if (!readOnly && !solved && !dead) onState?.(state()); };
  const progress = () => onProgress?.({completed: shown(), total: TOTAL});
  const season = () => mod(Math.round(rot / 90), 4);
  const litChars = new Set();
  const countKind = kind => lit.filter(id => FRUITS.find(f => f.id === id).kind === kind).length;

  // 3. render：所有 hidden/disabled/aria 都由狀態推出。
  function verseHTML(n) {
    const i = Math.min(n, TOTAL - 1), keys = STEPS[i].keys, text = LINES[i];
    return [...text].map((ch, k) => keys[k] ? `<button type="button" class="sd-key${litChars.has(keys[k]) || n === TOTAL ? ' is-lit' : ''}" data-sd-key="${keys[k]}" aria-label="聽「${ch}」的讀音 ${C[keys[k]].pinyin}"><small>${C[keys[k]].pinyin}</small>${ch}</button>` : `<span>${ch}</span>`).join('');
  }
  function applyDial() {
    const f = rot / 90;
    wheel.style.setProperty('--rot', `${rot}deg`);
    ['spr', 'sum', 'aut', 'win'].forEach((v, k) => stage.style.setProperty(`--${v}`, near(f, k).toFixed(3)));
    const s = season();
    const goal = GOAL[step] ?? -1;
    qa('[data-sd-season]').forEach(el => { const k = Number(el.dataset.sdSeason); el.classList.toggle('is-current', k === s); el.classList.toggle('is-goal', k === goal && k !== s); });
    dial.setAttribute('aria-valuenow', String(s));
    dial.setAttribute('aria-valuetext', SEASONS[s].cap);
    q('.sd-cap').textContent = SEASONS[s].cap;
  }
  function render() {
    const n = shown(), on = live(), fin = n === TOTAL;
    root.dataset.step = String(n);
    root.classList.toggle('is-done', fin);
    root.classList.toggle('is-selecting', selected && n === 1);
    const how = howOpen && !fin;
    q('.sd-how').hidden = !how;
    root.classList.toggle('is-how', how);
    q('[data-sd-how]').hidden = fin;
    root.classList.toggle('is-help', on && misses >= 2);
    q('.sd-instruction').innerHTML = (fin ? '一年好景，記住了！' : STEPS[n].task).replace(/[，：！。]/g, '$&|').split('|').filter(Boolean).map(t => `<span>${t}</span>`).join('');
    const chip = q('.sd-progress');
    chip.textContent = `${n} / ${TOTAL}`;
    chip.setAttribute('aria-label', `完成 ${n} 句，共 ${TOTAL} 句`);
    const verse = q('.sd-verse'), vkey = `${Math.min(n, 3)}|${[...litChars].join()}|${fin}`;
    if (verse.dataset.k !== vkey) { verse.dataset.k = vkey; verse.innerHTML = verseHTML(n); }
    // scene layers
    q('.sd-scene-2').classList.toggle('is-on', n >= 1);
    q('.sd-scene-3').classList.toggle('is-on', n >= 2);
    q('.sd-scene-4').classList.toggle('is-on', n >= 3);
    q('.sd-scene-4').classList.toggle('is-misty', n === 2 || (n === 3 && lit.length < FRUITS.length && !busy));
    // dial
    const dialStep = n === 0 || n === 2;
    q('.sd-dialbox').hidden = !dialStep;
    dial.setAttribute('aria-disabled', String(!on || !dialStep));
    dial.tabIndex = on && dialStep ? 0 : -1;
    qa('[data-sd-season],[data-sd-confirm]').forEach(el => { el.disabled = !on || !dialStep; });
    applyDial();
    // step 2: frost & branch
    q('[data-sd-frost]').hidden = n !== 1 || fin;
    q('[data-sd-frost]').disabled = !on || n !== 1;
    q('[data-sd-frost]').setAttribute('aria-pressed', String(selected));
    q('[data-sd-target]').hidden = n !== 1 || fin;
    q('[data-sd-target]').disabled = !on || n !== 1;
    q('[data-sd-target]').classList.toggle('is-cue', on && selected);
    q('.sd-presses').hidden = n !== 1;
    qa('.sd-press-icons img').forEach((el, i) => el.classList.toggle('is-on', i < presses));
    q('.sd-press-text').textContent = `壓了 ${presses} / ${PRESSES} 次，枝還挺着`;
    // step 4: fruits
    for (const el of qa('[data-sd-fruit]')) {
      const id = el.dataset.sdFruit, isLit = fin || lit.includes(id);
      el.hidden = n < 3;
      el.classList.toggle('is-lit', isLit);
      el.disabled = !on || n !== 3 || isLit;
    }
    q('.sd-fruits').hidden = n !== 3;
    qa('.sd-fruit-icons img').forEach((el, i) => el.classList.toggle('is-on', lit.includes(FRUITS[i].id)));
    q('.sd-fruit-text').textContent = `亮了 ${lit.length} / ${FRUITS.length} 個`;
    q('.sd-summary').hidden = !fin;
    q('[data-sd-listen]').setAttribute('aria-label', fin ? '聽整首詩' : '聽這句詩');
    q('[data-sd-listen]').title = fin ? '聽整首詩' : '聽這句詩';
    stage.setAttribute('aria-label', ['夏天的荷塘：荷葉像雨傘，雨點落在葉上。', '深秋的岸邊：一枝菊花，花瓣殘了。', '蘇軾和朋友在岸邊散步。', '初冬的橙橘園，樹上掛滿橙和橘。', '初冬的橙橘園：橙子金黃，橘子青綠。'][n]);
    refocus();
  }
  const usable = el => !el.disabled && !el.closest('[hidden]');
  function refocus() {
    if (!keyboard) return;
    const a = doc.activeElement;
    if (!root.contains(a) || (a !== dial && usable(a)) || (a === dial && dial.tabIndex === 0)) return;
    [dial, ...qa('[data-sd-frost],[data-sd-fruit],[data-sd-listen]')].find(el => el === dial ? dial.tabIndex === 0 && !dial.closest('[hidden]') : usable(el))?.focus({preventScroll: true});
  }

  // 4. 聲音：一次只播一條；連播時等上一條回 true 才播下一條，回 null（被打斷）就停。
  function tone(kind) {
    if (dead) return;
    try {
      audioContext ??= new (view.AudioContext || view.webkitAudioContext)();
      if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});
      const c = audioContext, now = c.currentTime;
      const notes = kind === 'ok' ? [[523, 0], [784, .1]] : kind === 'click' ? [[660, 0]] : kind === 'spring' ? [[330, 0], [494, .08], [440, .16]] : kind === 'chime' ? [[880, 0], [1320, .07]] : [[262, 0]];
      for (const [f, t] of notes) {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(f, now + t);
        g.gain.setValueAtTime(.0001, now + t); g.gain.exponentialRampToValueAtTime(kind === 'soft' || kind === 'click' ? .06 : .12, now + t + .012); g.gain.exponentialRampToValueAtTime(.0001, now + t + .3);
        o.connect(g); g.connect(c.destination); o.start(now + t); o.stop(now + t + .34);
      }
    } catch {}
  }
  async function chain(list, auto) {
    const token = ++speakGen;
    for (const target of list) {
      if (dead || token !== speakGen) return null;
      let ok, timer;
      try { ok = await Promise.race([Promise.resolve(playAudio ? playAudio(target) : true), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
      view.clearTimeout(timer); timers.delete(timer);
      if (dead || token !== speakGen) return null;
      if (ok === false) { research.error('audio', 'audio_unavailable'); if (!auto) tell(FAIL); return false; }
      if (ok === null) return null;
    }
    return true;
  }
  const lineOf = i => ({text: LINES[i]});

  // 5. 玩法
  function stopIdle() { if (idleId) { view.clearTimeout(idleId); timers.delete(idleId); idleId = 0; } root.classList.remove('is-demo', 'is-demo-ok'); }
  // 示範手指：每步一開始示範一次，之後 5 秒沒動作再示範。起點、終點用和元素一樣的 % 座標（霜、菊枝、果子都在 .sd-cam 裏，一起縮放）。
  const IDLE = 5000;
  function waitIdle(ms = IDLE) {
    stopIdle();
    if (!live()) return;
    idleId = later(() => {
      idleId = 0;
      if (!live()) return;
      research.hint(STEPS[step].id, 'demo');
      const touch = q('.sd-touch');
      if (step === 1) touch.setAttribute('style', `--x1:${FROST.x}%;--y1:${FROST.y}%;--x2:${BRANCH.l + BRANCH.w / 2}%;--y2:${BRANCH.t + BRANCH.h * 0.31}%`);
      if (step === 3) { const f = FRUITS.find(x => !lit.includes(x.id)); if (f) touch.setAttribute('style', `--x1:${f.x}%;--y1:${f.y}%;--x2:${f.x}%;--y2:${f.y}%`); }
      // 季節盤：手指從紅指針順時針轉一格；按錯兩次後直接轉到發亮的答案；轉過盤以後改成提示「確認」鍵。
      root.classList.toggle('is-demo-ok', (step === 0 || step === 2) && turned && misses < 2);
      if (step === 0 || step === 2) {
        const o1 = mod(rot, 360), to = misses >= 2 ? mod(90 * GOAL[step] - o1, 360) : 90;
        q('.sd-orbit').setAttribute('style', `--o1:${o1}deg;--o2:${o1 + (to || 360)}deg`);
      }
      root.classList.add('is-demo');
      later(() => { root.classList.remove('is-demo', 'is-demo-ok'); waitIdle(); }, 2600);
    }, ms);
  }
  function present() {
    if (!ready || !live()) return;
    research.present(STEPS[step].id, {position: step, total: TOTAL});
    tell(STEPS[step].method);
    progress();
    waitIdle(reducedMotion ? 200 : step === 1 ? 1700 : 600);
  }
  // 做錯一次說原因；兩次以後亮出正確的東西，換成一句準確的提示。
  function miss(why) {
    misses++;
    if (misses >= 2) { render(); tell(STEPS[step].help); } else tell(why);
    waitIdle();
  }
  function openHow() {
    if (dead || finished()) return;
    endDrag(); stopIdle(); selected = false; howOpen = true; render();
    q('[data-sd-how-go]').focus({preventScroll: true});
  }
  function closeHow() {
    if (!howOpen) return;
    howOpen = false; render(); present();
  }
  function wait(ms) { return new Promise(resolve => later(resolve, ms)); }
  // 做完一句：念重點字和那句詩，然後換下一張畫。
  function succeed(message, audios) {
    busy = true; selected = false; stopIdle(); tell(message); tone('ok');
    const last = step === TOTAL - 1;
    if (last) {
      step = TOTAL; busy = false; render(); save(); progress();
      if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
      void chain(audios, true);
      return;
    }
    render();
    const t0 = Date.now();
    void Promise.race([chain(audios, true), wait(9000)]).then(() => {
      if (dead) return;
      later(() => {
        if (dead || solved) return;
        step++; presses = 0; lit.length = 0; misses = 0; turned = false; busy = false; lockUntil = Date.now() + (reducedMotion ? 150 : 400);
        rot = startRot(step);
        save(); render(); present();
      }, Math.max(0, (reducedMotion ? 500 : 2200) - (Date.now() - t0)));
    });
  }

  // 季節盤：轉盤只換畫面，孩子可以隨意看四季；按「確認」才檢查。
  const dialLive = () => live() && (step === 0 || step === 2) && Date.now() >= lockUntil;
  function confirm() {
    if (!dialLive()) return;
    const s = season(), ok = s === GOAL[step];
    research.answer(STEPS[step].id, SEASONS[s].id, ok, {position: step, total: TOTAL});
    tone(ok ? 'chime' : 'click');
    if (!ok) { miss(WRONG[step][s] || ''); return; }
    if (step === 0) {
      litChars.add('jin'); litChars.add('qing');
      succeed('荷葉收起來了，雨點直接落進水裏。「荷盡已無擎雨蓋」：荷花謝了，像雨傘一樣的荷葉也沒有了。', [lineOf(0)]);
    } else {
      litChars.add('yi');
      succeed('初冬到了！樹上掛滿了果子。「一年好景君須記」：一年裏最好的景色，你一定要記住。', [lineOf(2)]);
    }
  }
  function turnTo(next, how) {
    if (!dialLive()) return;
    const from = season();
    rot = next; applyDial();
    if (season() === from) return;
    turned = true; research.action(STEPS[step].id, `turn.${how}`); tone('click');
    waitIdle();
  }
  const turnBy = d => turnTo(Math.round(rot / 90) * 90 + 90 * d, d > 0 ? 'next' : 'back');
  function turnToSeason(k) {
    let d = mod(k - season(), 4); if (d === 3) d = -1;   // 走近的那邊；對面兩格就順時針
    turnTo(Math.round(rot / 90) * 90 + 90 * d, 'pick');
  }

  // 霜壓菊枝
  function pickFrost() {
    if (!live() || step !== 1) return;
    selected = Date.now() < lockUntil ? true : !selected;
    research.action('s2', selected ? 'frost.select' : 'frost.deselect', 'option_selected');
    render(); tell(selected ? '再點菊枝，讓霜落下去。' : '');
  }
  let pending = false;
  function press() {
    if (!live() || step !== 1) return;
    if (Date.now() < lockUntil) {   // 枝還在彈：等它站好再壓，不要叫孩子重來
      if (!pending) { pending = true; later(() => { pending = false; if (selected) press(); }, lockUntil - Date.now() + 30); }
      return;
    }
    selected = false; presses++; stopIdle();
    research.answer('s2', `press.${presses}`, true, {position: 1, total: TOTAL});
    const br = q('.sd-branch');
    br.classList.remove('is-spring'); br.classList.add('is-press');
    tone('soft');
    lockUntil = Date.now() + (reducedMotion ? 300 : 1000);
    const n = presses, key = ['shuang', 'can', 'ao'][n - 1];
    litChars.add(key);
    render();
    if (n < PRESSES) {
      tell(n === 1 ? '霜壓下來，枝彎了……又彈回來！再壓一次。' : '花瓣殘了，枝還是不肯倒。再壓一次！');
      save();
    }
    later(() => {
      br.classList.remove('is-press'); br.classList.add('is-spring'); tone('spring');
      sparkle(BRANCH.l + BRANCH.w / 2, BRANCH.t + 6);
      later(() => br.classList.remove('is-spring'), 1200);
      if (n >= PRESSES) succeed('怎樣壓都挺着！菊花殘了，枝還頂着寒霜，這就是「傲霜枝」。', [lineOf(1)]);
      else waitIdle();
    }, reducedMotion ? 200 : 650);
  }
  function sparkle(x, y) {
    if (reducedMotion || dead) return;
    for (let i = 0; i < 7; i++) {
      const el = doc.createElement('i'); el.className = 'sd-spark';
      el.setAttribute('style', `--x:${x}%;--y:${y}%;--dx:${Math.round(Math.cos(i * 0.9) * 46)}px;--dy:${Math.round(Math.sin(i * 0.9) * 30 - 16)}px;--d:${i * 40}ms`);
      q('.sd-fx').append(el); later(() => el.remove(), 1300);
    }
  }

  // 點亮橙橘
  function lightFruit(id) {
    if (!live() || step !== 3 || lit.includes(id)) return;
    const f = FRUITS.find(x => x.id === id);
    lit.push(id); stopIdle();
    research.answer('s4', `${f.kind}.${countKind(f.kind)}`, true, {position: 3, total: TOTAL});
    const k = countKind(f.kind), key = f.kind === 'orange' ? (k === 1 ? 'cheng' : 'huang') : (k === 1 ? 'ju' : 'lv');
    litChars.add(key); tone('chime');
    if (lit.length < FRUITS.length) {
      render(); save();
      tell({cheng: '橙 chéng，這是橙。', huang: '黃 huáng，橙子金黃金黃的。', ju: '橘 jú，這是橘。', lv: '綠 lǜ，橘子青綠青綠的。'}[key] + (lit.length < FRUITS.length ? ` 還有 ${FRUITS.length - lit.length} 個。` : ''));
      waitIdle();
      return;
    }
    succeed('霜霧散了，橙黃橘綠，滿樹好景！「最是橙黃橘綠時」：最好的，就是橙子金黃、橘子青綠的時候。', [lineOf(3)]);
  }

  // 6. 指標：季節盤轉動；霜可拖到菊枝上。移動超過 8px 才算拖，之前都當點擊。
  const over = (el, x, y) => { const r = el.getBoundingClientRect(), pad = 40; return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; };
  const angleAt = (x, y) => { const r = dial.getBoundingClientRect(); return Math.atan2(x - (r.left + r.width / 2), -(y - (r.top + r.height / 2))) * 180 / Math.PI; };
  function endDrag() {
    const d = drag; drag = null;
    if (!d) return null;
    d.ghost?.remove();
    root.classList.remove('is-turning');
    q('[data-sd-frost]').classList.remove('is-source');
    q('[data-sd-target]').classList.remove('is-over');
    try { d.el.releasePointerCapture(d.id); } catch {}
    return d;
  }
  function down(e) {
    stopIdle(); if (live()) waitIdle();
    if (drag || e.button > 0 || e.isPrimary === false || !live() || Date.now() < lockUntil) return;
    const onDial = (step === 0 || step === 2) && e.target.closest?.('.sd-dial');
    const frost = step === 1 && e.target.closest?.('[data-sd-frost]');
    if (!onDial && !frost) return;
    const el = onDial ? dial : frost;
    drag = {id: e.pointerId, el, kind: onDial ? 'dial' : 'frost', x: e.clientX, y: e.clientY, moved: false, ghost: null, a: onDial ? angleAt(e.clientX, e.clientY) : 0, rot0: rot, from: season(), acc: 0};
    if (!onDial) try { el.setPointerCapture(e.pointerId); } catch {}   // 季節盤等移動後才 capture，否則點盤上的字會變成點整個盤
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (drag.kind === 'dial') {
      if (!drag.moved) { drag.moved = true; root.classList.add('is-turning'); try { dial.setPointerCapture(drag.id); } catch {} }
      const a = angleAt(e.clientX, e.clientY);
      let d = a - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
      drag.a = a; drag.acc += d;
      rot = drag.rot0 + drag.acc; applyDial();
      return;
    }
    if (!drag.moved) {
      drag.moved = true; selected = true; render();
      q('[data-sd-frost]').classList.add('is-source');
      const g = doc.createElement('div'); g.className = 'sd-ghost'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = `<img src="${art('frost')}" alt="">`;
      root.append(g); drag.ghost = g;
    }
    drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
    q('[data-sd-target]').classList.toggle('is-over', over(q('[data-sd-target]'), e.clientX, e.clientY));
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag();
    if (!d.moved) return;
    suppressUntil = Date.now() + 600;
    if (d.kind === 'dial') {   // 放手就停在最近的季節
      rot = Math.round(rot / 90) * 90; applyDial();
      if (season() !== d.from && live()) { turned = true; research.action(STEPS[step].id, 'turn.drag'); tone('click'); waitIdle(); }
      return;
    }
    if (e.type !== 'pointerup') { selected = false; render(); return; }
    if (over(q('[data-sd-target]'), e.clientX, e.clientY)) press();
    else { selected = false; render(); research.action('s2', 'drop.miss'); miss('把霜放到菊枝上喔。'); }
  }

  // 7. 圖片：等全部圖到齊才讓孩子操作；12 秒未到顯示「再試一次」。
  async function load(retry = false) {
    const images = qa('img'), ok = img => img.complete && img.naturalWidth > 0, box = q('.sd-loading'), token = ++loadGen;
    const show = () => { ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); render(); present(); };
    if (!retry && images.every(ok)) { show(); return; }
    if (retry) research.retry('assets');
    ready = false; box.hidden = false; box.querySelector('span').textContent = '畫面正在展開…'; q('[data-sd-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => {
      if (dead || token !== loadGen) return;
      research.error('assets');
      box.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-sd-retry]').hidden = false; stage.setAttribute('aria-busy', 'false');
    };
    try {
      if (retry) images.filter(img => !ok(img)).forEach(img => { const u = new URL(img.src); u.searchParams.set('retry', String(token)); img.src = u.href; });
      await loadImages(images, {onTimeout: unavailable});
      if (!dead && token === loadGen) show();
    } catch { unavailable(); }
  }

  // 8. 事件
  root.addEventListener('pointerdown', down, opt);
  root.addEventListener('pointerdown', () => { keyboard = false; }, {...opt, capture: true});
  root.addEventListener('pointermove', move, {...opt, passive: false});
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up, opt);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.sd-stage,.sd-dial,.sd-ghost') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) { const d = endDrag(); if (d?.kind === 'dial') { rot = Math.round(rot / 90) * 90; applyDial(); } } }, opt);
  view.addEventListener('blur', () => { const d = endDrag(); if (d?.kind === 'dial') { rot = Math.round(rot / 90) * 90; applyDial(); } }, opt);
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-sd-retry]')) { void load(true); return; }
    if (t.closest('[data-sd-how-go]')) { if (e.detail === 0) keyboard = true; closeHow(); return; }
    if (t.closest('[data-sd-how]')) { openHow(); return; }
    if (t.closest('[data-sd-listen]')) {
      if (dead) return;
      const n = shown();
      research.hint(n === TOTAL ? 'game' : STEPS[n].id, 'audio');
      void chain(n === TOTAL ? LINES.map((_, i) => lineOf(i)) : [lineOf(n)], false);
      return;
    }
    const key = t.closest('[data-sd-key]');
    if (key) { const k = key.dataset.sdKey; research.hint(shown() === TOTAL ? 'game' : STEPS[shown()].id, 'pinyin'); heard.add(k); void chain([C[k]], false); return; }
    if (e.detail !== 0 && Date.now() < suppressUntil) return;   // 拖完瀏覽器補發的 click；e.detail===0 是鍵盤
    const sector = t.closest('[data-sd-season]');
    if (sector) { turnToSeason(Number(sector.dataset.sdSeason)); return; }
    if (t.closest('[data-sd-confirm]')) { confirm(); return; }
    if (t.closest('.sd-dial')) {   // 點盤面：指針轉到點的那一季；點盤心就順時針走一格
      const r = dial.getBoundingClientRect(), far = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) > r.width * 0.16;
      if (e.detail !== 0 && far) turnToSeason(mod(Math.round(angleAt(e.clientX, e.clientY) / 90), 4)); else turnBy(1);
      return;
    }
    if (t.closest('[data-sd-frost]')) { pickFrost(); return; }
    if (t.closest('[data-sd-target]')) {
      if (!live() || step !== 1) return;
      if (selected) press(); else { research.hint('s2', 'explanation'); miss('先點一點霜，再點菊枝。'); }
      return;
    }
    const fruit = t.closest('[data-sd-fruit]');
    if (fruit) lightFruit(fruit.dataset.sdFruit);
  }, opt);
  root.addEventListener('keydown', e => {
    keyboard = true;
    if (e.key === 'Escape' && howOpen) { e.preventDefault(); closeHow(); return; }
    if (e.key === 'Escape' && selected && live()) { selected = false; render(); tell('放下了。'); return; }
    if (e.target === dial && live()) {
      const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
      if (d) { e.preventDefault(); turnBy(d); }
      else if (e.key === 'Enter') { e.preventDefault(); confirm(); }
      else if (e.key === ' ') { e.preventDefault(); turnBy(1); }
    }
  }, opt);

  if (step >= 1) litChars.add('jin').add('qing');
  if (step === 1) ['shuang', 'can', 'ao'].slice(0, presses).forEach(k => litChars.add(k));
  if (step >= 2) ['can', 'ao', 'shuang'].forEach(k => litChars.add(k));
  if (step >= 3) litChars.add('yi');
  if (step === 3) { let o = 0, g = 0; lit.forEach(id => { if (FRUITS.find(f => f.id === id).kind === 'orange') litChars.add(++o === 1 ? 'cheng' : 'huang'); else litChars.add(++g === 1 ? 'ju' : 'lv'); }); }
  render();
  tell(finished() ? '點詩句裏紅色的字，可以再聽讀音喔。' : '蘇軾寫詩送給朋友劉景文。跟着詩句，轉一轉季節。');
  void load();
  progress();

  // 9. 返回
  return {
    showSolution() {
      if (dead || solved) return;
      endDrag(); stopIdle(); research.hint('game', 'reveal'); solved = true; selected = false; busy = false; howOpen = false; rot = 270;
      render(); tell(`看看答案：${KNOWLEDGE}`);
    },
    reset() {
      if (dead || readOnly) return;
      endDrag(); stopIdle(); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear(); idleId = 0; speakGen++;
      q('.sd-fx').replaceChildren(); q('.sd-branch').classList.remove('is-press', 'is-spring');
      step = 0; presses = 0; lit.length = 0; litChars.clear(); rot = startRot(0); reported = false; solved = false; busy = false; selected = false; lockUntil = 0; misses = 0; turned = false; howOpen = true;
      render(); onState?.(state()); progress();
      if (ready) present(); else void load();
    },
    destroy() {
      if (dead) return;
      endDrag(); dead = true; loadGen++; speakGen++; abort.abort();
      timers.forEach(id => view.clearTimeout(id)); timers.clear();
      try { void audioContext?.close().catch(() => {}); } catch {}
      root.remove();
    }
  };
}
