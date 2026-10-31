// poem-games/study-desk.mjs：熟讀精思「讀書三到」。六步，每步一句，在本詩自己的畫上做朱熹說的事：
// 擦桌擺書（整頓几案）→ 跟着亮字點（眼到）→ 改正小青念錯的句子（口到：誤、少、多、倒）→
// 多誦數遍、其義自見 → 趕走蝴蝶蟋蟀（心到）→ 點心口，眼和口一起亮（心到最急）。
import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

const SLUG = 'shu-du-jing-si';
const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
const KNOWLEDGE = '三到之中心到最急：心到了，眼和口自然也到了。';
const freeze = o => { Object.values(o).forEach(v => { if (v && typeof v === 'object') freeze(v); }); return Object.freeze(o); };
// 與 poems-round3.json 的 text+punctuation 逐字相同 → 播教育局真人朗讀。
const LINES = ['凡讀書，須整頓几案，令潔淨端正，將書冊齊整頓放，', '正身體，對書冊，詳緩看字，仔細分明讀之。',
  '須要讀得字字響亮，不可誤一字，不可少一字，不可多一字，不可倒一字，', '不可牽強暗記，只是要多誦數遍，自然上口，久遠不忘。',
  '古人云：「讀書千遍，其義自見。」謂讀得熟，則不待解說，自曉其義也。', '余嘗謂，讀書有三到，謂心到、眼到、口到。',
  '心不在此，則眼不看仔細，心眼既不專一，卻只漫浪誦讀，決不能記，記亦不能久也。', '三到之中，心到最急。心既到矣，眼口豈不到乎？'];

export const STUDY_DESK = freeze({
  slug: SLUG, title: '讀書三到', knowledge: KNOWLEDGE,
  art: {desk: `${SLUG}/game/desk.webp`, books: `${SLUG}/game/books.webp`, brush: `${SLUG}/game/brush.webp`, inkstone: `${SLUG}/game/inkstone.webp`,
    butterfly: `${SLUG}/game/butterfly.webp`, cricket: `${SLUG}/game/cricket.webp`},
  scenes: {1: `${SLUG}/scene-1.webp`, 2: `${SLUG}/scene-2.webp`, 3: `${SLUG}/scene-3.webp`, 4: `${SLUG}/scene-4.webp`, 5: `${SLUG}/scene-5.webp`, 7: `${SLUG}/scene-7.webp`, 8: `${SLUG}/scene-8.webp`},
  lines: LINES,
  // 遊戲中不自動念單字：只在一句做完時念整句，或孩子自己按「聽」。
  // 小青念錯的一句：畫面顯示 show；送 TTS 的是 say（「重」換成同音的「眾」，確保念成 zhòng，不靠 phoneme）。
  misread: {show: '不可強牽記，只是要多重數十遍', say: '不可強牽記，只是要多眾數十遍'}
});

const TOTAL = 6, STEPS = ['desk', 'eye', 'edit', 'recite', 'focus', 'heart'];
const STEP_LINE = [0, 1, 2, 3, 6, 7];
const DUST = [[29, 83], [47, 87], [73, 84]];
const PROPS = [
  {id: 'books', label: '書冊', w: 13, x: 10, y: 85, r: -24, tx: 62, ty: 79, tr: 0},
  {id: 'brush', label: '毛筆', w: 16, x: 80, y: 91, r: 28, tx: 37, ty: 89, tr: -3},
  {id: 'inkstone', label: '硯台', w: 10.5, x: 51, y: 94, r: 17, tx: 21, ty: 84, tr: 0}];
const EYE = [...'詳緩看字，仔細分明讀之。'], EYE_KEYS = EYE.map((c, i) => /[，。]/.test(c) ? -1 : i).filter(i => i >= 0), EYE_N = EYE_KEYS.length;
// 眼到分三組亮：詳緩看字／仔細分明／讀之，點三下就看完（不用一個字一個字點十次）。
const EYE_ENDS = [4, 8, EYE_N], eyeEnd = e => EYE_ENDS.find(v => v > e) ?? EYE_N, eyeSnap = e => [0, ...EYE_ENDS].filter(v => v <= e).pop();
const BOOK_TEXT = '不可牽強暗記，只是要多誦數遍';
const FIXES = ['swap', 'gap', 'wrong', 'extra'];
const CRITTERS = [{id: 'butterfly-a', art: 'butterfly', x: 62, y: 22, w: 9, r: -12}, {id: 'cricket', art: 'cricket', x: 56, y: 85, w: 9, r: 0},
  {id: 'butterfly-b', art: 'butterfly', x: 31, y: 46, w: 7.5, r: 16, tint: true}];
const ZOOM = {1: {s: 1.3, cx: 50, cy: 60}, 5: {s: 1.45, cx: 52, cy: 48}};
const FACE = {eye: [53, 44], mouth: [53.5, 49.5], heart: [51.5, 62]}, BADGE = {eye: [-14, -4], mouth: [13, 3], heart: [0, 0]};
const HINT = {swap: '看「強」和「牽」：書上哪個字在前面？把兩個字調換過來。', gap: '看那個空位：書上這裏有一個字，從字盒裏拿來補上。',
  wrong: '書上是「多誦數遍」，小青念成了甚麼？用字盒裏的字換掉它。', extra: '書上是「數遍」，小青多念了一個字，把它拖走。'};
const HINT_TILES = {swap: ['qiang', 'qian'], gap: ['gap', 'tray-an'], wrong: ['zhong', 'tray-song'], extra: ['ten', 'bin']};
// 錯兩次後的一句準確提示。
const EXACT = {swap: '把「強」拖到「牽」上，調換位置。', gap: '把字盒裏的「暗」拖到空位上。', wrong: '把字盒裏的「誦」拖到「重」上。', extra: '把「十」拖到「拿走」上。'};
const TAP_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="13" cy="9" r="6" fill="none" stroke="#e3a548" stroke-width="2"/><path d="M11 22V9.5a2 2 0 0 1 4 0V17l1-.5a2 2 0 0 1 2.6 1l.4.5a2 2 0 0 1 2.6 1l.4.4a2 2 0 0 1 2.4 1.6V25c0 3.5-2.4 6-6 6h-1.6c-2.3 0-3.8-.8-5.2-2.6L8.4 24a2 2 0 0 1 2.6-2.8Z" fill="#fffaf0" stroke="#5a4632" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const DRAG_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 7h14m-4-4 4 4-4 4" fill="none" stroke="#e3a548" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 23V12.5a2 2 0 0 1 4 0V18l1-.5a2 2 0 0 1 2.6 1l.4.5a2 2 0 0 1 2.6 1l.4.4a2 2 0 0 1 2.4 1.6V26c0 3-2.4 5-6 5h-1.6c-2.3 0-3.8-.8-5.2-2.6L8.4 25a2 2 0 0 1 2.6-2.8Z" fill="#fffaf0" stroke="#5a4632" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const HOWTO = [[TAP_ICON, '點一點畫裏發亮的東西'], [DRAG_ICON, '把書、筆、字拖到對的地方'], [TAP_ICON, '做好了，按「下一步」']];
const voice = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const HAND = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 30V9a4 4 0 0 1 8 0v15l2-1a4 4 0 0 1 5 2l1 1a4 4 0 0 1 5 2l1 1a4 4 0 0 1 5 3v8c0 8-5 14-13 14h-3c-5 0-8-2-11-6l-8-11a4 4 0 0 1 6-5Z" fill="#fffaf0" stroke="#5a4632" stroke-width="2.2" stroke-linejoin="round"/></svg>';
function dustSvg(i) {
  let seed = i * 733 + 17; const r = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646, dots = [];
  for (let k = 0; k < 22; k++) { const a = r() * Math.PI * 2, d = Math.pow(r(), .7); dots.push(`<circle cx="${(Math.cos(a) * d * 30).toFixed(1)}" cy="${(Math.sin(a) * d * 11).toFixed(1)}" r="${(1 + r() * 3.2).toFixed(1)}" opacity="${(.25 + r() * .45).toFixed(2)}"/>`); }
  return `<svg viewBox="-40 -18 80 36" aria-hidden="true"><ellipse cx="0" cy="0" rx="34" ry="13" fill="#d9d2c2" opacity=".55"/><ellipse cx="-4" cy="1" rx="22" ry="8" fill="#c9c0ac" opacity=".5"/><g fill="#a89f8c">${dots.join('')}</g></svg>`;
}

/** 讀書三到：整頓几案、眼到、口到、多誦數遍、心到，最後發現心到最急。 */
export function mountStudyDesk(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView;
  const abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});
  const S = STUDY_DESK, art = id => file(S.art[id]), sceneSrc = n => file(S.scenes[n]);

  // 1. 狀態
  const wiped = new Set(), placed = new Set(), fixed = new Set(), shooed = new Set(), hinted = new Set();
  let at = 0, eye = 0, chosen = false, reads = 0, meaning = false, lit = false;
  const fill = i => {
    if (i === 0) { DUST.forEach((_, k) => wiped.add(k)); PROPS.forEach(p => placed.add(p.id)); }
    if (i === 1) eye = EYE_N;
    if (i === 2) FIXES.forEach(f => fixed.add(f));
    if (i === 3) { chosen = true; reads = 3; meaning = true; }
    if (i === 4) CRITTERS.forEach(c => shooed.add(c.id));
    if (i === 5) lit = true;
  };
  const init = initialState && typeof initialState === 'object' ? initialState : {};
  const ints = (v, ok) => Array.isArray(v) ? v.slice(0, 20).filter(ok) : [];
  if (readOnly || init.gameCompleted === true) { for (let i = 0; i < TOTAL; i++) fill(i); at = 5; }
  else if (init.version === 1 && Number.isInteger(init.step)) {
    at = Math.max(0, Math.min(5, init.step));
    for (let i = 0; i < at; i++) fill(i);
    if (at === 0) { ints(init.wiped, k => Number.isInteger(k) && k >= 0 && k < DUST.length).forEach(k => wiped.add(k)); ints(init.placed, id => PROPS.some(p => p.id === id)).forEach(id => placed.add(id)); }
    if (at === 1 && Number.isInteger(init.eye)) eye = eyeSnap(Math.max(0, Math.min(EYE_N, init.eye)));
    if (at === 2) ints(init.fixed, f => FIXES.includes(f)).forEach(f => fixed.add(f));
    if (at === 3) { chosen = init.choice === true; reads = chosen && Number.isInteger(init.reads) ? Math.max(0, Math.min(3, init.reads)) : 0; meaning = reads === 3 && init.meaning === true; }
    if (at === 4) ints(init.shooed, id => CRITTERS.some(c => c.id === id)).forEach(id => shooed.add(id));
  }
  let done = lit, reported = done, dead = false, ready = false, solved = false, busy = false;
  let selected = null, drag = null, suppressUntil = 0, loadGen = 0, speaking = false, speakGen = 0, audioContext = null, eyeWait = false, heartTry = '';
  // 怎麼玩卡：全新開始時先看玩法，按「開始」才可以玩。misses：這一步錯了幾次，錯兩次就亮出答案位置。
  let howto = !readOnly && !done && at === 0 && !wiped.size && !placed.size, howFrom = null, shownStep = -1, misses = 0;
  const research = createProcessResearch(onResearch, {prefix: 'game.study-desk', alive: () => !dead});

  // 2. DOM
  const root = doc.createElement('section');
  root.className = 'poem-study-desk';
  root.setAttribute('aria-label', '讀書三到');
  const sceneImg = (key, need, src, alt) => `<img class="sd-scene" data-sd-scene="${key}" data-sd-need="${need}" src="${src}" width="1600" height="900" alt="${alt}" draggable="false">`;
  const pos = (x, y, w) => `--x:${x}%;--y:${y}%${w ? `;--w:${w}%` : ''}`;
  root.innerHTML = `<div class="sd-layout">
  <header class="sd-head"><p class="sd-instruction"></p><span class="sd-tools"><button type="button" class="sd-howbtn" data-sd-how aria-label="怎麼玩？看玩法">怎麼玩？</button><span class="sd-progress"></span></span></header>
  <div class="sd-stage" aria-busy="true">
   <div class="sd-cam">
    ${sceneImg('desk', '0', art('desk'), '書房裏，小青正在擦空空的書桌，書、筆、硯亂放在桌邊。')}
    ${sceneImg('1', '0', sceneSrc(1), '書桌擦乾淨了，書冊、毛筆和硯台擺得整整齊齊。')}
    ${sceneImg('2', '1', sceneSrc(2), '小青坐正身子，對着書冊仔細看字。')}
    ${sceneImg('3', '2', sceneSrc(3), '小青捧着書大聲朗讀，朱熹在門邊聽。')}
    ${sceneImg('4', '3', sceneSrc(4), '小青捧着書一遍又一遍地讀。')}
    ${sceneImg('5', '3', sceneSrc(5), '書頁亮起來，書裏的意思像山水一樣浮現出來。')}
    ${sceneImg('7', '4', sceneSrc(7), '窗外蝴蝶飛舞，小青托着腮看出窗外，心不在書上。')}
    ${sceneImg('8', '5', sceneSrc(8), '朱熹把手放在小青肩上，小青專心讀書。')}
    <div class="sd-layer" data-sd-layer="0" hidden>
     <button type="button" class="sd-desk" data-sd-desk data-mg-target data-sd-drop="desk" aria-label="書桌：把東西放到這裏"></button>
     ${PROPS.map(p => `<span class="sd-spot" data-sd-spot="${p.id}" style="${pos(p.tx, p.ty, p.w)};--r:${p.tr}deg" aria-hidden="true"><img src="${art(p.id)}" data-sd-need="0" alt="" draggable="false"></span>`).join('')}
     ${PROPS.map(p => `<button type="button" class="sd-prop" data-sd-prop="${p.id}" style="${pos(p.x, p.y, p.w)};--r:${p.r}deg;--tx:${p.tx}%;--ty:${p.ty}%;--tr:${p.tr}deg" aria-label="${p.label}，拖回書桌擺好" aria-pressed="false"><img src="${art(p.id)}" data-sd-need="0" alt="" draggable="false"></button>`).join('')}
     ${DUST.map(([x, y], i) => `<button type="button" class="sd-dust" data-sd-dust="${i}" style="${pos(x, y)}" aria-label="一團灰塵，點一下擦掉">${dustSvg(i)}</button>`).join('')}
    </div>
    <div class="sd-layer" data-sd-layer="3" hidden>
     <button type="button" class="sd-book" data-sd-book style="${pos(50, 64, 15)}" aria-label="小青的書，點一下再讀一遍"></button>
     <button type="button" class="sd-glow" data-sd-glow style="${pos(50, 60, 22)}" aria-label="亮起來的書頁，點一點看看"></button>
     <div class="sd-float" aria-hidden="true"></div>
    </div>
    <div class="sd-layer" data-sd-layer="4" hidden>
     ${CRITTERS.map(c => `<button type="button" class="sd-critter${c.tint ? ' is-tint' : ''}" data-sd-critter="${c.id}" style="${pos(c.x, c.y, c.w)};--r:${c.r}deg" aria-label="${c.art === 'cricket' ? '跳上書桌的蟋蟀' : '飛進來的蝴蝶'}，點一下趕走"><img src="${art(c.art)}" data-sd-need="4" alt="" draggable="false"></button>`).join('')}
    </div>
    <div class="sd-layer sd-glows" data-sd-layer="5" hidden>${Object.entries(FACE).map(([k, [x, y]]) => `<i class="sd-ring" data-sd-ring="${k}" style="${pos(x, y)}" aria-hidden="true"></i>`).join('')}</div>
   </div>
   <div class="sd-layer sd-ui" data-sd-ui="1" hidden>
    <div class="sd-page" role="group" aria-label="書上的字">${EYE.map((c, i) => /[，。]/.test(c) ? `<span class="sd-punct" aria-hidden="true">${c}</span>${c === '，' ? '<br>' : ''}` : `<button type="button" class="sd-char" data-sd-char="${EYE_KEYS.indexOf(i)}">${c}</button>`).join('')}</div>
   </div>
   <div class="sd-layer sd-ui" data-sd-ui="2" hidden>
    <p class="sd-ref"><small>書上：</small>${BOOK_TEXT.replace('，', '，<wbr>')}</p>
    <div class="sd-tray" aria-label="字盒"><small>字盒</small><span class="sd-traybox"></span></div>
    <span class="sd-bin" role="button" tabindex="0" data-sd-drop="bin" data-sd-key="bin" aria-label="拿走多出來的字">拿走</span>
    <div class="sd-bubble"><button type="button" class="sd-misread" data-sd-misread aria-label="聽小青念">${voice}<span>聽小青念</span></button><div class="sd-strip" role="group" aria-label="小青念的句子"></div></div>
   </div>
   <div class="sd-layer sd-ui" data-sd-ui="3" hidden>
    <div class="sd-choices" role="group" aria-label="小青該怎樣做">
     <button type="button" class="sd-choice" data-sd-choice="cram"><b>閉上眼睛</b><span>硬背下來</span></button>
     <button type="button" class="sd-choice" data-sd-choice="read"><b>打開書本</b><span>多讀幾遍</span></button>
    </div>
    <p class="sd-count" aria-hidden="true"></p>
    <p class="sd-caption" aria-hidden="true">讀書千遍，其義自見</p>
   </div>
   <div class="sd-layer sd-ui" data-sd-ui="5" hidden>${Object.keys(FACE).map(k => `<button type="button" class="sd-badge" data-sd-badge="${k}" aria-label="小青的${k === 'eye' ? '眼' : k === 'mouth' ? '口' : '心'}">${k === 'eye' ? '眼' : k === 'mouth' ? '口' : '心'}</button>`).join('')}</div>
   <span class="sd-hand" aria-hidden="true">${HAND}</span>
   <div class="sd-end" aria-hidden="true"><b>讀書三到</b><small>心到了，眼和口自然也到了。</small></div>
   <div class="sd-loading" role="status"><span>書房正在佈置…</span><button type="button" data-sd-retry hidden>再試一次</button></div>
   <div class="sd-howto" data-sd-howto role="dialog" aria-modal="true" aria-label="怎麼玩" hidden><div class="sd-howto-card">
    <h3 class="sd-howto-title">怎麼玩</h3>
    <ol class="sd-howto-list">${HOWTO.map(([icon, text], i) => `<li><b class="sd-howto-n" aria-hidden="true">${i + 1}</b><span class="sd-howto-ico">${icon}</span><span class="sd-howto-text">${text}</span></li>`).join('')}</ol>
    <button type="button" class="sd-howto-go" data-sd-start>開始</button>
   </div></div>
  </div>
  <div class="sd-side"><p class="sd-verse"></p>
   <div class="sd-summary" hidden><b>讀書三到</b><p>${KNOWLEDGE}</p></div>
   <div class="sd-actionline"><button type="button" class="sd-primary" data-sd-primary></button><button type="button" class="sd-listen" data-sd-listen>${voice}<span>聽這句</span></button></div>
   <p class="sd-feedback" role="status" aria-live="polite"></p>
  </div></div>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], stage = q('.sd-stage'), cam = q('.sd-cam');
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const tell = text => { if (!dead) q('.sd-feedback').textContent = text; };
  const state = () => ({version: 1, step: at, wiped: [...wiped], placed: [...placed], eye, fixed: [...fixed], choice: chosen, reads, meaning, shooed: [...shooed]});
  const save = () => { if (!readOnly && !solved && !dead) onState?.(state()); };
  const finished = () => done || solved || readOnly;
  const live = () => !dead && ready && !finished() && !busy && !howto;
  const stepDone = i => [wiped.size === DUST.length && placed.size === PROPS.length, eye === EYE_N, fixed.size === FIXES.length, meaning, shooed.size === CRITTERS.length, lit][i];
  const count = () => { let n = 0; for (let i = 0; i < TOTAL; i++) if (stepDone(i)) n++; return n; };
  const progress = () => onProgress?.({completed: finished() ? TOTAL : count(), total: TOTAL});
  const lineNo = () => finished() ? 7 : at === 3 && reads === 3 ? 4 : at === 5 && !lit ? 5 : STEP_LINE[at];
  const sceneKey = () => finished() ? '8' : at === 0 ? (stepDone(0) ? '1' : 'desk') : at === 3 ? (reads === 3 ? '5' : '4') : String([0, 2, 3, 4, 7, 8][at]);
  const zoomOf = () => ZOOM[finished() ? 5 : at];
  if (reducedMotion) root.classList.add('is-reduced');

  // 3. render
  function camBox() { const z = zoomOf(); if (!z) return {s: 1, l: 0, t: 0}; const w = 100 / z.s; return {s: z.s, l: Math.max(0, Math.min(100 - w, z.cx - w / 2)), t: Math.max(0, Math.min(100 - w, z.cy - w / 2))}; }
  function render() {
    const had = root.contains(doc.activeElement) ? doc.activeElement : null, fin = finished(), sk = sceneKey(), cur = fin ? 5 : at;
    root.dataset.step = fin ? 'done' : STEPS[at];
    root.classList.toggle('is-done', fin);
    root.classList.toggle('is-howto', howto);
    q('[data-sd-howto]').hidden = !howto;
    q('[data-sd-how]').hidden = fin;
    q('.sd-instruction').textContent = fin ? '讀書三到完成了！' : instruction();
    const n = fin ? TOTAL : at + 1, chip = q('.sd-progress');
    chip.textContent = `${n} / ${TOTAL}`; chip.setAttribute('aria-label', `第 ${n} 步，共 ${TOTAL} 步`);
    all('[data-sd-scene]').forEach(el => el.classList.toggle('is-on', el.dataset.sdScene === sk));
    const box = camBox();
    cam.style.transform = box.s === 1 ? '' : `translate(${(-box.l * box.s).toFixed(2)}%,${(-box.t * box.s).toFixed(2)}%) scale(${box.s})`;
    all('[data-sd-layer]').forEach(el => { el.hidden = +el.dataset.sdLayer !== cur; });
    all('[data-sd-ui]').forEach(el => { el.hidden = fin || +el.dataset.sdUi !== at; });
    // 第 1 步：灰塵、書筆硯
    all('[data-sd-dust]').forEach(el => { const k = +el.dataset.sdDust; el.classList.toggle('is-gone', wiped.has(k)); el.disabled = !live() || at !== 0 || wiped.has(k); });
    const hintProp = at === 0 && misses >= 2 ? PROPS.find(p => !placed.has(p.id))?.id : null;
    all('[data-sd-prop]').forEach(el => { const id = el.dataset.sdProp, on = placed.has(id); el.classList.toggle('is-placed', on); el.classList.toggle('is-hint', id === hintProp); el.disabled = !live() || at !== 0 || on; el.setAttribute('aria-pressed', String(selected === id)); });
    all('[data-sd-spot]').forEach(el => el.classList.toggle('is-cue', live() && at === 0 && (selected === el.dataset.sdSpot || drag?.key === el.dataset.sdSpot || hintProp === el.dataset.sdSpot)));
    const desk = q('[data-sd-desk]'); desk.disabled = !live() || at !== 0 || placed.size === PROPS.length; desk.classList.toggle('is-cue', live() && at === 0 && (!!selected || !!hintProp));
    root.classList.toggle('is-tidy', at === 0 && stepDone(0) || at > 0 || fin);
    // 第 2 步：亮字
    const end = eyeEnd(eye);
    all('[data-sd-char]').forEach(el => { const k = +el.dataset.sdChar, on = k >= eye && k < end && !eyeWait; el.classList.toggle('is-read', k < eye); el.classList.toggle('is-lit', on); el.disabled = !live() || at !== 1 || !on; });
    // 第 4 步：選擇、讀書、亮光
    all('[data-sd-choice]').forEach(el => { const id = el.dataset.sdChoice; el.hidden = chosen && id === 'cram'; el.classList.toggle('is-right', chosen && id === 'read'); el.classList.toggle('is-hint', at === 3 && !chosen && misses >= 2 && id === 'read'); el.disabled = !live() || at !== 3 || chosen; });
    q('.sd-choices').hidden = at !== 3 || chosen;
    const book = q('[data-sd-book]'); book.hidden = !(at === 3 && chosen && reads < 3); book.disabled = !live() || book.hidden;
    const glow = q('[data-sd-glow]'); glow.hidden = !(at === 3 && reads === 3 && !meaning); glow.disabled = !live() || glow.hidden;
    q('.sd-count').textContent = at === 3 && chosen && reads < 3 ? (reads ? `讀了 ${reads} 遍` : '') : '';
    q('.sd-caption').classList.toggle('is-on', at === 3 && meaning);
    // 第 5 步：蝴蝶、蟋蟀
    all('[data-sd-critter]').forEach(el => { const id = el.dataset.sdCritter; el.classList.toggle('is-gone', shooed.has(id)); el.disabled = !live() || at !== 4 || shooed.has(id); });
    // 第 6 步：眼、口、心
    all('[data-sd-badge]').forEach(el => {
      const k = el.dataset.sdBadge, [fx, fy] = FACE[k], [ox, oy] = BADGE[k];
      el.style.left = `${((fx - box.l) * box.s + ox).toFixed(2)}%`; el.style.top = `${((fy - box.t) * box.s + oy).toFixed(2)}%`;
      el.classList.toggle('is-lit', lit || fin); el.classList.toggle('is-flicker', heartTry === k); el.classList.toggle('is-hint', at === 5 && !lit && !fin && misses >= 2 && k === 'heart');
      el.disabled = !live() || at !== 5 || lit;
    });
    all('[data-sd-ring]').forEach(el => { const k = el.dataset.sdRing; el.classList.toggle('is-lit', lit || fin); el.classList.toggle('is-flicker', heartTry === k); });
    q('.sd-end').classList.toggle('is-on', fin);
    // 側欄
    q('.sd-verse').textContent = LINES[lineNo()];
    q('.sd-summary').hidden = !fin;
    const p = q('[data-sd-primary]'), next = !fin && at < 5 && stepDone(at), label = next ? '下一步' : primaryLabel();
    p.hidden = fin || !label; p.disabled = !live() || p.hidden; p.classList.toggle('is-next', next);
    p.innerHTML = next ? '下一步 <span aria-hidden="true">→</span>' : label; p.setAttribute('aria-label', next ? '下一步' : label);
    const l = q('[data-sd-listen]'); l.classList.toggle('is-busy', speaking); l.querySelector('span').textContent = speaking ? '仔細聽…' : '聽這句';
    if (had && howto && !had.closest('[data-sd-howto],[data-sd-how]')) q('[data-sd-start]').focus({preventScroll: true});
    else if (had && (had.disabled || had.closest('[hidden]'))) [p, ...all('button,[role="button"]')].find(el => !el.disabled && !el.closest('[hidden]') && el.offsetParent)?.focus({preventScroll: true});
  }
  // 每步一句：動詞開頭、說出畫面上要點／拖的東西（不超過十六個字）。
  function instruction() {
    if (stepDone(at) && at < 5) return '做好了！按「下一步」';
    if (at === 0) return selected ? '再點書桌，把它放好' : wiped.size < DUST.length ? '點一點，擦掉桌上的灰塵' : '把書、筆、硯拖到書桌上';
    if (at === 1) return '點亮起來的字，慢慢看';
    if (at === 2) return `對照書上，改好念錯的 ${FIXES.length - fixed.size} 處`;
    if (at === 3) return !chosen ? '點一個：小青該怎樣記？' : reads < 3 ? '點發亮的書，讓小青再讀' : '點亮起來的書頁看看';
    if (at === 4) return '點蝴蝶和蟋蟀，趕走牠們';
    return '點眼、口、心：哪個最要緊？';
  }
  function primaryLabel() {
    if (at === 2) { const f = FIXES.find(x => !fixed.has(x)); return f && hinted.has(f) ? '幫我改這一處' : '提示'; }
    if (at === 3 && chosen && reads < 3) return '再讀一遍';
    return '';
  }

  // 4. 聲音
  async function speak(target, auto = false) {
    if (!target || dead) return null;
    const token = ++speakGen; speaking = true; render();
    let ok = false, timer;
    try { ok = await Promise.race([Promise.resolve(playAudio?.(target)), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
    view.clearTimeout(timer); timers.delete(timer);
    if (dead || token !== speakGen) return null;
    speaking = false;
    if (ok === false) { research.error('audio', 'audio_unavailable'); if (!auto) tell('朗讀暫時未能播放，可以先看詩句，稍後再試。'); }
    render();
    return ok;
  }
  function ctx() { try { audioContext ??= new (view.AudioContext || view.webkitAudioContext)(); if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {}); return audioContext; } catch { return null; } }
  function tone(freq, delay = 0, dur = .35, type = 'sine', vol = .12, to) {
    const c = ctx(); if (!c) return;
    try {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .03);
    } catch {}
  }
  const ding = () => { tone(784, 0, .45); tone(1175, .09, .5, 'sine', .08); }, chime = () => { tone(659, 0, .6); tone(880, .12, .7); tone(1319, .26, .9, 'sine', .08); };
  const soft = () => tone(233, 0, .28, 'triangle', .07), tick = k => tone(523 + k * 40, 0, .18, 'sine', .07);

  // 5. 玩法
  function changed(text) { render(); save(); progress(); if (text) tell(text); armIdle(); }
  function stepWon(text) {
    chime(); changed(text);
    const i = at;
    if (i === 0) void speak({text: LINES[0]}, true);
    if (i === 1) void speak({text: LINES[1]}, true);
    if (i === 2) void speak({text: LINES[2]}, true);
    if (i === 4) void speak({text: LINES[6]}, true);
  }
  function wipe(k) {
    if (!live() || at !== 0 || wiped.has(k)) return;
    wiped.add(k); research.action('desk.wipe', `dust.${k}`); tone(1800, 0, .2, 'triangle', .04, 900);
    if (stepDone(0)) { research.answer('desk', 'tidy', true); stepWon('書桌潔淨端正，書、筆、硯也擺得整整齊齊！'); return; }
    changed(wiped.size === DUST.length ? '「令潔淨」：令是讓，讓書桌乾乾淨淨。' : wiped.size === 1 ? '擦掉了！「令」讀 lìng，是「讓」的意思。' : '還有一團灰塵。');
  }
  function place(id) {
    if (!live() || at !== 0 || placed.has(id)) return;
    placed.add(id); selected = null; misses = 0; research.answer('desk.place', `prop.${id}`, true); ding();
    if (stepDone(0)) { research.answer('desk', 'tidy', true); stepWon('書桌潔淨端正，書、筆、硯也擺得整整齊齊！'); return; }
    const left = PROPS.length - placed.size;
    changed(placed.size === 1 ? '擺好了！「几案」就是書桌，「几」讀 jī。' : left ? `還有 ${left} 件。` : wiped.size < DUST.length ? '東西都擺好了，再把灰塵擦掉。' : '');
  }
  function propMiss() {
    research.action('drop', 'miss'); misses++;
    const p = PROPS.find(x => !placed.has(x.id)); render();
    tell(misses >= 2 && p ? `把發亮的${p.label}拖到書桌上。` : '放到書桌上就可以了。'); armIdle();
  }
  function pickProp(id) {
    if (!live() || at !== 0 || placed.has(id)) return;
    selected = selected === id ? null : id; research.action(`desk.${id}`, selected ? 'select' : 'deselect', 'option_selected');
    render(); tell(selected ? '再點書桌，把它放好。' : '');
  }
  function tapEye(k) {
    if (!live() || at !== 1 || k < eye || k >= eyeEnd(eye) || eyeWait) return;
    eye = eyeEnd(eye); research.action('eye.char', `char.${k}`); tick(eye / 2);
    if (eye === EYE_N) { research.answer('eye', 'read', true); stepWon('一個字一個字看清楚了，這就是「詳緩看字」。'); return; }
    eyeWait = true; changed(eye === 4 ? '「詳緩看字」：慢慢看，「看」讀 kàn。' : '「仔細分明」：看清楚，「仔」讀 zǐ。');
    later(() => { eyeWait = false; render(); armIdle(); }, reducedMotion ? 120 : 420);
  }

  // 口到：文字編輯
  function editTokens() {
    const t = [['bu', '不'], ['ke', '可'], ...(fixed.has('swap') ? [['qian', '牽'], ['qiang', '強']] : [['qiang', '強'], ['qian', '牽']]), fixed.has('gap') ? ['an', '暗'] : ['gap', ''], ['ji', '記'], [',', '，'],
      ['zhi', '只'], ['shi', '是'], ['yao', '要'], ['duo', '多'], fixed.has('wrong') ? ['song', '誦'] : ['zhong', '重'], ['shu', '數'], ...(fixed.has('extra') ? [] : [['ten', '十']]), ['bian', '遍']];
    return t;
  }
  const lockedTile = id => (fixed.has('swap') && (id === 'qian' || id === 'qiang')) || id === 'an' || id === 'song';
  function renderEdit() {
    const focusKey = root.contains(doc.activeElement) ? doc.activeElement.dataset?.sdKey : null, hint = at === 2 ? FIXES.find(f => hinted.has(f) && !fixed.has(f)) : null, glowKeys = hint ? HINT_TILES[hint] : [];
    const tile = (id, ch) => {
      if (id === ',') return '<span class="sd-punct">，</span><br>';
      const lock = lockedTile(id), cls = ['sd-tile', id === 'gap' ? 'is-gap' : '', lock ? 'is-fixed' : '', selected === `tile:${id}` ? 'is-selected' : '', glowKeys.includes(id) ? 'is-hint' : ''].join(' ');
      return `<span class="${cls}" ${lock ? 'aria-disabled="true"' : 'role="button" tabindex="0"'} data-sd-key="${id}" data-sd-tile="${id}" data-sd-drop="${id === 'gap' ? 'gap' : `tile:${id}`}" aria-label="${id === 'gap' ? '空位' : `字：${ch}`}">${ch}</span>`;
    };
    q('.sd-strip').innerHTML = editTokens().map(([id, ch]) => tile(id, ch)).join('');
    q('.sd-traybox').innerHTML = [['an', '暗', 'gap'], ['song', '誦', 'wrong']].filter(([, , f]) => !fixed.has(f)).map(([id, ch]) => `<span class="sd-tile is-tray${selected === `tray:${id}` ? ' is-selected' : ''}${glowKeys.includes(`tray-${id}`) ? ' is-hint' : ''}" role="button" tabindex="0" data-sd-key="tray-${id}" data-sd-tray="${id}" aria-label="字盒裏的字：${ch}">${ch}</span>`).join('') || '<em>空了</em>';
    q('.sd-bin').classList.toggle('is-hint', glowKeys.includes('bin'));
    q('.sd-bin').classList.toggle('is-cue', !!selected && selected.startsWith('tile:'));
    if (focusKey) (q(`[data-sd-key="${focusKey}"]`) || q('.sd-strip [role="button"]'))?.focus({preventScroll: true});
  }
  function fix(f, how) {
    fixed.add(f); selected = null; misses = 0; research.answer(`edit.${f}`, how, true); ding();
    renderEdit();
    if (stepDone(2)) { research.answer('edit', 'all', true); stepWon('四處都改好了：不誤、不少、不多、不倒，字字響亮！'); return; }
    changed({swap: '對了！書上是「牽強」，「強」讀 qiǎng。不可倒一字！', gap: '補上「暗」了，不可少一字！', wrong: '換成「誦」了！「誦」讀 sòng，不可誤一字。', extra: '拿走了多出來的「十」，不可多一字！'}[f]);
  }
  function editMiss(from, to, text) {
    research.answer('edit', `${from}-${to}`.replace(/[^a-zA-Z0-9._:/-]/g, '').slice(0, 60) || 'miss', false); soft(); selected = null;
    const f = FIXES.find(x => !fixed.has(x)); if (++misses >= 2 && f) { hinted.add(f); text = EXACT[f]; }
    renderEdit(); render(); tell(text); armIdle();
  }
  function resolveEdit(from, drop) { // from: 'tray:an' | 'tile:qiang'；drop: 'tile:x' | 'gap' | 'bin' | 'out'
    if (!live() || at !== 2 || !drop || from === drop) return;
    const [kind, id] = from.split(':'), [dk, did] = drop.split(':');
    if (kind === 'tray') {
      if (id === 'an' && drop === 'gap') return fix('gap', 'an-gap');
      if (id === 'song' && did === 'zhong') return fix('wrong', 'song-zhong');
      if (dk === 'bin' || dk === 'out') return editMiss(id, dk, '字盒裏的字是要補進句子的喔。');
      if (id === 'an') return editMiss(id, did || dk, '「暗」要補在空位上喔。對照書上，看看哪裏少了字。');
      return editMiss(id, did || dk, '這個字和書上一樣，沒念錯喔。再對照看看，哪個字不一樣？');
    }
    if (dk === 'bin' || dk === 'out') {
      if (id === 'ten') return fix('extra', 'ten-out');
      if (id === 'zhong') return editMiss(id, dk, '「重」不是多出來的，是念錯了：用字盒裏的字換掉它。');
      return editMiss(id, dk, '書上有這個字，不可少一字喔！');
    }
    if (drop === 'gap') return editMiss(id, 'gap', '空位要用字盒裏的字來補喔。');
    if ((id === 'qiang' && did === 'qian') || (id === 'qian' && did === 'qiang')) return fix('swap', 'qiang-qian');
    if (id === 'ten') return editMiss(id, did, '這個「十」是多出來的，把它拖走就好。');
    return editMiss(id, did, '這兩個字換了，和書上還是不一樣喔。');
  }
  function editTap(el) {
    if (!live() || at !== 2 || el.getAttribute('aria-disabled') === 'true') return;
    const tray = el.dataset.sdTray, tile = el.dataset.sdTile, isBin = el.dataset.sdDrop === 'bin';
    const key = tray ? `tray:${tray}` : tile && tile !== 'gap' ? `tile:${tile}` : null;
    if (selected && key === selected) { selected = null; research.action('edit.pick', 'deselect', 'option_selected'); renderEdit(); tell(''); return; }
    if (selected && (isBin || tile)) { if (!(tray && selected.startsWith('tile:'))) { resolveEdit(selected, isBin ? 'bin' : el.dataset.sdDrop); return; } }
    if (key) {
      selected = key; research.action('edit.pick', key.replace(':', '.'), 'option_selected'); tick(2); renderEdit(); render();
      tell(tray ? `拿起「${el.textContent}」，再點句子裏要放的地方。` : `選了「${el.textContent}」：點另一個字調換，或點「拿走」刪掉。`);
      return;
    }
    research.hint('edit', 'explanation');
    tell(isBin ? '先點多出來的字，再點「拿走」。' : '空位要補一個字：先點字盒裏的字，再點空位。');
  }
  function helpEdit() {
    if (!live() || at !== 2) return;
    const f = FIXES.find(x => !fixed.has(x)); if (!f) return;
    if (!hinted.has(f)) { hinted.add(f); research.hint('edit', 'explanation'); renderEdit(); render(); tell(HINT[f]); armIdle(); return; }
    research.hint('edit', 'reveal');
    fix(f, 'helped');
  }
  // 多誦數遍、其義自見
  function choose(id) {
    if (!live() || at !== 3 || chosen) return;
    research.answer('recite.choice', id, id === 'read');
    if (id === 'cram') {
      soft(); const b = q('[data-sd-choice="cram"]'); b.classList.remove('is-shake'); void b.offsetWidth; if (!reducedMotion) { b.classList.add('is-shake'); later(() => b.classList.remove('is-shake'), 500); }
      misses++; render(); tell(misses >= 2 ? '點發亮的「打開書本，多讀幾遍」。' : '硬背很辛苦，背了也容易忘。這就是「牽強暗記」，「強」讀 qiǎng，朱熹說不可以喔。'); armIdle(); return;
    }
    chosen = true; ding(); changed('對！只是要多誦數遍。點小青的書，讓她讀一遍。');
  }
  function floatWords() {
    if (reducedMotion) return;
    const box = q('.sd-float'), run = doc.createElement('div'); run.className = `sd-run is-r${reads}`;
    run.innerHTML = [...BOOK_TEXT].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('');
    box.append(run); later(() => run.remove(), 2600);
  }
  function readOnce() {
    if (!live() || at !== 3 || !chosen || reads >= 3) return;
    reads++; research.action('recite', `read.${reads}`); floatWords(); tone(587 + reads * 80, 0, .4, 'sine', .08);
    if (reads === 1) { changed('讀了一遍！「誦」讀 sòng，就是讀出聲音來。'); return; }
    if (reads === 2) { changed('再讀一遍！「數遍」的「數」讀 shù，是好幾遍。'); return; }
    busy = true; render(); save(); progress(); tell('讀熟了！自然上口，久遠不忘。');
    void speak({text: LINES[3]}, true);
    later(() => { busy = false; render(); research.present('recite.meaning', {position: 3, total: TOTAL, lineIndex: 4}); armIdle(); }, reducedMotion ? 200 : 1500);
  }
  function revealMeaning() {
    if (!live() || at !== 3 || reads < 3 || meaning) return;
    meaning = true; research.answer('recite.meaning', 'glow', true); chime(); changed('書讀熟了，意思自己就出來了！「其義自見」的「見」讀 xiàn，是出現。');
    void speak({text: LINES[4]}, true);
  }
  // 心到
  function shoo(id) {
    if (!live() || at !== 4 || shooed.has(id)) return;
    shooed.add(id); research.action('focus.shoo', id); tone(880, 0, .25, 'triangle', .06, 1600);
    if (stepDone(4)) { research.answer('focus', 'all', true); stepWon('都趕走了！心回到書上，眼和口才跟得上。'); return; }
    changed(`${id === 'cricket' ? '蟋蟀跳走了' : '蝴蝶飛走了'}！還有 ${CRITTERS.length - shooed.size} 隻。`);
  }
  function heart(k) {
    if (!live() || at !== 5 || lit) return;
    research.answer('heart', k, k === 'heart');
    if (k !== 'heart') {
      heartTry = k; misses++; render(); soft(); tell(misses >= 2 ? '點小青胸口上發亮的「心」。' : '亮了一下又暗了：心不在這裏，眼和口也留不住喔。'); armIdle();
      later(() => { if (heartTry === k) { heartTry = ''; render(); } }, 1300); return;
    }
    heartTry = ''; lit = true; done = true; selected = null;
    [0, .25, .5].forEach(t => tone(1047, t, .5, 'sine', .09)); tone(1568, .75, .9, 'sine', .07);
    render(); save(); progress(); tell('心到了，眼和口一下子都亮了！心到最急，「急」讀 jí，是最要緊。');
    void speak({text: LINES[7]}, true);
    if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
  }
  function next() {
    if (!live() || at >= 5 || !stepDone(at)) return;
    at++; selected = null; hinted.clear(); misses = 0; tell(''); speakGen++; speaking = false;
    if (at === 2) renderEdit();
    render(); save(); void load();
    q('[data-sd-primary]').blur();
  }
  function primary() {
    if (!live()) return;
    if (at < 5 && stepDone(at)) { next(); return; }
    if (at === 2) helpEdit(); else if (at === 3) readOnce();
  }
  // 每步開始（怎麼玩卡關上以後）：提示句最多念一次，手指馬上示範一次。
  function presentStep() {
    if (!ready || finished() || howto) return;
    if (shownStep !== at) {
      shownStep = at;
      research.present(STEPS[at], {position: at, total: TOTAL, lineIndex: STEP_LINE[at], ...(at === 3 ? {optionOrder: ['cram', 'read']} : {})});
      if (stepDone(at)) return;
      if (at === 2) { void speak({text: S.misread.say}, true); tell('聽聽小青怎樣念，和書上一樣嗎？'); }
      if (at === 5) void speak({text: LINES[5]}, true);
    }
    if (stepDone(at)) return;
    armIdle(); if (idleId) { view.clearTimeout(idleId); timers.delete(idleId); }
    idleId = later(showHand, reducedMotion ? 300 : at === 1 || at === 5 ? 1900 : 700);
  }
  function openHowto(from) {
    if (dead || finished()) return;
    endDrag(); selected = null; howto = true; howFrom = from || null; q('.sd-hand').classList.remove('is-on');
    if (idleId) { view.clearTimeout(idleId); timers.delete(idleId); idleId = 0; }
    if (at === 2) renderEdit(); render(); q('[data-sd-start]').focus({preventScroll: true});
  }
  function closeHowto() {
    if (!howto) return;
    howto = false; render();
    (howFrom || [...root.querySelectorAll('.sd-stage button:not(:disabled),.sd-stage [role="button"]')].find(el => !el.closest('[hidden]') && el.offsetParent))?.focus({preventScroll: true});
    howFrom = null; presentStep();
  }

  // 6. 閒置手勢示範
  let idleId = 0, hideId = 0;
  const unHide = () => { if (hideId) { view.clearTimeout(hideId); timers.delete(hideId); hideId = 0; } };
  function armIdle() { if (idleId) { view.clearTimeout(idleId); timers.delete(idleId); } unHide(); q('.sd-hand').classList.remove('is-on'); idleId = finished() || readOnly || howto ? 0 : later(showHand, 5000); }
  function demo() {
    if (at === 0) { const d = all('[data-sd-dust]').find(el => !el.disabled); if (d) return [d, d, true]; const p = all('[data-sd-prop]').find(el => !el.disabled); return p && [p, q(`[data-sd-spot="${p.dataset.sdProp}"]`)]; }
    if (at === 1) { const c = all('[data-sd-char]').find(el => !el.disabled); return c && [c, c]; }
    if (at === 2) { const f = FIXES.find(x => !fixed.has(x)); const [a, b] = {swap: ['qiang', 'qian'], gap: ['tray-an', 'gap'], wrong: ['tray-song', 'zhong'], extra: ['ten', 'bin']}[f] || []; const ea = q(`[data-sd-key="${a}"]`), eb = q(`[data-sd-key="${b}"]`); return ea && eb && [ea, eb]; }
    if (at === 3) { const el = !chosen ? q('[data-sd-choice="read"]') : reads < 3 ? q('[data-sd-book]') : q('[data-sd-glow]'); return el && [el, el]; }
    if (at === 4) { const c = all('[data-sd-critter]').find(el => !el.disabled); return c && [c, c]; }
    if (at === 5) { const h = q('[data-sd-badge="heart"]'); return [h, h]; }
    return null;
  }
  function showHand() {
    idleId = 0;
    if (!live() || stepDone(at)) return;
    const d = demo(); if (!d) return;
    const sr = stage.getBoundingClientRect(), a = d[0].getBoundingClientRect(), b = d[1].getBoundingClientRect(), hand = q('.sd-hand');
    if (!sr.width || !a.width) return;
    const fx = a.left + a.width / 2 - sr.left, fy = a.top + a.height / 2 - sr.top, tx = (b.left + b.width / 2 - sr.left) + (d[2] ? sr.width * .06 : 0), ty = b.top + b.height / 2 - sr.top;
    hand.style.setProperty('--fx', `${fx}px`); hand.style.setProperty('--fy', `${fy}px`); hand.style.setProperty('--tx', `${tx}px`); hand.style.setProperty('--ty', `${ty}px`);
    hand.classList.remove('is-on'); void hand.offsetWidth; hand.classList.add('is-on');
    unHide(); hideId = later(() => { hideId = 0; hand.classList.remove('is-on'); armIdle(); }, 3200);
  }

  // 7. 指標：拖書筆硯、擦灰塵、拖字
  function endDrag() {
    const d = drag; drag = null; if (!d) return null;
    d.ghost?.remove(); d.el?.classList.remove('is-source'); all('.is-over').forEach(el => el.classList.remove('is-over'));
    try { d.el.releasePointerCapture(d.id); } catch {}
    return d;
  }
  // 手機小舞台上書、筆、灰塵會蓋住書桌：逐層找第一個可放的目標，不只看最上面那個。
  const dropAt = (x, y) => {
    const stack = doc.elementsFromPoint ? doc.elementsFromPoint(x, y) : [doc.elementFromPoint(x, y)];
    for (const el of stack) { const t = el?.closest?.('[data-sd-drop]'); if (t) return t; }
    return null;
  };
  // 放手的位置沒正好在目標上：找 28px 內最近的目標（手指粗，放偏一點也算）。
  function nearDrop(x, y, skip) {
    let best = null, bd = 28;
    for (const el of all('.sd-ui [data-sd-drop]')) {
      if (el === skip || el.closest('[hidden]')) continue;
      const r = el.getBoundingClientRect(); if (!r.width) continue;
      const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (d < bd) { bd = d; best = el; }
    }
    return best;
  }
  function editDrop(d, x, y) {
    const t = dropAt(x, y); if (t && t.dataset.sdDrop !== 'desk') return t.dataset.sdDrop;
    const r = q('.sd-bubble').getBoundingClientRect(), outside = x < r.left - 10 || x > r.right + 10 || y < r.top - 10 || y > r.bottom + 10;
    if (d.key.startsWith('tile:') && outside) return nearDrop(x, y, d.el)?.dataset.sdDrop === 'bin' ? 'bin' : 'out';
    return nearDrop(x, y, d.el)?.dataset.sdDrop || null;
  }
  function deskDrop(x, y) {
    if (dropAt(x, y)?.dataset.sdDrop === 'desk') return true;
    const r = stage.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top + r.height * .5 && y <= r.bottom + 20;
  }
  function down(e) {
    if (drag || e.button > 0 || e.isPrimary === false || !live()) return;
    q('.sd-hand').classList.remove('is-on');
    const dust = e.target.closest?.('[data-sd-dust]'), prop = e.target.closest?.('[data-sd-prop]'), tile = e.target.closest?.('.sd-tile[role="button"]:not(.is-gap)');
    if (dust && !dust.disabled) drag = {mode: 'rub', id: e.pointerId, el: dust, x: e.clientX, y: e.clientY, moved: false};
    else if (prop && !prop.disabled) drag = {mode: 'move', kind: 'prop', key: prop.dataset.sdProp, id: e.pointerId, el: prop, x: e.clientX, y: e.clientY, moved: false};
    else if (tile && at === 2) drag = {mode: 'move', kind: 'edit', key: tile.dataset.sdTray ? `tray:${tile.dataset.sdTray}` : `tile:${tile.dataset.sdTile}`, id: e.pointerId, el: tile, x: e.clientX, y: e.clientY, moved: false};
    else return;
    try { drag.el.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (drag.mode === 'rub') {
      drag.moved = true;
      all('[data-sd-dust]').forEach(el => { if (el.disabled) return; const r = el.getBoundingClientRect(); if (e.clientX > r.left - 8 && e.clientX < r.right + 8 && e.clientY > r.top - 8 && e.clientY < r.bottom + 8) wipe(+el.dataset.sdDust); });
      return;
    }
    if (!drag.moved) {
      drag.moved = true; drag.el.classList.add('is-source');
      const ghost = doc.createElement('div'); ghost.className = `sd-ghost is-${drag.kind}`; ghost.setAttribute('aria-hidden', 'true');
      if (drag.kind === 'prop') { const r = drag.el.getBoundingClientRect(); ghost.style.width = `${r.width}px`; ghost.innerHTML = drag.el.innerHTML; } else ghost.textContent = drag.el.textContent;
      root.append(ghost); drag.ghost = ghost;
      if (drag.kind === 'prop') { selected = null; render(); q(`[data-sd-spot="${drag.key}"]`)?.classList.add('is-cue'); }
    }
    drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
    all('.is-over').forEach(el => el.classList.remove('is-over'));
    if (drag.kind === 'prop') { if (deskDrop(e.clientX, e.clientY)) q('[data-sd-desk]').classList.add('is-over'); }
    else { const k = editDrop(drag, e.clientX, e.clientY); if (k && k !== 'out') q(`.sd-ui [data-sd-drop="${k}"]`)?.classList.add('is-over'); }
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag(); if (!d.moved) return;
    suppressUntil = Date.now() + 600;
    if (d.mode === 'rub') { armIdle(); return; }
    if (e.type !== 'pointerup') { render(); return; }
    if (d.kind === 'prop') { if (deskDrop(e.clientX, e.clientY)) place(d.key); else propMiss(); return; }
    const drop = editDrop(d, e.clientX, e.clientY);
    if (drop) resolveEdit(d.key, drop); else { research.action('drop', 'miss'); renderEdit(); }
  }

  // 8. 圖片
  async function load(retry = false) {
    const step = finished() ? 5 : at, need = all(`img[data-sd-need="${step}"]`), ok = img => img.complete && img.naturalWidth > 0, box = q('.sd-loading');
    const show = () => { ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); if (at === 2) renderEdit(); render(); presentStep(); };
    if (!retry && need.every(ok)) { loadGen++; show(); return; }
    if (retry) research.retry('assets');
    const token = ++loadGen; ready = false; box.hidden = false; box.querySelector('span').textContent = '書房正在佈置…'; q('[data-sd-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => { if (dead || token !== loadGen) return; research.error('assets'); box.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-sd-retry]').hidden = false; stage.setAttribute('aria-busy', 'false'); };
    try {
      if (retry) need.filter(img => !ok(img)).forEach(img => { const u = new URL(img.src); u.searchParams.set('retry', String(token)); img.src = u.href; });
      await loadImages(need, {onTimeout: unavailable});
      if (!dead && token === loadGen) show();
    } catch { unavailable(); }
  }

  // 9. 事件
  root.addEventListener('pointerdown', down, opt);
  root.addEventListener('pointermove', move, {...opt, passive: false});
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up, opt);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.sd-stage') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) { endDrag(); render(); } }, opt);
  view.addEventListener('blur', () => { if (endDrag()) render(); }, opt);
  function activate(t, keyboard) {
    if (t.closest('[data-sd-start]')) { closeHowto(); return; }
    if (t.closest('[data-sd-how]')) { if (howto) closeHowto(); else openHowto(t.closest('[data-sd-how]')); return; }
    if (t.closest('[data-sd-listen]')) { if (!speaking) { research.hint(finished() ? 'game' : STEPS[at], 'audio'); void speak({text: LINES[lineNo()]}); } return; }
    if (howto) return;
    if (t.closest('[data-sd-retry]')) { void load(true); return; }
    if (t.closest('[data-sd-misread]')) { if (live()) { research.hint('edit', 'audio'); void speak({text: S.misread.say}); } return; }
    if (t.closest('[data-sd-primary]')) { primary(); return; }
    if (!keyboard && Date.now() < suppressUntil) return;
    const el = t.closest('[data-sd-dust],[data-sd-prop],[data-sd-desk],[data-sd-char],.sd-tile,.sd-bin,[data-sd-choice],[data-sd-book],[data-sd-glow],[data-sd-critter],[data-sd-badge]');
    if (!el) return;
    if (el.dataset.sdDust) wipe(+el.dataset.sdDust);
    else if (el.dataset.sdProp) pickProp(el.dataset.sdProp);
    else if (el.hasAttribute('data-sd-desk')) { if (selected && live()) place(selected); else if (live()) { research.hint('desk', 'explanation'); if (wiped.size < DUST.length) tell('先點一點灰塵，把它擦掉。'); else { misses++; render(); const p = PROPS.find(x => !placed.has(x.id)); tell(misses >= 2 && p ? `把發亮的${p.label}拖到書桌上。` : '先點書、筆或硯，再點書桌。'); } } }
    else if (el.dataset.sdChar) tapEye(+el.dataset.sdChar);
    else if (el.matches('.sd-tile,.sd-bin')) editTap(el);
    else if (el.dataset.sdChoice) choose(el.dataset.sdChoice);
    else if (el.hasAttribute('data-sd-book')) readOnce();
    else if (el.hasAttribute('data-sd-glow')) revealMeaning();
    else if (el.dataset.sdCritter) shoo(el.dataset.sdCritter);
    else if (el.dataset.sdBadge) heart(el.dataset.sdBadge);
  }
  root.addEventListener('click', e => { armIdle(); activate(e.target, e.detail === 0); }, opt);
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && howto) { e.preventDefault(); closeHowto(); return; }
    if (e.key === 'Escape' && selected && live()) { selected = null; if (at === 2) renderEdit(); render(); tell('放下了。'); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.sd-tile[role="button"],.sd-bin')) { e.preventDefault(); armIdle(); activate(e.target, true); }
  }, opt);

  if (at === 2) renderEdit();
  render();
  tell(finished() ? '心到了，眼和口自然也到了。' : at === 0 ? '用手指在灰塵上擦一擦；書、筆、硯可以拖，也可以先點它再點書桌。' : '');
  void load();
  progress();

  return {
    showSolution() {
      if (dead || solved) return;
      endDrag(); research.hint('game', 'reveal');
      for (let i = 0; i < TOTAL; i++) fill(i);
      solved = true; selected = null; heartTry = ''; busy = false; howto = false; render(); void load(); tell(`看看答案：${KNOWLEDGE}`);
    },
    reset() {
      if (dead || readOnly) return;
      endDrag(); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear(); idleId = 0; hideId = 0;
      wiped.clear(); placed.clear(); fixed.clear(); shooed.clear(); hinted.clear();
      at = 0; eye = 0; chosen = false; reads = 0; meaning = false; lit = false; done = false; reported = false; solved = false; busy = false; eyeWait = false; heartTry = '';
      howto = true; howFrom = null; shownStep = -1; misses = 0; q('.sd-hand').classList.remove('is-on');
      selected = null; speaking = false; speakGen++;
      render(); tell('再收拾一次書桌吧！'); onState?.(state()); progress(); void load();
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
