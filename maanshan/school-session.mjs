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
  link.rel = 'stylesheet'; link.href = 'school-session.css?v=20261224ink1';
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
function brandMarkup(section = '') {
  const signature = document.querySelector('.ease-signature');
  return section ? signature.querySelector(section).outerHTML : signature.innerHTML;
}
function openInfo(guide = false) {
  if (document.querySelector('.ease-info')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'ease-info';
  dialog.setAttribute('aria-labelledby', 'ease-info-title');
  dialog.innerHTML = `<div class="ease-panel-heading">
    <h2 id="ease-info-title">${guide ? '使用指南' : 'AI 普通話學習平台'}</h2>
    <button type="button" aria-label="關閉" class="ease-info-close" autofocus>×</button>
  </div>${guide ? `<ol class="ease-steps">
    <li><strong>選一首古詩</strong><p>登入後，按年級挑選篇目，聽聽示範朗讀，跟着詩詩走進詩中的世界。</p></li>
    <li><strong>試讀一句</strong><p>開啟朗讀練習，允許使用麥克風。讀完一句，看看發音提示，再試一次。</p></li>
    <li><strong>看看同學的創意</strong><p>回到選篇頁，打開靈寵畫廊。輕點一隻靈寵，看看誰設計了牠，讀一讀牠的詩句。</p></li>
    <li><strong>走進教師後台</strong><p>透過模擬的班級資料，查看學習進度和朗讀表現。</p></li>
  </ol>` : brandMarkup()}`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), {once:true});
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.showModal();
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
        <button type="button" class="school-login-guide" aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20"/></svg>使用指南
        </button>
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
