// poem-games/rice-sweat.mjs：《憫農（其二）》「一滴汗，一粒米」。
// 一步一句詩：① 中午幫農夫鋤三下（鋤禾日當午）② 鏡頭推到農夫臉上，點汗珠，汗珠滴進泥土（汗滴禾下土）
// ③ 米粒寶寶一粒一粒跳出飯碗，身上只寫拼音，看拼音（想聽就點小喇叭）直接分進「翹舌碗」或「平舌碗」（誰知盤中飧）④ 把桌上掉下的米粒放回小女孩的飯碗（粒粒皆辛苦）。
// 每放對一粒，那個碗裏的米堆就高一點（SVG 畫的米堆）；全部放好，碗裏堆得滿滿的。
// 拖動和「先點米粒、再點碗」都可以；汗珠可以點，也可以拖。
// 不會自動唸單字：只有做完一句時唸整句，或小朋友自己點「聽」的按鈕才出聲。開頭有「怎麼玩」卡片，每步開始和停下 5 秒有手指示範。
import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;

export const RICE_SWEAT = Object.freeze({
  title: '一滴汗，一粒米',
  slug: 'min-nong',
  art: Object.freeze({
    scenes: Object.freeze(['min-nong/scene-1.webp', 'min-nong/scene-2.webp', 'min-nong/scene-3.webp', 'min-nong/scene-4.webp']),
    drop: 'min-nong/game/sweat-drop.webp',
    grain: 'min-nong/game/grain-v2.webp',
    happy: 'min-nong/game/grain-happy-v2.webp',
    bowlQiao: 'min-nong/game/bowl-blue.webp',
    bowlPing: 'min-nong/game/bowl-brown.webp'
  }),
  // 與 poems-round3.json 的 text+punctuation 逐字一致 → 播教育局真人朗讀
  lines: Object.freeze(['鋤禾日當午，', '汗滴禾下土。', '誰知盤中飧，', '粒粒皆辛苦？']),
  // 第一步：鋤三下，每一下在泥土上留下一道翻開的土（x,y 是舞台 %；第三下念整句）
  furrows: Object.freeze([{x: 61.5, y: 93, r: -4}, {x: 70.5, y: 88.5, r: 3}, {x: 54, y: 94, r: -7}]),
  // 第二步：三顆汗珠
  drops: Object.freeze([
    {id: 'a', x: 43, y: 11},
    {id: 'b', x: 33, y: 31},
    {id: 'c', x: 59, y: 29}
  ]),
  // 第三步：米粒寶寶（照原來「米粒回碗」的字；只留三粒，少重複）
  bowls: Object.freeze([
    {id: 'qiao', label: '翹舌', sub: 'zh ch sh', aria: '翹舌碗：zh ch sh', x: 61, y: 82},
    {id: 'ping', label: '平舌', sub: 'z c s', aria: '平舌碗：z c s', x: 84, y: 82}
  ]),
  grains: Object.freeze([
    {id: 'zhi', char: '知', pinyin: 'zhī', word: '誰知', target: 'qiao'},
    {id: 'sun', char: '飧', pinyin: 'sūn', word: '盤中飧', target: 'ping'},
    {id: 'zhong', char: '中', pinyin: 'zhōng', word: '盤中', target: 'qiao'}
  ]),
  // 第四步：桌上掉下的三粒米（都在飯碗下面的桌上，不碰碗）
  spilled: Object.freeze([
    {id: 'p1', x: 36, y: 92, r: -64},
    {id: 'p2', x: 53, y: 92, r: 58},
    {id: 'p3', x: 75, y: 89, r: -40}
  ]),
  knowledge: '碗裏的每一粒米，都是農夫的一滴汗喔。'
});

const C = RICE_SWEAT, STEPS = 4, HOES = 3, KNOWLEDGE = C.knowledge;
const HOE = {x: 58, y: 77, w: 18}, FACE = {x: 50, y: 24}, CHIN = {x: 43, y: 53}, SOIL = {x: 43, y: 90}, STAND = {x: 43, y: 45};
// 第四步的飯碗＝畫裏小女孩面前的青花碗（碗口中心 40.3%, 70.6%，寬 18%）；按鈕蓋住整個碗，米堆畫在碗口上。
const BOWL4 = {x: 40.3, y: 73, w: 21}, RIM4 = {x: 40.3, y: 70.6, w: 18.4};
const RY_BOWL = 9, RY_BOWL4 = 17;
// 每步一句：動詞開頭、說出畫面上的東西（≤16 字）。
const TASKS = ['點農夫的鋤頭，鋤三下', '點汗珠，讓汗滴進土裏', '把米粒拖進翹舌碗或平舌碗', '把桌上的米粒拖進飯碗'];
const WAYS = ['也可以按「鋤一鋤」。', '一顆一顆點，三顆都滴下去。', '看米粒上的拼音。想聽就點小喇叭。', '也可以先點米粒，再點飯碗。'];
const HOW = [['tap', '點鋤頭，鋤三下'], ['tap', '點汗珠，滴進土裏'], ['drag', '米粒分進翹舌碗、平舌碗'], ['drag', '掉下的米粒放回飯碗']];
// 碗裏的米堆：lv 0–1（0 就不畫），米越多堆越高；碗口寬 100，ry 是碗口橢圓的半高，HEAP_B 是碗口中線。
const HEAP_B = 46;
function heapSvg(lv, ry) {
  if (!(lv > 0)) return '';
  const B = HEAP_B, h = 3 + 33 * Math.min(1, lv) ** 1.3, u = x => (x - 50) / 48;
  const top = x => B - h * Math.pow(Math.max(0, 1 - u(x) ** 2), .75), front = x => B + ry * Math.sqrt(Math.max(0, 1 - u(x) ** 2));
  const pts = []; for (let i = 0; i <= 24; i++) { const x = 2 + i * 4; pts.push(`${x} ${top(x).toFixed(1)}`); }
  let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const grains = [];
  for (let i = 0; i < 110; i++) {
    const x = 6 + rnd() * 88, lo = top(x) + 2, hi = front(x) - 2, k = rnd(), r = rnd(), y = (lo + k * (hi - lo)).toFixed(1), cx = x.toFixed(1);
    if (hi - lo > 1) grains.push(`<ellipse cx="${cx}" cy="${y}" rx="2.6" ry="1.25" transform="rotate(${Math.round(r * 160 - 80)} ${cx} ${y})"/>`);
  }
  return `<svg viewBox="0 0 100 ${B + ry + 1}" aria-hidden="true" focusable="false"><path d="M${pts.join(' L')} A48 ${ry} 0 0 1 2 ${B}Z" fill="#f1e7d1" stroke="#c9b48c" stroke-width=".9"/><ellipse cx="40" cy="${(B - h * .55).toFixed(1)}" rx="20" ry="${(h * .25).toFixed(1)}" fill="#fffef8" opacity=".75"/><g fill="#fffdf7" stroke="#cbb791" stroke-width=".45">${grains.join('')}</g><path d="M4 ${B + 1} A46 ${ry - 1} 0 0 0 96 ${B + 1}" fill="none" stroke="#c9b48c" stroke-width="1" opacity=".55"/></svg>`;
}
const ICON = {
  tap: '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="13" cy="9" r="6" fill="none" stroke="#d99a3e" stroke-width="2"/><path d="M11 9v11l-3-2.6c-1.2-1-2.9.4-2 1.8L11 28h11l2.4-8.5c.4-1.4-.4-2.5-1.8-2.5H16V9a2.5 2.5 0 0 0-5 0z" fill="#fff6e3" stroke="#6b4a22" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  drag: '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M18 6h11m0 0-3.5-3.5M29 6l-3.5 3.5" fill="none" stroke="#d99a3e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 11v10l-3-2.6c-1.2-1-2.9.4-2 1.8L9 29h11l2.4-8.5c.4-1.4-.4-2.5-1.8-2.5H14v-7a2.5 2.5 0 0 0-5 0z" fill="#fff6e3" stroke="#6b4a22" stroke-width="1.8" stroke-linejoin="round"/></svg>'
};
const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#3f6aa8"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="#3f6aa8" stroke-width="2" stroke-linecap="round"/></svg>';
const FINGER = '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M15 6v21l-5-4.5c-2-1.7-4.8.6-3.3 2.9L16 44h18l4-14c.7-2.3-.7-4.2-3-4.2H22V6a3.5 3.5 0 0 0-7 0z" fill="#fffaf0" stroke="#5a3c18" stroke-width="2.4" stroke-linejoin="round"/></svg>';

// 鋤過的地：一道翻開的深色泥土，上面堆着幾塊土塊。
const FURROW = '<svg viewBox="0 0 100 40" aria-hidden="true" focusable="false"><path d="M4 25C18 13 40 11 52 14s36 1 44 11c-12 10-40 13-56 11S12 33 4 25z" fill="#5a3d22" opacity=".88"/><path d="M12 24c20-6 56-6 76 0" fill="none" stroke="#3b2713" stroke-width="3" stroke-linecap="round"/><g fill="#8a6640" stroke="#5a3d22" stroke-width=".8"><ellipse cx="18" cy="15" rx="6" ry="4"/><ellipse cx="35" cy="10" rx="5" ry="3.5"/><ellipse cx="61" cy="11" rx="6.5" ry="4"/><ellipse cx="81" cy="15" rx="5" ry="3.5"/></g><g fill="#b08a5e"><ellipse cx="47" cy="9" rx="3.5" ry="2.5"/><ellipse cx="72" cy="9" rx="3" ry="2.2"/></g></svg>';
const SWISH = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M92 6C80 30 66 60 46 92" pathLength="100" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/><path d="M80 4C70 26 58 52 40 82" pathLength="100" fill="none" stroke="#fffaf0" stroke-width="3.5" stroke-linecap="round" opacity=".7"/></svg>';
const CLODS = [[-5.5, -6], [-3, -9], [0, -10.5], [3.2, -8.5], [5.8, -5.5], [-1.5, -7]];

export function mountRiceSweat(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView;
  const abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});

  // 1. 狀態
  let step = 0, hoe = 0;
  const drops = new Set(), sorted = new Set(), picked = new Set();
  const init = initialState && typeof initialState === 'object' ? initialState : {};
  const fillAll = () => { step = STEPS; hoe = HOES; C.drops.forEach(d => drops.add(d.id)); C.grains.forEach(g => sorted.add(g.id)); C.spilled.forEach(p => picked.add(p.id)); };
  if (readOnly || init.gameCompleted === true) fillAll();
  else if (init.version === 1 && Number.isInteger(init.step) && init.step >= 0 && init.step < STEPS) {
    step = init.step;
    if (step >= 1) hoe = HOES; else if (Number.isInteger(init.hoe)) hoe = Math.max(0, Math.min(HOES - 1, init.hoe));
    const take = (list, set, src, max) => { if (Array.isArray(src)) src.slice(0, list.length).forEach(id => { if (list.some(x => x.id === id) && set.size < max) set.add(id); }); };
    if (step >= 2) C.drops.forEach(d => drops.add(d.id)); else if (step === 1) take(C.drops, drops, init.drops, C.drops.length - 1);
    if (step >= 3) C.grains.forEach(g => sorted.add(g.id)); else if (step === 2) take(C.grains, sorted, init.sorted, C.grains.length - 1);
    if (step === 3) take(C.spilled, picked, init.picked, C.spilled.length - 1);
  }
  let done = step === STEPS, reported = done, dead = false, ready = false, solved = false, busy = false;
  let selected = null, drag = null, suppressUntil = 0, loadGen = 0, speakGen = 0, audioContext = null, idleId = 0, scene = done ? 3 : step;
  // 「怎麼玩」卡片：全新開始時先打開，按「開始」才可以玩。wrongs：這一步錯了幾次，兩次就亮出答案。
  let howOpen = !done && !readOnly && step === 0 && hoe === 0, wrongs = 0, helpOn = false, demoAnim = null;
  const demoTimers = new Set();
  const research = createProcessResearch(onResearch, {prefix: 'game.ricesweat', alive: () => !dead});

  // 2. DOM
  const root = doc.createElement('section');
  root.className = 'poem-rice-sweat';
  root.setAttribute('aria-label', '一滴汗，一粒米');
  root.innerHTML = `<div class="rs-layout">
   <header class="rs-head"><p class="rs-instruction"></p><span class="rs-progress"></span><button type="button" class="rs-how-btn" data-rs-how>怎麼玩？</button></header>
   <div class="rs-stage" aria-busy="true">
    <div class="rs-cam">
     ${C.art.scenes.map((s, i) => `<img class="rs-scene" data-rs-scene="${i}" src="${file(s)}" width="1600" height="900" alt="${['中午的田裏，農夫彎着腰鋤地', '農夫的臉，額頭和臉上都是汗珠', '小女孩坐在桌前，桌上有一碗熱飯', '爺爺指着碗裏的飯，跟小女孩說話'][i]}" draggable="false">`).join('')}
    </div>
    <div class="rs-layer" data-rs-layer="0">
     <span class="rs-sun" aria-hidden="true"></span>
     ${C.furrows.map((f, i) => `<span class="rs-furrow" data-rs-furrow="${i}" style="--x:${f.x}%;--y:${f.y}%;--r:${f.r}deg" aria-hidden="true">${FURROW}</span>`).join('')}
     <span class="rs-sweat" aria-hidden="true"><img src="${file(C.art.drop)}" width="137" height="220" alt="" draggable="false"></span>
     <button type="button" class="rs-hoe" data-rs-hoe style="--x:${HOE.x}%;--y:${HOE.y}%;--w:${HOE.w}cqi" aria-label="農夫的鋤頭，點一下鋤地"></button>
     <span class="rs-dust" aria-hidden="true"></span>
     <span class="rs-swish" aria-hidden="true">${SWISH}</span>
     <span class="rs-clods" aria-hidden="true">${CLODS.map(([dx, dy], i) => `<i style="--dx:${dx}cqi;--dy:${dy}cqi;--d:${i * 20}ms"></i>`).join('')}</span>
     <span class="rs-meter" aria-hidden="true"><i></i><i></i><i></i><b></b></span>
    </div>
    <div class="rs-layer" data-rs-layer="1">
     ${C.drops.map(d => `<button type="button" class="rs-drop" data-rs-drop="${d.id}" style="--x:${d.x}%;--y:${d.y}%" aria-label="汗珠"><img src="${file(C.art.drop)}" width="137" height="220" alt="" draggable="false"></button>`).join('')}
     <span class="rs-wet" aria-hidden="true"></span><span class="rs-splash" aria-hidden="true"></span>
    </div>
    <div class="rs-layer" data-rs-layer="2">
     ${C.bowls.map(b => `<button type="button" class="rs-bowl" data-rs-bowl="${b.id}" data-mg-target style="--x:${b.x}%;--y:${b.y}%" aria-label="${b.aria}"><img src="${file(b.id === 'qiao' ? C.art.bowlQiao : C.art.bowlPing)}" width="420" height="294" alt="" draggable="false"><span class="rs-heap" style="--k:${HEAP_B / (HEAP_B + RY_BOWL + 1)}"></span><b class="rs-chip">${b.label}<small>${b.sub}</small></b></button>`).join('')}
     <button type="button" class="rs-grain" data-rs-grain style="--x:${STAND.x}%;--y:${STAND.y}%" aria-pressed="false"><img src="${file(C.art.grain)}" width="95" height="240" alt="" draggable="false"><b class="rs-tag"></b></button>
     <button type="button" class="rs-say" data-rs-listen-grain style="--x:${STAND.x}%;--y:${STAND.y}%" aria-label="聽米粒寶寶的字音">${SPEAKER}</button>
    </div>
    <div class="rs-layer" data-rs-layer="3">
     <span class="rs-heap rs-heap4" style="--x:${RIM4.x}%;--y:${RIM4.y}%;--w:${RIM4.w}cqi;--k:${HEAP_B / (HEAP_B + RY_BOWL4 + 1)}"></span>
     <button type="button" class="rs-bowl4" data-rs-bowl4 style="--x:${BOWL4.x}%;--y:${BOWL4.y}%;--w:${BOWL4.w}cqi" aria-label="桌上的飯碗"></button>
     ${C.spilled.map(p => `<button type="button" class="rs-spill" data-rs-spill="${p.id}" style="--x:${p.x}%;--y:${p.y}%;--r:${p.r}deg" aria-label="桌上的一粒米" aria-pressed="false"><img src="${file(C.art.grain)}" width="95" height="240" alt="" draggable="false"></button>`).join('')}
    </div>
    <div class="rs-loading" role="status"><span>田邊的小路正在打開…</span><button type="button" data-rs-retry hidden>再試一次</button></div>
    <span class="rs-finger" aria-hidden="true">${FINGER}<img src="${file(C.art.grain)}" width="95" height="240" alt="" draggable="false"></span>
    <div class="rs-how" role="dialog" aria-label="怎麼玩" hidden><div class="rs-how-card">
     <h3 class="rs-how-title">怎麼玩</h3>
     <ol class="rs-how-steps">${HOW.map(([icon, text], i) => `<li><span class="rs-how-n">${i + 1}</span>${ICON[icon]}<span>${text}</span></li>`).join('')}</ol>
     <button type="button" class="rs-how-go" data-rs-start>開始</button>
    </div></div>
   </div>
   <div class="rs-side">
    <p class="rs-verse" lang="zh-Hant"></p>
    <div class="rs-actions">
     <button type="button" class="rs-act" data-rs-act>鋤一鋤</button>
     <button type="button" class="rs-listen" data-rs-listen>聽這句詩</button>
    </div>
    <p class="rs-way"></p>
    <div class="rs-summary" hidden><b>粒粒皆辛苦</b><p>${KNOWLEDGE}</p><ol>${C.lines.map(l => `<li>${l}</li>`).join('')}</ol></div>
    <p class="rs-feedback" role="status" aria-live="polite"></p>
   </div></div>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], stage = q('.rs-stage');
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const tell = text => { if (!dead) q('.rs-feedback').textContent = text; };
  const state = () => ({version: 1, step, hoe, drops: [...drops], sorted: [...sorted], picked: [...picked]});
  const save = () => { if (!readOnly && !solved && !dead) onState?.(state()); };
  const finished = () => done || solved || readOnly;
  const live = () => !dead && ready && !busy && !howOpen && !finished();
  const progress = () => onProgress?.({completed: finished() ? STEPS : step, total: STEPS});
  const current = () => C.grains.find(g => !sorted.has(g.id)) || null;
  const motion = ms => (reducedMotion ? Math.min(ms, 120) : ms);
  if (reducedMotion) root.classList.add('is-reduced');

  // 3. render
  let verseShown = -1;
  function render() {
    const had = root.contains(doc.activeElement) ? doc.activeElement : null, fin = finished(), s = fin ? STEPS : step, ok = live();
    root.classList.toggle('is-done', fin);
    root.classList.toggle('is-card', howOpen && !fin);
    q('.rs-how').hidden = !howOpen || fin;
    q('[data-rs-how]').hidden = fin;
    all('[data-rs-layer]').forEach(el => { el.inert = howOpen && !fin; });
    root.dataset.step = String(s);
    all('[data-rs-scene]').forEach(img => img.classList.toggle('is-on', Number(img.dataset.rsScene) === scene));
    all('[data-rs-layer]').forEach(el => { el.hidden = Number(el.dataset.rsLayer) !== (fin ? 3 : scene); });
    q('.rs-instruction').textContent = fin ? '一粒米也不浪費，做得好！' : TASKS[Math.min(scene, 3)];
    q('.rs-way').textContent = fin ? '' : WAYS[Math.min(scene, 3)];
    const chip = q('.rs-progress');
    const n = fin ? STEPS : Math.min(scene + 1, STEPS);
    chip.textContent = `${n} / ${STEPS}`;
    chip.setAttribute('aria-label', `第 ${n} 步，共 ${STEPS} 步`);
    const vi = fin ? 3 : Math.min(scene, 3);
    if (vi !== verseShown) { verseShown = vi; q('.rs-verse').textContent = C.lines[vi]; }
    // 第一步
    q('[data-rs-hoe]').disabled = !(ok && step === 0);
    const act = q('[data-rs-act]');
    act.hidden = fin || step !== 0; act.disabled = !(ok && step === 0);
    root.style.setProperty('--hoe', String(hoe));
    all('[data-rs-furrow]').forEach(el => el.classList.toggle('is-on', Number(el.dataset.rsFurrow) < hoe));
    all('.rs-meter i').forEach((el, i) => el.classList.toggle('is-on', i < hoe));
    q('.rs-meter b').textContent = `${hoe}/${HOES}`;
    root.classList.toggle('is-sweaty', hoe >= 2);
    // 第二步
    all('[data-rs-drop]').forEach(el => { const on = drops.has(el.dataset.rsDrop) || fin; el.classList.toggle('is-gone', on && !el.classList.contains('is-falling')); el.disabled = !(ok && step === 1) || on; });
    q('.rs-wet').style.setProperty('--n', String(drops.size));
    // 第三步
    const g = fin || step > 2 ? null : current(), grain = q('[data-rs-grain]');
    grain.hidden = !g || step !== 2 || busy;
    if (g && grain.dataset.id !== g.id) { grain.querySelector('.rs-tag').textContent = g.pinyin; grain.setAttribute('aria-label', `米粒寶寶：${g.pinyin}`); grain.dataset.id = g.id; }
    grain.disabled = !(ok && step === 2 && g);
    grain.setAttribute('aria-pressed', String(!!g && selected === g.id));
    const help = helpOn && ok;
    grain.classList.toggle('is-glow', help && step === 2);
    const say = q('[data-rs-listen-grain]');
    say.hidden = grain.hidden; say.disabled = grain.disabled;
    all('[data-rs-bowl]').forEach(el => {
      el.disabled = !(ok && step === 2 && g);
      el.classList.toggle('is-cue', ok && step === 2 && selected === g?.id);
      el.classList.toggle('is-glow', help && step === 2 && el.dataset.rsBowl === g?.target);
      const mine = C.grains.filter(x => x.target === el.dataset.rsBowl);
      setHeap(el.querySelector('.rs-heap'), mine.filter(x => sorted.has(x.id) || fin || step > 2).length, mine.length, RY_BOWL);
    });
    // 第四步
    const firstSpill = C.spilled.find(p => !picked.has(p.id))?.id;
    all('[data-rs-spill]').forEach(el => { const on = picked.has(el.dataset.rsSpill) || fin; el.classList.toggle('is-in', on); el.disabled = !(ok && step === 3) || on; el.setAttribute('aria-pressed', String(selected === el.dataset.rsSpill)); el.classList.toggle('is-glow', help && step === 3 && el.dataset.rsSpill === (selected || firstSpill)); });
    q('[data-rs-bowl4]').disabled = !(ok && step === 3);
    q('[data-rs-bowl4]').classList.toggle('is-cue', ok && step === 3 && !!selected);
    q('[data-rs-bowl4]').classList.toggle('is-glow', help && step === 3);
    setHeap(q('.rs-heap4'), fin ? C.spilled.length : picked.size, C.spilled.length, RY_BOWL4);
    q('.rs-summary').hidden = !fin;
    if (had && (had.disabled || had.closest('[hidden]'))) all('button').find(el => !el.disabled && !el.closest('[hidden]'))?.focus({preventScroll: true});
  }
  // 米堆：數目變了才重畫；變多了就輕輕「沉一沉」（reducedMotion 不動）。
  function setHeap(el, n, total, ry) {
    if (!el || el.dataset.n === String(n)) return;
    const grew = el.dataset.n !== undefined && n > Number(el.dataset.n) && !reducedMotion;
    el.dataset.n = String(n); el.dataset.full = String(n >= total);
    el.innerHTML = heapSvg(total ? n / total : 0, ry);
    el.classList.remove('is-settle');
    if (grew) { void el.offsetWidth; el.classList.add('is-settle'); }
  }
  // 放對的米粒寶寶跳進碗口（只是動畫，不影響答案）。
  function fly(from, bowl) {
    if (reducedMotion || !from || !bowl || typeof stage.animate !== 'function') return;
    const s = stage.getBoundingClientRect(), r = bowl.getBoundingClientRect();
    const a = {x: from.x - s.left, y: from.y - s.top}, b = {x: r.left + r.width / 2 - s.left, y: r.top + r.height * .14 - s.top};
    const img = doc.createElement('img'); img.className = 'rs-fly'; img.alt = ''; img.draggable = false; img.src = file(C.art.happy);
    stage.append(img);
    const T = (p, extra = '') => `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) ${extra}`;
    try {
      img.animate([{transform: T(a), opacity: 1}, {transform: T({x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 36}, 'rotate(25deg)'), opacity: 1, offset: .55}, {transform: T(b, 'scale(.45) rotate(70deg)'), opacity: 0}], {duration: 460, easing: 'ease-in', fill: 'forwards'});
    } catch {}
    later(() => img.remove(), 520);
  }

  // 4. 聲音：新的一條打斷舊的；被打斷回 null（安靜）；false 才提示。
  async function speak(audio, auto = false) {
    if (dead) return null;
    const token = ++speakGen;
    let ok = false, timer;
    try { ok = await Promise.race([Promise.resolve(playAudio?.(audio)), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
    view.clearTimeout(timer); timers.delete(timer);
    if (dead) return null;
    if (ok === false && token === speakGen) { research.error('audio', 'audio_unavailable'); if (!auto) tell('朗讀暫時未能播放，可以先看詩句，稍後再試。'); }
    return ok;
  }
  function tone(freq, delay = 0, dur = .35, vol = .1, type = 'sine') {
    try {
      audioContext ??= new (view.AudioContext || view.webkitAudioContext)();
      if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});
      const c = audioContext, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  }
  const plink = () => { tone(1320, 0, .22, .08); tone(990, .1, .3, .06); };
  const thud = () => tone(150, 0, .18, .14, 'triangle');
  const happy = () => { tone(784, 0, .3); tone(1175, .1, .35); };
  const soft = () => tone(330, 0, .25, .07, 'triangle');

  // 手指示範：每步開始做一次，停下 5 秒再做一次。起點、終點都量真正的按鈕位置。
  const finger = q('.rs-finger');
  function stopDemo() {
    demoTimers.forEach(id => { view.clearTimeout(id); timers.delete(id); }); demoTimers.clear();
    try { demoAnim?.cancel(); } catch {}
    demoAnim = null; finger.classList.remove('is-on', 'is-carry'); root.classList.remove('is-hint');
  }
  function stopIdle() { if (idleId) { view.clearTimeout(idleId); timers.delete(idleId); idleId = 0; } stopDemo(); }
  function demoPlan() {
    const mid = el => {
      if (!el || el.disabled || el.hidden || !el.getClientRects().length) return null;
      const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
      return {x: r.left + r.width / 2 - s.left - stage.clientLeft, y: r.top + r.height / 2 - s.top - stage.clientTop};
    };
    if (step === 0) { const p = mid(q('[data-rs-hoe]')); return p && {from: p, to: p}; }
    if (step === 1) { const p = mid(all('[data-rs-drop]').find(el => !el.disabled)); return p && {from: p, to: p}; }
    // 米粒寶寶剛跳出來時還在彈跳動畫裏，量到的位置會偏；改用它站的 % 座標（和按鈕一樣）。
    const stand = el => el && mid(el) && {x: stage.clientWidth * STAND.x / 100, y: stage.clientHeight * STAND.y / 100};
    if (step === 2) { const g = current(), a = stand(q('[data-rs-grain]')), b = mid(q(`[data-rs-bowl="${g?.target}"]`)); return a && b && {from: a, to: b, carry: true}; }
    if (step === 3) { const a = mid(all('[data-rs-spill]').find(el => !el.disabled)), b = mid(q('[data-rs-bowl4]')); return a && b && {from: a, to: b, carry: true}; }
    return null;
  }
  function playDemo(after) {
    stopDemo();
    const plan = live() && demoPlan();
    if (!plan) { after?.(); return; }
    const at = step, tip = p => `translate(${p.x - 15}px, ${p.y - 3}px)`;
    const end = () => { stopDemo(); if (!dead && live() && step === at) after?.(); };
    const wait = (fn, ms) => { const id = later(() => { demoTimers.delete(id); fn(); }, ms); demoTimers.add(id); };
    root.classList.add('is-hint'); finger.classList.add('is-on'); finger.classList.toggle('is-carry', !!plan.carry);
    finger.style.transform = tip(plan.from);
    if (reducedMotion || typeof finger.animate !== 'function') {
      // 不做動畫：手指停在起點，再跳到終點。
      if (plan.carry) wait(() => { finger.style.transform = tip(plan.to); }, 1100);
      wait(end, plan.carry ? 2200 : 1600);
      return;
    }
    const A = (p, k) => `${tip(p)} scale(${k})`, F = plan.from, T = plan.to;
    const frames = plan.carry
      ? [{opacity: 0, transform: A(F, 1.15)}, {opacity: 1, transform: A(F, 1.15), offset: .14}, {opacity: 1, transform: A(F, .9), offset: .28}, {opacity: 1, transform: A(T, .9), offset: .74}, {opacity: 1, transform: A(T, 1.08), offset: .86}, {opacity: 0, transform: A(T, 1)}]
      : [{opacity: 0, transform: A(F, 1.15)}, {opacity: 1, transform: A(F, 1.1), offset: .18}, {opacity: 1, transform: A(F, .86), offset: .34}, {opacity: 1, transform: A(F, 1.08), offset: .5}, {opacity: 1, transform: A(F, .86), offset: .66}, {opacity: 1, transform: A(F, 1), offset: .82}, {opacity: 0, transform: A(F, 1)}];
    demoAnim = finger.animate(frames, {duration: plan.carry ? 2600 : 2000, easing: 'ease-in-out', fill: 'forwards'});
    wait(end, plan.carry ? 2650 : 2050);
  }
  function armIdle() {
    stopIdle();
    if (!live()) return;
    const at = step;
    idleId = later(() => { idleId = 0; if (!live() || step !== at) return; research.hint(`step.${at + 1}`, 'demo'); playDemo(() => armIdle()); }, 5000);
  }
  // 錯兩次：亮出正確的米粒和碗，說清楚怎樣做。
  function miss() {
    wrongs++;
    if (wrongs < 2 || !live()) return;
    helpOn = true; render();
    if (step === 2) { const g = current(); if (g) tell(`${g.pinyin} 是${g.target === 'qiao' ? '翹舌音，放進翹舌碗' : '平舌音，放進平舌碗'}。`); }
    else if (step === 3) tell('把發亮的米粒拖進桌上的飯碗。');
  }
  const clearHelp = () => { wrongs = 0; helpOn = false; };
  function openHow() {
    if (dead || finished()) return;
    endDrag(); stopIdle(); selected = null; howOpen = true; render();
    q('[data-rs-start]').focus({preventScroll: true});
  }
  function closeHow() {
    if (!howOpen) return;
    howOpen = false; render();
    if (live()) playDemo(() => armIdle());
  }

  // 5. 玩法
  async function finishLine(i, next) {
    busy = true; stopIdle(); render();
    const ok = await speak({text: C.lines[i]}, true);
    if (dead) return;
    if (ok === null) { /* 被打斷，照樣往下走 */ }
    later(next, motion(600));
  }
  function goScene(n, zoom) {
    busy = true; selected = null; stopIdle();
    if (zoom && !reducedMotion) {
      const s1 = q('[data-rs-scene="0"]'); s1.style.setProperty('--ox', `${FACE.x}%`); s1.style.setProperty('--oy', `${FACE.y}%`); s1.classList.add('is-zoom');
      root.classList.add('is-moving');
      later(() => { scene = n; render(); }, 1150);
      later(() => { s1.classList.remove('is-zoom'); root.classList.remove('is-moving'); arrive(); }, 2000);
      return;
    }
    root.classList.add('is-moving');
    scene = n; render();
    later(() => { root.classList.remove('is-moving'); arrive(); }, motion(800));
  }
  function arrive() {
    busy = false; clearHelp(); render();
    research.present(`step.${step + 1}`, {position: step + 1, total: STEPS});
    if (step === 2) presentGrain();
    if (live()) playDemo(() => armIdle());
  }
  function doHoe(src) {
    if (!live() || step !== 0 || hoe >= HOES) return;
    hoe++; research.action('hoe', `hit.${hoe}`); thud();
    // 鋤下去：白色揮動線、土塊飛起、塵土；翻開的土留在地上（render 按 hoe 畫）。
    const f = C.furrows[hoe - 1]; root.style.setProperty('--fx', `${f.x}%`); root.style.setProperty('--fy', `${f.y}%`);
    for (const el of [q('.rs-dust'), q('.rs-swish'), q('.rs-clods')]) { el.classList.remove('is-on'); void el.offsetWidth; el.classList.add('is-on'); }
    root.classList.remove('is-swing'); void root.offsetWidth; root.classList.add('is-swing');
    if (hoe < HOES) {
      if (hoe === 2) root.classList.add('is-noon');
      tell(hoe === 1 ? '鋤了一下，泥土翻開了！再鋤兩下。' : '太陽在頭頂，好熱！再鋤一下。');
      render(); save(); armIdle();
      return;
    }
    step = 1; render(); save(); progress();
    tell('鋤好了！農夫熱得滿頭大汗……');
    void finishLine(0, () => goScene(1, true));
  }
  function dropSweat(id) {
    if (!live() || step !== 1 || drops.has(id)) return;
    const d = C.drops.find(x => x.id === id); if (!d) return;
    drops.add(id); research.action('sweat', `drop.${id}`); stopIdle();
    const el = q(`[data-rs-drop="${id}"]`);
    el.disabled = true; el.classList.add('is-falling');
    el.style.setProperty('--cx', `${CHIN.x}%`); el.style.setProperty('--cy', `${CHIN.y}%`); el.style.setProperty('--sx', `${SOIL.x}%`); el.style.setProperty('--sy', `${SOIL.y}%`);
    const last = drops.size === C.drops.length;
    if (last) { step = 2; busy = true; }
    save(); if (last) progress();
    tell(last ? '汗珠一滴一滴，都滴進了禾苗下的泥土。' : '汗珠滑下臉，滴進泥土裏。');
    later(() => {
      const sp = q('.rs-splash'); sp.classList.remove('is-on'); void sp.offsetWidth; sp.classList.add('is-on'); plink();
      el.classList.remove('is-falling'); render();
      if (last) void finishLine(1, () => goScene(2));
      else armIdle();
    }, motion(1500));
    render();
  }
  function presentGrain() {
    const g = current(); if (!g || dead) return;
    const el = q('[data-rs-grain]'); el.classList.remove('is-hop', 'is-no'); void el.offsetWidth; el.classList.add('is-hop');
    research.present(`grain.${g.id}`, {position: sorted.size + 1, total: C.grains.length});
    tell(`米粒寶寶跳出來了：${g.pinyin}。`);
  }
  function sendGrain(bowlId, from) {
    const g = current();
    if (!live() || step !== 2 || !g) return;
    const b = C.bowls.find(x => x.id === bowlId); if (!b) return;
    selected = null;
    const right = g.target === bowlId;
    research.answer(`grain.${g.id}`, `bowl.${bowlId}`, right);
    const el = q('[data-rs-grain]');
    if (!right) {
      soft(); el.classList.remove('is-no', 'is-hop'); void el.offsetWidth; el.classList.add('is-no');
      tell(`米粒寶寶搖搖頭：「我不住這個碗喔。」再看看拼音 ${g.pinyin}。`);
      render(); armIdle(); miss();
      return;
    }
    if (!from) { const r = el.getBoundingClientRect(); from = {x: r.left + r.width / 2, y: r.top + r.height * .3}; }
    fly(from, q(`[data-rs-bowl="${bowlId}"]`));
    sorted.add(g.id); happy(); clearHelp();
    tell(`${g.pinyin}，${g.target === 'qiao' ? '舌尖翹起來，是翹舌音' : '舌頭平平的，是平舌音'}！`);
    if (sorted.size === C.grains.length) {
      step = 3; render(); save(); progress();
      tell('米粒都分好了！兩個碗都裝得滿滿的。');
      void finishLine(2, () => goScene(3));
      return;
    }
    busy = true; render(); save();
    later(() => { busy = false; render(); presentGrain(); armIdle(); }, motion(900));
  }
  function pickGrain(id) {
    if (!live() || step !== 3 || picked.has(id)) return;
    const p = C.spilled.find(x => x.id === id); if (!p) return;
    picked.add(id); selected = null; research.answer(`spill.${id}`, 'bowl', true); happy();
    const last = picked.size === C.spilled.length;
    clearHelp();
    if (!last) { render(); save(); armIdle(); tell('撿起一粒米，放回碗裏，碗裏的飯多了一點。'); return; }
    busy = true; render(); save();
    tell('一粒米也沒有浪費，飯碗滿滿的！');
    later(() => void finishLine(3, complete), motion(900));
  }
  function complete() {
    busy = false; step = STEPS; done = true; scene = 3; stopIdle();
    render(); save(); progress(); tell('');
    if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
  }
  function choose(kind, id) {
    if (!live()) return;
    selected = selected === id ? null : id;
    research.action(`${kind}.${id}`, selected ? 'select' : 'deselect', 'option_selected');
    render(); armIdle();
    if (kind === 'grain') tell(selected ? '再點翹舌碗或平舌碗。' : '');
    else tell(selected ? '再點桌上的飯碗。' : '');
  }

  // 6. 拖放：米粒（第三、四步）和汗珠（第二步，往下拖）
  const box = el => el.getBoundingClientRect();
  // 放得不準也算：碗四周多 40px；兩個碗都碰到就選比較近的。
  const inside = (el, x, y, pad = 40) => { const r = box(el); return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; };
  const nearest = (list, x, y) => list.filter(t => inside(t, x, y)).map(t => { const r = box(t); return {t, d: Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y)}; }).sort((a, b) => a.d - b.d)[0]?.t || null;
  const targetsFor = d => (d.kind === 'grain' ? all('[data-rs-bowl]') : d.kind === 'spill' ? [q('[data-rs-bowl4]')] : []);
  function endDrag() {
    const d = drag; drag = null; if (!d) return null;
    d.ghost?.remove(); d.el.classList.remove('is-source'); all('.is-over').forEach(el => el.classList.remove('is-over'));
    try { d.el.releasePointerCapture(d.id); } catch {}
    return d;
  }
  function down(e) {
    stopIdle();
    const el = e.target.closest?.('[data-rs-grain],[data-rs-spill],[data-rs-drop]');
    if (!el || drag || el.disabled || e.button > 0 || e.isPrimary === false || !live()) return;
    const kind = el.matches('[data-rs-grain]') ? 'grain' : el.matches('[data-rs-spill]') ? 'spill' : 'drop';
    drag = {id: e.pointerId, el, kind, key: kind === 'grain' ? current()?.id : el.dataset.rsSpill || el.dataset.rsDrop, x: e.clientX, y: e.clientY, moved: false, ghost: null};
    try { el.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (drag.kind === 'drop') { drag.moved = true; return; }
    if (!drag.moved) {
      drag.moved = true; drag.el.classList.add('is-source');
      const ghost = doc.createElement('div'); ghost.className = 'rs-ghost'; ghost.setAttribute('aria-hidden', 'true');
      const r = box(drag.el.querySelector('img')); ghost.style.width = `${r.width}px`; ghost.style.height = `${r.height}px`;
      ghost.innerHTML = `<img src="${file(C.art.grain)}" alt="" draggable="false">${drag.kind === 'grain' ? `<b>${current()?.pinyin || ''}</b>` : ''}`;
      root.append(ghost); drag.ghost = ghost;
    }
    drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
    const over = nearest(targetsFor(drag), e.clientX, e.clientY);
    targetsFor(drag).forEach(t => t.classList.toggle('is-over', t === over));
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag(); if (!d.moved) return;
    suppressUntil = Date.now() + 600;
    if (e.type !== 'pointerup') return;
    if (d.kind === 'drop') { dropSweat(d.key); return; }
    const hit = nearest(targetsFor(d), e.clientX, e.clientY);
    if (!hit) { research.action('drop', 'miss'); tell(d.kind === 'grain' ? '放進翹舌碗或平舌碗就可以了。' : '放進桌上的飯碗就可以了。'); armIdle(); miss(); return; }
    if (d.kind === 'grain') sendGrain(hit.dataset.rsBowl, {x: e.clientX, y: e.clientY}); else pickGrain(d.key);
  }

  // 7. 圖片
  async function load(retry = false) {
    const images = all('img'), ok = img => img.complete && img.naturalWidth > 0, wait = q('.rs-loading'), token = ++loadGen;
    const show = () => { ready = true; wait.hidden = true; stage.setAttribute('aria-busy', 'false'); render(); if (!finished()) arrive(); };
    if (!retry && images.every(ok)) { show(); return; }
    if (retry) research.retry('assets');
    ready = false; wait.hidden = false; wait.querySelector('span').textContent = '田邊的小路正在打開…'; q('[data-rs-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => {
      if (dead || token !== loadGen) return;
      research.error('assets');
      wait.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-rs-retry]').hidden = false; stage.setAttribute('aria-busy', 'false');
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
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.rs-stage') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) endDrag(); }, opt);
  view.addEventListener('blur', () => endDrag(), opt);
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-rs-retry]')) { void load(true); return; }
    if (t.closest('[data-rs-start]')) { closeHow(); return; }
    if (t.closest('[data-rs-how]')) { openHow(); return; }
    if (t.closest('[data-rs-listen-grain]')) { const g = current(); if (g && live() && step === 2) { research.hint('grain', 'audio'); void speak({char: g.char, pinyin: g.pinyin}); armIdle(); } return; }
    if (t.closest('[data-rs-listen]')) { research.hint('verse', 'audio'); void speak({text: C.lines[finished() ? 3 : Math.min(scene, 3)]}); return; }
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    if (t.closest('[data-rs-hoe],[data-rs-act]')) { doHoe(); return; }
    const drop = t.closest('[data-rs-drop]');
    if (drop) { dropSweat(drop.dataset.rsDrop); return; }
    if (t.closest('[data-rs-grain]')) { const g = current(); if (g) choose('grain', g.id); return; }
    const bowl = t.closest('[data-rs-bowl]');
    if (bowl) { sendGrain(bowl.dataset.rsBowl); return; }
    const sp = t.closest('[data-rs-spill]');
    if (sp) { if (selected === sp.dataset.rsSpill) pickGrain(sp.dataset.rsSpill); else choose('spill', sp.dataset.rsSpill); return; }
    if (t.closest('[data-rs-bowl4]')) {
      if (!live() || step !== 3) return;
      const id = selected || C.spilled.find(p => !picked.has(p.id))?.id;
      if (selected) pickGrain(id); else { research.hint('bowl4', 'explanation'); tell('先點桌上的一粒米，再點飯碗。'); miss(); }
    }
  }, opt);
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && howOpen) { e.preventDefault(); closeHow(); return; }
    if (e.key === 'Escape' && selected && live()) { selected = null; render(); tell('放下了。'); }
  }, opt);
  // 點了別處、放開手指以後，重新等 5 秒再示範。
  root.addEventListener('pointerup', () => { later(() => { if (!idleId && !finger.classList.contains('is-on') && !drag && live()) armIdle(); }, 0); }, opt);

  render();
  if (!finished() && hoe >= 2 && step === 0) root.classList.add('is-noon');
  void load();
  progress();

  // 9. 返回
  return {
    showSolution() {
      if (dead || solved) return;
      endDrag(); research.hint('game', 'reveal'); solved = true; selected = null; stopIdle(); howOpen = false; clearHelp();
      timers.forEach(id => view.clearTimeout(id)); timers.clear(); busy = false; scene = 3;
      fillAll(); render(); tell('看看答案：米粒都回到碗裏，飯碗滿滿的。');
    },
    reset() {
      if (dead || readOnly) return;
      endDrag(); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear(); idleId = 0;
      step = 0; hoe = 0; drops.clear(); sorted.clear(); picked.clear(); scene = 0; verseShown = -1;
      done = false; reported = false; solved = false; busy = false; selected = null; speakGen++; stopDemo(); clearHelp(); howOpen = true;
      root.classList.remove('is-noon', 'is-hint', 'is-moving', 'is-swing');
      for (const el of all('.rs-dust,.rs-swish,.rs-clods')) el.classList.remove('is-on');
      render(); tell(''); onState?.(state()); progress(); void load();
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
