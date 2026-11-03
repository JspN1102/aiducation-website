// poem-games/night-bell.mjs：楓橋夜泊「夜半鐘聲」。四句詩四個動作，每一步都在本詩自己的 scene 上做：
// ① scene-1 把夜色從黃昏拖到半夜：月亮落下、烏鴉啼叫、霜鋪滿天地；② scene-2 點亮江上的漁火；
// ③ 蘇州夜景地圖：把客船從姑蘇城的水門搖出城外，穿過石橋，到寒山寺的碼頭；④ scene-4 撞鐘七下，聲波一圈圈過江碰到客船，每下亮一個字。
// 疊層全部用 16:9 舞台的 % 座標（相對 1600×900 的 scene）。
import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

const SLUG = 'feng-qiao-ye-bo';
const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
const freeze = v => { if (v && typeof v === 'object') { Object.values(v).forEach(freeze); Object.freeze(v); } return v; };

export const NIGHT_BELL = freeze({
  slug: SLUG,
  art: {moonPatch: 'moon-patch', crowGlide: 'crow-glide', crowCaw: 'crow-caw', fire: 'fire', boat: 'boat', suzhouMap: 'suzhou-map', bell: 'bell', striker: 'striker'},
  // 與 poems-round3.json 的 text+punctuation 逐字相同 → 播教育局真人朗讀。
  lines: ['月落烏啼霜滿天，', '江楓漁火對愁眠。', '姑蘇城外寒山寺，', '夜半鐘聲到客船。'],
  // 每一句做動作時念的重點字；at = 字在該句的位置（亮起哪一格）。
  readings: [
    [{char: '落', pinyin: 'luò', at: 1}, {char: '啼', pinyin: 'tí', at: 3}, {char: '霜', pinyin: 'shuāng', at: 4}],
    [{char: '楓', pinyin: 'fēng', at: 1}, {char: '火', pinyin: 'huǒ', at: 3}, {char: '愁', pinyin: 'chóu', at: 5}, {char: '眠', pinyin: 'mián', at: 6}],
    [{char: '蘇', pinyin: 'sū', at: 1}, {char: '寺', pinyin: 'sì', at: 6}],
    [{char: '夜', pinyin: 'yè', at: 0}, {char: '半', pinyin: 'bàn', at: 1}, {char: '鐘', pinyin: 'zhōng', at: 2}, {char: '聲', pinyin: 'shēng', at: 3},
      {char: '到', pinyin: 'dào', at: 4}, {char: '客', pinyin: 'kè', at: 5}, {char: '船', pinyin: 'chuán', at: 6}]
  ],
  knowledge: '月落、烏啼、霜、漁火、鐘聲，都是睡不着的旅人看到聽到的，景物裏藏着愁。'
});
const {lines: LINES, readings: READ, knowledge: KNOWLEDGE} = NIGHT_BELL;
const art = name => file(`${SLUG}/game/${name}.webp`), scene = n => file(`${SLUG}/scene-${n}.webp`);
const TOTAL = 4;

// ---- 畫面座標（% of 1600×900）----
// scene-1：畫上的月亮貼着山邊（中心約 1046,282）。開始時用 moon-patch 蓋住它，另畫一個月亮從高處落下，落到原位。
const MOON = {from: {x: 76, y: 9}, to: {x: 65.4, y: 31.3}, w: 14, patch: {l: 59.375, t: 21.111, w: 12.125}};
const CROW = {glideY: 14, caw: {x: 20, y: 16}};
const NIGHT_MARKS = [{at: 34, id: 'moon'}, {at: 64, id: 'crow'}, {at: 100, id: 'frost'}];
// scene-2：三艘漁船（點亮漁火）、江邊楓樹、船上的詩人。
const FIRES = [{id: 'a', x: 36.3, y: 41.5, lights: 'maple'}, {id: 'b', x: 65.5, y: 41, lights: 'river'}, {id: 'c', x: 89, y: 47, lights: 'poet'}];
const GLOWS = {maple: {x: 16, y: 20, w: 34}, river: {x: 64, y: 58, w: 30}, poet: {x: 46, y: 62, w: 24}};
// 第三步（game/suzhou-map）：姑蘇城的城牆和水門、城外的石橋、山上的寒山寺。
// 客船沿河走的路（水面上船底的位置，% of 1600x900）：水門 → 出城 → 石橋下 → 寒山寺碼頭。
const ROUTE = [[38.6, 51.5], [41.5, 56], [47, 56.5], [53.5, 58], [58.5, 60.5], [63, 60.8], [67.5, 59], [72.5, 56.5], [78.5, 52], [83.2, 48.2]];
const ROUTE_LEN = (() => { const out = [0]; for (let i = 1; i < ROUTE.length; i++) out.push(out[i - 1] + Math.hypot((ROUTE[i][0] - ROUTE[i - 1][0]) * 16, (ROUTE[i][1] - ROUTE[i - 1][1]) * 9)); return out; })();
const routeAt = t => { const d = Math.max(0, Math.min(1, t)) * ROUTE_LEN[ROUTE_LEN.length - 1];
  for (let i = 1; i < ROUTE.length; i++) if (d <= ROUTE_LEN[i] || i === ROUTE.length - 1) { const f = Math.min(1, (d - ROUTE_LEN[i - 1]) / (ROUTE_LEN[i] - ROUTE_LEN[i - 1])), a = ROUTE[i - 1], b = ROUTE[i]; return {x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f}; }
  return {x: ROUTE[0][0], y: ROUTE[0][1]}; };
// 手指在畫上的點 → 河道上最近的位置 t（0 水門 … 1 碼頭）。
const routeNear = (x, y) => { const total = ROUTE_LEN[ROUTE_LEN.length - 1]; let best = 0, bd = Infinity;
  for (let i = 1; i < ROUTE.length; i++) { const a = ROUTE[i - 1], b = ROUTE[i], ax = a[0] * 16, ay = a[1] * 9, dx = b[0] * 16 - ax, dy = b[1] * 9 - ay;
    const f = Math.max(0, Math.min(1, ((x * 16 - ax) * dx + (y * 9 - ay) * dy) / (dx * dx + dy * dy))), dd = Math.hypot(ax + dx * f - x * 16, ay + dy * f - y * 9);
    if (dd < bd) { bd = dd; best = (ROUTE_LEN[i - 1] + (ROUTE_LEN[i] - ROUTE_LEN[i - 1]) * f) / total; } }
  return {t: best, dist: bd / 16}; };
const PLACES = [{id: 'city', x: 37.8, y: 47, name: '姑蘇城', chipX: 27, chipY: 30, at: .14}, {id: 'temple', x: 80.5, y: 20, name: '寒山寺', chipX: 69, chipY: 27, at: 1}];
const OUT_CHIP = {x: 51, y: 37};
// 石橋橋洞上面那一圈石頭（船穿過橋洞時蓋在船上面）。
const BRIDGE = [[905, 560], [905, 455], [990, 440], [1080, 450], [1095, 470], [1095, 560], [1062, 560], [1062, 545], [1060, 520], [1050, 497], [1025, 484], [995, 484], [965, 495], [945, 515], [935, 550], [935, 560]];
const UNDER = [59.5, 68.5];
// scene-4：寺（聲波起點）、客船（聲波終點）、鐘樓小窗、最後鏡頭推近客船。
const TEMPLE4 = {x: 77.5, y: 15}, BOAT4 = {x: 38, y: 70};
// 鐘樓小窗放在右下的江面上（寬 w% 舞台、正方形 → 高 = w × 16/9 %）。
const BELFRY = {x: 85, y: 70, w: 22};
// 聲波是扁的橢圓（水面透視，寬:高 = 2.2:1），最大一圈剛好過了客船。
const WAVE_D = (2.1 * Math.hypot(TEMPLE4.x - BOAT4.x, (TEMPLE4.y - BOAT4.y) * 9 / 16 * 2.2)).toFixed(1);
// 尾聲鏡頭推近客船：transform = translate(T) scale(ZS)，T 夾在畫面內。
const ZS = 1.5, clampT = v => Math.max((1 - ZS) * 100, Math.min(0, v));
const ZOOM = {tx: clampT(50 - ZS * BOAT4.x).toFixed(2), ty: clampT(55 - ZS * BOAT4.y).toFixed(2)};

const hand = '<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M24 6c3.5 0 6 2.6 6 6v20.5l2-.4V27c0-3 2.4-5.2 5.4-5.2s5.2 2.3 5.2 5.2v5l1.6-.2c2.8-.3 5.4 1.8 5.6 4.7l.2 2.4 1.2-.2c3-.4 5.6 1.7 5.8 4.7l.6 9.6c.6 10-6.8 17-16.8 17H35c-6.6 0-11-2.6-14.6-7.6L8.6 45.6c-1.8-2.6-1.2-6 1.3-7.8 2.4-1.7 5.6-1.3 7.6 1l.5.6V12c0-3.4 2.6-6 6-6Z"/></svg>';
const ear = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const moonSvg = id => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${id}"><stop offset=".52" stop-color="#fff7e2"/><stop offset=".62" stop-color="#fbe9c4" stop-opacity=".55"/><stop offset="1" stop-color="#fbe9c4" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#${id})"/><circle cx="50" cy="50" r="31" fill="#f6e6c4"/><circle cx="41" cy="44" r="6" fill="#ead6ae" opacity=".55"/><circle cx="58" cy="58" r="4.5" fill="#ead6ae" opacity=".45"/></svg>`;
// 霜：固定位置的小冰晶（偽隨機，畫面每次一樣），多數在下半部的岸、船篷、草上。
const frostDots = (() => { let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; const out = [];
  for (let i = 0; i < 70; i++) { const low = i < 52; out.push([+(r() * 100).toFixed(1), +((low ? 52 + r() * 46 : 4 + r() * 40)).toFixed(1), +(0.5 + r() * 0.8).toFixed(2)]); }
  return out; })();

// task：頂部一句話（動詞開頭、說出畫面上的東西，≤16 字）；method：側欄的另一種做法。
const STEP_TEXT = [
  {task: '把月亮往右拖到半夜', method: '拖動月亮，也可以按「夜深一點」。'},
  {task: '把漁火拖到江上的小船', method: '把漁火拖到小船上，也可以直接點小船。'},
  {task: '把客船搖出姑蘇城', method: '沿着河拖客船，也可以點一下客船。'},
  {task: '往左拉木頭，撞響大鐘', method: '把撞鐘的木頭往左拉再放手，也可以點一下。'}
];
const TASK_TEMPLE = '穿過石橋，搖到寒山寺';
// 錯兩次後的一句準確提示（同時正確的東西和目標會發光）。
const HELP_TEXT = ['', '把漁火放到發光的小船上，或直接點小船。', '沿着發光的河道拖客船，或直接點客船。', '點一下發光的木頭，就能撞鐘。'];
// 第四步撞三下：每下亮一組字。
const STRIKES = 3, STRIKE_LIT = [[0, 1], [2, 3], [4, 5, 6]];
const STRIKE_TEXT = ['咚——「夜半」，半夜裏鐘響了。', '咚——「鐘聲」一圈圈傳過江面。', '咚——鐘聲「到客船」了！'];
// 「怎麼玩」卡：每步一個手勢小圖。
const icon = body => `<svg class="nb-icon" viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`;
const ICONS = {
  slide: icon('<path d="M4 20h24" stroke-width="3"/><circle cx="11" cy="20" r="5" fill="#f6e1ad"/><path d="M19 11h8m-3-3 3 3-3 3"/>'),
  drag: icon('<circle cx="24" cy="9" r="5" stroke-dasharray="3 3"/><path d="M5 26 20 13m-6 0h6v6"/><circle cx="6" cy="25" r="3" fill="#f6e1ad"/>'),
  pull: icon('<path d="M27 16H7m5-5-5 5 5 5"/><rect x="21" y="9" width="7" height="14" rx="3" fill="#f6e1ad"/>')
};
const HOWTO = [['slide', '拖動月亮，讓天黑下來'], ['drag', '把漁火拖到小船，搖客船去寒山寺'], ['pull', '往左拉木頭，撞響大鐘']];
const SCENE_ALT = ['黃昏的江邊：楓樹、小船、石橋，月亮貼着遠山。', '夜裏的江面：楓樹下停着客船，江上有幾艘漁船。', '夜裏的蘇州：姑蘇城的城牆和水門，城外有石橋，山上有一座寺。', '寒山寺的鐘聲傳過江面，傳到客船上。'];

let uid = 0;
export function mountNightBell(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView;
  const abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});
  const gid = `nb${++uid}`;

  // 1. 狀態：只信任能驗證的欄位。
  const init = initialState && typeof initialState === 'object' ? initialState : {};
  let step = 0, night = 0, strikes = 0;
  const fires = new Set(), seen = [];
  if (readOnly || init.gameCompleted === true) step = TOTAL;
  else if (init.version === 1 && Number.isInteger(init.step)) {
    step = Math.max(0, Math.min(3, init.step));
    if (step === 0 && Number.isInteger(init.night)) night = Math.max(0, Math.min(99, init.night));
    if (step === 1 && Array.isArray(init.fires)) init.fires.forEach(id => { if (FIRES.some(f => f.id === id) && fires.size < FIRES.length - 1) fires.add(id); });
    if (step === 2 && Array.isArray(init.seen) && init.seen[0] === 'city') seen.push('city');
    if (step === 3 && Number.isInteger(init.strikes)) strikes = Math.max(0, Math.min(STRIKES - 1, init.strikes));
  }
  let done = step === TOTAL, reported = done, dead = false, ready = false, solved = false, busy = false;
  let shownNight = night, marks = new Set(NIGHT_MARKS.filter(m => night >= m.at).map(m => m.id));
  let drag = null, selected = null, suppressUntil = 0, lockUntil = 0, loadGen = 0, speaking = false, speakGen = 0, audioContext = null;
  let raf = 0, idleId = 0, nightEnd = 0, ship = 0, sailing = 0, finale = done, wrongs = 0, demoGen = 0, demoAnim = null;
  // 新開的一局先看「怎麼玩」卡，按「開始」才開始玩、才出示範手指。
  let howto = !readOnly && !done && step === 0 && night === 0, started = !howto;
  if (step === 2 && seen.includes('city')) ship = PLACES[0].at;
  const research = createProcessResearch(onResearch, {prefix: 'game.nightbell', alive: () => !dead});

  // 2. DOM
  const root = doc.createElement('section');
  root.className = `poem-night-bell${reducedMotion ? ' is-reduced' : ''}`;
  root.setAttribute('aria-label', '楓橋夜泊：夜半鐘聲');
  const pos = p => `--x:${p.x}%;--y:${p.y}%`;
  root.innerHTML = `<div class="nb-layout">
   <header class="nb-head"><p class="nb-instruction"></p><button type="button" class="nb-howto-open" data-nb-howto aria-haspopup="dialog">怎麼玩？</button><span class="nb-progress"></span></header>
   <div class="nb-stage" aria-busy="true" role="group">
    <div class="nb-cam" style="--zs:${ZS};--tx:${ZOOM.tx}%;--ty:${ZOOM.ty}%">
     ${[1, 2, 3, 4].map(n => `${n === 4 ? `<img class="nb-scene nb-map" data-nb-map src="${art('suzhou-map')}" width="1280" height="720" alt="" draggable="false">` : ''}<img class="nb-scene" data-nb-scene="${n}" src="${scene(n)}" width="1600" height="900" alt="" draggable="false">`).join('')}
     <div class="nb-s1" aria-hidden="true">
      <img class="nb-moon-patch" src="${art('moon-patch')}" alt="" draggable="false" style="--l:${MOON.patch.l}%;--t:${MOON.patch.t}%;--w:${MOON.patch.w}%">
      <i class="nb-dusk"></i>
      <i class="nb-darken"></i>
      <span class="nb-moon" style="--w:${MOON.w}%">${moonSvg(`${gid}-moon`)}</span>
      <svg class="nb-frost" viewBox="0 0 1600 900" preserveAspectRatio="none"><defs><linearGradient id="${gid}-haze" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#eef4ff" stop-opacity=".62"/><stop offset=".45" stop-color="#e6eefc" stop-opacity=".2"/><stop offset="1" stop-color="#dfe9fb" stop-opacity=".32"/></linearGradient></defs>
       <rect width="1600" height="900" fill="url(#${gid}-haze)"/>${frostDots.map(([x, y, k]) => `<path d="M${x * 16} ${y * 9 - 7 * k}v${14 * k}M${x * 16 - 7 * k} ${y * 9}h${14 * k}M${x * 16 - 4 * k} ${y * 9 - 4 * k}l${8 * k} ${8 * k}M${x * 16 + 4 * k} ${y * 9 - 4 * k}l${-8 * k} ${8 * k}"/>`).join('')}</svg>
      <img class="nb-crow-glide" src="${art('crow-glide')}" alt="" draggable="false" style="--y:${CROW.glideY}%">
      <span class="nb-crow" style="${pos(CROW.caw)}"><img class="nb-crow-perch" src="${art('crow-caw')}" alt="" draggable="false"><img class="nb-crow-fly" src="${art('crow-glide')}" alt="" draggable="false"><i></i><i></i><i></i></span>
     </div>
     <div class="nb-s2" aria-hidden="true">
      ${Object.entries(GLOWS).map(([k, g]) => `<i class="nb-glow" data-nb-glow="${k}" style="${pos(g)};--w:${g.w}%"></i>`).join('')}
      ${FIRES.map(f => `<span class="nb-fire" data-nb-fire-art="${f.id}" style="${pos(f)}"><i class="nb-off"></i><i class="nb-halo"></i><i class="nb-streak"></i><img src="${art('fire')}" alt="" draggable="false"></span>`).join('')}
     </div>
     <div class="nb-s3" aria-hidden="true">
      <i class="nb-dark" style="--lx:${routeAt(ship).x}%;--ly:${routeAt(ship).y}%"></i>
      <svg class="nb-route" viewBox="0 0 1600 900" preserveAspectRatio="none"><path pathLength="1" d="M${ROUTE.map(([x, y]) => `${x * 16} ${y * 9}`).join('L')}"/></svg>
      <i class="nb-dock" style="--x:${ROUTE[ROUTE.length - 1][0]}%;--y:${ROUTE[ROUTE.length - 1][1]}%"></i>
      ${PLACES.map(p => `<i class="nb-shine" data-nb-shine="${p.id}" style="${pos(p)}"></i>`).join('')}
      ${PLACES.map(p => `<b class="nb-chip" data-nb-chip="${p.id}" style="--x:${p.chipX}%;--y:${p.chipY}%">${p.name}</b>`).join('')}
      <b class="nb-chip nb-chip-out" data-nb-chip="out" style="--x:${OUT_CHIP.x}%;--y:${OUT_CHIP.y}%">城外</b>
     </div>
     <div class="nb-s4" aria-hidden="true"><div class="nb-waves" style="${pos(TEMPLE4)};--d:${WAVE_D}%"></div>
      <i class="nb-boat-glow" style="${pos(BOAT4)}"></i></div>
    </div>
    <div class="nb-hot">
     ${FIRES.map(f => `<button type="button" class="nb-target nb-boat" data-nb-boat="${f.id}" style="${pos(f)}" aria-label="江上的漁船，點亮漁火"></button>`).join('')}
     <button type="button" class="nb-ship" data-nb-ship aria-label="詩人的客船，沿着河拖，或點一下往前搖"><i class="nb-wake"></i><img src="${art('boat')}" alt="" draggable="false"></button>
     <img class="nb-bridge" src="${art('suzhou-map')}" alt="" draggable="false" style="clip-path:polygon(${BRIDGE.map(([x, y]) => `${(x / 16).toFixed(2)}% ${(y / 9).toFixed(2)}%`).join(',')})">
    </div>
    <svg class="nb-leader" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><path d="M${BELFRY.x * 16} ${(BELFRY.y - BELFRY.w * 8 / 9) * 9}L${TEMPLE4.x * 16} ${(TEMPLE4.y + 4) * 9}"/></svg>
    <div class="nb-belfry" style="${pos(BELFRY)};--w:${BELFRY.w}%">
     <img class="nb-bell" src="${art('bell')}" alt="" draggable="false">
     <button type="button" class="nb-striker" data-nb-striker aria-label="撞鐘的木頭，往左拉再放手，或點一下"><img src="${art('striker')}" alt="" draggable="false"></button>
     <i class="nb-ring"></i>
    </div>
    <div class="nb-band">
     <span class="nb-band-end">黃昏</span>
     <input class="nb-range" type="range" min="0" max="100" step="1" value="${night}" aria-label="夜色：從黃昏到半夜">
     <span class="nb-band-end">半夜</span>
    </div>
    <p class="nb-caption" aria-hidden="true"></p>
    <div class="nb-howto" data-nb-card role="dialog" aria-labelledby="${gid}-howto" hidden><div class="nb-howto-card">
     <h3 id="${gid}-howto">怎麼玩</h3>
     <ol>${HOWTO.map(([k, t], i) => `<li><b>${i + 1}</b>${ICONS[k]}<span>${t}</span></li>`).join('')}</ol>
     <button type="button" class="nb-start" data-nb-start>開始</button>
    </div></div>
    <div class="nb-loading" role="status"><span>夜色正在展開…</span><button type="button" data-nb-retry hidden>再試一次</button></div>
   </div>
   <div class="nb-side">
    <div class="nb-poem">${LINES.map((t, i) => `<p class="nb-line" data-nb-line="${i}">${[...t.slice(0, 7)].map((c, k) => `<span data-nb-char="${k}"><b>${c}</b></span>`).join('')}</p>`).join('')}</div>
    <div class="nb-tools">
     <button type="button" class="nb-later" data-nb-later>夜深一點</button>
     <button type="button" class="nb-item" data-nb-item aria-label="漁火，可以拖到小船上，也可以點一下再點小船"><img src="${art('fire')}" alt="" draggable="false"><span>漁火</span></button>
     <p class="nb-count" aria-live="polite"></p>
    </div>
    <div class="nb-summary" hidden><b>夜半鐘聲到客船</b><p>${KNOWLEDGE}</p></div>
    <div class="nb-actionline"><span class="nb-method"></span><button type="button" class="nb-listen" data-nb-listen>${ear}<span>聽這句詩</span></button></div>
    <p class="nb-feedback" role="status" aria-live="polite"></p>
   </div></div>
   <span class="nb-hand" aria-hidden="true">${hand}</span>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], stage = q('.nb-stage'), range = q('.nb-range');
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const tell = text => { if (!dead) q('.nb-feedback').textContent = text; };
  const finished = () => done || solved || readOnly;
  const live = () => !dead && ready && !busy && !howto && !finished();
  const shown = () => finished() ? TOTAL : step;
  const state = () => ({version: 1, step, ...(step === 0 ? {night: Math.round(night)} : {}), ...(step === 1 ? {fires: [...fires]} : {}), ...(step === 2 ? {seen: [...seen]} : {}), ...(step === 3 ? {strikes} : {}), ...(done ? {gameCompleted: true} : {})});
  const save = () => { if (!readOnly && !solved && !dead) onState?.(state()); };
  const progress = () => onProgress?.({completed: shown(), total: TOTAL});
  const lit = new Set();          // 當前句已亮的字位置
  const litFor = n => { lit.clear(); if (n === 0) NIGHT_MARKS.forEach((m, i) => { if (marks.has(m.id)) lit.add(READ[0][i].at); });
    if (n === 1) { const k = fires.size; READ[1].slice(0, k).forEach(r => lit.add(r.at)); if (k === 3) lit.add(READ[1][3].at); }
    if (n === 2) seen.forEach(id => lit.add(READ[2][id === 'city' ? 0 : 1].at));
    if (n === 3) STRIKE_LIT.slice(0, strikes).flat().forEach(k => lit.add(READ[3][k].at)); };

  // 3. render
  // 客船：位置、大小（越遠越小）、穿橋洞時石橋蓋在船上；黑夜裏的亮光跟着船。
  function placeShip() {
    const p = routeAt(ship), sh = q('[data-nb-ship]'), dk = q('.nb-dark');
    sh.style.setProperty('--x', `${p.x.toFixed(2)}%`); sh.style.setProperty('--y', `${p.y.toFixed(2)}%`); sh.style.setProperty('--s', (1 - ship * .25).toFixed(3));
    dk.style.setProperty('--lx', `${p.x.toFixed(2)}%`); dk.style.setProperty('--ly', `${(p.y - 3).toFixed(2)}%`);
    root.classList.toggle('is-under', p.x > UNDER[0] && p.x < UNDER[1]);
    q('.nb-route').style.setProperty('--done', ship.toFixed(3));
  }
  function applyNight() {
    const v = shownNight, m = Math.min(1, v / NIGHT_MARKS[0].at), arc = Math.sin(m * Math.PI) * 3.5;
    const mx = MOON.from.x + (MOON.to.x - MOON.from.x) * m + arc * .4, my = MOON.from.y + (MOON.to.y - MOON.from.y) * m - arc;
    const fade = m < .86 ? 1 : Math.max(0, 1 - (m - .86) / .14), frost = Math.max(0, Math.min(1, (v - 68) / 32));
    stage.style.setProperty('--mx', `${mx.toFixed(2)}%`); stage.style.setProperty('--my', `${my.toFixed(2)}%`);
    stage.style.setProperty('--moon', fade.toFixed(3));
    stage.style.setProperty('--dusk', Math.max(0, 1 - v / 55).toFixed(3));
    stage.style.setProperty('--night', (Math.min(1, v / 100) * .62).toFixed(3));
    stage.style.setProperty('--frost', frost.toFixed(3));
  }
  function render() {
    const had = root.contains(doc.activeElement) ? doc.activeElement : null, n = shown(), on = live();
    root.dataset.step = String(n);
    root.classList.toggle('is-done', n === TOTAL); root.classList.toggle('is-finale', finale || n === TOTAL);
    root.classList.toggle('is-crow', marks.has('crow')); root.classList.toggle('is-glide', shownNight >= 46 || marks.has('crow'));
    q('.nb-instruction').textContent = n === TOTAL ? '鐘聲到了客船，夜更靜了。' : n === 2 && seen.includes('city') ? TASK_TEMPLE : STEP_TEXT[n].task;
    q('[data-nb-card]').hidden = !howto;
    const howBtn = q('[data-nb-howto]'); howBtn.hidden = readOnly; howBtn.setAttribute('aria-expanded', String(howto));
    // 錯兩次：正確的東西和目標一起發光。
    const help = on && wrongs >= 2, nextFire = FIRES.find(f => !fires.has(f.id))?.id, nextPlace = PLACES.find(p => !seen.includes(p.id))?.id;
    const chip = q('.nb-progress'); chip.textContent = `${n} / ${TOTAL}`; chip.setAttribute('aria-label', `完成 ${n} 句，共 ${TOTAL} 句`);
    all('[data-nb-scene]').forEach(img => img.classList.toggle('is-on', +img.dataset.nbScene <= Math.min(4, n + 1)));
    stage.setAttribute('aria-label', SCENE_ALT[Math.min(3, n)]);
    applyNight();
    // 句子：已完成的句子全亮；當前句亮起做過動作的字。
    litFor(n);
    all('[data-nb-line]').forEach(p => { const i = +p.dataset.nbLine; p.classList.toggle('is-now', i === n); p.classList.toggle('is-past', i < n); p.hidden = i > n;
      p.querySelectorAll('[data-nb-char]').forEach(s => s.classList.toggle('is-lit', i < n || (i === n && lit.has(+s.dataset.nbChar)))); });
    // 第一步：滑桿和「夜深一點」
    q('.nb-band').hidden = n !== 0;
    range.disabled = !on || n !== 0; range.value = String(Math.round(night));
    range.style.setProperty('--p', `${night}%`);
    const laterBtn = q('[data-nb-later]'); laterBtn.hidden = n !== 0; laterBtn.disabled = !on || n !== 0;
    // 第二步：漁火
    FIRES.forEach(f => { const litF = n > 1 || fires.has(f.id); q(`[data-nb-fire-art="${f.id}"]`).classList.toggle('is-lit', litF);
      const b = q(`[data-nb-boat="${f.id}"]`); b.hidden = n !== 1 || litF; b.disabled = !on || litF; b.classList.toggle('is-cue', on && !!selected); b.classList.toggle('is-help', help && n === 1 && f.id === nextFire); });
    Object.keys(GLOWS).forEach(k => q(`[data-nb-glow="${k}"]`).classList.toggle('is-on', n > 1 || FIRES.some(f => f.lights === k && fires.has(f.id))));
    const item = q('[data-nb-item]'); item.hidden = n !== 1; item.disabled = !on || n !== 1; item.setAttribute('aria-pressed', String(selected === 'fire')); item.classList.toggle('is-help', help && n === 1);
    // 第三步：地圖上搖客船
    q('[data-nb-map]').classList.toggle('is-on', n >= 2);
    placeShip();
    root.classList.toggle('is-revealed', n > 2 || seen.includes('temple'));
    PLACES.forEach(p => { const got = n > 2 || seen.includes(p.id);
      q(`[data-nb-chip="${p.id}"]`).classList.toggle('is-on', got && n === 2); q(`[data-nb-shine="${p.id}"]`).classList.toggle('is-on', got && n === 2); });
    const sh = q('[data-nb-ship]'); sh.hidden = n !== 2; sh.disabled = !on || n !== 2 || seen.includes('temple'); sh.classList.toggle('is-help', help && n === 2 && !!nextPlace);
    root.classList.toggle('is-route-help', help && n === 2);
    q('[data-nb-chip="out"]').classList.toggle('is-on', n === 2 && seen.includes('city'));
    root.classList.toggle('is-outside', n === 2 && seen.includes('city'));
    // 第四步：鐘
    const striker = q('[data-nb-striker]'); striker.disabled = !on || n !== 3; striker.classList.toggle('is-help', help && n === 3);
    q('.nb-belfry').hidden = n !== 3; q('.nb-leader').hidden = n !== 3;
    const count = q('.nb-count'); count.hidden = n !== 3 && n !== 1;
    count.textContent = n === 3 ? `鐘聲 ${strikes} / ${STRIKES}` : n === 1 ? `漁火 ${fires.size} / ${FIRES.length}` : '';
    q('.nb-summary').hidden = n !== TOTAL;
    q('.nb-method').textContent = n === TOTAL ? '再聽一次最後一句。' : STEP_TEXT[n].method;
    const listen = q('[data-nb-listen]'); listen.setAttribute('aria-disabled', String(speaking)); listen.querySelector('span').textContent = speaking ? '仔細聽…' : '聽這句詩';
    if (had && (had.disabled || had.closest('[hidden]'))) all('button,input').find(el => !el.disabled && !el.closest('[hidden]'))?.focus({preventScroll: true});
  }

  // 4. 聲音
  async function say(audio, auto = false) {
    if (dead) return null;
    const token = ++speakGen; speaking = true; render();
    let ok = false, timer;
    try { ok = await Promise.race([Promise.resolve(playAudio?.(audio)), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
    view.clearTimeout(timer); timers.delete(timer);
    if (dead) return null;
    if (token !== speakGen) return null;
    speaking = false;
    if (ok === false) { research.error('audio', 'audio_unavailable'); if (!auto) tell('朗讀暫時未能播放，可以先看詩句，稍後再試。'); }
    render();
    return ok === undefined ? true : ok;
  }
  function sound(kind) {
    try {
      audioContext ??= new (view.AudioContext || view.webkitAudioContext)();
      if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});
      const c = audioContext, t0 = c.currentTime + .01;
      const note = (freq, at, dur, vol, type = 'sine', glide = 0) => {
        const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t0 + at);
        if (glide) o.frequency.exponentialRampToValueAtTime(freq * glide, t0 + at + dur);
        g.gain.setValueAtTime(.0001, t0 + at); g.gain.exponentialRampToValueAtTime(vol, t0 + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + dur);
        o.connect(g); g.connect(c.destination); o.start(t0 + at); o.stop(t0 + at + dur + .03);
      };
      if (kind === 'bell') { [[110, 3.2, .16], [221, 2.6, .07], [297, 2.2, .05], [446, 1.6, .03], [612, 1.1, .02]].forEach(([f, d, v]) => note(f, 0, d, v)); }
      else if (kind === 'caw') { [0, .5, 1].forEach((at, i) => note(540 - i * 30, at + .2, .24, .05, 'sawtooth', .6)); }
      else if (kind === 'fire') { note(330, 0, .4, .06, 'triangle', 1.6); note(660, .08, .35, .04); }
      else if (kind === 'temple') { note(196, 0, 1.8, .07); note(392, .02, 1.2, .025); note(587, .3, .5, .04); }
      else if (kind === 'find') { note(587, 0, .3, .07); note(880, .12, .45, .06); }
      else note(392, 0, .25, .05);
    } catch {}
  }

  // 5. 玩法
  function lightChar() { litFor(shown()); render(); }
  function stopDemo() {
    demoGen++; demoAnim?.cancel(); demoAnim = null;
    q('.nb-hand').style.opacity = '0'; root.classList.remove('is-demo');
  }
  function stopIdle() { if (idleId) { view.clearTimeout(idleId); timers.delete(idleId); idleId = 0; } stopDemo(); }
  function idle(ms = 5000) {
    if (idleId) { view.clearTimeout(idleId); timers.delete(idleId); idleId = 0; }
    if (!live()) return;
    idleId = later(() => { idleId = 0; if (!live()) return; research.hint(`line.${step}`, 'demo'); demo(); }, ms);
  }
  // 示範手指：從真正要拖/點的東西出發，落在真正的目標上（每次按當下的位置量）。
  function demoPath() {
    const R = root.getBoundingClientRect();
    const mid = el => { if (!el || el.hidden) return null; const r = el.getBoundingClientRect(); return r.width ? {x: r.left + r.width / 2 - R.left, y: r.top + r.height / 2 - R.top} : null; };
    if (step === 0) {
      const r = range.getBoundingClientRect(), y = r.top + r.height / 2 - R.top, at = v => r.left - R.left + 22 + (r.width - 44) * v / 100;
      return r.width ? [{x: at(night), y}, {x: at(100), y}] : null;
    }
    if (step === 1) { const f = FIRES.find(x => !fires.has(x.id)); return f ? [mid(q('[data-nb-item]')), mid(q(`[data-nb-boat="${f.id}"]`))] : null; }
    if (step === 2) { const a = mid(q('[data-nb-ship]')), S = stage.getBoundingClientRect(), t = routeAt(Math.min(1, ship + .3));
      return a && S.width ? [a, {x: S.left - R.left + S.width * t.x / 100, y: S.top - R.top + S.height * t.y / 100}] : null; }
    if (step === 3) { const a = mid(q('[data-nb-striker]')); return a ? [a, {x: a.x - Math.max(44, stage.getBoundingClientRect().width * .08), y: a.y}] : null; }
    return null;
  }
  function demo() {
    stopDemo();
    if (!live()) return;
    const path = demoPath(); if (!path || !path[0] || !path[1]) { idle(); return; }
    const [a, b] = path, h = q('.nb-hand'), w = h.offsetWidth || 46, hh = h.offsetHeight || 52, token = demoGen;
    const tf = (p, s = 1) => `translate(${(p.x - w * .375).toFixed(1)}px,${Math.min(p.y - hh * .083, root.clientHeight - hh - 2).toFixed(1)}px) scale(${s})`;
    root.classList.add('is-demo');
    const end = () => { if (token !== demoGen || dead) return; demoAnim = null; h.style.opacity = '0'; root.classList.remove('is-demo'); idle(); };
    if (reducedMotion || typeof h.animate !== 'function') {
      h.style.transform = tf(a); h.style.opacity = '1';
      later(() => { if (token === demoGen) h.style.transform = tf(b); }, 1100);
      later(end, 2400);
      return;
    }
    h.style.transform = tf(a); h.style.opacity = '0';
    demoAnim = h.animate([
      {transform: tf(a), opacity: 0, offset: 0}, {transform: tf(a), opacity: 1, offset: .12}, {transform: tf(a, .86), opacity: 1, offset: .22},
      {transform: tf(b, .86), opacity: 1, offset: .7}, {transform: tf(b), opacity: 1, offset: .82}, {transform: tf(b), opacity: 0, offset: 1}
    ], {duration: 2000, iterations: 2, easing: 'ease-in-out'});
    demoAnim.onfinish = end;
  }
  // 做錯一次給原來的提示；同一步錯兩次就讓正確的東西和目標發光，並說清楚怎麼做。
  function miss(text) {
    wrongs++;
    if (wrongs >= 2) { render(); tell(HELP_TEXT[step] || text); } else tell(text);
    idle();
  }
  function present() {
    if (!ready || !live()) return;
    research.present(`line.${step}`, {position: step + 1, total: TOTAL, lineIndex: step});
    demo();
  }
  function openHowto() {
    if (dead || readOnly || howto) return;
    endDrag(); stopIdle(); howto = true; render();
    q('[data-nb-start]').focus({preventScroll: true});
  }
  function closeHowto() {
    if (!howto) return;
    const first = !started; howto = false; started = true; render();
    q('[data-nb-howto]').focus({preventScroll: true});
    if (finished()) return;
    if (first) present(); else demo();
  }
  // 一步做完：整句亮起、念這句詩，然後換下一張畫。
  async function finishLine() {
    if (busy || finished()) return;
    busy = true; stopIdle(); render();
    const n = step, cap = q('.nb-caption');
    cap.textContent = LINES[n]; cap.classList.add('is-on');
    q(`[data-nb-line="${n}"]`).querySelectorAll('[data-nb-char]').forEach(s => s.classList.add('is-lit'));
    const r = await say({text: LINES[n]}, true);
    if (dead) return;
    later(() => {
      cap.classList.remove('is-on');
      if (n === 3) return;
      step = n + 1; selected = null; wrongs = 0; render(); save(); progress();
      tell(''); later(() => { busy = false; render(); present(); }, reducedMotion ? 50 : 900);
    }, r === true ? 500 : 1500);
  }
  // 第一步：到了半夜、三件事都出現了，停一下讓孩子看見霜，再念整句。
  function endNight() {
    if (nightEnd || dead || step !== 0 || night < 100 || shownNight < 100 || marks.size !== NIGHT_MARKS.length || finished()) return;
    nightEnd = later(() => { nightEnd = 0; if (step === 0) finishLine(); }, reducedMotion ? 400 : 1400);
  }
  const MARK_TEXT = {moon: '月亮慢慢落到山後面去了，這就是「月落」。', crow: '樹上的烏鴉被驚醒，啼叫起來，這就是「烏啼」。', frost: '天地都冷了，白白的霜好像鋪滿了天，這就是「霜滿天」。'};
  function tick() {
    raf = 0; if (dead) return;
    const speed = reducedMotion ? 400 : .6;
    shownNight = Math.min(night, shownNight + speed);
    NIGHT_MARKS.forEach(m => {
      if (shownNight >= m.at && !marks.has(m.id)) {
        marks.add(m.id); research.action('night', m.id);
        if (m.id === 'crow') sound('caw'); else sound('find');
        tell(MARK_TEXT[m.id]); lightChar();
      }
    });
    applyNight(); root.classList.toggle('is-glide', shownNight >= 46 || marks.has('crow')); root.classList.toggle('is-crow', marks.has('crow'));
    if (shownNight < night) raf = view.requestAnimationFrame(tick);
    else endNight();
  }
  function setNight(v, source) {
    if (!live() || step !== 0) return;
    const nv = Math.max(night, Math.min(100, Math.round(v)));
    if (nv === night) { range.value = String(night); return; }
    night = nv; range.value = String(night); range.style.setProperty('--p', `${night}%`);
    if (source === 'button') research.action('night', 'later');
    stopIdle(); if (!raf) raf = view.requestAnimationFrame(tick);
    if (night >= 100) render();
    save(); if (night < 100) idle();
  }

  function lightFire(id, how) {
    if (!live() || step !== 1 || fires.has(id)) return;
    fires.add(id); selected = null; stopIdle(); sound('fire');
    research.answer(`fire.${id}`, how === 'drag' ? 'drag' : 'tap', true);
    const k = fires.size;
    const words = ['火光照亮了江邊的楓樹，這是「江楓」。', '江上一點一點的燈火，這是「漁火」。', '火光照着客船上的詩人，他心裏發愁，睡不着，這是「對愁眠」。'];
    tell(words[k - 1]); render(); save(); progress();
    if (k === FIRES.length) later(() => { if (step === 1) finishLine(); }, reducedMotion ? 400 : 1200); else idle();
  }

  function visit(id, how) {
    if (!live() || step !== 2 || seen.includes(id)) return;
    stopIdle();
    seen.push(id); sound(id === 'temple' ? 'temple' : 'find');
    research.answer(`place.${id}`, how, true);
    tell(id === 'city' ? '客船出了姑蘇城的水門，現在到了城外。' : '到了！城外山上的寺，就是寒山寺。');
    render(); save(); progress();
    if (seen.length === PLACES.length) later(() => { if (step === 2) finishLine(); }, reducedMotion ? 400 : 1200);
    else idle(4000);
  }
  // 客船往前走到 t（只能往前）；走過出城的地方、到了碼頭就算找到。
  function sailTo(t, how) {
    if (!live() || step !== 2) return;
    ship = Math.max(ship, Math.min(1, t)); placeShip();
    if (ship >= PLACES[0].at && !seen.includes('city')) visit('city', how);
    if (ship >= .95 && !seen.includes('temple')) { ship = 1; placeShip(); endDrag(); visit('temple', how); }
  }
  // 點一下客船：自己搖到下一個地方。
  function rowOn() {
    if (!live() || step !== 2 || sailing || seen.includes('temple')) return;
    const goal = seen.includes('city') ? 1 : PLACES[0].at, from = ship, ms = reducedMotion ? 1 : 1500 * (goal - from) / .4 + 300, t0 = Date.now(), token = ++sailing;
    root.classList.add('is-rowing'); stopIdle();
    const tick = () => { if (dead || token !== sailing || step !== 2) return; const f = Math.min(1, (Date.now() - t0) / ms), e = f < .5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
      sailTo(from + (goal - from) * e, 'tap'); if (f < 1) view.requestAnimationFrame(tick); else { sailing = 0; root.classList.remove('is-rowing'); } };
    view.requestAnimationFrame(tick);
  }

  function strike(how) {
    if (!live() || step !== 3 || strikes >= STRIKES || Date.now() < lockUntil) return;
    strikes++; lockUntil = Date.now() + 600; stopIdle(); sound('bell');
    research.action('bell', `strike.${strikes}`);
    const n = strikes;
    root.classList.remove('is-hit'); void root.offsetWidth; root.classList.add('is-hit');
    spawnWave(n);
    tell(STRIKE_TEXT[n - 1]);
    if (n === STRIKES) {                           // 最後一下：完成（只報一次），之後只念最後一句
      done = true; finale = true; render(); save(); progress();
      if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
      later(() => { if (!dead && !solved) { const cap = q('.nb-caption'); cap.textContent = LINES[3]; cap.classList.add('is-on'); void say({text: LINES[3]}, true); } }, reducedMotion ? 300 : 1200);
    } else { render(); save(); progress(); idle(); }
    void how;
  }
  function spawnWave(n) {
    if (reducedMotion) return;
    const box = q('.nb-waves');
    for (let i = 0; i < 3; i++) { const w = doc.createElement('i'); w.style.animationDelay = `${i * .32}s`; box.append(w); later(() => w.remove(), 3400); }
    later(() => { const g = q('.nb-boat-glow'); g.classList.remove('is-on'); void g.offsetWidth; g.classList.add('is-on'); }, 1500);
    void n;
  }

  // 6. 指標：漁火（側欄 → 小船）、燈籠（在畫上走）、撞鐘木頭（往左拉）。
  const over = (el, x, y, pad = 36) => { if (!el || el.hidden) return false; const r = el.getBoundingClientRect(); return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; };
  function endDrag() {
    const d = drag; drag = null; if (!d) return null;
    d.ghost?.remove(); d.el.classList.remove('is-source', 'is-pulling'); d.el.style.removeProperty('--pull');
    all('.is-over').forEach(el => el.classList.remove('is-over'));
    try { d.el.releasePointerCapture(d.id); } catch {}
    if (d.kind === 'ship') root.classList.remove('is-rowing');
    return d;
  }
  function down(e) {
    if (drag || e.button > 0 || e.isPrimary === false || !live()) return;
    const el = e.target.closest?.('[data-nb-item],[data-nb-ship],[data-nb-striker]');
    if (!el || el.disabled || (sailing && el.matches('[data-nb-ship]'))) return;
    const kind = el.matches('[data-nb-item]') ? 'fire' : el.matches('[data-nb-ship]') ? 'ship' : 'striker';
    drag = {id: e.pointerId, el, kind, x: e.clientX, y: e.clientY, moved: false, ghost: null, from: ship, pull: 0};
    stopIdle();
    try { el.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (drag.kind === 'striker') {
      const w = stage.getBoundingClientRect().width, pull = Math.max(0, Math.min(1, (drag.x - e.clientX) / (w * .07)));
      drag.moved = true; drag.pull = pull; drag.el.classList.add('is-pulling'); drag.el.style.setProperty('--pull', pull.toFixed(3)); return;
    }
    if (!drag.moved) {
      drag.moved = true; drag.el.classList.add('is-source');
      if (drag.kind === 'fire') { const g = doc.createElement('div'); g.className = 'nb-ghost'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = `<img src="${art('fire')}" alt="">`; root.append(g); drag.ghost = g; }
    }
    if (drag.kind === 'fire') {
      drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
      all('[data-nb-boat]').forEach(b => b.classList.toggle('is-over', !b.disabled && over(b, e.clientX, e.clientY)));
    } else {
      // 手指要在河道附近；一次最多往前跳一小段，不會一下子飛到碼頭。
      const r = stage.getBoundingClientRect(), near = routeNear((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
      root.classList.add('is-rowing');
      if (near.dist < 12 && near.t > ship && near.t - ship < .22) sailTo(near.t, 'drag');
    }
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    if (e.type !== 'pointerup') { endDrag(); return; }                   // 取消：不算答案，燈籠回原處
    if (!d.moved) { endDrag(); return; }                                  // 沒移動：交給 click
    suppressUntil = Date.now() + 600;
    if (d.kind === 'striker') { endDrag(); if (d.pull > .2) strike('pull'); else { research.action('bell', 'short'); miss('再往左多拉一點，或直接點一下木頭。'); } return; }
    if (d.kind === 'fire') {
      const boat = all('[data-nb-boat]').find(b => !b.disabled && over(b, e.clientX, e.clientY));
      endDrag();
      if (boat) lightFire(boat.dataset.nbBoat, 'drag'); else { research.action('drop', 'miss'); miss('把漁火放到江上的小船上。'); }
      return;
    }
    endDrag();
    if (ship - d.from < .02) { research.action('drop', 'miss'); miss('順着河往右拖客船，跟着發光的河道走。'); }
    else if (!seen.includes('temple')) idle(4000);
  }

  // 7. 圖片：第一張畫和第一步要用的圖到齊才開始；後面的畫一起等。
  async function load(retry = false) {
    const images = all('img'), ok = img => img.complete && img.naturalWidth > 0, box = q('.nb-loading'), token = ++loadGen;
    const show = () => { ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); render(); if (!finished()) present(); };
    if (!retry && images.every(ok)) { show(); return; }
    if (retry) research.retry('assets');
    ready = false; box.hidden = false; box.querySelector('span').textContent = '夜色正在展開…'; q('[data-nb-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => {
      if (dead || token !== loadGen) return;
      research.error('assets');
      box.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-nb-retry]').hidden = false; stage.setAttribute('aria-busy', 'false');
    };
    try {
      if (retry) images.filter(img => !ok(img)).forEach(img => { const u = new URL(img.src); u.searchParams.set('retry', String(token)); img.src = u.href; });
      await loadImages(images, {onTimeout: unavailable});
      if (!dead && token === loadGen) show();
    } catch { unavailable(); }
  }

  // 8. 事件
  root.addEventListener('pointerdown', down, opt);
  root.addEventListener('pointermove', move, {...opt, passive: false});
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up, opt);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.nb-stage,.nb-item') && e.cancelable) e.preventDefault(); }, opt);
  root.addEventListener('pointerdown', () => { if (root.classList.contains('is-demo')) stopIdle(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) endDrag(); }, opt);
  view.addEventListener('blur', () => endDrag(), opt);
  range.addEventListener('input', () => setNight(+range.value, 'slide'), opt);
  range.addEventListener('change', () => { if (live() && step === 0) research.action('night', `to.${Math.round(night / 10) * 10}`); }, opt);
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-nb-retry]')) { void load(true); return; }
    if (t.closest('[data-nb-start]')) { closeHowto(); return; }
    if (t.closest('[data-nb-howto]')) { if (howto) closeHowto(); else openHowto(); return; }
    if (t.closest('[data-nb-listen]')) { if (!speaking || finished()) { research.hint(`line.${Math.min(3, shown())}`, 'audio'); void say({text: LINES[Math.min(3, shown())]}); } return; }
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    if (t.closest('[data-nb-later]')) { setNight(night + 34, 'button'); return; }
    if (t.closest('[data-nb-item]')) { if (live() && step === 1) { selected = selected ? null : 'fire'; research.action('fire', selected ? 'select' : 'deselect', 'option_selected'); render(); tell(selected ? '再點江上的一艘小船。' : ''); } return; }
    const boat = t.closest('[data-nb-boat]'); if (boat) { lightFire(boat.dataset.nbBoat, selected ? 'select' : 'tap'); return; }
    if (t.closest('[data-nb-ship]')) { rowOn(); return; }
    if (t.closest('[data-nb-striker]')) strike('tap');
  }, opt);
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && howto) { e.preventDefault(); closeHowto(); return; }
    if (e.key === 'Escape' && selected && live()) { selected = null; render(); tell(''); }
  }, opt);

  render();
  void load();
  progress();

  return {
    showSolution() {
      if (dead || solved) return;
      endDrag(); stopIdle(); research.hint('game', 'reveal'); solved = true; selected = null; finale = true; howto = false; render(); tell(`看看答案：${KNOWLEDGE}`);
    },
    reset() {
      if (dead || readOnly) return;
      endDrag(); stopIdle(); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear();
      if (raf) view.cancelAnimationFrame(raf); raf = 0;
      step = 0; night = 0; shownNight = 0; strikes = 0; fires.clear(); seen.length = 0; marks = new Set(); nightEnd = 0; wrongs = 0;
      ship = 0; sailing = 0; done = false; reported = false; solved = false; busy = false; finale = false; selected = null; speaking = false; speakGen++;
      howto = true; started = false;
      q('.nb-caption').classList.remove('is-on'); render(); tell(''); onState?.(state()); progress(); void load();
    },
    destroy() {
      if (dead) return;
      endDrag(); dead = true; loadGen++; speakGen++; abort.abort();
      if (raf) view.cancelAnimationFrame(raf); raf = 0;
      timers.forEach(id => view.clearTimeout(id)); timers.clear();
      try { void audioContext?.close().catch(() => {}); } catch {}
      root.remove();
    }
  };
}
