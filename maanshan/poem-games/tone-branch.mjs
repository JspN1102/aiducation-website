import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';
const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const EAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
// Tone contours on a 5-level pitch scale, the way the 讀音 pages draw them.
const TONE_PATH = {1:'M6 8H42', 2:'M6 30L42 8', 3:'M6 18L22 36L42 10', 4:'M6 8L42 36'};
const toneSVG = n => `<svg class="tb-tone" viewBox="0 0 48 44" aria-hidden="true" focusable="false"><path d="${TONE_PATH[n]}"/></svg>`;

/** 《春曉》「小鳥回枝頭」: four peach branches are the four tones. The pupil first taps each branch to hear its tone,
 *  then a bird sings one character of the poem and the pupil sends it (tap the branch, or drag the bird) to the branch
 *  of its tone. When all eight have flown home, night falls (夜來風雨聲) and the petals come down (花落知多少). */
export const TONE_BRANCH = Object.freeze({
  title: '小鳥回枝頭',
  researchPrefix: 'game.branch',
  backdrop: 'chun-xiao/game/backdrop.webp',
  alt: '春天的院子，桃花開了',
  carrier: 'chun-xiao/game/bird-fly.webp',
  targetGroup: '四根樹枝，四個聲調',
  loading: '春天的院子正在打開…',
  targets: [
    {id: 't1', tone: 1, label: '第一聲', aria: '第一聲的樹枝', x: 27, y: 29, w: 31, art: 'chun-xiao/game/branch-a.webp', example: {char: '花', pinyin: 'huā'}, hint: '第一聲：花 huā，平平的。'},
    {id: 't2', tone: 2, label: '第二聲', aria: '第二聲的樹枝', x: 73, y: 29, w: 31, art: 'chun-xiao/game/branch-b.webp', example: {char: '來', pinyin: 'lái'}, hint: '第二聲：來 lái，往上揚。'},
    {id: 't3', tone: 3, label: '第三聲', aria: '第三聲的樹枝', x: 27, y: 72, w: 31, art: 'chun-xiao/game/branch-b.webp', example: {char: '曉', pinyin: 'xiǎo'}, hint: '第三聲：曉 xiǎo，先降後升。'},
    {id: 't4', tone: 4, label: '第四聲', aria: '第四聲的樹枝', x: 73, y: 72, w: 31, art: 'chun-xiao/game/branch-a.webp', example: {char: '落', pinyin: 'luò'}, hint: '第四聲：落 luò，往下降。'}
  ],
  items: [
    {char: '春', pinyin: 'chūn', target: 't1'},
    {char: '風', pinyin: 'fēng', target: 't1'},
    {char: '眠', pinyin: 'mián', target: 't2'},
    {char: '啼', pinyin: 'tí', target: 't2'},
    {char: '鳥', pinyin: 'niǎo', target: 't3'},
    {char: '雨', pinyin: 'yǔ', target: 't3'},
    {char: '處', pinyin: 'chù', target: 't4'},
    {char: '夜', pinyin: 'yè', target: 't4'}
  ],
  // The verses exactly as in poems-round3.json, so the official recitation plays.
  lines: ['春眠不覺曉', '處處聞啼鳥', '夜來風雨聲', '花落知多少'],
  // After the eighth bird: the poem's own paintings for lines 3 and 4.
  night: [
    {line: 2, art: 'chun-xiao/scene-3.webp', alt: '夜裏颳風下雨', caption: '夜來風雨聲，'},
    {line: 3, art: 'chun-xiao/scene-4.webp', alt: '早上，花瓣落了一地', caption: '花落知多少？'}
  ],
  tasks: {warm: '先點每根樹枝，聽聽四個聲調。', sort: '聽字音，點小鳥要飛去的樹枝。', night: '小鳥都回家了，聽聽詩人怎樣說。', done: '小鳥都回到枝頭了！'},
  say: {
    warm: '點一點每根樹枝，聽聽四個聲調。',
    ready: '四個聲調都聽過了，按開始喔。',
    sort: '小鳥唱一個字，它是第幾聲？點那根樹枝，或者把小鳥拖過去。',
    idle: '聽小鳥再唱一次。',
    tryAgain: '再聽一次喔。',
    praise: ['答對了！', '真棒！', '聽得真準！'],
    night: '小鳥都回家了。天黑了，下起雨來。',
    done: '真棒！小鳥都回家了，處處聞啼鳥。'
  },
  warmNote: '第一聲平平，第二聲往上，第三聲先降後升，第四聲往下。',
  rule: '第一聲平平，第二聲往上，第三聲先降後升，第四聲往下。',
  endTitle: '處處聞啼鳥',
  endLine: '小鳥的歌聲裏也有四個聲調喔！',
  knowledge: '處處聞啼鳥：小鳥的歌聲裏也有四個聲調喔。第一聲平（春 風）、第二聲揚（眠 啼）、第三聲先降後升（鳥 雨）、第四聲降（處 夜）。'
});

const G = TONE_BRANCH;
const PHASES = ['warm', 'sort', 'night', 'done'];

/** Built from the warm-up and tone sort of ear-core.mjs (spring-birds), on its own. Readings are word clips
 *  ({char, pinyin}); verses use the official recitation ({text}); every other sentence is a pre-recorded prompt. */
export function mountToneBranch(holder, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView, abort = new view.AbortController(), signal = abort.signal, timers = new Set();
  const loadImages = createGameImageLoader({signal});
  const items = G.items, targets = G.targets, total = items.length;
  const shuffle = n => {const list = [...Array(n).keys()];for (let i = n - 1; i > 0; i--) {const j = Math.floor(Math.random() * (i + 1));[list[i], list[j]] = [list[j], list[i]];}return list;};
  const validOrder = (value, n) => Array.isArray(value) && value.length === n && new Set(value).size === n && value.every(i => Number.isInteger(i) && i >= 0 && i < n);
  const raw = initialState && typeof initialState === 'object' && !Array.isArray(initialState) ? initialState : {};
  const init = raw.version === 1 ? raw : {};
  let phase = PHASES.includes(init.phase) ? init.phase : 'warm';
  let order = validOrder(init.order, total) ? init.order : shuffle(total);
  let at = Number.isInteger(init.at) ? Math.max(0, Math.min(total, init.at)) : 0;
  let warmed = Array.isArray(init.warmed) ? [...new Set(init.warmed.filter(id => targets.some(t => t.id === id)))] : [];
  if (phase === 'sort' && at >= total) phase = 'night';
  if (phase === 'night' || phase === 'done') at = total;
  let solved = phase === 'done', night = -1;
  const fill = () => {phase = 'done';at = total;warmed = targets.map(t => t.id);solved = true;night = -1;};
  if (readOnly || raw.gameCompleted === true) fill();
  let dead = false, ready = false, loadId = 0, reported = solved, misses = 0, voiceGen = 0, speaking = '', audioContext = null, praise = 0, locked = false, noSound = false, epoch = 0, idleId = 0;
  let drag = null, suppressUntil = 0;
  const revealed = new Set();
  const still = mine => !dead && mine === epoch;
  const research = createProcessResearch(onResearch, {prefix: G.researchPrefix, alive: () => !dead && !readOnly});
  const root = doc.createElement('section');
  root.className = `poem-tone-branch${reducedMotion ? ' is-reduced' : ''}`;root.setAttribute('aria-label', G.title);
  const targetHTML = t => `<button type="button" class="tb-target" data-tb-target="${t.id}" style="--x:${t.x}%;--y:${t.y}%;--w:${t.w}%" aria-label="${esc(t.aria)}">
      <img class="tb-target-art" src="${file(t.art)}" alt="" draggable="false" decoding="async"><span class="tb-tag">${toneSVG(t.tone)}<b>${esc(t.label)}</b></span><span class="tb-nest" aria-hidden="true"></span></button>`;
  root.innerHTML = `<div class="tb-layout">
    <div class="tb-head"><p class="tb-task"></p><span class="tb-chip"></span></div>
    <div class="tb-stage" aria-busy="true">
      <img class="tb-bg" src="" alt="${esc(G.alt)}" width="1600" height="900" draggable="false" decoding="async">
      <div class="tb-targets" role="group" aria-label="${esc(G.targetGroup)}">${targets.map(targetHTML).join('')}</div>
      <div class="tb-carrier" aria-hidden="true"><img class="tb-carrier-art" src="${file(G.carrier)}" alt="" draggable="false" decoding="async"><b class="tb-carrier-char"></b></div>
      <span class="tb-ripple" aria-hidden="true" hidden></span>
      ${G.night.map((n, k) => `<div class="tb-night" data-tb-night="${k}" hidden><img class="tb-night-art" src="" alt="${esc(n.alt)}" width="1600" height="900" draggable="false" decoding="async"><p class="tb-caption">${esc(n.caption)}</p></div>`).join('')}
      <div class="tb-end" hidden></div>
      <div class="tb-loading" role="status"><span>${esc(G.loading)}</span><button type="button" data-tb-retry hidden>再試一次</button></div>
    </div>
    <div class="tb-side">
      <div class="tb-card" aria-live="polite"><span class="tb-card-pinyin"></span><b class="tb-card-char"></b><span class="tb-card-note"></span></div>
      <div class="tb-actions"><button type="button" class="tb-hear" data-tb-hear>${EAR}<span>再聽一次</span></button><button type="button" class="tb-go" data-tb-go hidden>開始 <span aria-hidden="true">→</span></button><button type="button" class="tb-again" data-tb-again hidden>再玩一次</button></div>
      <p class="tb-verse" hidden></p>
      <p class="tb-feedback" role="status" aria-live="polite"></p>
    </div>
  </div>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], stageEl = q('.tb-stage'), carrierEl = q('.tb-carrier');
  const later = (fn, ms) => {const id = view.setTimeout(() => {timers.delete(id);if (!dead) fn();}, ms);timers.add(id);return id;};
  const wait = ms => new Promise(r => later(r, ms));
  const tell = text => {if (!dead) q('.tb-feedback').textContent = text;};
  const state = () => ({version: 1, phase, order: [...order], at, warmed: [...warmed], solved});
  const save = () => {if (!readOnly && !dead) onState?.(state());};
  const progress = () => {if (!readOnly && !dead) onProgress?.({completed: phase === 'done' ? total : Math.min(total, at), total});};
  const live = () => ready && !dead && !readOnly && !locked;
  const item = () => items[order[at]];
  const lineOf = ch => G.lines.find(text => text.includes(ch)) || '';

  // Sound: the parent's player for clips, and tiny WebAudio cues for taps (silent on a muted iPad, which is fine).
  function ac() {audioContext ??= new (view.AudioContext || view.webkitAudioContext)();if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});return audioContext;}
  function chime(freqs, {gap = .09, peak = .08, len = .7} = {}) {try {const c = ac(), t0 = c.currentTime;freqs.forEach((f, k) => {const o = c.createOscillator(), g = c.createGain(), t = t0 + k * gap;o.type = 'sine';o.frequency.setValueAtTime(f, t);g.gain.setValueAtTime(.0001, t);g.gain.exponentialRampToValueAtTime(peak, t + .012);g.gain.exponentialRampToValueAtTime(.0001, t + len);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t + len + .05);});} catch {}}
  const happy = () => chime([783.99, 987.77, 1174.66], {gap: .08});
  const oops = () => chime([392, 329.63], {gap: .14, peak: .05, len: .45});
  // true: played; false: no copy could play; null: cut off by a newer clip, the page or the game closing.
  async function play(audio, key = '', auto = false) {
    if (dead || typeof playAudio !== 'function') return false;
    const gen = ++voiceGen;speaking = key;render();
    let ok = false, timer = 0;
    try {ok = await Promise.race([Promise.resolve().then(() => playAudio(audio)), new Promise(r => {timer = later(() => r(false), 15000);})]);} catch {ok = false;} finally {view.clearTimeout(timer);timers.delete(timer);}
    if (dead || gen !== voiceGen) return null;
    speaking = '';
    if (ok === false && !noSound) {noSound = true;research.error(phase, 'audio_unavailable');if (!auto) tell('聲音暫時未能播放，看着拼音讀一讀吧。');}
    render();
    return ok === true ? true : ok === null ? null : false;
  }
  const word = w => ({char: w.char, pinyin: w.pinyin});
  const say = text => play({text}, 'voice');

  function render() {
    const s = phase;root.dataset.phase = s;root.classList.toggle('no-sound', noSound);
    const task = q('.tb-task'), text = G.tasks[s] || '';
    if (task.textContent !== text) task.textContent = text;
    const chip = q('.tb-chip'), no = s === 'warm' ? warmed.length : at + 1, of = s === 'warm' ? targets.length : total;
    chip.textContent = s === 'done' || s === 'night' ? '完成' : `${Math.min(no, of)} / ${of}`;
    chip.setAttribute('aria-label', s === 'done' || s === 'night' ? '全部完成' : s === 'warm' ? `聽了${warmed.length}個，共${of}個` : `第${Math.min(no, of)}題，共${of}題`);
    all('.tb-target').forEach(b => {
      const id = b.dataset.tbTarget, got = order.slice(0, s === 'sort' ? at : total).map(k => items[k]).filter(it => it.target === id);
      b.disabled = !(live() && (s === 'warm' || s === 'sort'));
      b.classList.toggle('is-heard', warmed.includes(id));b.classList.toggle('is-playing', speaking === `t.${id}`);
      const nest = b.querySelector('.tb-nest'), html = (s === 'warm' ? [] : got).map(it => `<i>${esc(it.char)}</i>`).join('');
      if (nest.innerHTML !== html) nest.innerHTML = html;
    });
    const current = s === 'sort' ? item() : null;
    carrierEl.hidden = s !== 'warm' && s !== 'sort';
    q('.tb-carrier-char').textContent = current ? current.char : '';
    carrierEl.classList.toggle('is-asking', !!current);
    carrierEl.classList.toggle('is-grab', !!current && live());
    all('[data-tb-night]').forEach(el => {const k = +el.dataset.tbNight;el.hidden = !(s === 'night' && night >= k);el.classList.toggle('is-now', s === 'night' && night === k);});
    const card = q('.tb-card'), cc = q('.tb-card-char'), cp = q('.tb-card-pinyin'), cn = q('.tb-card-note');
    let ch = '', py = '', note = '';
    if (s === 'warm') note = G.warmNote;
    else if (s === 'sort' && current) {ch = current.char;py = noSound || revealed.has(order[at]) ? current.pinyin : '';}
    else if (s === 'night' && night >= 0) note = G.night.slice(0, night + 1).map(n => n.caption).join('\n');
    else if (s === 'done') note = G.rule;
    card.dataset.kind = s;cc.textContent = ch;cp.textContent = py;cn.textContent = note;card.classList.toggle('is-empty', !ch && !note);
    // The verse the character comes from, with the character marked; its button plays the official recitation.
    const verse = q('.tb-verse'), v = current ? lineOf(current.char) : '';
    verse.hidden = !v;
    if (v && verse.dataset.v !== v + current.char) {
      verse.dataset.v = v + current.char;const k = v.indexOf(current.char);
      verse.innerHTML = `<span class="tb-verse-text">${esc(v.slice(0, k))}<mark>${esc(current.char)}</mark>${esc(v.slice(k + 1))}</span><button type="button" class="tb-verse-play" data-tb-verse data-text="${esc(v)}">${EAR}<span>聽這句詩</span></button>`;
    }
    all('[data-tb-verse]').forEach(b => {b.disabled = !ready || dead;b.classList.toggle('is-playing', speaking === 'verse');});
    const end = q('.tb-end');end.hidden = s !== 'done';
    if (s === 'done' && !end.innerHTML) end.innerHTML = `<div class="tb-end-card"><b>${esc(G.endTitle)}</b><span>${esc(G.endLine)}</span></div>`;
    const hear = q('[data-tb-hear]'), go = q('[data-tb-go]'), again = q('[data-tb-again]');
    hear.hidden = s !== 'sort';hear.disabled = !ready || dead || readOnly;
    hear.classList.toggle('is-playing', speaking === 'item');
    go.hidden = !(s === 'warm' && warmed.length === targets.length);go.disabled = !live();
    again.hidden = !(s === 'done' && !readOnly);again.disabled = dead;
  }
  function pulse(el, name, ms = 900) {if (!el) return;el.classList.remove(name);void el.offsetWidth;el.classList.add(name);later(() => el.classList.remove(name), ms);}

  // Idle: after a quiet while, show where to tap (warm-up) or let the bird sing again (sort). Never gives the answer.
  function idle() {
    if (idleId) {view.clearTimeout(idleId);timers.delete(idleId);idleId = 0;}
    if (dead || readOnly || !ready || (phase !== 'warm' && phase !== 'sort')) return;
    const mine = epoch;
    idleId = later(() => {
      idleId = 0;if (!still(mine) || locked || drag) return idle();
      if (phase === 'warm') {
        const t = targets.find(x => !warmed.includes(x.id));
        if (t) {research.hint('warm', 'demo');ripple(q(`[data-tb-target="${t.id}"]`));} else pulse(q('[data-tb-go]'), 'is-pulse', 1400);
      } else if (phase === 'sort' && item()) {
        const it = item();research.hint(`item.${order[at]}`, 'demo');ripple(carrierEl);pulse(carrierEl, 'is-sing', 1200);
        tell(G.say.idle);void say(G.say.idle).then(r => {if (r !== null && still(mine) && item() === it) void play(word(it), 'item');});
      }
      idle();
    }, 9000);
  }
  function ripple(el) {
    const r = q('.tb-ripple');if (!el || reducedMotion) return;
    const a = stageEl.getBoundingClientRect(), b = el.getBoundingClientRect();if (!a.width) return;
    r.style.left = `${(b.left + b.width / 2 - a.left) / a.width * 100}%`;r.style.top = `${(b.top + b.height / 2 - a.top) / a.height * 100}%`;
    r.hidden = false;pulse(r, 'is-on', 2000);later(() => {r.hidden = true;}, 2000);
  }

  function present() {
    if (!ready || readOnly || dead) return;
    if (phase === 'warm') research.present('warm', {total: targets.length});
    else if (phase === 'sort' && item()) research.present(`item.${order[at]}`, {position: at, total, optionOrder: targets.map(t => t.id)});
  }
  async function ask() {
    if (!ready || dead || readOnly || phase !== 'sort' || !item()) return;
    await play(word(item()), 'item');
  }
  function enter(next) {
    phase = next;misses = 0;locked = false;
    if (phase === 'done') solved = true;
    render();present();save();progress();idle();
    if (phase === 'done') return finish();
    if (phase === 'night') return void nightfall();
    const mine = epoch, intro = G.say[phase];
    tell(intro);void say(intro).then(ok => {if (ok !== null && still(mine) && phase === next) void ask();});
  }
  // 夜來風雨聲 / 花落知多少: the poem's own paintings, each with its official recitation; nothing to tap.
  async function nightfall() {
    const mine = epoch;locked = true;
    tell(G.say.night);
    if (await say(G.say.night) === null && !still(mine)) return;
    for (const [k, n] of G.night.entries()) {
      if (!still(mine) || phase !== 'night') return;
      const img = q(`[data-tb-night="${k}"] .tb-night-art`);
      if (!img.getAttribute('src')) img.src = file(n.art);
      try {await Promise.race([loadImages([img]), wait(6000)]);} catch {}
      if (!still(mine)) return;
      night = k;research.action('night', `line.${n.line}`);render();tell(n.caption);
      const started = Date.now(), r = await play({text: G.lines[n.line]}, 'verse', true);
      if (!still(mine)) return;
      if (r !== true) await wait(Math.max(0, 2600 - (Date.now() - started)));
      await wait(reducedMotion ? 300 : 900);
    }
    if (!still(mine) || phase !== 'night') return;
    locked = false;night = -1;enter('done');
  }
  function finish() {
    tell(G.say.done);root.classList.add('is-celebrate');
    chime([1046.5, 1318.51, 1567.98, 2093], {gap: .13, peak: .07, len: 1.2});
    if (!reported) {reported = true;research.complete();onComplete?.({correct: true, response: state(), knowledge: G.knowledge});}
    void play({text: G.say.done}, 'voice', true);
  }

  // Warm-up: hear each target once.
  async function warm(id) {
    const t = targets.find(x => x.id === id);if (!t) return;
    if (!warmed.includes(id)) {warmed.push(id);research.action('warm', `target.${id}`);save();}
    render();pulse(q(`[data-tb-target="${id}"]`), 'is-bounce', 700);idle();
    tell(t.hint);
    await play(word(t.example), `t.${id}`);
    if (!dead && phase === 'warm' && warmed.length === targets.length) {tell(G.say.ready);pulse(q('[data-tb-go]'), 'is-pulse', 1400);}
  }
  // Sort: the branch that matches the sound (tapped, or the bird dropped on it).
  function choose(id, dragged = false) {
    if (!live() || phase !== 'sort' || !item()) return;
    const it = item(), k = order[at], ok = it.target === id, b = q(`[data-tb-target="${id}"]`), right = targets.find(x => x.id === it.target);
    research.answer(`item.${k}`, id, ok);idle();
    if (!ok) {
      misses++;oops();pulse(b, 'is-shake', 600);pulse(carrierEl, 'is-hop', 600);
      if (misses >= 2) {research.hint(`item.${k}`, 'pinyin');pulse(q(`[data-tb-target="${it.target}"]`), 'is-hint', 2400);revealed.add(k);}
      tell(misses >= 2 ? `聽：「${it.char}」${it.pinyin}，是${right.label}喔。` : G.say.tryAgain);render();
      const mine = epoch;void say(G.say.tryAgain).then(r => {if (r !== null && still(mine) && item() === it) void play(word(it), 'item');});
      return;
    }
    locked = true;happy();if (!dragged) fly(b);
    const said = G.say.praise[praise++ % G.say.praise.length];
    tell(`${said}「${it.char}」是${right.label}。`);
    at++;misses = 0;save();progress();
    render();
    const mine = epoch;void say(said).then(() => {
      if (!still(mine)) return;
      later(() => {locked = false;if (at >= total) enter('night');else {render();present();idle();void ask();}}, reducedMotion ? 150 : 500);
    });
  }
  // The bird flies to the chosen branch before the next sound appears.
  function fly(target) {
    if (reducedMotion || !target || typeof carrierEl.animate !== 'function') return;
    const a = carrierEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * .35 - (a.top + a.height / 2);
    const ghost = carrierEl.cloneNode(true);ghost.classList.add('tb-ghost');ghost.classList.remove('is-asking', 'is-grab', 'is-drag');ghost.style.removeProperty('translate');
    stageEl.append(ghost);
    const from = 'translate(-50%,-50%)';
    const anim = ghost.animate([{transform: `${from} translate(0,0) scale(1)`, opacity: 1}, {transform: `${from} translate(${dx * .5}px,${dy * .5 - 40}px) scale(.9)`, opacity: 1, offset: .5}, {transform: `${from} translate(${dx}px,${dy}px) scale(.55)`, opacity: 0}], {duration: 750, easing: 'cubic-bezier(.4,0,.3,1)'});
    const end = () => ghost.remove();anim.onfinish = end;anim.oncancel = end;
  }

  // Drag the bird onto a branch (the tap on a branch does the same).
  function hitTarget(x, y) {
    for (const b of all('.tb-target')) {const r = b.getBoundingClientRect();if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return b.dataset.tbTarget;}
    return '';
  }
  function endDrag() {
    if (!drag) return;
    try {carrierEl.releasePointerCapture?.(drag.id);} catch {}
    drag = null;carrierEl.classList.remove('is-drag');carrierEl.style.removeProperty('translate');
    all('.tb-target.is-over').forEach(b => b.classList.remove('is-over'));
  }
  carrierEl.addEventListener('pointerdown', event => {
    if (drag || !live() || phase !== 'sort' || !item() || event.button > 0) return;
    event.preventDefault();
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, moved: false};
    try {carrierEl.setPointerCapture?.(event.pointerId);} catch {}
    carrierEl.classList.add('is-drag');
  }, {signal});
  carrierEl.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    event.preventDefault();
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    carrierEl.style.translate = `${dx}px ${dy}px`;
    const over = hitTarget(event.clientX, event.clientY);
    all('.tb-target').forEach(b => b.classList.toggle('is-over', b.dataset.tbTarget === over));
  }, {signal, passive: false});
  carrierEl.addEventListener('pointerup', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const moved = drag.moved, over = moved ? hitTarget(event.clientX, event.clientY) : '';
    endDrag();suppressUntil = Date.now() + 600;
    if (over) choose(over, true);
    else if (!moved) {research.hint(`item.${order[at]}`, 'audio');void ask();}
  }, {signal});
  for (const type of ['pointercancel', 'lostpointercapture']) carrierEl.addEventListener(type, () => endDrag(), {signal});

  async function load() {
    if (loadId) research.retry('assets');
    const request = ++loadId, box = q('.tb-loading'), retry = q('[data-tb-retry]'), bg = q('.tb-bg');ready = false;box.hidden = false;retry.hidden = true;stageEl.setAttribute('aria-busy', 'true');render();
    const unavailable = () => {if (dead || request !== loadId) return;research.error('assets');box.querySelector('span').textContent = '圖片還在載入，可以再試一次。';retry.hidden = false;stageEl.setAttribute('aria-busy', 'false');};
    const url = new URL(file(G.backdrop));if (request > 1) url.searchParams.set('retry', String(request));bg.src = url.href;
    try {
      await loadImages([bg], {onTimeout: unavailable});
      if (dead || request !== loadId) return;
      ready = true;box.hidden = true;stageEl.setAttribute('aria-busy', 'false');render();present();progress();
      // The night paintings come in quietly while the pupil plays.
      if (phase !== 'done') all('.tb-night-art').forEach((img, k) => {if (!img.getAttribute('src')) img.src = file(G.night[k].art);});
      if (phase === 'warm') {tell(G.say.warm);void say(G.say.warm);idle();}
      else if (phase === 'done') tell(G.say.done);
      else enter(phase);
    } catch {unavailable();}
  }

  root.addEventListener('click', event => {
    const t = event.target, at$ = sel => t.closest?.(sel);
    const target = at$('[data-tb-target]');
    if (target) {if (Date.now() < suppressUntil) return;if (phase === 'warm') {if (live()) void warm(target.dataset.tbTarget);} else choose(target.dataset.tbTarget);}
    else if (at$('[data-tb-hear]')) {if (phase === 'sort' && item()) {research.hint(`item.${order[at]}`, 'audio');idle();void ask();}}
    else if (at$('[data-tb-verse]')) {research.hint(phase === 'sort' && item() ? `item.${order[at]}` : phase, 'audio');void play({text: at$('[data-tb-verse]').dataset.text}, 'verse');}
    else if (at$('[data-tb-go]')) {if (live() && phase === 'warm') enter('sort');}
    else if (at$('[data-tb-again]')) api.reset();
    else if (at$('[data-tb-retry]')) void load();
  }, {signal});
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, event => {if (event.target.closest?.('.tb-stage') && event.cancelable) event.preventDefault();}, {signal});

  function quiet() {endDrag();epoch++;idleId = 0;revealed.clear();timers.forEach(id => view.clearTimeout(id));timers.clear();voiceGen++;speaking = '';locked = false;night = -1;all('.tb-ghost').forEach(n => n.remove());root.classList.remove('is-celebrate');q('.tb-ripple').hidden = true;}
  const api = {
    showSolution() {
      if (dead || readOnly) return;quiet();
      if (phase !== 'done') {research.hint('game', 'reveal');reported = true;}
      fill();render();tell(G.say.done);
    },
    reset() {
      if (dead || readOnly) return;quiet();research.reset();
      order = shuffle(total);at = 0;warmed = targets.map(t => t.id);solved = false;reported = false;
      q('.tb-end').innerHTML = '';
      // A second round skips the warm-up: the pupil has heard every branch already.
      enter('sort');
      if (!ready && !loadId) void load();
    },
    destroy() {
      if (dead) return;endDrag();dead = true;loadId++;voiceGen++;abort.abort();timers.forEach(id => view.clearTimeout(id));timers.clear();
      try {void audioContext?.close().catch(() => {});} catch {}root.remove();
    }
  };
  render();void load();
  return api;
}
