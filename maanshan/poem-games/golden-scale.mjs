// poem-games/golden-scale.mjs：金縷衣「天平和花枝」。
// 一、金縷衣放上天平左盤，天平左沉；二、「少年時」沙漏放上右盤，天平倒向沙漏；
// 三、桃花開滿枝頭：按住花枝往下拉（或點）三下，樹枝一下比一下彎，「啪」一聲折斷，花枝飛進花瓶；
// 四、翻一次沙漏讓日子過去，花謝了，同樣拉三下只折到一根空枝，和花瓶裏的花枝對比。
// 詩句照平常字體顯示，不標紅、不加拼音。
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
    Object.freeze({text: '勸君莫惜金縷衣，'}),
    Object.freeze({text: '勸君惜取少年時！'}),
    Object.freeze({text: '花開堪折直須折，'}),
    Object.freeze({text: '莫待無花空折枝。'})
  ]),
  say: Object.freeze({early: '再等一下，花還沒開好。', late: '花謝了，只剩空枝。', day: '過了一天。'}),
  knowledge: '時間比金子做的衣服更值得珍惜，好時光要把握喔。'
});

const G = GOLDEN_SCALE, KNOWLEDGE = G.knowledge, TOTAL = 5;
const LINE_OF = [0, 1, 2, 3, 3], SCENE_OF = [1, 2, 3, 4, 4], STEP_ID = ['robe', 'glass', 'flower', 'wait', 'twig'];
// 每一步頂上的一句：動詞開頭、說出畫面上的東西，不超過 16 字。
const TASKS = ['拖金縷衣，放上左邊秤盤', '拖沙漏，放上右邊秤盤', '按住花枝往下拉，拉三下', '點沙漏，讓日子過去', '按住空樹枝往下拉，拉三下'];
const TASK_START = ['', '少年時比金子更貴重嗎？', '桃花開得正好！按住花枝往下拉，拉三下就折下來了。也可以點三下。', '如果一直等下去呢？', '花都謝了，枝頭空空的。'];
const HELP = ['按住金縷衣，拖到發亮的左邊秤盤上。', '按住沙漏，拖到發亮的右邊秤盤上。'];
const CLEARED = ['金縷衣好重！天平向它那邊沉下去了。', '天平倒向了沙漏！少年時光比金縷衣更貴重。', '折下來了！花開堪折直須折：花開得正好，就要快點折。', '', ''];
const PULLS = 3, PULL_SAY = ['', '樹枝彎下來了，再拉！', '快斷了，再拉一下！'];
const PETAL = 'M0 5C-3 4-5 0-4-3-3-5-1-5 0-4 1-5 3-5 4-3 5 0 3 4 0 5Z';
const VOICE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
const HAND = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M24 30V10a5 5 0 0 1 10 0v16l2-.5a5 5 0 0 1 6 3.4l.4-.1a5 5 0 0 1 6 3.5l.3-.1a5 5 0 0 1 6.2 4.1L56 46c1 8-5 15-13 15H34c-5 0-8-2-11-6l-9-12a5 5 0 0 1 8-6Z" fill="#fffaf0" stroke="#5b4630" stroke-width="2.6" stroke-linejoin="round"/></svg>';
const TAP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="6" r="4.6" fill="none" stroke="#e3a548" stroke-width="1.6"/><path d="M9 6.5v8.2l-1.7-1.6a1.5 1.5 0 0 0-2.2 2.1L9.4 21h7.8l1.6-6.4-6.8-1.5V6.5a1.5 1.5 0 0 0-3 0Z" fill="#fffaf0" stroke="#5b4630" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const DRAG_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 5.5h9.5m-3.2-3.2L11 5.5 7.8 8.7" fill="none" stroke="#e3a548" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 8.5v7l-1.5-1.4a1.4 1.4 0 0 0-2 2L13.3 21h6.9l1.4-5.6-5.8-1.3V8.5a1.4 1.4 0 0 0-2.8 0Z" fill="#fffaf0" stroke="#5b4630" stroke-width="1.5" stroke-linejoin="round"/></svg>';
// 「怎麼玩」卡片：每步不超過 14 字。
const PULL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 2.5v8.5m-3-3 3 3 3-3" fill="none" stroke="#e3a548" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 6.5v8.2l-1.7-1.6a1.5 1.5 0 0 0-2.2 2.1L9.4 21h7.8l1.6-6.4-6.8-1.5V6.5a1.5 1.5 0 0 0-3 0Z" fill="#fffaf0" stroke="#5b4630" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const HOW = [[DRAG_ICON, '把金縷衣、沙漏拖上秤盤'], [PULL_ICON, '花枝往下拉三下，折下來'], [TAP_ICON, '點沙漏翻一翻，再折空枝']];
// 青花小花瓶：折到的花枝插在裏面，一直留在畫面左下角。
const VASE = '<svg class="gs-vase-svg" viewBox="0 0 60 80" aria-hidden="true"><path d="M22 4h16v4c0 3 8 8 11 18 4 13 1 30-6 42-2 4-5 6-8 6H25c-3 0-6-2-8-6-7-12-10-29-6-42 3-10 11-15 11-18Z" fill="#f8f5ec" stroke="#2f4f86" stroke-width="2"/><path d="M14 30c10 4 22 4 32 0M13 60c11 4 23 4 34 0" fill="none" stroke="#2f4f86" stroke-width="1.6"/><path d="M23 45c3-6 11-6 14 0s-4 10-7 7 0-7 4-4" fill="none" stroke="#3d64a8" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="30" cy="5" rx="9" ry="2.4" fill="#e4dfd2" stroke="#2f4f86" stroke-width="1.6"/></svg>';
const DOWN = '<svg viewBox="0 0 16 22" aria-hidden="true"><path d="M8 2v16m-6-6 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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
    flips = at >= 4 ? 2 : 0; // 現在翻一次就過完；舊存檔停在翻過一次的，也從頭翻。
    if (at === 3) cleared = false;
  }
  let done = at === 4 && cleared, reported = done, dead = false, ready = false, solved = false, moving = false, busy = false;
  let selected = null, drag = null, suppressUntil = 0, loadGen = 0, speakGen = 0, speaking = false, audioContext = null;
  let pulls = 0, pullLive = 0, breaking = false, misses = 0, help = false, idleTimer = 0, demoTimer = 0, said = new Set();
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
      <div class="gs-hang gs-hang-l"><div class="gs-pan">${img('pan', 'gs-pan-img')}${img('robe', 'gs-load gs-load-robe')}<button type="button" class="gs-target" data-gs-target="left" data-mg-target aria-label="天平左邊的秤盤"></button><span class="gs-heavy" data-gs-heavy="left">金縷衣重</span></div></div>
      <div class="gs-hang gs-hang-r"><div class="gs-pan">${img('pan', 'gs-pan-img')}${img('glass', 'gs-load gs-load-glass')}<button type="button" class="gs-target" data-gs-target="right" aria-label="天平右邊的秤盤"></button><span class="gs-heavy" data-gs-heavy="right">時光更重</span></div></div>
     </div>
    </div>
    <button type="button" class="gs-item gs-item-robe" data-gs-item="robe" aria-pressed="false" aria-label="金縷衣，拖到天平左邊的秤盤">${img('robe', 'gs-item-img')}<span class="gs-tag">金縷衣</span></button>
    <button type="button" class="gs-item gs-item-glass" data-gs-item="glass" aria-pressed="false" aria-label="少年時的沙漏，拖到天平右邊的秤盤">${img('glass', 'gs-item-img')}<span class="gs-tag">少年時</span></button>
    <div class="gs-branch">
     <span class="gs-deco" data-gs-deco="0">${img('bloom', 'gs-deco-bloom')}${img('wilt', 'gs-deco-wilt')}${petals(4)}</span>
     <span class="gs-deco" data-gs-deco="1">${img('bloom', 'gs-deco-bloom')}${img('wilt', 'gs-deco-wilt')}${petals(4)}</span>
     <button type="button" class="gs-twig" data-gs-twig data-kind="flowers" aria-label="開滿桃花的樹枝：按住往下拉，或點一下，拉三下折下來">
      <span class="gs-twig-bend">${img('twigFlowers', 'gs-twig-img gs-twig-flowers')}${img('twigBare', 'gs-twig-img gs-twig-bare')}</span>
      <span class="gs-pull" aria-hidden="true">${DOWN}<b>往下拉</b><span class="gs-dots"><i></i><i></i><i></i></span></span>
     </button>
     <span class="gs-crack" aria-hidden="true">啪！</span>
     <span class="gs-fall gs-fall-flower" aria-hidden="true">${petals(8)}</span>
     <span class="gs-fall gs-fall-twig" aria-hidden="true">${petals(4)}</span>
    </div>
    <button type="button" class="gs-sand" data-gs-sand aria-label="沙漏，點一下翻過來，讓日子過去">${img('glass', 'gs-sand-img')}<span class="gs-tag">翻一翻</span></button>
   </div>
   <div class="gs-vase" aria-hidden="true">${img('twigFlowers', 'gs-vase-twig')}${VASE}<span class="gs-vase-tag">花開時折的</span></div>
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
  const stage = q('.gs-stage'), cam = q('.gs-cam'), twig = q('[data-gs-twig]'), hand = q('.gs-hand');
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
  const verseText = () => G.lines[lineNo()].text;
  function render() {
    const had = root.contains(doc.activeElement) ? doc.activeElement : null, fin = finished(), sc = scene();
    root.dataset.step = fin ? 'done' : String(at);
    root.classList.toggle('is-done', fin);
    root.classList.toggle('is-cleared', cleared && !fin);
    q('.gs-instruction').textContent = fin ? '金縷衣，完成啦！' : cleared ? '點「下一句」繼續' : TASKS[at];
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
    q('[data-gs-heavy="left"]').classList.toggle('is-on', robeOn && !glassOn);
    q('[data-gs-heavy="right"]').classList.toggle('is-on', glassOn);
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
      const gone = fin || at === 4 || (at === 3 && flips > 0);
      el.classList.toggle('is-gone', gone);
    });
    // 花枝：第三步開滿花，第五步是空枝；拉一下彎一點，第三下折斷。
    const twigStep = !fin && (at === 2 || at === 4), twigOn = twigStep && (!cleared || breaking);
    twig.hidden = !twigOn; twig.disabled = !twigOn || !live() || breaking;
    twig.dataset.kind = at === 4 ? 'bare' : 'flowers';
    twig.setAttribute('aria-label', at === 4 ? '空空的樹枝：按住往下拉，或點一下，拉三下折下來' : '開滿桃花的樹枝：按住往下拉，或點一下，拉三下折下來');
    twig.style.setProperty('--bend', `${breaking ? -42 : -(Math.min(pulls, PULLS - 1) * 14 + pullLive * 10)}deg`);
    twig.classList.toggle('is-broken', breaking);
    twig.classList.toggle('is-cue', twigOn && live() && !breaking);
    twig.classList.toggle('is-help', twigOn && help);
    all('.gs-dots i').forEach((el, i) => el.classList.toggle('is-on', i < pulls));
    q('.gs-crack').classList.toggle('is-on', breaking);
    q('.gs-vase').classList.toggle('is-on', !fin && (at > 2 || (at === 2 && cleared)));
    const sand = q('[data-gs-sand]'), sandShow = !fin && at === 3;
    sand.hidden = !sandShow; sand.disabled = !sandShow || !live() || busy;
    sand.classList.toggle('is-cue', sandShow && live() && !busy);
    q('[data-gs-card="0"]').classList.toggle('is-on', fin);
    q('[data-gs-card="1"]').classList.toggle('is-on', fin);
    q('.gs-keep').classList.toggle('is-compare', fin);
    q('.gs-end').classList.toggle('is-on', fin);
    const verse = q('[data-gs-verse]');
    if (verse.textContent !== verseText()) verse.textContent = verseText();
    q('.gs-summary').hidden = !fin;
    const next = q('[data-gs-next]');
    next.hidden = fin || !cleared || at > 2;
    next.disabled = next.hidden || !ready || moving;
    const l = q('[data-gs-listen]');
    l.classList.toggle('is-busy', speaking); l.setAttribute('aria-disabled', String(speaking));
    l.querySelector('span').textContent = speaking ? '仔細聽…' : '聽這句詩';
    camera();
    if (had && (had.disabled || had.closest('[hidden]') || !root.contains(had))) [q('[data-gs-go]'), next, ...all('[data-gs-item],[data-gs-twig],[data-gs-sand]'), l].find(el => !el.disabled && !el.closest('[hidden]'))?.focus({preventScroll: true});
  }
  // 鏡頭：focus 點(%) 和倍數；平移夾在畫面內。
  function camera() {
    const fin = finished();
    let f = [50, 50, 1];
    if (!fin && at === 0 && cleared) f = [80, 56, 1.22];
    else if (!fin && at === 1 && cleared) f = [80, 56, 1.32];
    else if (!fin && (at === 2 || at === 4) && (!cleared || breaking)) f = [80, 30, 1.25];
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
    howOpen = true; pullLive = 0;
    render();
    if (user) q('[data-gs-go]').focus({preventScroll: true});
  }
  function closeHow() {
    if (!howOpen || dead) return;
    howOpen = false; render();
    if (!finished()) beginStep();
  }
  function pan(id) { // 物件放上秤盤
    const want = at === 0 ? 'robe' : 'glass';
    if (!live() || cleared || id !== want || at > 1) return;
    selected = null; cleared = true; hideHand();
    research.answer(`step.${STEP_ID[at]}`, at === 0 ? 'pan.left' : 'pan.right', true);
    clunk(); later(chime, 650);
    moving = true; render(); save(); progress(); tell(CLEARED[at]);
    later(() => { moving = false; render(); }, 1500 * slow);
    recite(at);
  }
  function pick(id) {
    if (!live() || cleared) return;
    selected = selected === id ? null : id;
    research.action(`item.${id}`, selected ? 'select' : 'deselect', 'option_selected');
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
    at += 1; cleared = false; selected = null; misses = 0; help = false; pulls = 0; pullLive = 0; hideHand();
    moving = true; render(); save(); progress(); tell('');
    later(() => { moving = false; ensureScene(); }, 1300 * slow);
  }
  // 折枝：按住樹枝往下拉（一次拉到底也可以），或點一下＝拉一下；拉三下「啪」一聲折斷。
  const twigLive = () => live() && (at === 2 || at === 4) && !cleared && !breaking;
  function pull(how) {
    if (!twigLive()) return;
    pulls += 1; pullLive = 0; hideHand(); armIdle();
    research.action(`step.${STEP_ID[at]}`, `pull.${pulls}.${how}`);
    if (pulls >= PULLS) { breakTwig(); return; }
    tone(180 + pulls * 40, 0, .18, 'triangle', .09, 120);
    twig.classList.remove('is-tug'); void twig.offsetWidth; twig.classList.add('is-tug');
    render(); tell(PULL_SAY[pulls]);
  }
  function breakTwig() {
    const flowers = at === 2;
    endDrag(); breaking = true; cleared = true; moving = true;
    research.answer(flowers ? 'step.flower' : 'step.twig', flowers ? 'bloom' : 'branch', true);
    snip(); fx(flowers ? 'is-pickfx' : 'is-snapfx');
    render(); save(); progress();
    tell(flowers ? CLEARED[2] : '只折到一根空枝……莫待無花空折枝，花開的時候就要折。');
    later(() => {
      const from = flowers ? q('.gs-twig-flowers').getBoundingClientRect() : null;
      breaking = false;
      if (flowers) { flyToVase(from); later(chime, reducedMotion ? 0 : 700); }
      render();
      later(() => {
        moving = false;
        if (flowers) { render(); recite(2); return; }
        done = true; render(); save(); progress(); recite(3);
        if (!reported) { reported = true; research.complete(); onComplete?.({correct: true, response: state(), knowledge: KNOWLEDGE}); }
      }, reducedMotion ? 0 : (flowers ? 1100 : 500));
    }, reducedMotion ? 0 : 420);
  }
  // 折下的花枝飛進左下角的花瓶，之後一直插在瓶裏。
  function flyToVase(from) {
    const vase = q('.gs-vase'), dest = q('.gs-vase-twig');
    if (reducedMotion || !from || !from.width || typeof doc.body.animate !== 'function') { vase.classList.remove('is-fly'); return; }
    vase.classList.add('is-fly', 'is-on');
    const to = dest.getBoundingClientRect(), w = dest.offsetWidth, h = dest.offsetHeight;
    if (!to.width || !w) { vase.classList.remove('is-fly'); return; }
    const ghost = doc.createElement('div');
    ghost.className = 'gs-flyer'; ghost.setAttribute('aria-hidden', 'true');
    ghost.innerHTML = `<img src="${file(G.art.twigFlowers)}" alt="" draggable="false">`;
    ghost.style.width = `${w}px`; ghost.style.height = `${h}px`;
    root.append(ghost);
    const sx = from.left + from.width / 2, sy = from.top + from.height / 2, ex = to.left + to.width / 2, ey = to.top + to.height / 2;
    const k = Math.max(.3, from.width / w);
    const anim = ghost.animate([
      {left: `${sx}px`, top: `${sy}px`, transform: `translate(-50%,-50%) scale(${k}) scaleX(-1) rotate(-34deg)`},
      {left: `${(sx + ex) / 2}px`, top: `${Math.min(sy, ey) - 40}px`, transform: `translate(-50%,-50%) scale(${(k + 1) / 2}) rotate(-20deg)`, offset: .45},
      {left: `${ex}px`, top: `${ey}px`, transform: 'translate(-50%,-50%) rotate(-62deg)'}
    ], {duration: 950, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards'});
    const land = () => { ghost.remove(); if (!dead) vase.classList.remove('is-fly'); };
    anim.onfinish = land; later(land, 1300);
  }
  function flip() {
    if (!live() || at !== 3 || busy) return;
    busy = true; hideHand(); flips += 1;
    research.action('step.wait', `flip.${flips}`);
    const sand = q('[data-gs-sand]');
    sand.classList.add('is-flip'); soft(); later(() => tone(440, 0, .5, 'sine', .05, 300), 400);
    render(); save(); tell('過了一天又一天……樹上的花都謝了。');
    sayOnce(G.say.day);
    later(() => {
      sand.classList.add('is-noanim'); sand.classList.remove('is-flip'); void sand.offsetWidth; sand.classList.remove('is-noanim');
      busy = false;
      at = 4; flips = 2; cleared = false; misses = 0; help = false; pulls = 0; pullLive = 0;
      render(); save(); progress();
      presentStep();
    }, 1700 * slow);
  }
  // 折枝的短動畫：只在當下播一次，重新載入不會重播。
  function fx(cls) {
    if (reducedMotion) return;
    root.classList.remove(cls); void root.offsetWidth; root.classList.add(cls);
    later(() => root.classList.remove(cls), 1600);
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
    else if (at === 3) a = b = pt(q('[data-gs-sand]'));
    else { a = pt(q('.gs-twig-bend')); b = [a[0], (+a[1] + 16).toFixed(1)]; }
    hand.style.setProperty('--x0', `${a[0]}%`); hand.style.setProperty('--y0', `${a[1]}%`);
    hand.style.setProperty('--x1', `${b[0]}%`); hand.style.setProperty('--y1', `${b[1]}%`);
    hand.classList.toggle('is-drag', at !== 3);
    hand.classList.remove('is-on'); void hand.offsetWidth; hand.classList.add('is-on');
    research.hint(`step.${STEP_ID[at]}`, 'demo');
    later(() => { hand.classList.remove('is-on'); armIdle(); }, 4400);
  }

  // 6. 拖放（金縷衣、沙漏）
  const activeTarget = () => q(`[data-gs-target="${at === 0 ? 'left' : 'right'}"]`);
  // 放得寬鬆：整個秤盤（連吊繩）四周再多一圈都算放上了。
  const over = (x, y) => { const r = activeTarget().closest('.gs-pan').getBoundingClientRect(), pad = Math.max(56, r.width * .35); return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; };
  // 往下拉：拉一段（畫面高度的 9%）算一下；手指還按着時樹枝跟着彎。
  function pullMove(e) {
    const d = drag, unit = Math.max(22, stage.getBoundingClientRect().height * .09), dy = Math.max(0, e.clientY - d.y);
    d.moved = true;
    while (d.counted < PULLS && dy >= (d.counted + 1) * unit && twigLive()) { d.counted += 1; pull('drag'); }
    if (drag !== d || !twigLive()) return;
    pullLive = Math.max(0, Math.min(1, (dy - d.counted * unit) / unit));
    twig.style.setProperty('--bend', `${-(Math.min(pulls, PULLS - 1) * 14 + pullLive * 10)}deg`);
  }
  function endDrag() {
    const d = drag; drag = null; if (!d) return null;
    d.ghost?.remove(); d.el.classList.remove('is-source'); if (d.key !== 'twig') activeTarget()?.classList.remove('is-over');
    try { d.el.releasePointerCapture(d.id); } catch {}
    return d;
  }
  function down(e) {
    hideHand(); if (!finished()) armIdle();
    const tw = e.target.closest?.('[data-gs-twig]');
    if (tw && !drag && e.button <= 0 && e.isPrimary !== false && twigLive()) {
      drag = {id: e.pointerId, el: tw, key: 'twig', x: e.clientX, y: e.clientY, moved: false, ghost: null, counted: 0};
      try { tw.setPointerCapture(e.pointerId); } catch {}
      return;
    }
    const el = e.target.closest?.('[data-gs-item]');
    if (!el || drag || el.disabled || e.button > 0 || e.isPrimary === false || !live()) return;
    drag = {id: e.pointerId, el, key: el.dataset.gsItem, x: e.clientX, y: e.clientY, moved: false, ghost: null};
    try { el.setPointerCapture(e.pointerId); } catch {}
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (e.cancelable) e.preventDefault();
    if (drag.key === 'twig') { pullMove(e); return; }
    if (!drag.moved) {
      drag.moved = true; drag.el.classList.add('is-source');
      const r = drag.el.querySelector('img').getBoundingClientRect(), ghost = doc.createElement('div');
      ghost.className = 'gs-ghost'; ghost.setAttribute('aria-hidden', 'true');
      ghost.style.width = `${r.width}px`; ghost.style.height = `${r.height}px`;
      ghost.innerHTML = `<img src="${file(G.art[drag.key])}" alt="" draggable="false">`;
      root.append(ghost); drag.ghost = ghost;
      render();
    }
    drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`;
    activeTarget().classList.toggle('is-over', over(e.clientX, e.clientY));
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = endDrag(); if (!d.moved) return;
    suppressUntil = Date.now() + (d.key === 'twig' ? 350 : 600);
    if (d.key === 'twig') {
      if (breaking || cleared) return;
      pullLive = 0; render();
      if (!d.counted && twigLive()) { research.action(`step.${STEP_ID[at]}`, 'pull.short'); tell('再往下拉多一點！'); }
      return;
    }
    if (e.type !== 'pointerup' || !live()) return;
    if (over(e.clientX, e.clientY)) pan(d.key);
    else { research.action('drop', 'miss'); miss(`放到${at === 0 ? '左' : '右'}邊發亮的秤盤上喔。`); }
  }

  // 7. 圖片
  async function load(retry = false) {
    const need = [...all('img:not(.gs-scene)'), q(`[data-gs-scene="${scene()}"]`)];
    const ok = im => im.complete && im.naturalWidth > 0, box = q('.gs-loading'), token = ++loadGen;
    const show = () => { ready = true; box.hidden = true; stage.setAttribute('aria-busy', 'false'); render(); if (!finished()) presentStep(); };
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
    if (im.complete && im.naturalWidth > 0) { render(); presentStep(); }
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
    if (e.detail !== 0 && Date.now() < suppressUntil) return;
    if (t.closest('[data-gs-next]')) { next(); return; }
    const item = t.closest('[data-gs-item]');
    if (item) { pick(item.dataset.gsItem); return; }
    const target = t.closest('[data-gs-target]');
    if (target) { hitTarget(target.dataset.gsTarget); return; }
    if (t.closest('[data-gs-twig]')) { pull('tap'); return; }
    if (t.closest('[data-gs-sand]')) flip();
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
      endDrag(); research.hint('game', 'reveal'); hideHand(); breaking = false; moving = false; pullLive = 0;
      solved = true; selected = null; howOpen = false; render(); tell(`看看答案：${KNOWLEDGE}`);
    },
    reset() {
      if (dead || readOnly) return;
      endDrag(); research.reset(); timers.forEach(id => view.clearTimeout(id)); timers.clear();
      at = 0; cleared = false; flips = 0; done = false; reported = false; solved = false; selected = null; moving = false; busy = false;
      speaking = false; speakGen++; pulls = 0; pullLive = 0; breaking = false; misses = 0; help = false; said = new Set(); howOpen = true;
      root.classList.remove('is-pickfx', 'is-snapfx'); q('.gs-vase').classList.remove('is-fly'); all('.gs-flyer').forEach(el => el.remove());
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
