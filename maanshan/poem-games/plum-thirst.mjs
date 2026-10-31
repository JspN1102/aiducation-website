// poem-games/plum-thirst.mjs：望梅止渴「口渴量表＋想像泡泡」。一步一句詩，每步都在本詩自己的 scene 畫上做詩句裏的動作。
// ① scene-1：點曹操、點隊伍，把水壺拖到士兵嘴邊倒過來，再搖兩下，一滴也沒有，口渴量表升到紅色。
// ② 劇情二選一（曹操會怎樣做），點曹操，他指向前方（換 scene-2），點想像泡泡三下，梅林越長越大，喊話逐段亮起。
// ③ scene-3：點士兵（或把梅子拖給他），一個個想到酸梅、嘴裏冒口水，量表下降，精神起來。
// ④ scene-4：按住「行軍」（或一下一下點），鏡頭從曹操一路推到水源。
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
    gourd: 'wang-mei-zhi-ke/game/gourd.webp', plum: 'wang-mei-zhi-ke/game/plum.webp', branch: 'wang-mei-zhi-ke/game/plum-branch.webp'
  }),
  lines: LINES,
  fullText: LINES.map(l => l.text + l.end).join(''),
  words: WORDS,
  knowledge: KNOWLEDGE
});

// 每句逐段點亮的範圍（不標重點字、不顯示拼音）。
const LIGHT = [[[0, 1], [2, 3], [4, 6], [8, 10]], [[0, 4], [5, 10], [11, 13], [14, 21]], [[0, 1], [2, 4], [5, 8]], [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]]];
// 畫面座標（% of 1600×900）。
const S1 = {cao: {x: 27, y: 33, w: 16, h: 46}, troop: {x: 60, y: 41, w: 15, h: 15}, gourd: {x: 66.6, y: 68}, mouth: {x: 71, y: 56.5, w: 6, h: 9}, zoom: {zs: 2, cx: 69, cy: 61}};
const DREAM = {x: 77, y: 18};
const SOLDIERS = [{x: 28, y: 55, w: 16, h: 80, fx: 28.6, fy: 30.5}, {x: 48, y: 55, w: 14, h: 80, fx: 47.9, fy: 28.8}, {x: 68, y: 55, w: 15, h: 80, fx: 68.1, fy: 29.2}];
const PLUM = {x: 88, y: 13};
const MARCH = {from: {zs: 1.8, cx: 26, cy: 28}, to: {zs: 1.8, cx: 64, cy: 70}};
const SPARKS = [[56, 46], [54, 72], [57.5, 92]];
const METER = [50, 100, 100, 30, 8];
const CHOICES = [{id: 'rest', label: '叫大家坐下來，等天下雨。'}, {id: 'plum', label: '指着前方大喊：「前面有梅林！」'}];
// 頂部指示：動詞開頭、說出畫面上的東西，每句不超過 16 字。
const TASKS = [
  ['點騎馬的人，看看他是誰', '點後面長長的隊伍', '把水壺拖到士兵嘴邊', '點水壺，搖兩下'],
  ['選一選：曹操會怎樣做？', '點曹操，讓他指向前方', '點想像泡泡三下'],
  ['把梅子拖給每個士兵'],
  ['按住「行軍」走到水源']
];
const METHODS = [
  ['騎在馬上的人，在畫的左邊。', '隊伍在畫中發亮的地方。', '士兵渴了。也可以點水壺，再點他的嘴。', '一滴水也沒有？再搖一搖。'],
  ['大家渴得走不動了，點一個做法。', '曹操騎在馬上，在畫的左邊。', '大家心裏想着梅林，泡泡會越長越大。'],
  ['也可以直接點士兵。'],
  ['乘着這股勁走！也可以一下一下點。']
];
// 同一步錯兩次：發亮提示正確的東西，再說一句準確的話。
const HINTS = [
  ['點畫左邊騎馬的曹操。', '點右邊發亮的那排士兵。', '把水壺拖到發亮的圓圈上。', '點發亮的水壺，搖兩下。'],
  ['選第二個：指着前方大喊。', '點畫左邊騎馬的曹操。', '點右上方發亮的泡泡。'],
  ['點發亮的士兵就可以了。'],
  ['按住下面發亮的「行軍」不放。']
];
// 怎麼玩：手勢小圖示。
const finger = '<path d="M10 21.5 5.6 16.3a1.5 1.5 0 0 1 2.2-2l1.7 1.5V8a1.5 1.5 0 0 1 3 0v5.2l4.4 1a2 2 0 0 1 1.5 2.3l-1 5Z"/>';
const GESTURE = {
  tap: `<svg viewBox="0 0 24 24" aria-hidden="true">${finger}<path d="M7.2 5.6a4.6 4.6 0 0 1 7.6 0M8.9 7.3a2.4 2.4 0 0 1 4.2 0"/></svg>`,
  drag: `<svg viewBox="0 0 24 24" aria-hidden="true">${finger}<path d="M14.5 4.5h7m-2.4-2.4 2.4 2.4-2.4 2.4"/></svg>`,
  hold: `<svg viewBox="0 0 24 24" aria-hidden="true">${finger}<circle cx="18.6" cy="5.2" r="3.4"/><path d="M18.6 3.6v1.8l1.2.9"/></svg>`
};
const HOWTO = [['tap', '點發亮的人和東西'], ['drag', '拖水壺和梅子過去'], ['hold', '按住行軍按鈕']];
const DEMO_MS = 4200;
const FAIL = '朗讀暫時未能播放，可以先看詩句，稍後再試。';
const drop = '<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10 1.5C7 7 2.5 12.4 2.5 18.2a7.5 7.5 0 0 0 15 0C17.5 12.4 13 7 10 1.5Z"/><path class="pt-shine" d="M6.6 17.5c0-2 .9-3.8 2-5.2"/></svg>';
const hand = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 34V12a5 5 0 0 1 10 0v16l2-1a5 5 0 0 1 8 2l1-.4a5 5 0 0 1 7 3.5 5 5 0 0 1 7 4V44c0 9-7 16-16 16h-4c-6 0-10-3-13-8L17 41a5 5 0 0 1 7-6Z"/></svg>';
const ear = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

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
  let sub = 0, count = 0, revived = [], march = 0, choice = null;
  let reported = step === 4, dead = false, ready = false, busy = false, solved = false, selected = null, drag = null;
  let suppressUntil = 0, loadGen = 0, speakGen = 0, speaking = false, audioContext = null, idleId = 0, holding = null, pressGain = 0;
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
     <i class="pt-heat" aria-hidden="true"></i>
     <button type="button" class="pt-hot" data-pt-hot="cao" ${box(S1.cao)} aria-label="騎馬的曹操"></button>
     <button type="button" class="pt-hot" data-pt-hot="troop" ${box(S1.troop)} aria-label="長長的隊伍"></button>
     <span class="pt-tag" data-pt-tag="cao" style="--x:39%;--y:12%">魏武＝曹操</span>
     <span class="pt-tag" data-pt-tag="troop" style="--x:60%;--y:30%">行役＝行軍</span>
     <button type="button" class="pt-gourd" data-pt-gourd ${box(S1.gourd)} aria-label="水壺" aria-pressed="false"><img src="${file('wang-mei-zhi-ke/game/gourd.webp')}" width="148" height="300" alt="" draggable="false"></button>
     <button type="button" class="pt-mouth" data-mg-target data-pt-mouth ${box(S1.mouth)} aria-label="士兵的嘴"></button>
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
     <span class="pt-think" data-pt-think="${i}" style="--x:${s.fx + 7}%;--y:${s.fy - 17}%" aria-hidden="true"><img src="${file('wang-mei-zhi-ke/game/plum.webp')}" width="220" height="182" alt="" draggable="false"></span>
     <i class="pt-spit" data-pt-spit="${i}" style="--x:${s.fx + .9}%;--y:${s.fy + 1.6}%" aria-hidden="true">${drop}</i>`).join('')}
     <button type="button" class="pt-plum" data-pt-plum ${box(PLUM)} aria-label="酸梅子" aria-pressed="false"><img src="${file('wang-mei-zhi-ke/game/plum.webp')}" width="220" height="182" alt="" draggable="false"></button>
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
    <div class="pt-choices" hidden>${CHOICES.map(c => `<button type="button" class="pt-choice" data-pt-choice="${c.id}">${c.label}</button>`).join('')}</div>
    <button type="button" class="pt-march" data-pt-march hidden><span class="pt-march-fill"></span><span class="pt-march-label">按住行軍</span></button>
    <p class="pt-method"></p>
    <div class="pt-summary" hidden><b>完成啦！</b><p>${KNOWLEDGE}</p></div>
    <button type="button" class="pt-listen" data-pt-listen>${ear}<span>聽這句詩</span></button>
    <p class="pt-feedback" role="status" aria-live="polite"></p>
   </div></div>
   <span class="pt-hand" aria-hidden="true">${hand}</span>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
  const stage = q('.pt-stage'), cam = q('.pt-cam'), gourd = q('[data-pt-gourd]'), mouth = q('[data-pt-mouth]'), plum = q('[data-pt-plum]'), marchBtn = q('[data-pt-march]');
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
  const marchShot = p => ({zs: MARCH.from.zs, cx: MARCH.from.cx + (MARCH.to.cx - MARCH.from.cx) * p, cy: MARCH.from.cy + (MARCH.to.cy - MARCH.from.cy) * p});
  const sceneOf = () => step >= 4 ? 3 : step === 1 ? (sub >= 2 ? 1 : 0) : step;
  const meterValue = () => {
    if (finished()) return METER[4];
    if (step === 0) return sub < 2 ? 50 : sub === 2 ? 50 : [70, 85, 100][clamp(count, 0, 2)];
    if (step === 1) return 100;
    if (step === 2) return 100 - revived.length * 23;
    return Math.round(METER[3] - (METER[3] - METER[4]) * march);
  };
  function lit() {
    if (finished()) return LIGHT[step >= 4 ? 3 : step].length;
    if (step === 0) return sub + (sub === 3 && count >= 2 ? 1 : 0);
    if (step === 1) return sub === 0 ? 0 : sub === 1 ? 0 : 1 + count;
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
    if (vk !== verseKey) { verseKey = vk; q('.pt-verse').innerHTML = fin ? LINES.map((_, n) => verseHTML(n, 99)).join('') : verseHTML(step, lit()); }
    const L = live();
    // step 0
    const s0 = !fin && step === 0, s1 = !fin && step === 1, s2 = !fin && step === 2, s3 = !fin && step === 3;
    const cao = q('[data-pt-hot="cao"]'), troop = q('[data-pt-hot="troop"]');
    cao.hidden = !(s0 && sub === 0) && !(s1 && sub === 1);
    cao.disabled = !L; troop.hidden = !(s0 && sub === 1); troop.disabled = !L;
    q('[data-pt-tag="cao"]').classList.toggle('is-on', s0 && sub >= 1);
    q('[data-pt-tag="troop"]').classList.toggle('is-on', s0 && sub >= 2);
    gourd.hidden = !s0;
    gourd.disabled = !L || sub < 2;
    gourd.setAttribute('aria-pressed', String(selected === 'gourd'));
    gourd.classList.toggle('is-cue', L && s0 && sub >= 2);
    gourd.setAttribute('aria-label', sub >= 3 ? '搖一搖水壺' : '水壺');
    mouth.hidden = !(s0 && sub === 2); mouth.disabled = !L;
    mouth.classList.toggle('is-cue', L && selected === 'gourd');
    root.classList.toggle('is-hot', s0 && sub === 3 && count >= 2 || s1 && sub < 2);
    // step 1
    q('.pt-choices').hidden = !(s1 && sub === 0);
    all('[data-pt-choice]').forEach(b => { b.disabled = !L || !(s1 && sub === 0); b.classList.toggle('is-wrong', choice === b.dataset.ptChoice && choice !== 'plum'); });
    const dream = q('[data-pt-dream]');
    dream.hidden = !(s1 && sub >= 2);
    dream.disabled = !L || !(s1 && sub === 2);
    dream.dataset.grow = String(s1 ? count : 3);
    dream.classList.toggle('is-cue', L && s1 && sub === 2);
    all('.pt-trail').forEach(t => { t.hidden = !(s1 && sub >= 2); });
    // step 2
    all('[data-pt-soldier]').forEach(b => { const i = +b.dataset.ptSoldier, on = revived.includes(i); b.hidden = !s2; b.disabled = !L || on; b.classList.toggle('is-cue', L && !on && selected === 'plum'); });
    all('[data-pt-haze]').forEach(h => { h.hidden = !s2; h.classList.toggle('is-off', revived.includes(+h.dataset.ptHaze)); });
    all('[data-pt-think]').forEach(h => { h.classList.toggle('is-on', s2 && revived.includes(+h.dataset.ptThink)); });
    all('[data-pt-spit]').forEach(h => { h.classList.toggle('is-on', s2 && revived.includes(+h.dataset.ptSpit)); });
    plum.hidden = !s2; plum.disabled = !L || revived.length >= 3;
    plum.setAttribute('aria-pressed', String(selected === 'plum'));
    // step 3
    marchBtn.hidden = !s3; marchBtn.disabled = !L;
    marchBtn.style.setProperty('--p', String(march));
    q('.pt-march-label').textContent = march > 0 && march < 1 ? '繼續按住行軍' : '按住行軍';
    root.style.setProperty('--dust', String(s3 ? 1 - march : 0));
    root.classList.toggle('is-water', fin || s3 && march >= 1);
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
    step = n; sub = 0; count = 0; revived = []; march = 0; choice = null; selected = null;
    if (step >= 4) { shot(null); render(); return; }
    shot(step === 3 ? MARCH.from : null, true);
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
    tell('四句都做完了！可以按「聽全文」再聽一次喔。');
    if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
  }
  function tapHot(id) {
    if (!live()) return;
    if (step === 0 && sub === 0 && id === 'cao') {
      research.action('cao', 'who'); ding(); sub = 1; render(); save(); idle();
      tell('他就是曹操。曹操封過魏王，所以叫「魏武」。'); return;
    }
    if (step === 0 && sub === 1 && id === 'troop') {
      research.action('troop', 'march'); ding(); sub = 2; render(); save();
      tell('行役就是行軍：一大隊士兵跟着曹操走了很遠的路。');
      busy = true; render(); shot(S1.zoom);
      later(() => { busy = false; render(); idle(); }, T(1500)); return;
    }
    if (step === 1 && sub === 1 && id === 'cao') {
      research.action('cao', 'point'); ding(); sub = 2; count = 0; busy = true; render(); save();
      tell('曹操指着前方，大聲喊話！');
      later(() => { busy = false; render(); void ensureScene().then(ok => { if (ok) idle(); }); }, T(1100));
    }
  }
  function tilt() {
    if (!live() || step !== 0 || sub !== 2) return;
    research.answer('gourd', 'mouth', true);
    selected = null; sub = 3; count = 0; busy = true; render(); save();
    gourd.classList.remove('is-drink'); void gourd.offsetWidth; gourd.classList.add('is-drink');
    pour(72.4, 52, T(700));
    tone(330, .6, .25, .08, 'triangle');
    tell('倒過來……一滴水也沒有！找不到取水的路（失汲道）。');
    later(() => { gourd.classList.remove('is-drink'); busy = false; render(); idle(); }, T(1700));
  }
  // 倒水：只掉出幾粒乾沙，沒有水。
  function pour(x, y, delay) {
    root.style.setProperty('--px', `${x}%`); root.style.setProperty('--py', `${y}%`);
    later(() => { root.classList.add('is-pour'); later(() => root.classList.remove('is-pour'), T(1000)); }, delay);
  }
  function shake() {
    if (!live() || step !== 0 || sub !== 3) return;
    research.action('gourd', `shake${count + 1}`);
    count++;
    gourd.classList.remove('is-shake'); void gourd.offsetWidth; gourd.classList.add('is-shake');
    pour(66.2, 77, T(150));
    tone(220, 0, .18, .08, 'triangle'); tone(196, .12, .18, .06, 'triangle');
    if (count < 2) { render(); save(); tell('還是空空的。再搖一下。'); idle(); return; }
    shot(null);
    finishLine('口渴量表升到紅色了！軍皆渴：大家都渴得走不動了。');
  }
  function choose(id) {
    if (!live() || step !== 1 || sub !== 0) return;
    const right = id === 'plum';
    research.answer('choice', id, right, {optionOrder: CHOICES.map(c => c.id)});
    choice = id;
    if (!right) { tone(260, 0, .25, .07, 'triangle'); render(); tell('天上一朵雲也沒有，坐着等，只會越來越渴。再想想喔。'); miss(); idle(); return; }
    ding(); sub = 1; render(); save(); tell('對！曹操想到一個好辦法。'); idle();
  }
  function grow() {
    if (!live() || step !== 1 || sub !== 2) return;
    count++;
    research.action('dream', `grow${count}`);
    tone(523 + count * 130, 0, .3, .09); tone(784 + count * 130, .08, .3, .07);
    if (count < 3) {
      render(); save(); idle();
      tell(count === 1 ? '前有大梅林——前面有一大片梅林！' : '饒子——梅子結得滿滿的！');
      return;
    }
    render();
    finishLine('甘酸可以解渴——又甜又酸，吃了就不渴！');
  }
  function revive(i) {
    if (!live() || step !== 2 || revived.includes(i)) return;
    research.answer(`soldier.${i + 1}`, 'plum', true);
    revived.push(i); selected = null;
    tone(659, 0, .25, .08); tone(988, .1, .3, .07);
    const s = SOLDIERS[i];
    const msgs = ['士卒聞之——他聽到了梅林！想起酸梅，嘴裏冒出口水。', '他也聽到了，口水也出來了，不那麼渴了。', '口皆出水——三個人都精神起來了！'];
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
  function pick(id) {
    if (!live()) return;
    if (id === 'gourd' && sub === 3) { shake(); return; }
    selected = selected === id ? null : id;
    research.action(id, selected ? 'select' : 'deselect', 'option_selected');
    render(); idle();
    tell(selected ? (id === 'gourd' ? '再點士兵的嘴。' : '再點一個士兵。') : '');
  }
  function hitMouth() {
    if (!live()) return;
    // 直接點嘴也可以：水壺自己飛過去。
    if (step === 0 && sub === 2) { selected = 'gourd'; tilt(); }
  }
  // 行軍：按住前進（約 2.5 秒走完）；快點一下前進三分之一，點三下也能走到。
  function stepMarch(delta) {
    if (step !== 3 || busy || dead || finished()) return;
    const before = march;
    march = clamp(march + delta, 0, 1);
    if (before < .5 && march >= .5) tone(523, 0, .2, .06);
    shot(marchShot(march), !!holding);
    render();
    if (march >= 1) {
      endHold(true);
      research.answer('march', 'source', true);
      tone(784); tone(1047, .1); tone(1319, .2);
      later(() => shot(null), T(500));
      finishLine('到了！前面真的有水源，大家喝個痛快。');
    }
  }
  function startHold(e) {
    if (!live() || step !== 3 || holding) return;
    pressGain = 0;
    holding = {id: e.pointerId, last: e.timeStamp || view.performance.now()};
    try { marchBtn.setPointerCapture(e.pointerId); } catch {}
    marchBtn.classList.add('is-holding');
    research.action('march', 'hold');
    const frame = now => {
      if (!holding || dead) return;
      const dt = Math.min(80, Math.max(0, now - holding.last)); holding.last = now;
      const d = dt / T(2500); pressGain += d; stepMarch(d);
      if (holding) holding.raf = view.requestAnimationFrame(frame);
    };
    holding.raf = view.requestAnimationFrame(frame);
  }
  function endHold(silent = false) {
    const h = holding; holding = null; if (!h) return;
    view.cancelAnimationFrame(h.raf);
    marchBtn.classList.remove('is-holding');
    try { marchBtn.releasePointerCapture(h.id); } catch {}
    if (!silent && !dead && march < 1 && pressGain > .04) { save(); tell('再按住，繼續走！'); idle(); }
  }

  // 示範手：每一步一開始示範一次，之後 5 秒沒動作再示範；起點、終點都量真正的按鈕位置。
  function demoTargets() {
    const cao = q('[data-pt-hot="cao"]');
    if (step === 0) return sub === 0 ? [cao] : sub === 1 ? [q('[data-pt-hot="troop"]')] : sub === 2 ? (selected === 'gourd' ? [mouth] : [gourd, mouth]) : [gourd];
    if (step === 1) return sub === 1 ? [cao] : sub === 2 ? [q('[data-pt-dream]')] : null;
    if (step === 2) { const b = all('[data-pt-soldier]').find(el => !revived.includes(+el.dataset.ptSoldier)); return b ? (selected === 'plum' ? [b] : [plum, b]) : null; }
    return [marchBtn];
  }
  function hideHand() { handGen++; q('.pt-hand').className = 'pt-hand'; }
  function playDemo(repeat) {
    hideHand();
    if (!live()) return;
    if (repeat) research.hint(`line.${step + 1}`, 'demo');
    // 選擇題不示範答案，只讓兩個選項輕輕跳一下。
    if (step === 1 && sub === 0) { root.classList.remove('is-nudge'); void root.offsetWidth; root.classList.add('is-nudge'); later(() => root.classList.remove('is-nudge'), 2600); return; }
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
    endDrag(); endHold(true); hideHand(); view.clearTimeout(idleId); timers.delete(idleId);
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

  // 6. 拖放（水壺→嘴；梅子→士兵）
  const targetsFor = key => key === 'gourd' ? [mouth] : all('[data-pt-soldier]').filter(b => !b.disabled);
  const over = (el, x, y) => { const r = el.getBoundingClientRect(), pad = 40; return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; };
  function endDrag() {
    const d = drag; drag = null; if (!d) return null;
    d.ghost?.remove(); d.el.classList.remove('is-source'); all('.is-over').forEach(el => el.classList.remove('is-over'));
    try { d.el.releasePointerCapture(d.id); } catch {}
    return d;
  }
  function down(e) {
    if (e.button > 0 || e.isPrimary === false) return;
    if (e.target.closest?.('[data-pt-march]')) { if (!marchBtn.disabled) startHold(e); return; }
    const el = e.target.closest?.('[data-pt-gourd],[data-pt-plum]');
    if (!el || drag || el.disabled || !live()) return;
    const key = el.matches('[data-pt-gourd]') ? 'gourd' : 'plum';
    if (key === 'gourd' && sub !== 2) return;
    drag = {id: e.pointerId, el, key, x: e.clientX, y: e.clientY, moved: false, ghost: null};
    try { el.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (!drag.moved) {
      drag.moved = true; drag.el.classList.add('is-source'); view.clearTimeout(idleId); q('.pt-hand').className = 'pt-hand';
      const ghost = doc.createElement('div'); ghost.className = `pt-ghost is-${drag.key}`; ghost.setAttribute('aria-hidden', 'true');
      const img = drag.el.querySelector('img'), r = img.getBoundingClientRect(), clamp = (v, a, b) => Math.round(Math.min(b, Math.max(a, v || a)));
      // 影子跟畫面上的大小差不多，只定一邊，另一邊照原圖比例。
      if (drag.key === 'gourd') ghost.style.setProperty('--gh', `${clamp(r.height * 1.1, 90, 150)}px`);
      else ghost.style.setProperty('--gw', `${clamp(r.width * 1.1, 64, 110)}px`);
      const copy = img.cloneNode(); copy.removeAttribute('width'); copy.removeAttribute('height'); ghost.append(copy);
      root.append(ghost); drag.ghost = ghost;
    }
    drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
    targetsFor(drag.key).forEach(t => t.classList.toggle('is-over', over(t, e.clientX, e.clientY)));
  }
  function up(e) {
    if (holding && e.pointerId === holding.id) { endHold(); return; }
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag(); if (!d.moved) return;
    suppressUntil = Date.now() + 600;
    if (e.type !== 'pointerup') return;
    const hit = targetsFor(d.key).find(t => over(t, e.clientX, e.clientY));
    if (hit && d.key === 'gourd') { selected = 'gourd'; tilt(); return; }
    if (hit && d.key === 'plum') { revive(+hit.dataset.ptSoldier); return; }
    research.action('drop', 'miss'); tell(d.key === 'gourd' ? '拖到士兵的嘴邊就可以了。' : '把梅子拖到士兵身上。'); miss(); idle();
  }

  // 7. 圖片：等目前這張畫和小道具圖；12 秒未到顯示「再試一次」。
  const cutouts = () => all('.pt-gourd img,.pt-plum img,.pt-dream img,.pt-think img');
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
  root.addEventListener('pointerdown', e => { down(e); idle(); }, opt);
  root.addEventListener('pointermove', move, {...opt, passive: false});
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up, opt);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.pt-stage,.pt-march') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) { endDrag(); endHold(); } }, opt);
  view.addEventListener('blur', () => { endDrag(); endHold(); }, opt);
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
    if (t.closest('[data-pt-march]')) {
      // 鍵盤或快點：前進一段；真的按住過就不再加。
      if (live() && (e.detail === 0 || pressGain < .04)) { if (march === 0) research.action('march', 'tap'); stepMarch(.34); if (march < 1) save(); }
      pressGain = 0; return;
    }
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    const hot = t.closest('[data-pt-hot]'); if (hot) { tapHot(hot.dataset.ptHot); return; }
    if (t.closest('[data-pt-gourd]')) { pick('gourd'); return; }
    if (t.closest('[data-pt-mouth]')) { hitMouth(); return; }
    if (t.closest('[data-pt-plum]')) { pick('plum'); return; }
    const sol = t.closest('[data-pt-soldier]'); if (sol) { revive(+sol.dataset.ptSoldier); return; }
    const ch = t.closest('[data-pt-choice]'); if (ch) { choose(ch.dataset.ptChoice); return; }
    if (t.closest('[data-pt-dream]')) { grow(); return; }
    // 點在畫面空白處：算一次沒點中。
    if (live() && t.closest('.pt-stage') && !t.closest('button,.pt-howto')) miss();
  }, opt);
  root.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (howto) { e.preventDefault(); closeHowto(); return; }
    if (selected && live()) { selected = null; render(); tell('放下了。'); }
  }, opt);

  if (step < 4) shot(step === 3 ? MARCH.from : null, true);
  render();
  tell('');
  void ensureScene().then(ok => { if (ok && !dead) { present(); idle(); } });
  progress();

  return {
    showSolution() {
      if (dead || solved) return;
      endDrag(); endHold(true); hideHand(); research.hint('game', 'reveal'); solved = true; selected = null; busy = false; howto = false;
      shot(null); render(); tell(`看看答案：${KNOWLEDGE}`);
    },
    reset() {
      if (dead || readOnly) return;
      endDrag(); endHold(true); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear();
      reported = false; solved = false; busy = false; speaking = false; speakGen++; verseKey = '';
      howto = true; demoKey = ''; misses = 0; missKey = ''; hideHand();
      tell(''); enter(0);
    },
    destroy() {
      if (dead) return;
      endDrag(); endHold(true); dead = true; loadGen++; speakGen++; abort.abort();
      timers.forEach(id => view.clearTimeout(id)); timers.clear();
      try { void audioContext?.close().catch(() => {}); } catch {}
      root.remove();
    }
  };
}
