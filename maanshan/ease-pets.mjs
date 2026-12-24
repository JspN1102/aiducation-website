// A read-only exhibition. The small atlas holds trimmed final poses (5 × 3,
// in this order). The school asset name "baby0" is the *hatched* still.
// Positions are percentages of the 3:2 painting, shared with pet-garden.mjs.
// Credits are curated wish attributions. Descriptions refer to the artwork,
// not to verbatim submissions. No account or adoption requests in this view.
const works = [
  ['dragon', '會飛的小龍', '四年級梁同學、五年級黃同學',
    '兩位同學都想遇見一條龍。畫裏的小龍長着紫色鬃毛，腳踏一朵白雲，在山峰之間飛行。',
    [22.63, 22.19, 46.47, 68.2], '20261124', 3048],
  ['monkey', '長尾猴', '五年級黃同學',
    '黃同學特別想要一條很長的尾巴。小猴站在江邊，尾巴高高捲起，像一個大問號。',
    [25, 22.4, 50, 74], '20261224', 4100, 79.5],
  ['springflower', '小春花', '四年級賴同學',
    '花心變成一張笑臉，兩片綠葉成了小手。這朵小春花從石橋旁的春色裏走了出來。',
    [26, 22.2, 48, 71], '20261224', 4100, 82.4],
  ['duck', '小黃鴨', '六年級黃同學',
    '桃花剛開，小黃鴨已經走到水邊。圓圓的肚子配上一雙橘色腳蹼，正好呼應詩裏最先知道水暖的鴨子。',
    [30.42, 29.49, 23, 54.5], '20261129', 4104],
  ['siming', '大司命', '六年級黃同學',
    '傳說中掌管壽命的大司命披上黑袍，手捧竹簡，乘着一朵墨色的雲，從天門探出頭來。',
    [26.07, 20.48, 35.73, 62.7], '20261213', 2194],
  ['caiman', '小鱷魚', '四年級徐同學',
    '靈感來自亞馬遜雨林裏的鱷魚。長吻、背甲和粗尾巴都保留下來，一雙大眼睛讓牠看起來格外親切。',
    [10.67, 37.5, 64.47, 54], '20261218', 4100],
  ['british', '灰色英短貓', '六年級香同學',
    '灰藍色的短毛、圓臉和一雙琥珀色眼睛，讓人一眼認出這隻英國短毛貓。牠趴在窗台上，守着詩人的書房。',
    [28.53, 28.2, 42.93, 54], '20261218', 4100],
  ['brownbear', '小棕熊', '四年級李同學',
    '小熊坐在斑駁的樹影裏，露出軟軟的肉掌。詩中震動山林的熊，到了畫裏卻是這副憨態。',
    [34.93, 27.4, 30.07, 54], '20261218', 4100],
  ['rainbow', '彩虹龍', '四年級刁同學',
    '瀑布上的彩虹落到小龍的翅膀上。從紅到藍，一層層彩羽隨着翅膀起伏，把天上的虹帶到眼前。',
    [16.71, 13.83, 37.87, 64], '20261213', 4098],
  ['fire', '火龍', '三年級鄭同學',
    '火紅的鱗片映着晚霞，尾尖燃着一簇小火苗。順着牠的尾巴看去，整片山谷都染上了暖色。',
    [40, 28.93, 32.67, 52], '20261213', 4098],
  ['whitedeer', '白鹿', '一年級鄭同學',
    '白鹿頸間的藍色飄帶像山裏的霧。四蹄輕輕一躍，牠就要帶着詩人越過青崖了。',
    [27.74, 22.52, 28.4, 61.5], '20261213', 4098],
  ['deer', '梅花鹿', '',
    '幽暗的樹林裏落下一束光，照亮小鹿身上的白斑。再仔細看看，牠的鹿角上還開着兩朵花。',
    [32.28, 31.60, 30.6, 48.7]],
  ['crane', '丹頂鶴', '',
    '一抹朱紅點在雪白的羽毛上，和岸邊的楓葉相映。丹頂鶴單腳站着，正準備向晴空展翅。',
    [36.46, 36, 35.53, 50.4]],
  ['peacock', '孔雀', '',
    '尾羽上的眼斑像一顆顆藍綠色的寶石。孔雀把尾屏展成一把扇，讓詩裏的「金翠」有了模樣。',
    [16.91, 32.95, 38.6, 54.3]],
  ['rabbit', '玉兔', '',
    '桂花樹下，玉兔捧着藥杵。額頭上一彎金色的小月牙，和遠處的一輪圓月遙遙相望。',
    [31.50, 40.33, 28.67, 52], '20261117', 3047]
].map(([id, title, credit, story, box, version = '20261117', duration = 3048, foot], index) => {
  const file = name => new URL('./media/pets/' + name + '.webp', import.meta.url).href;
  const art = state => file(`${id}-${state}-${id === 'peacock' ? '20261119' : version}`);
  return {id, title, credit, story, box, duration, foot, index,
    category: credit ? 'student' : 'original',
    background: file(`bg-${id}-${version}`), still: art('baby0'), idle: art('idle'), click: art('click')};
});

const categories = {all:'全部', student:'學生共創', original:'平台原創'};
const byCategory = key => works.filter(work => key === 'all' || work.category === key);
const symbols = {
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  prev: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  play: '<path d="M7 4.5 19 12 7 19.5Z" fill="currentColor"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14" stroke-width="3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  picture: '<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m3 17 5-4 4 3 5-6 5 6"/>',
  hand: '<path d="M8 13V5a1.6 1.6 0 0 1 3.2 0v6-2a1.6 1.6 0 0 1 3.2 0v2-1a1.6 1.6 0 0 1 3.2 0v2a1.6 1.6 0 0 1 3.2 0v3.2a6.7 6.7 0 0 1-6.7 6.7h-2.2a6 6 0 0 1-4.7-2.3l-4.4-5.7c-1.1-1.6.6-3.2 2.2-2.4l3 1.7ZM3 6H1m3-3L2.5 1.5M15 5h2m-3-2 1.5-1.5"/>'
};
const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${symbols[key]}</svg>`;
const pad = n => String(n).padStart(2, '0');

let sheet, words, current;
function loadGallery() {
  sheet ??= new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.href = new URL('./ease-pets.css?v=20261224c', import.meta.url).href;
    link.rel = 'stylesheet';
    link.onload = resolve;
    link.onerror = () => { link.remove(); sheet = null; reject(new Error('style')); };
    document.head.append(link);
  });
  words ??= fetch(new URL('./media/pets/text-20261224c.json', import.meta.url).href)
    .then(response => {
      if (!response.ok) throw new Error('text');
      return response.json();
    }).then(({pets}) => {
      if (!works.every(({id}) => pets[id]?.verse?.length === 2 && pets[id].source)) throw new Error('poems');
      return pets;
    }).catch(error => { words = null; throw error; });
  return Promise.all([sheet, words]);
}

function painting(work, preview = false) {
  const [left, top, width, height] = work.box;
  const lazy = preview ? ' loading="lazy"' : '';
  const shadow = work.foot ? `;background:radial-gradient(ellipse 25% 4.5% at 50% ${work.foot}%,rgba(91,54,26,.33),transparent)` : '';
  return `<img class="ep-paper" alt="" draggable="false" decoding="async"${lazy} src="${work.background}">
    <span class="ep-actor" style="left:${left}%;top:${top}%;width:${width}%;height:${height}%${shadow}">
      <img alt="" draggable="false" decoding="async"${lazy} src="${work.still}">
    </span>`;
}

// Only the selected scene plays an idle loop. A unique, short-lived URL starts
// each tap at frame zero, including WebPs encoded to play once. Cancel pending
// downloads and callbacks on navigation so a late image can't replace a pet.
function animateWork(dialog, work, paused) {
  const actor = dialog.querySelector('.ep-actor');
  const section = dialog.querySelector('.ep-detail');
  const pause = dialog.querySelector('.ep-pause');
  const caption = dialog.querySelector('.ep-touch span');
  const controller = new AbortController();
  const signal = controller.signal;
  let idle, animation, url, timer, running = false, revision = 0;
  caption.textContent = '點一點，看看動作';

  function restore() {
    revision++;
    clearTimeout(timer);
    animation?.remove();
    if (url) URL.revokeObjectURL(url);
    url = null;
    section.removeAttribute('data-ep-action');
    caption.textContent = '點一點，看看動作';
    running = false;
  }
  function setPaused(value) {
    paused = value;
    pause.innerHTML = icon(value ? 'play' : 'pause');
    pause.title = value ? '播放待機動畫' : '暫停動畫';
    pause.setAttribute('aria-label', pause.title);
    if (paused) {
      restore();
      idle?.remove();
      idle = null;
    } else if (!idle) {
      idle = new Image();
      idle.alt = '';
      idle.draggable = false;
      idle.className = 'ep-idle';
      const frame = idle;
      frame.onload = () => {
        if (frame === idle && !signal.aborted) actor.insertBefore(frame, actor.children[1] || null);
      };
      idle.src = work.idle;
    }
  }
  setPaused(paused);
  async function play() {
    if (running || signal.aborted) return;
    const token = ++revision;
    running = true;
    caption.textContent = '正在準備動畫…';
    try {
      const response = await fetch(work.click, {signal});
      if (!response.ok) throw new Error('media');
      const blob = await response.blob();
      if (signal.aborted || token !== revision) return;
      url = URL.createObjectURL(blob);
      animation = new Image();
      animation.alt = '';
      animation.draggable = false;
      animation.className = 'ep-click';
      animation.src = url;
      await animation.decode();
      if (signal.aborted || token !== revision) return;
      actor.append(animation);
      section.dataset.epAction = 'playing';
      caption.textContent = '再讀一讀這兩句詩';
      timer = setTimeout(restore, work.duration);
    } catch {
      if (signal.aborted || token !== revision) return;
      restore();
      caption.textContent = '動畫未能載入，按此重試';
    }
  }
  return {play, setPaused, stop() { controller.abort(); restore(); idle?.remove(); }};
}

export async function openEasePets(opener = document.activeElement) {
  if (current?.open) return;
  // Capture the visible portrait at click time, before any network wait.
  // The large banner has no rotating portrait and opens the first work.
  const portrait = [...(opener?.querySelectorAll('[data-pet-id]') || [])]
    .find(node => Number(getComputedStyle(node).opacity) >= .5)?.dataset.petId;
  const dialog = document.createElement('dialog');
  current = dialog;
  dialog.className = 'ease-pets';
  dialog.setAttribute('aria-label', '靈寵畫廊');
  dialog.innerHTML = '<div class="ep-loading" role="status">正在展開畫卷…</div>';
  document.body.append(dialog);
  let motion;
  dialog.addEventListener('close', () => {
    motion?.stop();
    dialog.remove();
    if (current === dialog) {
      current = null;
      if (opener?.isConnected) opener.focus({preventScroll:true});
    }
  }, {once:true});
  dialog.showModal();
  const $ = selector => dialog.querySelector(selector);
  let poems;
  try { [, poems] = await loadGallery(); }
  catch {
    if (!dialog.open) return;
    dialog.innerHTML = '<div class="ep-loading">畫廊暫時未能載入。<button type="button">關閉後再試</button></div>';
    $('button').onclick = () => dialog.close();
    return;
  }
  if (!dialog.open) return;

  let work = works.find(item => item.id === portrait) || works[0], list = works, grid = false, filter = 'all';
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = preference.matches;
  dialog.innerHTML = `
    <header class="ep-header">
      <h2><img class="ep-logo-seal" src="./ease-brand/aiducation.webp" width="42" height="38" alt="" aria-hidden="true">靈寵畫廊</h2>
      <div class="ep-filters" role="group" aria-label="作品分類">
        ${Object.entries(categories).map(([key,name]) => `<button type="button" data-filter="${key}">${name}<small>${byCategory(key).length}</small></button>`).join('')}
      </div>
      <button type="button" class="ep-switch"></button>
      <button type="button" class="ep-close" aria-label="關閉畫廊">${icon('close')}</button>
    </header>
    <div class="ep-gallery" hidden></div>
    <div class="ep-detail">
      <div class="ep-stage">
        <button type="button" class="ep-scene"></button>
        <span class="ep-page" aria-hidden="true"></span>
        <button type="button" class="ep-pause"></button>
        <button type="button" data-step="-1" aria-label="上一件作品">${icon('prev')}</button>
        <button type="button" data-step="1" aria-label="下一件作品">${icon('next')}</button>
      </div>
      <article class="ep-caption">
        <div class="ep-creditline"><span></span><strong></strong></div>
        <h3></h3>
        <p class="ep-story"></p>
        <blockquote><p></p><p></p><cite></cite></blockquote>
        <button type="button" class="ep-touch">${icon('hand')}<span aria-live="polite"></span></button>
      </article>
      <div class="ep-strip" role="group" aria-label="選擇靈寵"></div>
    </div>
    <span class="screen-reader ep-status" role="status" aria-atomic="true"></span>`;
  const detail = $('.ep-detail'), gallery = $('.ep-gallery'), strip = $('.ep-strip');
  const stage = $('.ep-scene'), viewButton = $('.ep-switch');
  function thumb(item) {
    return `<button type="button" data-ease-work="${item.id}" title="${item.title}" aria-label="${item.title}，${item.credit || '平台原創'}">
      <span style="background-position:${item.index % 5 * 25}% ${Math.floor(item.index / 5) * 50}%"></span>
    </button>`;
  }
  function card(item) {
    return `<button type="button" data-card="${item.id}">
      <span class="ep-picture">${painting(item, true)}</span>
      <strong>${item.title}</strong>
      <span>${item.credit || '平台原創'}</span>
    </button>`;
  }
  function showWork() {
    motion?.stop();
    const number = list.indexOf(work) + 1;
    const poem = poems[work.id];
    detail.style.setProperty('--ep-time', work.duration + 'ms');
    stage.innerHTML = painting(work);
    stage.setAttribute('aria-label', `與${work.title}互動`);
    $('.ep-page').textContent = pad(number) + ' / ' + pad(list.length);
    $('.ep-caption h3').textContent = work.title;
    $('.ep-creditline span').textContent = categories[work.category];
    $('.ep-creditline strong').textContent = work.credit || 'AIDUCATION';
    $('.ep-story').textContent = work.story;
    $('.ep-caption blockquote p:first-child').textContent = poem.verse[0];
    $('.ep-caption blockquote p:nth-child(2)').textContent = poem.verse[1];
    $('.ep-caption cite').textContent = poem.source;
    $('.ep-status').textContent = `第${number}件，${work.title}，${work.credit || '平台原創'}`;
    for (const item of strip.children) {
      const selected = item.dataset.easeWork === work.id;
      item.setAttribute('aria-pressed', String(selected));
      if (selected) {
        const offset = item.offsetLeft - (strip.clientWidth - item.offsetWidth) / 2;
        strip.scrollLeft = offset;
      }
    }
    motion = animateWork(dialog, work, paused);
  }
  function render() {
    for (const item of dialog.querySelectorAll('[data-filter]')) {
      item.setAttribute('aria-pressed', String(filter === item.dataset.filter));
    }
    viewButton.innerHTML = grid ? icon('picture') + '欣賞單幅' : icon('grid') + '作品一覽';
    detail.hidden = grid;
    gallery.hidden = !grid;
    if (grid) {
      motion?.stop();
      motion = null;
      stage.replaceChildren();
      gallery.innerHTML = list.map(card).join('');
      $('.ep-status').textContent = `${categories[filter]}，${list.length}件作品`;
    } else {
      gallery.replaceChildren();
      strip.innerHTML = list.map(thumb).join('');
      showWork();
    }
    dialog.scrollTop = 0;
  }
  function navigate(step) {
    work = list[(list.indexOf(work) + step + list.length) % list.length];
    showWork();
  }
  $('.ep-close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
      return;
    }
    const target = event.target.closest('button');
    if (!target) return;
    const {filter: choice, easeWork, card: pick, step} = target.dataset;
    if (choice) {
      filter = choice;
      list = byCategory(filter);
      if (!list.includes(work)) work = list[0];
      render();
    } else if (target === viewButton) {
      grid = !grid;
      render();
    } else if (pick || easeWork) {
      work = list.find(item => item.id === (pick || easeWork));
      if (grid) {
        grid = false;
        render();
        stage.focus({preventScroll:true});
      } else {
        showWork();
        dialog.scrollTop = 0;
      }
    } else if (step) navigate(Number(step));
    else if (target.matches('.ep-pause')) {
      paused = !paused;
      motion?.setPaused(paused);
    } else if (target.matches('.ep-touch,.ep-scene')) motion?.play();
  });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
    } else if (!grid && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      event.stopPropagation();
      navigate(event.key === 'ArrowLeft' ? -1 : 1);
      if (strip.contains(event.target)) strip.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    }
  });
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchend', event => {
    if (!start || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < Math.max(42, Math.abs(dy) * 1.6)) return;
    if (event.cancelable) event.preventDefault();
    navigate(dx > 0 ? 1 : -1);
  }, {passive:false});
  const onPreference = () => { paused = preference.matches; motion?.setPaused(paused); };
  preference.addEventListener('change', onPreference);
  dialog.addEventListener('close', () => preference.removeEventListener('change', onPreference), {once:true});
  render();
  $('.ep-close').focus({preventScroll:true});
}
