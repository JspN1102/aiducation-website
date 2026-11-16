// Poetry pets (pet1): the egg beside the school name opens five screens - the
// deer, the crane, the peacock, the rabbit and the mystery egg - switched by the
// round icons on top, the arrows, a swipe or the arrow keys. Each screen shows
// its pet in a painted scene with the line of poetry it comes from. A reader
// picks one egg for good; reading after the pick hatches it: every line of the
// grade's four poems, and one whole poem on three days (five for the mystery
// egg). The mystery egg carries a typed or spoken wish; when it hatches it may
// grant the wish (Jasper then decides whether to draw that pet) or bring one of
// the four. Teachers can claim every reward at once to try the hatching. The
// server counts the reading (api/_lib/pet.cjs). Names, verses and the lines
// whose characters only the on-demand font slices hold are in media/pets/text.
import {encodeRecording, compactRecording, submitSpeech, recordingErrorMessage} from './recording-audio.mjs?v=20261016-school69e';

const V = '20261117';
const M = 'media/pets/';
const ORDER = ['deer', 'crane', 'peacock', 'rabbit', 'mystery'];
// Stage boxes as fractions of the 3:2 scene (left, top, width, height): the
// baby's idle and tap animations share one box, so swapping them never jumps.
const PETS = {
  deer: {egg: [.3491, .4933, .2213, .309], baby: [.3228, .3160, .306, .487], hue: '#c07a4a', glow: '#ffd9e4'},
  crane: {egg: [.4193, .5481, .3067, .339], baby: [.3646, .3600, .3553, .504], hue: '#c8423a', glow: '#fff6e6'},
  peacock: {egg: [.2683, .5357, .1833, .337], baby: [.1691, .3295, .386, .543], hue: '#2f6f8f', glow: '#e3f3e9'},
  rabbit: {egg: [.3673, .6169, .1673, .306], baby: [.3150, .4033, .2867, .52], hue: '#b98a2e', glow: '#fff3c4'},
  mystery: {egg: [.3811, .575, .1878, .24], hue: '#7a5aa8', glow: '#f1e6ff'}
};
const EGG_MS = 1600, CLICK_MS = 3000, NUDGE_MS = 7000;
const ERRORS = {
  PET_ALREADY_CHOSEN: '你已經選好蛋了。', PET_NOT_READY: '任務還沒完成，再讀一讀詩吧。', PET_WISH_REQUIRED: '先說說你想要甚麼小動物。',
  PET_TEXT_TOO_LONG: '寫短一點點就好。', PET_NOT_CHOSEN: '先選一顆蛋吧。'
};
const FAILED = '暫時未能完成，請稍後再試。';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
const svg = body => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICON = {
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', prev: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="M5 12.5 10 17 19 7"/>', mic: '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>'
};
const src = (pet, kind) => `${M}${pet}-${kind}-${V}.webp`;
const box = ([l, t, w, h]) => `left:${l * 100}%;top:${t * 100}%;width:${w * 100}%;height:${h * 100}%`;
const bare = line => line.replace(/[，。？！]$/, '');

// Each tap replays an animation from its first frame: browsers share one
// timeline per image URL, so every replay gets its own blob URL.
const blobs = new Map();
function freshURL(url) {
  if (!blobs.has(url)) blobs.set(url, fetch(url).then(r => { if (!r.ok) throw new Error('media'); return r.blob(); }).catch(error => { blobs.delete(url); throw error; }));
  return blobs.get(url).then(blob => URL.createObjectURL(blob));
}
async function showFresh(img, url) {
  const next = await freshURL(url), old = img.dataset.blob;
  img.src = next; img.dataset.blob = next;
  await img.decode().catch(() => {});
  if (old) setTimeout(() => URL.revokeObjectURL(old), 400);
}
const sounds = new Map();
function playEggSound(pet) {
  const name = PETS[pet]?.baby ? pet : 'deer';
  let audio = sounds.get(name);
  if (!audio) { audio = new Audio(`${M}${name}-egg-${V}.mp3`); audio.preload = 'auto'; sounds.set(name, audio); }
  try { audio.currentTime = 0; } catch {}
  audio.play().catch(() => {});
}

export function mountPetGarden({anchor, fetch: request, openPoem, onOpen}) {
  let T = null, data = null, index = 0, busy = false, error = '', confirm = '', ceremony = false, voice = null;
  let wishDraft = '', looksDraft = '', inputMode = 'text', bubbleTurn = 0, clickToken = 0, eggToken = 0, bubbleTimer = 0, nudgeTimer = 0;
  let swipe = null, swallowClickUntil = 0;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'pet-egg-button'; button.hidden = true;
  button.innerHTML = `<img src="${M}icon-egg-${V}.webp" width="144" height="144" alt="" decoding="async"><span class="pet-dot" hidden></span>`;
  anchor.after(button);
  const dialog = document.createElement('dialog');
  dialog.className = 'pet-dialog'; dialog.setAttribute('aria-labelledby', 'pet-name');
  document.body.append(dialog);
  const name = key => T.pets[key].name;

  const myPet = () => {
    const p = data?.pet;
    if (!p) return null;
    return p.hatchedAt && PETS[p.result] ? p.result : p.choice;
  };
  const hatchedHere = key => key !== 'mystery' && !!data?.pet?.hatchedAt && data.pet.result === key;
  const eggName = key => key === 'mystery' ? name(key) : name(key) + '蛋';
  function dot() {
    const t = data?.tasks, fresh = data?.enabled && !data.pet && localStorage.getItem('pet-seen-' + V) !== '1';
    button.querySelector('.pet-dot').hidden = !(t?.canHatch || fresh);
    button.classList.toggle('pet-ready', !!t?.canHatch);
  }
  async function loadText() {
    if (T) return T;
    const response = await fetch(`${M}text-${V}.json`);
    if (!response.ok) throw new Error('pet text');
    T = await response.json();
    button.setAttribute('aria-label', T.title); button.title = T.title;
    return T;
  }
  async function load() {
    const response = await request('/api/school-auth/?action=pet');
    const body = await response.json().catch(() => null);
    if (!response.ok || !body) throw Object.assign(new Error('pet'), {code: body?.code});
    data = body.enabled ? body : null;
    if (data) dot();
    button.hidden = !(data && T);
    return data;
  }
  async function post(payload) {
    const response = await request('/api/school-auth/', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)});
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.enabled) throw Object.assign(new Error('pet'), {code: body?.code});
    data = body; dot();
    return body;
  }

  // ---- screens -------------------------------------------------------------
  function tabs() {
    const mine = myPet();
    return `<nav class="pet-tabs" role="tablist" aria-label="${esc(T.tabs)}">${ORDER.map((key, i) => `<button type="button" role="tab" class="pet-tab" data-pet-tab="${i}" aria-selected="${i === index}" aria-label="${esc(name(key))}" title="${esc(name(key))}" style="--hue:${PETS[key].hue}"><span class="pet-tab-face"><img src="${M}tab-${key}-${V}.webp" width="160" height="160" alt="" decoding="async"></span>${key === mine ? `<i class="pet-tab-mine" aria-hidden="true">${svg(ICON.heart)}</i>` : ''}</button>`).join('')}</nav>`;
  }
  function actor(key) {
    const pet = PETS[key];
    if (key === 'mystery') {
      const wished = data?.pet?.choice === 'mystery' && data.pet.result === 'wish';
      return `<button type="button" class="pet-actor pet-egg pet-mystery${wished ? ' pet-wished' : ''}" data-pet-poke="egg" style="${box(pet.egg)}" aria-label="摸摸${esc(name(key))}"><img class="pet-rest" src="${M}mystery-egg-${V}.webp" width="520" height="443" alt="" decoding="async"></button>`;
    }
    if (hatchedHere(key)) {
      return `<button type="button" class="pet-actor pet-baby" data-pet-poke="baby" style="${box(pet.baby)}" aria-label="摸摸${esc(name(key))}寶寶"><img class="pet-idle" src="${src(key, 'idle')}" alt="" decoding="async"><img class="pet-click" alt="" decoding="async" hidden></button>`;
    }
    return `<button type="button" class="pet-actor pet-egg" data-pet-poke="egg" style="${box(pet.egg)}" aria-label="摸摸${esc(eggName(key))}"><img class="pet-rest" src="${src(key, 'egg0')}" alt="" decoding="async"><img class="pet-anim" alt="" decoding="async" hidden></button>`;
  }
  function tasksHTML() {
    const t = data.tasks, need = t.needDays;
    return `<section class="pet-tasks" aria-label="${esc(T.tasks)}">
      <h3>${esc(T.tasks)}</h3>
      <ol class="pet-poems">${t.poems.map(p => `<li class="${p.done ? 'done' : ''}"><button type="button" data-pet-poem="${p.id}"><i aria-hidden="true">${p.done ? svg(ICON.check) : svg(ICON.book)}</i><span>讀完《${esc(p.title)}》</span><b>${p.done ? '完成' : `${p.read}/${p.lines}句`}</b></button></li>`).join('')}</ol>
      <div class="pet-days"><p>每天讀完一首詩<b>${Math.min(t.days, need)}/${need}天</b></p><ol>${Array.from({length: need}, (_, i) => `<li class="${i < t.days ? 'on' : ''}">${i < t.days ? svg(ICON.check) : ''}</li>`).join('')}</ol>
      <small>${t.today ? '今天已經讀完一首詩，明天再來喔。' : '今天還沒讀完一首詩。'}</small></div>
    </section>`;
  }
  function wishForm() {
    const recording = voice?.phase === 'recording', working = voice && !recording;
    return `<form class="pet-wish" data-pet-form="wish">
      <label for="pet-wish-input">你最想要甚麼小動物？</label>
      <div class="pet-wish-row"><input id="pet-wish-input" name="wish" maxlength="60" autocomplete="off" placeholder="例如：會飛的小龍" value="${esc(wishDraft)}">
      <button type="button" class="pet-mic${recording ? ' recording' : ''}" data-pet-voice aria-label="${recording ? '說完了' : '用說話輸入'}" title="${recording ? '說完了' : '用說話輸入'}" ${working ? 'disabled' : ''}>${recording ? svg(ICON.stop) : working ? '<span class="pet-spin"></span>' : svg(ICON.mic)}</button></div>
      <label for="pet-looks-input">牠長甚麼樣子？<small>（可以不寫）</small></label>
      <input id="pet-looks-input" name="looks" maxlength="120" autocomplete="off" placeholder="例如：藍色的，尾巴像雲" value="${esc(looksDraft)}">
      <p class="pet-voice-status" role="status">${esc(voice?.status || '')}</p>
    </form>`;
  }
  function panel(key) {
    const p = data?.pet, mine = myPet();
    if (!data) return `<div class="pet-note"><span class="pet-spin"></span></div>`;
    if (confirm === key) {
      return `<div class="pet-confirm" role="alertdialog" aria-labelledby="pet-confirm-title"><h3 id="pet-confirm-title">確定選${esc(eggName(key))}嗎？</h3><p>選好了就不能再換喔。</p>
        <div class="pet-actions"><button type="button" class="pet-btn ghost" data-pet="cancel">再想想</button><button type="button" class="pet-btn" data-pet="choose" ${busy ? 'disabled' : ''}>確定</button></div></div>`;
    }
    if (!p) {
      const days = key === 'mystery' ? data.needDays.mystery : data.needDays.pet;
      return `${key === 'mystery' ? wishForm() : ''}
        <p class="pet-rule">${esc(fill(T.rule, {days: days === 3 ? '三' : days === 5 ? '五' : days}))}${key === 'mystery' ? esc(T.mysteryRule) : ''}</p>
        <button type="button" class="pet-btn big" data-pet="pick">${key === 'mystery' ? `選${esc(name(key))}` : `就選${esc(eggName(key))}`}</button>
        <p class="pet-hint">只可以選一顆蛋。</p>`;
    }
    if (key === 'mystery' && p.choice === 'mystery' && p.hatchedAt && p.result !== 'wish') {
      return `<p class="pet-note">${fill(esc(T.mysteryGave), {pet: `<b>${esc(name(p.result))}</b>`})}</p><button type="button" class="pet-btn ghost" data-pet-go="${ORDER.indexOf(p.result)}">去看看</button>`;
    }
    if (key !== mine) {
      return `<p class="pet-note">${p.hatchedAt && mine !== 'mystery' ? `你的寶寶是<b>${esc(name(mine))}</b>。` : `你選了<b>${esc(eggName(mine))}</b>。`}</p><button type="button" class="pet-btn ghost" data-pet-go="${ORDER.indexOf(mine)}">去看看</button>`;
    }
    if (key === 'mystery' && p.result === 'wish') {
      return `<div class="pet-wish-card"><p class="pet-wish-label">你的願望</p><p class="pet-wish-text">${esc(p.wish)}</p>${p.looks ? `<p class="pet-wish-looks">${esc(p.looks)}</p>` : ''}</div>
        <p class="pet-note">${p.review === 'accept' ? `老師答應為你畫「${esc(p.wish)}」！畫好了，牠就會住進這裏。` : '神秘蛋把你的願望送到老師那裏了。老師正在看，請耐心等一等。'}</p>`;
    }
    if (p.hatchedAt) {
      const from = p.choice !== 'mystery' ? '' : p.review === 'decline' ? `<p class="pet-from">老師收到了你的願望，這次先由${esc(name(key))}陪你。</p>` : `<p class="pet-from">${esc(fill(T.mysteryFrom, {pet: name(key)}))}</p>`;
      return `${from}<div class="pet-together"><span>${svg(ICON.heart)}</span><p>陪你讀詩<b>${data.tasks.days}</b>天</p></div>
        <p class="pet-note">${data.tasks.today ? '今天讀過詩了，寶寶好開心！' : '今天還沒讀詩，寶寶在等你。'}</p><p class="pet-hint">摸一摸牠吧。</p>`;
    }
    return `${key === 'mystery' ? `<div class="pet-wish-card small"><p class="pet-wish-label">你的願望</p><p class="pet-wish-text">${esc(p.wish)}</p></div>` : ''}${tasksHTML()}
      <button type="button" class="pet-btn big${data.tasks.canHatch ? ' glow' : ''}" data-pet="hatch" ${data.tasks.canHatch && !busy ? '' : 'disabled'}>${esc(data.tasks.canHatch ? T.hatch : T.hatchLocked)}</button>
      ${data.teacher ? `<button type="button" class="pet-btn teacher" data-pet="test" ${busy ? 'disabled' : ''}>${svg(ICON.gift)}${esc(T.test)}</button>` : ''}`;
  }
  const panelHTML = key => panel(key) + (error ? `<p class="pet-error" role="alert">${esc(error)}</p>` : '');
  function render(direction = 0) {
    const key = ORDER[index], pet = PETS[key], text = T.pets[key];
    dialog.innerHTML = `<article class="pet-card" data-pet-key="${key}" style="--hue:${pet.hue};--glow:${pet.glow}">
      <header class="pet-top">${tabs()}<button type="button" class="pet-close" data-pet="close" aria-label="關閉" title="關閉">${svg(ICON.close)}</button></header>
      <div class="pet-main">
        <section class="pet-scene${direction ? (direction > 0 ? ' from-right' : ' from-left') : ''}">
          <h2 class="pet-name" id="pet-name"><span>${esc(hatchedHere(key) ? name(key) + '寶寶' : eggName(key))}</span></h2>
          <div class="pet-stage">
            <img class="pet-bg" src="${M}bg-${key}-${V}.webp" width="1536" height="1024" alt="" decoding="async">
            ${actor(key)}
            <p class="pet-bubble" aria-live="polite" hidden></p>
            <div class="pet-burst" aria-hidden="true"></div>
            <button type="button" class="pet-arrow prev" data-pet-step="-1" aria-label="上一個" title="上一個">${svg(ICON.prev)}</button>
            <button type="button" class="pet-arrow next" data-pet-step="1" aria-label="下一個" title="下一個">${svg(ICON.next)}</button>
          </div>
        </section>
        <aside class="pet-side">
          <figure class="pet-verse"><blockquote>${text.verse.map(line => `<span>${esc(line)}</span>`).join('')}</blockquote><figcaption>${esc(text.source)}</figcaption></figure>
          <div class="pet-panel">${panelHTML(key)}</div>
        </aside>
      </div>
    </article>`;
    for (const step of [-1, 1]) new Image().src = `${M}bg-${ORDER[(index + step + ORDER.length) % ORDER.length]}-${V}.webp`;
  }
  function refreshPanel() {
    const holder = dialog.querySelector('.pet-panel');
    if (holder) holder.innerHTML = panelHTML(ORDER[index]);
  }
  function go(next, direction) {
    const target = (next + ORDER.length) % ORDER.length;
    if (target === index || ceremony) return;
    const dir = direction ?? (target > index ? 1 : -1);
    stopVoice(); clickToken++; eggToken++; clearTimeout(bubbleTimer);
    index = target; error = ''; confirm = '';
    render(dir);
  }

  // ---- touches -------------------------------------------------------------
  function say(text) {
    const bubble = dialog.querySelector('.pet-bubble');
    if (!bubble) return;
    bubble.textContent = text; bubble.hidden = false;
    bubble.classList.remove('show'); void bubble.offsetWidth; bubble.classList.add('show');
    clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { bubble.hidden = true; }, 3200);
  }
  async function pokeEgg(el, quiet = false) {
    const key = ORDER[index];
    if (key === 'mystery') {
      if (quiet) return;
      playEggSound(key);
      el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble');
      say(data?.pet?.result === 'wish' ? '願望已經送出去了。' : '裏面住着誰呢？');
      return;
    }
    if (quiet && el.classList.contains('busy')) return;
    const token = ++eggToken, rest = el.querySelector('.pet-rest'), anim = el.querySelector('.pet-anim');
    if (!quiet) playEggSound(key);
    el.classList.add('busy');
    try { await showFresh(anim, src(key, 'egg')); } catch { el.classList.remove('busy'); return; }
    if (token !== eggToken) return;
    anim.hidden = false; rest.hidden = true;
    if (!quiet) say(data?.pet?.choice === key ? (data.tasks.canHatch ? T.ready : '多讀詩，我就快出來了！') : '咚咚，有誰在裏面？');
    setTimeout(() => { if (token !== eggToken) return; rest.hidden = false; anim.hidden = true; el.classList.remove('busy'); }, EGG_MS);
  }
  async function pokeBaby(el) {
    const key = ORDER[index];
    if (el.classList.contains('busy')) return;
    const token = ++clickToken, idle = el.querySelector('.pet-idle'), click = el.querySelector('.pet-click');
    el.classList.add('busy');
    try { await showFresh(click, src(key, 'click')); } catch { el.classList.remove('busy'); return; }
    if (token !== clickToken) return;
    click.hidden = false; idle.hidden = true;
    const lines = T.pets[key].verse.map(bare);
    say(!data.tasks.today && bubbleTurn % 3 === 2 ? '今天一起讀一首詩吧！' : lines[bubbleTurn % 2]);
    bubbleTurn++;
    setTimeout(async () => {
      if (token !== clickToken) return;
      try { await showFresh(idle, src(key, 'idle')); } catch {}
      if (token !== clickToken) return;
      idle.hidden = false; click.hidden = true; el.classList.remove('busy');
    }, CLICK_MS);
  }
  // A resting egg stirs now and then (silently) so the screen never looks frozen.
  function nudge() {
    const el = dialog.open && !ceremony && dialog.querySelector('.pet-egg:not(.pet-mystery)');
    if (el && !document.hidden) pokeEgg(el, true);
  }

  // ---- choosing and hatching -----------------------------------------------
  async function choose() {
    const key = ORDER[index];
    busy = true; error = ''; refreshPanel();
    try {
      await post({action: 'pet_choose', choice: key, ...(key === 'mystery' ? {wish: wishDraft, ...(looksDraft.trim() ? {looks: looksDraft} : {}), inputMode} : {})});
      busy = false; confirm = ''; render();
      say(key === 'mystery' ? '神秘蛋收到你的願望了！' : `我是${eggName(key)}，以後請多多指教！`);
    } catch (e) {
      busy = false; confirm = ''; error = ERRORS[e.code] || FAILED;
      if (e.code === 'PET_ALREADY_CHOSEN') await load().catch(() => {});
      render();
    }
  }
  async function hatch(test) {
    const key = ORDER[index];
    busy = true; error = ''; refreshPanel();
    let body;
    try { body = await post({action: 'pet_hatch', ...(test ? {test: true} : {})}); }
    catch (e) { busy = false; error = ERRORS[e.code] || FAILED; refreshPanel(); return; }
    const result = body.pet.result, baby = PETS[result]?.baby ? result : null;
    // The egg shakes while the new pet loads, then bursts open.
    ceremony = true; stopVoice(); eggToken++;
    const egg = dialog.querySelector('.pet-actor');
    egg?.classList.remove('busy');
    egg?.querySelectorAll('img').forEach(img => { img.hidden = !img.classList.contains('pet-rest'); });
    const ready = baby ? Promise.all([`${M}bg-${baby}-${V}.webp`, src(baby, 'idle')].map(url => new Promise(done => { const img = new Image(); img.onload = img.onerror = done; img.src = url; }))) : Promise.resolve();
    egg?.classList.add('hatching'); playEggSound(key);
    dialog.querySelector('.pet-card')?.classList.add('ceremony');
    await Promise.all([ready, new Promise(done => setTimeout(done, 1900))]);
    const burst = dialog.querySelector('.pet-burst'), [l, t, w, h] = PETS[key].egg;
    if (burst) {
      burst.innerHTML = '<i class="flash"></i>' + Array.from({length: 18}, (_, i) => `<b style="--a:${i * 20}deg;--d:${12 + (i % 4) * 4}cqw;--s:${0.7 + (i % 3) * 0.25}"></b>`).join('');
      burst.style.cssText = `--x:${(l + w / 2) * 100}%;--y:${(t + h * .55) * 100}%`;
      burst.classList.add('go');
    }
    await new Promise(done => setTimeout(done, 520));
    busy = false; ceremony = false;
    if (baby) index = ORDER.indexOf(baby);
    render();
    if (!baby) dialog.querySelector('.pet-actor')?.classList.add('granted');
    dialog.querySelector('.pet-card')?.classList.add('born');
    const banner = document.createElement('p');
    banner.className = 'pet-banner';
    banner.textContent = baby ? `${name(baby)}寶寶出生啦！` : '願望送出去啦！';
    dialog.querySelector('.pet-stage')?.append(banner);
    setTimeout(() => banner.remove(), 3600);
    if (baby) setTimeout(() => { if (dialog.open && ORDER[index] === baby) say(baby === key ? bare(T.pets[baby].verse[0]) : fill(T.mysteryFrom, {pet: name(baby)})); }, 3700);
  }

  // ---- spoken wish ---------------------------------------------------------
  function voiceStatus(status, kind = '') {
    if (voice) voice.status = status;
    const el = dialog.querySelector('.pet-voice-status');
    if (el) { el.textContent = status; el.classList.toggle('error', kind === 'error'); }
  }
  function stopVoice() {
    const v = voice; if (!v) return; voice = null;
    clearInterval(v.timer); v.controller?.abort();
    if (v.recorder) { v.recorder.ondataavailable = v.recorder.onstop = v.recorder.onerror = null; if (v.recorder.state !== 'inactive') { try { v.recorder.stop(); } catch {} } }
    v.stream?.getTracks().forEach(track => track.stop());
    if (v.context && v.context.state !== 'closed') v.context.close().catch(() => {});
  }
  function voiceFailed(v, e) {
    if (voice !== v) return;
    stopVoice(); refreshPanel();
    voiceStatus(e?.code === 'TOO_SHORT' ? '說得太短了，按一下麥克風再說一次。' : e?.code === 'AUDIO_UNSUPPORTED' ? '這個瀏覽器未能用說話輸入，請打字吧。' : recordingErrorMessage(e), 'error');
  }
  async function toggleVoice() {
    if (voice?.phase === 'recording') {
      const v = voice; v.phase = 'converting'; clearInterval(v.timer); refreshPanel(); voiceStatus('正在把聲音變成文字…');
      try { v.recorder.stop(); } catch (e) { voiceFailed(v, e); }
      return;
    }
    if (voice) return;
    const v = {phase: 'starting', chunks: [], status: '正在開啟麥克風…'}; voice = v; refreshPanel();
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder || !AudioContext) throw Object.assign(new Error('unsupported'), {code: 'AUDIO_UNSUPPORTED'});
      // Start the audio context inside the tap, before Safari's permission prompt.
      v.context = new AudioContext(); v.context.resume().catch(() => {});
      const stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}, video: false});
      if (voice !== v) { stream.getTracks().forEach(track => track.stop()); return; }
      v.stream = stream;
      const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(type => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mime ? {mimeType: mime} : {}); v.recorder = recorder;
      recorder.ondataavailable = event => { if (event.data.size) v.chunks.push(event.data); };
      recorder.onerror = event => voiceFailed(v, event.error);
      recorder.onstop = () => { stream.getTracks().forEach(track => track.stop()); if (voice === v) transcribe(v, new Blob(v.chunks, {type: recorder.mimeType})); };
      recorder.start(); v.phase = 'recording'; v.started = Date.now(); refreshPanel();
      const tick = () => {
        const s = Math.floor((Date.now() - v.started) / 1000);
        voiceStatus(`正在聽你說 0:${String(s).padStart(2, '0')}，說完再按一下`);
        if (s >= 15 && voice === v && v.phase === 'recording') toggleVoice();
      };
      tick(); v.timer = setInterval(tick, 250);
    } catch (e) { voiceFailed(v, e); }
  }
  async function transcribe(v, blob) {
    const controller = new AbortController(); v.controller = controller;
    try {
      // Compact Opus/AAC first, decoded on the origin; plain PCM only if that is refused.
      const compact = await compactRecording(blob); let result;
      try { result = await submitSpeech({...(compact ? {audio: compact.audio, audioFormat: compact.audioFormat} : {audio: await encodeRecording(blob, v.context)}), requestId: crypto.randomUUID()}, {signal: controller.signal}); }
      catch (e) { if (e?.code !== 'TRANSCODE' || !compact || voice !== v) throw e; result = await submitSpeech({audio: await encodeRecording(blob, v.context), requestId: crypto.randomUUID()}, {signal: controller.signal}); }
      if (voice !== v) return;
      const text = typeof result?.text === 'string' ? result.text.trim().replace(/[。！!]+$/, '') : '';
      stopVoice();
      if (text) { wishDraft = [...(wishDraft.trim() + text)].slice(0, 60).join(''); inputMode = 'voice'; }
      refreshPanel();
      const el = dialog.querySelector('.pet-voice-status');
      if (el) { el.textContent = text ? '聽到了！看看對不對，可以改一改。' : '聽不清楚，靠近一點再說一次。'; el.classList.toggle('error', !text); }
    } catch (e) { voiceFailed(v, e); }
  }

  // ---- events --------------------------------------------------------------
  dialog.addEventListener('click', event => {
    if (event.target === dialog) { dialog.close(); return; }
    const target = event.target.closest('button');
    if (!target || ceremony || Date.now() < swallowClickUntil) return;
    const d = target.dataset;
    if (d.petTab !== undefined) go(Number(d.petTab));
    else if (d.petStep) go(index + Number(d.petStep), Number(d.petStep));
    else if (d.petGo !== undefined) go(Number(d.petGo));
    else if (d.petPoke === 'egg') pokeEgg(target);
    else if (d.petPoke === 'baby') pokeBaby(target);
    else if (d.petPoem) { dialog.close(); openPoem(Number(d.petPoem)); }
    else if (d.petVoice !== undefined) toggleVoice();
    else if (d.pet === 'close') dialog.close();
    else if (d.pet === 'pick') {
      if (ORDER[index] === 'mystery' && !wishDraft.trim()) { error = ERRORS.PET_WISH_REQUIRED; refreshPanel(); dialog.querySelector('#pet-wish-input')?.focus(); return; }
      stopVoice(); error = ''; confirm = ORDER[index]; refreshPanel();
    }
    else if (d.pet === 'cancel') { confirm = ''; refreshPanel(); }
    else if (busy) return;
    else if (d.pet === 'choose') choose();
    else if (d.pet === 'hatch') hatch(false);
    else if (d.pet === 'test') hatch(true);
  });
  dialog.addEventListener('input', event => {
    if (event.target.name === 'wish') { wishDraft = event.target.value; if (!wishDraft) inputMode = 'text'; }
    if (event.target.name === 'looks') looksDraft = event.target.value;
    if (error) { error = ''; dialog.querySelector('.pet-error')?.remove(); }
  });
  dialog.addEventListener('submit', event => event.preventDefault());
  dialog.addEventListener('keydown', event => {
    if (event.target.closest?.('input') || ceremony) return;
    if (event.key === 'ArrowLeft') go(index - 1, -1);
    if (event.key === 'ArrowRight') go(index + 1, 1);
  });
  // A sideways swipe on the scene changes screens; a short tap still pokes the pet.
  dialog.addEventListener('pointerdown', event => { swipe = event.target.closest('.pet-stage') ? {x: event.clientX, y: event.clientY} : null; });
  dialog.addEventListener('pointerup', event => {
    const s = swipe; swipe = null;
    if (!s || ceremony) return;
    const dx = event.clientX - s.x, dy = event.clientY - s.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) { swallowClickUntil = Date.now() + 350; go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
  });
  dialog.addEventListener('close', () => { stopVoice(); clickToken++; eggToken++; confirm = ''; error = ''; clearTimeout(bubbleTimer); clearInterval(nudgeTimer); });

  button.addEventListener('click', async () => {
    onOpen?.();
    localStorage.setItem('pet-seen-' + V, '1'); dot();
    const mine = myPet();
    index = mine ? ORDER.indexOf(mine) : 0; error = ''; confirm = '';
    render(); dialog.showModal();
    clearInterval(nudgeTimer); nudgeTimer = setInterval(nudge, NUDGE_MS);
    try {
      await load();
      if (!data) { dialog.close(); return; }
      const now = myPet();
      if (now && now !== mine) index = ORDER.indexOf(now);
      if (!ceremony && !busy) render();
    } catch { error = FAILED; refreshPanel(); }
  });
  Promise.all([loadText(), load()]).then(() => { button.hidden = !data; }).catch(() => {});
  return {reload: () => load().catch(() => {}), close: () => dialog.close()};
}
