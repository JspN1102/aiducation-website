// poem-games/golden-scale.mjs：金縷衣「天平和花枝」。
// 一、金縷衣放上天平左盤，天平左沉；二、「少年時」沙漏放上右盤，天平倒向沙漏；
// 三、花慢慢開，開到最美（發光）時點下去折；四、翻沙漏讓日子過去，花謝了，只能折一根空枝，和折到的花枝對比。
import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';

const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;

export const GOLDEN_SCALE = Object.freeze({
  slug: 'jin-lv-yi',
  scenes: Object.freeze(['jin-lv-yi/scene-1.webp', 'jin-lv-yi/scene-2.webp', 'jin-lv-yi/scene-3.webp', 'jin-lv-yi/scene-4.webp']),
  art: Object.freeze({
    stand: 'jin-lv-yi/game/stand.webp', beam: 'jin-lv-yi/game/beam.webp', pan: 'jin-lv-yi/game/pan.webp',
    robe: 'jin-lv-yi/game/robe.webp', glass: 'jin-lv-yi/game/hourglass.webp',
    bud: 'jin-lv-yi/game/bud.webp', half: 'jin-lv-yi/game/half.webp', bloom: 'jin-lv-yi/game/bloom.webp', wilt: 'jin-lv-yi/game/wilt.webp',
    twigFlowers: 'jin-lv-yi/game/twig-flowers.webp', twigBare: 'jin-lv-yi/game/twig-bare.webp'
  }),
  lines: Object.freeze([
    Object.freeze({text: '勸君莫惜金縷衣，', keys: Object.freeze([Object.freeze({char: '惜', pinyin: 'xī'}), Object.freeze({char: '縷', pinyin: 'lǚ'})])}),
    Object.freeze({text: '勸君惜取少年時！', keys: Object.freeze([Object.freeze({char: '惜', pinyin: 'xī'}), Object.freeze({char: '少', pinyin: 'shào'})])}),
    Object.freeze({text: '花開堪折直須折，', keys: Object.freeze([Object.freeze({char: '堪', pinyin: 'kān'}), Object.freeze({char: '須', pinyin: 'xū'}), Object.freeze({char: '折', pinyin: 'zhé'})])}),
    Object.freeze({text: '莫待無花空折枝。', keys: Object.freeze([Object.freeze({char: '空', pinyin: 'kōng'}), Object.freeze({char: '折', pinyin: 'zhé'})])})
  ]),
  say: Object.freeze({early: '再等一下，花還沒開好。', late: '花謝了，只剩空枝。', day: '過了一天。'}),
  knowledge: '時間比金子做的衣服更值得珍惜，好時光要把握喔。'
});

const G = GOLDEN_SCALE, KNOWLEDGE = G.knowledge, TOTAL = 5;
const LINE_OF = [0, 1, 2, 3, 3], SCENE_OF = [1, 2, 3, 4, 4], STEP_ID = ['robe', 'glass', 'flower', 'wait', 'twig'];
// 每句詩裏要亮起的字：[第幾個字(含重複的「折」)]
const KEY_AT = [[3, 5], [2, 4], [2, 3, 5, 6], [4, 5]];
const KEY_PY = [{3: 'xī', 5: 'lǚ'}, {2: 'xī', 4: 'shào'}, {2: 'kān', 3: 'zhé', 5: 'xū', 6: 'zhé'}, {4: 'kōng', 5: 'zhé'}];
// 每一步頂上的一句：動詞開頭、說出畫面上的東西，不超過 16 字。
const TASKS = ['把金縷衣拖到左邊秤盤', '把沙漏拖到右邊秤盤', '等花發光，就點它折下來', '點沙漏翻一翻', '點空樹枝，折下來'];
const TASK_START = ['', '少年時比金子更貴重嗎？', '花慢慢開了，開到最美會發光。', '如果一直等下去呢？', '花都謝了，枝頭空空的。'];
const HELP = ['把金縷衣拖到發亮的左邊秤盤上。', '把沙漏拖到發亮的右邊秤盤上。'];
const CLEARED = ['金縷衣好重！天平向它那邊沉下去了。', '天平倒向了沙漏！少年時光比金縷衣更貴重。', '折到了！花開得正好，就要快點折。', '', ''];
const PHASE_MS = {bud: 1500, half: 1300, bloom: 3400, wilt: 1200, bare: 1000};
const NEXT_PHASE = {bud: 'half', half: 'bloom', bloom: 'wilt', wilt: 'bare', bare: 'bud'};
const PETAL = 'M0 5C-3 4-5 0-4-3-3-5-1-5 0-4 1-5 3-5 4-3 5 0 3 4 0 5Z';
const VOICE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const HAND = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 30V10a5 5 0 0 1 10 0v16l2-.5a5 5 0 0 1 6 3.4l.4-.1a5 5 0 0 1 6 3.5l.3-.1a5 5 0 0 1 6.2 4.1L56 46c1 8-5 15-13 15H34c-5 0-8-2-11-6l-9-12a5 5 0 0 1 8-6Z" fill="#fffaf0" stroke="#5b4630" stroke-width="2.6" stroke-linejoin="round"/></svg>';
const TAP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="6" r="4.6" fill="none" stroke="#e3a548" stroke-width="1.6"/><path d="M9 6.5v8.2l-1.7-1.6a1.5 1.5 0 0 0-2.2 2.1L9.4 21h7.8l1.6-6.4-6.8-1.5V6.5a1.5 1.5 0 0 0-3 0Z" fill="#fffaf0" stroke="#5b4630" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const DRAG_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 5.5h9.5m-3.2-3.2L11 5.5 7.8 8.7" fill="none" stroke="#e3a548" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 8.5v7l-1.5-1.4a1.4 1.4 0 0 0-2 2L13.3 21h6.9l1.4-5.6-5.8-1.3V8.5a1.4 1.4 0 0 0-2.8 0Z" fill="#fffaf0" stroke="#5b4630" stroke-width="1.5" stroke-linejoin="round"/></svg>';
// 「怎麼玩」卡片：每步不超過 14 字。
const HOW = [[DRAG_ICON, '把金縷衣、沙漏拖上秤盤'], [TAP_ICON, '等花發光，點它折下來'], [TAP_ICON, '點沙漏翻一翻，再折空枝']];
const petals = n => Array.from({length: n}, (_, i) => `<svg class="gs-petal" style="--i:${i}" viewBox="-6 -6 12 12" aria-hidden="true"><path d="${PETAL}" fill="#f2bcc4" stroke="#c78390" stroke-width=".5"/></svg>`).join('');

export function mountGoldenScale(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView;
  const abort = new view.AbortController(), opt = {signal: abort.signal}, timers = new Set();
  const loadImages = createGameImageLoader({signal: abort.signal});

  // 1. 狀態：{version, at(0–4), cleared, flips(0–2)}
  let at = 0, cleared = false, flips = 0;
  const init = initialState && typeof initialState === 'object' ? initialState : {};
  if (readOnly || init.gameCompleted === true) { at = 4; cleared = true; flips = 2; }
  else if (init.version === 1 && Number.isInteger(init.at) && init.at >= 0 && init.at <= 4) {
    at = init.at; cleared = init.cleared === true && at < 4;
    flips = at >= 4 ? 2 : at === 3 && Number.isInteger(init.flips) ? Math.max(0, Math.min(1, init.flips)) : 0;
    if (at === 3) cleared = false;
  }
  let done = at === 4 && cleared, reported = done, dead = false, ready = false, solved = false, moving = false, busy = false;
  let selected = null, drag = null, suppressUntil = 0, loadGen = 0, speakGen = 0, speaking = false, audioContext = null;
  let phase = 'bud', loopGen = 0, misses = 0, help = false, idleTimer = 0, demoTimer = 0, lit = new Set(), said = new Set();
  // 新開始（未做任何一步）時先出「怎麼玩」卡，按「開始」才玩。
  let howOpen = !readOnly && !done && at === 0 && !cleared;
  const research = createProcessResearch(onResearch, {prefix: 'game.goldscale', alive: () => !dead});

  // 2. DOM
  const root = doc.createElement('section');
  root.className = 'poem-golden-scale';
  root.setAttribute('aria-label', '金縷衣：天平和花枝');
  const howId = `gs-how-${Math.random().toString(36).slice(2, 8)}`;
  const img = (key, cls, alt = '') => `<img class="${cls}" src="${file(G.art[key])}" alt="${alt}" draggable="false">`;
  root.innerHTML = `<div class="gs-layout">
  <header class="gs-head"><p class="gs-instruction"></p><span class="gs-tools"><button type="button" class="gs-howbtn" data-gs-how${readOnly ? ' hidden' : ''}>怎麼玩？</button><span class="gs-progress"></span></span></header>
  <div class="gs-stage" aria-busy="true">
   <div class="gs-cam">
    ${G.scenes.map((s, i) => `<img class="gs-scene" data-gs-scene="${i + 1}" src="${file(s)}" width="1600" height="900" alt="${['亭子裏，衣架上掛着金線織成的金縷衣，杜秋娘站在一旁。', '杜秋娘看着桌前讀書的少年。', '桃花開了，杜秋娘伸手去折花。', '花謝了，樹枝空空的。'][i]}" draggable="false">`).join('')}
    <div class="gs-bal" aria-hidden="false">
     ${img('stand', 'gs-stand')}
     <div class="gs-arm">${img('beam', 'gs-beam')}
      <div class="gs-hang gs-hang-l"><div class="gs-pan">${img('robe', 'gs-load gs-load-robe')}${img('pan', 'gs-pan-img')}<button type="button" class="gs-target" data-gs-target="left" data-mg-target aria-label="天平左邊的秤盤"></button></div></div>
      <div class="gs-hang gs-hang-r"><div class="gs-pan">${img('glass', 'gs-load gs-load-glass')}${img('pan', 'gs-pan-img')}<button type="button" class="gs-target" data-gs-target="right" aria-label="天平右邊的秤盤"></button></div></div>
     </div>
    </div>
    <button type="button" class="gs-item gs-item-robe" data-gs-item="robe" aria-pressed="false" aria-label="金縷衣，拖到天平左邊的秤盤">${img('robe', 'gs-item-img')}<span class="gs-tag">金縷衣</span></button>
    <button type="button" class="gs-item gs-item-glass" data-gs-item="glass" aria-pressed="false" aria-label="少年時的沙漏，拖到天平右邊的秤盤">${img('glass', 'gs-item-img')}<span class="gs-tag">少年時</span></button>
    <div class="gs-branch">
     <span class="gs-deco" data-gs-deco="0">${img('bloom', 'gs-deco-bloom')}${img('wilt', 'gs-deco-wilt')}${petals(4)}</span>
     <span class="gs-deco" data-gs-deco="1">${img('bloom', 'gs-deco-bloom')}${img('wilt', 'gs-deco-wilt')}${petals(4)}</span>
     <button type="button" class="gs-flower" data-gs-flower data-phase="bud" aria-label="樹枝上的桃花，開到最美的時候點一下折下來">
      ${img('bud', 'gs-f gs-f-bud')}${img('half', 'gs-f gs-f-half')}${img('bloom', 'gs-f gs-f-bloom')}${img('wilt', 'gs-f gs-f-wilt')}<i class="gs-shine" aria-hidden="true"></i>${petals(5)}
     </button>
     <button type="button" class="gs-snap" data-gs-snap aria-label="空空的樹枝，點一下折下來"><span>折</span></button>
    </div>
    <button type="button" class="gs-sand" data-gs-sand aria-label="沙漏，點一下翻過來，讓日子過去">${img('glass', 'gs-sand-img')}<span class="gs-tag">翻一翻</span></button>
   </div>
   <div class="gs-keep" aria-hidden="true">
    <figure class="gs-card" data-gs-card="0">${img('twigFlowers', 'gs-card-img')}<figcaption>花開時折：滿枝花</figcaption></figure>
    <figure class="gs-card" data-gs-card="1">${img('twigBare', 'gs-card-img')}<figcaption>花謝後折：一根空枝</figcaption></figure>
   </div>
   <i class="gs-hand" aria-hidden="true">${HAND}</i>
   <div class="gs-end" aria-hidden="true"><b>好時光，要把握</b></div>
   <div class="gs-how" role="dialog" aria-modal="false" aria-labelledby="${howId}" hidden>
    <div class="gs-how-card"><h3 class="gs-how-h" id="${howId}">怎麼玩</h3>
     <ol class="gs-how-list">${HOW.map(([icon, text], i) => `<li><span class="gs-how-n">${i + 1}</span><span class="gs-how-i">${icon}</span><span class="gs-how-t">${text}</span></li>`).join('')}</ol>
     <div class="gs-how-foot"><button type="button" class="gs-how-go" data-gs-go>開始</button></div>
    </div>
   </div>
   <div class="gs-loading" role="status"><span>畫面正在展開…</span><button type="button" data-gs-retry hidden>再試一次</button></div>
  </div>
  <div class="gs-side">
   <p class="gs-verse" data-gs-verse></p>
   <div class="gs-summary" hidden><b>金縷衣</b><p>${KNOWLEDGE}</p></div>
   <div class="gs-actionline"><button type="button" class="gs-next" data-gs-next hidden>下一句 <span aria-hidden="true">→</span></button><button type="button" class="gs-listen" data-gs-listen>${VOICE}<span>聽這句詩</span></button></div>
   <p class="gs-feedback" role="status" aria-live="polite"></p>
  </div>
 </div>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
  const stage = q('.gs-stage'), cam = q('.gs-cam'), flower = q('[data-gs-flower]'), hand = q('.gs-hand');
  const later = (fn, ms) => { const id = view.setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
  const tell = t => { if (!dead) q('.gs-feedback').textContent = t; };
  const state = () => ({version: 1, at, cleared, flips});
  const save = () => { if (!readOnly && !solved && !dead) onState?.(state()); };
  const finished = () => done || solved || readOnly;
  const count = () => finished() ? TOTAL : at + (cleared ? 1 : 0);
  const progress = () => onProgress?.({completed: count(), total: TOTAL});
  const live = () => !dead && ready && !moving && !finished() && !howOpen;
  const scene = () => finished() ? 4 : SCENE_OF[at];
  const lineNo = () => finished() ? 3 : LINE_OF[at];
  if (reducedMotion) root.classList.add('is-reduced');
  const slow = reducedMotion ? 1.4 : 1;

  // 3. render
  function verseHtml() {
    const li = lineNo(), text = G.lines[li].text, keys = KEY_AT[li], allLit = finished() || cleared;
    return [...text].map((ch, i) => {
      if (!keys.includes(i)) return `<span class="gs-ch${/[，。！]/.test(ch) ? ' gs-punct' : ''}">${ch}</span>`;
      const on = allLit || lit.has(i);
      return `<button type="button" class="gs-key${on ? ' is-lit' : ''}" data-gs-key="${li}:${i}" aria-label="聽「${ch}」的讀音 ${KEY_PY[li][i]}"><small>${KEY_PY[li][i]}</small><b>${ch}</b></button>`;
    }).join('');
  }
  function render() {
    const had = root.contains(doc.activeElement) ? doc.activeElement : null, fin = finished(), sc = scene();
    root.dataset.step = fin ? 'done' : String(at);
    root.classList.toggle('is-done', fin);
    root.classList.toggle('is-cleared', cleared && !fin);
    q('.gs-instruction').textContent = fin ? '金縷衣，完成啦！' : cleared ? '點「下一句」繼續' : at === 3 && flips === 1 ? '再點沙漏翻一次' : TASKS[at];
    const howOn = howOpen && ready && !dead;
    q('.gs-how').hidden = !howOn; root.classList.toggle('is-how', howOn);
    const chip = q('.gs-progress'), n = fin ? TOTAL : Math.min(TOTAL, at + 1);
    chip.textContent = `${n} / ${TOTAL}`;
    chip.setAttribute('aria-label', `第 ${n} 步，共 ${TOTAL} 步`);
    all('[data-gs-scene]').forEach(el => el.classList.toggle('is-on', +el.dataset.gsScene === sc));
    const robeOn = fin || at > 0 || cleared, glassOn = fin || at > 1 || (at === 1 && cleared);
    root.style.setProperty('--tilt', glassOn ? '15deg' : robeOn ? '-12deg' : '0deg');
    q('.gs-bal').classList.toggle('is-on', !fin && at <= 1);
    q('.gs-load-robe').classList.toggle('is-on', robeOn);
    q('.gs-load-glass').classList.toggle('is-on', glassOn);
    all('[data-gs-item]').forEach(el => {
      const id = el.dataset.gsItem, mine = id === 'robe' ? 0 : 1, show = !fin && at === mine && !cleared;
      el.hidden = !show; el.disabled = !show || !live();
      el.setAttribute('aria-pressed', String(selected === id));
      el.classList.toggle('is-cue', show && live() && !selected);
      el.classList.toggle('is-help', show && live() && help);
    });
    all('[data-gs-target]').forEach(el => {
      const side = el.dataset.gsTarget, active = !fin && !cleared && ((side === 'left' && at === 0) || (side === 'right' && at === 1));
      el.hidden = !active; el.disabled = !active || !live();
      el.classList.toggle('is-cue', active && live() && (!!selected || help));
    });
    q('.gs-branch').classList.toggle('is-on', fin || at >= 2);
    all('[data-gs-deco]').forEach(el => {
      const k = +el.dataset.gsDeco, gone = fin || at === 4 || (at === 3 && flips > k);
      el.classList.toggle('is-gone', gone);
    });
    const fOn = !fin && at === 2 && !cleared;
    flower.hidden = !fOn && !(at === 2 && cleared && !fin);
    flower.classList.toggle('is-picked', at === 2 && cleared);
    flower.disabled = !fOn || !live();
    flower.dataset.phase = phase;
    flower.classList.toggle('is-help', help && phase === 'bloom');
    const snapOn = !fin && at === 4 && !cleared;
    q('[data-gs-snap]').hidden = !snapOn; q('[data-gs-snap]').disabled = !snapOn || !live();
    const sand = q('[data-gs-sand]'), sandShow = !fin && at === 3;
    sand.hidden = !sandShow; sand.disabled = !sandShow || !live() || busy;
    sand.classList.toggle('is-cue', sandShow && live() && !busy);
    q('[data-gs-card="0"]').classList.toggle('is-on', fin || at > 2 || (at === 2 && cleared));
    q('[data-gs-card="1"]').classList.toggle('is-on', fin);
    q('.gs-keep').classList.toggle('is-compare', fin);
    q('.gs-end').classList.toggle('is-on', fin);
    const vh = verseHtml(), verse = q('[data-gs-verse]');
    if (verse.dataset.html !== vh) {
      const key = had?.dataset?.gsKey;
      verse.innerHTML = vh; verse.dataset.html = vh;
      if (key) verse.querySelector(`[data-gs-key="${key}"]`)?.focus({preventScroll: true});
    }
    q('.gs-summary').hidden = !fin;
    const next = q('[data-gs-next]');
    next.hidden = fin || !cleared || at > 2;
    next.disabled = next.hidden || !ready || moving;
    const l = q('[data-gs-listen]');
    l.classList.toggle('is-busy', speaking); l.setAttribute('aria-disabled', String(speaking));
    l.querySelector('span').textContent = speaking ? '仔細聽…' : '聽這句詩';
    camera();
    if (had && (had.disabled || had.closest('[hidden]') || !root.contains(had))) [q('[data-gs-go]'), next, ...all('[data-gs-item],[data-gs-flower],[data-gs-sand],[data-gs-snap]'), l].find(el => !el.disabled && !el.closest('[hidden]'))?.focus({preventScroll: true});
  }
  // 鏡頭：focus 點(%) 和倍數；平移夾在畫面內。
  function camera() {
    const fin = finished();
    let f = [50, 50, 1];
    if (!fin && at === 0 && cleared) f = [80, 56, 1.22];
    else if (!fin && at === 1 && cleared) f = [80, 56, 1.32];
    else if (!fin && at === 2 && !cleared) f = [80, 22, 1.3];
    const [fx, fy, s] = f, clamp = v => Math.max(100 - 100 * s, Math.min(0, v));
    cam.style.setProperty('--s', String(s));
    cam.style.setProperty('--tx', `${clamp(50 - fx * s).toFixed(2)}%`);
    cam.style.setProperty('--ty', `${clamp(50 - fy * s).toFixed(2)}%`);
  }

  // 4. 聲音：新的一條會打斷舊的；舊的回 null，鏈條就停下。
  async function speak(target, auto = false) {
    if (dead) return null;
    const token = ++speakGen;
    speaking = true; render();
    let ok = false, timer;
    try { ok = await Promise.race([Promise.resolve(playAudio?.(target)), new Promise(resolve => { timer = later(() => resolve(false), 15000); })]); } catch { ok = false; }
    view.clearTimeout(timer); timers.delete(timer);
    if (dead || token !== speakGen) return null;
    speaking = false;
    if (ok === false) { research.error('audio', 'audio_unavailable'); if (!auto) tell('朗讀暫時未能播放，可以先看詩句，稍後再試。'); }
    render();
    return ok;
  }
  // 一句詩完成時整句朗讀一次；提示句每一步最多說一次。不自動讀單字。
  const recite = line => void speak({text: G.lines[line].text}, true);
  function sayOnce(text) { const k = `${at}:${text}`; if (said.has(k)) return; said.add(k); void speak({text}, true); }
  function ctx() { try { audioContext ??= new (view.AudioContext || view.webkitAudioContext)(); if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {}); return audioContext; } catch { return null; } }
  function tone(freq, delay = 0, dur = .35, type = 'sine', vol = .12, to) {
    const c = ctx(); if (!c) return;
    try {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
    } catch {}
  }
  const clunk = () => { tone(150, 0, .3, 'triangle', .16, 90); tone(620, .05, .5, 'sine', .06); };
  const chime = () => { tone(784, 0, .4); tone(1175, .1, .5); tone(1568, .2, .6, 'sine', .08); };
  const snip = () => { tone(2400, 0, .06, 'square', .05, 900); tone(330, .05, .25, 'triangle', .08); };
  const soft = () => tone(520, 0, .25, 'sine', .07, 400);

  // 5. 玩法
  function presentStep() {
    if (!ready || finished() || dead) return;
    research.present(`step.${STEP_ID[at]}`, {position: at, total: TOTAL, lineIndex: LINE_OF[at]});
    if (!howOpen) beginStep();
  }
  // 每步開始：示範手勢一次；之後 5 秒沒動再示範。
  function beginStep() {
    if (!ready || finished() || dead || howOpen) return;
    if (TASK_START[at] && !cleared) tell(TASK_START[at]);
    view.clearTimeout(demoTimer); timers.delete(demoTimer);
    demoTimer = later(showHand, reducedMotion ? 300 : 700);
  }
  function openHow(user = false) {
    if (dead || readOnly) return;
    endDrag(); selected = null; hideHand(); view.clearTimeout(demoTimer); timers.delete(demoTimer);
    howOpen = true; loopGen++; phase = 'bud';
    render();
    if (user) q('[data-gs-go]').focus({preventScroll: true});
  }
  function closeHow() {
    if (!howOpen || dead) return;
    howOpen = false; render();
    if (!finished()) { if (at === 2 && !cleared) startLoop(); beginStep(); }
  }
  function pan(id) { // 物件放上秤盤
    const want = at === 0 ? 'robe' : 'glass';
    if (!live() || cleared || id !== want || at > 1) return;
    selected = null; cleared = true; hideHand();
    research.answer(`step.${STEP_ID[at]}`, at === 0 ? 'pan.left' : 'pan.right', true);
    lit = new Set(KEY_AT[at]);
    clunk(); later(chime, 650);
    moving = true; render(); save(); progress(); tell(CLEARED[at]);
    later(() => { moving = false; render(); }, 1500 * slow);
    recite(at);
  }
  function pick(id) {
    if (!live() || cleared) return;
    selected = selected === id ? null : id;
    research.action(`item.${id}`, selected ? 'select' : 'deselect', 'option_selected');
    if (selected) lit.add(at === 0 ? 5 : 4);
    render(); tell(selected ? `再點${at === 0 ? '左' : '右'}邊發亮的秤盤，放上去。` : '');
  }
  function hitTarget(side) {
    if (!live()) return;
    if (selected) { pan(selected); return; }
    research.hint(`pan.${side}`, 'explanation');
    miss(`先點${at === 0 ? '金縷衣' : '沙漏'}，再點這個秤盤。`);
  }
  // 拖放步驟錯兩次：物件和秤盤一起發亮，再給一句準確提示。
  function miss(text) {
    misses += 1; if (misses >= 2) help = true;
    render(); tell(help ? HELP[at] : text);
  }
  function next() {
    if (!ready || moving || finished() || !cleared || at > 2) return;
    research.action(`step.${STEP_ID[at]}`, 'next');
    at += 1; cleared = false; lit = new Set(); selected = null; misses = 0; help = false; hideHand();
    moving = true; render(); save(); progress(); tell('');
    later(() => { moving = false; ensureScene(); }, 1300 * slow);
  }
  // 花的循環：花苞 → 半開 → 盛開(發光，可以折) → 謝 → 空枝 → 再長花苞
  function startLoop() {
    if (!live() || at !== 2 || cleared) return;
    const gen = ++loopGen;
    const step = p => {
      if (dead || gen !== loopGen || at !== 2 || cleared || finished()) return;
      phase = p;
      if (p === 'bloom') { lit.add(2); lit.add(5); soft(); }
      if (p === 'wilt') { misses += 1; research.action('step.flower', 'missed'); if (misses >= 2) help = true; tell('哎呀，花謝了……下一朵快開了，看準時機喔。'); }
      if (p === 'bud' && help) tell('下一朵花快開了，等它發光就點下去。');
      render();
      if (p === 'bloom' && help) { tell('這一朵開得正好，快點它折下來！'); return; }
      later(() => step(NEXT_PHASE[p]), PHASE_MS[p] * (p === 'bloom' ? (reducedMotion ? 1.5 : 1) : slow));
    };
    step('bud');
  }
  function tapFlower() {
    if (!live() || at !== 2 || cleared) return;
    hideHand(); armIdle();
    if (phase === 'bloom') {
      loopGen++; cleared = true; lit = new Set(KEY_AT[2]);
      research.answer('step.flower', 'bloom', true);
      snip(); later(chime, 300);
      moving = true; render(); save(); progress(); tell(CLEARED[2]);
      later(() => { moving = false; render(); }, 1300 * slow);
      recite(2);
      return;
    }
    const early = phase === 'bud' || phase === 'half';
    research.answer('step.flower', early ? 'early' : 'late', false);
    misses += 1; if (misses >= 2) help = true;
    flower.classList.remove('is-shake'); void flower.offsetWidth; flower.classList.add('is-shake');
    tell(early ? '再等一下，花還沒開好。等它開到最美、發光再點。' : '花謝了，只剩空枝。等下一朵花開吧。');
    sayOnce(early ? G.say.early : G.say.late);
    render();
  }
  function flip() {
    if (!live() || at !== 3 || busy) return;
    busy = true; hideHand(); flips += 1;
    research.action('step.wait', `flip.${flips}`);
    const sand = q('[data-gs-sand]');
    sand.classList.add('is-flip'); soft(); later(() => tone(440, 0, .5, 'sine', .05, 300), 400);
    render(); save(); tell(flips === 1 ? '過了一天……樹上的花謝了一朵。' : '又過了一天……花都謝了。');
    sayOnce(G.say.day);
    later(() => {
      sand.classList.add('is-noanim'); sand.classList.remove('is-flip'); void sand.offsetWidth; sand.classList.remove('is-noanim');
      busy = false;
      if (flips < 2) { render(); armIdle(); return; }
      at = 4; cleared = false; lit = new Set([4]); misses = 0; help = false;
      render(); save(); progress();
      presentStep();
    }, 1700 * slow);
  }
  function snap() {
    if (!live() || at !== 4 || cleared) return;
    hideHand(); cleared = true; done = true; lit = new Set(KEY_AT[3]);
    research.answer('step.twig', 'branch', true);
    snip();
    render(); save(); progress(); tell('只折到一根空枝……花開的時候不折，就太遲了。');
    recite(3);
    if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
  }

  // 閒置示範手勢
  function hideHand() { hand.classList.remove('is-on'); view.clearTimeout(idleTimer); timers.delete(idleTimer); }
  function armIdle() {
    view.clearTimeout(idleTimer); timers.delete(idleTimer);
    if (finished()) return;
    idleTimer = later(showHand, 5000);
  }
  function showHand() {
    if (!live() || cleared) { armIdle(); return; }
    const sr = stage.getBoundingClientRect(), pt = el => { const r = el.getBoundingClientRect(); return [((r.left + r.width / 2 - sr.left) / sr.width * 100).toFixed(1), ((r.top + r.height / 2 - sr.top) / sr.height * 100).toFixed(1)]; };
    let a, b;
    if (at <= 1) { a = pt(q(`[data-gs-item="${at === 0 ? 'robe' : 'glass'}"]`)); b = pt(q(`[data-gs-target="${at === 0 ? 'left' : 'right'}"]`)); }
    else if (at === 2) { if (phase !== 'bloom') { idleTimer = later(showHand, 600); return; } a = b = pt(flower); }
    else if (at === 3) a = b = pt(q('[data-gs-sand]'));
    else a = b = pt(q('[data-gs-snap]'));
    hand.style.setProperty('--x0', `${a[0]}%`); hand.style.setProperty('--y0', `${a[1]}%`);
    hand.style.setProperty('--x1', `${b[0]}%`); hand.style.setProperty('--y1', `${b[1]}%`);
    hand.classList.toggle('is-drag', at <= 1);
    hand.classList.remove('is-on'); void hand.offsetWidth; hand.classList.add('is-on');
    research.hint(`step.${STEP_ID[at]}`, 'demo');
    later(() => { hand.classList.remove('is-on'); armIdle(); }, 4400);
  }

  // 6. 拖放（金縷衣、沙漏）
  const activeTarget = () => q(`[data-gs-target="${at === 0 ? 'left' : 'right'}"]`);
  const over = (x, y) => { const r = activeTarget().getBoundingClientRect(), pad = 64; return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; };
  function endDrag() {
    const d = drag; drag = null; if (!d) return null;
    d.ghost?.remove(); d.el.classList.remove('is-source'); activeTarget()?.classList.remove('is-over');
    try { d.el.releasePointerCapture(d.id); } catch {}
    return d;
  }
  function down(e) {
    hideHand(); if (!finished()) armIdle();
    const el = e.target.closest?.('[data-gs-item]');
    if (!el || drag || el.disabled || e.button > 0 || e.isPrimary === false || !live()) return;
    drag = {id: e.pointerId, el, key: el.dataset.gsItem, x: e.clientX, y: e.clientY, moved: false, ghost: null};
    try { el.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (!drag.moved) {
      drag.moved = true; drag.el.classList.add('is-source');
      const r = drag.el.querySelector('img').getBoundingClientRect(), ghost = doc.createElement('div');
      ghost.className = 'gs-ghost'; ghost.setAttribute('aria-hidden', 'true');
      ghost.style.width = `${r.width}px`; ghost.style.height = `${r.height}px`;
      ghost.innerHTML = `<img src="${file(G.art[drag.key])}" alt="" draggable="false">`;
      root.append(ghost); drag.ghost = ghost;
      lit.add(at === 0 ? 5 : 4); render();
    }
    drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
    activeTarget().classList.toggle('is-over', over(e.clientX, e.clientY));
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag(); if (!d.moved) return;
    suppressUntil = Date.now() + 600;
    if (e.type !== 'pointerup' || !live()) return;
    if (over(e.clientX, e.clientY)) pan(d.key);
    else { research.action('drop', 'miss'); miss(`放到${at === 0 ? '左' : '右'}邊發亮的秤盤上喔。`); }
  }

  // 7. 圖片
  async function load(retry = false) {
    const need = [...all('img:not(.gs-scene)'), q(`[data-gs-scene="${scene()}"]`)];
    const ok = im => im.complete && im.naturalWidth > 0, box = q('.gs-loading'), token = ++loadGen;
    const show = () => { ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); render(); if (!finished()) { presentStep(); if (at === 2 && !cleared && !howOpen) startLoop(); } };
    if (!retry && need.every(ok)) { show(); return; }
    if (retry) research.retry('assets');
    ready = false; box.hidden = false; box.querySelector('span').textContent = '畫面正在展開…'; q('[data-gs-retry]').hidden = true; stage.setAttribute('aria-busy', 'true'); render();
    const unavailable = () => {
      if (dead || token !== loadGen) return;
      research.error('assets');
      box.querySelector('span').textContent = '圖片還在載入，可以再試一次。'; q('[data-gs-retry]').hidden = false; stage.setAttribute('aria-busy', 'false');
    };
    try {
      if (retry) need.filter(im => !ok(im)).forEach(im => { const u = new URL(im.src); u.searchParams.set('retry', String(token)); im.src = u.href; });
      await loadImages(need, {onTimeout: unavailable});
      if (!dead && token === loadGen) show();
    } catch { unavailable(); }
  }
  function ensureScene() {
    const im = q(`[data-gs-scene="${scene()}"]`);
    if (im.complete && im.naturalWidth > 0) { render(); presentStep(); if (at === 2 && !cleared && !howOpen) startLoop(); }
    else void load();
  }

  // 8. 事件
  root.addEventListener('pointerdown', down, opt);
  root.addEventListener('pointermove', move, {...opt, passive: false});
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) root.addEventListener(type, up, opt);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, e => { if (e.target.closest?.('.gs-stage') && e.cancelable) e.preventDefault(); }, opt);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) endDrag(); }, opt);
  view.addEventListener('blur', () => endDrag(), opt);
  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-gs-retry]')) { void load(true); return; }
    if (t.closest('[data-gs-go]')) { closeHow(); return; }
    if (t.closest('[data-gs-how]')) { openHow(true); return; }
    if (t.closest('[data-gs-listen]')) { if (!speaking) { research.hint(`line.${lineNo()}`, 'audio'); void speak({text: G.lines[lineNo()].text}); } return; }
    const key = t.closest('[data-gs-key]');
    if (key) {
      const [li, i] = key.dataset.gsKey.split(':').map(Number), ch = [...G.lines[li].text][i];
      research.hint(`key.${li}.${i}`, 'audio');
      void speak({char: ch, pinyin: KEY_PY[li][i]});
      return;
    }
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    if (t.closest('[data-gs-next]')) { next(); return; }
    const item = t.closest('[data-gs-item]');
    if (item) { pick(item.dataset.gsItem); return; }
    const target = t.closest('[data-gs-target]');
    if (target) { hitTarget(target.dataset.gsTarget); return; }
    if (t.closest('[data-gs-flower]')) { tapFlower(); return; }
    if (t.closest('[data-gs-sand]')) { flip(); return; }
    if (t.closest('[data-gs-snap]')) snap();
  }, opt);
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && howOpen) { e.preventDefault(); closeHow(); return; }
    if (e.key === 'Escape' && selected && live()) { selected = null; render(); tell('放下了。'); }
  }, opt);

  render();
  tell('');
  void load();
  progress();

  return {
    showSolution() {
      if (dead || solved) return;
      endDrag(); research.hint('game', 'reveal'); loopGen++; hideHand();
      solved = true; selected = null; howOpen = false; render(); tell(`看看答案：${KNOWLEDGE}`);
    },
    reset() {
      if (dead || readOnly) return;
      endDrag(); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear();
      at = 0; cleared = false; flips = 0; done = false; reported = false; solved = false; selected = null; moving = false; busy = false;
      speaking = false; speakGen++; loopGen++; phase = 'bud'; misses = 0; help = false; lit = new Set(); said = new Set(); howOpen = true;
      render(); tell(''); onState?.(state()); progress(); void load();
    },
    destroy() {
      if (dead) return;
      endDrag(); dead = true; loadGen++; speakGen++; loopGen++; abort.abort();
      timers.forEach(id => view.clearTimeout(id)); timers.clear();
      try { void audioContext?.close().catch(() => {}); } catch {}
      root.remove();
    }
  };
}
