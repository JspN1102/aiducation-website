// 遊子吟「穿針縫衣」（二年級）：一步一句詩的動作。
// ① 慈母手中線：把線頭穿過針眼 ② 遊子身上衣：把衣服拖到遊子身上，他就換上新衣（貼着他的身形畫上去）
// ③ 臨行密密縫：媽媽在他身上那件新衣的衣襟上一針一針縫，中途決定怎樣縫 ④ 意恐遲遲歸：天亮了，把衣服放進包袱
// ⑤ 誰言寸草心，報得三春暉：把小草往上拉，長高了也夠不着太陽；太陽還是把整片山坡慢慢照暖，小草挺直了。
// 全部疊加物都用 16:9 畫面的 % 座標，放在會推近的鏡頭層裏。
import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
const KNOWLEDGE = '小草報答不了春天的陽光，就像我們報答不完媽媽的愛。媽媽把線縫得密密的，是怕孩子很久才回家。';
// 與 poems-round3.json 的 line.text 逐字相同（句末「。」另外顯示），playAudio 才會用真人錄音。
const LINES = ['慈母手中線，遊子身上衣', '臨行密密縫，意恐遲遲歸', '誰言寸草心，報得三春暉'];
const WORDS = {ci: {char: '慈', pinyin: 'cí'}, xian: {char: '線', pinyin: 'xiàn'}, you: {char: '遊', pinyin: 'yóu'},
  feng: {char: '縫', pinyin: 'féng'}, kong: {char: '恐', pinyin: 'kǒng'}, chi: {char: '遲', pinyin: 'chí'}, hui: {char: '暉', pinyin: 'huī'}};
const SAY = {
  ask: '孩子明天要出遠門，媽媽會怎樣縫？',
  loose: '媽媽搖搖頭，又多縫了幾針：路那麼遠，衣服要縫得結實才行喔。',
  dense: '對了！媽媽一針挨着一針，縫得密密的。你也來縫！'
};
export const NEEDLE_THREAD = Object.freeze({
  slug: 'you-zi-yin',
  art: Object.freeze({
    scenes: Object.freeze(['you-zi-yin/scene-1.webp', 'you-zi-yin/scene-2.webp', 'you-zi-yin/scene-3.webp']),
    needle: 'you-zi-yin/game/needle.webp', ball: 'you-zi-yin/game/thread-ball.webp', robe: 'you-zi-yin/game/robe.webp',
    cloth: 'you-zi-yin/game/cloth-open.webp', bundle: 'you-zi-yin/game/bundle.webp',
    grassSmall: 'you-zi-yin/game/grass-small.webp', grassTall: 'you-zi-yin/game/grass-tall.webp'
  }),
  lines: Object.freeze(LINES),
  words: Object.freeze(Object.values(WORDS).map(w => Object.freeze({...w}))),
  say: Object.freeze({...SAY}),
  knowledge: KNOWLEDGE
});
const ART = NEEDLE_THREAD.art;

const STEPS = ['thread', 'robe', 'sew', 'pack', 'grass'], TOTAL = STEPS.length;
const LINE_OF = [0, 0, 1, 1, 2], SCENE_OF = [1, 1, 1, 2, 3];
const KEY_CHARS = [[[0, 'ci'], [4, 'xian'], [6, 'you']], [[4, 'feng'], [7, 'kong'], [8, 'chi']], [[10, 'hui']]];
// 每步頂上的一句：先說動作，再說畫面上的東西（16 字以內）。
const TASKS = ['把線頭拖到針眼裏', '把衣服拖給遊子穿上', '點發亮的圓點，縫一針', '把衣服拖到包袱布上', '按住箭頭，把小草往上拉'];
const TASK_CHOOSE = '點一個答案：媽媽怎樣縫？', TASK_DENSE = '點發亮的圓點，密密縫';
const TIPS = ['也可以先點線頭，再點針眼。', '也可以先點衣服，再點遊子。', '也可以沿着虛線拖過去。', '也可以先點衣服，再點包袱布。', '也可以一下一下點箭頭。'];
// 同一步錯兩次：把要拿的東西和要放的地方亮起來，再說清楚一點。
const HINTS = {thread: '把亮亮的線頭，拖進上面的針眼圓圈。', robe: '把衣服拖到右邊遊子的身上，給他穿。', sew: '點一下發亮的黃圓點，就縫好了。',
  choose: '點「縫得密密的」。', pack: '把衣服拖到右邊的包袱布上。'};
// 「怎麼玩」卡：三步，圖示是手勢（拖、點、按住往上）。
const ICON = {
  drag: '<circle cx="6" cy="12" r="3.2" fill="currentColor"/><path d="M11 12h9m-3.5-3.5L20 12l-3.5 3.5"/>',
  tap: '<circle cx="12" cy="12" r="3.2" fill="currentColor"/><circle cx="12" cy="12" r="7.5" stroke-dasharray="2.5 2.5"/>',
  up: '<circle cx="12" cy="18.5" r="3.2" fill="currentColor"/><path d="M12 13.5V3.5M8.5 7 12 3.5 15.5 7"/>'
};
const HOWTO = [['drag', '拖線頭穿針，拖衣服給他穿'], ['tap', '點發亮的圓點縫衣服'], ['up', '按住箭頭，拉高小草']];
// 畫面座標（% of 16:9）。
const BALL = {x: 19, y: 84}, TIP0 = {x: 27, y: 75}, EYE = {x: 27, y: 44}, NEEDLE = {x: 27, y: 42.6, h: 22, r: -28};
const ROBE0 = {x: 30, y: 75, w: 14}, SON = {x: 65, y: 47, w: 16, h: 74}, CHEST = {x: 64.5, y: 48};
// 第一幕遊子的身形（頭、頸、臉不算；左下角被媽媽的布擋住的地方也不算），新衣只畫在這個形狀裏。
const SON_SHAPE = [[58.3, 29], [59.8, 27.4], [61.1, 31.5], [62.3, 25], [62.7, 21.5], [63.8, 21.8], [65.5, 24.6], [69.25, 28.9], [71.6, 31.2], [72.9, 35.5],
  [73.9, 40.5], [74.6, 46.5], [74.95, 53], [75, 59.4], [74.7, 65], [74.1, 68.3], [73.1, 70.5], [72.1, 72.8], [72.2, 81.7], [72.5, 100], [62, 100], [61.8, 88.3],
  [60.9, 85], [58.4, 82], [56.3, 80.2], [56.4, 74.3], [56.8, 66.9], [57, 61.5], [56.3, 58.5], [55.6, 55], [55.1, 50], [55, 44.6], [54.9, 37.2], [55.2, 31.8], [56.6, 29.9]];
// 衣服圖身上一塊沒有領子的素布（原圖 460–590 × 450–740 px）放大 2.46 倍，剛好蓋住整個身形。
const WORN = {x: -15.7, y: -102, w: 138.4};
// 他身上新衣的衣襟（從右肩頸邊斜下到腰帶），媽媽沿着它縫。
const COLLAR = [[63.9, 23], [62.8, 27], [61.8, 31], [61, 35], [60.4, 39], [59.7, 43], [59.1, 47], [58.7, 51], [58.5, 54]];
const SEW = {x: 55.5, y: 19, w: 11.5, h: 38}; // 縫的時候可以拖針的範圍
const SPARSE = [.12, .25, .38], DENSE = [.47, .57, .66, .74, .81, .87, .92];
const FOLD0 = {x: 68, y: 84, w: 13}, CLOTH = {x: 82, y: 70, w: 15}, BUNDLE = {x: 82, y: 65, w: 10};
const GRASS = {x: 38, y: 97, w: 8}, GRASS_H = GRASS.w * (240 / 224) * (16 / 9), GROW = 2.3, SUN = {x: 92, y: 20};

function along(t) { // 衣襟折線上按長度取點（畫面比例換成 16:9 再量長度）
  const seg = [];
  let total = 0;
  for (let i = 1; i < COLLAR.length; i++) { const [a, b] = [COLLAR[i - 1], COLLAR[i]], d = Math.hypot((b[0] - a[0]) * 16, (b[1] - a[1]) * 9); seg.push(d); total += d; }
  let goal = t * total;
  for (let i = 0; i < seg.length; i++) {
    if (goal <= seg[i] || i === seg.length - 1) { const k = Math.min(1, goal / seg[i]), a = COLLAR[i], b = COLLAR[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
    goal -= seg[i];
  }
  return COLLAR[COLLAR.length - 1];
}
const START = along(0), POINTS = [...SPARSE, ...DENSE].map(along), NS = SPARSE.length, NP = POINTS.length;
const DENSE_STOPS = [NS + 3, NS + 5, NP]; // 密密縫：每點一下縫兩三針，三下縫完
let howtoSeq = 0;
const r2 = n => Math.round(n * 100) / 100;

export function mountNeedleThread(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView;
  const abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});

  // 1. 狀態
  const init = initialState && typeof initialState === 'object' ? initialState : {};
  let step = 0, stitches = 0, choice = '', grow = 0;
  if (readOnly || init.gameCompleted === true) { step = TOTAL; stitches = NP; choice = 'dense'; grow = 1; }
  else if (init.version === 1 && Number.isInteger(init.step) && init.step >= 0 && init.step <= TOTAL) {
    step = init.step;
    if (step === 2) {
      choice = init.choice === 'dense' ? 'dense' : '';
      stitches = Number.isInteger(init.stitches) ? Math.max(0, Math.min(choice ? NP : NS, init.stitches)) : 0;
    } else if (step > 2) { stitches = NP; choice = 'dense'; }
    if (step === TOTAL) grow = 1;
  }
  let done = step === TOTAL, reported = done, dead = false, ready = false, solved = false, busy = false, moving = false;
  let selected = null, drag = null, suppressUntil = 0, loadGen = 0, speaking = false, speakGen = 0, audioContext = null;
  let bagged = false, dressing = false, idleTimer = 0, shownScene = 0, misses = 0, saidLoose = false, handTimers = [];
  let helpOpen = !done && step === 0; // 一開始（甚麼都還沒做）先出「怎麼玩」卡
  const lit = new Set();
  const research = createProcessResearch(onResearch, {prefix: 'game.needle', alive: () => !dead});

  // 2. DOM
  const root = doc.createElement('section');
  root.className = 'poem-needle-thread';
  root.setAttribute('aria-label', '遊子吟：穿針縫衣');
  const pos = (p, extra = '') => `style="--x:${p.x}%;--y:${p.y}%;${p.w ? `--w:${p.w}%;` : ''}${extra}"`;
  const dots = POINTS.map((p, i) => `<path class="nt-dot${i >= NS ? ' is-dense' : ''}" data-nt-dot="${i}" d="M${r2(p[0])} ${r2(p[1])}h.001"/>`).join('');
  const seam = `M${COLLAR.map(p => `${r2(p[0])} ${r2(p[1])}`).join('L')}`;
  const shape = `polygon(${SON_SHAPE.map(([x, y]) => `${x}% ${y}%`).join(',')})`;
  root.innerHTML = `<div class="nt-layout">
   <header class="nt-head"><p class="nt-instruction"></p><div class="nt-head-tools"><button type="button" class="nt-help" data-nt-help aria-haspopup="dialog">怎麼玩？</button><span class="nt-progress"></span></div></header>
   <div class="nt-stage" aria-busy="true">
    <div class="nt-cam">
     ${ART.scenes.map((s, i) => `<img class="nt-scene" data-nt-scene="${i + 1}" src="${file(s)}" width="1600" height="900" alt="${['燈下，媽媽拿着針線，遊子站在旁邊。', '天快亮了，媽媽還在縫衣服，遊子在門口收拾行李。', '媽媽在門口送遊子出遠門，路邊有小草和春天的陽光。'][i]}" draggable="false">`).join('')}
     <div class="nt-sunglow" data-nt-s="3"></div>
     <div class="nt-warmth" data-nt-s="3" aria-hidden="true"></div>
     <div class="nt-worn" data-nt-s="1" aria-hidden="true" style="clip-path:${shape}"><img src="${file(ART.robe)}" width="900" height="782" alt="" draggable="false" style="left:${WORN.x}%;top:${WORN.y}%;width:${WORN.w}%"></div>
     <div class="nt-shine" data-nt-s="1" aria-hidden="true" style="clip-path:${shape}"></div>
     <img class="nt-ball" data-nt-s="1" data-nt-need="1" src="${file(ART.ball)}" width="220" height="224" alt="" draggable="false" ${pos({...BALL, w: 6})}>
     <img class="nt-needle-big" data-nt-s="1" data-nt-need="1" src="${file(ART.needle)}" width="76" height="720" alt="一根針" draggable="false" style="--x:${NEEDLE.x}%;--y:${NEEDLE.y}%;--h:${NEEDLE.h}%;--r:${NEEDLE.r}deg">
     <svg class="nt-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path class="nt-thread" d=""/><path class="nt-thread-tail" d=""/>
      <g class="nt-sewing"><path class="nt-seam" d="${seam}"/>${dots}<g class="nt-stitches"></g><g class="nt-loose"></g></g>
     </svg>
     <div class="nt-sew-layer" data-nt-sew style="--x:${SEW.x}%;--y:${SEW.y}%;--w:${SEW.w}%;--h:${SEW.h}%"></div>
     <img class="nt-needle-small" src="${file(ART.needle)}" width="76" height="720" alt="" draggable="false">
     <button type="button" class="nt-eye" data-nt-target="eye" data-mg-target ${pos({...EYE, w: 6})} aria-label="針眼"></button>
     <button type="button" class="nt-tip" data-nt-drag="tip" aria-label="線頭" aria-pressed="false"><span></span></button>
     <button type="button" class="nt-son" data-nt-target="son" ${pos(SON, `--h:${SON.h}%`)} aria-label="遊子"></button>
     <button type="button" class="nt-piece nt-robe-piece" data-nt-drag="robe" ${pos(ROBE0)} aria-label="衣服" aria-pressed="false"><img src="${file(ART.robe)}" width="900" height="782" alt="" draggable="false"></button>
     <button type="button" class="nt-stitch" data-nt-stitch aria-label="縫一針"><span></span></button>
     <button type="button" class="nt-cloth" data-nt-target="cloth" ${pos(CLOTH)} aria-label="包袱布"><img src="${file(ART.cloth)}" width="640" height="434" alt="" draggable="false"></button>
     <button type="button" class="nt-piece nt-fold" data-nt-drag="fold" ${pos(FOLD0)} aria-label="縫好的衣服" aria-pressed="false"><img src="${file(ART.robe)}" width="900" height="782" alt="" draggable="false"></button>
     <img class="nt-bundle" data-nt-s="2" data-nt-need="2" src="${file(ART.bundle)}" width="360" height="381" alt="包好的包袱" draggable="false" ${pos(BUNDLE)}>
     <div class="nt-grass" data-nt-s="3" style="--x:${GRASS.x}%;--y:${GRASS.y}%;--w:${GRASS.w}%">
      <img class="nt-grass-small" data-nt-need="3" src="${file(ART.grassSmall)}" width="224" height="240" alt="一棵小草" draggable="false">
      <img class="nt-grass-tall" data-nt-need="3" src="${file(ART.grassTall)}" width="319" height="440" alt="" draggable="false">
     </div>
     <button type="button" class="nt-pull" data-nt-drag="grass" aria-label="把小草往上拉"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button>
     <div class="nt-burst" aria-hidden="true"></div>
     <div class="nt-hand" aria-hidden="true"><svg viewBox="0 0 40 48"><path d="M14 22V7a3 3 0 0 1 6 0v12l1-1a3 3 0 0 1 5 2v1a3 3 0 0 1 5 1v2a3 3 0 0 1 5 2v8c0 7-5 12-12 12h-2c-5 0-8-3-11-7l-6-8a3 3 0 0 1 5-4Z"/></svg></div>
    </div>
    <div class="nt-howto" role="dialog" aria-labelledby="nt-howto-${++howtoSeq}" hidden><div class="nt-howto-card">
     <div class="nt-howto-text"><h3 id="nt-howto-${howtoSeq}">怎麼玩</h3><ol>${HOWTO.map(([icon, text], i) => `<li><b>${i + 1}</b><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg><span>${text}</span></li>`).join('')}</ol></div>
     <button type="button" class="nt-start" data-nt-start>開始</button></div></div>
    <div class="nt-loading" role="status"><span>畫面正在展開…</span><button type="button" data-nt-retry hidden>再試一次</button></div>
   </div>
   <div class="nt-side">
    <div class="nt-verse" aria-label="這一句詩"></div>
    <div class="nt-choice" hidden><p class="nt-ask">${SAY.ask}</p>
     <div class="nt-options"><button type="button" data-nt-choice="dense">縫得密密的</button><button type="button" data-nt-choice="loose">隨便縫兩針</button></div></div>
    <div class="nt-summary" hidden><b>完成啦</b><p>${KNOWLEDGE}</p></div>
    <div class="nt-tools"><button type="button" class="nt-listen" data-nt-listen><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg><span>聽這句詩</span></button></div>
    <p class="nt-feedback" role="status" aria-live="polite"></p>
   </div></div>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
  const stage = q('.nt-stage'), cam = q('.nt-cam'), tip = q('.nt-tip'), eye = q('.nt-eye'), son = q('.nt-son');
  const robePiece = q('.nt-robe-piece'), fold = q('.nt-fold'), cloth = q('.nt-cloth'), stitchBtn = q('.nt-stitch'), pull = q('.nt-pull');
  const needleSmall = q('.nt-needle-small'), sewLayer = q('[data-nt-sew]'), hand = q('.nt-hand'), burst = q('.nt-burst');
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const tell = text => { if (!dead) q('.nt-feedback').textContent = text; };
  const state = () => ({version: 1, step: done ? TOTAL : step, stitches, choice});
  const save = () => { if (!readOnly && !solved && !dead) onState?.(state()); };
  const finished = () => done || solved || readOnly;
  const live = () => !dead && ready && !busy && !moving && !helpOpen && !finished();
  const progress = () => onProgress?.({completed: finished() ? TOTAL : step, total: TOTAL});
  const sceneNo = () => finished() ? 3 : SCENE_OF[step];
  const lineNo = () => finished() ? 2 : LINE_OF[step];
  const setPos = (el, p) => { el.style.setProperty('--x', `${r2(p.x)}%`); el.style.setProperty('--y', `${r2(p.y)}%`); };
  let tipAt = {...TIP0}, robeAt = {...ROBE0}, foldAt = {...FOLD0}, needleAt = {x: START[0], y: START[1]};
  if (reducedMotion) root.classList.add('is-reduced');
  if (step >= 1) lightLine(0);
  if (step >= 3) lightLine(1);
  if (step === 2 && stitches > 0) lit.add('1.feng');
  if (step >= TOTAL) lightLine(2);
  function lightLine(n) { KEY_CHARS[n].forEach(([, key]) => lit.add(`${n}.${key}`)); }

  // 3. render
  function verse() {
    const n = lineNo(), box = q('.nt-verse');
    if (box.dataset.line === String(n) && box.dataset.lit === [...lit].join()) return;
    box.dataset.line = String(n); box.dataset.lit = [...lit].join();
    const keys = new Map(KEY_CHARS[n]), text = LINES[n];
    const halves = text.split('，');
    let index = 0;
    box.innerHTML = halves.map((half, h) => `<span class="nt-half">${[...(h ? half : `${half}，`)].map(ch => {
      const i = index++, key = keys.get(i);
      if (h === 0 && ch === '，') return `<span class="nt-punct">${ch}</span>`;
      if (!key) return `<span class="nt-c">${ch}</span>`;
      const on = lit.has(`${n}.${key}`);
      return `<button type="button" class="nt-key${on ? ' is-lit' : ''}" data-nt-word="${key}" aria-label="聽「${ch}」的讀音"><ruby>${ch}<rt>${on ? WORDS[key].pinyin : ''}</rt></ruby></button>`;
    }).join('')}${h ? '<span class="nt-punct">。</span>' : ''}</span>`).join('');
  }
  function render() {
    const had = root.contains(doc.activeElement) ? doc.activeElement : null, fin = finished(), sc = sceneNo();
    const name = fin ? 'done' : STEPS[step], canAct = live();
    root.dataset.step = name;
    root.classList.toggle('is-done', fin);
    root.classList.toggle('is-choosing', !fin && step === 2 && stitches >= NS && !choice);
    all('[data-nt-scene]').forEach(img => img.classList.toggle('is-on', Number(img.dataset.ntScene) === sc));
    all('[data-nt-s]').forEach(el => { el.hidden = Number(el.dataset.ntS) !== (shownScene || sc); });
    const choosing = !fin && step === 2 && stitches >= NS && !choice;
    q('.nt-instruction').textContent = fin ? '完成啦！小草長高了，陽光照暖了大地。' : dressing ? '穿上試試，剛剛好！' : choosing ? TASK_CHOOSE : step === 2 && choice ? TASK_DENSE : TASKS[step];
    const glow = misses >= 2 && canAct;
    const chip = q('.nt-progress'), n = fin ? TOTAL : step;
    chip.textContent = `${n} / ${TOTAL}`;
    chip.setAttribute('aria-label', `完成 ${n} 步，共 ${TOTAL} 步`);
    // 第一步：穿針
    const s0 = !fin && step === 0;
    tip.hidden = !s0; eye.hidden = !s0;
    tip.disabled = !canAct || !s0; eye.disabled = !canAct || !s0;
    setPos(tip, tipAt);
    tip.setAttribute('aria-pressed', String(selected === 'tip'));
    eye.classList.toggle('is-cue', s0 && canAct && selected === 'tip');
    tip.classList.toggle('nt-glow', glow && s0); eye.classList.toggle('nt-glow', glow && s0);
    // 線只在穿針這一步畫；針和線團收起來以後（第一幕還會用到縫衣服）線也一起收起來
    const threaded = s0 && busy && tipAt.x === EYE.x && tipAt.y === EYE.y;
    q('.nt-thread').setAttribute('d', !s0 || sc !== 1 ? '' : threaded
      ? `M${BALL.x} ${BALL.y}Q${BALL.x + 10} ${BALL.y - 2} ${EYE.x} ${EYE.y}` : `M${BALL.x} ${BALL.y}Q${(BALL.x + tipAt.x) / 2 + 3} ${Math.max(BALL.y, tipAt.y) + 3} ${r2(tipAt.x)} ${r2(tipAt.y)}`);
    q('.nt-thread-tail').setAttribute('d', threaded ? `M${EYE.x} ${EYE.y}Q${EYE.x + 3} ${EYE.y + 3} ${EYE.x + 4} ${EYE.y + 9}` : '');
    q('.nt-needle-big').classList.toggle('is-away', step >= 1 || fin);
    q('.nt-ball').classList.toggle('is-away', step >= 1 || fin);
    // 第二步：比一比
    const s1 = !fin && step === 1;
    robePiece.hidden = !s1; son.hidden = !s1;
    robePiece.disabled = !canAct || !s1; son.disabled = !canAct || !s1;
    setPos(robePiece, robeAt);
    robePiece.setAttribute('aria-pressed', String(selected === 'robe'));
    son.classList.toggle('is-cue', s1 && canAct && (selected === 'robe' || drag?.kind === 'robe'));
    robePiece.classList.toggle('nt-glow', glow && s1); son.classList.toggle('nt-glow', glow && s1);
    q('.nt-worn').classList.toggle('is-on', !fin && (dressing || step >= 2)); // 穿上以後一直穿着（第一幕裏）
    // 第三步：縫
    const s2 = !fin && step === 2;
    q('.nt-sewing').style.display = s2 ? '' : 'none';
    sewLayer.hidden = !s2;
    sewLayer.classList.toggle('is-live', s2 && canAct && !choosing);
    all('[data-nt-dot]').forEach(dot => { const i = Number(dot.dataset.ntDot); dot.classList.toggle('is-show', i >= stitches && (i < NS || choice === 'dense')); dot.classList.toggle('is-next', i === stitches); });
    drawStitches();
    const canSew = s2 && !choosing && stitches < NP && (stitches < NS || choice === 'dense');
    stitchBtn.hidden = !canSew; stitchBtn.disabled = !canAct || !canSew;
    if (canSew) { setPos(stitchBtn, {x: POINTS[stitches][0], y: POINTS[stitches][1]}); stitchBtn.setAttribute('aria-label', `縫第 ${stitches + 1} 針`); }
    needleSmall.hidden = !s2 || stitches >= NP;
    if (!drag || drag.kind !== 'sew') { const p = stitches ? POINTS[stitches - 1] : START; needleAt = {x: p[0], y: p[1]}; }
    setPos(needleSmall, needleAt);
    q('.nt-choice').hidden = !choosing;
    all('[data-nt-choice]').forEach(b => { b.disabled = !canAct || !choosing; b.classList.toggle('nt-glow', glow && choosing && b.dataset.ntChoice === 'dense'); });
    stitchBtn.classList.toggle('nt-glow', glow && canSew);
    // 第四步：包袱
    const s3 = !fin && step === 3, packed = fin || step > 3 || bagged;
    fold.hidden = !s3; cloth.hidden = !s3;
    fold.disabled = !canAct || !s3; cloth.disabled = !canAct || !s3;
    setPos(fold, foldAt);
    fold.setAttribute('aria-pressed', String(selected === 'fold'));
    cloth.classList.toggle('is-cue', s3 && canAct && (selected === 'fold' || drag?.kind === 'fold'));
    fold.classList.toggle('nt-glow', glow && s3); cloth.classList.toggle('nt-glow', glow && s3);
    q('.nt-bundle').classList.toggle('is-on', packed);
    // 第五步：小草
    const s4 = !fin && step === 4, g = fin ? 1 : grow;
    const grass = q('.nt-grass');
    grass.style.setProperty('--g', String(1 + (GROW - 1) * g));
    grass.style.setProperty('--t', String(Math.max(0, Math.min(1, (g - .25) / .5))));
    pull.hidden = !s4; pull.disabled = !canAct || !s4;
    setPos(pull, {x: GRASS.x + 1, y: GRASS.y - GRASS_H * (1 + (GROW - 1) * g) - 3});
    root.classList.toggle('is-sunlit', fin);
    q('.nt-howto').hidden = !helpOpen || fin;
    q('[data-nt-help]').hidden = fin;
    if (helpOpen || (shownScene !== 0 && shownScene !== sc)) { // 「怎麼玩」卡打開時、換畫還沒完成時：道具先收起來
      [tip, eye, robePiece, son, stitchBtn, needleSmall, fold, cloth, pull, sewLayer].forEach(el => { el.hidden = true; });
      q('.nt-sewing').style.display = 'none';
    }
    // 側欄
    verse();
    all('[data-nt-word]').forEach(b => { b.disabled = !b.classList.contains('is-lit'); });
    q('.nt-summary').hidden = !fin;
    const listen = q('[data-nt-listen]');
    listen.setAttribute('aria-disabled', String(speaking));
    listen.querySelector('span').textContent = speaking ? '仔細聽…' : '聽這句詩';
    if (had && (had.disabled || had.hidden || had.closest('[hidden]') || !root.contains(had))) all('button').find(el => !el.disabled && !el.hidden && !el.closest('[hidden]'))?.focus({preventScroll: true});
    if (!live()) stopHand(); else if (!handTimers.length) idle(); // 正在示範就讓它做完；有動作時 down/click 會叫 idle()
  }
  function drawStitches() {
    const g = q('.nt-stitches'), n = stitches;
    if (g.childElementCount === n) return;
    let out = '';
    for (let i = 0; i < n; i++) {
      const a = i ? POINTS[i - 1] : START, b = POINTS[i], dx = b[0] - a[0], dy = b[1] - a[1];
      out += `<path class="nt-st" d="M${r2(a[0] + dx * .18)} ${r2(a[1] + dy * .18)}L${r2(a[0] + dx * .82)} ${r2(a[1] + dy * .82)}"/>`;
    }
    g.innerHTML = out;
  }

  // 4. 聲音
  async function speak(audio, auto = false) {
    if (dead) return null;
    const token = ++speakGen;
    speaking = true; render();
    let ok = false, timer;
    try { ok = await Promise.race([Promise.resolve(playAudio?.(audio)), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
    view.clearTimeout(timer); timers.delete(timer);
    if (dead || token !== speakGen) return null;
    speaking = false;
    if (ok === false) { research.error('audio', 'audio_unavailable'); if (!auto) tell('朗讀暫時未能播放，可以先看詩句，稍後再試。'); }
    render();
    return ok;
  }
  async function sequence(list) { // 依次念，被打斷或已銷毀就停
    for (const item of list) {
      if (dead) return false;
      if (item.lit) { lit.add(item.lit); render(); }
      if (item.audio) { await speak(item.audio, true); if (dead) return false; }
      if (item.wait) await new Promise(resolve => later(resolve, item.wait));
    }
    return !dead;
  }
  function tone(freq, delay = 0, dur = .3, vol = .1) {
    try {
      audioContext ??= new (view.AudioContext || view.webkitAudioContext)();
      if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});
      const c = audioContext, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
      o.type = 'triangle'; o.frequency.value = freq;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  }
  function pop(p, kind = '') {
    burst.className = 'nt-burst'; void burst.offsetWidth;
    setPos(burst, p); burst.className = `nt-burst is-on ${kind}`;
  }

  // 5. 玩法
  function present() {
    if (finished() || dead) return;
    research.present(`step.${STEPS[step]}`, {position: step + 1, total: TOTAL});
    demo();
  }
  function miss(text) { // 同一步錯第二次起，亮出要拿的和要放的，並換成更清楚的一句
    misses += 1; render();
    const key = step === 2 && stitches >= NS && !choice ? 'choose' : STEPS[step];
    tell(misses >= 2 && HINTS[key] ? HINTS[key] : text);
  }
  function openHelp() {
    if (dead || finished()) return;
    endDrag(); selected = null; helpOpen = true; render();
    q('[data-nt-start]').focus({preventScroll: true});
  }
  function closeHelp() {
    if (!helpOpen) return;
    helpOpen = false; render();
    q('[data-nt-help]').focus({preventScroll: true});
    demo();
  }
  function advance(next, delay = 600) {
    later(() => {
      step = next; selected = null; busy = false; misses = 0;
      const changeScene = sceneNo() !== shownScene;
      moving = true; render(); save(); progress(); tell(TIPS[next] || '');
      if (changeScene) void ensureScene(); else later(() => { moving = false; render(); present(); }, reducedMotion ? 0 : 1300);
    }, delay);
  }
  async function threadIt() {
    if (!live() || step !== 0) return;
    busy = true; selected = null; tipAt = {...EYE};
    research.answer('step.thread', 'eye', true);
    tone(660); tone(990, .1);
    pop(EYE); render(); tell('穿過去了！媽媽手中有了線。');
    if (await sequence([{lit: '0.ci', wait: 350}, {lit: '0.xian', wait: 500}])) advance(1, 300);
  }
  async function dress() { // 衣服飛到他身上收起來，同時新衣從領口往下「穿」到他身上，再閃一下光
    if (!live() || step !== 1) return;
    busy = true; selected = null; robeAt = {...CHEST}; dressing = true;
    research.answer('step.robe', 'son', true);
    robePiece.classList.add('is-worn'); root.classList.add('is-dressing'); tone(587); tone(880, .1);
    later(() => { pop(CHEST, 'is-soft'); tone(1175, 0, .25, .06); }, reducedMotion ? 0 : 1100);
    render(); tell('這是媽媽一針一線為遊子做的新衣。');
    if (await sequence([{wait: reducedMotion ? 300 : 1300}, {lit: '0.you', wait: 400}, {audio: {text: LINES[0]}}])) {
      robePiece.classList.remove('is-worn'); root.classList.remove('is-dressing'); dressing = false; advance(2, 400);
    }
  }
  function stitch(how) {
    if (!live() || step !== 2 || stitches >= NP || (stitches >= NS && choice !== 'dense')) return;
    const to = stitches < NS ? stitches + 1 : DENSE_STOPS.find(n => n > stitches), p = POINTS[to - 1];
    stitches = to; misses = 0;
    research.action('step.sew', `stitch.${stitches}`, how === 'trace' ? 'stroke_finished' : 'game_action');
    tone(stitches > NS ? 880 : 740, 0, .18, .08);
    lit.add('1.feng');
    if (stitches === NS && !choice) {
      endDrag(); busy = true; render(); save(); tell('縫好三針了。');
      later(() => { busy = false; render(); research.present('step.choice', {position: 3, total: TOTAL}); void speak({text: SAY.ask}, true); }, 700);
      return;
    }
    if (stitches === NP) {
      endDrag(); busy = true; pop({x: p[0], y: p[1]}); render(); save(); tell('縫好了！針腳密密的，新衣很結實。');
      research.answer('step.sew', 'dense', true);
      advance(3, 1400);
      return;
    }
    render(); save();
    if (stitches > NS) tell(`密密縫！再點 ${DENSE_STOPS.filter(n => n > stitches).length} 下。`);
  }
  function choose(id) {
    if (!live() || step !== 2 || stitches < NS || choice) return;
    research.answer('step.choice', id, id === 'dense', {position: 3, total: TOTAL});
    if (id === 'loose') {
      busy = true;
      const a = POINTS[NS - 1], b = along(.62), c = along(.92);
      q('.nt-loose').innerHTML = `<path class="nt-lst" d="M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}"/><path class="nt-lst" d="M${r2(b[0] + .4)} ${r2(b[1] + 1)}L${r2(c[0])} ${r2(c[1])}"/>`;
      root.classList.add('is-loose'); tone(330, 0, .4); misses += 1;
      render(); tell(SAY.loose);
      if (!saidLoose) { saidLoose = true; void speak({text: SAY.loose}, true); }
      later(() => { root.classList.remove('is-loose'); q('.nt-loose').innerHTML = ''; busy = false; render(); tell(misses >= 2 ? HINTS.choose : '再想一想：孩子要走很遠的路喔。'); }, 2600);
      return;
    }
    choice = 'dense'; busy = true; misses = 0; tone(784); tone(1047, .1);
    render(); save(); tell(SAY.dense);
    void speak({text: SAY.dense}, true);
    later(() => { busy = false; render(); demo(); }, 900);
  }
  async function pack() {
    if (!live() || step !== 3) return;
    busy = true; selected = null; foldAt = {...CLOTH};
    research.answer('step.pack', 'cloth', true);
    fold.classList.add('is-in'); tone(523); tone(784, .12);
    later(() => { bagged = true; render(); pop(BUNDLE); }, 450);
    render(); tell('包好了！媽媽心想：怕你很久很久才回來。');
    if (await sequence([{lit: '1.kong', wait: 350}, {lit: '1.chi', wait: 400}, {audio: {text: LINES[1]}}])) { fold.classList.remove('is-in'); advance(4, 400); }
  }
  function growBy(dv, how) {
    if (!live() || step !== 4) return;
    const before = grow;
    grow = Math.max(0, Math.min(1, grow + dv));
    [1 / 3, 2 / 3].forEach(k => { if (before < k && grow >= k) tone(523 + 200 * k, 0, .2, .08); });
    if (how === 'tap') research.action('step.grass', 'pull', 'game_action');
    if (grow >= 1) { reach(); return; }
    render();
    if (how === 'tap') tell(grow < .5 ? '長高一點了！再往上拉。' : '再高一點！');
  }
  function reach() {
    endDrag(); busy = true; render();
    research.answer('step.grass', 'sun', true);
    tell('小草長得高高的，還是夠不着太陽……');
    root.classList.add('is-reaching');
    later(() => {
      root.classList.remove('is-reaching');
      lit.add('2.hui'); done = true; busy = false; render(); save(); progress();
      tone(659); tone(880, .15); tone(1175, .3);
      tell('太陽不要小草報答，還是把整片山坡慢慢照暖了。');
      if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
      void sequence([{audio: {text: LINES[2]}}]);
    }, reducedMotion ? 300 : 1500);
  }
  function pickPiece(kind) {
    if (!live()) return;
    selected = selected === kind ? null : kind;
    research.action(`step.${STEPS[step]}`, selected ? 'select' : 'deselect', 'option_selected');
    render();
    tell(selected ? {tip: '再點針眼，把線穿過去。', robe: '再點遊子，給他穿上。', fold: '再點包袱布，放進去。'}[kind] : '');
  }
  function hitTarget(kind) {
    if (!live()) return;
    const need = {eye: 'tip', son: 'robe', cloth: 'fold'}[kind];
    if (selected === need) { ({eye: threadIt, son: dress, cloth: pack})[kind](); return; }
    research.hint(`step.${STEPS[step]}`, 'explanation');
    miss({eye: '先點線頭，再點這裏。', son: '先點衣服，再點遊子。', cloth: '先點衣服，再點包袱布。'}[kind]);
  }

  // 示範手指：每步開始時示範一次，之後 5 秒沒動再示範。從真正要拿的東西出發，停在真正要放的地方（同一套 % 座標）。
  function demoPath() {
    if (step === 0) return [tipAt, EYE];
    if (step === 1) return [robeAt, CHEST];
    if (step === 2 && stitches < NP && (stitches < NS || choice)) { const b = POINTS[stitches]; return [{x: b[0] + 3, y: b[1] + 7}, {x: b[0], y: b[1]}]; }
    if (step === 3) return [foldAt, CLOTH];
    if (step === 4) { const y = GRASS.y - GRASS_H * (1 + (GROW - 1) * grow) - 3; return [{x: GRASS.x + 1, y}, {x: GRASS.x + 1, y: Math.max(8, y - 22)}]; }
    return null;
  }
  function stopHand() {
    view.clearTimeout(idleTimer); timers.delete(idleTimer);
    handTimers.forEach(id => { view.clearTimeout(id); timers.delete(id); }); handTimers = [];
    hand.classList.remove('is-on', 'is-still');
  }
  function demo() {
    stopHand();
    if (!live() || drag) return;
    const path = demoPath();
    if (!path) { idle(); return; }
    const [from, to] = path, set = (a, b) => { hand.style.setProperty('--fx', `${r2(a.x)}%`); hand.style.setProperty('--fy', `${r2(a.y)}%`); hand.style.setProperty('--tx', `${r2(b.x)}%`); hand.style.setProperty('--ty', `${r2(b.y)}%`); };
    set(from, to);
    void hand.offsetWidth;
    const still = reducedMotion || view.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    hand.classList.add(still ? 'is-still' : 'is-on');
    if (still) handTimers.push(later(() => set(to, to), 1200));
    handTimers.push(later(() => { hand.classList.remove('is-on', 'is-still'); idle(); }, 2600));
  }
  function idle() {
    stopHand();
    if (!live() || drag) return;
    idleTimer = later(demo, 5000);
  }

  // 6. 指標
  const camPoint = (x, y) => { const r = cam.getBoundingClientRect(); return {x: (x - r.left) / r.width * 100, y: (y - r.top) / r.height * 100}; };
  const screenPoint = p => { const r = cam.getBoundingClientRect(); return {x: r.left + p[0] / 100 * r.width, y: r.top + p[1] / 100 * r.height}; };
  const over = (el, x, y, pad = 16) => { const r = el.getBoundingClientRect(); return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; };
  function endDrag() {
    const d = drag; drag = null; if (!d) return null;
    d.el.classList.remove('is-dragging');
    root.classList.remove('is-tracing');
    try { d.el.releasePointerCapture(d.id); } catch {}
    if (d.moved && !dead) {
      if (d.kind === 'tip' && step === 0) tipAt = {...TIP0};
      if (d.kind === 'robe' && step === 1) robeAt = {...ROBE0};
      if (d.kind === 'fold' && step === 3) foldAt = {...FOLD0};
    }
    if (!dead) render();
    return d;
  }
  function down(e) {
    if (drag || e.button > 0 || e.isPrimary === false || !live()) return;
    const el = e.target.closest?.('[data-nt-drag],[data-nt-sew],[data-nt-stitch]');
    if (!el || el.disabled || el.hidden) return;
    const kind = el.dataset.ntDrag || 'sew';
    if (kind === 'sew' && (step !== 2 || stitchBtn.hidden)) return;
    drag = {id: e.pointerId, el, kind, x: e.clientX, y: e.clientY, moved: false, g0: grow};
    try { el.setPointerCapture(e.pointerId); } catch {}
    idle();
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (!live()) return;
    if (!drag.moved) { drag.moved = true; drag.el.classList.add('is-dragging'); selected = null; if (drag.kind === 'sew') root.classList.add('is-tracing'); }
    const p = camPoint(e.clientX, e.clientY);
    if (drag.kind === 'tip') {
      tipAt = p; render();
      const c = eye.getBoundingClientRect();
      if (Math.hypot(e.clientX - (c.left + c.width / 2), e.clientY - (c.top + c.height / 2)) < Math.max(40, c.width * .8)) { const d = drag; drag = null; d.el.classList.remove('is-dragging'); try { d.el.releasePointerCapture(d.id); } catch {} suppressUntil = Date.now() + 600; void threadIt(); }
    } else if (drag.kind === 'robe') { robeAt = p; render(); }
    else if (drag.kind === 'fold') { foldAt = p; render(); }
    else if (drag.kind === 'sew') {
      needleAt = p; setPos(needleSmall, p);
      const next = POINTS[stitches], s = screenPoint(next), tol = Math.max(36, stage.getBoundingClientRect().width * .07);
      if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < tol) { suppressUntil = Date.now() + 600; stitch('trace'); }
    } else if (drag.kind === 'grass') {
      const h = cam.getBoundingClientRect().height * .32;
      const target = Math.max(0, Math.min(1, drag.g0 + (drag.y - e.clientY) / h));
      if (target > grow) growBy(target - grow, 'drag');
    }
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const kind = drag.kind, el = drag.el, moved = drag.moved;
    if (!moved) { endDrag(); return; }
    suppressUntil = Date.now() + 600;
    const ok = e.type === 'pointerup' && live();
    if (ok && kind === 'robe' && over(son, e.clientX, e.clientY, 30)) { drag = null; el.classList.remove('is-dragging'); void dress(); return; }
    if (ok && kind === 'fold' && over(cloth, e.clientX, e.clientY, 34)) { drag = null; el.classList.remove('is-dragging'); void pack(); return; }
    if (ok && kind === 'tip' && over(eye, e.clientX, e.clientY, 34)) { drag = null; el.classList.remove('is-dragging'); void threadIt(); return; }
    endDrag();
    if (!ok) return;
    if (kind === 'grass') { research.action('step.grass', 'pull', 'game_action'); tell(grow < 1 ? '長高了！再往上拉一拉。' : ''); }
    else if (kind === 'sew') { if (stitches < NP) miss('手指拖到發亮的圓點上，或者點一下它。'); }
    else { research.action('drop', 'miss'); miss({tip: '線頭要對準針頂上的小眼兒。', robe: '拖到遊子身上就可以了。', fold: '放到包袱布上就可以了。'}[kind]); }
  }

  // 7. 圖片
  function sceneImages(sc) { return all(`img[data-nt-scene="${sc}"],img[data-nt-need="${sc}"]`); }
  async function ensureScene(retry = false) {
    const sc = sceneNo(), images = sceneImages(sc), ok = img => img.complete && img.naturalWidth > 0, box = q('.nt-loading'), token = ++loadGen;
    const show = () => {
      ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false');
      const first = shownScene === 0; shownScene = sc;
      moving = !first && !finished(); render();
      if (moving) later(() => { moving = false; render(); present(); }, reducedMotion ? 0 : 1300);
      else present();
    };
    if (!retry && images.every(ok)) { show(); return; }
    if (retry) research.retry('assets');
    ready = false; box.hidden = false; box.querySelector('span').textContent = '畫面正在展開…'; q('[data-nt-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => {
      if (dead || token !== loadGen) return;
      research.error('assets');
      box.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-nt-retry]').hidden = false; stage.setAttribute('aria-busy', 'false');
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
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.nt-stage') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) endDrag(); }, opt);
  view.addEventListener('blur', () => endDrag(), opt);
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-nt-retry]')) { void ensureScene(true); return; }
    if (t.closest('[data-nt-start]')) { closeHelp(); return; }
    if (t.closest('[data-nt-help]')) { openHelp(); return; }
    if (t.closest('[data-nt-listen]')) { if (!speaking) { research.hint('game', 'audio'); void speak({text: LINES[lineNo()]}); } return; }
    const word = t.closest('[data-nt-word]');
    if (word) { if (!word.disabled) { research.hint('word', 'audio'); void speak(WORDS[word.dataset.ntWord]); } return; }
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    idle();
    const c = t.closest('[data-nt-choice]');
    if (c) { choose(c.dataset.ntChoice); return; }
    if (t.closest('[data-nt-stitch]')) { stitch('tap'); return; }
    const d = t.closest('[data-nt-drag]');
    if (d) { if (d.dataset.ntDrag === 'grass') growBy(1 / 3, 'tap'); else pickPiece(d.dataset.ntDrag); return; }
    const target = t.closest('[data-nt-target]');
    if (target) hitTarget(target.dataset.ntTarget);
  }, opt);
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && helpOpen) { e.preventDefault(); closeHelp(); return; }
    if (e.key === 'Escape' && selected && live()) { selected = null; render(); tell('放下了。'); }
    if (e.key === 'ArrowUp' && step === 4 && live() && e.target.closest?.('[data-nt-drag="grass"]')) { e.preventDefault(); growBy(1 / 3, 'tap'); }
  }, opt);

  render();
  tell(finished() ? '' : TIPS[step] || '');
  void ensureScene();
  progress();

  return {
    showSolution() {
      if (dead || solved) return;
      endDrag(); stopHand(); research.hint('game', 'reveal'); solved = true; selected = null; busy = false; moving = false; helpOpen = false; dressing = false;
      root.classList.remove('is-dressing', 'is-reaching');
      lightLine(0); lightLine(1); lightLine(2); stitches = NP; choice = 'dense'; grow = 1;
      render(); tell(`看看答案：${KNOWLEDGE}`);
      if (!ready) void ensureScene();
    },
    reset() {
      if (dead || readOnly) return;
      endDrag(); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear();
      step = 0; stitches = 0; choice = ''; grow = 0; lit.clear(); bagged = false; tipAt = {...TIP0}; robeAt = {...ROBE0}; foldAt = {...FOLD0};
      done = false; reported = false; solved = false; busy = false; moving = false; selected = null; speaking = false; speakGen++; shownScene = 0;
      misses = 0; saidLoose = false; dressing = false; helpOpen = true; handTimers = []; hand.classList.remove('is-on', 'is-still');
      root.classList.remove('is-loose', 'is-reaching', 'is-dressing'); robePiece.classList.remove('is-worn'); fold.classList.remove('is-in'); q('.nt-loose').innerHTML = ''; q('.nt-bundle').classList.remove('is-on');
      render(); tell(TIPS[0]); onState?.(state()); progress(); void ensureScene();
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
