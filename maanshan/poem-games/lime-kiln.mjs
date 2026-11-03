// poem-games/lime-kiln.mjs：石灰吟〈石灰的一生〉。一句詩一種工具手勢，都在本詩自己的 scene-1..4 上做：
// ① 連點錘子鑿石（千錘萬擊出深山）② 按住風箱木柄往左拉、再往右推，一拉一推鼓一下風，三下燒旺窯火（烈火焚燒若等閑）③ 按住木杵在石臼裏畫圈磨粉（粉骨碎身全不怕）
// ④ 點灰牆或按「刷一下」把牆刷白（要留清白在人間）。詩句照常顯示，不標重點字、不出拼音、不念單字；做完一句念這一句。
// 開局先看「怎麼玩」卡；每句開始和閒置 5 秒各示範一次手指；錯兩次就高亮工具和目標並給一句提示。
// 每個手勢都有「點一下」和鍵盤替代，沒有選擇題，也沒有對錯，只有劇情回應。
import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
const KNOWLEDGE = '托物言志：寫的是石灰，其實是于謙自己——不怕磨難，要留清白。';

export const LIME_KILN = Object.freeze({
  slug: 'shi-hui-yin',
  title: '石灰的一生',
  knowledge: KNOWLEDGE,
  scenes: Object.freeze(['shi-hui-yin/scene-1.webp', 'shi-hui-yin/scene-2.webp', 'shi-hui-yin/scene-3.webp', 'shi-hui-yin/scene-4.webp']),
  art: Object.freeze({
    boulder: 'shi-hui-yin/game/boulder.webp', block: 'shi-hui-yin/game/block.webp', hammer: 'shi-hui-yin/game/hammer.webp', chisel: 'shi-hui-yin/game/chisel.webp',
    bellows: 'shi-hui-yin/game/bellows.webp', rod: 'shi-hui-yin/game/rod.webp', flame: 'shi-hui-yin/game/flame.webp', embers: 'shi-hui-yin/game/embers.webp',
    mortar: 'shi-hui-yin/game/mortar.webp', pestle: 'shi-hui-yin/game/pestle.webp', lumps: 'shi-hui-yin/game/lumps.webp', powder: 'shi-hui-yin/game/lime-powder.webp',
    brush: 'shi-hui-yin/game/brush.webp', grime: 'shi-hui-yin/game/grime.webp'
  }),
  // text 與 poems-round3.json 的 text+punctuation 逐字相同 → playAudio 播教育局真人朗讀
  lines: Object.freeze(['千錘萬擊出深山，', '烈火焚燒若等閑。', '粉骨碎身全不怕，', '要留清白在人間。']),
  steps: Object.freeze([
    Object.freeze({tool: 'hammer', need: 3, task: '點錘子三下，把石頭鑿出來', alt: '點一下敲一錘，裂紋會越來越多。',
      story: '石灰石藏在深山裏，要千錘萬擊才出得來。', bubble: '出來了！', done: '石頭鑿出來了，離開深山了！'}),
    Object.freeze({tool: 'bellows', need: 3, task: '拉木柄、推回去，鼓風三下', alt: '按住木柄往左拉，再往右推回去。',
      story: '「等閑」就是平常。火再大，石頭也當作平常事。', bubble: '這點火，平常事。', done: '火燒得這麼旺，石頭還是很淡定：烈火焚燒，只當作平常事。'}),
    Object.freeze({tool: 'pestle', need: 3, task: '按住木杵在石臼裏畫三圈', alt: '也可以點一下木杵。',
      story: '石頭被磨成了粉，好像粉骨碎身。', bubble: '碎成粉，也不怕！', done: '粉骨碎身，石灰一點也不怕。'}),
    Object.freeze({tool: 'brush', need: 3, task: '點灰牆，把牆一條條刷白', alt: '也可以按「刷一下」。',
      story: '「清白」就是純潔，沒有污點。', bubble: '', done: '牆白了！石灰把清白留在人間。'})
  ])
});

const TOTAL = 4;
const STEPS = LIME_KILN.steps, LINES = LIME_KILN.lines;
const art = key => file(LIME_KILN.art[key]);
const TAU = Math.PI * 2, REV = TAU * .85;               // 一圈只要畫到 85% 就算
// scene-4 灰牆（舞台 %）：外框與多邊形（從 scene-4 牆面量出）
const WALL = {l: 63.4375, t: 6.667, w: 31.875, h: 76.444};
const WALL_POLY = [[63.44, 27.8], [66.25, 27.1], [73.75, 21.1], [81.25, 15.6], [88.75, 10.7], [95.31, 6.9], [95.31, 78.9], [63.44, 83.1]];
const BRUSH_R = 4.4, PAINT_R = BRUSH_R * 1.5, BRUSH_REST = {x: 57.5, y: 89}, BANDS = 3, WHITE = .7;   // 刷子刷得寬、刷到七成就算
const MORTAR = {x: 47, y: 77.5};                       // 石臼口中心
const SAY_FAIL = '朗讀暫時未能播放，可以先看詩句，稍後再試。';
// 「怎麼玩」卡：三步，各配一個手勢圖示
const ICON = {
  tap: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11.5" cy="7" r="4.2" class="lk-ic-ring"/><path d="M10 7.5v8.2l-1.6-1.5a1.4 1.4 0 0 0-2 2l3.6 4.3h7.2l1.2-6.2a1.5 1.5 0 0 0-1.2-1.7l-4.2-.7V7.5a1.5 1.5 0 0 0-3 0Z"/></svg>',
  drag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h10m0 0-3-3m3 3-3 3" class="lk-ic-ring"/><path d="M10 9.5v6.2l-1.6-1.5a1.4 1.4 0 0 0-2 2l3.6 4.3h7.2l1.2-6.2a1.5 1.5 0 0 0-1.2-1.7l-4.2-.7V9.5a1.5 1.5 0 0 0-3 0Z"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="4" class="lk-ic-ring"/><path d="M8 12h8m0 0-3-3m3 3-3 3"/></svg>'
};
const HOWTO = [['tap', '點一下發光的工具'], ['drag', '拖着工具拉、推、磨、刷'], ['next', '做完按「下一句」']];
const HELP = ['點一下發光的錘子', '按住發亮的木柄，往左拉，再往右推', '點木杵，或按住木杵畫圈', '點一下灰牆，或按「刷一下」'];
const ACT = ['', '', '', '刷一下'];                  // 舞台右下的大按鈕（第 4 句）
const DEMO_MS = [1700, 1700, 3300, 1700];              // 每句示範手指演示多久（約兩遍動作）

function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const CELLS = (() => {
  const out = [], cols = 7, rows = 10;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = WALL.l + (c + .5) * WALL.w / cols, y = WALL.t + (r + .5) * WALL.h / rows;
    if (inPoly(x, y, WALL_POLY)) out.push([x, y]);
  }
  return out;
})();
const CRACKS = ['M50 6 L46 16 L49 24 L43 34', 'M50 6 L56 14 L54 22 L61 30', 'M46 16 L36 20 L28 19', 'M49 24 L52 34 L50 44',
  'M54 22 L66 24 L74 30', 'M43 34 L34 40 L30 50', 'M61 30 L64 40 L70 48', 'M50 44 L44 52 L46 58', 'M52 34 L60 42 L58 54'];

export function mountLimeKiln(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView;
  const abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});

  // 1. 狀態：{version:1, step:已完成的句數, part:當前句做了幾下}
  const init = initialState && typeof initialState === 'object' ? initialState : {};
  let step = 0, part = 0;
  if (readOnly || init.gameCompleted === true) step = TOTAL;
  else if (init.version === 1 && Number.isInteger(init.step) && init.step >= 0 && init.step <= TOTAL) {
    step = init.step;
    if (step < 3 && Number.isInteger(init.part)) part = Math.max(0, Math.min(STEPS[step].need - 1, init.part));
  }
  let shown = Math.min(step, TOTAL - 1), done = step === TOTAL, reported = done, dead = false, ready = false, solved = false;
  let drag = null, suppressUntil = 0, loadGen = 0, speaking = false, speakGen = 0, audioContext = null, noiseBuf = null;
  let lastHit = 0, busy = false, zoom = -1, idleTimer = 0, audioErr = false, grindAcc = 0, orbit = -Math.PI / 2, raf = 0, misses = 0;
  let howto = !readOnly && step === 0 && part === 0;   // 全新開局先看「怎麼玩」
  const painted = new Set(), strokes = [];
  const research = createProcessResearch(onResearch, {prefix: 'game.limekiln', alive: () => !dead});
  if (shown === 2) grindAcc = part * REV;

  // 2. DOM
  const root = doc.createElement('section');
  root.className = 'poem-lime-kiln';
  root.setAttribute('aria-label', LIME_KILN.title);
  const pos = (l, t, w) => `style="--l:${l}%;--t:${t}%;--w:${w}%"`;
  const img = (key, cls, l, t, w, need) => `<img class="lk-abs ${cls}" data-lk-need="${need}" src="${art(key)}" alt="" draggable="false" ${pos(l, t, w)}>`;
  root.innerHTML = `<div class="lk-layout">
   <header class="lk-head"><p class="lk-instruction"></p><button type="button" class="lk-howbtn" data-lk-how>怎麼玩？</button><span class="lk-progress"></span></header>
   <div class="lk-stage" aria-busy="true">
    <div class="lk-cam">
     ${LIME_KILN.scenes.map((s, i) => `<img class="lk-scene" data-lk-scene="${i}" data-lk-need="${i}" src="${file(s)}" width="1600" height="900" alt="${['深山採石場，工人用錘子和鑿子開石頭。', '石灰窯裏燒着火，工人在添柴。', '燒好的石灰堆在窯前，工人把它鏟成白粉。', '工人站在梯子上，用石灰把牆刷白，于謙在路上看着。'][i]}" draggable="false">`).join('')}
     <div class="lk-layer" data-lk-layer="0">
      ${img('boulder', 'lk-boulder', 24, 71, 24, 0)}
      <svg class="lk-abs lk-cracks" viewBox="0 0 100 60" preserveAspectRatio="none" ${pos(24, 71, 24)} aria-hidden="true">${CRACKS.map((d, i) => `<path data-lk-crack="${i}" d="${d}"/>`).join('')}</svg>
      ${img('block', 'lk-block', 27.5, 76, 17, 0)}
      ${img('chisel', 'lk-chisel', 36.6, 58, 1.6, 0)}
      <span class="lk-abs lk-hammer" ${pos(24.2, 52.8, 15)} aria-hidden="true"><img data-lk-need="0" src="${art('hammer')}" alt="" draggable="false"></span>
      <span class="lk-chips" aria-hidden="true"></span>
      <button type="button" class="lk-tool lk-hit" data-lk-tool="0" style="--x:35.5%;--y:74%;--bw:30%;--bh:44%" aria-label="敲一錘"></button>
     </div>
     <div class="lk-layer" data-lk-layer="1">
      <i class="lk-dim" aria-hidden="true"></i>
      ${img('embers', 'lk-embers', 29.2, 69.5, 9.5, 1)}
      ${img('flame', 'lk-flame lk-flame-a', 29.6, 57, 5, 1)}
      ${img('flame', 'lk-flame lk-flame-b', 34.4, 57, 5, 1)}
      <i class="lk-glow" aria-hidden="true"></i>
      <span class="lk-abs lk-stone" ${pos(31.4, 66, 5.4)} aria-hidden="true"><img data-lk-need="1" src="${art('block')}" alt="" draggable="false"><svg viewBox="0 0 40 28" aria-hidden="true"><path d="M12 12q3 2 6 0M23 12q3 2 6 0M16 19q4 2.5 8 0"/></svg></span>
      ${img('rod', 'lk-rod', 7, 78.8, 14, 1)}
      ${img('bellows', 'lk-bellows', 14, 78, 18, 1)}
      <span class="lk-knob" aria-hidden="true"></span>
      <span class="lk-track" aria-hidden="true"><b class="lk-track-l">⟵ 拉</b><b class="lk-track-r">推 ⟶</b></span>
      <span class="lk-fire" aria-hidden="true"><small>火力</small>${[0, 1, 2].map(i => `<i data-lk-fire="${i}"><svg viewBox="0 0 20 26"><path d="M10 1c1 5 7 8 7 15a7 7 0 0 1-14 0c0-4 2-6 3-8 0 3 1 4 2 5 0-5 1-9 2-12Z"/></svg></i>`).join('')}</span>
      <button type="button" class="lk-tool lk-handle" data-lk-tool="1" style="--x:15%;--y:83%;--bw:28%;--bh:24%" aria-label="拉一下推一下木柄，鼓一下風"></button>
     </div>
     <div class="lk-layer" data-lk-layer="2">
      ${img('mortar', 'lk-mortar', 39.5, 71.5, 15, 2)}
      ${img('lumps', 'lk-lumps', 43, 73.2, 8, 2)}
      ${img('powder', 'lk-powder', 42.5, 72.5, 9, 2)}
      <span class="lk-dust" aria-hidden="true"></span>
      <button type="button" class="lk-tool lk-pestle" data-lk-tool="2" aria-label="用木杵磨一圈"><img data-lk-need="2" src="${art('pestle')}" alt="" draggable="false"></button>
     </div>
     <div class="lk-layer" data-lk-layer="3">
      <canvas class="lk-abs lk-grime" ${pos(WALL.l, WALL.t, WALL.w)} aria-hidden="true"></canvas>
      <img class="lk-grime-src" data-lk-need="3" src="${art('grime')}" alt="" draggable="false">
      <button type="button" class="lk-wall" data-lk-wall style="--l:${WALL.l}%;--t:${WALL.t + 12}%;--w:${WALL.w}%;--h:${WALL.h - 12}%" aria-label="刷這一片牆"></button>
      <button type="button" class="lk-tool lk-brush" data-lk-tool="3" aria-label="用刷子刷一下牆"><img data-lk-need="3" src="${art('brush')}" alt="" draggable="false"></button>
      <div class="lk-end" aria-hidden="true"><b>${LIME_KILN.title}</b><small>鑿出深山・烈火焚燒・磨成白粉・刷白人間</small></div>
     </div>
     ${[[40, 60], [36.5, 52], [50, 63]].map(([x, y], i) => `<span class="lk-bubble" data-lk-bubble="${i}" style="--x:${x}%;--y:${y}%" aria-hidden="true">${STEPS[i].bubble}</span>`).join('')}
    </div>
    <button type="button" class="lk-act" data-lk-act hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8"/></svg><span></span></button>
    <span class="lk-demo" aria-hidden="true"><i></i></span>
    <div class="lk-howto" data-lk-howto role="dialog" aria-label="怎麼玩" hidden><div class="lk-howto-card">
     <b class="lk-howto-title">怎麼玩</b>
     <ol class="lk-howto-steps">${HOWTO.map(([icon, text]) => `<li>${ICON[icon]}<span>${text}</span></li>`).join('')}</ol>
     <button type="button" class="lk-howto-go" data-lk-go>開始</button>
    </div></div>
    <div class="lk-loading" role="status"><span>畫卷正在展開…</span><button type="button" data-lk-retry hidden>再試一次</button></div>
   </div>
   <div class="lk-side">
    <div class="lk-verse" aria-live="off"></div>
    <p class="lk-story"></p>
    <div class="lk-meter" aria-hidden="true"><i></i></div>
    <div class="lk-summary" hidden><b>${LIME_KILN.title}</b><p>${KNOWLEDGE}</p></div>
    <div class="lk-actions"><button type="button" class="lk-next" data-lk-next hidden>下一句 <span aria-hidden="true">→</span></button><button type="button" class="lk-listen" data-lk-listen><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg><span>聽這句詩</span></button></div>
    <p class="lk-feedback" role="status" aria-live="polite"></p>
   </div></div>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], stage = q('.lk-stage');
  const tools = all('[data-lk-tool]'), canvas = q('.lk-grime'), grimeSrc = q('.lk-grime-src');
  const hammer = q('.lk-hammer'), handle = q('[data-lk-tool="1"]'), pestle = q('[data-lk-tool="2"]'), brush = q('[data-lk-tool="3"]');
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const tell = text => { if (!dead) q('.lk-feedback').textContent = text; };
  const state = () => ({version: 1, step, part: step < TOTAL ? part : 0});
  const save = () => { if (!readOnly && !solved && !dead) onState?.(state()); };
  const progress = () => onProgress?.({completed: finished() ? TOTAL : step, total: TOTAL});
  const finished = () => done || solved || readOnly;
  const live = () => !dead && ready && !finished();
  const active = i => live() && !howto && shown === i && step === i && !busy;
  if (reducedMotion) root.classList.add('is-reduced');

  // 3. render
  const verseHtml = i => `<p class="lk-line">${LINES[i]}</p>`;   // 詩句照常顯示：不標紅、不換字體、不加拼音
  function meterValue() {
    if (finished() || step > shown) return 1;
    if (shown === 3) return Math.min(1, painted.size / Math.max(1, CELLS.length * WHITE));
    if (shown === 2) return Math.min(1, grindAcc / (REV * STEPS[2].need));
    return part / STEPS[shown].need;
  }
  function render() {
    const had = root.contains(doc.activeElement) ? doc.activeElement : null, fin = finished(), cur = STEPS[shown], stepDone = step > shown;
    root.dataset.shown = String(fin ? 3 : shown);
    root.dataset.zoom = String(fin ? -1 : zoom);
    root.classList.toggle('is-done', fin);
    root.classList.toggle('is-step-done', stepDone && !fin);
    root.classList.toggle('is-howto', howto);
    q('[data-lk-howto]').hidden = !howto;
    q('[data-lk-how]').hidden = readOnly;
    q('.lk-instruction').textContent = fin ? '石灰的一生，走完了！' : stepDone ? '按「下一句」繼續' : cur.task;
    const n = fin ? TOTAL : shown + 1, chip = q('.lk-progress');
    chip.textContent = `${n} / ${TOTAL}`; chip.setAttribute('aria-label', `第 ${n} 句，共 ${TOTAL} 句`);
    all('[data-lk-scene]').forEach(el => el.classList.toggle('is-on', +el.dataset.lkScene === (fin ? 3 : shown)));
    all('[data-lk-layer]').forEach(el => el.classList.toggle('is-on', +el.dataset.lkLayer === (fin ? 3 : shown)));
    tools.forEach(el => { el.disabled = !active(+el.dataset.lkTool); });
    q('[data-lk-wall]').disabled = !active(3);
    const act = q('[data-lk-act]'), actOn = !readOnly && !fin && !stepDone && !!ACT[shown];
    act.hidden = !actOn; act.disabled = !actOn || !active(shown);
    if (actOn) act.querySelector('span').textContent = ACT[shown];
    // 第 1 句：裂紋、石頭
    const hits = shown > 0 || stepDone || fin ? STEPS[0].need : part;
    all('[data-lk-crack]').forEach((el, i) => el.classList.toggle('is-on', i < hits * CRACKS.length / STEPS[0].need));
    root.classList.toggle('is-quarried', shown > 0 || stepDone || fin);
    // 第 2 句：火力 0..6
    const heat = shown > 1 || (shown === 1 && stepDone) || fin ? STEPS[1].need : shown === 1 ? part : 0;
    stage.style.setProperty('--heat', String(heat / STEPS[1].need));
    all('[data-lk-fire]').forEach((el, i) => el.classList.toggle('is-on', i < heat));
    root.classList.toggle('is-pumpable', active(1));
    // 第 3 句：磨粉
    const g = shown > 2 || (shown === 2 && stepDone) || fin ? 1 : shown === 2 ? meterValue() : 0;
    stage.style.setProperty('--grind', g.toFixed(3));
    placePestle();
    // 第 4 句：刷牆
    root.classList.toggle('is-white', fin || (shown === 3 && stepDone));
    if (!busy && !drag) placeBrush(BRUSH_REST.x, BRUSH_REST.y, true);
    all('[data-lk-bubble]').forEach(el => el.classList.toggle('is-on', !fin && stepDone && +el.dataset.lkBubble === shown));
    const verse = fin ? LINES.map((_, i) => verseHtml(i)).join('') : verseHtml(shown), vbox = q('.lk-verse');
    if (vbox.innerHTML !== verse) vbox.innerHTML = verse;
    q('.lk-story').textContent = fin ? '' : cur.story;
    q('.lk-story').hidden = fin;
    q('.lk-meter').hidden = fin;
    q('.lk-meter i').style.width = `${Math.round(meterValue() * 100)}%`;
    q('.lk-summary').hidden = !fin;
    const next = q('[data-lk-next]');
    next.hidden = fin || !stepDone; next.disabled = dead || !ready || fin || !stepDone;
    const l = q('[data-lk-listen]');
    l.classList.toggle('is-busy', speaking); l.setAttribute('aria-disabled', String(speaking));
    l.querySelector('span').textContent = speaking ? '仔細聽…' : '聽這句詩';
    if (had && (had.disabled || had.closest('[hidden]'))) [next, ...tools, l].find(el => !el.disabled && !el.closest('[hidden]'))?.focus({preventScroll: true});
  }
  function placePestle() {
    const r = shown === 2 && !finished() && step === 2 ? 1 : 0;
    const x = MORTAR.x + Math.cos(orbit) * 2.4 * r, y = MORTAR.y + Math.sin(orbit) * 1.1 * r;
    pestle.style.setProperty('--x', `${x.toFixed(2)}%`); pestle.style.setProperty('--y', `${y.toFixed(2)}%`);
    pestle.style.setProperty('--tilt', `${(Math.cos(orbit) * 9 * r).toFixed(1)}deg`);
  }
  function placeBrush(x, y, rest) {
    brush.style.setProperty('--x', `${x.toFixed(2)}%`); brush.style.setProperty('--y', `${y.toFixed(2)}%`);
    brush.classList.toggle('is-moving', !rest);
  }

  // 4. 聲音：只念整句詩（做完一句自動念一次，或按「聽這句詩」）；做動作時不念單字。
  async function speak(audio, {auto = false} = {}) {
    if (dead) return;
    if (speaking && !auto) return;
    const token = ++speakGen;
    speaking = true; render();
    let ok = false, timer;
    try { ok = await Promise.race([Promise.resolve(playAudio?.(audio)), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
    view.clearTimeout(timer); timers.delete(timer);
    if (dead || token !== speakGen) return;
    speaking = false;
    if (ok === false) {
      research.error('audio', 'audio_unavailable');
      audioErr = true;
      if (!auto) tell(SAY_FAIL);
    }
    render();
  }
  function ctx() {
    try { audioContext ??= new (view.AudioContext || view.webkitAudioContext)(); if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {}); return audioContext; } catch { return null; }
  }
  function tone(freq, delay = 0, dur = .3, type = 'sine', vol = .12, to) {
    const c = ctx(); if (!c) return;
    try {
      const o = c.createOscillator(), gn = c.createGain(), t = c.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + .01); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t + dur + .03);
    } catch {}
  }
  function noise(dur = .3, freq = 900, vol = .18, q2 = 1, delay = 0) {
    const c = ctx(); if (!c) return;
    try {
      if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const s = c.createBufferSource(), f = c.createBiquadFilter(), gn = c.createGain(), t = c.currentTime + delay;
      s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q2;
      gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + Math.min(.08, dur / 3)); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f); f.connect(gn); gn.connect(c.destination); s.start(t); s.stop(t + dur + .05);
    } catch {}
  }

  // 5. 玩法
  function swing(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); later(() => el.classList.remove(cls), ms); }
  function chips(layer, x, y, n, color) {
    const box = q(layer);
    for (let i = 0; i < n; i++) {
      const c = doc.createElement('i'), a = -Math.PI * (.15 + Math.random() * .7), d = 18 + Math.random() * 34;
      c.style.cssText = `--x:${x}%;--y:${y}%;--dx:${(Math.cos(a) * d * (Math.random() < .5 ? -1 : 1)).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px;--c:${color}`;
      box.append(c); later(() => c.remove(), 750);
    }
  }
  function hit(how) {
    if (!active(0)) return;
    const now = Date.now(); if (now - lastHit < 150) return;   // 連點有上限，不鼓勵狂點
    lastHit = now; part++; poke();
    swing(hammer, 'is-swing', 260); swing(q('.lk-boulder'), 'is-shake', 260);
    noise(.16, 2600, .22, 2); tone(1320 + part * 30, 0, .12, 'triangle', .08);
    chips('.lk-chips', 37.4, 74, 5, '#dcd8cc');
    research.action('line.0', `hit.${how}`);
    if (part >= STEPS[0].need) { finishStep(0); return; }
    render(); save();
    tell(part === 1 ? '石頭裂開了，再敲！' : '快出來了，再敲一下！');
  }
  function pump(how) {
    if (!active(1)) return;
    part++; poke();
    noise(.5, 420, .2, .7); tone(150 + part * 18, .05, .4, 'sine', .05);
    research.action('line.1', `pump.${how}`);
    swing(stage, 'is-flare', 600);
    if (part >= STEPS[1].need) { finishStep(1); return; }
    render(); save();
    tell(part < 2 ? '呼——火旺一點了！再拉、再推！' : '火越燒越旺，石頭一點也不慌。再鼓一下！');
  }
  function grindTo(acc, how) {
    if (!active(2)) return;
    grindAcc = Math.min(acc, REV * STEPS[2].need);
    let unit = false;
    while (part < Math.floor(grindAcc / REV + 1e-6) && part < STEPS[2].need) { part++; unit = true; research.action('line.2', `grind.${how}`); tone(330 + part * 40, 0, .25, 'triangle', .06); }
    if (part >= STEPS[2].need) { finishStep(2); return; }
    render();
    if (unit) { save(); tell(part === 1 ? '石頭變細了，再畫圈！' : '快變成白粉了！'); }
  }
  function paintAt(x, y) {                                // x,y 是舞台 %
    const before = painted.size;
    CELLS.forEach(([cx, cy], i) => { if (!painted.has(i) && Math.hypot(cx - x, (cy - y) * 9 / 16) < PAINT_R) painted.add(i); });
    return painted.size - before;
  }
  function stroke(x0, y0, x1, y1) {
    const len = Math.hypot(x1 - x0, (y1 - y0) * 9 / 16), n = Math.max(1, Math.ceil(len / 1.2));
    let gained = 0;
    for (let k = 1; k <= n; k++) gained += paintAt(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n);
    strokes.push([x0, y0, x1, y1]); eraseSeg(x0, y0, x1, y1);
    if (gained) afterPaint();
    return gained;
  }
  function afterPaint() {
    const ratio = painted.size / CELLS.length, mark = Math.floor(ratio / .2);
    if (mark > part) { part = mark; noise(.3, 1800, .1, .8); research.action('line.3', `brush.${drag ? 'drag' : 'tap'}`); }
    render();
    if (ratio >= WHITE) finishStep(3);
  }
  function eraseSeg(x0, y0, x1, y1) {
    const c = canvas.getContext?.('2d'); if (!c || !canvas.width) return;
    const sx = x => (x - WALL.l) / WALL.w * canvas.width, sy = y => (y - WALL.t) / WALL.h * canvas.height;
    c.save(); c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineJoin = 'round';
    c.lineWidth = PAINT_R * 2 / WALL.w * canvas.width; c.strokeStyle = '#000';
    c.beginPath(); c.moveTo(sx(x0), sy(y0)); c.lineTo(sx(x1) + .01, sy(y1)); c.stroke(); c.restore();
  }
  function drawGrime() {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(2, view.devicePixelRatio || 1), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const c = canvas.getContext?.('2d'); if (!c) return;
    c.clearRect(0, 0, w, h);
    try { if (grimeSrc.complete && grimeSrc.naturalWidth) c.drawImage(grimeSrc, 0, 0, w, h); } catch {}
    strokes.forEach(s => eraseSeg(...s));
  }
  function band(bx) {                                     // 點選路徑：自動刷一條
    if (!active(3)) return;
    busy = true; poke(); render();
    const x = Math.max(WALL.l + 3, Math.min(WALL.l + WALL.w - 3, bx)), y0 = WALL.t + 14, y1 = WALL.t + WALL.h - 4, t0 = view.performance.now(), dur = reducedMotion ? 120 : 600;
    let px = x, py = y0;
    noise(.7, 1500, .12, .6);
    const tick = now => {
      if (dead) return;
      const k = Math.min(1, (now - t0) / dur), ny = y0 + (y1 - y0) * k, nx = x + Math.sin(k * Math.PI * 3) * 1.4;
      placeBrush(nx, ny + 2, false); stroke(px, py, nx, ny); px = nx; py = ny;
      if (k < 1 && !finished() && step === 3) raf = view.requestAnimationFrame(tick);
      else { raf = 0; busy = false; placeBrush(BRUSH_REST.x, BRUSH_REST.y, true); render(); }
    };
    raf = view.requestAnimationFrame(tick);
  }
  function bandAt(x) {                                    // 點牆：刷最近的一條；那條已刷白就刷下一條
    const b = Math.max(0, Math.min(BANDS - 1, Math.floor((x - WALL.l) / (WALL.w / BANDS)))), cx = WALL.l + (b + .5) * WALL.w / BANDS;
    return CELLS.some(([px], i) => !painted.has(i) && Math.abs(px - cx) < WALL.w / BANDS / 2) ? cx : nextBand();
  }
  function nextBand() {
    for (let b = 0; b < BANDS; b++) {
      const x = WALL.l + (b + .5) * WALL.w / BANDS;
      if (CELLS.some(([cx], i) => !painted.has(i) && Math.abs(cx - x) < WALL.w / BANDS / 2)) return x;
    }
    return WALL.l + WALL.w / 2;
  }
  function finishStep(i) {
    if (drag) { endDrag(); suppressUntil = Date.now() + 600; }
    step = i + 1; part = 0; busy = false; misses = 0; root.classList.remove('is-help');
    research.answer(`line.${i}`, 'done', true);
    tone(784, 0, .3); tone(1175, .1, .4);
    if (i === 0) { chips('.lk-chips', 36, 82, 12, '#e8e4d8'); noise(.5, 700, .25, .6); }
    if (i === 3) {
      done = true; zoom = -1; stopIdle();
      render(); save(); progress(); tell(STEPS[3].done);
      if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
      later(() => void speak({text: LINES[3]}, {auto: true}), 700);
      return;
    }
    zoom = i; stopIdle();
    render(); save(); progress(); tell(STEPS[i].done);
    later(() => void speak({text: LINES[i]}, {auto: true}), reducedMotion ? 200 : 1300);
  }
  function goNext() {
    if (dead || !ready || finished() || step <= shown) return;
    shown = step; zoom = -1; part = 0; misses = 0; root.classList.remove('is-help');
    speakGen++; speaking = false;
    if (shown === 2) { grindAcc = 0; orbit = -Math.PI / 2; }
    render(); present(); demo(900);
    if (shown === 3) later(drawGrime, 60);
    tell(STEPS[shown].alt);
  }
  function present() { if (ready && !finished()) research.present(`line.${shown}`, {position: shown, total: TOTAL, lineIndex: shown}); }

  // 手勢示範：每句一開始示範一次，之後 5 秒沒有動作再示範一次（從工具開始，落在目標上）
  function stopIdle() { if (idleTimer) { view.clearTimeout(idleTimer); timers.delete(idleTimer); idleTimer = 0; } root.classList.remove('is-demo'); }
  function demo(wait, idle = false) {
    stopIdle(); if (!live() || howto || step > shown) return;
    idleTimer = later(() => {
      idleTimer = 0;
      if (!live() || howto || step !== shown) return;
      if (drag || busy) { demo(5000, true); return; }
      root.classList.add('is-demo'); if (idle) tell('看看手指怎樣做。');
      idleTimer = later(() => { idleTimer = 0; root.classList.remove('is-demo'); demo(5000, true); }, reducedMotion ? 2500 : DEMO_MS[shown]);
    }, wait);
  }
  function armIdle() { demo(5000, true); }
  function poke() { stopIdle(); armIdle(); }
  // 錯兩次：工具和目標一起發亮，給一句準確提示
  function miss() {
    if (!live() || howto || step !== shown || busy) return;
    if (++misses >= 2) { root.classList.add('is-help'); tell(HELP[shown]); }
  }
  function openHowto(focus) {
    if (dead || readOnly) return;
    endDrag(); howto = true; stopIdle(); render();
    if (focus) q('[data-lk-go]').focus({preventScroll: true});
  }
  function closeHowto() {
    if (!howto) return;
    howto = false; render();
    if (live() && step === shown) { tell(STEPS[shown].alt); demo(reducedMotion ? 100 : 500); }
  }

  // 6. 指標：風箱木柄（來回拉）、木杵（畫圈）、刷子（拖到牆上刷）
  const stageRect = () => stage.getBoundingClientRect();
  const toPct = (cx, cy) => { const r = stageRect(); return {x: (cx - r.left) / r.width * 100, y: (cy - r.top) / r.height * 100}; };
  function endDrag() {
    const d = drag; drag = null; if (!d) return null;
    try { d.el.releasePointerCapture(d.id); } catch {}
    d.el.classList.remove('is-dragging');
    if (d.kind === 'pump') { stage.style.setProperty('--pull', '0'); delete root.dataset.pump; }
    if (d.kind === 'brush') placeBrush(BRUSH_REST.x, BRUSH_REST.y, true);
    return d;
  }
  function down(e) {
    const el = e.target.closest?.('[data-lk-tool]');
    if (!el || drag || el.disabled || e.button > 0 || e.isPrimary === false) return;
    const i = +el.dataset.lkTool; if (i === 0 || !active(i)) return;
    drag = {id: e.pointerId, el, kind: ['', 'pump', 'grind', 'brush'][i], x: e.clientX, y: e.clientY, moved: false, armed: false, last: null, acc: grindAcc, did: false};
    try { el.setPointerCapture(e.pointerId); } catch {}
    poke();
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (!drag.moved) { drag.moved = true; drag.el.classList.add('is-dragging'); }
    const r = stageRect();
    if (drag.kind === 'pump') {
      // 往左拉出來，再往右推回去＝鼓一下風；一次按住可以來回拉推好幾下。
      const out = Math.max(0, Math.min(1, (drag.x - e.clientX) / (r.width * .07)));
      stage.style.setProperty('--pull', out.toFixed(3));
      if (out > .75 && !drag.armed) { drag.armed = true; noise(.35, 300, .1, .7); tone(220, 0, .12, 'triangle', .05); }
      root.dataset.pump = drag.armed ? 'push' : 'pull';
      if (drag.armed && out < .2) { drag.armed = false; drag.did = true; pump('drag'); if (drag) root.dataset.pump = 'pull'; }
    } else if (drag.kind === 'grind') {
      const cx = r.left + MORTAR.x / 100 * r.width, cy = r.top + MORTAR.y / 100 * r.height, dx = e.clientX - cx, dy = e.clientY - cy;
      if (Math.hypot(dx, dy) < 6) return;
      const a = Math.atan2(dy * 1.6, dx);
      if (drag.last !== null) {
        let da = a - drag.last; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
        const run = Math.hypot(e.clientX - drag.px, e.clientY - drag.py) / Math.max(18, r.width * .03);   // 小圈、亂畫也算：取轉角和路程較大者
        drag.acc += Math.max(Math.abs(da), run); orbit = a;
        if (Math.random() < .25) chips('.lk-dust', MORTAR.x, MORTAR.y - 1, 1, '#f7f5ee');
        if (Math.random() < .12) noise(.18, 260, .08, .8);
        drag.did = true; grindTo(drag.acc, 'drag');
        if (!drag) return;                               // 磨完了，拖動已結束
      }
      drag.last = a; drag.px = e.clientX; drag.py = e.clientY;
    } else if (drag.kind === 'brush') {
      const p = toPct(e.clientX, e.clientY);
      p.x = Math.max(1, Math.min(99, p.x)); p.y = Math.max(4, Math.min(99, p.y));
      brush.style.setProperty('--x', `${p.x.toFixed(2)}%`); brush.style.setProperty('--y', `${p.y.toFixed(2)}%`); brush.classList.add('is-moving');
      const near = p.x > WALL.l - BRUSH_R && p.y > WALL.t - BRUSH_R, d = drag;   // 刷出牆邊也算，只擦牆內
      if (near && d.last) { d.did = true; stroke(d.last.x, d.last.y, p.x, p.y); if (Math.random() < .15) noise(.2, 1700, .07, .8); }
      d.last = near ? p : null;
    }
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag(); if (!d.moved) return;           // 沒移動：當作點擊，交給 click
    suppressUntil = Date.now() + 600;
    render();
    if (e.type !== 'pointerup' || finished() || d.did) return;
    research.action('drop', 'miss'); miss();
    tell(d.kind === 'pump' ? (d.armed ? '要再往右推回去，才鼓到風喔。' : '按住木柄，往左拉遠一點喔。') : d.kind === 'grind' ? '繞着石臼畫一個大圈喔。' : '點一下灰牆就能刷喔。');
  }
  function tapTool(i) {
    if (!active(i)) return;
    if (i === 0) { hit('tap'); return; }
    if (i === 1) { busy = true; render(); swing(root, 'is-pumping', 420); noise(.35, 300, .1, .7); later(() => { busy = false; pump('tap'); render(); }, reducedMotion ? 60 : 380); return; }
    if (i === 2) {
      busy = true; render(); const from = orbit, t0 = view.performance.now(), dur = reducedMotion ? 80 : 700, base = grindAcc;
      const tick = now => {
        if (dead) return;
        const k = Math.min(1, (now - t0) / dur); orbit = from + TAU * k; placePestle();
        if (k > .3 && k < .32) chips('.lk-dust', MORTAR.x, MORTAR.y - 1, 3, '#f7f5ee');
        stage.style.setProperty('--grind', Math.min(1, (base + REV * k) / (REV * STEPS[2].need)).toFixed(3));
        if (k < 1) raf = view.requestAnimationFrame(tick);
        else { raf = 0; busy = false; grindTo(Math.floor(base / REV + 1.0001) * REV, 'tap'); render(); }
      };
      noise(.6, 260, .1, .8); poke(); raf = view.requestAnimationFrame(tick); return;
    }
    band(nextBand());
  }

  // 7. 圖片
  async function load(retry = false) {
    const need = i => all(`img[data-lk-need="${i}"]`), images = need(finished() ? 3 : shown), ok = im => im.complete && im.naturalWidth > 0, box = q('.lk-loading'), token = ++loadGen;
    const show = () => { ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); render(); present(); demo(600); later(drawGrime, 30); };
    if (!retry && images.every(ok)) { show(); return; }
    if (retry) research.retry('assets');
    ready = false; box.hidden = false; box.querySelector('span').textContent = '畫卷正在展開…'; q('[data-lk-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => {
      if (dead || token !== loadGen) return;
      research.error('assets');
      box.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-lk-retry]').hidden = false; stage.setAttribute('aria-busy', 'false');
    };
    try {
      if (retry) all('img').filter(im => !ok(im)).forEach(im => { const u = new URL(im.src); u.searchParams.set('retry', String(token)); im.src = u.href; });
      await loadImages(images, {onTimeout: unavailable});
      if (!dead && token === loadGen) show();
    } catch { unavailable(); }
  }

  // 8. 事件
  root.addEventListener('pointerdown', down, opt);
  stage.addEventListener('pointerdown', e => { if (!e.target.closest?.('button,[data-lk-howto]') && e.isPrimary !== false) miss(); }, opt);   // 點到空白處
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && howto) { e.preventDefault(); closeHowto(); } }, opt);
  root.addEventListener('pointermove', move, {...opt, passive: false});
  stage.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, {...opt, passive: false});   // 舞台上滑動不捲頁、不觸發下拉重新整理
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up, opt);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.lk-stage') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) { endDrag(); render(); } }, opt);
  view.addEventListener('blur', () => { endDrag(); render(); }, opt);
  view.addEventListener('resize', () => { if (!dead) drawGrime(); }, opt);
  grimeSrc.addEventListener('load', () => { if (!dead) drawGrime(); }, opt);
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-lk-retry]')) { void load(true); return; }
    if (t.closest('[data-lk-go]')) { closeHowto(); return; }
    if (t.closest('[data-lk-how]')) { openHowto(true); return; }
    if (t.closest('[data-lk-listen]')) { if (!speaking) { research.hint(finished() ? 'game' : `line.${shown}`, 'audio'); void speak({text: LINES[finished() ? 3 : shown]}); } return; }
    if (t.closest('[data-lk-next]')) { goNext(); return; }
    if (t.closest('[data-lk-act]')) { if (ACT[shown]) tapTool(shown); return; }
    const tool = t.closest('[data-lk-tool]');
    if (tool) {
      const i = +tool.dataset.lkTool;
      if (i !== 0 && e.detail !== 0 && Date.now() < suppressUntil) return;   // 拖完補發的 click；e.detail===0 是鍵盤
      tapTool(i); return;
    }
    if (t.closest('[data-lk-wall]') && active(3)) {
      if (e.detail !== 0 && Date.now() < suppressUntil) return;
      band(e.detail === 0 ? nextBand() : bandAt(toPct(e.clientX, e.clientY).x)); return;
    }
  }, opt);

  render();
  tell(finished() ? KNOWLEDGE : '');
  void load();
  progress();

  // 9. 返回
  return {
    showSolution() {
      if (dead || solved) return;
      endDrag(); research.hint('game', 'reveal'); solved = true; howto = false; stopIdle(); root.classList.remove('is-help');
      if (raf) { view.cancelAnimationFrame(raf); raf = 0; }
      busy = false; zoom = -1; shown = 3; render(); tell(`看看答案：${KNOWLEDGE}`);
    },
    reset() {
      if (dead || readOnly) return;
      endDrag(); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear(); idleTimer = 0;
      if (raf) { view.cancelAnimationFrame(raf); raf = 0; }
      step = 0; part = 0; shown = 0; zoom = -1; grindAcc = 0; orbit = -Math.PI / 2; busy = false;
      done = false; reported = false; solved = false; speaking = false; speakGen++; misses = 0; howto = true; root.classList.remove('is-help', 'is-demo');
      painted.clear(); strokes.length = 0;
      render(); tell(''); onState?.(state()); progress(); void load(); drawGrime();
    },
    destroy() {
      if (dead) return;
      endDrag(); dead = true; loadGen++; speakGen++; abort.abort();
      if (raf) view.cancelAnimationFrame(raf);
      timers.forEach(id => view.clearTimeout(id)); timers.clear();
      try { void audioContext?.close().catch(() => {}); } catch {}
      root.remove();
    }
  };
}
