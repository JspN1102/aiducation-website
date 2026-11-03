// poem-games/east-river.mjs：《長歌行》練習小遊戲「百川東到海」。
// 五句詩五張畫，每一步做一句詩的動作：點露珠讓太陽曬乾、把春光往外拖、搖樹讓葉子變黃、
// 點亮三條小河（百川）看它們都向東流進大海，再把河上的葉子往西拖（一放手就流回東邊、流進海裏）、最後替小女孩做一個決定。每做完一步，念這一句詩，換下一張畫。
// 只在一句做完時念整句詩；不念單字，也不跳出字和拼音（做完動作只有小閃光）。一開始先出「怎麼玩」卡。
// 所有疊加物都用 1600×900 畫面的 % 座標；鏡頭推近只用 CSS transform。
import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

const SLUG = 'chang-ge-xing';
const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
const scene = n => file(`${SLUG}/scene-${n}.webp`);
const KNOWLEDGE = '時間像百川東流到海，一去不回頭；少年時要好好努力，不要等老了才白白傷悲。';

export const EAST_RIVER = Object.freeze({
  slug: SLUG,
  art: Object.freeze({
    dewRound: 'chang-ge-xing/game/dew-round.webp',
    dewDrop: 'chang-ge-xing/game/dew-drop.webp',
    dewCluster: 'chang-ge-xing/game/dew-cluster.webp',
    crownGreen: 'chang-ge-xing/game/crown-green.webp',
    crownGold: 'chang-ge-xing/game/crown-gold.webp',
    leafMaple: 'chang-ge-xing/game/leaf-maple.webp',
    leafElm: 'chang-ge-xing/game/leaf-elm.webp',
    leafHeart: 'chang-ge-xing/game/leaf-heart.webp'
  }),
  // text 與 poems-round3.json 的 line.text 逐字相同 → 播教育局真人朗讀。
  lines: Object.freeze([
    Object.freeze({text: '青青園中葵，朝露待日晞', punctuation: '。'}),
    Object.freeze({text: '陽春布德澤，萬物生光輝', punctuation: '。'}),
    Object.freeze({text: '常恐秋節至，焜黃華葉衰', punctuation: '。'}),
    Object.freeze({text: '百川東到海，何時復西歸', punctuation: '。'}),
    Object.freeze({text: '少壯不努力，老大徒傷悲', punctuation: '！'})
  ]),
  knowledge: KNOWLEDGE
});

const ART = EAST_RIVER.art, LINES = EAST_RIVER.lines, TOTAL = 5;
const LIT0 = n => new Set([0, 1, 2].slice(0, n));
const STEPS = [
  {id: 's1', task: '點一點葉子上的露珠', method: '點一下露珠，太陽就把它曬乾。', hint: '點一下發亮的露珠就可以。'},
  {id: 's2', task: '把太陽拖進左下角的發光圓圈', method: '太陽越靠近圓圈，陽光照得越遠。也可以先點太陽，再點圓圈。', hint: '按住太陽，一直拖到左下角的圓圈裏才放手。'},
  {id: 's3', task: '點三下大樹，搖落葉子', method: '點一下大樹，或在樹上左右拖。', hint: '點一下發亮的大樹，點三下就好。'},
  {id: 's4', task: '點三條發亮的小河，看河水流到哪裏', method: '點一下小河的起點，河水就會流起來。', hint: '點一下發亮的小圓點。'},
  {id: 's5', task: '幫小女孩選一個決定', method: '點下面一個決定。', hint: '想一想：少年時應該做甚麼？點發亮的那個。'}
];
// 「怎麼玩」卡：三步，每步一個手勢小圖。
const GUIDE = [
  {icon: 'tap', text: '點一點露珠和大樹'},
  {icon: 'drag', text: '拖動太陽和葉子'},
  {icon: 'hand', text: '不會就看小手示範'}
];
const DROPS = [{img: 'dewRound', x: 46, y: 75, w: 4.4}, {img: 'dewDrop', x: 61.5, y: 69, w: 3.3}, {img: 'dewCluster', x: 77, y: 78, w: 5}];
const DROP_SAY = [
  '露珠掛在葵葉上。葵就是冬葵，一種菜。',
  '「朝露」是早上的露水。',
  '太陽一照，露水就曬乾了。「晞」就是曬乾。'
];
const SUN = {x: 47, y: 60};
const LEVEL_R = [18, 32], FULL_R = 78;
const SUN_GOAL = {x: 13, y: 76};   // 春光要拖到的圓圈：一定要放進圓圈才算，亂點不會過關
const GOAL_R = 8, GOAL_D0 = Math.hypot(SUN.x - SUN_GOAL.x, (SUN.y - SUN_GOAL.y) * .5625);
const nearGoal = (x, y) => Number.isFinite(x) && Math.hypot(x - SUN_GOAL.x, (y - SUN_GOAL.y) * .5625) <= GOAL_R;
const SHINES = [[63.5, 72.5], [45, 77], [45, 92], [63.8, 80], [57.5, 46], [13, 58], [6.9, 65.5], [6.9, 77.8], [13, 87], [83.8, 86], [95.6, 73], [71.5, 6], [78, 11.5]];
const LIGHT_SAY = ['陽光把溫暖散佈到每一處，這就是「布德澤」。', '花草都亮起來了！這就是「萬物生光輝」。'];
const SHAKE_SAY = [
  '起風了，樹葉開始枯黃。',
  '花也謝了。「華」在這裏就是「花」。',
  '葉子和花都衰落了。這就是「焜黃華葉衰」。'
];
const GREEN = [1, .6, .28, 0];
const RIVER = [[55, 62], [63, 63], [71, 64], [79, 63.5], [87, 61], [94, 58]];
// 「百川」：三條小河（1600×900 座標），起點在西邊，都流向東邊的大海。
const STREAMS = [
  {x: 33.5, y: 42.5, d: 'M536 383C700 362 900 352 1050 326S1300 282 1392 256'},
  {x: 40.5, y: 54, d: 'M648 486Q720 438 840 428T1160 434Q1300 392 1398 266'},
  {x: 37, y: 69.5, d: 'M592 625Q800 652 1000 626T1340 566Q1460 540 1570 470'}
];
const STREAM_SAY = ['小河向東流……', '又一條小河也向東流。', '百川都向東流進大海了！河上漂來一片葉子，試試把它往西拖回去。'];
const LEAF_TASK = {task: '把葉子拖到左邊「西」的圓圈', method: '跟着金色箭頭拖；也可以點葉子，再點圓圈。', hint: '點一下發亮的葉子，再點左邊的圓圈也可以。'};
const REST = .55, WEST_OK = .45, WEST_NEAR = 10;   // 葉子到 t≤.45，或手指放在圓圈附近，都算拖到
const TRY_SAY = [
  '一放手，河水又把葉子帶回東邊了。再試一次？',
  '河水只往東流……再拖一次看看。',
  '「何時復西歸」：河水流進大海，再也不會流回西邊。'
];
const CHOICES = [
  {id: 'study', text: '趁着年少，好好學習'},
  {id: 'later', text: '先玩吧，等長大再說'}
];
const SAY_STUDY = '對！少年時身體強壯，正是努力的好時候。';
const SAY_LATER = '一轉眼她就老了，才後悔沒有好好讀書，只能白白傷心。再想一想？';
const SAY_START = '跟着《長歌行》走過四季：每做好一件事，就念一句詩。';
const ear = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const handPath = 'M18 31V9a4 4 0 0 1 8 0v15l11.6 2.1c3.6.7 5.9 3.9 5.3 7.4L41 46.2c-.8 4.2-4.6 6.8-8.9 6.8H24c-3 0-5.7-1.4-7.4-3.9L8.3 37.5a3.7 3.7 0 0 1 5.4-5Z';
const hand = `<svg viewBox="0 0 48 56" aria-hidden="true"><path d="${handPath}"/></svg>`;
const ICONS = {
  tap: `<svg viewBox="0 0 48 56" aria-hidden="true"><circle cx="22" cy="9" r="8" class="er-ic-ring"/><path d="${handPath}"/></svg>`,
  drag: `<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M32 9h26m-7-6 7 6-7 6" class="er-ic-ring"/><path d="${handPath}"/></svg>`,
  hand: `<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M40 4l4 7m8 2-7 3M34 2l1 7" class="er-ic-ring"/><path d="${handPath}"/></svg>`
};

// 折線上的參數 t（0 = 西端，1 = 東端），用寬度單位計長度（高度 × 9/16）。
const segs = (() => { let acc = 0; const out = []; for (let i = 1; i < RIVER.length; i++) { const [ax, ay] = RIVER[i - 1], [bx, by] = RIVER[i], len = Math.hypot(bx - ax, (by - ay) * .5625); out.push({ax, ay, bx, by, from: acc, len}); acc += len; } out.forEach(s => { s.from /= acc; s.len /= acc; }); return out; })();
function riverAt(t) { t = Math.max(0, Math.min(1, t)); const s = segs.find(g => t <= g.from + g.len + 1e-9) || segs[segs.length - 1], k = s.len ? (t - s.from) / s.len : 0; return [s.ax + (s.bx - s.ax) * k, s.ay + (s.by - s.ay) * k]; }
function riverNear(x, y) {
  let best = {d: Infinity, t: 0};
  for (const s of segs) {
    const vx = s.bx - s.ax, vy = (s.by - s.ay) * .5625, wx = x - s.ax, wy = (y - s.ay) * .5625, l2 = vx * vx + vy * vy;
    const k = l2 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / l2)) : 0, d = Math.hypot(wx - vx * k, wy - vy * k);
    if (d < best.d) best = {d, t: s.from + s.len * k};
  }
  return best.t;
}
// 側欄詩句：平常字體，不標紅、不加拼音。
const verseHTML = n => { const [a, b] = LINES[n].text.split('，'); return `<span class="er-clause">${a}，</span><span class="er-clause">${b}${LINES[n].punctuation}</span>`; };

let uid = 0;
/** 《長歌行》：露珠曬乾、春光遍照、秋葉枯黃、河水東流不回、少年要努力。 */
export function mountEastRiver(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView;
  const abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});
  const uidv = `er${++uid}`;

  // 1. 狀態：只信任 version 1 裏能驗證的欄位；gameCompleted / readOnly → 完成畫面。
  const init = initialState && typeof initialState === 'object' ? initialState : {};
  let step = 0, dried = [], level = 0, shakes = 0, tries = 0, flows = 0, lit = new Set(), wrong = false;
  if (init.gameCompleted === true || readOnly) step = TOTAL;
  else if (init.version === 1 && Number.isInteger(init.step)) {
    step = Math.max(0, Math.min(TOTAL - 1, init.step));
    if (step === 0 && Array.isArray(init.dried)) dried = [...new Set(init.dried.filter(i => Number.isInteger(i) && i >= 0 && i < DROPS.length))];
    if (step === 1 && Number.isInteger(init.level)) level = Math.max(0, Math.min(1, init.level));
    if (step === 2 && Number.isInteger(init.shakes)) shakes = Math.max(0, Math.min(2, init.shakes));
    if (step === 3 && Number.isInteger(init.tries)) tries = 0;
    if (step === 3) flows = Number.isInteger(init.flows) ? Math.max(0, Math.min(3, init.flows)) : (init.tries > 0 ? 3 : 0);   // 舊存檔沒有 flows：試過拖葉子就當小河都點過了
    lit = LIT0(flows);
    if (step === 0 && dried.length >= DROPS.length) { step = 1; dried = []; }
  }
  let radius = level ? LEVEL_R[0] + 4 : 0, leafT = REST;
  let reported = step === TOTAL, dead = false, ready = false, solved = false, busy = false, zoom = '', drag = null, suppressUntil = 0, lockUntil = 0;
  let speakGen = 0, flowGen = 0, idleId = 0, audioContext = null, keyboard = false, leafMode = 'rest';
  // 「怎麼玩」卡：全新開始時先出現，按「開始」才可以玩；misses 是這一步做錯的次數（兩次就提示）。
  let guide = !readOnly && step === 0 && !dried.length, presented = -1, misses = 0;
  const research = createProcessResearch(onResearch, {prefix: 'game.eastriver', alive: () => !dead});

  // 2. DOM
  const root = doc.createElement('section');
  root.className = `poem-east-river${reducedMotion ? ' is-reduced' : ''}`;
  root.setAttribute('aria-label', '長歌行：百川東到海');
  const pct = (x, y) => `--x:${x}%;--y:${y}%`;
  root.innerHTML = `<div class="er-layout">
    <div class="er-head"><p class="er-instruction"></p><div class="er-tools"><button type="button" class="er-help" data-er-help aria-haspopup="dialog">怎麼玩？</button><span class="er-progress"></span></div></div>
    <div class="er-stage" aria-busy="true">
      <div class="er-cam">
        ${[1, 2, 3, 4, 5].map(n => `<img class="er-scene" data-er-scene="${n - 1}" src="${scene(n)}" alt="" width="1600" height="900" draggable="false">`).join('')}
        <div class="er-dew" data-er-part="0">
          <i class="er-beam" aria-hidden="true"></i>
          ${DROPS.map((d, i) => `<button type="button" class="er-drop" data-er-drop="${i}" style="${pct(d.x, d.y)};--w:${d.w}%" aria-label="葵葉上的露珠"><img src="${file(ART[d.img])}" alt="" draggable="false"></button>`).join('')}
        </div>
        <div class="er-spring" data-er-part="1">
          <i class="er-goal er-goal-sun" style="${pct(SUN_GOAL.x, SUN_GOAL.y)}" aria-hidden="true"><b>放這裏</b></i>
          <i class="er-light" style="${pct(SUN.x, SUN.y)}" aria-hidden="true"></i>
          ${SHINES.map(([x, y], i) => `<i class="er-shine" data-er-shine="${i}" style="${pct(x, y)};--d:${(i % 5) * .12}s" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M10 0 12 8 20 10 12 12 10 20 8 12 0 10 8 8Z"/></svg></i>`).join('')}
          <button type="button" class="er-sun" data-er-drag="sun" style="${pct(SUN.x, SUN.y)}" aria-label="春天的陽光，可以往外拖，也可以點一下"><span></span></button>
        </div>
        <div class="er-autumn" data-er-part="2">
          <div class="er-crown" aria-hidden="true"><img class="er-crown-gold" src="${file(ART.crownGold)}" alt="" draggable="false"><img class="er-crown-green" src="${file(ART.crownGreen)}" alt="" draggable="false"></div>
          <button type="button" class="er-tree" data-er-drag="tree" aria-label="大樹，左右拖動或點一下就會搖"></button>
        </div>
        <div class="er-river" data-er-part="3">
          <svg class="er-flow" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="${uidv}-tip" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1 8 5 0 9" fill="none" stroke="#fffaf0" stroke-width="2"/></marker></defs>
            <path d="${RIVER.map(([x, y], i) => `${i ? 'L' : 'M'}${x * 16} ${y * 9}`).join('')}" marker-end="url(#${uidv}-tip)"/></svg>
          <span class="er-tag er-tag-west" style="${pct(55, 74.5)}" aria-hidden="true">西</span>
          <span class="er-tag er-tag-east" style="${pct(93, 51)}" aria-hidden="true">東・海</span>
          <svg class="er-streams" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">${STREAMS.map((st, i) => `<path class="er-stream-bed" d="${st.d}"/><path class="er-stream" data-er-stream="${i}" d="${st.d}" pathLength="100"/>`).join('')}</svg>
          ${STREAMS.map((st, i) => `<button type="button" class="er-src" data-er-src="${i}" style="${pct(st.x, st.y)}" aria-label="第 ${i + 1} 條小河的起點"></button>`).join('')}
          <span class="er-chuan" aria-hidden="true">百川<i></i><i></i><i></i></span>
          <svg class="er-pull" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="${uidv}-pull" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10Z" fill="#ffd96a"/></marker></defs>
            <path d="M${71 * 16} ${56 * 9}Q${65 * 16} ${53 * 9} ${60.5 * 16} ${55.5 * 9}" marker-end="url(#${uidv}-pull)"/></svg>
          <i class="er-goal er-goal-west" style="${pct(RIVER[0][0], RIVER[0][1])}" aria-hidden="true"></i>
          <button type="button" class="er-leaf" data-er-drag="leaf" aria-label="河上的葉子，往左拖回西邊，或點一下"><img src="${file(ART.leafElm)}" alt="" draggable="false"></button>
        </div>
        <div class="er-youth" data-er-part="4">
          <i class="er-glow er-glow-book" style="${pct(38, 66)}" aria-hidden="true"></i>
          <i class="er-glow er-glow-old" style="${pct(78, 47)}" aria-hidden="true"></i>
        </div>
        <div class="er-fx" aria-hidden="true"></div>
        <i class="er-hand" aria-hidden="true">${hand}</i>
      </div>
      <div class="er-caption" hidden></div>
      <div class="er-guide" role="dialog" aria-modal="false" aria-labelledby="${uidv}-guide" hidden>
        <div class="er-guide-card">
          <h3 class="er-guide-title" id="${uidv}-guide">怎麼玩</h3>
          <ol class="er-guide-list">${GUIDE.map((g, i) => `<li><span class="er-guide-num">${i + 1}</span><span class="er-guide-ic er-ic-${g.icon}">${ICONS[g.icon]}</span><span class="er-guide-text">${g.text}</span></li>`).join('')}</ol>
          <button type="button" class="er-guide-go" data-er-go>開始</button>
        </div>
      </div>
      <div class="er-loading" role="status"><span>畫卷正在展開…</span><button type="button" data-er-retry hidden>再試一次</button></div>
    </div>
    <div class="er-side">
      <p class="er-verse" aria-live="off"></p>
      <div class="er-choices" role="group" aria-label="小女孩的決定" hidden>${CHOICES.map(c => `<button type="button" data-er-choice="${c.id}">${c.text}</button>`).join('')}</div>
      <div class="er-summary" hidden><b>少壯不努力，老大徒傷悲</b><ol>${LINES.map(l => `<li>${l.text}${l.punctuation}</li>`).join('')}</ol><p>${KNOWLEDGE}</p></div>
      <div class="er-actionline"><span class="er-method"></span><button type="button" class="er-audio" data-er-audio>${ear}<span>聽這句詩</span></button></div>
      <p class="er-feedback" role="status" aria-live="polite"></p>
    </div></div>`;
  holder.append(root);
  const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)], stage = q('.er-stage'), cam = q('.er-cam');
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const tell = t => { if (!dead) q('.er-feedback').textContent = t; };
  const txt = n => (n === 3 && flows >= 3 ? {...STEPS[3], ...LEAF_TASK} : STEPS[n]);
  const shown = () => (solved || readOnly) ? TOTAL : step;
  const live = () => !dead && ready && !busy && !readOnly && !solved && !guide && step < TOTAL;
  const state = () => {
    if (step >= TOTAL) return {version: 1, step: TOTAL, choice: 'study'};
    if (busy) return {version: 1, step: step + 1};
    return {version: 1, step, ...(step === 0 ? {dried: [...dried]} : step === 1 ? {level} : step === 2 ? {shakes} : step === 3 ? {tries, flows} : {})};
  };
  const save = () => { if (!dead && !readOnly && !solved) onState?.(state()); };
  const progress = () => onProgress?.({completed: Math.min(TOTAL, shown() + (busy ? 1 : 0)), total: TOTAL});

  // 3. render：所有可見、可按都由狀態推出。
  function render() {
    const n = shown(), on = live(), fin = n === TOTAL, part = fin ? 4 : n;
    root.dataset.step = String(n);
    root.dataset.zoom = zoom;
    root.classList.toggle('is-done', fin);
    root.classList.toggle('is-readonly', readOnly);
    root.classList.toggle('is-busy', busy);
    const card = guide && ready && !fin;
    root.classList.toggle('is-guide', card);
    root.classList.toggle('is-hint', on && misses >= 2);
    q('.er-guide').hidden = !card;
    q('[data-er-help]').hidden = fin || readOnly;
    q('[data-er-help]').setAttribute('aria-expanded', String(card));
    q('.er-instruction').textContent = fin ? '走過四季，明白了時間不會回頭。' : busy ? '聽一聽這句詩。' : txt(n).task;
    q('.er-progress').textContent = `${Math.min(TOTAL, n + (busy ? 1 : 0))} / ${TOTAL}`;
    q('.er-progress').setAttribute('aria-label', `完成 ${Math.min(TOTAL, n + (busy ? 1 : 0))} 句，共 ${TOTAL} 句`);
    qa('[data-er-scene]').forEach(el => el.classList.toggle('is-on', Number(el.dataset.erScene) === part));
    qa('[data-er-part]').forEach(el => el.classList.toggle('is-on', Number(el.dataset.erPart) === part));
    // 第 1 步：露珠
    qa('[data-er-drop]').forEach((el, i) => { const dry = fin || n > 0 || dried.includes(i); el.classList.toggle('is-dry', dry); el.disabled = !on || n !== 0 || dry; });
    // 第 2 步：陽光
    const r = fin || n > 1 || (busy && n === 1) ? FULL_R : radius;
    q('.er-light').style.setProperty('--r', `${r}%`);
    q('.er-spring').classList.toggle('is-full', r >= FULL_R);
    qa('[data-er-shine]').forEach((el, i) => { const [x, y] = SHINES[i]; el.classList.toggle('is-lit', Math.hypot(x - SUN.x, (y - SUN.y) * .5625) <= r); });
    const sun = q('.er-sun'); sun.disabled = !on || n !== 1; sun.hidden = n !== 1 || busy;
    // 第 3 步：大樹
    const s = fin || n > 2 || (busy && n === 2) ? 3 : shakes;
    q('.er-crown-green').style.opacity = String(GREEN[s]);
    const tree = q('.er-tree'); tree.disabled = !on || n !== 2; tree.hidden = n !== 2 || busy;
    // 第 4 步：河上的葉子
    const leaf = q('.er-leaf'), at = riverAt(leafT);
    leaf.style.setProperty('--x', `${at[0]}%`); leaf.style.setProperty('--y', `${at[1]}%`);
    const streaming = !fin && n === 3 && flows < 3;
    root.classList.toggle('is-streams', streaming);
    qa('[data-er-stream]').forEach((el, i) => el.classList.toggle('is-on', fin || n > 3 || lit.has(i)));
    qa('[data-er-src]').forEach((el, i) => { const done = lit.has(i); el.classList.toggle('is-done', done); el.hidden = !streaming || done; el.disabled = !on || !streaming || done; });
    qa('.er-chuan i').forEach((el, i) => el.classList.toggle('is-on', i < (fin || n > 3 ? 3 : flows)));
    leaf.disabled = !on || n !== 3 || streaming || leafMode !== 'rest'; leaf.hidden = n !== 3 || streaming || leafMode === 'gone';
    // 第 5 步：決定
    q('.er-choices').hidden = n !== 4 || busy;
    qa('[data-er-choice]').forEach(el => { el.disabled = !on || n !== 4; });
    q('.er-glow-book').classList.toggle('is-on', fin);
    q('.er-summary').hidden = !fin;
    // 側欄詩句：只顯示整句，不標重點字。
    const v = q('.er-verse'), vn = fin ? 4 : n;
    if (v.dataset.n !== String(vn)) { v.dataset.n = String(vn); v.innerHTML = verseHTML(vn); }
    v.hidden = fin;
    q('.er-method').textContent = fin ? '再聽一次最後一句。' : busy ? '' : txt(n).method;
    const audio = q('[data-er-audio]');
    audio.disabled = dead;
    stage.setAttribute('aria-label', ['清晨的菜園，葵葉上掛着露珠。', '春天的菜園，女孩張開雙手迎接陽光。', '秋天的院子，一棵大樹，女孩拿着一片黃葉。', '一條條河流向東流進大海，女孩站在岸邊。', '女孩在桌前讀書，一位老人在旁邊看着她。'][part]);
    if (keyboard) { const a = doc.activeElement; if (!root.contains(a) || a.disabled || a.closest('[hidden]')) qa('[data-er-go],[data-er-drop],[data-er-drag],[data-er-choice],[data-er-audio]').find(el => !el.disabled && !el.closest('[hidden]'))?.focus({preventScroll: true}); }
  }

  // 4. 聲音：true 播完、false 播不了（才提示）、null 被打斷（安靜）。
  async function speak(target, auto) {
    if (dead || !playAudio) return null;
    const token = ++speakGen; let timer = 0, ok;
    try { ok = await Promise.race([Promise.resolve().then(() => playAudio(target)), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
    view.clearTimeout(timer); timers.delete(timer);
    if (dead) return null;
    if (ok === false) { research.error('audio', 'audio_unavailable'); if (!auto && token === speakGen) tell('朗讀暫時未能播放，可以先看詩句，稍後再試。'); }
    return token === speakGen ? ok : null;
  }
  function tone(kind) {
    if (dead) return;
    try {
      audioContext ??= new (view.AudioContext || view.webkitAudioContext)();
      if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});
      const c = audioContext, now = c.currentTime;
      const notes = {ok: [[523, 0], [784, .1]], drip: [[1046, 0], [1568, .06]], rustle: [[180, 0], [150, .07], [130, .14]], soft: [[262, 0]], flow: [[330, 0], [294, .12], [262, .24]]}[kind] || [[392, 0]];
      for (const [f, t] of notes) {
        const o = c.createOscillator(), g = c.createGain();
        o.type = kind === 'rustle' ? 'triangle' : 'sine'; o.frequency.setValueAtTime(f, now + t);
        g.gain.setValueAtTime(.0001, now + t); g.gain.exponentialRampToValueAtTime(kind === 'soft' || kind === 'rustle' ? .06 : .11, now + t + .012); g.gain.exponentialRampToValueAtTime(.0001, now + t + .3);
        o.connect(g); g.connect(c.destination); o.start(now + t); o.stop(now + t + .34);
      }
    } catch {}
  }

  // 小特效（只在畫面上，不存狀態）
  function spawn(cls, style, html = '', ms = 1800) {
    if (reducedMotion) return;
    const el = doc.createElement('span'); el.className = cls; el.setAttribute('style', style); el.innerHTML = html;
    q('.er-fx').append(el); later(() => el.remove(), ms);
  }
  // 做完一個動作：只閃一下小星光，不跳字、不出拼音。
  const sparkle = (x, y) => spawn('er-spark', pct(x, y), '<svg viewBox="0 0 20 20"><path d="M10 0 12 8 20 10 12 12 10 20 8 12 0 10 8 8Z"/></svg>', 1200);

  // 閒置示範：幾秒沒動作就出現手勢
  function stopIdle() { if (idleId) { view.clearTimeout(idleId); timers.delete(idleId); idleId = 0; } q('.er-hand').className = 'er-hand'; }
  // 每一步開始時示範一次，之後約 5 秒沒動作再示範；起點、終點用和物件相同的 % 座標。
  function waitIdle(ms = 5000) {
    stopIdle(); if (!live() || step >= 4) return;
    idleId = later(() => {
      idleId = 0; if (!live()) return;
      const h = q('.er-hand');
      if (step === 0) { const i = DROPS.findIndex((_, k) => !dried.includes(k)); if (i < 0) return; h.setAttribute('style', `${pct(DROPS[i].x, DROPS[i].y)};--x2:${DROPS[i].x}%;--y2:${DROPS[i].y}%`); h.className = 'er-hand is-tap'; }
      else if (step === 1) { h.setAttribute('style', `${pct(SUN.x, SUN.y)};--x2:${SUN_GOAL.x}%;--y2:${SUN_GOAL.y}%`); h.className = 'er-hand is-move'; }
      else if (step === 2) { h.setAttribute('style', `${pct(43, 26)};--x2:55%;--y2:26%`); h.className = 'er-hand is-swing'; }
      else if (step === 3 && flows < 3) { const st = STREAMS[[0, 1, 2].find(k => !lit.has(k)) ?? 0]; h.setAttribute('style', `${pct(st.x, st.y)};--x2:${st.x}%;--y2:${st.y}%`); h.className = 'er-hand is-tap'; }
      else if (step === 3) { const [x, y] = riverAt(leafT); h.setAttribute('style', `${pct(x, y)};--x2:${RIVER[0][0]}%;--y2:${RIVER[0][1]}%`); h.className = 'er-hand is-move'; }
      research.hint(STEPS[step].id, 'demo');
      idleId = later(() => { idleId = 0; if (live()) waitIdle(5000); }, 4200);
    }, ms);
  }

  function present() {
    if (!ready || !live()) return;
    if (presented !== step) { presented = step; research.present(STEPS[step].id, {position: step, total: TOTAL, ...(step === 4 ? {optionOrder: CHOICES.map(c => c.id)} : {})}); }
    waitIdle(reducedMotion ? 200 : 500);
  }
  // 開始這一步：第 1 步先把鏡頭推近露珠，再示範。
  function begin() {
    if (!ready || !live()) return;
    if (step === 0 && zoom !== 'dew') { zoom = 'dew'; lockUntil = Date.now() + (reducedMotion ? 100 : 1400); render(); later(present, reducedMotion ? 100 : 1400); }
    else present();
  }
  function openGuide() {
    if (dead || readOnly || solved || shown() === TOTAL) return;
    endDrag(); stopIdle(); guide = true; render();
    q('[data-er-go]').focus({preventScroll: true});
  }
  function closeGuide() {
    if (!guide) return;
    guide = false; render();
    if (keyboard || root.contains(doc.activeElement)) qa('[data-er-drop],[data-er-drag],[data-er-choice],[data-er-help]').find(el => !el.disabled && !el.closest('[hidden]'))?.focus({preventScroll: true});
    begin();
  }
  // 做錯（點空、拖不夠遠、選錯）兩次：物件和目標發亮，再給一句準確提示。
  function miss() {
    misses++;
    if (misses >= 2 && live()) { render(); tell(txt(step).hint); return true; }
    return false;
  }
  function showCaption(n) {
    const cap = q('.er-caption'), text = LINES[n].text + LINES[n].punctuation;
    cap.innerHTML = text.split('，').map((t, i, a) => `<span>${t}${i < a.length - 1 ? '，' : ''}</span>`).join('');
    cap.hidden = false;
  }
  // 一句完成：念這句詩（真人朗讀，整句）→ 換下一張畫。重點字只顯示，不念。
  function finishStep(message) {
    const n = step, gen = ++flowGen, t0 = Date.now();
    busy = true; drag = null; stopIdle(); showCaption(n); render(); save(); progress(); tell(message); tone('ok');
    research.action(STEPS[n].id, 'line', 'game_action');
    void (async () => {
      await speak({text: LINES[n].text}, true);
      if (dead || gen !== flowGen) return;
      later(() => { if (gen === flowGen) advance(); }, Math.max(reducedMotion ? 300 : 900, (reducedMotion ? 1200 : 2400) - (Date.now() - t0)));
    })();
  }
  function advance() {
    busy = false; zoom = ''; step++; root.classList.remove('is-picked', 'is-sunpick', 'is-near'); dried = []; level = 0; radius = 0; shakes = 0; tries = 0; flows = 0; lit = new Set(); leafT = REST; leafMode = 'rest'; wrong = false; misses = 0;
    q('.er-caption').hidden = true;
    lockUntil = Date.now() + (reducedMotion ? 200 : 1000);
    render(); save(); progress();
    tell(['', '春天來了，陽光暖暖的。', '日子一天天過去……', '秋天過了，河水不停地流。', '河水不會回頭，時間也一樣。'][step] || '');
    later(present, reducedMotion ? 200 : 1000);
  }

  // 5. 玩法
  function dry(i) {
    if (!live() || step !== 0 || dried.includes(i) || Date.now() < lockUntil) return;
    stopIdle(); dried.push(i); lockUntil = Date.now() + 450;
    const d = DROPS[i];
    research.action('s1', `drop.${i}`);
    spawn('er-ray', pct(d.x, d.y), '', 1600);
    for (let k = 0; k < 3; k++) spawn('er-mist', `${pct(d.x + (k - 1) * 1.2, d.y - 2)};--d:${.25 + k * .15}s`, '', 2200);
    sparkle(d.x, d.y - 6); tone('drip');
    if (dried.length < DROPS.length) { render(); save(); tell(DROP_SAY[dried.length - 1]); waitIdle(); return; }
    finishStep(DROP_SAY[2]);
  }
  // 太陽拖着走：越靠近圓圈，陽光照得越遠（只是預覽，放手不在圓圈裏就回到原位）。
  function sunPreview(x, y) {
    const k = Number.isFinite(x) ? Math.max(0, Math.min(1, 1 - Math.hypot(x - SUN_GOAL.x, (y - SUN_GOAL.y) * .5625) / GOAL_D0)) : 0;
    radius = k * LEVEL_R[1]; root.classList.toggle('is-near', nearGoal(x, y)); render();
  }
  function landSun(how) {
    if (!live() || step !== 1) return;
    stopIdle(); root.classList.remove('is-sunpick', 'is-near'); level = 1;
    research.action('s2', `light.goal.${how}`, 'game_action');
    sparkle(SUN_GOAL.x, SUN_GOAL.y - 10); tone('ok');
    radius = FULL_R; finishStep(`${LIGHT_SAY[0]}${LIGHT_SAY[1]}`);
  }
  // 點太陽：太陽被選中，再點圓圈才算；再點太陽一次就放下。
  function tapSun() {
    if (!live() || step !== 1 || Date.now() < lockUntil) return;
    stopIdle(); lockUntil = Date.now() + 300;
    if (root.classList.toggle('is-sunpick')) tell('好，現在點左下角發光的圓圈。'); else tell(STEPS[1].task + '。');
    waitIdle();
  }
  function shake(dir = 1) {
    if (!live() || step !== 2 || Date.now() < lockUntil) return;
    stopIdle(); shakes++; lockUntil = Date.now() + 700;
    research.action('s3', `shake.${shakes}`);
    const crown = q('.er-crown'); crown.classList.remove('is-shake', 'is-shake-r'); void crown.offsetWidth; crown.classList.add(dir < 0 ? 'is-shake-r' : 'is-shake');
    const imgs = [ART.leafMaple, ART.leafElm, ART.leafHeart];
    for (let k = 0; k < 5; k++) {
      const x = 38 + ((k * 37 + shakes * 11) % 22), y = 12 + ((k * 23 + shakes * 7) % 24);
      spawn('er-fall', `${pct(x, y)};--fx:${(k % 2 ? 1 : -1) * (3 + k)}vw;--fy:${88 - y - (k % 3) * 3}%;--fr:${(k % 2 ? 1 : -1) * (200 + k * 60)}deg;--d:${k * .12}s`, `<img src="${file(imgs[k % 3])}" alt="">`, 3200);
    }
    tone('rustle');
    if (shakes < 3) { render(); save(); tell(SHAKE_SAY[shakes - 1]); waitIdle(); return; }
    finishStep(SHAKE_SAY[2]);
  }
  // 第 4 步：每試一次（拖回西邊或點一下），一放手葉子就順着河水流回東邊。
  function flowBack(how) {
    if (dead || step !== 3) return;
    tries++; leafMode = 'flow'; tone('flow');
    research.action('s4', `try.${tries}.${how}`);
    const leaf = q('.er-leaf'); leaf.classList.remove('is-held'); leaf.classList.add('is-flowing');
    if (tries < 1) {
      leafT = REST; render(); save(); tell(TRY_SAY[tries - 1]);
      later(() => { if (step !== 3) return; leaf.classList.remove('is-flowing'); leafMode = 'rest'; render(); waitIdle(); }, reducedMotion ? 200 : 1500);
      return;
    }
    leafT = 1; render(); tell(TRY_SAY[2]);
    later(() => {
      if (step !== 3) return;
      leafMode = 'gone'; zoom = 'sea'; leaf.classList.remove('is-flowing');
      finishStep(TRY_SAY[2]);
    }, reducedMotion ? 200 : 1300);
  }
  // 百川：點一條小河的起點，河水沿着河道流向東邊的大海。
  function flowStream(i) {
    if (!live() || step !== 3 || flows >= 3 || lit.has(i) || Date.now() < lockUntil) return;
    stopIdle(); lockUntil = Date.now() + 400; lit.add(i); flows = lit.size; tone('flow');
    research.action('s4', `stream.${i}`, 'game_action');
    const end = STREAMS[i].d.trim().split(/[\sA-Z]+/).filter(Boolean).slice(-2).map(Number);
    later(() => sparkle(end[0] / 16, end[1] / 9 - 4), reducedMotion ? 0 : 1100);
    render(); save(); tell(STREAM_SAY[flows - 1]); waitIdle(flows < 3 ? 5000 : 3000);
  }
  // 點葉子：葉子被選中（發亮），再點左邊圓圈（或再點葉子）就送去西邊。
  function pickLeaf() {
    if (!live() || step !== 3 || leafMode !== 'rest' || Date.now() < lockUntil) return;
    if (root.classList.contains('is-picked')) { tapLeaf(); return; }
    stopIdle(); root.classList.add('is-picked'); tell('好，現在點左邊「西」的圓圈。'); waitIdle();
  }
  function tapLeaf() {
    if (!live() || step !== 3 || leafMode !== 'rest' || Date.now() < lockUntil) return;
    stopIdle(); leafMode = 'pull'; root.classList.remove('is-picked');
    const leaf = q('.er-leaf'); leaf.classList.add('is-pulled');
    leafT = .04; render(); tell('葉子往西邊去了……');
    later(() => { if (step !== 3) return; leaf.classList.remove('is-pulled'); flowBack('tap'); }, reducedMotion ? 150 : 900);
  }
  function choose(id) {
    if (!live() || step !== 4 || Date.now() < lockUntil) return;
    const ok = id === 'study';
    research.answer('s5', id, ok);
    if (!ok) {
      lockUntil = Date.now() + 600; wrong = true; tone('soft');
      const g = q('.er-glow-old'); g.classList.remove('is-on'); void g.offsetWidth; g.classList.add('is-on');
      later(() => g.classList.remove('is-on'), 2600);
      render(); if (!miss()) tell(SAY_LATER);
      return;
    }
    step = TOTAL; stopIdle(); showCaption(4); sparkle(38, 50);
    render(); save(); progress(); tell(SAY_STUDY); tone('ok');
    if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
    const gen = ++flowGen;
    void (async () => { await speak({text: LINES[4].text}, true); if (!dead && gen === flowGen) tell('時間不會等人，好好努力喔。'); })();
  }

  // 6. 指標拖動：陽光往外拖、大樹左右拖、葉子往西拖；移動 8px 以內當作點擊。
  const nearWest = (x, y) => Number.isFinite(x) && Math.hypot(x - RIVER[0][0], (y - RIVER[0][1]) * .5625) <= WEST_NEAR;
  const scenePoint = e => { const r = cam.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
  function endDrag(cancel = true) {
    const d = drag; drag = null; if (!d) return null;
    d.el.classList.remove('is-held');
    try { d.el.releasePointerCapture(d.id); } catch {}
    if (cancel && !dead && d.kind === 'sun') { q('.er-sun').style.removeProperty('--x'); q('.er-sun').style.removeProperty('--y'); q('.er-sun').classList.remove('is-held'); }
    if (cancel && !dead && d.kind === 'leaf' && step === 3 && leafMode === 'held') { leafMode = 'rest'; leafT = REST; render(); }
    return d;
  }
  function down(e) {
    keyboard = false;
    if (e.target.closest?.('.er-stage')) stopIdle();
    const el = e.target.closest?.('[data-er-drag]');
    if (!el || drag || el.disabled || e.button > 0 || e.isPrimary === false || !live() || Date.now() < lockUntil) return;
    drag = {id: e.pointerId, el, kind: el.dataset.erDrag, x: e.clientX, y: e.clientY, moved: false, lastX: e.clientX, dir: 0, turnX: e.clientX, t0: leafT};
    try { el.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (!live()) return;
    const d = drag;
    if (!d.moved) { d.moved = true; d.el.classList.add('is-held'); root.classList.remove('is-picked'); if (d.kind === 'leaf') leafMode = 'held'; }
    if (d.kind === 'sun') {
      const [x, y] = scenePoint(e), cx = Math.max(2, Math.min(98, x)), cy = Math.max(4, Math.min(96, y));
      d.el.style.setProperty('--x', `${cx}%`); d.el.style.setProperty('--y', `${cy}%`);
      d.px = cx; d.py = cy; sunPreview(cx, cy);
    } else if (d.kind === 'tree') {
      const dx = e.clientX - d.lastX; d.lastX = e.clientX;
      const dir = dx > 0 ? 1 : dx < 0 ? -1 : d.dir;
      if (dir !== d.dir) { if (d.dir && Math.abs(e.clientX - d.turnX) > 18) shake(d.dir); d.dir = dir; d.turnX = e.clientX; }
      else if (Math.abs(e.clientX - d.turnX) > 40 && !d.swung) { d.swung = true; shake(dir); }
    } else if (d.kind === 'leaf') {
      const [x, y] = scenePoint(e), t = riverNear(x, y);
      d.px = x; d.py = y;
      leafT = Math.max(.02, Math.min(REST + .2, d.t0 + (t - d.t0) * .9));   // 水流有一點阻力：葉子跟上手指的九成
      const at = riverAt(leafT); d.el.style.setProperty('--x', `${at[0]}%`); d.el.style.setProperty('--y', `${at[1]}%`);
    }
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; d.el.classList.remove('is-held');
    try { d.el.releasePointerCapture(d.id); } catch {}
    if (!d.moved) return;
    suppressUntil = Date.now() + 600;
    const cancel = e.type !== 'pointerup';
    if (d.kind === 'sun') {
      d.el.style.removeProperty('--x'); d.el.style.removeProperty('--y');
      if (!cancel && step === 1 && live() && nearGoal(d.px, d.py)) { landSun('drag'); return; }
      sunPreview(NaN, NaN);
      if (!cancel && step === 1 && live()) { research.action('s2', 'short'); if (!miss()) tell('太陽要放進左下角發光的圓圈裏才算喔。'); waitIdle(); }
    } else if (d.kind === 'tree') {
      if (!cancel && step === 2 && live() && !d.swung && d.dir === 0 && !miss()) tell('在樹上左右拖一拖，或點一下大樹。');
      if (live()) waitIdle();
    } else if (d.kind === 'leaf' && step === 3) {
      if (cancel || !live()) { leafMode = 'rest'; leafT = REST; render(); return; }
      if (leafT <= WEST_OK || nearWest(d.px, d.py)) flowBack('drag');
      else { research.action('s4', 'short'); leafMode = 'rest'; leafT = REST; d.el.classList.add('is-flowing'); render(); later(() => d.el.classList.remove('is-flowing'), 1200); if (!miss()) tell('跟着金色箭頭，把葉子拖到左邊「西」的圓圈喔。'); waitIdle(); }
    }
  }

  // 7. 圖片：等全部圖到齊才可以玩；12 秒未到顯示「再試一次」。
  let loadGen = 0;
  async function load() {
    if (loadGen) research.retry('assets');
    const token = ++loadGen, box = q('.er-loading');
    ready = false; box.hidden = false; box.querySelector('span').textContent = '畫卷正在展開…'; q('[data-er-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => { if (dead || token !== loadGen) return; research.error('assets'); box.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-er-retry]').hidden = false; stage.setAttribute('aria-busy', 'false'); };
    try {
      if (token > 1) for (const img of root.querySelectorAll('img')) if (!(img.complete && img.naturalWidth > 0)) { const u = new URL(img.src); u.searchParams.set('retry', String(token)); img.src = u.href; }
      await loadImages(root.querySelectorAll('.er-cam img'), {onTimeout: unavailable});
      if (dead || token !== loadGen) return;
      ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); render(); progress();
      if (guide) { if (keyboard) q('[data-er-go]').focus({preventScroll: true}); }
      else if (step === 0 && live()) later(begin, reducedMotion ? 0 : 700);
      else begin();
    } catch { unavailable(); }
  }

  // 8. 事件
  root.addEventListener('pointerdown', down, opt);
  root.addEventListener('pointermove', move, {...opt, passive: false});
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up, opt);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.er-stage') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) endDrag(); }, opt);
  view.addEventListener('blur', () => endDrag(), opt);
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-er-retry]')) { void load(); return; }
    if (t.closest('[data-er-go]')) { closeGuide(); return; }
    if (t.closest('[data-er-help]')) { if (guide) closeGuide(); else openGuide(); return; }
    if (guide && t.closest('.er-guide')) return;
    if (t.closest('[data-er-audio]')) { const n = shown() === TOTAL ? 4 : shown(); research.hint(shown() === TOTAL ? 'game' : STEPS[n].id, 'audio'); void speak({text: LINES[n].text}, false); return; }
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    const drop = t.closest('[data-er-drop]'); if (drop) { dry(Number(drop.dataset.erDrop)); return; }
    const dr = t.closest('[data-er-drag]');
    const src = t.closest('[data-er-src]'); if (src) { flowStream(Number(src.dataset.erSrc)); return; }
    if (dr) { const k = dr.dataset.erDrag; if (k === 'sun') tapSun(); else if (k === 'tree') shake(1); else if (k === 'leaf') pickLeaf(); return; }
    const c = t.closest('[data-er-choice]'); if (c) { choose(c.dataset.erChoice); return; }
    if (live() && step === 1 && t.closest('.er-stage')) {
      const [x, y] = scenePoint(e);
      if (nearGoal(x, y)) { if (root.classList.contains('is-sunpick')) landSun('tap'); else { research.action('s2', 'goal_first'); if (!miss()) tell('先點太陽（或按住太陽拖過來），再放進圓圈。'); waitIdle(3000); } return; }
    }
    if (live() && step === 3 && root.classList.contains('is-picked') && t.closest('.er-stage')) { const [x, y] = scenePoint(e); if (nearWest(x, y)) { tapLeaf(); return; } }
    if (live() && t.closest('.er-stage')) { research.action(STEPS[step].id, 'miss'); if (!miss()) tell(txt(step).method); waitIdle(3000); }
  }, opt);
  root.addEventListener('keydown', e => { keyboard = true; if (e.key === 'Escape') { endDrag(); if (guide && ready) { e.preventDefault(); closeGuide(); } } }, opt);

  render();
  tell(shown() === TOTAL ? '這首詩已經學完了，可以再聽最後一句。' : step ? '接着走下去。' : SAY_START);
  void load();

  // 9. 返回
  return {
    showSolution() { if (dead || solved) return; endDrag(); stopIdle(); flowGen++; research.hint('game', 'reveal'); solved = true; busy = false; guide = false; zoom = ''; q('.er-caption').hidden = true; render(); tell('看看答案：少年時要好好努力。'); },
    reset() {
      if (dead || readOnly) return;
      endDrag(); stopIdle(); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear(); idleId = 0; flowGen++; speakGen++;
      q('.er-fx').replaceChildren(); q('.er-caption').hidden = true;
      step = 0; dried = []; level = 0; radius = 0; shakes = 0; tries = 0; flows = 0; lit = new Set(); leafT = REST; leafMode = 'rest'; wrong = false; busy = false; solved = false; reported = false; zoom = ''; lockUntil = 0;
      guide = true; presented = -1; misses = 0; root.classList.remove('is-picked', 'is-sunpick', 'is-near');
      render(); tell(SAY_START); onState?.(state()); progress(); void load();
    },
    destroy() {
      if (dead) return;
      endDrag(false); dead = true; loadGen++; speakGen++; flowGen++; abort.abort();
      timers.forEach(id => view.clearTimeout(id)); timers.clear();
      try { void audioContext?.close().catch(() => {}); } catch {}
      root.remove();
    }
  };
}
