// poem-games/plum-thirst.mjs：望梅止渴「口渴量表＋想像泡泡」。一步一句詩，每步都在本詩自己的 scene 畫上做詩句裏的動作。
// ① scene-1：點曹操（魏武帶隊行軍），再點士兵的水壺搖三下，一滴也沒有，口渴量表升到紅色。
// ② 點曹操，他指向前方大喊（換 scene-2，喊話泡泡），再點梅林兩下，梅子越想越多。
// ③ scene-3：點士兵，一個個想到酸梅、嘴裏冒口水，量表下降，精神起來。
// ④ 黃昏乾山路地圖：沿着山路拖軍隊（或點軍隊走一段），走到盡頭梅林和泉水出現，口渴量表降到綠色。
// 所有疊加物用 16:9 畫面的 % 座標；鏡頭推近只用 CSS transform。
import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

const SLUG = 'wang-mei-zhi-ke';
const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
const KNOWLEDGE = '想到酸酸的梅子，嘴裏就有口水——曹操用想像幫士兵撐到了水源。';
const W = (char, pinyin) => Object.freeze({char, pinyin});
const LINE = (text, end, pinyin) => Object.freeze({text, end, pinyin: Object.freeze(pinyin)});
const LINES = Object.freeze([
  LINE('魏武行役失汲道，軍皆渴', '，', ['wèi', 'wǔ', 'xíng', 'yì', 'shī', 'jí', 'dào', 'jūn', 'jiē', 'kě']),
  LINE('乃令曰：「前有大梅林，饒子，甘酸可以解渴。」', '', ['nǎi', 'lìng', 'yuē', 'qián', 'yǒu', 'dà', 'méi', 'lín', 'ráo', 'zǐ', 'gān', 'suān', 'kě', 'yǐ', 'jiě', 'kě']),
  LINE('士卒聞之，口皆出水', '，', ['shì', 'zú', 'wén', 'zhī', 'kǒu', 'jiē', 'chū', 'shuǐ']),
  LINE('乘此得及前源', '。', ['chéng', 'cǐ', 'dé', 'jí', 'qián', 'yuán'])
]);
const WORDS = Object.freeze({
  wei: W('魏', 'wèi'), yi: W('役', 'yì'), ji: W('汲', 'jí'), ke: W('渴', 'kě'),
  mei: W('梅', 'méi'), rao: W('饒', 'ráo'), suan: W('酸', 'suān'),
  zu: W('卒', 'zú'), wen: W('聞', 'wén'), kou: W('口', 'kǒu'),
  cheng: W('乘', 'chéng'), de: W('得', 'dé'), yuan: W('源', 'yuán')
});
export const PLUM_THIRST = Object.freeze({
  slug: SLUG,
  art: Object.freeze({
    scenes: Object.freeze(['wang-mei-zhi-ke/scene-1.webp', 'wang-mei-zhi-ke/scene-2.webp', 'wang-mei-zhi-ke/scene-3.webp', 'wang-mei-zhi-ke/scene-4.webp']),
    gourd: 'wang-mei-zhi-ke/game/gourd.webp', plum: 'wang-mei-zhi-ke/game/plum.webp', branch: 'wang-mei-zhi-ke/game/plum-branch.webp',
    map: 'wang-mei-zhi-ke/game/march-map.webp', grove: 'wang-mei-zhi-ke/game/plum-grove.webp', armyTired: 'wang-mei-zhi-ke/game/army-tired.webp', armyCheer: 'wang-mei-zhi-ke/game/army-cheer.webp'
  }),
  lines: LINES,
  fullText: LINES.map(l => l.text + l.end).join(''),
  words: WORDS,
  knowledge: KNOWLEDGE
});

// 每句逐段點亮的範圍（不標重點字、不顯示拼音）。
const LIGHT = [[[0, 1], [2, 3], [4, 6], [8, 10]], [[0, 4], [5, 10], [11, 13], [14, 21]], [[0, 1], [2, 4], [5, 8]], [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]]];
// 畫面座標（% of 1600×900）。
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const S1 = {cao: {x: 27, y: 33, w: 16, h: 46}, troop: {x: 60, y: 41, w: 15, h: 15}, gourd: {x: 66.6, y: 68}, mouth: {x: 71, y: 56.5, w: 6, h: 9}, zoom: {zs: 2, cx: 69, cy: 61}};
const DREAM = {x: 77, y: 18};
const SOLDIERS = [{x: 28, y: 55, w: 16, h: 80, fx: 28.6, fy: 30.5}, {x: 48, y: 55, w: 14, h: 80, fx: 47.9, fy: 28.8}, {x: 68, y: 55, w: 15, h: 80, fx: 68.1, fy: 29.2}];
const PLUM = {x: 88, y: 13};
// 第四句地圖：山路（% of 1600×900），從左下走到右上的梅林。
const ROUTE = [[15, 88.5], [21, 80], [27, 71], [28.5, 62], [25, 54], [23.5, 48.5], [28, 45], [38, 44], [48, 43.5], [54, 40.5], [55, 35], [57.5, 31], [64, 29], [70.5, 27], [74, 23.5], [76, 19.5]];
const ROUTE_LEN = (() => { const out = [0]; for (let i = 1; i < ROUTE.length; i++) out.push(out[i - 1] + Math.hypot((ROUTE[i][0] - ROUTE[i - 1][0]) * 16, (ROUTE[i][1] - ROUTE[i - 1][1]) * 9)); return out; })();
const routeAt = t => { const d = clamp(t, 0, 1) * ROUTE_LEN[ROUTE_LEN.length - 1];
  for (let i = 1; i < ROUTE.length; i++) if (d <= ROUTE_LEN[i] || i === ROUTE.length - 1) { const f = Math.min(1, (d - ROUTE_LEN[i - 1]) / (ROUTE_LEN[i] - ROUTE_LEN[i - 1])), a = ROUTE[i - 1], b = ROUTE[i]; return {x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f}; }
  return {x: ROUTE[0][0], y: ROUTE[0][1]}; };
// 手指在畫上的點 → 山路上最近的位置 t（0 起點 … 1 梅林）。
const routeNear = (x, y) => { const total = ROUTE_LEN[ROUTE_LEN.length - 1]; let best = 0, bd = Infinity;
  for (let i = 1; i < ROUTE.length; i++) { const a = ROUTE[i - 1], b = ROUTE[i], ax = a[0] * 16, ay = a[1] * 9, dx = b[0] * 16 - ax, dy = b[1] * 9 - ay;
    const f = clamp(((x * 16 - ax) * dx + (y * 9 - ay) * dy) / (dx * dx + dy * dy), 0, 1), dd = Math.hypot(ax + dx * f - x * 16, ay + dy * f - y * 9);
    if (dd < bd) { bd = dd; best = (ROUTE_LEN[i - 1] + (ROUTE_LEN[i] - ROUTE_LEN[i - 1]) * f) / total; } }
  return {t: best, dist: bd / 16}; };
const GROVE = {x: 87, y: 22};
const WALK_STOPS = [.25, .5, .75, 1];
const SPARKS = [[56, 46], [54, 72], [57.5, 92]];
const METER = [50, 100, 100, 30, 8];
// 曹操喊話：用白話說，詩句只在右邊出現。
const SAY = ['前面有一大片梅林！', '梅子結得滿滿的！', '又甜又酸，吃了就不渴！'];
// 頂部指示：動詞開頭、說出畫面上的東西，每句不超過 16 字。
const TASKS = [
  ['點騎馬的人，看看他是誰', '點水壺，搖三下'],
  ['點曹操，聽他喊甚麼', '點右上的梅林兩下'],
  ['點三個士兵，看他們想到甚麼'],
  ['拖軍隊沿着山路走到盡頭']
];
const METHODS = [
  ['騎在馬上的人，在畫的左邊。', '走了很遠的路，水壺裏還有水嗎？'],
  ['大家渴得走不動了。曹操想到一個好辦法。', '大家心裏想着梅林，梅子越想越多。'],
  ['士兵聽到「梅林」，心裏會想到甚麼？'],
  ['乘着這股勁走！也可以點一下軍隊，走一段。']
];
// 同一步錯兩次：發亮提示正確的東西，再說一句準確的話。
const HINTS = [
  ['點畫左邊騎馬的曹操。', '點士兵手上發亮的水壺。'],
  ['點畫左邊騎馬的曹操。', '點右上方發亮的梅林。'],
  ['點發亮的士兵就可以了。'],
  ['按住發亮的軍隊，沿着山路往右上拖。']
];
// 怎麼玩：手勢小圖示。
const finger = '<path d="M10 21.5 5.6 16.3a1.5 1.5 0 0 1 2.2-2l1.7 1.5V8a1.5 1.5 0 0 1 3 0v5.2l4.4 1a2 2 0 0 1 1.5 2.3l-1 5Z"/>';
const GESTURE = {
  tap: `<svg viewBox="0 0 24 24" aria-hidden="true">${finger}<path d="M7.2 5.6a4.6 4.6 0 0 1 7.6 0M8.9 7.3a2.4 2.4 0 0 1 4.2 0"/></svg>`,
  drag: `<svg viewBox="0 0 24 24" aria-hidden="true">${finger}<path d="M14.5 4.5h7m-2.4-2.4 2.4 2.4-2.4 2.4"/></svg>`,
  hold: `<svg viewBox="0 0 24 24" aria-hidden="true">${finger}<circle cx="18.6" cy="5.2" r="3.4"/><path d="M18.6 3.6v1.8l1.2.9"/></svg>`
};
const HOWTO = [['tap', '點發亮的人和東西'], ['drag', '拖軍隊沿着山路走']];
const DEMO_MS = 4200;
const FAIL = '朗讀暫時未能播放，可以先看詩句，稍後再試。';
const drop = '<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10 1.5C7 7 2.5 12.4 2.5 18.2a7.5 7.5 0 0 0 15 0C17.5 12.4 13 7 10 1.5Z"/><path class="pt-shine" d="M6.6 17.5c0-2 .9-3.8 2-5.2"/></svg>';
const hand = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 34V12a5 5 0 0 1 10 0v16l2-1a5 5 0 0 1 8 2l1-.4a5 5 0 0 1 7 3.5 5 5 0 0 1 7 4V44c0 9-7 16-16 16h-4c-6 0-10-3-13-8L17 41a5 5 0 0 1 7-6Z"/></svg>';
const ear = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';

/** 望梅止渴：口渴量表＋想像泡泡，四步四句。 */
export function mountPlumThirst(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView;
  const abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});

  // 1. 狀態：{version:1, step, sub}；只恢復到「第幾句」的開頭。
  const raw = initialState && typeof initialState === 'object' ? initialState : {};
  let step = 0;
  if (readOnly || raw.gameCompleted === true) step = 4;
  else if (raw.version === 1 && Number.isInteger(raw.step)) step = clamp(raw.step, 0, 3);
  let sub = 0, count = 0, revived = [], march = 0;
  let reported = step === 4, dead = false, ready = false, busy = false, solved = false, selected = null, drag = null;
  let suppressUntil = 0, loadGen = 0, speakGen = 0, speaking = false, audioContext = null, idleId = 0, walking = 0;
  // 怎麼玩卡：新開一局（未做過、不是唯讀）先看玩法，按「開始」才玩。
  let howto = !readOnly && step === 0, demoKey = '', misses = 0, missKey = '', handGen = 0;
  const research = createProcessResearch(onResearch, {prefix: 'game.plum', alive: () => !dead});
  const T = ms => reducedMotion ? Math.min(ms, 160) : ms;

  // 2. DOM
  const root = doc.createElement('section');
  root.className = `poem-plum-thirst${reducedMotion ? ' is-reduced' : ''}`;
  root.setAttribute('aria-label', '望梅止渴');
  const box = (p, extra = '') => `style="--x:${p.x}%;--y:${p.y}%;${p.w ? `--w:${p.w}%;` : ''}${p.h ? `--h:${p.h}%;` : ''}${extra}"`;
  root.innerHTML = `<div class="pt-layout">
   <div class="pt-head"><p class="pt-instruction"></p><button type="button" class="pt-howto-open" data-pt-howto-open>怎麼玩？</button><span class="pt-progress"></span></div>
   <div class="pt-stage" aria-busy="true">
    <div class="pt-cam">
     ${PLUM_THIRST.art.scenes.map((s, i) => `<img class="pt-scene" data-pt-scene="${i}" src="${file(s)}" width="1600" height="900" alt="" draggable="false">`).join('')}
     <img class="pt-scene pt-map" data-pt-scene="4" src="${file(PLUM_THIRST.art.map)}" width="1280" height="720" alt="" draggable="false">
     <svg class="pt-route" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><path class="pt-route-todo" pathLength="1" d="M${ROUTE.map(([x, y]) => `${x * 16} ${y * 9}`).join('L')}"/><path class="pt-route-done" pathLength="1" d="M${ROUTE.map(([x, y]) => `${x * 16} ${y * 9}`).join('L')}"/></svg>
     <img class="pt-grove" src="${file(PLUM_THIRST.art.grove)}" style="--x:${GROVE.x}%;--y:${GROVE.y}%" width="440" height="364" alt="" draggable="false">
     <i class="pt-next" aria-hidden="true"></i>
     <button type="button" class="pt-army" data-pt-army aria-label="曹操的軍隊，沿着山路拖，或點一下往前走"><img class="pt-army-tired" src="${file(PLUM_THIRST.art.armyTired)}" width="440" height="426" alt="" draggable="false"><img class="pt-army-cheer" src="${file(PLUM_THIRST.art.armyCheer)}" width="440" height="426" alt="" draggable="false"></button>
     <i class="pt-heat" aria-hidden="true"></i>
     <button type="button" class="pt-hot" data-pt-hot="cao" ${box(S1.cao)} aria-label="騎馬的曹操"></button>
     <span class="pt-tag" data-pt-tag="cao" style="--x:39%;--y:12%">魏武＝曹操</span>
     <span class="pt-tag" data-pt-tag="troop" style="--x:60%;--y:30%">行役＝行軍</span>
     <button type="button" class="pt-gourd" data-pt-gourd ${box(S1.gourd)} aria-label="水壺" aria-pressed="false"><img src="${file('wang-mei-zhi-ke/game/gourd.webp')}" width="148" height="300" alt="" draggable="false"></button>
     <div class="pt-say" aria-hidden="true">${SAY.map((t, i) => `<span data-pt-say="${i}">${t}</span>`).join('')}</div>
     <span class="pt-dust" aria-hidden="true">${'<i></i>'.repeat(5)}</span>
     <i class="pt-trail" style="--x:70.5%;--y:42%" aria-hidden="true"></i><i class="pt-trail is-big" style="--x:72.5%;--y:36.5%" aria-hidden="true"></i>
     <button type="button" class="pt-dream" data-pt-dream ${box(DREAM)} aria-label="想像泡泡">
      <img class="pt-dbranch" data-g="1" src="${file('wang-mei-zhi-ke/game/plum-branch.webp')}" style="--l:4%;--t:16%;--r:-8deg" width="420" height="268" alt="" draggable="false">
      <img class="pt-dbranch" data-g="1" src="${file('wang-mei-zhi-ke/game/plum-branch.webp')}" style="--l:48%;--t:6%;--r:10deg" width="420" height="268" alt="" draggable="false">
      <img class="pt-dbranch" data-g="2" src="${file('wang-mei-zhi-ke/game/plum-branch.webp')}" style="--l:26%;--t:44%;--r:-2deg" width="420" height="268" alt="" draggable="false">
      ${[[14, 60], [34, 22], [62, 54], [80, 30], [46, 72], [70, 72], [22, 38]].map(([l, t], i) => `<img class="pt-dplum" data-g="2" src="${file('wang-mei-zhi-ke/game/plum.webp')}" style="--l:${l}%;--t:${t}%;--d:${i * 70}ms" width="220" height="182" alt="" draggable="false">`).join('')}
      <img class="pt-dbig" data-g="3" src="${file('wang-mei-zhi-ke/game/plum.webp')}" width="220" height="182" alt="" draggable="false">
     </button>
     ${SOLDIERS.map((s, i) => `<i class="pt-haze" data-pt-haze="${i}" ${box(s)} aria-hidden="true"></i>
     <button type="button" class="pt-soldier" data-pt-soldier="${i}" ${box(s)} aria-label="第${['一', '二', '三'][i]}個士兵"></button>
     <span class="pt-sour" data-pt-sour="${i}" style="--x:${s.fx - 6.5}%;--y:${s.fy - 4}%" aria-hidden="true">好酸！</span>
     <span class="pt-think" data-pt-think="${i}" style="--x:${s.fx + 7}%;--y:${s.fy - 17}%" aria-hidden="true"><img src="${file('wang-mei-zhi-ke/game/plum.webp')}" width="220" height="182" alt="" draggable="false"></span>
     <i class="pt-spit" data-pt-spit="${i}" style="--x:${s.fx + .9}%;--y:${s.fy + 1.6}%" aria-hidden="true">${drop}</i>`).join('')}
     ${SPARKS.map(([x, y], i) => `<i class="pt-spark" style="--x:${x}%;--y:${y}%;--d:${i * 260}ms" aria-hidden="true"></i>`).join('')}
    </div>
    <i class="pt-haze-all" aria-hidden="true"></i>
    <div class="pt-meter" aria-hidden="true"><b>口渴</b><span class="pt-meter-bar"><i class="pt-meter-fill"></i></span></div>
    <div class="pt-loading" role="status"><span>畫面正在展開…</span><button type="button" data-pt-retry hidden>再試一次</button></div>
    <div class="pt-howto" data-pt-howto role="dialog" aria-label="怎麼玩" hidden><div class="pt-howto-card">
     <h3 class="pt-howto-title">怎麼玩</h3>
     <ol class="pt-howto-steps">${HOWTO.map(([g, t], i) => `<li><span class="pt-howto-n">${i + 1}</span><span class="pt-howto-icon">${GESTURE[g]}</span><span>${t}</span></li>`).join('')}</ol>
     <button type="button" class="pt-howto-go" data-pt-howto-go>開始</button>
    </div></div>
   </div>
   <div class="pt-side">
    <div class="pt-verse" aria-live="polite"></div>
    <p class="pt-method"></p>
    <div class="pt-summary" hidden><b>完成啦！</b><p>${KNOWLEDGE}</p></div>
    <button type="button" class="pt-listen" data-pt-listen>${ear}<span>聽這句詩</span></button>
    <p class="pt-feedback" role="status" aria-live="polite"></p>
   </div></div>
   <span class="pt-hand" aria-hidden="true">${hand}</span>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
  const stage = q('.pt-stage'), cam = q('.pt-cam'), gourd = q('[data-pt-gourd]'), army = q('[data-pt-army]');
  const scenes = all('[data-pt-scene]');
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const tell = text => { if (!dead) q('.pt-feedback').textContent = text; };
  const state = () => ({version: 1, step, sub});
  const finished = () => step >= 4 || solved || readOnly;
  const live = () => !dead && ready && !busy && !howto && !finished();
  const subKey = () => `${step}:${sub}`;
  const helping = () => !finished() && !howto && missKey === subKey() && misses >= 2;
  const save = () => { if (!readOnly && !solved && !dead) onState?.(state()); };
  const progress = () => onProgress?.({completed: finished() ? 4 : step, total: 4});

  // 鏡頭：zs 倍數，cx/cy 畫面中心（%）。大舞台推近少一點，免得原圖放大到糊。
  function shot(z, instant = false) {
    const big = stage.clientWidth >= 640, zs = z ? 1 + (z.zs - 1) * (big ? .8 : 1) : 1;
    const zl = z ? clamp(z.cx - 50 / zs, 0, 100 - 100 / zs) : 0, zt = z ? clamp(z.cy - 50 / zs, 0, 100 - 100 / zs) : 0;
    cam.classList.toggle('is-instant', instant);
    cam.style.transform = zs === 1 ? '' : `translate(${(-zl * zs).toFixed(3)}%,${(-zt * zs).toFixed(3)}%) scale(${zs.toFixed(3)})`;
    root.style.setProperty('--zs', zs.toFixed(3));
  }
  const sceneOf = () => step >= 4 ? 3 : step === 3 ? 4 : step === 1 ? (sub >= 1 ? 1 : 0) : step;
  const meterValue = () => {
    if (finished()) return METER[4];
    if (step === 0) return sub < 1 ? 50 : [50, 70, 85, 100][clamp(count, 0, 3)];
    if (step === 1) return 100;
    if (step === 2) return 100 - revived.length * 23;
    return Math.round(METER[3] - (METER[3] - METER[4]) * march);
  };
  function lit() {
    if (finished()) return LIGHT[step >= 4 ? 3 : step].length;
    if (step === 0) return sub === 0 ? 0 : 2 + (count >= 1 ? 1 : 0) + (count >= 3 ? 1 : 0);
    if (step === 1) return sub === 0 ? 0 : Math.min(4, 2 + count);
    if (step === 2) return revived.length;
    return march <= 0 ? 0 : Math.min(6, 1 + Math.floor(march * 5.01));
  }

  // 3. render
  function verseHTML(n, upto) {
    const line = LINES[n], chars = [...line.text + line.end];
    const on = new Set();
    LIGHT[n].slice(0, upto).forEach(([a, b]) => { for (let i = a; i <= b; i++) on.add(i); });
    return `<p class="pt-line">${chars.map((ch, i) => {
      const cls = on.has(i) || i >= line.text.length && upto >= LIGHT[n].length ? 'is-on' : '';
      return `<span class="${cls}">${ch}</span>`;
    }).join('')}</p>`;
  }
  let verseKey = '';
  function render() {
    const had = root.contains(doc.activeElement) ? doc.activeElement : null, fin = finished();
    root.dataset.step = String(fin ? 4 : step); root.dataset.sub = String(sub);
    root.classList.toggle('is-done', fin);
    root.classList.toggle('is-howto', howto);
    root.classList.toggle('is-help', helping());
    q('[data-pt-howto]').hidden = !howto;
    q('[data-pt-howto-open]').hidden = fin;
    q('.pt-instruction').textContent = fin ? '走到水源了！完成啦！' : TASKS[step][sub] || TASKS[step][0];
    q('.pt-method').textContent = fin ? '' : METHODS[step][sub] || METHODS[step][0];
    q('.pt-method').hidden = fin;
    const chip = q('.pt-progress');
    chip.textContent = `${fin ? 4 : step + 1} / 4`;
    chip.setAttribute('aria-label', `第 ${fin ? 4 : step + 1} 句，共 4 句`);
    const sc = sceneOf();
    scenes.forEach((img, i) => img.classList.toggle('is-on', i === sc));
    // verse card：做到哪一句就亮哪一句；完成時四句都顯示。
    const vk = fin ? 'all' : `${step}:${lit()}`;
    if (vk !== verseKey) { verseKey = vk; q('.pt-verse').innerHTML = fin ? '' : verseHTML(step, lit()); }
    q('.pt-verse').hidden = fin;   // 完成畫面不再列全文，只留完成語和一句意思
    const L = live();
    // step 0
    const s0 = !fin && step === 0, s1 = !fin && step === 1, s2 = !fin && step === 2, s3 = !fin && step === 3;
    const cao = q('[data-pt-hot="cao"]');
    cao.hidden = !(s0 && sub === 0) && !(s1 && sub === 0);
    cao.disabled = !L; cao.classList.toggle('is-cue', L && sub === 0 && (s0 || s1));
    q('[data-pt-tag="cao"]').classList.toggle('is-on', s0 && sub >= 1);
    q('[data-pt-tag="troop"]').classList.toggle('is-on', s0 && sub >= 1);
    gourd.hidden = !s0;
    gourd.disabled = !L || sub < 1;
    gourd.setAttribute('aria-pressed', 'false');
    gourd.classList.toggle('is-cue', L && s0 && sub >= 1);
    gourd.setAttribute('aria-label', '搖一搖水壺');
    root.dataset.shake = String(s0 ? count : 0);
    root.classList.toggle('is-hot', s0 && sub === 1 && count >= 2 || s1 && sub < 1);
    // step 1：喊話泡泡一句一句出來；梅林越想越多。
    const say = q('.pt-say');
    say.classList.toggle('is-on', s1 && sub >= 1);
    all('[data-pt-say]').forEach(el => { el.classList.toggle('is-on', s1 && sub >= 1 && +el.dataset.ptSay <= count); el.classList.toggle('is-now', s1 && sub >= 1 && +el.dataset.ptSay === Math.min(count, 2)); });
    const dream = q('[data-pt-dream]');
    dream.hidden = !(s1 && sub >= 1);
    dream.disabled = !L || !(s1 && sub === 1);
    dream.dataset.grow = String(s1 ? Math.min(3, count + 1) : 3);
    dream.classList.toggle('is-cue', L && s1 && sub === 1);
    all('.pt-trail').forEach(t => { t.hidden = !(s1 && sub >= 1); });
    // step 2
    all('[data-pt-soldier]').forEach(b => { const i = +b.dataset.ptSoldier, on = revived.includes(i); b.hidden = !s2; b.disabled = !L || on; b.classList.toggle('is-cue', L && !on); });
    all('[data-pt-sour]').forEach(h => { h.classList.toggle('is-on', s2 && revived.includes(+h.dataset.ptSour)); });
    all('[data-pt-haze]').forEach(h => { h.hidden = !s2; h.classList.toggle('is-off', revived.includes(+h.dataset.ptHaze)); });
    all('[data-pt-think]').forEach(h => { h.classList.toggle('is-on', s2 && revived.includes(+h.dataset.ptThink)); });
    all('[data-pt-spit]').forEach(h => { h.classList.toggle('is-on', s2 && revived.includes(+h.dataset.ptSpit)); });
    // step 3
    army.hidden = !s3; army.disabled = !L || march >= 1;
    army.classList.toggle('is-cue', L && march < 1);
    placeArmy();
    root.classList.toggle('is-grove', s3 && march >= 1);
    root.style.setProperty('--dust', String(s3 ? (1 - march) * .55 : 0));
    root.classList.toggle('is-water', fin);
    // meter
    const m = meterValue();
    root.style.setProperty('--thirst', String(m / 100));
    q('.pt-meter').dataset.level = m >= 80 ? 'red' : m >= 45 ? 'amber' : 'green';
    q('.pt-summary').hidden = !fin;
    const listen = q('[data-pt-listen]');
    listen.setAttribute('aria-disabled', String(speaking));
    listen.querySelector('span').textContent = speaking ? '仔細聽…' : fin ? '聽全文' : '聽這句詩';
    if (had && (had.disabled || had.closest('[hidden]'))) all('button').find(el => !el.disabled && !el.closest('[hidden]') && el.offsetParent)?.focus({preventScroll: true});
  }

  // 4. 聲音：playAudio 回 true=播完、false=播不了、null=被打斷。只念整句：做完一句自動念一次（auto，失敗不打擾），或學生按「聽」。
  async function speak(audio, auto = true) {
    if (dead) return null;
    const token = ++speakGen;
    speaking = true; render();
    let ok = false, timer;
    try { ok = await Promise.race([Promise.resolve(playAudio?.(audio)), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
    view.clearTimeout(timer); timers.delete(timer);
    if (dead) return null;
    if (token !== speakGen) return null;
    speaking = false;
    if (ok === false) { research.error('audio', 'audio_unavailable'); if (!auto) tell(FAIL); }
    render();
    return ok;
  }
  function tone(freq, delay = 0, dur = .3, vol = .1, type = 'sine') {
    try {
      audioContext ??= new (view.AudioContext || view.webkitAudioContext)();
      if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});
      const c = audioContext, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  }
  const ding = () => { tone(784); tone(1175, .09); };

  // 5. 玩法
  function present() {
    if (finished()) return;
    research.present(`line.${step + 1}`, {position: step + 1, total: 4, lineIndex: step});
  }
  function enter(n) {
    step = n; sub = 0; count = 0; revived = []; march = 0; selected = null;
    if (step >= 4) { shot(null); render(); return; }
    shot(null, true);
    render(); save(); progress();
    void ensureScene().then(ok => { if (ok && !dead) { present(); idle(); } });
  }
  // 一句做完：全句亮起 → 念一次整句官方朗讀 → 換下一張畫。玩的途中不再自動念單字。
  async function finishLine(msg) {
    busy = true; selected = null; render(); save();
    tell(msg);
    const r = await speak({text: LINES[step].text});
    if (dead) return;
    later(() => {
      busy = false;
      if (step === 3) { complete(); return; }
      enter(step + 1);
    }, T(r === true ? 700 : 1600));
  }
  function complete() {
    step = 4; selected = null; shot(null); render(); save(); progress();
    tell('四句都做完了！想再聽，就按「聽全文」。');
    if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
  }
  function tapHot(id) {
    if (!live() || id !== 'cao' || sub !== 0) return;
    if (step === 0) {
      research.action('cao', 'who'); ding(); sub = 1; count = 0; render(); save(); idle();
      tell('他就是曹操（魏武），帶着大隊士兵趕路（行役），走了很遠很遠。'); return;
    }
    if (step === 1) {
      research.action('cao', 'point'); sub = 1; count = 0; busy = true; render(); save();
      // 大喊：兩聲短促的號角聲。
      tone(392, 0, .28, .09, 'triangle'); tone(523, .22, .4, .1, 'triangle');
      tell('曹操指着前方，大聲喊：前面有一大片梅林！');
      later(() => { busy = false; render(); void ensureScene().then(ok => { if (ok) idle(); }); }, T(1100));
    }
  }
  // 倒水：只掉出幾粒乾沙，沒有水。
  function pour(x, y, delay) {
    root.style.setProperty('--px', `${x}%`); root.style.setProperty('--py', `${y}%`);
    later(() => { root.classList.add('is-pour'); later(() => root.classList.remove('is-pour'), T(1000)); }, delay);
  }
  function shake() {
    if (!live() || step !== 0 || sub !== 1 || count >= 3) return;
    count++;
    research.action('gourd', `shake${count}`);
    gourd.classList.remove('is-shake'); void gourd.offsetWidth; gourd.classList.add('is-shake');
    pour(66.2, 77, T(150));
    tone(220, 0, .18, .08, 'triangle'); tone(196, .12, .18, .06, 'triangle');
    if (count < 3) {
      render(); save(); idle();
      tell(count === 1 ? '一滴水也沒有！附近找不到取水的路（失汲道）。' : '還是空空的，只掉出沙子。再搖一下。');
      return;
    }
    finishLine('口渴量表升到紅色了！軍皆渴：大家都渴得走不動了。');
  }
  function grow() {
    if (!live() || step !== 1 || sub !== 1 || count >= 2) return;
    count++;
    research.action('dream', `grow${count}`);
    tone(523 + count * 130, 0, .3, .09); tone(784 + count * 130, .08, .3, .07);
    if (count < 2) { render(); save(); idle(); tell('饒子——梅子結得滿滿的！再點一下梅林。'); return; }
    render();
    finishLine('甘酸可以解渴——又甜又酸，想着就不渴了！');
  }
  function revive(i) {
    if (!live() || step !== 2 || revived.includes(i)) return;
    research.answer(`soldier.${i + 1}`, 'plum', true);
    revived.push(i); selected = null;
    tone(330, .35, .12, .05, 'square');
    tone(659, 0, .25, .08); tone(988, .1, .3, .07);
    const s = SOLDIERS[i];
    const msgs = ['士卒聞之——他聽到「梅林」，想起酸酸的梅子，嘴裏冒出口水！', '他也想到酸梅，口水也出來了，不那麼渴了。', '口皆出水——三個人都精神起來了！'];
    if (revived.length === 1) {
      // 第一個士兵：鏡頭推近他的臉，看清楚嘴邊的口水。
      busy = true; render(); save(); shot({zs: 2, cx: s.fx + 3, cy: s.fy});
      tell(msgs[0]);
      later(() => { shot(null); later(() => { busy = false; render(); idle(); }, T(1300)); }, T(2400));
      return;
    }
    if (revived.length < 3) { render(); save(); tell(msgs[1]); idle(); return; }
    render();
    finishLine(msgs[2]);
  }
  // 行軍：軍隊沿着山路走（越走越遠、越小），只能往前；走到盡頭梅林和泉水出現。
  function placeArmy() {
    const p = routeAt(march), n = routeAt(Math.min(1, march + .25));
    army.style.setProperty('--x', `${p.x.toFixed(2)}%`); army.style.setProperty('--y', `${p.y.toFixed(2)}%`);
    army.style.setProperty('--s', (1 - march * .45).toFixed(3));
    const nx = q('.pt-next'); nx.style.setProperty('--x', `${n.x.toFixed(2)}%`); nx.style.setProperty('--y', `${n.y.toFixed(2)}%`);
    q('.pt-route').style.setProperty('--done', march.toFixed(3));
  }
  const WALK_SAY = ['乘着這股勁，大家往前走！', '想着梅子，腳步也輕了。', '快到了，前面山坡上綠綠的！'];
  function walkTo(t, how) {
    if (step !== 3 || busy || dead || finished() || t <= march) return;
    const before = march;
    march = clamp(t, 0, 1);
    const stop = WALK_STOPS.findIndex(v => before < v && march >= v);
    if (stop >= 0 && stop < 3) { tone(523 + stop * 90, 0, .2, .06); research.action('march', `${how}.${stop + 1}`); tell(WALK_SAY[stop]); save(); }
    render();
    if (march >= 1) {
      walking = 0; endDrag(); root.classList.remove('is-walking');
      research.answer('march', 'source', true);
      tone(784); tone(1047, .1); tone(1319, .2);
      finishLine('得及前源：走到了！前面真的有梅林和泉水，大家喝個痛快。');
    }
  }
  // 點一下軍隊：自己走到下一段。
  function walkOn() {
    if (!live() || step !== 3 || walking || march >= 1) return;
    const goal = WALK_STOPS.find(v => v > march + .01) ?? 1, from = march, ms = reducedMotion ? 1 : 1400, t0 = Date.now(), token = ++walking;
    root.classList.add('is-walking'); hideHand();
    const tick = () => {
      if (dead || token !== walking || step !== 3) return;
      const f = Math.min(1, (Date.now() - t0) / ms), e = f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
      walkTo(from + (goal - from) * e, 'tap');
      if (f < 1 && march < 1) view.requestAnimationFrame(tick);
      else if (token === walking) { walking = 0; root.classList.remove('is-walking'); idle(); }
    };
    view.requestAnimationFrame(tick);
  }

  // 示範手：每一步一開始示範一次，之後 5 秒沒動作再示範；起點、終點都量真正的按鈕位置。
  function demoTargets() {
    const cao = q('[data-pt-hot="cao"]');
    if (step === 0) return sub === 0 ? [cao] : [gourd];
    if (step === 1) return sub === 0 ? [cao] : [q('[data-pt-dream]')];
    if (step === 2) { const b = all('[data-pt-soldier]').find(el => !revived.includes(+el.dataset.ptSoldier)); return b ? [b] : null; }
    return [army, q('.pt-next')];
  }
  function hideHand() { handGen++; q('.pt-hand').className = 'pt-hand'; }
  function playDemo(repeat) {
    hideHand();
    if (!live()) return;
    if (repeat) research.hint(`line.${step + 1}`, 'demo');
    const els = demoTargets(); if (!els) return;
    const box = root.getBoundingClientRect();
    const pt = el => { const r = el?.getBoundingClientRect(); return r && r.width > 0 ? {x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top} : null; };
    const from = pt(els[0]), to = els[1] ? pt(els[1]) : null; if (!from) return;
    const h = q('.pt-hand'), gen = handGen;
    h.style.setProperty('--x1', `${from.x.toFixed(1)}px`); h.style.setProperty('--y1', `${from.y.toFixed(1)}px`);
    h.style.setProperty('--x2', `${(to || from).x.toFixed(1)}px`); h.style.setProperty('--y2', `${(to || from).y.toFixed(1)}px`);
    void h.offsetWidth; h.classList.add(to ? 'is-drag' : 'is-tap');
    later(() => { if (gen === handGen) hideHand(); }, reducedMotion ? 2400 : DEMO_MS);
  }
  function arm(ms, repeat) {
    view.clearTimeout(idleId); timers.delete(idleId);
    idleId = later(() => { if (!live()) return; playDemo(repeat); arm(DEMO_MS + 5000, true); }, ms);
  }
  function idle() {
    if (!live()) { view.clearTimeout(idleId); timers.delete(idleId); hideHand(); return; }
    if (subKey() !== demoKey) { demoKey = subKey(); hideHand(); arm(T(450), false); return; }
    arm(5000, true);
  }
  // 同一步錯了兩次：正確的東西發亮，說一句準確的提示。
  function miss() {
    if (finished() || howto) return;
    if (missKey !== subKey()) { missKey = subKey(); misses = 0; }
    misses++;
    if (misses >= 2) { if (misses === 2) research.hint(`line.${step + 1}`, 'explanation'); tell(HINTS[step][sub] || HINTS[step][0]); }
    render();
  }
  function openHowto() {
    if (dead || readOnly || finished()) return;
    endDrag(); hideHand(); view.clearTimeout(idleId); timers.delete(idleId);
    howto = true; selected = null; render();
    q('[data-pt-howto-go]').focus({preventScroll: true});
  }
  function closeHowto() {
    if (!howto) return;
    const inCard = root.querySelector('[data-pt-howto]').contains(doc.activeElement);
    howto = false; demoKey = ''; render();
    if (inCard) q('[data-pt-howto-open]').focus({preventScroll: true});
    idle();
  }

  // 6. 拖軍隊：手指要在山路附近，一次最多往前一小段，不會一下子飛到梅林。
  function endDrag() {
    const d = drag; drag = null; if (!d) return null;
    try { army.releasePointerCapture(d.id); } catch {}
    if (!walking) root.classList.remove('is-walking');
    return d;
  }
  function down(e) {
    if (drag || e.button > 0 || e.isPrimary === false || !live()) return;
    if (!e.target.closest?.('[data-pt-army]') || army.disabled || walking) return;
    drag = {id: e.pointerId, x: e.clientX, y: e.clientY, moved: false};
    hideHand();
    try { army.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (!drag.moved) { drag.moved = true; research.action('march', 'drag'); }
    root.classList.add('is-walking');
    const r = stage.getBoundingClientRect(), near = routeNear((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
    if (near.dist < 12 && near.t > march && near.t - march < .22) walkTo(near.t, 'drag');
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag();
    if (d.moved) { suppressUntil = Date.now() + 600; if (march < 1 && !dead) { save(); idle(); } }
  }

  // 7. 圖片：等目前這張畫和小道具圖；12 秒未到顯示「再試一次」。
  const cutouts = () => step === 3 ? all('.pt-army img,.pt-grove') : all('.pt-gourd img,.pt-dream img,.pt-think img');
  async function ensureScene(retry = false) {
    const loader = q('.pt-loading'), token = ++loadGen, ok = img => img.complete && img.naturalWidth > 0;
    const images = [scenes[sceneOf()], ...cutouts()];
    if (!retry && images.every(ok)) { ready = true; loader.hidden = true; stage.setAttribute('aria-busy', 'false'); render(); return true; }
    if (retry) research.retry('assets');
    ready = false; loader.hidden = false; loader.querySelector('span').textContent = '畫面正在展開…'; q('[data-pt-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => {
      if (dead || token !== loadGen) return;
      research.error('assets');
      loader.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-pt-retry]').hidden = false; stage.setAttribute('aria-busy', 'false');
    };
    try {
      if (retry) images.filter(img => !ok(img)).forEach(img => { const u = new URL(img.src); u.searchParams.set('retry', String(token)); img.src = u.href; });
      await loadImages(images, {onTimeout: unavailable});
      if (dead || token !== loadGen) return false;
      ready = true; loader.hidden = true; stage.setAttribute('aria-busy', 'false'); render();
      return true;
    } catch { unavailable(); return false; }
  }

  // 8. 事件
  root.addEventListener('pointerdown', e => { down(e); if (!drag) idle(); }, opt);
  root.addEventListener('pointermove', move, opt);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up, opt);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.pt-stage') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) endDrag(); }, opt);
  view.addEventListener('blur', () => { endDrag(); }, opt);
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-pt-howto-go]')) { closeHowto(); return; }
    if (t.closest('[data-pt-howto-open]')) { openHowto(); return; }
    if (t.closest('[data-pt-retry]')) { void ensureScene(true).then(ok => { if (ok) { present(); idle(); } }); return; }
    if (t.closest('[data-pt-listen]')) {
      if (speaking) return;
      research.hint(finished() ? 'game' : `line.${step + 1}`, 'audio');
      void speak({text: finished() ? PLUM_THIRST.fullText : LINES[step].text}, false); return;
    }
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    if (t.closest('[data-pt-army]')) { walkOn(); return; }
    const hot = t.closest('[data-pt-hot]'); if (hot) { tapHot(hot.dataset.ptHot); return; }
    if (t.closest('[data-pt-gourd]')) { shake(); return; }
    const sol = t.closest('[data-pt-soldier]'); if (sol) { revive(+sol.dataset.ptSoldier); return; }
    if (t.closest('[data-pt-dream]')) { grow(); return; }
    // 點在畫面空白處：算一次沒點中。
    if (live() && t.closest('.pt-stage') && !t.closest('button,.pt-howto')) miss();
  }, opt);
  root.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (howto) { e.preventDefault(); closeHowto(); return; }
  }, opt);

  if (step < 4) shot(null, true);
  render();
  tell('');
  void ensureScene().then(ok => { if (ok && !dead) { present(); idle(); } });
  progress();

  return {
    showSolution() {
      if (dead || solved) return;
      walking = 0; endDrag(); hideHand(); research.hint('game', 'reveal'); solved = true; selected = null; busy = false; howto = false;
      shot(null); render(); tell(`看看答案：${KNOWLEDGE}`);
    },
    reset() {
      if (dead || readOnly) return;
      walking = 0; endDrag(); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear();
      reported = false; solved = false; busy = false; speaking = false; speakGen++; verseKey = '';
      howto = true; demoKey = ''; misses = 0; missKey = ''; hideHand();
      tell(''); enter(0);
    },
    destroy() {
      if (dead) return;
      walking = 0; endDrag(); dead = true; loadGen++; speakGen++; abort.abort();
      timers.forEach(id => view.clearTimeout(id)); timers.clear();
      try { void audioContext?.close().catch(() => {}); } catch {}
      root.remove();
    }
  };
}
