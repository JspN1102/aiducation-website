import {TERMS_VERSION, termsConfirmationMarkup, bindTermsConfirmation} from './platform-terms.mjs?v=20260930-school27';
import {mountShishiSprite} from './shishi-sprite.mjs?v=20261007-school46';
import {readOnlyJSON} from './read-only-json.mjs?v=20260922-school15';
import {easeLoginScene, mountRiver, openScroll} from './ease-login-scene.mjs?v=20261224ink1';
// The cookie is HttpOnly. Only the current user's display profile and CSRF
// token live in memory; passwords and bearer credentials are never persisted.
let current = {enabled: false, authenticated: false, user: null, csrfToken: ''};
let blocked = false;
let loginRequest;
const listeners = new Set();
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
// A device whose last visit ended at the login form opens straight on it after
// a refresh instead of the poem-loading placeholder (index.html reads the same
// key before the first paint). Only this flag is stored, never who signed in.
const LOGIN_HINT = 'maanshan:school-login';
function rememberLoginScreen(shown) {
  try { if (shown) localStorage.setItem(LOGIN_HINT, '1'); else localStorage.removeItem(LOGIN_HINT); } catch {}
}
function lastSeenLoginScreen() {
  try { return localStorage.getItem(LOGIN_HINT) === '1'; } catch { return false; }
}

export const schoolState = () => current;
export function schoolHeaders(headers = {}) {
  return {...headers, ...(current.enabled && current.csrfToken ? {'X-CSRF-Token':current.csrfToken} : {}),
    ...(current.enabled && current.user?.role === 'student' && /^[a-f0-9]{32}$/.test(current.learningEpoch || '') ? {'X-Learning-Epoch':current.learningEpoch} : {})};
}
export function onSchoolSessionInvalid(callback) { listeners.add(callback); return () => listeners.delete(callback); }
export function invalidateSchoolSession() {
  if (!current.enabled || blocked) return;
  blocked = true;
  current = {...current,authenticated:false,user:null,csrfToken:''};
  loginRequest?.abort();
  channel?.close();
  // A broken media disposer must not prevent other consumers being stopped,
  // or leave the previous pupil's private screen visible on a shared device.
  for (const callback of listeners) { try { callback()?.catch?.(() => {}); } catch {} }
  document.querySelectorAll('dialog[open]').forEach(dialog=>{ try { dialog.close(); } catch {} });
  document.querySelector('.site-header')?.setAttribute('hidden', '');
  document.querySelector('#app')?.replaceChildren();
  const panel = document.createElement('div');
  panel.className = 'school-session-expired';
  panel.setAttribute('role', 'alertdialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'school-session-expired-title');
  panel.setAttribute('aria-describedby', 'school-session-expired-message');
  panel.innerHTML = '<section><h2 id="school-session-expired-title">請重新登入</h2><p id="school-session-expired-message">帳戶已登出或在另一個分頁切換。重新登入後，就能繼續學習。</p><button class="button primary" type="button">重新登入</button></section>';
  document.body.append(panel);
  panel.querySelector('button').addEventListener('click', () => location.reload());
  panel.addEventListener('keydown', event => { if (event.key === 'Tab') { event.preventDefault(); panel.querySelector('button').focus(); } });
  panel.querySelector('button').focus();
}
export async function schoolFetch(url, options = {}) {
  if (blocked) throw Object.assign(new Error('請重新登入。'), {code:'AUTH_REQUIRED'});
  const response = await fetch(url, {...options, credentials:'same-origin', headers:schoolHeaders(options.headers)});
  if (current.enabled && [401, 403, 409].includes(response.status)) {
    const data = await response.clone().json().catch(() => null);
    if (response.status === 409 && data?.code === 'LEARNING_RESET') invalidateSchoolSession();
    if (response.status === 401 || ['ACTOR_CHANGED','CSRF_INVALID','CSRF_REJECTED','ACCOUNT_CHANGED','AUTH_REQUIRED','SESSION_EXPIRED','INVALID_CSRF'].includes(data?.code)) invalidateSchoolSession();
  }
  return response;
}
export async function logoutSchoolSession() {
  const response = await schoolFetch('/api/school-auth/', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'logout'}), signal:AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error('暫時未能登出，請再試一次。');
  broadcast('signed-out');
  rememberLoginScreen(true);
  location.replace(location.pathname);
}
let channel;
function broadcast(kind) { channel?.postMessage({kind}); }
function connectSessionChannel() {
  if (!globalThis.BroadcastChannel || channel) return;
  channel = new BroadcastChannel('maanshan-school-session');
  channel.addEventListener('message', () => invalidateSchoolSession());
}
let styleReady = Promise.resolve();
function ensureStyle() {
  if (document.querySelector('link[data-school-auth-style]')) return styleReady;
  const link = document.createElement('link');
  link.rel = 'stylesheet'; link.href = 'school-session.css?v=20261224intro1';
  link.dataset.schoolAuthStyle = 'true';
  // An unstyled login form must not flash; a stylesheet that never answers
  // still lets the form appear after a short wait.
  styleReady = new Promise(resolve => { link.onload = link.onerror = resolve; setTimeout(resolve, 2500); });
  document.head.append(link);
  return styleReady;
}
function validSignedIn(data) {
  return data?.enabled === true && data.authenticated === true &&
    typeof data.user?.id === 'string' && !!data.user.id && ['student','teacher'].includes(data.user.role) &&
    typeof data.csrfToken === 'string' && !!data.csrfToken &&
    (data.learningEpoch === undefined || /^[a-f0-9]{32}$/.test(data.learningEpoch) || data.user.role === 'teacher' && data.learningEpoch === 'initial');
}
async function readSession() {
  const {response, data} = await readOnlyJSON('/api/school-auth/', {credentials:'same-origin', cache:'no-store', timeout:15000, firstAttemptTimeout:5000});
  if (!response.ok) throw new Error('帳戶服務暫時未能連線。');
  if (typeof data.enabled !== 'boolean') throw new Error('帳戶服務回覆不完整。');
  // Every route on the EASE Fund deployment requires an authenticated account.
  if (!data.enabled) throw new Error('帳戶服務尚未就緒。');
  if (typeof data.authenticated !== 'boolean' || (data.authenticated && !validSignedIn(data))) throw new Error('帳戶服務回覆不完整。');
  return data.authenticated ? data : {enabled:data.enabled,authenticated:false,user:null,csrfToken:''};
}
function loginError(response, data) {
  if (response.status === 429) {
    const seconds = Math.min(900, Math.max(1, Number(response.headers.get('Retry-After')) || Number(data?.retryAfter) || 900));
    return `剛才嘗試次數較多，請約 ${Math.ceil(seconds / 60)} 分鐘後再登入。`;
  }
  if (data?.code === 'TERMS_REQUIRED') return '請先閱讀並同意使用協議及私隱說明。';
  if (data?.code === 'TERMS_VERSION_CHANGED') return '使用協議已更新，請重新整理頁面後閱讀並確認。';
  if (response.status >= 500) return '帳戶服務暫時未能連線，請稍後再試。';
  if (data?.code === 'ACCOUNT_CHANGED') return '帳戶已更新，請核對最新密碼後再試。';
  if (response.status === 403) return '請從展示平台重新登入。';
  if (response.status === 401) return '登入名稱或密碼不正確，請核對後再試。';
  return '帳戶服務回覆不完整，請稍後再試。';
}
// The original school-specific parent video is replaced by a guide to this
// demonstration. All three placements share the exact same partner marks.
function brandMarkup(section) {
  return document.querySelector('.ease-signature').querySelector(section).outerHTML;
}
const filmLabel = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 7.9v8.2l7-4.1z"/><circle cx="12" cy="12" r="10"/></svg>平台介紹`;
function openInfo(guide = false) {
  if (document.querySelector('.ease-info')) return;
  const dialog = document.createElement('dialog');
  dialog.className = guide ? 'ease-info ease-film' : 'ease-info';
  dialog.setAttribute('aria-labelledby', 'ease-info-title');
  dialog.innerHTML = `<div class="ease-panel-heading">
    <h2 id="ease-info-title">${guide ? '平台介紹' : 'AI 普通話學習平台'}</h2>
    <button type="button" aria-label="關閉" class="ease-info-close" autofocus>×</button>
  </div>${guide ? `<div class="ease-film-frame">
    <video controls playsinline aria-label="平台介紹，粵語旁白，繁體中文字幕" preload="metadata" poster="ease-guide/cover.webp" src="ease-guide/intro-v1.mp4"></video>
    <p class="ease-film-error" hidden role="status">影片未能載入。請<a href="ease-guide/intro-v1.mp4" target="_blank" rel="noopener">另開視窗播放</a>，或展開下方文字介紹。</p>
  </div>
  <nav class="ease-seek" aria-label="跳至指定章節"></nav>
  <details class="ease-transcript"><summary>文字介紹</summary><ol class="ease-steps">
    <li><strong>聽一聽，再開口</strong><p>按年級選詩，聽示範，再逐句朗讀。比對示範和自己的錄音，找出需要再練的聲母、韻母和聲調。</p></li>
    <li><strong>走進詩境</strong><p>看動畫、轉動擴增實境中的立體場景，試着用普通話描述眼前的景物。</p></li>
    <li><strong>邊玩邊練</strong><p>在《畫雞》裏升起太陽，敲門喚醒村民。轉到《贈劉景文》的季節盤，看看霜中的菊枝，找出初冬的橙和橘。再聽「菊殘」和「橙黃」，分辨平舌音和翹舌音。從看筆順、描紅，到聽音默寫，把聽到的音和字形連起來。</p></li>
    <li><strong>同詩人對話</strong><p>用普通話向虛擬詩人提問，聽完回應再追問。到靈寵畫廊欣賞同學的設計和配詩。</p></li>
    <li><strong>教師後台</strong><p>查看班級表現和音節練習建議，透過團隊研發的人工智能教研分析系統生成報告，並匯出學生明細。按時段、年級、班別或學生查看朗讀及聊天紀錄。</p></li>
    <li><strong>關顧學生</strong><p>後台設有 24 小時自動監測。老師可在「需要關注」查看轉告，及時關心學生。展示內容均為模擬紀錄。</p></li>
    <li><strong>未來功能</strong><p>計劃加入人工智能批改功課和與虛擬詩人視像通話。</p></li>
  </ol></details>` : `${brandMarkup('.ease-logo')}
    <button type="button" class="button primary ease-film-open" aria-haspopup="dialog">${filmLabel}</button>
    ${brandMarkup('.ease-support')}`}`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  dialog.querySelector('.ease-info-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.ease-film-open')?.addEventListener('click', () => {
    // Open during the original tap so iPad playback keeps its user gesture.
    dialog.close();
    dialog.remove();
    openInfo(true);
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.showModal();
  if (guide) {
    const player = dialog.querySelector('video');
    const nav = dialog.querySelector('.ease-seek');
    const chapters = [[0.0, "開場"], [11.292, "朗讀測評"], [23.625, "動畫與實境"], [38.333, "畫雞"], [47.458, "贈劉景文"], [56.75, "辨音與寫字"], [70.417, "詩人對話"], [78.167, "靈寵畫廊"], [89.833, "教師後台"], [110.458, "學生關顧"], [125.5, "匯出與教研"], [142.083, "未來功能"]];
    for (const [seconds, label] of chapters) {
      const cue = document.createElement('button');
      cue.type = 'button';
      cue.textContent = label;
      cue.addEventListener('click', () => {
        player.currentTime = seconds;
        player.play().catch(() => {});
      });
      nav.append(cue);
    }
    const markChapter = () => {
      let index = chapters.length - 1;
      while (index > 0 && chapters[index][0] > player.currentTime) index--;
      Array.from(nav.children).forEach((el, i) => {
        if (i === index) el.setAttribute('aria-current','true');
        else el.removeAttribute('aria-current');
      });
    };
    player.addEventListener('timeupdate', markChapter);
    markChapter();
    const onError = () => {
      dialog.querySelector('.ease-film-error').hidden = false;
      dialog.querySelector('details').open = true;
    };
    player.addEventListener('error', onError);
    dialog.addEventListener('close', () => {
      player.removeEventListener('error', onError);
      player.pause();
      player.removeAttribute('src');
      player.load();
    }, {once:true});
    player.play().catch(() => {});
  }
}
function loginScreen(host, initialError = '', {signal} = {}) {
  document.body.dataset.screen = 'school-login';
  rememberLoginScreen(true);
  document.querySelector('#profile-open')?.setAttribute('hidden', '');
  host.innerHTML = `<main class="school-login ease-login" id="main" aria-labelledby="school-login-title">
    <div class="ease-login-scene" aria-hidden="true">${easeLoginScene}</div>
    <header class="school-login-heading ease-landscape">
      <div class="ease-identity">
        ${brandMarkup('.ease-logo')}
        <div class="ease-inscription">
          <h1 id="school-login-title" aria-label="AI 普通話學習平台">
            <span aria-hidden="true">${['AI','普','通','話'].map((c,i)=>`<b style="--i:${i}">${c}</b>`).join('')}</span>
            <span aria-hidden="true">${[...'學習平台'].map((c,i)=>`<b style="--i:${i+3}">${c}</b>`).join('')}</span>
          </h1>
          <div class="ease-verse" aria-hidden="true"><span>以<span>AI</span>之筆　續千年詩心</span><i class="ease-seal">詩教</i></div>
        </div>
      </div>
      <button type="button" class="school-login-mascot" aria-label="點詩詩，看她翻書"><span class="school-login-sprite" aria-hidden="true"></span></button>
    </header>
    <section class="school-login-card ease-panel" aria-labelledby="ease-login-title">
      <div class="ease-panel-heading">
        <h2 id="ease-login-title">登入帳戶</h2>
        <button type="button" class="school-login-guide" aria-haspopup="dialog">${filmLabel}</button>
      </div>
      <form id="school-login-form" aria-busy="false">
        <label for="school-login-name">登入名稱<input id="school-login-name" name="login" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="64" enterkeyhint="next" required placeholder="輸入登入名稱"></label>
        <label for="school-login-password">登入密碼<span class="school-password"><input id="school-login-password" name="password" type="password" autocomplete="current-password" maxlength="128" enterkeyhint="go" required placeholder="輸入密碼" aria-describedby="school-login-error"><button type="button" aria-label="顯示密碼" aria-pressed="false" id="school-password-toggle">顯示</button></span></label>
        ${termsConfirmationMarkup()}
        <p id="school-login-error" role="alert">${escape(initialError)}</p>
        <button class="button primary school-login-submit" type="submit">登入，開始學習</button>
      </form>
      ${brandMarkup('.ease-support')}
    </section>
  </main>`;
  const form = host.querySelector('form'), status = host.querySelector('#school-login-error');
  bindTermsConfirmation(form);
  const mascot=host.querySelector('.school-login-mascot');
  const sprite=mountShishiSprite(mascot.querySelector('span'),{canPlay:()=>mascot.isConnected&&!form.querySelector('[type=submit]').disabled&&!form.contains(document.activeElement)});
  mascot.addEventListener('click',()=>void sprite.play('book'));
  host.querySelector('.school-login-guide').addEventListener('click', () => openInfo(true));
  form.addEventListener('focusin',()=>sprite.stop());
  let disposeRiver;
  try { disposeRiver = mountRiver(host.querySelector('.ease-login')); } catch {}
  function leaveLogin() { disposeRiver?.(); sprite.destroy(); stopListening(); }
  const stopListening=onSchoolSessionInvalid(leaveLogin);
  signal?.addEventListener('abort', leaveLogin, {once:true});
  let origin;
  form.querySelector('[type="submit"]').addEventListener('click', event => {
    origin = event.detail ? {x:event.clientX, y:event.clientY} : null;
  });
  host.querySelector('#school-password-toggle').addEventListener('click', event => {
    const show = form.elements.password.type === 'password';
    form.elements.password.type = show ? 'text' : 'password';
    event.currentTarget.textContent = show ? '隱藏' : '顯示';
    event.currentTarget.setAttribute('aria-pressed', String(show));
    event.currentTarget.setAttribute('aria-label', show ? '隱藏密碼' : '顯示密碼');
  });
  return new Promise(resolve => form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    if (button.disabled || blocked) return;
    if (!form.elements.termsAccepted.checked) { form.elements.termsAccepted.reportValidity(); return; }
    const username = form.elements.login.value.trim(), password = form.elements.password.value;
    let succeeded = false;
    const controller = new AbortController(); loginRequest = controller;
    const timeout = setTimeout(() => controller.abort(), 20000);
    const waiting = setTimeout(() => { status.dataset.kind = 'pending'; status.textContent = '正在核對帳戶，請稍候…'; }, 3000);
    form.setAttribute('aria-busy', 'true');
    form.elements.login.readOnly = form.elements.password.readOnly = true;
    form.querySelector('#school-password-toggle').disabled = true;
    form.elements.termsAccepted.disabled = true;
    form.elements.password.removeAttribute('aria-invalid');
    status.dataset.kind = 'error';
    button.disabled = true; button.textContent = '正在登入…'; status.textContent = '';
    broadcast('sign-in-attempt');
    try {
      const response = await fetch('/api/school-auth/', {method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'login', login:username, password, termsAccepted:true, termsVersion:TERMS_VERSION}), signal:controller.signal});
      const data = await response.json().catch(() => null);
      if (blocked || !form.isConnected) return;
      clearTimeout(waiting); status.dataset.kind = 'error';
      if (!response.ok || !validSignedIn(data)) {
        // Keep the retry value only in the visible form after a network
        // or service outage. Credentials are never written to browser storage.
        if (response.status < 500 && response.status !== 429) form.elements.password.value = '';
        status.textContent = loginError(response, data);
        if (response.status === 401 || data?.code === 'ACCOUNT_CHANGED') {
          form.elements.password.setAttribute('aria-invalid', 'true');
          form.elements.password.focus();
        }
        return;
      }
      form.elements.password.value = '';
      sprite.stop(); rememberLoginScreen(false);
      succeeded = true; status.textContent = ''; button.textContent = '登入成功，正在開啟…';
      broadcast('signed-in');
      // The transition is cosmetic. Session hand-off must work without Canvas or WAAPI.
      try { await openScroll(button, origin, onSchoolSessionInvalid); } catch {}
      leaveLogin();
      if (!blocked && form.isConnected) resolve(data);
    } catch {
      if (!blocked && form.isConnected) { status.dataset.kind = 'error'; status.textContent = '暫時未能連線，請檢查網絡後再試。'; }
    } finally {
      clearTimeout(timeout); clearTimeout(waiting);
      if (loginRequest === controller) loginRequest = undefined;
      if (!succeeded && !blocked && form.isConnected) {
        form.setAttribute('aria-busy', 'false');
        form.elements.login.readOnly = form.elements.password.readOnly = false;
        form.querySelector('#school-password-toggle').disabled = false;
        form.elements.termsAccepted.disabled = false;
        button.disabled = false; button.textContent = '登入，開始學習';
      }
    }
  }));
}
export async function initializeSchoolSession(host) {
  const styled = ensureStyle();
  document.querySelector('#profile-open')?.setAttribute('hidden', '');
  if (lastSeenLoginScreen()) return openOnLoginScreen(host, styled);
  delete document.documentElement.dataset.schoolBoot;
  let data;
  while (!data) {
    try { data = await readSession(); }
    catch {
      // A service failure never opens the school site as a demo. Retry just
      // the session check, retaining already-loaded code and media assets.
      document.body.dataset.screen = 'school-login';
      host.innerHTML = '<main class="school-login" id="main"><section class="school-login-card school-login-recovery"><h1>正在等候帳戶服務</h1><p role="status">暫時未能連線，學習資料會保留。</p><button class="button primary" type="button">再試一次</button></section></main>';
      const button = host.querySelector('button');
      await new Promise(resolve => button.addEventListener('click', resolve, {once:true}));
      button.disabled = true; button.textContent = '正在連線…';
      host.querySelector('[role="status"]').textContent = '正在重新連線，請稍候…';
    }
  }
  current = data;
  connectSessionChannel();
  if (!data.authenticated) {
    const signedIn = await loginScreen(host);
    // A later response must never resurrect an identity invalidated by another
    // tab. Its cookie could already belong to the next shared-device user.
    if (blocked) return new Promise(() => {});
    current = signedIn;
  } else rememberLoginScreen(false);
  return enterSchool();
}
// The login form shows at once while the account check runs. A session that
// is still signed in replaces the form unless the user is already signing in;
// a failed check leaves the form, whose own request reports the outage.
async function openOnLoginScreen(host, styled) {
  await styled;
  connectSessionChannel();
  const cancel = new AbortController();
  const login = loginScreen(host, '', {signal:cancel.signal}).then(data => ({data, typed:true}));
  delete document.documentElement.dataset.schoolBoot;
  const signingIn = () => host.querySelector('#school-login-form')?.getAttribute('aria-busy') === 'true';
  const checked = readSession().then(data => data.authenticated && !signingIn() ? {data, typed:false} : login, () => login);
  const {data, typed} = await Promise.race([login, checked]);
  if (blocked) return new Promise(() => {});
  if (!typed) {
    cancel.abort(); rememberLoginScreen(false);
    delete document.body.dataset.screen;
    host.innerHTML = '<main id="main" class="loading-page" aria-busy="true"><span class="spinner"></span><p>正在載入古詩</p></main>';
  }
  current = data;
  return enterSchool();
}
function enterSchool() {
  if (!['student','teacher'].includes(current.user?.role) || !current.csrfToken) throw new Error('Invalid school session');
  document.querySelector('.ease-signature').addEventListener('click', () => openInfo());
  document.querySelector('.site-header').removeAttribute('hidden');
  document.querySelector('#profile-open')?.removeAttribute('hidden');
  let checking = false;
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible' || blocked || checking) return;
    checking = true;
    try { const next = await readSession(); if (!blocked && (!next.authenticated || next.user?.id !== current.user?.id || next.csrfToken !== current.csrfToken)) invalidateSchoolSession(); }
    catch { /* Keep the current view during a transient network failure. */ }
    finally { checking = false; }
  });
  return current;
}
