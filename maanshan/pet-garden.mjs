// Poetry pets (pet2-pet6): the button beside the school name opens the garden.
// Before a pick, five screens - the deer, the crane, the peacock, the rabbit and
// the mystery pouch - show each baby in its painted scene, switched by the heads
// on top, the arrows, a swipe or the arrow keys. A reader picks one for good;
// from then on only that screen shows, and reading brings the pet: every line of
// the grade's four poems, then at least one line on three days (five for the
// pouch). Each finished step is a reward the reader claims by hand, and each
// claim moves the scene one step. The birds come from an egg that grows warm; the deer's shadow appears
// deep in the forest and walks a little closer each reading day; for the rabbit
// a new moon rises and grows rounder until the rabbit leaps out of its light;
// the pouch glows brighter until it is opened. The pouch carries a typed or
// spoken wish to Jasper, who answers in 網站後台: 同意 (he will draw that pet)
// or 不同意 (one of the four comes out). A pouch opened before he answers waits,
// asking the server every few seconds, and shows his answer the moment it
// comes. A teacher's tasks count as done, so the whole
// way can be tried from the first claim. The server counts the reading and the
// claims (api/_lib/pet.cjs). Names, verses and the lines whose characters only
// the on-demand font slices hold are in media/pets/text.
// pet5/pet6: pupils come in on weekdays from 16:00 to midnight and all day on
// weekends and public holidays; Jasper, Molly and the demo pupils at any time;
// other teachers get no button (the server decides). Outside the hours the
// button opens a short card with the hours, and the reading still counts. With spectate, Jasper watches one
// reader's pouch page from 網站後台, read only, asked again every five seconds.
import {encodeRecording, compactRecording, submitSpeech, recordingErrorMessage} from './recording-audio.mjs?v=20261217-readfix1';

const V = '20261118', PET1 = '20261117', TEXT = '20261224c';
// Redrawn art keeps the other files' cache: the peacock lost the broken light ring under its feet.
const REDRAWN = {
  'peacock-baby0': '20261119', 'peacock-idle': '20261119', 'peacock-click': '20261119',
  // Continuous loops. Keep the original artwork for heads, eggs and tap animations.
  'duck-idle': '20261224d', 'fire-idle': '20261224d', 'rainbow-idle': '20261224d',
  'siming-idle': '20261224d', 'whitedeer-idle': '20261224d', 'british-idle': '20261224d',
  'brownbear-idle': '20261224d', 'caiman-idle': '20261224d', 'monkey-idle': '20261224d',
  'springflower-idle': '20261224d'
};
// A pupil's own pet (pet8): a granted wish drawn for that one pupil takes the pouch's place.
const OWN = {caiman: '20261218', brownbear: '20261218', british: '20261218', monkey: '20261224', springflower: '20261224', dragon: '20261124', duck: '20261129', rainbow: '20261213', fire: '20261213', whitedeer: '20261213', siming: '20261213'};
const M = 'media/pets/';
const ORDER = ['deer', 'crane', 'peacock', 'rabbit', 'mystery'];
// Stage boxes as fractions of the 3:2 scene (left, top, width, height): the
// baby's idle and tap animations share one box, so swapping them never jumps.
const PETS = {
  deer: {kind: 'forest', baby: [.3228, .3160, .306, .487], hue: '#b8703f', glow: '#ffd9e4'},
  crane: {kind: 'egg', egg: [.4193, .5481, .3067, .339], baby: [.3646, .3600, .3553, .504], hue: '#c8423a', glow: '#fff6e6'},
  peacock: {kind: 'egg', egg: [.2683, .5357, .1833, .337], baby: [.1691, .3295, .386, .543], hue: '#2f6f8f', glow: '#e3f3e9'},
  rabbit: {kind: 'moon', baby: [.3150, .4033, .2867, .52], hue: '#b98a2e', glow: '#fff3c4', clickMs: 3047},
  mystery: {kind: 'pouch', pouch: [.395, .5557, .19, .3043], hue: '#4f5596', glow: '#fff1c9'},
  dragon: {kind: 'egg', egg: [.3352, .46, .254, .412], baby: [.2263, .2219, .4647, .682], hue: '#7a55a8', glow: '#efe6ff'},
  // The duck's egg stirs only every other nudge.
  duck: {kind: 'egg', egg: [.3085, .4854, .244, .363], baby: [.3042, .2949, .23, .545], hue: '#c08a1e', glow: '#fff4cc', eggMs: 2200, clickMs: 4104, calm: true},
  // pet11: four more granted wishes (meowa animations), paced like the duck.
  rainbow: {kind: 'egg', egg: [0.2515, 0.4855, 0.254, 0.327], baby: [0.1671, 0.1383, 0.3787, 0.64], hue: '#5f8fb0', glow: '#eef6ff', eggMs: 2194, clickMs: 4098, calm: true},
  fire: {kind: 'egg', egg: [0.5509, 0.4779, 0.276, 0.385], baby: [0.4, 0.2893, 0.3267, 0.52], hue: '#c0452e', glow: '#ffe9d6', eggMs: 2194, clickMs: 4098, calm: true},
  whitedeer: {kind: 'egg', egg: [0.2631, 0.4976, 0.2307, 0.235], baby: [0.2774, 0.2252, 0.284, 0.615], hue: '#6f9cc4', glow: '#eaf4ff', eggMs: 2194, clickMs: 4098, calm: true},
  siming: {kind: 'egg', egg: [0.3768, 0.4723, 0.2467, 0.213], baby: [0.2607, 0.2048, 0.3573, 0.627], hue: '#3a3340', glow: '#f3e8d8', eggMs: 2194, clickMs: 2194, calm: true},
  caiman: {kind: 'egg', egg: [0.2173, 0.499, 0.424, 0.392], baby: [0.1067, 0.375, 0.6447, 0.54], hue: '#719a79', glow: '#e7f3db', eggMs: 2200, clickMs: 4100, calm: true},
  brownbear: {kind: 'egg', egg: [0.3013, 0.398, 0.3973, 0.392], baby: [0.3493, 0.274, 0.3007, 0.54], hue: '#a65f37', glow: '#fff0ca', eggMs: 2200, clickMs: 4100, calm: true, wakes: true},
  british: {kind: 'egg', egg: [0.2987, 0.41, 0.402, 0.392], baby: [0.2853, 0.282, 0.4293, 0.54], hue: '#626b85', glow: '#e8efff', eggMs: 2200, clickMs: 4100, calm: true, wakes: true},
  // Custom wishes use a contained actor box with a safety margin for wide animation frames.
  monkey: {kind: 'egg', egg: [0.34, 0.503, 0.32, 0.45], baby: [0.25, 0.224, 0.50, 0.74], feet: [75.7, 79.5], hue: '#9a6845', glow: '#fff0d4', eggMs: 2200, clickMs: 4100, calm: true, wakes: true},
  springflower: {kind: 'egg', egg: [0.35, 0.46, 0.30, 0.43], baby: [0.26, 0.222, 0.48, 0.71], feet: [80.5, 82.4], hue: '#d9829a', glow: '#ffeaf1', eggMs: 2200, clickMs: 4100, calm: true, wakes: true}
};
// The deer's shadow: deep in the forest after the four poems, then closer each
// reading day (centre x, feet y and height as fractions of the scene), first a
// dark shape in the mist, at last almost in colour.
const DEER_WAY = [[.60, .47, .13], [.575, .56, .22], [.54, .66, .32], [.51, .74, .40]];
const DEER_LOOK = [['brightness(0) blur(1.2px)', .42], ['brightness(.12) blur(.6px)', .64], ['brightness(.45) saturate(.55)', .88], ['brightness(.86) saturate(.9)', 1]];
// The rabbit's moon in the night scene; the overlay holds the leaves and the
// cloud that pass in front of it.
const MOON = [.70898, .06787, .19401, .29102], MOON_FRONT = [.70833, .06934, .20898, .23926];
const STARS = [[.66, .08, 0], [.93, .06, 1.3], [.97, .36, .6], [.66, .36, 2.1], [.88, .45, 1.7], [.42, .47, 2.6], [.60, .50, 3.2], [.21, .41, .9]];
const EGG_MS = 1600, CLICK_MS = 3048, NUDGE_MS = 7000;
const ERRORS = {
  PET_ALREADY_CHOSEN: '你已經選好了。', PET_NOT_READY: '任務還沒完成，再讀一讀詩吧。', PET_WISH_REQUIRED: '先說說你想要甚麼小動物。',
  PET_TEXT_TOO_LONG: '寫短一點點就好。', PET_NOT_CHOSEN: '先選一隻吧。', PET_NOTHING_TO_CLAIM: '暫時沒有可以領取的，再讀一讀詩吧。'
};
const FAILED = '暫時未能完成，請稍後再試。';
const COUNT = {1: '一', 2: '兩', 3: '三', 4: '四', 5: '五'};
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
const svg = body => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICON = {
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', prev: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="M5 12.5 10 17 19 7"/>', mic: '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>'
};
const art = (pet, kind) => `${M}${pet}-${kind}-${REDRAWN[pet + '-' + kind] || OWN[pet] || PET1}.webp`;
const scene = pet => `${M}bg-${pet}-${OWN[pet] || PET1}.webp`;
const head = pet => `${M}head-${pet}-${pet === 'monkey' || pet === 'springflower' ? '20261224c' : OWN[pet] || V}.webp`;
const box = ([l, t, w, h]) => `left:${l * 100}%;top:${t * 100}%;width:${w * 100}%;height:${h * 100}%`;
const bare = line => line.replace(/[，。？！]$/, '');
const sleep = ms => new Promise(done => setTimeout(done, ms));
const preload = urls => Promise.all(urls.map(url => new Promise(done => { const img = new Image(); img.onload = img.onerror = done; img.src = url; })));

// Each tap replays an animation from its first frame: browsers share one
// timeline per image URL, so every replay gets its own blob URL.
const blobs = new Map();
function animationData(url) {
  if (!blobs.has(url)) {
    const data = fetch(url).then(r => { if (!r.ok) throw new Error('media'); return r.blob(); });
    blobs.set(url, data);
    data.catch(() => { if (blobs.get(url) === data) blobs.delete(url); });
  }
  return blobs.get(url);
}
async function showFresh(img, url) {
  const data = await animationData(url);
  if (!img.closest('dialog[open]')) return;
  const next = URL.createObjectURL(data), old = img.dataset.blob;
  img.src = next; img.dataset.blob = next;
  try { await img.decode(); }
  finally { if (old) URL.revokeObjectURL(old); }
}
function releaseAnimations(dialog) {
  for (const img of dialog.querySelectorAll('img[data-blob]')) {
    URL.revokeObjectURL(img.dataset.blob);
    img.removeAttribute('src');
    delete img.dataset.blob;
  }
}

// The deer's shadow is the baby sprite moved and scaled inside the baby's box;
// it faces the way it walks until it turns to the reader at the end.
function deerPose([x, foot, height], bob = 0, away = true) {
  const [l, t, w, h] = PETS.deer.baby;
  return `translate(${((x - l - w / 2) / w * 100).toFixed(2)}%,${((foot - t - h) / h * 100 + bob).toFixed(2)}%) scale(${(height / h).toFixed(3)})scaleX(${away ? -1 : 1})`;
}
function walk(el, from, to, ms) {
  const frames = [], hops = Math.max(2, Math.round(ms / 430));
  for (let i = 0; i <= 36; i++) {
    const t = i / 36, e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    frames.push({transform: deerPose(from.map((v, j) => v + (to[j] - v) * e), -Math.abs(Math.sin(t * Math.PI * hops)) * 2.4)});
  }
  const anim = el.animate(frames, {duration: ms, easing: 'linear', fill: 'forwards'});
  return anim.finished.then(() => { el.style.transform = frames.at(-1).transform; anim.cancel(); }, () => {});
}
// A waxing moon lit from the right: k is the lit share of the disc.
function moonPath(k) {
  if (k <= 0) return '';
  const rx = (50 * Math.abs(1 - 2 * Math.min(k, 1))).toFixed(2);
  return `M50,0 A50,50 0 0 1 50,100 A${rx},50 0 0 ${k < .5 ? 0 : 1} 50,0Z`;
}
const moonShare = (step, need) => step < 1 ? 0 : .18 + .82 * Math.min(1, (step - 1) / need);

// A soft chime when the pet arrives; the audio context closes right after, so
// it never holds the page's sound while pupils record.
let chimes = null;
function chimeReady() {
  try { const Context = window.AudioContext || window.webkitAudioContext; if (Context && !chimes) chimes = new Context(); chimes?.resume().catch(() => {}); } catch { chimes = null; }
}
function chime() {
  const ctx = chimes; chimes = null;
  if (!ctx) return;
  if (ctx.state !== 'running') { ctx.close().catch(() => {}); return; }
  const start = ctx.currentTime + .03;
  [1046.5, 1318.5, 1568, 1760, 2093].forEach((freq, i) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain(), t = start + i * .12;
    osc.type = 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(.045, t + .02); gain.gain.exponentialRampToValueAtTime(.0001, t + 1.5);
    osc.connect(gain).connect(ctx.destination); osc.start(t); osc.stop(t + 1.6);
  });
  setTimeout(() => ctx.close().catch(() => {}), 2600);
}

export function mountPetGarden({anchor, fetch: request, openPoem, onOpen, spectate = ''}) {
  let T = null, data = null, index = 0, busy = false, error = '', confirm = '', ceremony = false, voice = null, gone = '';
  let wishDraft = '', looksDraft = '', inputMode = 'text', bubbleTurn = 0, clickToken = 0, eggToken = 0, bubbleTimer = 0, nudgeTimer = 0, nudges = 0;
  let swipe = null, swallowClickUntil = 0, shown = 0, moonNow = 0, deerAt = null, veil = false, watchTimer = 0;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'pet-entry'; button.hidden = true;
  button.innerHTML = `<svg class="pet-ring" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27"/><circle class="pet-ring-bar" cx="30" cy="30" r="27" pathLength="100"/></svg>
    <span class="pet-entry-pop">${ORDER.map((key, i) => `<img src="${head(key)}" width="160" height="${key === 'mystery' ? 200 : 210}" alt="" decoding="async" style="--i:${i}" data-key="${key}">`).join('')}</span><span class="pet-dot" hidden></span>`;
  anchor.after(button);
  const dialog = document.createElement('dialog');
  dialog.className = 'pet-dialog'; dialog.setAttribute('aria-labelledby', 'pet-name');
  document.body.append(dialog);
  const name = key => T.pets[key].name;

  const mode = () => !data?.pet ? 'browse' : data.pet.hatchedAt ? 'arrived' : 'waiting';
  // Outside the opening hours a pupil sees only the short card (teachers are always let in).
  const closed = () => !spectate && data?.open === false;
  // Jasper's answer for an opened pouch: 'wish', one of the four, or none yet.
  // veil hides a fresh answer while the open pouch is shown once more before it.
  const result = () => veil ? null : data?.pet?.result || null;
  const waitingWish = () => { const p = data?.pet; return p?.choice === 'mystery' && !!p.hatchedAt && !p.result; };
  // The answer came after the pouch was opened and this device has not shown it yet.
  const toldKey = () => 'pet-told-' + data.pet.chosenAt;
  // The pupil's own pet stands in the pouch's place from the pick on; nothing to reveal later.
  const own = () => PETS[data?.pet?.custom] ? data.pet.custom : null;
  const order = () => own() ? ORDER.map(key => key === 'mystery' ? own() : key) : ORDER;
  const untold = () => { const p = data?.pet; return !spectate && !own() && p?.choice === 'mystery' && !!p.result && !!p.reviewedAt && p.reviewedAt > p.hatchedAt && localStorage.getItem(toldKey()) !== '1'; };
  // Until then the button and the page keep showing the pouch.
  const myPet = () => {
    const p = data?.pet;
    if (!p) return null;
    if (own()) return own();
    return p.hatchedAt && PETS[result()] && !untold() ? result() : p.choice;
  };
  // The scene shows one step per claimed reward: 0 at the pick, 1 for the four
  // poems, then one per reading day, need + 1 when the pet can come.
  function stepOf() {
    const t = data?.tasks;
    return data?.pet && t ? Math.min(t.claimed || 0, t.needDays + 1) : 0;
  }
  // Rewards earned by reading but not claimed yet.
  const unclaimed = () => mode() === 'waiting' ? Math.max(0, (data.tasks.available || 0) - (data.tasks.claimed || 0)) : 0;
  function dot() {
    const t = data?.tasks, m = mode(), mine = myPet();
    const fresh = data?.enabled && !closed() && !spectate && m === 'browse' && localStorage.getItem('pet-seen-' + V) !== '1';
    const ready = !closed() && !spectate && (!!t?.canHatch || unclaimed() > 0 || untold());
    button.querySelector('.pet-dot').hidden = !(ready || fresh);
    button.classList.toggle('pet-ready', ready);
    // The button shows the chosen pet with its progress ring; before a pick the five heads take turns.
    button.classList.toggle('pet-cycle', !mine);
    button.classList.toggle('pet-full', m === 'arrived');
    const pop = button.querySelector('.pet-entry-pop');
    if (own() && !pop.querySelector(`[data-key="${own()}"]`)) pop.insertAdjacentHTML('beforeend', `<img src="${head(own())}" width="160" height="210" alt="" decoding="async" data-key="${own()}">`);
    pop.querySelectorAll('img').forEach(img => img.classList.toggle('on', img.dataset.key === mine));
    const need = t?.needDays || 3, share = m === 'arrived' ? 1 : m === 'waiting' ? stepOf() / (need + 1) : 0;
    button.style.setProperty('--hue', mine ? PETS[mine].hue : '#c9a35a');
    button.querySelector('.pet-ring-bar').style.strokeDasharray = `${(share * 100).toFixed(1)} 100`;
  }
  async function loadText() {
    if (T) return T;
    const response = await fetch(`${M}text-${TEXT}.json`);
    if (!response.ok) throw new Error('pet text');
    T = await response.json();
    ERRORS.PET_CLOSED = T.closedError;
    button.setAttribute('aria-label', T.title); button.title = T.title;
    return T;
  }
  async function load() {
    if (spectate) return look();
    const response = await request('/api/school-auth/?action=pet');
    const body = await response.json().catch(() => null);
    if (!response.ok || !body) throw Object.assign(new Error('pet'), {code: body?.code});
    data = body.enabled ? body : null;
    if (data && T) dot();
    button.hidden = !(data && T);
    watch();
    return data;
  }
  async function post(payload) {
    const response = await request('/api/school-auth/', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)});
    const body = await response.json().catch(() => null);
    if (!response.ok || !body?.enabled) throw Object.assign(new Error('pet'), {code: body?.code});
    data = body; dot(); watch();
    return body;
  }
  // Jasper's view of one reader: that reader's page as the server counts it.
  async function look() {
    const response = await request(`/api/teacher-tools?tool=pet-wishes&view=${encodeURIComponent(spectate)}`);
    const body = await response.json().catch(() => null);
    if (response.status === 404) { data = null; gone = 'deleted'; }
    else if (!response.ok || !body?.ok) throw Object.assign(new Error('pet'), {code: body?.code});
    else { data = {...body, enabled: true}; gone = ''; }
    if (data && T) dot();
    button.hidden = !T;
    watch();
    return data;
  }
  // While the pouch waits for Jasper, ask again every few seconds (less often
  // with the dialog closed; the dot then tells the pupil to look). Outside the
  // opening hours look again now and then, so the button wakes up at four.
  function watch() {
    clearTimeout(watchTimer);
    if (spectate) { watchTimer = setTimeout(follow, 5000); return; }
    if (closed()) {
      watchTimer = setTimeout(async () => {
        if (document.hidden) { watch(); return; }
        try { await load(); } catch { watch(); return; }
        if (!closed() && dialog.open && !ceremony) openAt();
      }, 15 * 60000);
      return;
    }
    if (!waitingWish()) return;
    watchTimer = setTimeout(async () => {
      if (document.hidden) { watch(); return; }
      const before = data?.pet?.chosenAt;
      try { await load(); } catch { watch(); return; }
      // Jasper deleted the wish: the reader picks again.
      if (data?.pet?.chosenAt !== before && dialog.open && !ceremony && !busy) { openAt(); return; }
      maybeReveal();
    }, dialog.open ? 8000 : 45000);
  }
  // The spectator's page follows the reader: a claimed step moves the scene as
  // it did for the reader; anything else draws the page again.
  async function follow() {
    if (document.hidden) { watch(); return; }
    const before = data, was = JSON.stringify([data, gone]);
    try { await load(); } catch { watch(); return; }
    if (!dialog.open || ceremony || JSON.stringify([data, gone]) === was) return;
    if (before?.pet && data?.pet && before.pet.chosenAt === data.pet.chosenAt && mode() === 'waiting' && order()[index] === myPet() && stepOf() > shown) {
      refreshPanel(); await advance(stepOf(), 1900);
      return;
    }
    openAt();
  }

  // ---- the stage -----------------------------------------------------------
  const bgImg = (url, extra = '') => `<img class="pet-bg${extra}" src="${url}" width="1536" height="1024" alt="" decoding="async">`;
  // The transparent animation canvases have different padding below the feet.
  const footing = (key, grown) => PETS[key].feet
    ? `;background:radial-gradient(ellipse ${grown ? 25 : 33}% ${grown ? 4.5 : 6}% at 50% ${PETS[key].feet[+grown]}%,rgba(91,54,26,${grown ? .33 : .46}),transparent)`
    : '';
  const babyActor = key => `<button type="button" class="pet-actor pet-baby" data-pet-poke="baby" style="${box(PETS[key].baby)}${footing(key, true)}" aria-label="摸摸${esc(name(key))}"><img class="pet-idle" src="${art(key, 'idle')}" alt="" decoding="async"><img class="pet-click" alt="" decoding="async" hidden></button>`;
  const eggActor = (key, warm) => `<button type="button" class="pet-actor pet-egg" data-pet-poke="egg" style="${box(PETS[key].egg)};--warm:${warm}${footing(key, false)}" aria-label="摸摸${esc(T.pets[key].first || name(key) + '蛋')}"><img class="pet-rest" src="${art(key, 'egg0')}" alt="" decoding="async"><img class="pet-anim" alt="" decoding="async" hidden></button>`;
  const pouchActor = (glow, open = false) => `<button type="button" class="pet-actor pet-pouch${open ? ' open' : ''}" data-pet-poke="pouch" style="${box(PETS.mystery.pouch)}" aria-label="摸摸${esc(name('mystery'))}">
      <img class="pet-rest" src="${M}mystery-pouch-${V}.webp" width="340" height="363" alt="" decoding="async"><i class="pet-pouch-glow" style="opacity:${glow}"></i><i class="pet-sparks" style="opacity:${glow}"><b></b><b></b><b></b><b></b></i></button>`;
  function deerAtStep(step, need) { return DEER_WAY[Math.min(3, Math.max(0, Math.round((step - 1) * 3 / need)))]; }
  function deerLook(step, need) { return DEER_LOOK[Math.min(3, Math.max(0, Math.round((step - 1) * 3 / need)))]; }
  const mistLevel = (step, need) => step < 1 ? .95 : Math.max(.22, .95 - .73 * (step - 1) / need);
  function forest(step, need) {
    const pose = step ? deerAtStep(step, need) : DEER_WAY[0], [filter, opacity] = deerLook(step || 1, need);
    deerAt = step ? pose : null;
    return `${bgImg(scene('deer'))}<button type="button" class="pet-actor pet-scene-tap" data-pet-poke="scene" aria-label="看看樹林">
        <img class="pet-shadow" src="${art('deer', 'baby0')}" alt="" decoding="async" style="${box(PETS.deer.baby)};transform:${deerPose(pose)};filter:${filter};opacity:${step ? opacity : 0}"></button>
      <div class="pet-mist" style="opacity:${mistLevel(step, need)}" aria-hidden="true"><i></i><i></i><i></i></div>`;
  }
  function moon() {
    return `${bgImg(`${M}bg-rabbit-night-${V}.webp`)}<div class="pet-stars" aria-hidden="true">${STARS.map(([x, y, d]) => `<i style="left:${x * 100}%;top:${y * 100}%;animation-delay:${d}s"></i>`).join('')}</div>
      <button type="button" class="pet-actor pet-scene-tap" data-pet-poke="scene" aria-label="看看月亮">
        <svg class="pet-moon" viewBox="0 0 100 100" style="${box(MOON)}" aria-hidden="true">
          <defs><radialGradient id="pet-halo"><stop offset=".72" stop-color="#ffe7b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe7b0" stop-opacity="0"/></radialGradient>
            <clipPath id="pet-lit"><path/></clipPath>
            <filter id="pet-flat"><feColorMatrix type="matrix" values="0 0 0 0 .79 0 0 0 0 .66 0 0 0 0 .47 0 0 0 1 0"/></filter></defs>
          <circle class="pet-halo" cx="50" cy="50" r="70" fill="url(#pet-halo)"/>
          <circle cx="50" cy="50" r="50" fill="#efd7aa" opacity=".07"/>
          <path class="pet-lit" fill="#efd7aa"/>
          <g clip-path="url(#pet-lit)"><image class="pet-moon-rabbit" href="${art('rabbit', 'baby0')}" x="22" y="17" width="56" height="68" filter="url(#pet-flat)"/></g>
        </svg></button>
      <img class="pet-moon-front" src="${M}moon-front-${V}.webp" style="${box(MOON_FRONT)}" alt="" decoding="async">`;
  }
  function setMoon(stage, k) {
    const d = moonPath(k);
    stage.querySelector('.pet-lit')?.setAttribute('d', d);
    stage.querySelector('#pet-lit path')?.setAttribute('d', d);
    stage.querySelector('.pet-halo')?.setAttribute('opacity', (.42 * k).toFixed(3));
    stage.querySelector('.pet-moon-rabbit')?.setAttribute('opacity', k > 0 ? (.05 + .55 * k).toFixed(3) : '0');
    stage.querySelector('.pet-moon')?.classList.toggle('up', k > 0);
  }
  function paper() {
    const p = data.pet, [l, t, w, h] = PETS.mystery.pouch;
    return `<p class="pet-paper${result() === 'wish' ? ' yes' : ''}" style="left:${(l + w / 2) * 100}%;bottom:${(1 - t - h * .07) * 100}%"><span>${esc(p.wish)}</span></p>`;
  }
  // the egg and the pouch light up as soon as the poems are read, then brighten day by day
  const warmth = (step, need) => step > 0 ? (.4 + .6 * Math.min(step, need + 1) / (need + 1)).toFixed(3) : '0';
  function stageHTML(key, step) {
    const m = mode(), need = data?.tasks?.needDays || 3, glow = warmth(step, need);
    if (m === 'browse') return bgImg(scene(key)) + (key === 'mystery' ? pouchActor(0) : babyActor(key));
    if (m === 'arrived') return key === 'mystery' ? bgImg(scene(key)) + paper() + pouchActor(1, true) : bgImg(scene(key)) + babyActor(key);
    const kind = PETS[key].kind;
    if (kind === 'forest') return forest(step, need);
    if (kind === 'moon') return moon();
    if (kind === 'pouch') return bgImg(scene(key)) + pouchActor(glow);
    return `${bgImg(scene(key))}<i class="pet-warm" style="${box(PETS[key].egg)};opacity:${glow}" aria-hidden="true"></i>${eggActor(key, glow)}`;
  }

  // ---- the panel -----------------------------------------------------------
  function tabs() {
    return `<nav class="pet-tabs" role="tablist" aria-label="${esc(T.tabs)}">${ORDER.map((key, i) => `<button type="button" role="tab" class="pet-tab" data-pet-tab="${i}" aria-selected="${i === index}" style="--hue:${PETS[key].hue}">
      <span class="pet-tab-pop"><img src="${head(key)}" width="160" height="${key === 'mystery' ? 200 : 210}" alt="" decoding="async"></span><span class="pet-tab-name">${esc(name(key))}</span></button>`).join('')}</nav>`;
  }
  function heading(key) {
    const m = mode();
    if (m === 'browse' || key === 'mystery' || (m === 'waiting' && PETS[key].kind !== 'egg')) return name(key);
    return m === 'waiting' ? T.pets[key].first || name(key) + '蛋' : T.pets[key].grown || name(key) + '寶寶';
  }
  // Live rows: done once claimed, ready while a reward waits to be claimed.
  function journey(key, live) {
    const t = data.tasks, text = T.pets[key], need = live ? t.needDays : data.needDays[key === 'mystery' ? 'mystery' : 'pet'];
    const poemCount = COUNT[t.poems.length] || t.poems.length, got = live ? stepOf() : 0, days = Math.min(t.days, need), gotDays = Math.max(0, got - 1);
    const state = i => !live ? 'later'
      : i === 0 ? (got >= 1 ? 'done' : t.poemsDone ? 'ready' : 'now')
      : i === 1 ? (got > need ? 'done' : !t.poemsDone ? 'later' : days > gotDays ? 'ready' : 'now')
      : (t.canHatch ? 'now' : 'later');
    const rows = [
      {title: `讀完${poemCount}首詩`, text: text.journey[0], icon: ICON.book, count: !live || got >= 1 ? '' : t.poemsDone ? '可領取' : `${t.poems.filter(p => p.done).length}/${t.poems.length}`},
      {title: `每天至少朗讀一句，共${COUNT[need] || need}天`, text: text.journey[1], icon: ICON.sun, count: live && t.poemsDone ? `${gotDays}/${need}` : ''},
      {title: bare(text.meet), text: text.journey[2], icon: ICON.heart, count: ''}
    ];
    const more = i => {
      const s = state(i);
      if (s !== 'now' && s !== 'ready') return '';
      // All four read: two short columns of titles, so the claim button still fits.
      if (i === 0) return `<ol class="pet-poems${t.poemsDone ? ' all' : ''}">${t.poems.map(p => `<li class="${p.done ? 'done' : ''}"><button type="button" data-pet-poem="${p.id}"><i aria-hidden="true">${p.done ? svg(ICON.check) : svg(ICON.book)}</i><span>《${esc(p.title)}》</span>${t.poemsDone ? '' : `<b>${p.done ? '完成' : `${p.read}/${p.lines}句`}</b>`}</button></li>`).join('')}</ol>`;
      if (i === 1) {
        const note = days > gotDays ? (got >= 1 ? T.claimNote : '') : t.today ? '今天的任務完成了！明天再朗讀一句。' : t.poemsToday && !t.readDays ? '明天起，每天至少朗讀一句，才算完成當天的任務。' : '每天至少朗讀一句，才算完成當天的任務。';
        const chip = d => d < gotDays ? ['on', svg(ICON.check)] : d < days ? ['ready', svg(ICON.gift)] : ['', d + 1];
        return `${t.bonusDaily ? '<small>每日任務已為你補上一步。</small>' : ''}<ol class="pet-days">${Array.from({length: need}, (_, d) => { const [c, inner] = chip(d); return `<li class="${c}">${inner}</li>`; }).join('')}</ol>${note ? `<small>${esc(note)}</small>` : ''}`;
      }
      return '';
    };
    return `<section class="pet-way${live ? ' live' : ''}" aria-label="${esc(T.journeyTitle)}"><h3>${esc(live ? T.progressTitle : T.journeyTitle)}</h3>
      <ol>${rows.map((row, i) => `<li class="${state(i)}"><i class="pet-way-icon" aria-hidden="true">${state(i) === 'done' ? svg(ICON.check) : state(i) === 'ready' ? svg(ICON.gift) : svg(row.icon)}</i>
        <div><p><b>${esc(row.title)}</b>${row.count ? `<em>${row.count}</em>` : ''}</p><span>${esc(row.text)}</span>${more(i)}</div></li>`).join('')}</ol>
      </section>`;
  }
  const fact = key => `<section class="pet-fact"><h3><i aria-hidden="true">${svg(ICON.bulb)}</i>${esc(T.factTitle)}</h3><p>${esc(T.pets[key].fact)}</p></section>`;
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
    const p = data?.pet, m = mode();
    if (!data) return `<div class="pet-note"><span class="pet-spin"></span></div>`;
    if (m === 'browse') {
      const pick = confirm === key
        ? `<div class="pet-confirm" role="alertdialog" aria-labelledby="pet-confirm-title"><h3 id="pet-confirm-title">確定選${esc(name(key))}嗎？</h3><p>${key === 'mystery' ? esc(T.mysteryConfirm) : '選好了就不能換，也不能再看其他的了。'}</p>
            <div class="pet-actions"><button type="button" class="pet-btn ghost" data-pet="cancel">再想想</button><button type="button" class="pet-btn" data-pet="choose" ${busy ? 'disabled' : ''}>確定</button></div></div>`
        : `<button type="button" class="pet-btn big" data-pet="pick">就選${esc(name(key))}</button><p class="pet-hint">${key === 'mystery' ? esc(T.mysteryRule) : '只能選一隻，選好就不能換了。'}</p>`;
      return `${key === 'mystery' ? wishForm() : ''}${journey(key, false)}${key === 'mystery' ? '' : fact(key)}${error ? errorHTML() : ''}${pick}`;
    }
    if (m === 'waiting') {
      const ready = data.tasks.canHatch, text = T.pets[key], left = unclaimed();
      const main = left
        ? `<button type="button" class="pet-btn big glow" data-pet="claim" ${busy ? 'disabled' : ''}>${svg(ICON.gift)}${esc(left > 1 ? fill(T.claimMore, {n: left}) : T.claim)}</button><p class="pet-hint">${esc(T.claimHint)}</p>`
        : `<button type="button" class="pet-btn big${ready ? ' glow' : ''}" data-pet="hatch" ${ready && !busy ? '' : 'disabled'}>${esc(ready ? text.meet : text.meetLocked)}</button>`;
      return `${data.pet.choice === 'mystery' ? `<div class="pet-wish-card small"><p class="pet-wish-label">你的願望</p><p class="pet-wish-text">${esc(p.wish)}</p></div>` : ''}${journey(key, true)}${error ? errorHTML() : ''}${main}`;
    }
    if (key === 'mystery') {
      return `<div class="pet-wish-card"><p class="pet-wish-label">你的願望</p><p class="pet-wish-text">${esc(p.wish)}</p>${p.looks ? `<p class="pet-wish-looks">${esc(p.looks)}</p>` : ''}</div>
        <p class="pet-note">${esc(result() === 'wish' ? fill(T.mysteryYesNote, {wish: p.wish}) : T.mysteryWait)}</p>${fact('mystery')}`;
    }
    const from = p.choice !== 'mystery' ? '' : `<p class="pet-from">${esc(own() ? fill(T.ownFrom, {pet: name(own())}) : fill(p.review === 'decline' ? T.mysteryNoFrom : T.mysteryFrom, {pet: name(key)}))}</p>`;
    return `${from}<div class="pet-together"><span>${svg(ICON.heart)}</span><div><p>陪你讀詩<b>${data.tasks.readDays ?? data.tasks.days}</b>天</p><small>${data.tasks.today ? '今天讀過詩了，寶寶好開心！' : '今天還沒讀詩，寶寶在等你。'}</small></div></div>
      ${fact(key)}${error ? errorHTML() : ''}<p class="pet-hint">${esc(T.pets[key].touch || '摸一摸牠吧。')}</p>`;
  }
  const errorHTML = () => `<p class="pet-error" role="alert">${esc(error)}</p>`;
  function notice() {
    const mine = myPet(), look = PETS[mine || 'mystery'], heads = mine ? [mine] : ORDER;
    const [title, line, hint] = gone === 'deleted' ? ['這條記錄已刪除', '學生要重新選一次。', ''] : gone ? ['未能讀取', '請重新整理頁面。', ''] : [T.closedTitle, T.closedHours, T.closedNote];
    dialog.innerHTML = `<article class="pet-card pet-rest-card" style="--hue:${look.hue};--glow:${look.glow}">
      <button type="button" class="pet-close" data-pet="close" aria-label="關閉" title="關閉">${svg(ICON.close)}</button>
      <p class="pet-title">${esc(T.title)}</p>
      <div class="pet-rest-heads" aria-hidden="true">${heads.map(key => `<span class="pet-tab-pop"><img src="${head(key)}" width="160" height="${key === 'mystery' ? 200 : 210}" alt="" decoding="async"></span>`).join('')}</div>
      <h2 class="pet-rest-title" id="pet-name">${esc(title).replace(/\n/g, '<br>')}</h2>
      <p class="pet-rest-hours">${esc(line)}</p>${hint ? `<p class="pet-hint">${esc(hint)}</p>` : ''}
      <button type="button" class="pet-btn big" data-pet="close">知道了</button>
    </article>`;
  }
  function watchLine() {
    const v = data?.viewing || {}, who = v.role === 'teacher' ? `${v.name || ''}（老師）` : `${v.name || ''}（${v.grade ? v.grade + '年級' : ''}${v.cls ? v.cls + '班' : ''}）`;
    return `<p class="pet-watch${v.open === false ? ' off' : ''}" role="status">正在看 ${esc(who)} 的畫面（只能看，每 5 秒自動更新）${v.open === false ? '<br>現在不是開放時間，學生那邊打開只會看到休息頁。' : ''}</p>`;
  }
  // The spectator can look and tap the pet but not press anything for the reader.
  function lock() { if (spectate) dialog.querySelectorAll('.pet-panel button,.pet-panel input').forEach(el => { el.disabled = true; }); }
  function render({direction = 0, step = stepOf()} = {}) {
    clickToken++; eggToken++;
    releaseAnimations(dialog);
    dialog.classList.toggle('small', closed() || !!gone);
    if (closed() || gone) { notice(); return; }
    const key = order()[index], pet = PETS[key], text = T.pets[key], m = mode();
    shown = step;
    dialog.innerHTML = `<article class="pet-card pet-${m}" data-pet-key="${key}" style="--hue:${pet.hue};--glow:${pet.glow}">
      <header class="pet-top">${m === 'browse' ? tabs() : `<p class="pet-title">${esc(T.title)}</p>`}</header>
      <button type="button" class="pet-close" data-pet="close" aria-label="關閉" title="關閉">${svg(ICON.close)}</button>${spectate ? watchLine() : ''}
      <div class="pet-main${direction ? (direction > 0 ? ' from-right' : ' from-left') : ''}">
        <h2 class="pet-name" id="pet-name"><span>${esc(heading(key))}</span></h2>
        <div class="pet-stage stage-${m === 'waiting' ? pet.kind : m}">
          ${stageHTML(key, step)}
          <p class="pet-bubble" aria-live="polite" hidden></p>
          <div class="pet-burst" aria-hidden="true"></div>
          ${m === 'browse' ? `<button type="button" class="pet-arrow prev" data-pet-step="-1" aria-label="上一個" title="上一個">${svg(ICON.prev)}</button>
          <button type="button" class="pet-arrow next" data-pet-step="1" aria-label="下一個" title="下一個">${svg(ICON.next)}</button>` : ''}
        </div>
        <aside class="pet-side">
          <figure class="pet-verse"><blockquote>${text.verse.map(line => `<span>${esc(line)}</span>`).join('')}</blockquote><figcaption>${esc(text.source)}</figcaption></figure>
          <div class="pet-panel">${panel(key)}</div>
        </aside>
      </div>
    </article>`;
    if (m === 'waiting' && pet.kind === 'moon') { moonNow = moonShare(step, data.tasks.needDays); setMoon(dialog.querySelector('.pet-stage'), moonNow); }
    if (m === 'browse') for (const s of [-1, 1]) { const next = ORDER[(index + s + ORDER.length) % ORDER.length]; preload([scene(next), ...(next === 'mystery' ? [] : [art(next, 'idle')])]); }
    lock();
  }
  function refreshPanel() {
    const holder = dialog.querySelector('.pet-panel');
    if (holder) holder.innerHTML = panel(order()[index]);
    lock();
  }
  function go(next, direction) {
    if (mode() !== 'browse') return;
    const target = (next + ORDER.length) % ORDER.length;
    if (target === index || ceremony) return;
    const dir = direction ?? (target > index ? 1 : -1);
    stopVoice(); clickToken++; eggToken++; clearTimeout(bubbleTimer);
    index = target; error = ''; confirm = '';
    render({direction: dir});
  }

  // ---- a step forward: the egg and the pouch glow, the deer walks, the moon waxes
  async function advance(to, ms) {
    const stage = dialog.querySelector('.pet-stage'), key = order()[index], kind = PETS[key].kind, need = data.tasks.needDays;
    if (!stage) return;
    const from = shown; shown = to;
    stage.querySelectorAll('.pet-warm,.pet-pouch-glow,.pet-sparks').forEach(el => { el.style.opacity = warmth(to, need); });
    stage.querySelector('.pet-egg')?.style.setProperty('--warm', warmth(to, need));
    if (kind === 'forest') {
      const el = stage.querySelector('.pet-shadow'), mist = stage.querySelector('.pet-mist');
      if (mist) mist.style.opacity = mistLevel(to, need);
      if (!el || to < 1) return;
      const [filter, opacity] = deerLook(to, need), target = deerAtStep(to, need);
      if (from < 1) {
        // The shadow first shows deep in the trees, then walks up to today's place.
        el.style.transform = deerPose(DEER_WAY[0]); deerAt = DEER_WAY[0];
        el.style.filter = DEER_LOOK[0][0]; el.style.opacity = DEER_LOOK[0][1];
        await sleep(1100);
      }
      el.style.filter = filter; el.style.opacity = opacity;
      if (deerAt !== target) { const start = deerAt; deerAt = target; await walk(el, start, target, ms); }
      return;
    }
    if (kind === 'moon') {
      const a = moonNow, b = moonShare(to, need); moonNow = b;
      await new Promise(done => {
        const t0 = performance.now();
        const tick = now => {
          const t = Math.min(1, (now - t0) / ms), e = 1 - (1 - t) ** 3;
          setMoon(stage, a + (b - a) * e);
          if (t < 1 && stage.isConnected) requestAnimationFrame(tick); else done();
        };
        requestAnimationFrame(tick);
      });
      return;
    }
    await sleep(Math.min(ms, 1000));
  }

  // ---- touches -------------------------------------------------------------
  function say(text) {
    const bubble = dialog.querySelector('.pet-bubble');
    if (!bubble || !text) return;
    bubble.textContent = text; bubble.hidden = false;
    bubble.classList.remove('show'); void bubble.offsetWidth; bubble.classList.add('show');
    clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => { bubble.hidden = true; }, 3200);
  }
  const stepLine = key => { const lines = T.pets[key].say; return lines[Math.min(shown, lines.length - 1)]; };
  async function pokeEgg(el, quiet = false) {
    const key = order()[index];
    if (quiet && el.classList.contains('busy')) return;
    const token = ++eggToken, rest = el.querySelector('.pet-rest'), anim = el.querySelector('.pet-anim');
    el.classList.add('busy');
    try { await showFresh(anim, art(key, 'egg')); } catch { el.classList.remove('busy'); return; }
    if (token !== eggToken) return;
    anim.hidden = false; rest.hidden = true;
    if (!quiet) say(stepLine(key));
    setTimeout(() => { if (token !== eggToken) return; rest.hidden = false; anim.hidden = true; el.classList.remove('busy'); }, PETS[key].eggMs || EGG_MS);
  }
  function pokePouch(el) {
    el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble');
    const m = mode();
    say(m === 'browse' ? T.pets.mystery.say[0] : m === 'waiting' ? stepLine('mystery') : result() === 'wish' ? T.mysteryYes : T.mysteryPoke);
  }
  function pokeScene(el) {
    const key = order()[index], shadow = el.querySelector('.pet-shadow');
    if (shadow && shown > 0 && deerAt) shadow.animate([{transform: deerPose(deerAt)}, {transform: deerPose(deerAt, -5)}, {transform: deerPose(deerAt)}], {duration: 420, easing: 'ease-out'});
    el.querySelector('.pet-moon')?.animate([{filter: 'brightness(1)'}, {filter: 'brightness(1.25)'}, {filter: 'brightness(1)'}], {duration: 900});
    say(stepLine(key));
  }
  async function pokeBaby(el) {
    const key = order()[index];
    if (el.classList.contains('busy')) return;
    const token = ++clickToken, idle = el.querySelector('.pet-idle'), click = el.querySelector('.pet-click');
    el.classList.add('busy');
    try { await showFresh(click, art(key, 'click')); } catch { el.classList.remove('busy'); return; }
    if (token !== clickToken) return;
    click.hidden = false; idle.hidden = true;
    // Have the idle bytes ready before the tap ends, including on slower connections.
    void animationData(art(key, 'idle'));
    const lines = T.pets[key].verse.map(bare);
    say(mode() === 'arrived' && !data.tasks.today && bubbleTurn % 3 === 2 ? '今天一起讀一首詩吧！' : lines[bubbleTurn % 2]);
    bubbleTurn++;
    setTimeout(async () => {
      if (token !== clickToken) return;
      try { await showFresh(idle, art(key, 'idle')); } catch {}
      if (token !== clickToken) return;
      idle.hidden = false; click.hidden = true; el.classList.remove('busy');
    }, PETS[key].clickMs || CLICK_MS);
  }
  // A waiting egg stirs now and then (silently) so the screen never looks frozen.
  function nudge() {
    const el = dialog.open && !ceremony && dialog.querySelector('.pet-egg');
    if (PETS[order()[index]]?.calm && ++nudges % 2) return;
    if (el && !document.hidden) pokeEgg(el, true);
  }

  // ---- choosing and the arrival ----------------------------------------------
  async function choose() {
    const key = order()[index];
    busy = true; error = ''; refreshPanel();
    try {
      await post({action: 'pet_choose', choice: key, ...(key === 'mystery' ? {wish: wishDraft, ...(looksDraft.trim() ? {looks: looksDraft} : {}), inputMode} : {})});
      busy = false; confirm = '';
      render({step: 0}); dialog.querySelector('.pet-card')?.classList.add('appear');
      await sleep(700);
      if (!dialog.open) return;
      say(key === 'mystery' ? T.mysteryChosen : `讀完${COUNT[data.tasks.poems.length] || data.tasks.poems.length}首詩，${T.pets[key].journey[0]}`);
    } catch (e) {
      busy = false; confirm = ''; error = ERRORS[e.code] || FAILED;
      if (e.code === 'PET_ALREADY_CHOSEN' || e.code === 'PET_CLOSED') await load().catch(() => {});
      render();
    }
  }
  function burst(stage, x, y, count = 18) {
    const el = stage.querySelector('.pet-burst');
    if (!el) return;
    el.innerHTML = '<i class="flash"></i>' + Array.from({length: count}, (_, i) => `<b style="--a:${i * 360 / count}deg;--d:${12 + (i % 4) * 4}cqw;--s:${0.7 + (i % 3) * 0.25}"></b>`).join('');
    el.style.cssText = `--x:${x * 100}%;--y:${y * 100}%`;
    el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  }
  // One claimed reward: the scene moves one step, then sparkles where it changed.
  async function claim() {
    const key = order()[index], kind = PETS[key].kind;
    busy = true; error = ''; refreshPanel();
    try { await post({action: 'pet_claim'}); }
    catch (e) {
      busy = false; error = ERRORS[e.code] || FAILED;
      if (e.code === 'PET_NOTHING_TO_CLAIM' || e.code === 'PET_CLOSED') await load().catch(() => {});
      if (closed()) render(); else refreshPanel();
      return;
    }
    refreshPanel();
    const stage = dialog.querySelector('.pet-stage'), to = stepOf();
    if (stage && to > shown) {
      clearTimeout(bubbleTimer); dialog.querySelector('.pet-bubble')?.setAttribute('hidden', '');
      const actor = stage.querySelector('.pet-egg,.pet-pouch');
      if (actor?.classList.contains('pet-egg')) pokeEgg(actor, true);
      else if (actor) { actor.classList.remove('wobble'); void actor.offsetWidth; actor.classList.add('wobble'); }
      await advance(to, 1900);
      if (!dialog.open) { busy = false; return; }
      const [l, t, w, h] = PETS[key].egg || PETS[key].pouch || MOON;
      if (kind === 'forest') { if (deerAt) burst(stage, deerAt[0], deerAt[1] - deerAt[2] * .5, 12); }
      else burst(stage, l + w / 2, t + h * (kind === 'moon' ? .5 : .45), 12);
      say(stepLine(key));
    }
    busy = false; refreshPanel();
  }
  function banner(text) {
    const el = document.createElement('p');
    el.className = 'pet-banner'; el.textContent = text;
    dialog.querySelector('.pet-stage')?.append(el);
    setTimeout(() => el.remove(), 3600);
  }
  // The egg or the pouch shakes, glows and bursts open.
  async function openUp(stage, key) {
    const actor = stage.querySelector('.pet-actor'), [l, t, w, h] = PETS[key].egg || PETS[key].pouch;
    if (!actor) return;
    actor.classList.remove('busy', 'wobble');
    actor.querySelectorAll('img').forEach(img => { img.hidden = !img.classList.contains('pet-rest'); });
    if (PETS[key].wakes) {
      // Sleeping cubs wake gently instead of shaking like a shell.
      pokeEgg(actor, true);
      await sleep(PETS[key].eggMs - 400);
      burst(stage, l + w / 2, t + h * .55);
      await actor.animate([{opacity: 1}, {opacity: 0, filter: 'brightness(1.35)'}],
        {duration: 400, easing: 'ease-out', fill: 'forwards'}).finished.catch(() => {});
      return;
    }
    actor.classList.add('hatching');
    await sleep(1900);
    burst(stage, l + w / 2, t + h * (key === 'mystery' ? .2 : .55));
    await sleep(520);
  }
  // The deer leaves the trees in full colour and turns to the reader.
  async function meetDeer(stage) {
    const el = stage.querySelector('.pet-shadow'), mist = stage.querySelector('.pet-mist'), [l, t, w, h] = PETS.deer.baby, home = [l + w / 2, t + h, h];
    if (!el) return;
    el.style.transition = 'filter 1.9s ease, opacity 1.2s ease'; el.style.filter = 'none'; el.style.opacity = 1;
    if (mist) mist.style.opacity = 0;
    const start = deerAt || DEER_WAY[3]; deerAt = home;
    await walk(el, start, home, 2100);
    const turn = el.animate([{transform: deerPose(home)}, {transform: 'translate(0%,-5%) scale(1) scaleX(.04)', offset: .5}, {transform: deerPose(home, 0, false)}], {duration: 480, easing: 'ease-in-out', fill: 'forwards'});
    await turn.finished.catch(() => {});
    el.style.transform = deerPose(home, 0, false); turn.cancel();
    burst(stage, l + w / 2, t + h * .45, 14);
    await sleep(500);
  }
  // The full moon brightens, a beam of light reaches the ground and the rabbit leaps down it.
  async function meetRabbit(stage) {
    const [l, t, w, h] = PETS.rabbit.baby, mx = MOON[0] + MOON[2] / 2, my = MOON[1] + MOON[3] / 2;
    const dx = (mx - l - w / 2) / w * 100, dy = (my - t - h / 2) / h * 100;
    stage.classList.add('moon-call');
    const beam = document.createElement('i');
    beam.className = 'pet-beam'; beam.style.cssText = `--mx:${mx * 100}%;--my:${my * 100}%;--gx:${(l + w / 2) * 100}%;--gy:${(t + h) * 100}%`;
    stage.append(beam);
    await sleep(1000);
    const rabbit = document.createElement('img');
    rabbit.className = 'pet-leaper'; rabbit.alt = ''; rabbit.src = art('rabbit', 'baby0'); rabbit.style.cssText = box(PETS.rabbit.baby);
    stage.append(rabbit);
    await rabbit.decode().catch(() => {});
    stage.querySelector('.pet-moon-rabbit')?.setAttribute('opacity', '0');
    await rabbit.animate([
      {transform: `translate(${dx}%,${dy}%) scale(.16)`, opacity: 0, filter: 'brightness(1.7) drop-shadow(0 0 2cqw #fff3c4)'},
      {transform: `translate(${dx * .92}%,${dy * 1.02}%) scale(.22)`, opacity: 1, offset: .1},
      {transform: `translate(${dx * .5}%,${dy * 1.06}%) scale(.58)`, offset: .45, filter: 'brightness(1.35) drop-shadow(0 0 1.6cqw #fff3c4)'},
      {transform: 'translate(0,3%) scale(1.06,.92)', offset: .88, filter: 'brightness(1.05) drop-shadow(0 0 .6cqw #fff3c4)'},
      {transform: 'translate(0,0) scale(1)', opacity: 1, filter: 'brightness(1) drop-shadow(0 0 0 #fff3c400)'}
    ], {duration: 1700, easing: 'cubic-bezier(.35,.1,.35,1)', fill: 'forwards'}).finished.catch(() => {});
    burst(stage, l + w / 2, t + h * .8, 14);
    // The night gives way to the painted moonlit scene, which already holds the full moon.
    const day = document.createElement('img');
    day.className = 'pet-bg pet-bg-next'; day.alt = ''; day.src = scene('rabbit');
    stage.querySelector('.pet-bg')?.after(day);
    await day.decode().catch(() => {});
    day.classList.add('in'); beam.classList.add('out'); stage.classList.add('dawn');
    await sleep(950);
  }
  async function arrive() {
    const key = order()[index], kind = PETS[key].kind;
    chimeReady();
    busy = true; error = ''; refreshPanel();
    let body;
    try { body = await post({action: 'pet_hatch'}); }
    catch (e) {
      busy = false; chime(); error = ERRORS[e.code] || FAILED;
      if (e.code === 'PET_CLOSED') await load().catch(() => {});
      if (closed()) render(); else refreshPanel();
      return;
    }
    const result = body.pet.result, baby = own() || (PETS[result] && result !== 'mystery' ? result : null);
    ceremony = true; stopVoice(); eggToken++; clickToken++; clearTimeout(bubbleTimer);
    const stage = dialog.querySelector('.pet-stage');
    dialog.querySelector('.pet-card')?.classList.add('ceremony');
    dialog.querySelector('.pet-bubble')?.setAttribute('hidden', '');
    const ready = baby ? preload([scene(baby), art(baby, 'idle')]) : Promise.resolve();
    const full = data.tasks.needDays + 1;
    if (stage) {
      if (shown < full) await advance(full, 1500);
      if (kind === 'forest') await meetDeer(stage);
      else if (kind === 'moon') await meetRabbit(stage);
      else await openUp(stage, key);
    }
    // 不同意: the wish fails first, then one of the four comes out.
    if (stage && baby && key === 'mystery') { banner(T.mysteryNo); await sleep(2000); }
    await ready;
    busy = false; ceremony = false;
    if (baby) index = order().indexOf(baby);
    render();
    // The deer and the rabbit are already standing where the baby lives; the others pop out.
    const inPlace = baby === key && (kind === 'forest' || kind === 'moon');
    dialog.querySelector('.pet-card')?.classList.add(inPlace ? 'met' : 'born');
    if (!baby) dialog.querySelector('.pet-actor')?.classList.add('granted');
    chime();
    banner(baby ? (key === 'mystery' ? fill(T.mysteryFrom, {pet: name(baby)}) : T.pets[baby].arrive) : result === 'wish' ? T.mysteryYes : T.mysteryArrive);
    if (baby) setTimeout(() => { if (dialog.open && order()[index] === baby) say(bare(T.pets[baby].verse[0])); }, 3700);
  }
  // Jasper answers while the pouch is open and waiting: 詩詩同意了 and the wish
  // shines, or 許願失敗 and one of the four comes out of the pouch.
  function maybeReveal() { if (dialog.open && !ceremony && !busy && !closed() && untold()) reveal(); }
  async function reveal() {
    const baby = PETS[data.pet.result] ? data.pet.result : null, [l, t, w, h] = PETS.mystery.pouch;
    ceremony = true; stopVoice(); clickToken++; eggToken++; clearTimeout(bubbleTimer); chimeReady();
    index = order().indexOf('mystery'); veil = true; render(); veil = false;
    dialog.querySelector('.pet-card')?.classList.add('ceremony');
    const stage = dialog.querySelector('.pet-stage');
    await sleep(400);
    stage?.querySelector('.pet-pouch')?.classList.add('wobble');
    if (baby) {
      banner(T.mysteryNo);
      await sleep(2000);
      stage?.querySelector('.pet-pouch')?.classList.add('hatching');
      await Promise.all([sleep(1300), preload([scene(baby), art(baby, 'idle')])]);
      if (stage) burst(stage, l + w / 2, t + h * .2);
      await sleep(520);
    } else await sleep(900);
    ceremony = false;
    if (!dialog.open) return;
    localStorage.setItem(toldKey(), '1'); dot();
    if (baby) index = order().indexOf(baby);
    render();
    dialog.querySelector('.pet-card')?.classList.add('born');
    if (!baby) {
      dialog.querySelector('.pet-actor')?.classList.add('granted');
      const fresh = dialog.querySelector('.pet-stage');
      if (fresh) burst(fresh, l + w / 2, t + h * .2);
    }
    chime();
    banner(baby ? fill(T.mysteryFrom, {pet: name(baby)}) : T.mysteryYes);
    if (baby) setTimeout(() => { if (dialog.open && order()[index] === baby) say(bare(T.pets[baby].verse[0])); }, 3700);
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
    if (spectate && (d.pet && d.pet !== 'close' || d.petPoem || d.petVoice !== undefined)) return;
    if (d.petTab !== undefined) go(Number(d.petTab));
    else if (d.petStep) go(index + Number(d.petStep), Number(d.petStep));
    else if (d.petPoke === 'egg') pokeEgg(target);
    else if (d.petPoke === 'baby') pokeBaby(target);
    else if (d.petPoke === 'pouch') pokePouch(target);
    else if (d.petPoke === 'scene') pokeScene(target);
    else if (d.petPoem) { dialog.close(); openPoem(Number(d.petPoem)); }
    else if (d.petVoice !== undefined) toggleVoice();
    else if (d.pet === 'close') dialog.close();
    else if (d.pet === 'pick') {
      if (order()[index] === 'mystery' && !wishDraft.trim()) { error = ERRORS.PET_WISH_REQUIRED; refreshPanel(); dialog.querySelector('#pet-wish-input')?.focus(); return; }
      stopVoice(); error = ''; confirm = order()[index]; refreshPanel();
      dialog.querySelector('.pet-confirm')?.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    }
    else if (d.pet === 'cancel') { confirm = ''; refreshPanel(); }
    else if (busy) return;
    else if (d.pet === 'choose') choose();
    else if (d.pet === 'claim') claim();
    else if (d.pet === 'hatch') arrive();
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
  // Before the pick, a sideways swipe on the scene changes screens; a short tap still pokes the pet.
  dialog.addEventListener('pointerdown', event => { swipe = event.target.closest('.pet-stage') ? {x: event.clientX, y: event.clientY} : null; });
  dialog.addEventListener('pointerup', event => {
    const s = swipe; swipe = null;
    if (!s || ceremony || mode() !== 'browse') return;
    const dx = event.clientX - s.x, dy = event.clientY - s.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) { swallowClickUntil = Date.now() + 350; go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    stopVoice(); clickToken++; eggToken++; confirm = ''; error = '';
    clearTimeout(bubbleTimer); clearInterval(nudgeTimer);
    releaseAnimations(dialog); blobs.clear();
  });

  function openAt() {
    const mine = myPet();
    if (mine) index = order().indexOf(mine);
    render();
  }
  button.addEventListener('click', async () => {
    onOpen?.();
    if (!spectate) localStorage.setItem('pet-seen-' + V, '1');
    error = ''; confirm = '';
    const before = JSON.stringify(data);
    openAt();
    dialog.showModal(); dot(); maybeReveal(); watch();
    clearInterval(nudgeTimer); nudgeTimer = setInterval(nudge, NUDGE_MS);
    try {
      await load();
      if (!data && !spectate) { dialog.close(); return; }
    } catch { error = FAILED; refreshPanel(); return; }
    if (ceremony || busy || !dialog.open) return;
    if (JSON.stringify(data) !== before) openAt();
    maybeReveal();
  });
  Promise.all([loadText(), load()]).then(() => {
    button.hidden = !data && !spectate; if (data) dot();
    if (spectate) { openAt(); dialog.showModal(); }
  }).catch(() => {
    if (!spectate) return;
    loadText().then(() => { gone = 'failed'; render(); dialog.showModal(); }).catch(() => {});
  });
  return {reload: () => load().catch(() => {}), close: () => dialog.close()};
}
