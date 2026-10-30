import {createGameImageLoader} from './image-ready.mjs?v=20260922-school11';
import {imageAsset} from '../media-images.mjs?v=20261007-school46';
import {createProcessResearch} from './research.mjs?v=20260920a';
const file = path => new URL(imageAsset(`media/${path}`), import.meta.url).href;
export const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const EAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 5-5 4H2v6h3l5 4ZM14 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>';
// Tone contours on a 5-level pitch scale, the way the 讀音 pages draw them.
export const TONE_PATH = {1:'M6 8H42', 2:'M6 30L42 8', 3:'M6 18L22 36L42 10', 4:'M6 8L42 36'};
export const toneSVG = n => `<svg class="eg-tone" viewBox="0 0 48 44" aria-hidden="true" focusable="false"><path d="${TONE_PATH[n]}"/></svg>`;
export const PRAISE = ['答對了！', '真棒！', '聽得真準！'];
export const TRY_AGAIN = '再聽一次喔。';
export const THINK_AGAIN = '再想一想喔。';
const QUIZ = ['meaning', 'order', 'glyph', 'think'];

/** Poem microgames for 春曉, 憫農, 小池 and 望梅止渴, built from the 教育局 notes of each text.
 *  warm    – tap each target once to hear what it sounds like (sort games only);
 *  sort    – a sound from the poem is read; tap the target it belongs to (tone branch, bowl, lotus);
 *  pick    – one word is read two ways; choose the right reading (多音字, 聲調);
 *  meaning – 【注釋】: a word of the poem and two or three meanings, each can be heard;
 *  order   – 默書: tap the lines in the order of the poem; each one is heard as it is placed;
 *  glyph   – 默書: one character of a line is missing; choose it among look-alikes;
 *  think   – 【想一想】: an open question; every answer is welcomed with its own reply;
 *  done    – the rule stays on screen; 「再玩一次」 starts afresh.
 * Readings are pre-recorded word clips ({char, pinyin}); verses use the official recitation ({text});
 * every other sentence is a pre-recorded prompt ({text}). If a clip cannot play, the text is on screen. */
export function mountEarGame(holder, game, {initialState, readOnly = false, playAudio, onState, onComplete, onResearch, reducedMotion = false, onProgress} = {}) {
  const doc = holder.ownerDocument, view = doc.defaultView, abort = new view.AbortController(), signal = abort.signal, timers = new Set();
  const loadImages = createGameImageLoader({signal});
  const items = game.items || [], picks = game.picks || [], targets = game.targets || [];
  const meanings = game.meanings || [], glyphs = game.glyphs || [], verses = game.sequence ? game.lines || [] : [], think = game.think || null;
  const sortable = items.length > 0 && targets.length > 0;
  const PHASES = [...(sortable ? ['warm', 'sort'] : []), ...(picks.length ? ['pick'] : []), ...(meanings.length ? ['meaning'] : []),
    ...(verses.length ? ['order'] : []), ...(glyphs.length ? ['glyph'] : []), ...(think ? ['think'] : []), 'done'];
  const total = items.length + picks.length + meanings.length + (verses.length ? 1 : 0) + glyphs.length + (think ? 1 : 0);
  const shuffle = n => {const list = [...Array(n).keys()];for (let i = n - 1; i > 0; i--) {const j = Math.floor(Math.random() * (i + 1));[list[i], list[j]] = [list[j], list[i]];}return list;};
  // The lines to order never start in the poem's own order.
  const mixed = n => {const list = shuffle(n);if (n > 1 && list.every((v, i) => v === i)) list.push(list.shift());return list;};
  const validOrder = (value, n) => Array.isArray(value) && value.length === n && new Set(value).size === n && value.every(i => Number.isInteger(i) && i >= 0 && i < n);
  const validPerms = (value, list) => Array.isArray(value) && value.length === list.length && value.every((p, k) => validOrder(p, list[k].choices.length));
  const count = (value, n) => Number.isInteger(value) ? Math.max(0, Math.min(n, value)) : 0;
  const raw = initialState && typeof initialState === 'object' && !Array.isArray(initialState) ? initialState : {};
  const init = raw.version === 1 ? raw : {};
  let phase = PHASES.includes(init.phase) ? init.phase : PHASES[0];
  let order = validOrder(init.order, items.length) ? init.order : shuffle(items.length);
  let at = count(init.at, items.length), pickAt = count(init.pickAt, picks.length), mAt = count(init.mAt, meanings.length), gAt = count(init.gAt, glyphs.length), seqAt = count(init.seqAt, verses.length);
  // Where each right answer sits, so a reload does not swap the cards under the pupil.
  let flips = Array.isArray(init.flips) && init.flips.length === picks.length ? init.flips.map(Boolean) : picks.map(() => Math.random() < .5);
  let mPerm = validPerms(init.mPerm, meanings) ? init.mPerm : meanings.map(m => shuffle(m.choices.length));
  let gPerm = validPerms(init.gPerm, glyphs) ? init.gPerm : glyphs.map(g => shuffle(g.choices.length));
  let seqShow = validOrder(init.seqShow, verses.length) ? init.seqShow : mixed(verses.length);
  let thought = think && Number.isInteger(init.thought) && init.thought >= 0 && init.thought < think.choices.length ? init.thought : -1;
  let warmed = Array.isArray(init.warmed) ? init.warmed.filter(id => targets.some(t => t.id === id)) : [];
  let solved = phase === 'done';
  const fill = () => {phase = 'done';at = items.length;pickAt = picks.length;mAt = meanings.length;gAt = glyphs.length;seqAt = verses.length;warmed = targets.map(t => t.id);solved = true;};
  if (readOnly || raw.gameCompleted === true) fill();
  let dead = false, ready = false, loadId = 0, reported = solved, misses = 0, heard = new Set(), voiceGen = 0, speaking = '', audioContext = null, praise = 0, locked = false, noSound = false, epoch = 0;
  // Items whose pinyin is already shown (two misses); the config objects are shared and never written.
  const revealed = new Set();
  // Callbacks that outlive a reset or showSolution check the epoch they were started in.
  const still = mine => !dead && mine === epoch;
  const research = createProcessResearch(onResearch, {prefix: game.researchPrefix, alive: () => !dead && !readOnly});
  const root = doc.createElement('section');
  root.className = `poem-ear-game eg-${game.theme}${reducedMotion ? ' is-reduced' : ''}`;root.setAttribute('aria-label', game.title);
  const targetHTML = t => `<button type="button" class="eg-target" data-eg-target="${t.id}" style="--x:${t.x}%;--y:${t.y}%;--w:${t.w}%" aria-label="${esc(t.aria || t.label)}">
      ${t.art ? `<img class="eg-target-art" src="${file(t.art)}" alt="" draggable="false" decoding="async">` : ''}<span class="eg-tag">${t.icon || ''}<b>${esc(t.label)}</b>${t.sub ? `<small>${esc(t.sub)}</small>` : ''}</span><span class="eg-nest" aria-hidden="true"></span></button>`;
  root.innerHTML = `<div class="eg-layout">
    <div class="eg-head"><p class="eg-task"></p><span class="eg-chip"></span></div>
    <div class="eg-stage" aria-busy="true">
      <img class="eg-bg" src="" alt="${esc(game.alt || '')}" width="1600" height="900" draggable="false" decoding="async">
      ${(game.decor || []).map(d => `<img class="eg-decor ${d.className || ''}" src="${file(d.art)}" alt="" style="--x:${d.x}%;--y:${d.y}%;--w:${d.w}%" draggable="false" decoding="async" aria-hidden="true">`).join('')}
      <div class="eg-targets" role="group" aria-label="${esc(game.targetGroup || '')}">${targets.map(targetHTML).join('')}</div>
      <div class="eg-carrier" aria-hidden="true"><img class="eg-carrier-art" src="${game.carrier ? file(game.carrier) : ''}" alt="" draggable="false" decoding="async"><b class="eg-carrier-char"></b></div>
      <div class="eg-pick" role="group" hidden></div>
      <div class="eg-quiz" role="group" hidden></div>
      <div class="eg-end" hidden></div>
      <div class="eg-loading" role="status"><span>${esc(game.loading || '小畫卷正在展開…')}</span><button type="button" data-eg-retry hidden>再試一次</button></div>
    </div>
    <div class="eg-side">
      <div class="eg-card" aria-live="polite"><span class="eg-card-pinyin"></span><b class="eg-card-char"></b><span class="eg-card-note"></span></div>
      <div class="eg-actions"><button type="button" class="eg-hear" data-eg-hear>${EAR}<span>再聽一次</span></button><button type="button" class="eg-go" data-eg-go hidden>開始 <span aria-hidden="true">→</span></button><button type="button" class="eg-again" data-eg-again hidden>再玩一次</button></div>
      <p class="eg-verse" hidden></p>
      <p class="eg-feedback" role="status" aria-live="polite"></p>
    </div>
  </div>`;
  holder.append(root);
  const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], stageEl = q('.eg-stage');
  const later = (fn, ms) => {const id = view.setTimeout(() => {timers.delete(id);if (!dead) fn();}, ms);timers.add(id);return id;};
  const wait = ms => new Promise(r => later(r, ms));
  const tell = text => {if (!dead) q('.eg-feedback').textContent = text;};
  const state = () => ({version: 1, phase, order: [...order], at, pickAt, mAt, gAt, seqAt, flips: [...flips], mPerm: mPerm.map(p => [...p]), gPerm: gPerm.map(p => [...p]), seqShow: [...seqShow], thought, warmed: [...warmed], solved});
  const save = () => {if (!readOnly && !dead) onState?.(state());};
  const doneCount = () => at + pickAt + mAt + (verses.length && seqAt >= verses.length ? 1 : 0) + gAt + (thought >= 0 ? 1 : 0);
  const progress = () => {if (!readOnly && !dead) onProgress?.({completed: phase === 'done' ? total : Math.min(total, doneCount()), total});};
  const live = () => ready && !dead && !readOnly && !locked;
  const item = () => items[order[at]];
  const pick = () => picks[pickAt];
  const meaning = () => meanings[mAt];
  const glyph = () => glyphs[gAt];
  const choicesOf = k => {const p = picks[k], list = p.choices.map((c, i) => ({...c, i}));return flips[k] ? list.reverse() : list;};
  const line = ch => (game.lines || []).find(text => text.includes(ch)) || '';
  // The text options of the current meaning or think question, in the order they are shown.
  const options = () => phase === 'meaning' && meaning() ? mPerm[mAt].map(i => meaning().choices[i]) : phase === 'think' && think ? think.choices.map(c => c.text) : [];
  const step = () => ({sort: `item.${order[at]}`, pick: `pick.${pickAt}`, meaning: `meaning.${mAt}`, order: `order.${seqAt}`, glyph: `glyph.${gAt}`, think: 'think'})[phase] || phase;
  const marchStep = () => {if (!game.march) return;const steps = total - items.length;q('.eg-carrier').style.setProperty('--p', String(phase === 'done' || !steps ? 1 : Math.min(1, (doneCount() - at) / steps)));};

  // Sound: the parent's player for clips, and tiny WebAudio cues for taps (silent on a muted iPad, which is fine).
  function ac() {audioContext ??= new (view.AudioContext || view.webkitAudioContext)();if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});return audioContext;}
  function chime(freqs, {gap = .09, peak = .08, len = .7} = {}) {try {const c = ac(), t0 = c.currentTime;freqs.forEach((f, k) => {const o = c.createOscillator(), g = c.createGain(), t = t0 + k * gap;o.type = 'sine';o.frequency.setValueAtTime(f, t);g.gain.setValueAtTime(.0001, t);g.gain.exponentialRampToValueAtTime(peak, t + .012);g.gain.exponentialRampToValueAtTime(.0001, t + len);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t + len + .05);});} catch {}}
  const happy = () => chime([783.99, 987.77, 1174.66], {gap: .08});
  const oops = () => chime([392, 329.63], {gap: .14, peak: .05, len: .45});
  // true: played; false: no copy could play; null: cut off by a newer clip, the page or the game closing.
  async function play(audio, key = '') {
    if (dead || typeof playAudio !== 'function') return false;
    const gen = ++voiceGen;speaking = key;render();
    let ok = false, timer = 0;
    try {ok = await Promise.race([Promise.resolve().then(() => playAudio(audio)), new Promise(r => {timer = later(() => r(false), 15000);})]);} catch {ok = false;} finally {view.clearTimeout(timer);timers.delete(timer);}
    if (dead || gen !== voiceGen) return null;
    speaking = '';
    if (ok === false && !noSound) {noSound = true;research.error(phase, 'audio_unavailable');tell('聲音暫時未能播放，看着拼音讀一讀吧。');}
    render();
    return ok === true ? true : ok === null ? null : false;
  }
  const word = w => ({char: w.char, pinyin: w.pinyin});
  const say = text => play({text}, 'voice');

  function taskText(s) {
    if (s === 'pick') return pick()?.task || game.tasks.pick;
    if (s === 'meaning') return meaning()?.task || game.tasks.meaning;
    if (s === 'glyph') return game.tasks.glyph;
    if (s === 'think') return think.task;
    return game.tasks[s] || '';
  }
  function render() {
    const s = phase, quizzing = QUIZ.includes(s);root.dataset.phase = s;root.classList.toggle('no-sound', noSound);
    const task = q('.eg-task'), text = taskText(s);
    if (task.textContent !== text) task.textContent = text;
    const chip = q('.eg-chip'), no = s === 'warm' ? warmed.length : doneCount() + 1, of = s === 'warm' ? targets.length : total;
    chip.textContent = s === 'done' ? '完成' : `${Math.min(no, of)} / ${of}`;chip.setAttribute('aria-label', s === 'done' ? '全部完成' : s === 'warm' ? `聽了${warmed.length}個，共${of}個` : `第${Math.min(no, of)}題，共${of}題`);
    // Targets: each gathers the sounds already sent to it.
    all('.eg-target').forEach(b => {
      const id = b.dataset.egTarget, got = order.slice(0, s === 'sort' ? at : items.length).map(k => items[k]).filter(it => it.target === id);
      b.disabled = !(live() && (s === 'warm' || s === 'sort'));
      b.classList.toggle('is-heard', warmed.includes(id));b.classList.toggle('is-playing', speaking === `t.${id}`);
      const nest = b.querySelector('.eg-nest'), html = (s === 'warm' ? [] : got).map(it => `<i>${esc(it.char)}</i>`).join('');
      if (nest.innerHTML !== html) nest.innerHTML = html;
    });
    q('.eg-targets').hidden = !sortable || !['warm', 'sort', 'done'].includes(s) && !game.keepTargets;
    // The carrier (bird, rice grain, dragonfly, soldier) holds the sound being asked.
    const carrier = q('.eg-carrier'), current = s === 'sort' ? item() : null;
    carrier.hidden = !game.carrier || !game.march && s !== 'warm' && s !== 'sort';
    q('.eg-carrier-char').textContent = current ? current.char : '';
    carrier.classList.toggle('is-asking', !!current);
    marchStep();
    // Side card: the character or word, its pinyin, a note.
    const card = q('.eg-card'), cc = q('.eg-card-char'), cp = q('.eg-card-pinyin'), cn = q('.eg-card-note');
    let ch = '', py = '', note = '';
    if (s === 'warm') note = game.warmNote || '';
    else if (s === 'sort' && current) {ch = current.char;py = noSound || revealed.has(order[at]) ? current.pinyin : '';note = current.note || '';}
    else if (s === 'pick' && pick()) {ch = pick().word;note = pick().note || '';}
    else if (s === 'meaning' && meaning()) {ch = meaning().word;py = meaning().pinyin || '';}
    else if (s === 'order') note = seqAt ? verses.slice(0, seqAt).join('\n') : game.orderNote || '';
    else if (s === 'done') {ch = game.doneWord || '';note = game.rule || '';}
    card.dataset.kind = s;cc.innerHTML = s === 'pick' && pick() ? markFocus(pick().word, pick().focus) : esc(ch);
    cp.textContent = py;cn.textContent = note;card.classList.toggle('is-empty', !ch && !note);
    // The verse the question comes from, with the character marked; its button plays the official recitation.
    const verse = q('.eg-verse');
    const [v, focus] = s === 'sort' && current ? [line(current.char), current.char] : s === 'pick' && pick() ? [pick().line || '', pick().focus] : s === 'meaning' && meaning() ? [meaning().line || '', meaning().word] : ['', ''];
    verse.hidden = !v;
    if (v && verse.dataset.v !== v + focus) {verse.dataset.v = v + focus;verse.innerHTML = `<span class="eg-verse-text">${markFocus(v, focus)}</span><button type="button" class="eg-verse-play" data-eg-verse data-text="${esc(v)}">${EAR}<span>聽這句詩</span></button>`;}
    all('[data-eg-verse]').forEach(b => {b.disabled = !ready || dead;b.classList.toggle('is-playing', speaking === 'verse');});
    // Pick: two readings of one word.
    const box = q('.eg-pick');box.hidden = s !== 'pick';
    if (s === 'pick' && pick()) {
      const key = `${pickAt}`;
      if (box.dataset.k !== key) {box.dataset.k = key;box.setAttribute('aria-label', pick().task || game.tasks.pick);
        box.innerHTML = choicesOf(pickAt).map((c, n) => `<div class="eg-choice" data-eg-slot="${n}">
          <button type="button" class="eg-choice-hear" data-eg-listen="${n}">${game.choiceArt ? `<img src="${file(game.choiceArt)}" alt="" draggable="false" decoding="async">` : ''}<span class="eg-choice-ear">${EAR}</span><span class="eg-choice-name">讀法${n ? '二' : '一'}</span><span class="eg-choice-py">${esc(c.pinyin)}</span></button>
          <button type="button" class="eg-choice-take" data-eg-take="${n}">選讀法${n ? '二' : '一'}</button></div>`).join('');}
      all('.eg-choice').forEach(el => {const n = +el.dataset.egSlot;el.classList.toggle('is-heard', heard.has(n));el.classList.toggle('is-playing', speaking === `c.${n}`);});
      all('[data-eg-listen]').forEach(b => {b.disabled = !ready || dead || readOnly;});
      all('[data-eg-take]').forEach(b => {b.disabled = !live() || heard.size < 2 && !noSound;});
    }
    renderQuiz(s, quizzing);
    // The end card.
    const end = q('.eg-end');end.hidden = s !== 'done';
    if (s === 'done' && !end.innerHTML) end.innerHTML = `<div class="eg-end-card"><b>${esc(game.endTitle || '完成了！')}</b><span>${esc(game.endLine || '')}</span></div>`;
    const hear = q('[data-eg-hear]'), go = q('[data-eg-go]'), again = q('[data-eg-again]');
    hear.hidden = s === 'done' || s === 'warm';hear.disabled = !ready || dead || readOnly;
    hear.classList.toggle('is-playing', speaking === 'item' || speaking === 'voice' && quizzing || /^[co]\./.test(speaking));
    hear.querySelector('span').textContent = s === 'pick' ? '兩個都再聽' : s === 'glyph' ? '聽這句詩' : s === 'sort' ? '再聽一次' : '再聽題目';
    go.hidden = !(s === 'warm' && warmed.length === targets.length);go.disabled = !live();
    again.hidden = !(s === 'done' && !readOnly);again.disabled = dead;
  }
  // 注釋, 想一想, 排句 and 填字 share one paper card over the painting.
  function renderQuiz(s, quizzing) {
    const box = q('.eg-quiz');box.hidden = !quizzing;
    if (!quizzing) return;
    const key = `${s}.${s === 'meaning' ? mAt : s === 'glyph' ? gAt : 0}`;
    // Once the last word or character is answered, its card stays up while the explanation is read.
    if (box.dataset.k !== key && (s === 'meaning' ? meaning() : s === 'glyph' ? glyph() : true)) {
      box.dataset.k = key;box.dataset.kind = s;box.setAttribute('aria-label', taskText(s));
      if (s === 'meaning' || s === 'think') {
        const head = s === 'meaning' ? `<p class="eg-q-ask"><b>${esc(meaning().word)}</b><span>${esc(meaning().ask || '是甚麼意思？')}</span></p>` : `<p class="eg-q-ask"><span>${esc(think.ask || think.task)}</span></p>`;
        box.innerHTML = `${head}<div class="eg-opts" data-n="${options().length}">${options().map((text, n) => `<div class="eg-opt" data-eg-oslot="${n}"><button type="button" class="eg-opt-ear" data-eg-optear="${n}" aria-label="聽一聽：${esc(text)}">${EAR}</button><button type="button" class="eg-opt-take" data-eg-opt="${n}">${esc(text)}</button></div>`).join('')}</div>`;
      } else if (s === 'glyph') {
        const g = glyph(), shown = Array.from(g.text || g.line);
        box.innerHTML = `<p class="eg-q-line" data-len="${shown.length}">${shown.map((c, i) => i === g.index ? '<span class="eg-blank" aria-label="空格"></span>' : `<span>${esc(c)}</span>`).join('')}</p>
          <div class="eg-glyphs">${gPerm[gAt].map((ci, n) => `<button type="button" class="eg-glyph" data-eg-glyph="${n}">${esc(g.choices[ci])}</button>`).join('')}</div>`;
      } else if (s === 'order') {
        box.innerHTML = `<div class="eg-lines" data-long="${Math.max(...verses.map(v => Array.from(v).length)) > 9 ? 1 : Math.max(...verses.map(v => Array.from(v).length)) > 5 ? 'mid' : 0}">${seqShow.map(li => `<div class="eg-line" data-eg-li="${li}"><button type="button" class="eg-line-take" data-eg-line="${li}"><i class="eg-line-no" aria-hidden="true"></i><span>${esc(verses[li])}</span></button><button type="button" class="eg-opt-ear" data-eg-lineear="${li}" aria-label="聽這一句">${EAR}</button></div>`).join('')}</div>`;
      }
    }
    all('[data-eg-oslot]').forEach(el => {const n = +el.dataset.egOslot;el.classList.toggle('is-playing', speaking === `o.${n}`);el.classList.toggle('is-right', s === 'think' && thought === n);});
    all('[data-eg-opt],[data-eg-glyph],[data-eg-line]').forEach(b => {b.disabled = !live();});
    all('[data-eg-optear],[data-eg-lineear]').forEach(b => {b.disabled = !ready || dead || readOnly;});
    all('[data-eg-li]').forEach(el => {const li = +el.dataset.egLi, placed = li < seqAt;el.classList.toggle('is-placed', placed);el.classList.toggle('is-playing', speaking === `l.${li}`);el.querySelector('.eg-line-no').textContent = placed ? String(li + 1) : '';});
  }
  function markFocus(text, focus) {
    const k = focus ? text.indexOf(focus) : -1;
    return k < 0 ? esc(text) : `${esc(text.slice(0, k))}<mark>${esc(focus)}</mark>${esc(text.slice(k + focus.length))}`;
  }
  function pulse(el, name, ms = 900) {if (!el) return;el.classList.remove(name);void el.offsetWidth;el.classList.add(name);later(() => el.classList.remove(name), ms);}

  function present() {
    if (!ready || readOnly || dead) return;
    if (phase === 'warm') research.present('warm', {total: targets.length});
    else if (phase === 'sort' && item()) research.present(`item.${order[at]}`, {position: at, total: items.length, optionOrder: targets.map(t => t.id)});
    else if (phase === 'pick' && pick()) research.present(`pick.${pickAt}`, {position: pickAt, total: picks.length, optionOrder: choicesOf(pickAt).map(c => `o${c.i}`)});
    else if (phase === 'meaning' && meaning()) research.present(`meaning.${mAt}`, {position: mAt, total: meanings.length, optionOrder: mPerm[mAt].map(i => `o${i}`)});
    else if (phase === 'order' && seqAt < verses.length) research.present(`order.${seqAt}`, {position: seqAt, total: verses.length, optionOrder: seqShow.map(i => `l${i}`)});
    else if (phase === 'glyph' && glyph()) research.present(`glyph.${gAt}`, {position: gAt, total: glyphs.length, optionOrder: gPerm[gAt].map(i => `o${i}`)});
    else if (phase === 'think') research.present('think', {optionOrder: think.choices.map((c, i) => `o${i}`)});
  }
  // Each new question is read out once by itself; the pupil can always ask again.
  async function ask() {
    if (!ready || dead || readOnly) return;
    const mine = epoch, s = phase, k = doneCount();
    const same = () => still(mine) && phase === s && doneCount() === k;
    if (s === 'sort' && item()) await play(word(item()), 'item');
    else if (s === 'pick' && pick()) await both();
    else if (s === 'glyph' && glyph()) await play({text: glyph().line}, 'verse');
    else if (s === 'order') await say(game.say.order);
    else if (s === 'meaning' || s === 'think') {
      const prompt = s === 'meaning' ? meaning().say || meaning().task : think.say || think.task;
      if (await say(prompt) === null || !same()) return;
      for (const [n, text] of options().entries()) {
        await wait(250);if (!same()) return;
        if (await play({text}, `o.${n}`) === null || !same()) return;
      }
    }
  }
  async function both() {
    const mine = epoch, k = pickAt;
    for (const [n, c] of choicesOf(k).entries()) {
      const ok = await play(word(c), `c.${n}`);if (ok === null || !still(mine) || pickAt !== k) return;
      heard.add(n);render();
      if (n === 0) {await wait(450);if (!still(mine)) return;}
    }
  }
  function enter(next) {
    phase = next;heard = new Set();misses = 0;locked = false;
    if (phase === 'done') solved = true;
    render();present();save();progress();
    if (phase === 'done') return finish();
    const mine = epoch, intro = phase === 'order' ? '' : game.say[phase];
    if (intro) {tell(intro);void say(intro).then(ok => {if (ok !== null && still(mine) && phase === next) void ask();});}
    else {tell(phase === 'order' ? game.say.order : taskText(phase));void ask();}
  }
  function finish() {
    tell(game.say.done);root.classList.add('is-celebrate');
    chime([1046.5, 1318.51, 1567.98, 2093], {gap: .13, peak: .07, len: 1.2});
    if (!reported) {reported = true;research.complete();onComplete?.({correct: true, response: state(), knowledge: game.knowledge});}
    void say(game.say.done);
  }
  const nextPhase = () => PHASES[PHASES.indexOf(phase) + 1] || 'done';
  // A wrong tap: shake, 「再聽/再想一次」, and after two misses the right answer glows with its explanation.
  function wrong(el, rightEl, hint, again = THINK_AGAIN) {
    misses++;oops();pulse(el, 'is-shake', 600);
    if (misses >= 2) {research.hint(step(), 'show_answer');pulse(rightEl, 'is-hint', 2400);}
    tell(misses >= 2 ? hint : again);
    return say(again);
  }
  // A right answer: say why, then the next question (or the next phase when this one is finished).
  function right(spoken, finished) {
    locked = true;happy();save();progress();marchStep();
    root.classList.add('is-cheer');later(() => root.classList.remove('is-cheer'), 1200);
    const mine = epoch;
    return say(spoken).then(() => {
      if (!still(mine)) return;
      later(() => {locked = false;heard = new Set();misses = 0;if (finished()) enter(nextPhase());else {render();present();void ask();}}, reducedMotion ? 300 : 900);
    });
  }

  // Warm-up: hear each target once.
  async function warm(id) {
    const t = targets.find(x => x.id === id);if (!t) return;
    if (!warmed.includes(id)) {warmed.push(id);research.action('warm', `target.${id}`);save();}
    render();pulse(q(`[data-eg-target="${id}"]`), 'is-bounce', 700);
    tell(t.hint || t.label);
    await play(word(t.example), `t.${id}`);
    if (!dead && phase === 'warm' && warmed.length === targets.length) {tell(game.say.ready);pulse(q('[data-eg-go]'), 'is-pulse', 1400);}
  }
  // Sort: one tap on the target that matches the sound.
  function choose(id) {
    if (!live() || phase !== 'sort' || !item()) return;
    const it = item(), k = order[at], ok = it.target === id, b = q(`[data-eg-target="${id}"]`);
    research.answer(`item.${k}`, id, ok);
    if (!ok) {
      misses++;oops();pulse(b, 'is-shake', 600);
      if (misses >= 2) {research.hint(`item.${k}`, 'show_target');pulse(q(`[data-eg-target="${it.target}"]`), 'is-hint', 2400);revealed.add(k);}
      tell(misses >= 2 ? game.hintText(it, targets.find(t => t.id === it.target)) : TRY_AGAIN);render();
      const mine = epoch;void say(TRY_AGAIN).then(r => {if (r !== null && still(mine) && item() === it) void play(word(it), 'item');});
      return;
    }
    locked = true;happy();fly(b);
    const t = targets.find(x => x.id === id);
    tell(`${PRAISE[praise % PRAISE.length]}${game.rightText(it, t)}`);
    const said = PRAISE[praise++ % PRAISE.length];
    at++;misses = 0;save();progress();
    render();
    // A tap on 「再聽一次」 may cut the praise short (null); the game still moves on.
    const mine = epoch;void say(said).then(() => {
      if (!still(mine)) return;
      later(() => {locked = false;if (at >= items.length) enter(nextPhase());else {render();present();void ask();}}, reducedMotion ? 150 : 500);
    });
  }
  // The carrier flies to the chosen target before the next sound appears.
  function fly(target) {
    const c = q('.eg-carrier');if (reducedMotion || !c || !target || typeof c.animate !== 'function') return;
    const a = c.getBoundingClientRect(), b = target.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * .35 - (a.top + a.height / 2);
    // The copy keeps the carrier's own place (same classes and inline variables) and flies from there.
    const ghost = c.cloneNode(true);ghost.classList.add('eg-ghost');ghost.classList.remove('is-asking');
    stageEl.append(ghost);
    const from = 'translate(-50%,-50%)';
    const anim = ghost.animate([{transform: `${from} translate(0,0) scale(1)`, opacity: 1}, {transform: `${from} translate(${dx * .5}px,${dy * .5 - 40}px) scale(.9)`, opacity: 1, offset: .5}, {transform: `${from} translate(${dx}px,${dy}px) scale(.55)`, opacity: 0}], {duration: 750, easing: 'cubic-bezier(.4,0,.3,1)'});
    const end = () => ghost.remove();anim.onfinish = end;anim.oncancel = end;
  }
  // Pick: choose the right reading of the word.
  function take(n) {
    if (!live() || phase !== 'pick' || !pick()) return;
    const c = choicesOf(pickAt)[n], p = pick(), ok = c.i === p.answer, slot = q(`[data-eg-slot="${n}"]`);
    research.answer(`pick.${pickAt}`, `o${c.i}`, ok);
    if (!ok) {
      misses++;oops();pulse(slot, 'is-shake', 600);
      if (misses >= 2) {research.hint(`pick.${pickAt}`, 'show_answer');pulse(q(`[data-eg-slot="${choicesOf(pickAt).findIndex(x => x.i === p.answer)}"]`), 'is-hint', 2400);}
      tell(misses >= 2 ? p.hint || p.explain : TRY_AGAIN);
      void say(TRY_AGAIN);
      return;
    }
    locked = true;happy();slot.classList.add('is-right');
    const said = PRAISE[praise++ % PRAISE.length];
    tell(`${said}${p.explain}`);
    pickAt++;save();progress();marchStep();
    root.classList.toggle('is-cheer', true);later(() => root.classList.remove('is-cheer'), 1200);
    const mine = epoch;void play(word(p.choices[p.answer]), 'item').then(() => {
      if (!still(mine)) return;
      later(() => {locked = false;heard = new Set();misses = 0;if (pickAt >= picks.length) enter(nextPhase());else {render();present();tell(pick().task || game.say.pick);void ask();}}, reducedMotion ? 300 : 1100);
    });
  }
  // 注釋: choose what the word means.
  function explainWord(n) {
    if (!live() || phase !== 'meaning' || !meaning()) return;
    const m = meaning(), ci = mPerm[mAt][n], ok = ci === m.answer, slot = q(`[data-eg-oslot="${n}"]`);
    research.answer(`meaning.${mAt}`, `o${ci}`, ok);
    if (!ok) return void wrong(slot, q(`[data-eg-oslot="${mPerm[mAt].indexOf(m.answer)}"]`), m.explain);
    slot.classList.add('is-right');
    tell(`${PRAISE[praise++ % PRAISE.length]}${m.explain}`);
    mAt++;void right(m.explain, () => mAt >= meanings.length);
  }
  // 默書: tap the lines in the order of the poem.
  function placeLine(li) {
    if (!live() || phase !== 'order' || seqAt >= verses.length) return;
    const ok = li === seqAt, el = q(`[data-eg-li="${li}"]`);
    research.answer(`order.${seqAt}`, `l${li}`, ok);
    if (!ok) return void wrong(el, q(`[data-eg-li="${seqAt}"]`), `第${seqAt + 1}句是「${verses[seqAt]}」喔。`, game.say.orderAgain || THINK_AGAIN);
    misses = 0;seqAt++;save();
    if (seqAt < verses.length) {happy();tell(verses.slice(0, seqAt).join('，'));render();present();void play({text: verses[li]}, `l.${li}`);return;}
    tell(game.say.orderDone);render();
    const mine = epoch;locked = true;happy();
    void play({text: verses[li]}, `l.${li}`).then(r => {if (r === null || !still(mine)) {if (still(mine)) locked = false;return;}locked = false;void right(game.say.orderDone, () => true);});
  }
  // 默書: the missing character among look-alikes.
  function writeGlyph(n) {
    if (!live() || phase !== 'glyph' || !glyph()) return;
    const g = glyph(), ci = gPerm[gAt][n], ok = ci === g.answer, b = q(`[data-eg-glyph="${n}"]`);
    research.answer(`glyph.${gAt}`, `o${ci}`, ok);
    if (!ok) return void wrong(b, q(`[data-eg-glyph="${gPerm[gAt].indexOf(g.answer)}"]`), g.explain);
    b.classList.add('is-right');
    const blank = q('.eg-blank');if (blank) {blank.textContent = g.choices[g.answer];blank.classList.add('is-filled');}
    tell(`${PRAISE[praise++ % PRAISE.length]}${g.explain}`);
    gAt++;void right(g.explain, () => gAt >= glyphs.length);
  }
  // 想一想: every answer is welcome.
  function reflect(n) {
    if (!live() || phase !== 'think' || !think.choices[n]) return;
    thought = n;research.answer('think', `o${n}`, true);
    const reply = think.choices[n].reply;
    tell(reply);render();
    void right(reply, () => true);
  }

  async function load() {
    if (loadId) research.retry('assets');
    const request = ++loadId, box = q('.eg-loading'), retry = q('[data-eg-retry]'), bg = q('.eg-bg');ready = false;box.hidden = false;retry.hidden = true;stageEl.setAttribute('aria-busy', 'true');render();
    const unavailable = () => {if (dead || request !== loadId) return;research.error('assets');box.querySelector('span').textContent = '圖片還在載入，可以再試一次。';retry.hidden = false;stageEl.setAttribute('aria-busy', 'false');};
    const url = new URL(file(game.backdrop));if (request > 1) url.searchParams.set('retry', String(request));bg.src = url.href;
    try {
      await loadImages([bg], {onTimeout: unavailable});
      if (dead || request !== loadId) return;
      ready = true;box.hidden = true;stageEl.setAttribute('aria-busy', 'false');render();present();progress();
      if (phase === 'warm') {tell(game.say.warm);void say(game.say.warm);}
      else if (phase === 'done') tell(game.say.done);
      else enter(phase);
    } catch {unavailable();}
  }

  root.addEventListener('click', event => {
    const t = event.target, at$ = sel => t.closest?.(sel);
    const target = at$('[data-eg-target]'), listen = at$('[data-eg-listen]'), takeB = at$('[data-eg-take]');
    if (target) {if (phase === 'warm') {if (live()) void warm(target.dataset.egTarget);} else choose(target.dataset.egTarget);}
    else if (listen) {const n = +listen.dataset.egListen;research.hint(`pick.${pickAt}`, 'audio');void play(word(choicesOf(pickAt)[n]), `c.${n}`).then(ok => {if (ok !== null) {heard.add(n);render();}});}
    else if (takeB) take(+takeB.dataset.egTake);
    else if (at$('[data-eg-optear]')) {const n = +at$('[data-eg-optear]').dataset.egOptear, text = options()[n];if (text) {research.hint(step(), 'audio');void play({text}, `o.${n}`);}}
    else if (at$('[data-eg-opt]')) {const n = +at$('[data-eg-opt]').dataset.egOpt;if (phase === 'meaning') explainWord(n);else reflect(n);}
    else if (at$('[data-eg-glyph]')) writeGlyph(+at$('[data-eg-glyph]').dataset.egGlyph);
    else if (at$('[data-eg-lineear]')) {const li = +at$('[data-eg-lineear]').dataset.egLineear;research.hint(step(), 'verse');void play({text: verses[li]}, `l.${li}`);}
    else if (at$('[data-eg-line]')) placeLine(+at$('[data-eg-line]').dataset.egLine);
    else if (at$('[data-eg-hear]')) {research.hint(step(), 'audio');void ask();}
    else if (at$('[data-eg-verse]')) {research.hint(step(), 'verse');void play({text: at$('[data-eg-verse]').dataset.text}, 'verse');}
    else if (at$('[data-eg-go]')) {if (live() && phase === 'warm') enter(nextPhase());}
    else if (at$('[data-eg-again]')) api.reset();
    else if (at$('[data-eg-retry]')) void load();
  }, {signal});
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) root.addEventListener(type, event => {if (event.target.closest?.('.eg-stage') && event.cancelable) event.preventDefault();}, {signal});

  function quiet() {epoch++;revealed.clear();timers.forEach(id => view.clearTimeout(id));timers.clear();voiceGen++;speaking = '';locked = false;all('.eg-ghost').forEach(n => n.remove());root.classList.remove('is-celebrate', 'is-cheer');}
  const api = {
    showSolution() {
      if (dead || readOnly) return;quiet();
      if (phase !== 'done') {research.hint('game', 'reveal');reported = true;}
      fill();render();tell(game.say.done);
    },
    reset() {
      if (dead || readOnly) return;quiet();research.reset();
      order = shuffle(items.length);flips = picks.map(() => Math.random() < .5);mPerm = meanings.map(m => shuffle(m.choices.length));gPerm = glyphs.map(g => shuffle(g.choices.length));seqShow = mixed(verses.length);
      at = 0;pickAt = 0;mAt = 0;gAt = 0;seqAt = 0;thought = -1;warmed = sortable ? targets.map(t => t.id) : [];solved = false;reported = false;
      q('.eg-end').innerHTML = '';q('.eg-pick').dataset.k = '';q('.eg-quiz').dataset.k = '';
      // A second round skips the warm-up: the pupil has heard every target already.
      enter(PHASES[sortable ? 1 : 0]);
      if (!ready && !loadId) void load();
    },
    destroy() {
      if (dead) return;dead = true;loadId++;voiceGen++;abort.abort();timers.forEach(id => view.clearTimeout(id));timers.clear();
      try {void audioContext?.close().catch(() => {});} catch {}root.remove();
    }
  };
  render();void load();
  return api;
}
