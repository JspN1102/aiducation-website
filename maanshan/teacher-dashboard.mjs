import {TERMS_VERSION,termsConfirmationMarkup,bindTermsConfirmation} from './platform-terms.mjs?v=20260930-school27';
import {BETA_FEATURES,betaBody} from './beta-features.mjs?v=20261209-trial4';
// Pupils' names, AI summaries and replies can use characters the subset fonts
// lack; the on-demand extension loads the matching slice of the same design.
import('./font-extension.mjs?v=20261007-school46').then(module=>module.installFontExtension({families:{sans:'TeacherSans',serif:'TeacherSerif'}})).catch(()=>{});
const DEMO=location.pathname.endsWith('/teacher-demo.html');
// 試用帳號 (trial accounts) are pupils on the server; they open only this page's synthetic data.
const teacherUser=user=>user?.role==='teacher'||DEMO&&user?.trial===true;
const AUTH='/api/school-auth',ANALYTICS=DEMO?'/api/teacher-tools?tool=demo-data&kind=analytics':'/api/teacher-analytics';
const analyticsQuery=params=>ANALYTICS+(DEMO?'&':'?')+params;
const root=document.querySelector('#teacher-root'),dialog=document.querySelector('#student-dialog');
const state={auth:null,legacy:false,legacyCode:'',roster:null,rosterError:false,data:null,poems:[],view:'overview',search:'',page:0,generation:0,request:null,detailRequest:null,detailStudent:null,filters:{grade:'',poemId:'',cls:'',from:dayOffset(-29),to:dayOffset(0),attempt:'best',activity:''},scopeCache:new Map()};
Object.assign(state,{studentFilter:'all',constructFilter:'',detailTab:'learning',detailData:null,exportJob:null});
Object.assign(state,{assistantJob:null,assistantReport:null,documentJob:null,toolsPreparing:false,rosterGeneration:0});
const ASSISTANT='/api/teacher-tools?tool='+(DEMO?'demo-analysis':'analysis'),DOCUMENTS='/api/teacher-tools?tool='+(DEMO?'demo-export':'export');
const CONSTRUCTS={'reading.pronunciation':'朗讀發音','writing.dictation':'聽寫辨字','sound.recognition':'字音辨認'};
const pendingRequests=new Set();let sessionEpoch=0,sessionCheck=null;
const requiresSchoolAuth=location.hostname==='mandarin.aiducation.asia'||/^\/school(?:\/|$)/.test(location.pathname);
const legacyHost=!requiresSchoolAuth&&(['aiducation.asia','www.aiducation.asia'].includes(location.hostname)||/^aiducation-website(?:-[a-z0-9-]+)?\.vercel\.app$/.test(location.hostname));
const sessionChannel=globalThis.BroadcastChannel?new BroadcastChannel('maanshan-school-session'):null;
function broadcastSession(kind){sessionChannel?.postMessage({kind});}
const ICONS={camera:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>',phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',chevron:'<path d="m9 6 6 6-6 6"/>',overview:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',students:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',quality:'<path d="M6 3h12v18H6zM9 7h6M9 11h6m-6 4h3"/>',refresh:'<path d="M20 7a8 8 0 1 0 0 10M20 3v5h-5"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',empty:'<path d="M4 6h16v14H4zM8 3v6m8-6v6M8 13h8m-8 3h4"/>'};
function icon(name){return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]||ICONS.empty}</svg>`;}
function esc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function number(value){return typeof value==='number'&&Number.isFinite(value)?value:null;}
function score(value){const n=number(value);return n!==null&&n>=0&&n<=100?n:null;}
function shown(value,digits=0){return number(value)===null?'—':value.toLocaleString('zh-HK',{maximumFractionDigits:digits});}
function characterScore(value){return value<80&&Math.round(value*10)/10>=80?shown(Math.min(7999,Math.floor(value*100+1e-9))/100,2):shown(value,1);}
// Score colours: 80–100 green, 60–79 yellow, below 60 red, decided from the number
// exactly as the teacher sees it (79.96 shown as "80" is green). No score = neutral.
const BAND_LEGEND=[['high','綠 80–100 分'],['mid','黃 60–79 分'],['low','紅 低於 60 分'],['none','未測']];
function scoreBand(display){const text=String(display??'').trim(),n=Number(text.replace(/,/g,''));return text&&Number.isFinite(n)?n>=80?'high':n>=60?'mid':'low':'none';}
// Each clause of a chart note wraps as a unit, so a narrow column never strands one character.
function noteParts(...parts){return parts.filter(Boolean).map(part=>`<span class="note-part">${part}</span>`).join('\u00a0· ');}
function bandLegend(bands=null){return `<p class="band-legend"><span class="sr-only">分數顏色：</span>${BAND_LEGEND.filter(([band])=>!bands||bands.includes(band)).map(([band,label])=>`<span class="band-chip band-${band}">${label}</span>`).join('')}</p>`;}
function scoreMarkup(value){const n=score(value);if(n===null)return '<span class="score band-pill band-none missing">未測</span>';const text=shown(n,1);return `<span class="score band-pill band-${scoreBand(text)}">${text}</span>`;}
function mean(values){const valid=values.filter(v=>number(v)!==null);return valid.length?valid.reduce((a,b)=>a+b,0)/valid.length:null;}
function dayOffset(offset){const date=new Date();date.setUTCDate(date.getUTCDate()+offset);return date.toISOString().slice(0,10);}
// 「全部」 starts at the whole-cohort reset (初始化, 2026-10-03); the server allows at most 400 days.
const DATE_PRESETS=[[0,'今日'],[-6,'近 7 天'],[-29,'近 30 天'],['all','全部']],ALL_FROM='2026-10-03';
function presetFrom(offset){if(offset!=='all')return dayOffset(Number(offset));const floor=dayOffset(-399);return ALL_FROM>floor?ALL_FROM:floor;}
function timestamp(value,short=false){if(!value||!Number.isFinite(new Date(value).getTime()))return '尚未同步';return new Intl.DateTimeFormat('zh-HK',{timeZone:'Asia/Hong_Kong',month:'2-digit',day:'2-digit',...(short?{}:{hour:'2-digit',minute:'2-digit'}),hour12:false}).format(new Date(value));}
function empty(title,note=''){return `<div class="empty"><span class="empty-icon">${icon('empty')}</span><strong>${esc(title)}</strong>${esc(note)}</div>`;}
function toast(message){const el=document.querySelector('#teacher-notice');el.textContent=message;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>{el.hidden=true;},4500);}
function selectionQuery(extra={}){const q=new URLSearchParams();for(const [key,value]of Object.entries({...state.filters,...extra}))if(value!==''&&value!==null&&value!==undefined)q.set(key,String(value));return q;}
async function requestJSON(url,{signal,headers={},timeoutMs=25000,...options}={}){
 const controller=new AbortController(),epoch=sessionEpoch,abort=()=>controller.abort();pendingRequests.add(controller);signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();const timeout=setTimeout(abort,timeoutMs);
 try{const response=await fetch(url,{...options,credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json',...headers},signal:controller.signal});
  let data=null;try{data=await response.json();}catch{}
  if(epoch!==sessionEpoch||controller.signal.aborted)throw new DOMException('Session request cancelled','AbortError');
  if(!response.ok){const error=new Error(data?.error||'讀取未完成');error.status=response.status;error.code=data?.code;error.retryAfterSeconds=data?.retryAfterSeconds;throw error;}
  if(!data||typeof data!=='object')throw new Error('回應格式不完整');return data;
 }finally{pendingRequests.delete(controller);clearTimeout(timeout);signal?.removeEventListener('abort',abort);}
}
function clearPrivate(){state.scopeCache.clear();resetPetWishes();usageLog.data=null;usageLog.student=null;readingLog.generation++;readingLog.data=readingLog.chat=null;readingLog.student=null;resetChatConcerns();clearTeacherTools();state.exportJob?.controller.abort();state.exportJob=null;state.detailData=null;state.studentsOpen=false;state.studentFilter='all';state.constructFilter='';sessionEpoch++;for(const controller of pendingRequests)controller.abort();pendingRequests.clear();sessionCheck=null;state.request?.abort();state.detailRequest?.abort();state.generation++;state.data=null;state.roster=null;state.rosterError=false;state.auth=null;state.legacyCode='';state.search='';state.page=0;state.detailStudent=null;if(dialog.open)dialog.close();document.querySelector('#student-dialog-content').replaceChildren();const identity=document.querySelector('#teacher-identity');identity.textContent='';identity.hidden=true;document.querySelector('#teacher-logout').hidden=true;document.querySelector('#teacher-change-password')?.remove();resetMonitor();document.querySelector('#teacher-site-monitor')?.remove();}
function lockSession(){clearPrivate();state.legacy=false;renderLogin('帳戶已登出或在另一個分頁切換，請重新登入。');}
function validateAuth(auth){if(typeof auth.enabled!=='boolean'||requiresSchoolAuth&&!auth.enabled||auth.authenticated&&(!auth.user?.id||!['student','teacher'].includes(auth.user.role)||typeof auth.csrfToken!=='string'||!auth.csrfToken))throw new Error('帳戶服務回覆不完整');return auth;}
async function checkSession(){
 if(state.legacy||!state.auth||sessionCheck)return sessionCheck;
 const epoch=sessionEpoch,previous=state.auth;
 sessionCheck=(async()=>{try{const next=validateAuth(await requestJSON(AUTH));if(epoch!==sessionEpoch)return;if(!next.enabled||!next.authenticated||next.user?.id!==previous.user.id||next.user?.role!==previous.user.role||next.csrfToken!==previous.csrfToken)lockSession();}catch{if(epoch===sessionEpoch)lockSession();}finally{if(epoch===sessionEpoch)sessionCheck=null;}})();
 return sessionCheck;
}
sessionChannel?.addEventListener('message',event=>{if(!state.legacy&&['signed-in','signed-out','session-changing','password-changed'].includes(event.data?.kind))lockSession();});
function updateIdentity(){if(DEMO&&state.auth?.user?.trial===true)document.querySelector('.header-actions a[href="./teacher.html"]')?.remove();const el=document.querySelector('#teacher-identity');el.textContent=state.legacy?'舊版班級紀錄':state.auth?.user?.displayName||'教師';el.hidden=false;document.querySelector('#teacher-logout').hidden=false;if(!state.legacy&&state.auth?.user?.role==='teacher'&&!document.querySelector('#teacher-change-password')){const button=document.createElement('button');button.id='teacher-change-password';button.type='button';button.className='button quiet';button.textContent='修改密碼';button.addEventListener('click',showPasswordChange);el.after(button);}if(siteAdmin()&&!document.querySelector('#teacher-site-monitor')){const button=document.createElement('button');button.id='teacher-site-monitor';button.type='button';button.className='button quiet';button.textContent='網站後台';button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>{if(monitorOpen())closeMonitor();else openMonitor();});el.after(button);}}
function renderLogin(message='',success=false){
 root.innerHTML=`<main id="teacher-main" class="login-layout"><section class="login-card" aria-labelledby="login-title"><h1 id="login-title">教師登入</h1><form id="teacher-login-form" class="login-form">${state.legacy?'':`<label class="field" for="teacher-login">登入名稱<input id="teacher-login" name="login" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="128" required></label>`}<label class="field" for="teacher-password">${state.legacy?'教師存取碼':'登入密碼'}<input id="teacher-password" name="password" type="password" autocomplete="${state.legacy?'off':'current-password'}" maxlength="512" required></label>${termsConfirmationMarkup('teacher-terms')}<p id="login-error" class="form-error" role="alert" ${message?'':'hidden'}>${esc(message)}</p><button class="button primary" type="submit">登入</button></form></section></main>`;
 bindTermsConfirmation(document.querySelector('#teacher-login-form'));
 if(success)document.querySelector('#login-error').classList.add('success');
}
async function boot(){
 clearPrivate();state.legacy=false;const epoch=sessionEpoch;
 try{const auth=validateAuth(await requestJSON(AUTH));if(epoch!==sessionEpoch)return;state.legacy=auth.enabled===false;
  if(state.legacy){renderLogin();return;}
  if(!auth.authenticated){renderLogin();return;}
  state.auth=auth;if(!teacherUser(auth.user)){renderStudentAccount();return;}
  await enterDashboard();
 }catch(error){if(epoch!==sessionEpoch)return;if(error.status===404&&legacyHost){state.legacy=true;renderLogin();}else renderBootError();}
}
function renderBootError(){root.innerHTML=`<main id="teacher-main" class="initial-state"><h1>暫時未能連接教師後台</h1><p>請重新載入。學習資料不會因這次連線中斷而被清除。</p><button class="button primary" data-action="boot">重新連接</button></main>`;}
function renderStudentAccount(){if(!DEMO&&state.auth?.user?.trial===true){location.replace('./teacher-demo.html');return;}updateIdentity();root.innerHTML=`<main id="teacher-main" class="initial-state"><h1>這是學生帳戶</h1><p>教師後台需要學校教師帳戶。</p><button class="button primary" data-action="logout">登出並更換帳戶</button><a href="./">返回學生平台</a></main>`;}
async function login(form){
 if(!form.reportValidity())return;
 const button=form.querySelector('button'),password=form.elements.password.value,loginName=form.elements.login?.value.trim(),termsAccepted=form.elements.termsAccepted.checked;button.disabled=true;const errorEl=document.querySelector('#login-error');errorEl.hidden=true;
 clearPrivate();const epoch=sessionEpoch;
 try{
  if(state.legacy){state.legacyCode=password;state.filters.grade='1';state.filters.cls='A';await enterDashboard();return;}
  broadcastSession('session-changing');
  const auth=validateAuth(await requestJSON(AUTH,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'login',login:loginName,password,termsAccepted,termsVersion:TERMS_VERSION})}));
  if(epoch!==sessionEpoch)return;state.auth=auth;if(!auth.authenticated)throw new Error('未能確認登入');broadcastSession('signed-in');if(!teacherUser(auth.user)){renderStudentAccount();return;}await enterDashboard();
 }catch(error){if(epoch!==sessionEpoch)return;clearPrivate();renderLogin(['TERMS_REQUIRED','TERMS_VERSION_CHANGED'].includes(error.code)?'請閱讀並同意最新的平台服務協議，再登入。':error.status===401?'登入名稱或密碼不正確，請再試一次。':error.status===429?'登入嘗試較多，請稍候再試。':'暫時未能登入，請稍後再試。');}
 finally{form.elements.password.value='';button.disabled=false;}
}
async function logout(){
 const csrf=state.auth?.csrfToken,isLegacy=state.legacy,epoch=sessionEpoch;
 if(isLegacy){clearPrivate();renderLogin();return;}
 try{await requestJSON(AUTH,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf||''},body:JSON.stringify({action:'logout'})});if(epoch!==sessionEpoch)return;broadcastSession('signed-out');clearPrivate();renderLogin();}
 catch(error){if(epoch!==sessionEpoch)return;if(error.status===401){broadcastSession('signed-out');clearPrivate();renderLogin();}else toast('登出尚未完成，請檢查連線後再試。');}
}
async function enterDashboard(){
 updateIdentity();renderShell();if(location.hash===MONITOR_HASH)openMonitor();
 if(state.legacy){try{state.poems=(await requestJSON('./poems.json')).poems||[];}catch{state.poems=[];}renderFilters();await loadData();return;}
 const generation=++state.rosterGeneration,epoch=sessionEpoch;
 const current=()=>generation===state.rosterGeneration&&epoch===sessionEpoch;
 try{const [roster,catalog]=await Promise.all([requestJSON(DEMO?'/api/teacher-tools?tool=demo-data&kind=roster':AUTH+'?action=roster'),state.poems.length?Promise.resolve(null):Promise.all([requestJSON('./poems.json'),requestJSON('./poems-preview.json?v=20261013-school60').catch(()=>({poems:[]})),round3Allowed()?requestJSON('./poems-round3.json?v=20261111-r3i').catch(()=>({poems:[]})):{poems:[]}]).then(([first,second,third])=>({poems:[...rows(first.poems),...rows(second.poems),...rows(third.poems).filter(poem=>round3Ids().includes(poem.id))]})).catch(()=>null)]);if(!current())return;if(!Array.isArray(roster.students))throw new Error('名冊回覆不完整');state.roster=roster.students;state.rosterError=false;if(Array.isArray(catalog?.poems))state.poems=catalog.poems;}
 catch(error){if(!current())return;if(error.status===401||error.status===403){clearPrivate();renderLogin('登入已失效，請重新登入。');return;}state.rosterError=true;state.roster=null;}
 if(!current())return;renderFilters();await loadData();
}
// 新功能預告: teachers (and 試用帳號 on the demo page) see what is coming; nothing runs yet.
function betaStrip(){
 if(state.legacy||!teacherUser(state.auth?.user))return '';
 const card=(kind,glyph)=>`<button type="button" class="beta-card" data-beta="${kind}"><span class="beta-icon">${icon(glyph)}</span><span class="beta-text"><strong>${BETA_FEATURES[kind].title}</strong><span>${BETA_FEATURES[kind].short}</span></span><span class="beta-more">了解功能${icon('chevron')}</span></button>`;
 return `<section class="beta-strip" aria-labelledby="beta-title"><div class="beta-head"><h2 id="beta-title">新功能預告</h2><span class="beta-chip">內測中</span><p>以下功能正在學校內部測試，正式開放後會在這裏通知。</p></div><div class="beta-cards">${card('dictation','camera')}${card('poetCall','phone')}</div></section>`;
}
function openBeta(kind){
 if(!BETA_FEATURES[kind])return;
 document.querySelector('#student-dialog-content').innerHTML=`<header class="dialog-header beta-dialog-header"><div><p class="eyebrow">新功能預告</p><h2 id="student-dialog-title">${BETA_FEATURES[kind].title}<span class="beta-chip">內測中</span></h2></div><button type="button" class="button icon-only" data-action="close-dialog" aria-label="關閉功能說明">×</button></header><div class="dialog-body beta-body">${betaBody(kind,{audience:'teacher'})}<div class="form-actions"><button type="button" class="button primary" data-action="close-dialog">知道了</button></div></div>`;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function renderShell(){
 root.innerHTML=`<main class="teacher-main workspace" id="teacher-main">${betaStrip()}<section class="cohort-panel" aria-labelledby="view-title"><div class="teacher-controls"><div id="filter-holder"></div></div><div class="cohort-content"><div class="scope-line"><h1 id="view-title">${esc(scopeLabel())}</h1><div class="scope-actions"><span id="sync-state" class="sync-state" role="status"></span><button type="button" class="button quiet" data-action="refresh" aria-label="更新學生資料">${icon('refresh')}更新</button></div></div><div id="dashboard-content"></div></div></section><div id="teacher-tools" class="downloads-panel"></div>${readingLogAllowed()?readingLogShell():''}</main>`;renderFilters();renderTeacherTools();if(readingLogAllowed())showReadingLog();
}
function renderFilters(){
 const f=state.filters,classes=[...new Set((state.roster||[]).filter(s=>!f.grade||String(s.grade)===f.grade).map(s=>String(s.cls||'')))].filter(Boolean).sort();
 const poems=state.poems.filter(poem=>String(poem.grade)===f.grade);
 if(state.legacy&&!classes.length)classes.push('A','B','C','D','E','F');
 const holder=document.querySelector('#filter-holder');if(!holder)return;
 const focused=holder.contains(document.activeElement)?document.activeElement:null;
 holder.innerHTML=`<form class="filters" id="teacher-filters"><label class="field" for="filter-grade">年級<select id="filter-grade" name="grade"><option value="">選擇年級</option>${[1,2,3,4,5,6].map(g=>`<option value="${g}" ${f.grade===String(g)?'selected':''}>${g} 年級</option>`).join('')}</select></label><label class="field" for="filter-poem">古詩<select id="filter-poem" name="poemId" ${!f.grade||!poems.length?'disabled':''}><option value="">${f.grade?'選擇古詩':'先選年級'}</option>${poems.map(p=>`<option value="${p.id}" ${f.poemId===String(p.id)?'selected':''}>${esc(p.title)}</option>`).join('')}</select></label><label class="field" for="filter-class">班級<select id="filter-class" name="cls" ${scopeReady()?'':'disabled'}><option value="">${scopeReady()?'全部班級':'先選古詩'}</option>${classes.map(c=>`<option value="${esc(c)}" ${f.cls===c?'selected':''}>${esc(c)} 班</option>`).join('')}</select></label><div class="date-presets"><span class="field-label">日期</span><div role="group" aria-label="日期範圍">${DATE_PRESETS.map(([offset,label])=>`<button class="date-preset" type="button" data-date-offset="${offset}" aria-pressed="${f.from===presetFrom(offset)&&f.to===dayOffset(0)}" ${state.legacy?'disabled':''}>${label}</button>`).join('')}</div></div>${['from','to','attempt','activity'].map(key=>`<input type="hidden" name="${key}" value="${esc(f[key])}">`).join('')}</form>`;
 if(focused?.id)document.getElementById(focused.id)?.focus({preventScroll:true});
 else if(focused?.dataset.dateOffset!==undefined)holder.querySelector('[data-date-offset="'+focused.dataset.dateOffset+'"]')?.focus({preventScroll:true});
}
function draftFilters(){const form=document.querySelector('#teacher-filters'),next={...state.filters};if(form)for(const key of ['grade','poemId','cls','from','to','attempt','activity'])if(form.elements[key]&&!form.elements[key].disabled)next[key]=form.elements[key].value;return next;}
function markFilterDraft(){const draft=draftFilters();if(filterKey(draft)!==filterKey(state.filters))void applyFilters(draft);}
async function applyFilters(next){if(!state.legacy&&!rangeValid(next)){const detail=document.querySelector('.filter-details');if(detail)detail.open=true;toast('請選擇有效日期（開始日期要早於或等於結束日期）。');return false;}if(filterKey(next)!==filterKey(state.filters))clearTeacherTools();state.filters=next;state.search='';state.studentFilter='all';state.constructFilter='';state.studentsOpen=false;renderFilters();renderTeacherTools();await loadData();return !!state.data;}
function selectedPoem(filters=state.filters){return state.poems.find(poem=>String(poem.grade)===String(filters.grade)&&String(poem.id)===String(filters.poemId));}
function scopeReady(filters=state.filters){return !!selectedPoem(filters);}
function scopeLabel(){const poem=selectedPoem();return state.filters.grade?`${state.filters.grade} 年級${poem?' · '+poem.title:''}${state.filters.cls?' · '+state.filters.cls+' 班':''}`:'選擇年級與古詩';}
function rangeValid(f=state.filters){const a=new Date(f.from+'T00:00:00Z'),b=new Date(f.to+'T00:00:00Z');return /^\d{4}-\d{2}-\d{2}$/.test(f.from)&&/^\d{4}-\d{2}-\d{2}$/.test(f.to)&&Number.isFinite(a.getTime())&&Number.isFinite(b.getTime())&&a.toISOString().slice(0,10)===f.from&&b.toISOString().slice(0,10)===f.to&&b>=a&&(b-a)/86400000<400;}
async function loadData({force=false}={}){
 const generation=++state.generation;state.detailRequest?.abort();state.detailStudent=null;state.detailData=null;if(dialog.open)dialog.close();state.request?.abort();const controller=new AbortController();state.request=controller;state.data=null;state.page=0;
 const host=document.querySelector('#dashboard-content');if(!host)return;document.querySelector('#view-title').textContent=scopeLabel();document.querySelector('#sync-state').textContent='';
 renderTeacherTools();
 if(!scopeReady()){host.innerHTML=empty(state.filters.grade?'請選擇一首古詩':'請先選擇年級');state.request=null;renderTeacherTools();return;}
 if(!state.legacy&&!rangeValid()){host.innerHTML='<p class="status-strip error" role="alert">請選擇有效日期（開始日期要早於或等於結束日期）。</p>';return;}
 host.innerHTML='<div class="data-loading" role="status"><span class="loader" aria-hidden="true"></span><p>正在整理學習紀錄</p></div>';
 try{
  const key=filterKey(state.filters),cached=state.scopeCache.get(key);
  if(!force&&cached&&cached.expires>Date.now()){state.data=cached.data;renderDashboard();return;}
  const data=state.legacy?await loadLegacy(controller.signal):await requestJSON(analyticsQuery(selectionQuery()),{signal:controller.signal});
  if(generation!==state.generation)return;if(!Array.isArray(data.students)||!state.legacy&&(String(data.filters?.grade)!==state.filters.grade||String(data.filters?.poemId)!==state.filters.poemId))throw new Error('學生紀錄格式不完整');state.data=data;state.scopeCache.set(key,{data,expires:Date.now()+30000});if(state.scopeCache.size>8)state.scopeCache.delete(state.scopeCache.keys().next().value);if(state.studentFilter==='unstarted'&&!absenceReliable())state.studentFilter='all';renderDashboard();
 }catch(error){if(generation!==state.generation)return;
  // A server that predates the highest-score filter answers 400 INVALID_ATTEMPT_FILTER; fall back to the latest attempt instead of showing an error.
  if(!state.legacy&&error.status===400&&error.message==='INVALID_ATTEMPT_FILTER'&&state.filters.attempt==='best'){state.filters={...state.filters,attempt:'latest'};state.request=null;renderFilters();return loadData({force});}
  if(error.status===401||error.status===403){clearPrivate();renderLogin(state.legacy?'存取碼不正確或已更新，請重新輸入。':'登入已失效，請重新登入。');return;}host.innerHTML=`<div class="status-strip error" role="alert">${error.code==='NARROW_DATE_OR_CLASS_FILTER'?'紀錄較多，請縮短日期範圍，或選擇一個年級、班別。':error.code==='ANALYTICS_PENDING_SYNC'?'學習紀錄正在準備首次同步，請稍後更新。':error.code==='RESEARCH_DISABLED'?'學習紀錄尚未啟用，請聯絡平台管理員。':error.name==='AbortError'?'讀取時間較長，請稍後重試。':'暫時未能取得紀錄，請重新載入。'}</div><button class="button" data-action="refresh">重新載入</button>`;document.querySelector('#sync-state').textContent='本次更新未完成';}
 finally{if(generation===state.generation){state.request=null;renderTeacherTools();}}
}
function selectedSummary(row){return row?.[state.filters.attempt]||row||{};}
function filteredRoster(){return (state.roster||[]).filter(s=>(!state.filters.grade||String(s.grade)===state.filters.grade)&&(!state.filters.cls||s.cls===state.filters.cls));}
function joinedStudents(){
 const analytics=state.data?.students||[],map=new Map(analytics.map(s=>[s.researchId,s]));
 const list=state.legacy?analytics.map(s=>({...s,person:{displayName:s.legacyName,grade:s.grade,cls:s.cls,classNo:null}})):filteredRoster().map(person=>({...map.get(person.researchId),researchId:person.researchId,grade:person.grade,cls:person.cls,person}));
 const known=new Set(list.map(s=>s.researchId));for(const row of analytics)if(!known.has(row.researchId))list.push({...row,person:{displayName:'未連結姓名',grade:row.grade,cls:row.cls,classNo:null}});
 return list.sort((a,b)=>(a.grade||0)-(b.grade||0)||String(a.cls).localeCompare(String(b.cls))||(Number(a.person.classNo)||999)-(Number(b.person.classNo)||999)||String(a.researchId).localeCompare(String(b.researchId)));
}
function isActive(row){return number(row.nEvents)!==null&&row.nEvents>0;}
function readingMetric(summary){return state.legacy?summary?.serverVerified||{}:summary?.byConstruct?.['reading.pronunciation']?.serverVerified||{};}
function readingScore(row){return score(readingMetric(selectedSummary(row)).meanScore);}
function recordsReady(){return state.data&&state.data.sync?.status!=='unavailable';}
function absenceReliable(){return !state.legacy&&!state.rosterError&&Array.isArray(state.roster)&&recordsReady()&&['direct','current','fresh','ready','ok','synced','live','published'].includes(state.data.sync?.status);}
function supportSignals(row){
 const selected=selectedSummary(row);if(state.legacy){const value=readingScore(row);return value!==null&&value<60?[{key:'reading.pronunciation',label:'朗讀發音',source:'舊版摘要',score:value}]:[];}
 return Object.entries(CONSTRUCTS).flatMap(([key,label])=>['serverVerified','clientReported'].flatMap(source=>{const metric=selected.byConstruct?.[key]?.[source],value=score(metric?.meanScore);return metric?.measuredN>0&&value!==null&&value<60?[{key,label,source:source==='serverVerified'?'伺服器評測':'學生端回報',score:value}]:[];}));
}
function studentMatches(row,filter=state.studentFilter,construct=state.constructFilter){if(construct&&!supportSignals(row).some(signal=>signal.key===construct))return false;return filter==='active'?isActive(row):filter==='unstarted'?absenceReliable()&&!!row.person.id&&!isActive(row):filter==='support'?supportSignals(row).length>0:filter==='completed'?row.completedN>0:filter==='unmeasured'?recordsReady()&&isActive(row)&&readingScore(row)===null:true;}
function selectedStudents(){const term=state.search.trim().toLowerCase();return joinedStudents().filter(row=>studentMatches(row)&&(!term||[row.person.displayName,row.researchId,row.person.classNo,row.grade+row.cls,row.person.login].some(value=>String(value??'').toLowerCase().includes(term))));}

function renderDashboard(){
 if(!state.data)return;
 document.querySelector('#view-title').textContent=scopeLabel();
 document.querySelector('#sync-state').textContent='更新 '+timestamp(state.data.generatedAt);
 const sync=state.data.sync||{};let note='';
 if(state.rosterError)note='<p class="status-strip warning">名冊暫未載入。<button class="button small" data-action="retry-roster">重試</button></p>';
 if(sync.status==='unavailable')note+='<p class="status-strip warning">學習紀錄正在同步，請稍後更新。</p>';
 else if(['attention','catching_up'].includes(sync.status))note+='<p class="status-strip warning">部分紀錄仍在同步，目前顯示已取得的資料。</p>';
 document.querySelector('#dashboard-content').innerHTML=note+overview();renderTeacherTools();
}
function overview(){
 const students=joinedStudents(),active=students.filter(isActive),ready=recordsReady();
 const total=state.roster&&!state.rosterError?filteredRoster().length:null,reading=score(readingMetric(state.data.summary).meanScore);
 const cards=`<article class="kpi"><p class="kpi-label">參與學生</p><p class="kpi-value">${ready?active.length:'—'}<small>${total===null?'人':' / '+total+' 人'}</small></p></article><article class="kpi"><p class="kpi-label">朗讀平均</p><p class="kpi-value${reading===null?' missing':''}">${reading===null?'未測':`<span class="kpi-score band-${scoreBand(shown(reading,1))}">${shown(reading,1)}</span>`}<small>${reading===null?'':'分'}</small></p></article>`;
 // Counted with the same displayed-value bands as the student table colours.
 const bands=students.map(row=>{const value=readingScore(row);return value===null?'none':scoreBand(shown(value,1));}),groups=[['80–100 分','high'],['60–79 分','mid'],['低於 60 分','low'],['未測','none']].map(([label,band])=>[label,bands.filter(value=>value===band).length,band]);
 const max=Math.max(1,...groups.map(([,count])=>count));
 const chart=`<section class="class-chart performance-panel" aria-labelledby="reading-chart-title"><h2 id="reading-chart-title">朗讀分布</h2><div class="score-distribution">${groups.map(([label,count,tone])=>`<div class="distribution-row"><span class="band-chip band-${tone}">${label}</span><div class="distribution-track"><span class="distribution-fill band-${tone}" style="width:${ready?count/max*100:0}%"></span></div><strong>${ready?count:'—'}<small>人</small></strong></div>`).join('')}</div><p class="chart-note">${noteParts(state.filters.attempt==='best'?'每位學生每句取最高分的一次朗讀':'','未測不計入平均分')}</p></section>`;
 return `<div class="overview-summary"><div class="kpi-grid">${cards}</div>${chart}</div>${classWordAnalysis()}${studentList()}`;
}

function wordIssues(data){
 const analysis=data?.readingCharacterAnalysis;if(analysis?.source!=='server_verified'||!Array.isArray(analysis.poems))return [];
 return analysis.poems.flatMap(poem=>(poem.lines||[]).flatMap(line=>(line.words||[]).filter(word=>Number.isInteger(word.count)&&word.count>0&&score(word.meanScore)!==null&&word.meanScore<80).map(word=>({...word,poemId:poem.poemId,itemId:`p${poem.poemId}.l${line.lineIndex}`})))).sort((a,b)=>a.meanScore-b.meanScore||a.poemId-b.poemId||a.itemId.localeCompare(b.itemId)||a.index-b.index);
}
function wordContext(word){
 const poem=state.poems.find(p=>Number(p.id)===Number(word.poemId)),match=/^p(\d+)\.l(\d+)$/.exec(String(word.itemId)),lineIndex=match&&Number(match[1])===Number(word.poemId)?Number(match[2]):null,line=lineIndex===null?null:poem?.lines?.[lineIndex]?.text;
 const title=poem?.title||'古詩',position=lineIndex===null?'':'第 '+(lineIndex+1)+' 句';
 const chars=line?[...line]:[],han=chars.filter(char=>/\p{Script=Han}/u.test(char));const aligned=han[word.index]===word.char;let index=-1;
 return{label:title+(position?' · '+position:''),text:aligned?chars.map(char=>{if(/\p{Script=Han}/u.test(char))index++;return index===word.index&&/\p{Script=Han}/u.test(char)?`<mark>${esc(char)}</mark>`:esc(char);}).join(''):'',position};
}
function classWordAnalysis(){
 const analysis=state.data?.readingCharacterAnalysis;
 const catalog=state.poems.filter(poem=>String(poem.grade)===state.filters.grade&&String(poem.id)===state.filters.poemId);
 const trusted=analysis?.source==='server_verified'&&Array.isArray(analysis.poems);
 const content=catalog.map(poem=>{
  const measured=trusted?analysis.poems.find(item=>Number(item.poemId)===poem.id&&Number(item.grade)===poem.grade):null;
  const lines=poem.lines.map((line,lineIndex)=>{
   const source=measured?.lines?.find(item=>item.lineIndex===lineIndex),words=source?.text===line.text&&Array.isArray(source.words)?source.words:[];let index=-1;
   const phrases=[];let phrase=[],phraseLength=0;
   for(const char of [...(line.text+(line.punctuation||''))]){
    if(!/\p{Script=Han}/u.test(char)){phrase.push(`<span class="character-punctuation" aria-hidden="true">${esc(char)}</span>`);phrases.push({html:phrase.join(''),length:phraseLength});phrase=[];phraseLength=0;continue;}
    index++;const word=words.find(item=>item.index===index&&item.char===char),value=Number.isInteger(word?.count)&&word.count>0?score(word.meanScore):null;
    const display=value===null?'未測':characterScore(value),tone=value===null?'unmeasured band-none':'band-'+scoreBand(display),pinyin=line.pinyin?.[index]||'',label=`${char}，${pinyin}，${value===null?'未測':display+' 分，'+word.count+' 位學生'}，第 ${lineIndex+1} 句第 ${index+1} 字`;
    phraseLength++;phrase.push(`<span class="character-card ${tone}" data-char-index="${index}" data-score="${value===null?'':value}" title="${esc(label)}" aria-label="${esc(label)}"><strong class="character-glyph">${esc(char)}</strong><span class="character-score${display.length>4?' precise':''}">${display}</span><span class="character-pinyin">${esc(pinyin)}</span></span>`);
   }
   if(phrase.length)phrases.push({html:phrase.join(''),length:phraseLength});
   const pieces=phrases.map(part=>`<span class="character-phrase" style="--phrase-chars:${part.length}">${part.html}</span>`).join('');
   return `<div class="character-line" data-line-index="${lineIndex}" aria-label="${esc(line.text+(line.punctuation||''))}">${pieces}</div>`;
  }).join('');
  const heading=`<span>${esc(poem.title)}</span><small>${poem.grade} 年級</small>`;
  return state.filters.grade?`<article class="poem-character-sheet" data-poem-id="${poem.id}"><h3 class="poem-character-title">${heading}</h3><div class="character-lines">${lines}</div></article>`:`<details class="poem-character-sheet" data-poem-id="${poem.id}"><summary class="poem-character-title">${heading}<span class="details-chevron" aria-hidden="true">⌄</span></summary><div class="character-lines">${lines}</div></details>`;
 }).join('');
 return `<section class="class-character-analysis" aria-labelledby="class-words-title"><div class="character-section-heading"><h2 id="class-words-title">逐字分析</h2>${bandLegend()}</div>${content||empty('古詩內容暫未載入')}<p class="chart-note">${noteParts('每字平均分','每位學生每句取'+(({first:'首次',latest:'最近',best:'最高分的'})[state.filters.attempt]||'最近')+'一次朗讀','未測不計分')}</p></section>`;
}
function studentWordBody(data,expanded=false){
 const words=wordIssues(data),visible=expanded?words:words.slice(0,6);
 if(!words.length)return empty(data?.readingCharacterAnalysis?.source==='server_verified'&&data.readingCharacterAnalysis.poems?.some(poem=>poem.lines.some(line=>line.words.some(word=>word.count>0)))?(({first:'首次',latest:'最近',best:'最高分一次'})[state.filters.attempt]||'最近')+'的字音評測沒有低於 80 分的字':'尚未有逐字朗讀紀錄');
 return `<div class="student-word-grid">${visible.map(word=>{const context=wordContext(word),display=characterScore(word.meanScore);return `<article class="student-word-card band-${scoreBand(display)}"><div class="student-word-top"><strong class="word-glyph">${esc(word.char)}</strong><span class="word-score band-pill" title="字音平均分">${display}<small>分</small></span></div><p class="word-context-label">${esc(context.label)}</p>${context.text?`<p class="word-original-line">${context.text}</p>`:''}</article>`;}).join('')}</div><p class="chart-note">${({first:'首次',latest:'最近',best:'最高分一次的'})[state.filters.attempt]||'最近'}字音平均分 · 只列低於 80 分的字</p>${words.length>visible.length?'<button type="button" class="button" data-action="more-student-words">查看其餘字音</button>':''}`;
}
function studentPracticeBody(data){
 const summary=data?.practiceSummary;
 if(!summary||!Array.isArray(summary.items))return '<section class="student-practice"><h3>練一練</h3><p class="helper">尚未有練習紀錄</p></section>';
 const types={sound:'聽音辨字',dictation:'聽寫',microgame:'詩裏玩一玩',match:'練習',sequence:'練習','scene-builder':'練習'};
 const status={correct:'答對',incorrect:'再試一次',completed:'已完成',incomplete:'未完成',skipped:'已跳過',unmeasured:'未評分',unanswered:'尚未作答'};
 const perItem=summary.scope==='per-item',items=summary.items.slice(0,perItem?256:10),positions=new Set(items.map(item=>item.position));
 if(!perItem&&Number.isInteger(summary.total)&&summary.total>0&&summary.total<=10)for(let position=1;position<=summary.total;position++)if(!positions.has(position))items.push({position,type:null,status:'unanswered'});
 items.sort((a,b)=>(a.position??99)-(b.position??99));
 const hasGuided=items.some(item=>item.flow==='trace-dictation-v1');
 return `<section class="student-practice"><div class="student-practice-heading"><h3>練一練</h3><span>${esc(summary.title)}</span></div><p class="student-practice-progress">已完成 <strong>${shown(summary.completedN)}${!perItem&&summary.total?' / '+summary.total:''}</strong> 題<span>答對 <strong>${shown(summary.correctN)}</strong> 題</span></p><ol class="student-practice-list">${items.map((item,index)=>`<li><span class="practice-position">${perItem?index+1:item.position||index+1}</span><span>${esc(item.flow==='trace-dictation-v1'?'描紅與聽寫':types[item.type]||'待作答')}</span><strong class="practice-result ${item.status==='correct'||item.status==='completed'?'clear':item.status==='incorrect'?'needs-practice':''}">${esc(item.flow==='trace-dictation-v1'?(item.status==='completed'?'完成':'未完成'):status[item.status]||'未評分')}</strong></li>`).join('')}</ol><p class="chart-note">${perItem?'各題最近成績':'最近一輪'} · ${hasGuided?'描紅與聽寫、小遊戲只記完成情況':'小遊戲完成不計答對題數'}</p></section>`;
}
// The dialog lists only characters below 80, so its legend names just the yellow and red bands.
function studentLearningBody(data,expanded=false){return `<section class="student-pronunciation"><div class="student-pronunciation-heading"><h3>字音</h3>${wordIssues(data).length?bandLegend(['mid','low']):''}</div>${studentWordBody(data,expanded)}</section>${studentPracticeBody(data)}`;}
function studentWordDialog(student,body){
 return `<header class="dialog-header"><div><h2 id="student-dialog-title">${esc(student.person.displayName)}</h2><p class="helper">${esc(student.grade+student.cls)} 班</p></div><button type="button" class="button icon-only" data-action="close-dialog" aria-label="關閉學生紀錄">×</button></header><div class="dialog-body student-words-body">${body}</div>`;
}
async function openStudentWords(researchId){
 const student=joinedStudents().find(row=>row.researchId===researchId);if(!student)return;
 state.detailRequest?.abort();const controller=new AbortController(),scope=filterKey(state.filters);state.detailRequest=controller;state.detailStudent=student;state.detailData=null;
 const content=document.querySelector('#student-dialog-content');content.innerHTML=studentWordDialog(student,'<div class="empty" role="status"><span class="loader" aria-hidden="true"></span><p>正在讀取字音紀錄</p></div>');if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
 const current=()=>!controller.signal.aborted&&state.detailStudent===student&&filterKey(state.filters)===scope&&dialog.open;
 const prepared=state.data?.studentDetails?.[researchId];
 if(prepared||absenceReliable()&&!isActive(student)){state.detailData=prepared||{};content.innerHTML=studentWordDialog(student,studentLearningBody(state.detailData));return;}
 if(state.legacy){content.innerHTML=studentWordDialog(student,empty('尚未有逐字朗讀紀錄'));return;}
 try{
  const data=await requestJSON(analyticsQuery(selectionQuery({student:researchId,grade:student.grade,cls:student.cls})),{signal:controller.signal});if(!current())return;
  if(data.filters?.student!==researchId||String(data.filters?.grade)!==String(student.grade)||String(data.filters?.poemId)!==state.filters.poemId||data.filters?.cls!==student.cls||!Array.isArray(data.students)||data.students.some(row=>row.researchId!==researchId))throw new Error('Student scope mismatch');
  state.detailData=data;content.innerHTML=studentWordDialog(student,studentLearningBody(data));
 }catch(error){if(!current())return;if(error.status===401||error.status===403){clearPrivate();renderLogin('登入已失效，請重新登入。');return;}content.innerHTML=studentWordDialog(student,empty('暫時未能讀取字音紀錄')+'<button type="button" class="button" data-action="retry-student-words">再試一次</button>');}
}

function studentList(){
 const filtered=selectedStudents(),size=8,pages=Math.max(1,Math.ceil(filtered.length/size));state.page=Math.min(state.page,pages-1);const page=filtered.slice(state.page*size,(state.page+1)*size);
 const count=(row,key)=>isActive(row)?number(row[key]):absenceReliable()?0:null;
 const rows=page.map(row=>{return `<tr><td><button type="button" class="student-name student-word-link" data-student-words="${esc(row.researchId)}" aria-label="查看${esc(row.person.displayName)}的學習紀錄">${esc(row.person.displayName)}</button><p class="student-meta">${esc(row.grade+row.cls)}${row.person.classNo?' · '+esc(row.person.classNo)+' 號':''}</p></td><td class="reading-cell">${scoreMarkup(readingScore(row))}</td><td class="attempt-cell">${shown(count(row,'nExerciseItems'))}</td><td class="attempt-cell">${shown(count(row,'nReadingLines'))}</td></tr>`;}).join('');
 return `<details class="student-overview" id="student-list" ${state.studentsOpen?'open':''}><summary><span>學生概況 <small>${joinedStudents().length} 人</small></span><span class="details-chevron" aria-hidden="true">⌄</span></summary><div class="student-overview-content"><div class="list-toolbar"><label class="search-field"><span class="sr-only">搜尋學生</span><input type="search" id="student-search" value="${esc(state.search)}" placeholder="搜尋學生" autocomplete="off"></label>${bandLegend()}<span class="list-result">${filtered.length} 人</span></div>${rows?`<div class="table-area"><table class="student-table"><thead><tr><th scope="col">學生</th><th scope="col">朗讀</th><th scope="col" class="attempt-cell" title="練一練、詩裏玩一玩、默寫答了幾題（每輪每題算一次，跳過的不計）">做習題</th><th scope="col" class="attempt-cell" title="朗讀時送去評分的句數（每句錄音算一次）">朗讀句子</th></tr></thead><tbody>${rows}</tbody></table></div>${pages>1?`<div class="pagination"><button class="button small" data-page="${state.page-1}" ${state.page===0?'disabled':''}>上一頁</button><span>${state.page+1} / ${pages}</span><button class="button small" data-page="${state.page+1}" ${state.page+1>=pages?'disabled':''}>下一頁</button></div>`:''}`:empty('暫時沒有符合的學生')}</div></details>`;
}
function updateStudentList(){const previous=document.querySelector('#student-list');if(previous){state.studentsOpen=previous.open;previous.outerHTML=studentList();}}


function showPasswordChange(){
 state.detailRequest?.abort();state.detailStudent=null;
 document.querySelector('#student-dialog-content').innerHTML=`<header class="dialog-header"><div><p class="eyebrow">教師帳戶</p><h2 id="student-dialog-title">修改密碼</h2></div><button class="button icon-only" data-action="close-dialog" aria-label="關閉修改密碼">×</button></header><div class="dialog-body"><p class="helper">修改成功後，所有已登入裝置都需要重新登入。</p><form id="teacher-password-form" class="password-form"><label class="field">目前密碼<input name="currentPassword" type="password" autocomplete="current-password" maxlength="128" required></label><label class="field">新密碼<input name="newPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" required></label><label class="field">再輸入新密碼<input name="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" required></label><p class="helper">最少 8 個字元，請使用與其他網站不同的密碼。</p><p class="form-error" id="password-change-error" role="alert" hidden></p><div class="form-actions"><button type="button" class="button" data-action="close-dialog">取消</button><button type="submit" class="button primary">儲存新密碼</button></div></form></div>`;
 if(!dialog.open)dialog.showModal();
}
async function changePassword(form){
 const epoch=sessionEpoch,errorEl=form.querySelector('#password-change-error'),button=form.querySelector('[type=submit]'),currentPassword=form.elements.currentPassword.value,newPassword=form.elements.newPassword.value;errorEl.hidden=true;
 if(newPassword!==form.elements.confirmPassword.value){errorEl.textContent='兩次輸入的新密碼不相同。';errorEl.hidden=false;return;}
 if(newPassword.length<8||new TextEncoder().encode(newPassword).length>128){errorEl.textContent='新密碼最少 8 個字元；中文密碼請勿超過 42 個字。';errorEl.hidden=false;return;}
 button.disabled=true;button.textContent='正在儲存…';
 try{const result=await requestJSON(AUTH,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':state.auth?.csrfToken||''},body:JSON.stringify({action:'change_password',currentPassword,newPassword})});if(epoch!==sessionEpoch)return;if(!result.passwordChanged)throw new Error('密碼修改未獲確認');broadcastSession('password-changed');clearPrivate();renderLogin('密碼已修改，請使用新密碼重新登入。',true);toast('密碼已修改。');}
 catch(error){if(epoch!==sessionEpoch)return;if(error.status===401&&error.code!=='INVALID_CREDENTIALS'||error.status===403){clearPrivate();renderLogin('登入已失效，請重新登入。');return;}if(!form.isConnected)return;errorEl.textContent=['INVALID_CREDENTIALS','CURRENT_PASSWORD_INVALID'].includes(error.code)?'目前密碼不正確。':error.status===429?'修改次數較多，請 15 分鐘後再試。':error.status===409?'帳戶資料已變更，請重新登入後再試。':error.status===400?'新密碼不符合要求，請檢查長度。':'修改尚未確認，請檢查連線後重新登入。';errorEl.hidden=false;}
 finally{form.reset();button.disabled=false;button.textContent='儲存新密碼';}
}

function filterKey(filters){return JSON.stringify(Object.fromEntries(['grade','poemId','cls','from','to','attempt','activity'].map(key=>[key,String(filters?.[key]??(key==='attempt'?'best':''))])));}
function filterDescription(filters){return `${filters.grade} 年級 · ${selectedPoem(filters)?.title||'古詩'}${filters.cls?' · '+filters.cls+' 班':''} · ${filters.from} 至 ${filters.to}`;}
function toolPayloadFilters(filters){return Object.fromEntries(Object.entries(filters).filter(([,value])=>value!==''&&value!==null&&value!==undefined));}
function clearTeacherTools(){state.assistantJob?.controller.abort();state.documentJob?.controller.abort();state.assistantJob=null;state.assistantReport=null;state.documentJob=null;state.toolsPreparing=false;}
function clearArchivedReport(){state.assistantReport=null;if(state.assistantJob){state.assistantJob.reportId=null;state.assistantJob.resume=false;}}
function toolsScopeChanged(){clearTeacherTools();renderTeacherTools();}
function validReportForScope(){const report=state.assistantReport;return !!report&&filterKey(report.filters)===filterKey(state.filters)&&filterKey(draftFilters())===filterKey(state.filters);}
function renderTeacherTools(){
 const host=document.querySelector('#teacher-tools');if(!host)return;if(state.legacy||!teacherUser(state.auth?.user)){host.replaceChildren();return;}
 if(!scopeReady()){host.replaceChildren();return;}
 const draft=draftFilters(),busy=!state.data||!!state.request||state.toolsPreparing||state.assistantJob?.status==='running'||state.documentJob?.status==='running';
 host.innerHTML=`<section class="teacher-tools-bar" aria-label="下載檔案"><div class="teacher-tools-actions"><button class="button" data-teacher-tool="xlsx" ${busy?'disabled':''}>${icon('download')}下載學生數據表格</button><button class="button primary" data-teacher-tool="docx" ${busy?'disabled':''}>${icon('download')}${state.assistantJob?.status==='running'?'正在撰寫…':'AI生成教研報告'}</button></div><p class="tools-hint">表格查看學生紀錄；教研報告由 AIDUCATION公司自研發AI Agent 撰寫學習分析與教學建議，完成後自動下載。</p></section><div id="document-tool-status"></div><div id="teacher-analysis"></div>`;
 renderDocumentStatus();renderAssistant();
}
function renderDocumentStatus(){
 const host=document.querySelector('#document-tool-status'),job=state.documentJob;if(!host)return;if(!job){host.replaceChildren();return;}
 const running=job.status==='running';host.innerHTML=`<div class="tool-status ${job.status}" role="status"><div><strong>${running?'正在準備 '+job.label:job.status==='complete'?job.label+' 已下載':job.status==='cancelled'?'已取消下載':job.label+' 暫未完成'}</strong><p>${esc(job.scope)}</p>${job.message?`<p>${esc(job.message)}</p>`:''}</div>${running?'<button class="button small" data-teacher-tool="cancel-document">取消</button>':job.status==='error'?`<button class="button small" data-teacher-tool="${job.action}">再試一次</button>`:''}</div>`;
}
function renderAssistant(){
 const host=document.querySelector('#teacher-analysis');if(!host)return;const job=state.assistantJob;
 if(job?.status==='running'){host.innerHTML=`<section class="analysis-loading" role="status"><span class="loader" aria-hidden="true"></span><div><h2>正在撰寫 Word 報告</h2><p>${esc(job.scope)}</p><p>${job.polling?'報告仍在處理，完成後會自動下載。':'正在整理學習紀錄與教學建議，請稍候。'}</p></div><button class="button" data-teacher-tool="cancel-analysis">停止等候</button></section>`;return;}
 if(job&&['error','empty','cancelled','waiting'].includes(job.status)){host.innerHTML=`<section class="analysis-message" role="status"><h2>${job.status==='empty'?'這個範圍還沒有可分析的學習紀錄':job.status==='cancelled'?'已停止等候':job.status==='waiting'?'報告仍在背景整理':'Word 報告暫未完成'}</h2><p>${esc(job.message)}</p><p class="helper">${esc(job.scope)}</p><button class="button primary" data-teacher-tool="docx">${job.status==='empty'?'重新檢查資料':resumableReportId(job,filterKey(state.filters))?'取回報告':'再試一次'}</button></section>`;return;}
 host.replaceChildren();
}
function toolErrorMessage(error,kind='analysis'){
 if(error.code==='REPORT_STILL_PROCESSING')return '報告仍在背景整理，稍後再次按下按鈕即可取回。';
 if(error.code==='REPORT_ARCHIVED')return '學習資料已初始化，請重新分析。';
 const messages={AI_REPORT_QUALITY:'報告內容仍需修訂，尚未產生下載檔案。請稍後再試。',ANALYSIS_RETRY_REQUIRED:'上一個分析請求未完成，請按再試一次繼續處理。',NO_LEARNING_DATA:'可以調整班級或日期，或等學生完成練習並同步後再分析。',AI_RATE_LIMITED:'剛才的分析請求較多，請稍候再試。',AI_TIMEOUT:'分析需要較長時間，請再試一次；已完成的結果會直接取回。',AI_NOT_CONFIGURED:'教學分析服務尚未設定，請聯絡平台管理員。',REPORT_STORAGE_UNAVAILABLE:'報告儲存暫時未能連線，請稍後重試。',AI_INVALID_RESPONSE:'分析回覆未通過檢查，請重新分析。',AI_UNAVAILABLE:'分析服務暫時未能連線，請稍後再試。',REPORT_NOT_FOUND:'這份報告未能取回，請按再試一次重新產生。',REPORT_SNAPSHOT_INVALID:'這份報告資料未能核對，請按再試一次重新產生。',EXPORT_TOO_LARGE:'資料較多，請選一個班別或縮短日期範圍再匯出。',NARROW_DATE_OR_CLASS_FILTER:'資料較多，請選一個班別或縮短日期範圍。',EXPORT_TIMEOUT:'檔案準備需要較長時間，請縮短日期範圍或稍後重試。',INVALID_FILTER:'請核對年級、班別與日期；每次最多 31 天。',ANALYTICS_PENDING_SYNC:'學習資料尚在準備首次同步，請稍後再試。',RESEARCH_DISABLED:'學習紀錄服務尚未啟用，請聯絡平台管理員。'};
 return messages[error.code]||(error.name==='AbortError'?'連線等候時間較長，請稍後再試。':kind==='analysis'?'暫時未能取得完整分析，請再試一次。':'檔案未完整取得，沒有下載部分檔案。請再試一次。');
}
async function prepareToolScope(){
 if(state.legacy||!teacherUser(state.auth?.user)||state.toolsPreparing)return null;const next=draftFilters();
 if(!scopeReady(next)){toast('請先選擇年級及古詩。');return null;}
 if(!rangeValid(next)){const details=document.querySelector('.filter-details');if(details)details.open=true;toast('請選擇有效日期（開始日期要早於或等於結束日期）。');return null;}
 const epoch=sessionEpoch,key=filterKey(next);state.toolsPreparing=true;
 try{if(key!==filterKey(state.filters)||!state.data){await applyFilters(next);}if(epoch!==sessionEpoch||key!==filterKey(state.filters)||key!==filterKey(draftFilters())||!state.data)return null;return {...state.filters};}
 finally{if(epoch===sessionEpoch){state.toolsPreparing=false;renderTeacherTools();}}
}
function sleepForAnalysis(milliseconds,signal){return new Promise((resolve,reject)=>{if(signal.aborted){reject(new DOMException('Cancelled','AbortError'));return;}const timer=setTimeout(done,milliseconds);function done(){signal.removeEventListener('abort',abort);resolve();}function abort(){clearTimeout(timer);signal.removeEventListener('abort',abort);reject(new DOMException('Cancelled','AbortError'));}signal.addEventListener('abort',abort,{once:true});});}
function cancelAnalysis(){const job=state.assistantJob;if(!job||job.status!=='running')return;job.controller.abort();job.status='cancelled';job.message='已停止這個畫面的等候。伺服器可能仍在完成分析，稍後再試會取回已保存的結果。';state.assistantReport=null;renderTeacherTools();}
function resumableReportId(job,key){return job?.filterKey===key&&['waiting','cancelled','error'].includes(job.status)&&job.resume!==false&&/^ta_[a-f0-9]{64}$/.test(job.reportId||'')?job.reportId:null;}
async function generateAnalysis(){
 if(state.assistantJob?.status==='running'||state.documentJob?.status==='running')return;const filters=await prepareToolScope();if(!filters)return;
 const epoch=sessionEpoch,key=filterKey(filters),resumeReportId=resumableReportId(state.assistantJob,key);
 const job={status:'running',controller:new AbortController(),scope:filterDescription(filters),filterKey:key,reportId:resumeReportId,polling:false,cached:false};state.assistantJob=job;state.assistantReport=null;state.documentJob=null;renderTeacherTools();
 const current=()=>epoch===sessionEpoch&&state.assistantJob===job&&job.status==='running'&&filterKey(state.filters)===key&&filterKey(draftFilters())===key&&!job.controller.signal.aborted;
 try{
  let payload=resumeReportId?await requestJSON(ASSISTANT+'&'+new URLSearchParams({reportId:resumeReportId}),{signal:job.controller.signal,timeoutMs:25000}):await requestJSON(ASSISTANT,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':state.auth.csrfToken},body:JSON.stringify({filters:toolPayloadFilters(filters)}),signal:job.controller.signal,timeoutMs:65000});
  const deadline=Date.now()+900000;let transientPollFailures=0;
  while(payload?.status==='generating'){
   if(!current())return;if(!/^ta_[a-f0-9]{64}$/.test(payload.reportId))throw new Error('Invalid report');job.reportId=payload.reportId;if(Date.now()>deadline)throw Object.assign(new Error('Analysis still processing'),{code:'REPORT_STILL_PROCESSING'});
   job.polling=true;renderAssistant();await sleepForAnalysis(Math.max(1000,Math.min(10000,(Number(payload.retryAfterSeconds)||3)*1000)),job.controller.signal);
   try{
    payload=payload.nextAction==='continue'?await requestJSON(ASSISTANT,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':state.auth.csrfToken},body:JSON.stringify({reportId:payload.reportId}),signal:job.controller.signal,timeoutMs:65000}):await requestJSON(ASSISTANT+'&'+new URLSearchParams({reportId:payload.reportId}),{headers:{'X-CSRF-Token':state.auth.csrfToken},signal:job.controller.signal,timeoutMs:25000});
    transientPollFailures=0;
   }catch(error){
    // A dropped polling connection does not cancel the persisted report job.
    const transient=error.name==='TypeError'||error.name==='AbortError'||[502,503,504].includes(error.status)&&!['AI_REPORT_QUALITY','AI_INVALID_RESPONSE','AI_MODEL_MISMATCH','AI_TIMEOUT','AI_UNAVAILABLE'].includes(error.code);
    if(!current()||!transient||++transientPollFailures>3)throw error;
   }
  }
  if(!current())return;const report=payload?.report;
  if(payload.ok!==true||!report||!/^ta_[a-f0-9]{64}$/.test(payload.reportId)||report.reportId!==payload.reportId||filterKey(report.filters)!==key||!report.analysis||typeof report.analysis.overview!=='string')throw new Error('Invalid report');
  state.assistantReport=report;job.status='complete';job.cached=payload.cached===true;renderTeacherTools();await exportDocument('docx');
 }catch(error){
  if(!current())return;if(error.status===401||error.status===403){lockSession();return;}
  // Keep an accepted job across network failures or cancellation, even if new
  // pupil records arrive. Only an explicit terminal result permits a new POST.
  job.resume=!['REPORT_ARCHIVED','REPORT_NOT_FOUND','ANALYSIS_RETRY_REQUIRED','AI_REPORT_QUALITY','AI_INVALID_RESPONSE','AI_MODEL_MISMATCH','AI_TIMEOUT','AI_UNAVAILABLE','AI_RATE_LIMITED','AI_NOT_CONFIGURED','INVALID_REPORT_ID'].includes(error.code);
  if(error.code==='REPORT_ARCHIVED')clearArchivedReport();
  job.status=error.code==='REPORT_STILL_PROCESSING'?'waiting':error.code==='NO_LEARNING_DATA'?'empty':'error';job.message=toolErrorMessage(error);renderTeacherTools();
 }
}
function cancelDocument(){const job=state.documentJob;if(!job||job.status!=='running')return;job.controller.abort();job.status='cancelled';job.message='沒有下載部分檔案，可以稍後再試。';renderTeacherTools();}
async function exportDocument(action){
 if(state.documentJob?.status==='running'||!['xlsx','docx'].includes(action))return;
 let filters;if(action==='xlsx'){filters=await prepareToolScope();if(!filters)return;}else{if(!validReportForScope())return;filters={...state.filters};}
 const reportId=state.assistantReport?.reportId,epoch=sessionEpoch,key=filterKey(filters),job={action,label:action==='xlsx'?'Excel':'Word 報告',scope:filterDescription(filters),status:'running',controller:new AbortController(),message:''};state.documentJob=job;renderTeacherTools();pendingRequests.add(job.controller);
 let timer;const current=()=>epoch===sessionEpoch&&state.documentJob===job&&job.status==='running'&&key===filterKey(state.filters)&&key===filterKey(draftFilters());
 try{
  // Large ranges are prepared in the background: 202 means "ask again", and
  // busy, gateway or network hiccups are retried quietly for up to six minutes.
  const deadline=Date.now()+360000,body=JSON.stringify(action==='xlsx'?{action,filters:toolPayloadFilters(filters)}:{action,reportId});let response,waitMs=0;
  for(let attempt=0;;attempt++){
   if(waitMs){await sleepForAnalysis(waitMs,job.controller.signal);if(!current())return;}
   const once=new AbortController(),relay=()=>once.abort();job.controller.signal.addEventListener('abort',relay,{once:true});timer=setTimeout(()=>once.abort(),50000);
   try{response=await fetch(DOCUMENTS,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-CSRF-Token':state.auth.csrfToken},body,signal:once.signal});}
   catch(error){if(job.controller.signal.aborted||Date.now()>deadline)throw error;response=null;}
   finally{clearTimeout(timer);job.controller.signal.removeEventListener('abort',relay);}
   if(!current())return;
   if(response&&response.ok&&response.status!==202)break;
   const data=response?await response.json().catch(()=>null):null;
   if(response&&![202,408,429,500,502,503,504].includes(response.status)||response&&response.status!==202&&data?.code&&['EXPORT_TOO_LARGE','NARROW_DATE_OR_CLASS_FILTER','INVALID_FILTER','INVALID_EXPORT_REQUEST','REPORT_NOT_FOUND','REPORT_SNAPSHOT_INVALID','REPORT_ARCHIVED','RESEARCH_DISABLED'].includes(data.code))throw Object.assign(new Error('Document failed'),{status:response.status,code:data?.code});
   if(Date.now()>deadline)throw Object.assign(new Error('Document failed'),{status:response?.status,code:data?.code||'EXPORT_TIMEOUT'});
   if(response?.status===202||attempt>=1){job.message=response?.status===202?'資料較多，正在整理，請稍候，不用重新按。':'連線較慢，正在自動重試，請稍候。';renderTeacherTools();}
   waitMs=Math.min(10000,1000*Math.max(1,Number(response?.headers.get('retry-after'))||Number(data?.retryAfterSeconds)||(response?.status===202?3:2+attempt)));
  }
  job.message='';
  const mime=action==='xlsx'?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if(!response.headers.get('content-type')?.toLowerCase().startsWith(mime))throw new Error('Invalid document format');const length=Number(response.headers.get('content-length'));if(length>4*1024*1024)throw Object.assign(new Error('Too large'),{code:'EXPORT_TOO_LARGE'});
  const blob=await response.blob();if(!current()||job.controller.signal.aborted)return;if(blob.size<4||blob.size>4*1024*1024)throw new Error('Invalid document size');
  const signature=new Uint8Array(await blob.slice(0,4).arrayBuffer());if(signature[0]!==80||signature[1]!==75||signature[2]!==3||signature[3]!==4)throw new Error('Invalid document signature');if(!current()||job.controller.signal.aborted)return;
  let filename=`普通話${action==='xlsx'?'學習紀錄':'教學分析'}_${filters.from}_${filters.to}.${action}`;const disposition=response.headers.get('content-disposition')||'',utf8=/filename\*=UTF-8''([^;]+)/i.exec(disposition),plain=/filename="([^"]+)"/i.exec(disposition);try{const supplied=utf8?decodeURIComponent(utf8[1]):plain?.[1];if(supplied?.endsWith('.'+action)&&!/[\\/\x00-\x1f]/.test(supplied)&&supplied.length<200)filename=supplied;}catch{}
  download(blob,filename);job.status='complete';job.message=action==='xlsx'?'已下載所選範圍的學習紀錄與名冊。':'已下載完整、可編輯的教學報告。';renderTeacherTools();
 }catch(error){if(!current())return;if(error.status===401||error.status===403){lockSession();return;}job.status='error';job.message=toolErrorMessage(error,'document');if(action==='docx'&&error.code==='REPORT_ARCHIVED')clearArchivedReport();else if(action==='docx'&&['REPORT_NOT_FOUND','REPORT_SNAPSHOT_INVALID'].includes(error.code))state.assistantReport=null;renderTeacherTools();}
 finally{clearTimeout(timer);pendingRequests.delete(job.controller);}
}


function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
async function loadLegacy(signal){
 const grade=Number(state.filters.grade),cls=state.filters.cls,poem=state.poems.find(p=>Number(p.grade)===grade)||state.poems.find(p=>p.id===grade),poemId=poem?.id||grade;
 const data=await requestJSON('/api/maanshan-data?'+new URLSearchParams({grade,cls,poemId}),{signal,headers:{Authorization:'Bearer '+state.legacyCode}});if(data.error)throw new Error('舊版資料暫未可用');
 const students=(data.students||[]).map(s=>{const r=score(s.score),w=score(s.writeScore),summary={nEvents:1,nStudents:1,nAttempts:null,completedN:null,serverVerified:{meanScore:r,measuredN:r===null?0:1,unmeasuredN:r===null?1:0},clientReported:{meanScore:w,measuredN:w===null?0:1,unmeasuredN:w===null?1:0}};return{researchId:String(s.id),legacyName:String(s.name||'未命名學生'),grade,cls,...summary,first:{},latest:summary,lastSeenAt:s.lastUpdated};});
 return{schemaVersion:1,generatedAt:new Date().toISOString(),legacyPhonics:data.phonAvg,students,summary:{serverVerified:{meanScore:mean(students.map(s=>s.serverVerified.meanScore)),measuredN:students.filter(s=>s.serverVerified.meanScore!==null).length},clientReported:{meanScore:mean(students.map(s=>s.clientReported.meanScore)),measuredN:students.filter(s=>s.clientReported.meanScore!==null).length}},byGrade:[],byClass:[],trend:[],coverage:{nStudents:students.length,nEvents:null,nInvalidEvents:null}};
}
// 網站後台: the site administrator's live view of the servers, the relay and what
// pupils met recently. It replaces the class view in place (the dashboard keeps its
// state) and polls every 10 s while it is open and the tab is visible.
const SITE_STATUS='/api/teacher-tools?tool=site-status',LEVELS={ok:'正常',warn:'需要留意',bad:'有問題',unknown:'未能判斷',info:'資料'};
const STATUS_TEXT={413:'文字太長',500:'程式錯誤',502:'中轉失敗',503:'暫停服務',504:'超時',408:'上傳超時'};
const monitor={timer:null,controller:null,generation:0,data:null,link:'',failed:'',failures:0,spans:{latency:60,errors:60,services:60},clientDays:1};
function siteAdmin(){return !DEMO&&!state.legacy&&state.auth?.user?.role==='teacher'&&state.auth.user.siteAdmin===true;}
// Round three (13-24) is offered on the test entrance and mandarin.aiducation.asia (not hk.cn), and only the
// poems the server lists in round3PoemIds: all twelve for every teacher since 2026-11-16. A server before that sent only round3Poems (the preview teachers, all twelve).
const ROUND3_SITE=['aiducation.asia','www.aiducation.asia','mandarin.aiducation.asia','localhost','127.0.0.1'].includes(location.hostname)||/^aiducation-(?:website|mandarin-temporary)(?:-[a-z0-9-]+)?\.vercel\.app$/.test(location.hostname);
function round3Ids(){const user=state.auth?.user;if(DEMO&&ROUND3_SITE)return Array.from({length:12},(_,index)=>13+index);if(!ROUND3_SITE||DEMO||state.legacy||user?.role!=='teacher')return [];return Array.isArray(user.round3PoemIds)?user.round3PoemIds.filter(id=>Number.isInteger(id)&&id>=13&&id<=24):user.round3Poems===true?Array.from({length:12},(_,index)=>13+index):[];}
function round3Allowed(){return round3Ids().length>0;}
function monitorOpen(){return !!document.querySelector('#site-monitor');}
function stopMonitor(){monitor.generation++;clearTimeout(monitor.timer);monitor.timer=null;monitor.controller?.abort();monitor.controller=null;}
function resetMonitor(){stopMonitor();Object.assign(monitor,{data:null,link:'',failed:'',failures:0});}
function scheduleMonitor(seconds){clearTimeout(monitor.timer);monitor.timer=null;if(monitorOpen()&&document.visibilityState==='visible')monitor.timer=setTimeout(()=>{monitor.timer=null;void pollMonitor();},Math.min(300,Math.max(10,Number(seconds)||10))*1000);}
// 網站後台 is marked in the address (#site-monitor) so a refresh comes back to it.
const MONITOR_HASH='#site-monitor';
function markMonitorAddress(open){try{if((location.hash===MONITOR_HASH)!==open)history.replaceState(history.state,'',location.pathname+location.search+(open?MONITOR_HASH:''));}catch{}}
function markMonitorButton(open){document.querySelector('#teacher-site-monitor')?.setAttribute('aria-pressed',String(open));}
function openMonitor(){
 const main=document.querySelector('#teacher-main.workspace');if(!siteAdmin()||!main)return;
 if(!monitorOpen()){main.classList.add('monitor-mode');main.insertAdjacentHTML('beforeend','<section id="site-monitor" class="site-monitor" aria-labelledby="site-monitor-title"><div class="monitor-top"><h1 id="site-monitor-title">網站後台</h1><button type="button" class="button small" data-action="close-monitor">返回教師後台</button></div><div id="site-monitor-body"></div>'+petWishesShell()+usageLogShell()+'</section>');}
 markMonitorButton(true);markMonitorAddress(true);renderMonitor();window.scrollTo(0,0);void pollMonitor();void loadPetWishes();
}
function closeMonitor(){resetChatConcerns();resetPetWishes();usageLog.generation++;usageLog.data=null;usageLog.student=null;usageLog.controller?.abort();usageLog.controller=null;resetMonitor();document.querySelector('#site-monitor')?.remove();document.querySelector('#teacher-main')?.classList.remove('monitor-mode');markMonitorButton(false);markMonitorAddress(false);}
function connectionText(headers,rtt){
 const route=headers.get('X-Relay-Route'),port=headers.get('X-Relay-Port')||'';
 const via=headers.get('X-Relay-Hop')==='iad1'?'香港未能接通，經美國備用線路':route==='hk'&&/^310[0-2]$/.test(port)?'經香港 '+port:route==='gz'?'經美國節點':'直接連到廣州';
 return `你這邊的連線：${via}，往返 ${Math.round(rtt)} ms`;
}
async function pollMonitor(){
 if(!monitorOpen()){markMonitorButton(false);return;}
 if(monitor.controller||!siteAdmin())return;
 clearTimeout(monitor.timer);monitor.timer=null;
 const controller=new AbortController(),generation=monitor.generation,epoch=sessionEpoch,started=performance.now(),timeout=setTimeout(()=>controller.abort(),15000);
 const current=()=>epoch===sessionEpoch&&generation===monitor.generation&&monitorOpen();
 monitor.controller=controller;pendingRequests.add(controller);let retry=10;
 try{
  const response=await fetch(SITE_STATUS,{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'},signal:controller.signal});
  const rtt=performance.now()-started;let data=null;try{data=await response.json();}catch{}
  if(!current())return;
  retry=Number(data?.retryAfterSeconds)||Number(response.headers.get('Retry-After'))||10;
  if(response.status===403&&data?.code==='SITE_ADMIN_ONLY'){closeMonitor();document.querySelector('#teacher-site-monitor')?.remove();toast('這個帳戶沒有網站後台權限。');return;}
  if(response.status===401||response.status===403){clearPrivate();renderLogin('登入已失效，請重新登入。');return;}
  if(!response.ok)throw Object.assign(new Error('Site status failed'),{status:response.status});
  if(data?.ok!==true||data.schemaVersion!==1||!data.verdict?.sections)throw new Error('Site status incomplete');
  Object.assign(monitor,{data,link:connectionText(response.headers,rtt),failed:'',failures:0});
 }catch(error){if(!current())return;monitor.failures++;monitor.failed=error.status?'伺服器回覆 '+error.status:error.name==='AbortError'?'15 秒內沒有回應':error.name==='TypeError'?'網絡未能連線':'回覆內容不完整';}
 finally{clearTimeout(timeout);pendingRequests.delete(controller);if(monitor.controller===controller)monitor.controller=null;}
 if(!current())return;renderMonitor();scheduleMonitor(retry);void loadChatConcerns();
}
function clockTime(value){return new Intl.DateTimeFormat('zh-HK',{timeZone:'Asia/Hong_Kong',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date(value));}
function since(at,now){if(number(at)===null)return ['—'];const s=Math.max(0,Math.round((now-at)/1000));return s<90?[s,' 秒前']:s<5400?[Math.round(s/60),' 分鐘前']:[Math.round(s/3600),' 小時前'];}
function lasted(seconds){return number(seconds)===null?['—']:seconds<3600?[Math.max(1,Math.round(seconds/60)),' 分鐘']:seconds<172800?[Math.round(seconds/3600),' 小時']:[Math.round(seconds/86400),' 天'];}
function seconds(ms){return number(ms)===null?null:Math.round(ms/100)/10;}
function levelOf(section){return Object.hasOwn(LEVELS,section?.level)?section.level:'unknown';}
function monitorStats(rows){return `<dl class="monitor-stats">${rows.map(([label,value,unit=''])=>{const none=value===null||value===undefined||value==='—';return `<div><dt>${esc(label)}</dt><dd>${none?'—':typeof value==='number'?shown(value,1):esc(value)}${unit&&!none?`<small>${esc(unit)}</small>`:''}</dd></div>`;}).join('')}</dl>`;}
function monitorNote(parts){const text=parts.filter(Boolean);return text.length?`<p class="monitor-note">${text.map(esc).join(' · ')}</p>`:'';}
function monitorCard(title,section,body){const level=levelOf(section);return `<article class="monitor-card level-${level}"><h2><span class="monitor-dot" aria-hidden="true"></span>${esc(title)}${level==='info'?'':`<span class="sr-only">：${LEVELS[level]}</span>`}</h2><p class="monitor-status">${esc(section?.text||'未能判斷')}</p>${body}</article>`;}
const GRADES=['一','二','三','四','五','六'];
function hourMinute(value){return new Intl.DateTimeFormat('zh-HK',{timeZone:'Asia/Hong_Kong',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(value));}
function hkDay(value){return new Date(value+8*3600000).toISOString().slice(0,10);}
function dayLabel(date){const [,m,d]=String(date).split('-');return Number(m)+'/'+Number(d);}
// A time of day, with the date when it is not today in Hong Kong.
function when(at,now){return number(at)===null?'—':(hkDay(at)===hkDay(now)?'':dayLabel(hkDay(at))+' ')+hourMinute(at);}
function rows(list){return Array.isArray(list)?list:[];}
// One bar per minute; failures sit at the foot of each bar in red.
function minuteBars(series,label){const max=Math.max(1,...series.map(m=>number(m.count)||0));
 return `<div class="monitor-bars" role="img" aria-label="${esc(label)}">${series.map(m=>{const n=number(m.count)||0,bad=Math.min(n,number(m.failed)||0);return `<span style="height:${n?Math.max(4,Math.round(n/max*100)):0}%">${bad?`<i style="height:${Math.max(12,Math.round(bad/n*100))}%"></i>`:''}</span>`;}).join('')}</div><p class="monitor-axis" aria-hidden="true"><span>60 分鐘前</span><span>現在</span></p>`;}
function dayBars(days){const max=Math.max(1,...days.map(d=>number(d.pupils)||0));
 return `<ol class="monitor-days">${days.map((d,i)=>{const n=number(d.pupils)||0;return `<li><strong>${shown(n)}</strong><span class="bar"><span style="height:${n?Math.max(6,Math.round(n/max*100)):0}%"></span></span><small>${i===days.length-1?'今天':esc(dayLabel(d.date))}</small><span class="sr-only"> ${shown(n)} 人</span></li>`;}).join('')}</ol>`;}
function monitorList(items){return items.length?`<ul class="monitor-list">${items.map(([level,label,value,detail])=>`<li class="level-${level}"><span class="monitor-dot" aria-hidden="true"></span><span>${esc(label)}${detail?`<small>${esc(detail)}</small>`:''}</span><strong>${esc(value)}</strong></li>`).join('')}</ul>`:'';}
// 學生端問題: times and pupils per kind; an older server sends no pupil figures.
// 需要關注的聊天 (網站後台, Jasper only), inside 學生端問題: each question the AI flagged
// (罵人粗口 / 欺凌 / 自傷 / 其他不當) with its words, the pupil and the time, for Jasper to check
// before telling a teacher. Loaded on its own (not with the 10 s poll), at most once a minute.
// Its range follows 學生端問題's 今日 / 近 3 日 (monitor.clientDays, 今日 when absent).
// 網站後台 (Jasper): each flagged question waits here until he picks 轉告老師 (ticking which parts the
// teachers see) or 不算違規 (school72). draft: the open 轉告 choice; busy: the question being saved.
const CHAT_CONCERNS_URL='/api/teacher-tools?tool=chat-concerns',chatConcerns={days:1,data:null,at:0,controller:null,generation:0,failed:'',draft:null,busy:'',actionError:''};
function resetChatConcerns(){chatConcerns.generation++;chatConcerns.controller?.abort();Object.assign(chatConcerns,{data:null,at:0,controller:null,failed:'',draft:null,busy:'',actionError:''});}
async function reviewChatConcern(eventId,action){
 if(chatConcerns.busy)return;
 const draft=chatConcerns.draft?.eventId===eventId?chatConcerns.draft:{question:true,reply:false},epoch=sessionEpoch;
 chatConcerns.busy=eventId;chatConcerns.actionError='';renderMonitor();
 try{await requestJSON(CHAT_CONCERNS_URL,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':state.auth?.csrfToken||''},body:JSON.stringify({eventId,action,question:draft.question===true,reply:draft.reply===true})});
  if(epoch!==sessionEpoch)return;chatConcerns.draft=null;readingLog.chat=null;}
 catch(error){if(epoch!==sessionEpoch||error.name==='AbortError')return;chatConcerns.actionError=error.message||'未能保存，請再試一次';}
 finally{if(epoch===sessionEpoch)chatConcerns.busy='';}
 await loadChatConcerns({force:true});
}
async function loadChatConcerns({force=false}={}){
 if(!siteAdmin()||!monitorOpen())return;
 if(chatConcerns.controller){if(!force)return;chatConcerns.controller.abort();chatConcerns.controller=null;}
 if(!force&&chatConcerns.data?.days===chatConcerns.days&&Date.now()-chatConcerns.at<60000)return;
 const controller=new AbortController(),generation=++chatConcerns.generation,days=chatConcerns.days;chatConcerns.controller=controller;
 try{
  const data=await requestJSON(CHAT_CONCERNS_URL+'&days='+days,{signal:controller.signal,timeoutMs:20000});if(generation!==chatConcerns.generation)return;
  Object.assign(chatConcerns,{data,at:Date.now(),failed:''});
 }catch(error){if(generation!==chatConcerns.generation)return;chatConcerns.failed=error.status?'伺服器回覆 '+error.status:'網絡未能連線';}
 finally{if(chatConcerns.controller===controller)chatConcerns.controller=null;}
 if(generation===chatConcerns.generation)renderMonitor();
}
function chatConcernsMarkup(now){
 const want=monitor.clientDays===3?3:1;if(chatConcerns.days!==want){chatConcerns.days=want;chatConcerns.failed='';queueMicrotask(()=>void loadChatConcerns({force:true}));}
 const d=chatConcerns.data,span=chatConcerns.days===3?'近 3 日':'今日',title=`<h3 class="chat-concerns-title">需要關注的聊天（${span}）</h3>`;
 if(!d||d.days!==chatConcerns.days)return `<div class="chat-concerns">${title}<p class="monitor-note">${chatConcerns.failed?'未能讀取（'+esc(chatConcerns.failed)+'）':'正在讀取…'}</p></div>`;
 if(!d.available)return `<div class="chat-concerns">${title}<p class="monitor-note">未能讀取聊天紀錄。</p></div>`;
 const list=rows(d.items),concern=k=>CHAT_CONCERNS[k]||'其他不當',topic=k=>CHAT_TOPICS[CHAT_TOPIC_AS[k]||k]||(k==='invalid'?'無效輸入':'');
 const shared=c=>['類別',String(c.share).includes('q')?'學生原話':'',String(c.share).includes('r')?'詩人回覆':''].filter(Boolean).join('、');
 const actions=c=>{const id=esc(c.eventId||''),busy=chatConcerns.busy===c.eventId,off=chatConcerns.busy?' disabled':'',draft=chatConcerns.draft?.eventId===c.eventId?chatConcerns.draft:null;
  if(draft)return `<fieldset class="chat-share"><legend>轉告老師：勾選給老師看的內容</legend><label><input type="checkbox" checked disabled> 類別：${esc(concern(c.concern))}（固定）</label><label><input type="checkbox" data-chat-share="question"${draft.question?' checked':''}> 學生原話</label><label><input type="checkbox" data-chat-share="reply"${draft.reply?' checked':''}> 詩人回覆</label><p class="chat-share-buttons"><button type="button" class="button small" data-chat-review="share" data-chat-event="${id}"${off}>${busy?'正在保存…':'確認轉告'}</button><button type="button" class="button small quiet" data-chat-review="cancel" data-chat-event="${id}"${off}>取消</button></p></fieldset>`;
  return `<p class="chat-share-buttons">${c.share===null?'<span class="chat-pending">待核實</span>':`<span class="chat-shared">已轉告老師：${esc(shared(c))}</span>`}<button type="button" class="button small" data-chat-review="open" data-chat-event="${id}"${off}>${c.share===null?'轉告老師':'改轉告內容'}</button><button type="button" class="button small quiet" data-chat-review="dismiss" data-chat-event="${id}"${off}>${busy?'正在保存…':'不算違規'}</button></p>`;};
 const pending=number(d.pending)||0;
 return `<div class="chat-concerns">${title}${pending?`<p class="monitor-note"><strong class="chat-flag">${shown(pending)} 條待核實</strong>（未核實的不論日期都會列出）</p>`:''}${chatConcerns.actionError?`<p class="status-strip error" role="alert">${esc(chatConcerns.actionError)}</p>`:''}${list.length?`<ol class="chat-concern-list">${list.map(c=>`<li><p class="chat-concern-meta"><strong class="chat-flag">⚠ ${esc(concern(c.concern))}</strong><span>${esc(pupilName(c))} · ${esc(pupilClass(c))}${c.poemTitle?' · 《'+esc(c.poemTitle)+'》':''}${topic(c.topic)?' · '+esc(topic(c.topic)):''}</span><time>${esc(when(c.at,now))}</time></p><p class="chat-concern-who">學生：</p><blockquote>${esc(c.question||'')}</blockquote><p class="chat-concern-who">詩人：</p><blockquote class="chat-concern-reply">${esc(c.reply||'（沒有回覆）')}</blockquote>${actions(c)}</li>`).join('')}</ol>`:`<p class="monitor-note">${span}沒有需要關注的聊天。</p>`}`
  +monitorNote([list.length>=number(d.limit)?'只列出最近 '+d.limit+' 條':'','由 AI 自動標記，請先核實；按「轉告老師」後，三位老師的「AI聊天次數」才會看到，而且只看到勾選的內容；「不算違規」會清除這個 ⚠'])+'</div>';
}
function clientErrorItems(list){
 const hints={
  script_muted:'瀏覽器隱藏了出錯位置，未能確定原因',
  permission_denied:'請檢查裝置和瀏覽器的麥克風權限',
  mic_missing:'請檢查麥克風是否已連接',mic_busy:'請檢查其他應用程式是否正在錄音',
  reading_text:'評分服務未能處理詩句，可先讀下一句',
  reading_audio:'評分服務未能處理這段錄音，請重新朗讀'
 };
 return list.map(e=>{
  const detail=[number(e.topPupil)===null?'':'其中 1 位學生就有 '+shown(e.topPupil)+' 次',Object.hasOwn(hints,e.code)?hints[e.code]:''].filter(Boolean).join('。');
  return ['info',e.label||'其他',shown(e.count)+' 次'+(number(e.pupils)===null?'':'（'+shown(e.pupils)+' 位學生）'),detail];
 });
}
function jobState(job,now){
 if(job.loadState!=='loaded')return ['unknown','未安裝'];
 if(job.running)return ['ok','運行中'];
 if(job.result!=='success'&&job.result!=='unknown')return [job.unit==='maanshan-backup'?'bad':'warn','失敗'];
 if(number(job.lastAt)===null||now-job.lastAt>job.maxGapS*1000)return ['warn','太久沒有運行'];
 return ['ok','成功'];
}
// 網站後台 → 小動物領養 (Jasper only; the pets are in pet-garden.mjs): one tab per pet listing everyone who
// adopted it, how far they have come and 看學生畫面 (pet9); the last tab, 神秘願望, is every pick of the
// mystery pouch with its wish and how far the reader has come. 同意 (Jasper will draw that pet) or 不同意 (one of
// the four comes out) at any time; the reader learns it on opening the pouch, or within seconds if it is already
// open and waiting, and then it is fixed. Loaded when 網站後台 opens, after each answer and every 30 seconds while
// it stays open; pet names come from media/pets. 看學生畫面 opens that reader's pet page read only in a new tab
// (the pupil app with ?pet-view=); × deletes the record and the reader picks again (pet5).
const PET_WISHES='/api/teacher-tools?tool=pet-wishes',petWishes={tab:'mystery',data:null,failed:'',busy:'',busyAction:'',actionError:'',names:null,controller:null,generation:0,timer:0};
function resetPetWishes(){petWishes.generation++;petWishes.controller?.abort();clearTimeout(petWishes.timer);Object.assign(petWishes,{data:null,failed:'',busy:'',busyAction:'',actionError:'',controller:null,timer:0});}
function petWishesShell(){return '<section class="pet-wishes" aria-labelledby="pet-wishes-title"><div class="monitor-top"><h2 id="pet-wishes-title">小動物領養</h2><button type="button" class="button small quiet" data-action="pet-wishes-reload">重新整理</button></div><div id="pet-wishes-body"></div></section>';}
async function loadPetWishes(){
 clearTimeout(petWishes.timer);
 if(!siteAdmin()||!document.querySelector('#pet-wishes-body'))return;
 petWishes.controller?.abort();const controller=new AbortController(),generation=++petWishes.generation;petWishes.controller=controller;renderPetWishes();
 if(!petWishes.names)fetch('media/pets/text-20261121.json').then(r=>r.ok?r.json():null).then(t=>{if(t?.pets){petWishes.names=Object.fromEntries(Object.entries(t.pets).map(([k,v])=>[k,v.name]));renderPetWishes();}}).catch(()=>{});
 try{const data=await requestJSON(PET_WISHES,{signal:controller.signal,timeoutMs:20000});if(generation!==petWishes.generation)return;Object.assign(petWishes,{data,failed:''});}
 catch(error){if(generation!==petWishes.generation)return;petWishes.failed=error.status?'伺服器回覆 '+error.status:error.name==='AbortError'?'20 秒內沒有回應':'網絡未能連線';}
 finally{if(petWishes.controller===controller)petWishes.controller=null;}
 if(generation!==petWishes.generation)return;
 renderPetWishes();
 petWishes.timer=setTimeout(()=>{if(!petWishes.busy)void loadPetWishes();},30000);
}
async function reviewPetWish(owner,action){
 const w=rows(petWishes.data?.items).find(item=>item.owner===owner);
 if(petWishes.busy||!w||w.seen||w.review===action)return;
 const ask=action==='decline'?(w.hatchedAt?'確定不同意？學生會馬上看到「許願失敗」，再出來四隻之一，之後不能再改。':'確定不同意？學生打開時會看到「許願失敗」，再出來四隻之一。')
  :w.hatchedAt?'確定同意？學生會馬上看到「詩詩同意了」，之後不能再改。':'';
 if(ask&&!confirm(ask))return;
 const epoch=sessionEpoch;petWishes.busy=owner;petWishes.busyAction=action;petWishes.actionError='';renderPetWishes();
 try{await requestJSON(PET_WISHES,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':state.auth?.csrfToken||''},body:JSON.stringify({owner,action})});}
 catch(error){if(epoch!==sessionEpoch||error.name==='AbortError')return;petWishes.actionError=error.message||'未能保存，請再試一次';}
 finally{if(epoch===sessionEpoch){petWishes.busy='';petWishes.busyAction='';}}
 await loadPetWishes();
}
async function deletePetWish(owner){
 const w=rows(petWishes.data?.items).find(item=>item.owner===owner);
 if(petWishes.busy||!w||!confirm('確定刪除這條願望記錄？這位學生要重新選一次小動物，讀詩天數從重選那天算起。'))return;
 const epoch=sessionEpoch;petWishes.busy=owner;petWishes.busyAction='delete';petWishes.actionError='';renderPetWishes();
 try{await requestJSON(PET_WISHES,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':state.auth?.csrfToken||''},body:JSON.stringify({owner,action:'delete'})});}
 catch(error){if(epoch!==sessionEpoch||error.name==='AbortError')return;if(error.status!==404)petWishes.actionError=error.message||'未能刪除，請再試一次';}
 finally{if(epoch===sessionEpoch){petWishes.busy='';petWishes.busyAction='';}}
 await loadPetWishes();
}
const PET_TABS=['deer','crane','peacock','rabbit','mystery'];
function renderPetWishes(){
 const host=document.querySelector('#pet-wishes-body');if(!host)return;const d=petWishes.data;
 if(!d){host.innerHTML=`<p class="monitor-note">${petWishes.failed?'未能讀取（'+esc(petWishes.failed)+'），請按「重新整理」。':'正在讀取…'}</p>`;return;}
 if(!d.available){host.innerHTML='<p class="monitor-note">未能讀取資料庫。</p>';return;}
 const all=rows(d.items),tab=petWishes.tab,count=k=>all.filter(w=>(w.choice||'mystery')===k).length;
 const tabs=`<div class="pet-tabs" role="group" aria-label="小動物">${PET_TABS.map(k=>`<button type="button" class="date-preset" data-pet-tab="${k}" aria-pressed="${tab===k}">${k==='mystery'?'神秘願望':esc(petWishes.names?.[k]||k)} ${shown(count(k))}${k==='mystery'&&number(d.waiting)?' <strong class="chat-flag">●</strong>':''}</button>`).join('')}</div>`;
 if(tab!=='mystery'){host.innerHTML=tabs+renderPetAdopters(all.filter(w=>w.choice===tab));return;}
 const list=all.filter(w=>(w.choice||'mystery')==='mystery'),now=Date.now(),pet=k=>petWishes.names?.[k]||k,waiting=number(d.waiting)||0,undecided=Math.max(0,(number(d.undecided)||0)-waiting);
 const who=w=>(w.role==='teacher'?esc(w.name||w.login||'老師')+' · 老師':esc(pupilName(w))+' · '+esc(pupilClass(w)))+(w.isTest?' · 測試帳戶':'');
 const answer=w=>w.review==='accept'?'已同意，會畫這隻':w.review==='decline'?'不同意，出來的是'+pet(w.result):w.result?'舊版隨機出來的是'+pet(w.result):'還沒決定';
 const status=w=>{const off=petWishes.busy?' disabled':'',busy=petWishes.busy===w.owner,owner=esc(w.owner),at=w.reviewedAt?'（'+esc(when(Date.parse(w.reviewedAt),now))+'）':'';
  if(w.seen)return `<p class="chat-share-buttons"><span class="chat-shared">${esc(answer(w))}${at} · 學生已看到</span></p>`;
  const where=w.waiting?'已打開，學生正在等你決定':`還在讀詩，已完成 ${number(w.claimed)||0}/${number(w.steps)||6} 步 · ${answer(w)}${w.review?at+' · 打開時才告訴學生':''}`;
  const pick=(action,label)=>`<button type="button" class="button small${w.review===action?'':' quiet'}" data-pet-review="${action}" data-pet-owner="${owner}" aria-pressed="${w.review===action}"${off}>${busy&&petWishes.busyAction===action?'正在保存…':label}</button>`;
  return `<p class="chat-share-buttons"><span class="${w.waiting?'chat-pending':'chat-shared'}">${esc(where)}</span>${pick('accept','同意')}${pick('decline','不同意')}</p>`;};
 const look=w=>`<a class="button small quiet pet-wish-look" href="./?pet-view=${encodeURIComponent(w.owner)}" target="_blank" rel="noopener">看學生畫面</a>`;
 const remove=w=>`<button type="button" class="pet-wish-delete" data-pet-delete="${esc(w.owner)}" aria-label="刪除這條記錄" title="刪除這條記錄"${petWishes.busy?' disabled':''}>${petWishes.busy===w.owner&&petWishes.busyAction==='delete'?'…':'×'}</button>`;
 host.innerHTML=tabs+(waiting||undecided?`<p class="monitor-note">${waiting?`<strong class="chat-flag">${shown(waiting)} 個學生已打開，正在等你決定</strong>`:''}${waiting&&undecided?'；':''}${undecided?`${shown(undecided)} 個還在讀詩、未決定`:''}</p>`:'')+(petWishes.actionError?`<p class="status-strip error" role="alert">${esc(petWishes.actionError)}</p>`:'')
  +(list.length?`<ol class="chat-concern-list pet-wish-list">${list.map(w=>`<li class="${w.waiting?'waiting':''}"><p class="chat-concern-meta"><span>${who(w)}</span><span>${w.inputMode==='voice'?'語音輸入':'打字'}</span><time>${esc(when(Date.parse(w.chosenAt),now))}</time>${remove(w)}</p><blockquote>${esc(w.wish||'')}</blockquote>${w.looks?`<p class="chat-concern-who">樣子：${esc(w.looks)}</p>`:''}${status(w).replace(/<\/p>$/,look(w)+'</p>')}</li>`).join('')}</ol>`:'<p class="monitor-note">還沒有人寫願望。</p>')
  +monitorNote(['學生選「神秘」那一項時寫下或說出想要的小動物；你隨時可按同意或不同意，學生打開時才看到，已打開在等的幾秒內就會看到；學生看到後不能再改；按「看學生畫面」會在新分頁打開學生現在的畫面（只能看）；按 × 刪除記錄，學生要重新選；每 30 秒自動更新']);
}
function renderPetAdopters(list){
 const now=Date.now(),who=w=>(w.role==='teacher'?esc(w.name||w.login||'老師')+' · 老師':esc(pupilName(w))+' · '+esc(pupilClass(w)))+(w.isTest?' · 測試帳戶':'');
 const where=w=>w.hatchedAt?'已出來（'+when(Date.parse(w.hatchedAt),now)+'）':`還在讀詩，已完成 ${number(w.claimed)||0}/${number(w.steps)||4} 步`;
 return (list.length?`<ol class="chat-concern-list pet-wish-list pet-adopt-list">${list.map(w=>`<li><p class="chat-concern-meta"><span>${who(w)}</span><time>${esc(when(Date.parse(w.chosenAt),now))}</time></p><p class="chat-share-buttons"><span class="chat-shared">${esc(where(w))}</span><a class="button small quiet pet-wish-look" href="./?pet-view=${encodeURIComponent(w.owner)}" target="_blank" rel="noopener">看學生畫面</a></p></li>`).join('')}</ol>`:'<p class="monitor-note">還沒有人領養。</p>')
  +monitorNote(['時間是學生選這隻小動物的時候；按「看學生畫面」會在新分頁打開學生現在的畫面（只能看）；每 30 秒自動更新']);
}
// 使用紀錄 (site administrator only): each pupil's questions to the poets, by name, and each teacher's dashboard use. Loaded on request.
const ACTIVITY_LOG='/api/teacher-tools?tool=activity-log',usageLog={generation:0,controller:null,days:7,data:null,student:null};
const INPUT_MODES={typed:'自己打字',voice:'語音輸入',suggestion:'建議問題'};
const TEACHER_COUNTS=[['login','登入'],['open','打開後台'],['view','查看數據'],['analysis','AI 分析'],['xlsx','Excel'],['docx','Word'],['research_export','研究匯出']];
const USAGE_RANGES=[[1,'今日'],[7,'近 7 日'],[30,'近 30 日'],[400,'全部']];
const USAGE_POEMS=['詠鵝','贈汪倫','題西林壁','泊船瓜洲','歸園田居','初春小雨','詠雪','畫雞','七步詩','絕句','鄭人買履','客至'];
const USAGE_POEMS_ROUND3=['春曉','小池','金縷衣','楓橋夜泊','石灰吟','勸學','憫農','遊子吟','贈劉景文','望梅止渴','長歌行','熟讀精思'];
// Indexed by poem id - 1; a round-three poem this teacher may not open stays an empty title.
const usagePoemTitles=()=>{const open=round3Ids();return [...USAGE_POEMS,...USAGE_POEMS_ROUND3.map((title,index)=>open.includes(13+index)?title:'')];};
// Poem n (1–24) belongs to grade ((n-1)%6)+1: each grade has one poem of each round.
const usagePoemsOf=grade=>usagePoemTitles().map((t,i)=>[i+1,t]).filter(([id,t])=>t&&(!grade||(id-1)%6+1===Number(grade)));
function usageLogShell(){
 const options=(list,label)=>`<option value="">${label}</option>`+list.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('');
 return `<section class="usage-log" aria-labelledby="usage-log-title"><div class="monitor-top"><h2 id="usage-log-title">使用紀錄</h2><div class="usage-days" role="group" aria-label="時間範圍">${USAGE_RANGES.map(([d,label])=>`<button type="button" class="button small quiet" data-usage-days="${d}">${label}</button>`).join('')}</div></div>
<form id="usage-filters" class="usage-filters" aria-label="篩選聊天紀錄"><label class="field">年級<select name="grade">${options([1,2,3,4,5,6].map(g=>[g,g+' 年級']),'全部')}</select></label><label class="field">班別<select name="cls">${options('ABCDEFGH'.split('').map(c=>[c,c+' 班']),'全部')}</select></label><label class="field">古詩<select name="poem">${options(usagePoemsOf(''),'全部')}</select></label><label class="field">由<input type="date" name="fromDate" min="2026-10-10"></label><label class="field">至<input type="date" name="toDate" min="2026-10-10"></label><label class="field usage-search">搜尋問題或回答<input type="search" name="q" maxlength="50" autocomplete="off"></label><div class="usage-actions"><button type="submit" class="button small">查詢</button></div></form>
<div id="usage-log-body"><p class="monitor-note">每位學生和詩人聊了甚麼（姓名、班別、時間、問題和回答），以及每位老師用了多少次後台。只有網站管理員看得到。按上面的時間或「查詢」查看。</p></div></section>`;}
function usageFilters(){
 const form=document.querySelector('#usage-filters'),out={};if(!form)return out;
 for(const [key,value] of new FormData(form)){const v=String(value).trim();if(v)out[key]=v;}
 return out;
}
function usageQuery(extra={}){
 const p=new URLSearchParams({days:String(usageLog.days),...usageFilters(),...extra});
 return ACTIVITY_LOG+'&'+p.toString();
}
// One request at a time; a newer one (or closing 網站後台) cancels the older.
async function usageRequest(url,{loading='正在讀取使用紀錄'}={}){
 const host=document.querySelector('#usage-log-body');if(!siteAdmin()||!host)return null;
 usageLog.controller?.abort();const controller=new AbortController(),generation=++usageLog.generation,epoch=sessionEpoch,timeout=setTimeout(()=>controller.abort(),20000);
 usageLog.controller=controller;pendingRequests.add(controller);
 const current=()=>epoch===sessionEpoch&&generation===usageLog.generation&&document.querySelector('#usage-log-body')===host;
 host.innerHTML=`<div class="data-loading" role="status"><span class="loader" aria-hidden="true"></span><p>${esc(loading)}</p></div>`;
 try{
  const response=await fetch(url,{credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'},signal:controller.signal});
  if(!current())return null;
  if(response.status===401){clearPrivate();renderLogin('登入已失效，請重新登入。');return null;}
  let data=null;try{data=await response.json();}catch{}
  if(!current())return null;
  if(!response.ok||data?.ok!==true)throw Object.assign(new Error('Usage log failed'),{status:response.status});
  return data;
 }catch(error){
  if(!current())return null;
  const reason=error.status?'伺服器回覆 '+error.status:error.name==='AbortError'?'20 秒內沒有回應':'網絡未能連線';
  host.innerHTML=`<p class="monitor-banner level-bad"><span class="monitor-dot" aria-hidden="true"></span><strong>未能取得使用紀錄（${esc(reason)}），請再按一次。</strong></p>`;
  return null;
 }finally{clearTimeout(timeout);pendingRequests.delete(controller);if(usageLog.controller===controller)usageLog.controller=null;}
}
async function loadUsageLog(days){
 if(days!==undefined){usageLog.days=days;document.querySelectorAll('#usage-filters input[type=date]').forEach(input=>{input.value='';});}
 document.querySelectorAll('[data-usage-days]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.usageDays)===usageLog.days&&!usageFilters().fromDate&&!usageFilters().toDate)));
 const data=await usageRequest(usageQuery());if(!data)return;
 usageLog.data=data;usageLog.student=null;document.querySelector('#usage-log-body').innerHTML=usageLogBody(data);
}
async function openChatStudent(id){
 const f=usageFilters(),extra={view:'student',student:id};for(const key of ['fromDate','toDate'])if(f[key])extra[key]=f[key];
 const p=new URLSearchParams({days:String(usageLog.days),...extra});
 const data=await usageRequest(ACTIVITY_LOG+'&'+p.toString(),{loading:'正在讀取這位學生的紀錄'});if(!data)return;
 usageLog.student=id;const host=document.querySelector('#usage-log-body');host.innerHTML=conversationBody(data);host.querySelector('[data-action="usage-back"]')?.focus();
}
function usageBack(){
 const host=document.querySelector('#usage-log-body');if(!host)return;
 if(!usageLog.data){void loadUsageLog();return;}
 const id=usageLog.student;usageLog.student=null;host.innerHTML=usageLogBody(usageLog.data);
 host.querySelector(`[data-chat-student="${CSS.escape(id||'')}"]`)?.focus();
}
function pupilName(c){return c.name||'（已沒有帳戶）';}
function pupilClass(c){return [c.grade?(GRADES[c.grade-1]||c.grade)+'年級':'',c.cls?c.cls+'班':'',number(c.classNo)===null?'':c.classNo+'號'].join('');}
function usageRange(d){const f=d.filters||{};return f.fromDate||f.toDate?(f.fromDate?dayLabel(f.fromDate):'')+' 至 '+(f.toDate?dayLabel(f.toDate):'今日'):d.days===1?'今日':d.days>=400?'全部':'近 '+d.days+' 日';}
function usageLogBody(d){
 const now=Date.parse(d.generatedAt)||Date.now(),range=usageRange(d),t=d.teachers||{},c=d.chats||{};
 const teacherRows=rows(t.teachers);
 const teachers=`<article class="monitor-card level-info"><h2><span class="monitor-dot" aria-hidden="true"></span>教師使用（${esc(d.days>=400?'全部':d.days===1?'今日':'近 '+d.days+' 日')}）</h2>`+(!t.available?'<p class="monitor-status">未能讀取教師使用紀錄。</p>':teacherRows.length?`<div class="table-area"><table class="monitor-table usage-teachers"><caption>每位老師的次數（「打開後台」按每次隔 30 分鐘以上計）</caption><thead><tr><th scope="col">老師</th>${TEACHER_COUNTS.map(([,label])=>`<th scope="col">${esc(label)}</th>`).join('')}<th scope="col">最近使用</th></tr></thead><tbody>${teacherRows.map(r=>`<tr><th scope="row">${esc(r.name||r.login)}${r.name&&String(r.name).toLowerCase()!==String(r.login).toLowerCase()?`<small>${esc(r.login)}</small>`:''}</th>${TEACHER_COUNTS.map(([key])=>`<td>${shown(number(r.counts?.[key])||0)}</td>`).join('')}<td>${esc(when(r.lastAt,now))}</td></tr>`).join('')}</tbody></table></div>`:'<p class="monitor-status">這段時間沒有老師使用後台。</p>')+monitorNote(['從 2026-10-10 開始記錄'])+'</article>';
 if(!c.available)return teachers+'<article class="monitor-card level-info"><h2><span class="monitor-dot" aria-hidden="true"></span>學生聊天</h2><p class="monitor-status">未能讀取聊天紀錄。</p></article>';
 const f=d.filters||{},scope=[f.grade?f.grade+' 年級':'',f.cls?f.cls+' 班':'',f.poem?'《'+(usagePoemTitles()[f.poem-1]||'')+'》':'',f.q?'含「'+f.q+'」':''].filter(Boolean).join(' · ');
 const top=rows(c.top),recent=rows(c.recent),students=rows(c.students);
 const stats=monitorStats([['提問',c.questions,' 次'],['學生',c.pupils,' 人'],['點建議問題',c.suggested,' 次'],['自己打字',c.typed,' 次'],['語音輸入',c.voice,' 次']]);
 const studentTable=students.length?`<div class="table-area"><table class="monitor-table usage-students"><caption>按最近一次提問排列，按「看對話」可看這位學生的全部對話</caption><thead><tr><th scope="col">姓名</th><th scope="col">班別座號</th><th scope="col">登入名稱</th><th scope="col">提問</th><th scope="col">沒有回答</th><th scope="col">最後一次</th><th scope="col">聊過的古詩</th><th scope="col"><span class="sr-only">對話</span></th></tr></thead><tbody>${students.map(s=>`<tr><th scope="row">${esc(pupilName(s))}</th><td>${esc(pupilClass(s))}</td><td>${esc(s.login||'—')}</td><td>${shown(s.count)}</td><td>${shown(s.failed)}</td><td>${esc(when(s.lastAt,now))}</td><td>${esc(rows(s.poems).map(p=>p.title).join('、'))}</td><td><button type="button" class="button small quiet" data-chat-student="${esc(s.student)}">看對話</button></td></tr>`).join('')}</tbody></table></div>${students.length>=number(c.studentLimit)?monitorNote(['只列出最近 '+shown(c.studentLimit)+' 位，請縮小範圍']):''}`:'';
 const topList=top.length?`<ol class="usage-top" aria-label="最多學生問的問題">${top.map(q=>`<li><span><small>《${esc(q.poemTitle||'')}》${q.suggested?' · 建議問題':''}</small>${esc(q.question)}</span><strong>${shown(q.pupils)} 人<small>${shown(q.count)} 次</small></strong></li>`).join('')}</ol>`:'';
 const recentList=recent.length?`<ol class="usage-chats" aria-label="最近的提問">${recent.map(q=>chatItem(q,now,true)).join('')}</ol>`:'';
 const empty=!students.length?'<p class="monitor-status">這段時間沒有符合條件的聊天紀錄（從 2026-10-10 school55 上線後開始記錄）。</p>':'';
 return teachers+`<article class="monitor-card level-info usage-chat-card"><h2><span class="monitor-dot" aria-hidden="true"></span>學生聊天（${esc(range)}${scope?' · '+esc(scope):''}）</h2>${stats}${empty}${students.length?'<h3>學生</h3>'+studentTable:''}${top.length?'<h3>最多學生問的問題</h3>'+topList:''}${recent.length?`<h3>最近的提問${recent.length>=number(c.limit)?'（最新 '+shown(c.limit)+' 條）':''}</h3>`+recentList:''}${monitorNote(['只有網站管理員看得到','老師後台看不到聊天內容'])}</article>`;
}
function chatItem(q,now,withName){
 return `<li${q.failed?' class="failed"':''}><p class="usage-chat-meta"><time>${esc(when(q.at,now))}</time>${withName?`<button type="button" class="usage-name" data-chat-student="${esc(q.student)}">${esc(pupilName(q))}</button><span>${esc(pupilClass(q))}</span>`:''}<span>《${esc(q.poemTitle||'')}》</span>${q.inputMode?`<span class="usage-mode">${esc(INPUT_MODES[q.inputMode])}</span>`:''}${q.failed?'<span class="usage-mode bad">沒有回答</span>':''}</p><p class="usage-question">${esc(q.question)}</p>${q.reply?(withName?`<details><summary>詩人的回答</summary><p>${esc(q.reply)}</p></details>`:`<p class="usage-reply">${esc(q.reply)}</p>`):''}</li>`;
}
function conversationBody(d){
 const now=Date.parse(d.generatedAt)||Date.now(),s=d.student||{},list=rows(d.conversation);
 const back='<button type="button" class="button small quiet" data-action="usage-back">返回學生列表</button>';
 if(!d.available)return back+'<p class="monitor-status">未能讀取這位學生的紀錄。</p>';
 let day='',body='';
 for(const q of list){const k=hkDay(q.at);if(k!==day){if(day)body+='</ol>';day=k;body+=`<h3>${esc(dayLabel(k))}</h3><ol class="usage-chats usage-convo">`;}body+=chatItem(q,now,false);}
 if(day)body+='</ol>';
 const chats=`<p class="usage-who">共 ${shown(list.length)} 次提問${list.length>=number(d.limit)?'（只顯示最早 '+shown(d.limit)+' 次）':''}</p>${body||'<p class="monitor-status">這段時間沒有對話。</p>'}`;
 return `<article class="monitor-card level-info usage-chat-card"><div class="monitor-top">${back}</div><h2><span class="monitor-dot" aria-hidden="true"></span>${esc(pupilName(s))}（${esc(usageRange(d))}）</h2><p class="usage-who">${esc(pupilClass(s))}${s.login?' · 登入名稱 '+esc(s.login):''}</p><h3>和詩人的對話</h3>${chats}</article>`;
}
// 朗讀測評次數 (jasper, molly and llp-pslau), below the downloads panel: each pupil's scored line readings by name,
// every line's count in a dialog, and every attempt's score as Excel. Starts at the 2026-10-03 cohort reset.
// Its other tab, AI聊天次數, counts each pupil's questions to the AI 詩人 by kind (never their words).
const READING_LOG='/api/teacher-tools?tool=reading-log',CHAT_LOG='/api/teacher-tools?tool=chat-log',readingLog={view:'reading',days:7,grade:'',cls:'',q:'',data:null,chat:null,generation:0,controller:null,student:null,detail:null,exporting:false};
// The server still files questions unrelated to learning as offtopic; teachers see them under 日常閒聊.
const CHAT_TOPICS={meaning:'問詩句意思',poet:'問詩人生平',pronounce:'讀音寫法',chat:'日常閒聊'},CHAT_TOPIC_AS={offtopic:'chat'},CHAT_CONCERNS={abuse:'罵人粗口',bully:'欺凌',selfharm:'自傷',other:'其他不當'};
const READING_RANGES=[[1,'今日'],[7,'近 7 日'],[30,'近 30 日'],[400,'全部']];
function readingLogAllowed(){return !DEMO&&!state.legacy&&state.auth?.user?.role==='teacher'&&state.auth.user.readingLog===true;}
function readingRange(days){return (READING_RANGES.find(([d])=>d===days)||[0,''])[1];}
function readingLogShell(){
 const options=(list,value)=>`<option value="">全部</option>`+list.map(([v,t])=>`<option value="${esc(v)}" ${String(v)===value?'selected':''}>${esc(t)}</option>`).join('');
 return `<section id="reading-log" class="downloads-panel reading-log" aria-labelledby="reading-log-title"><div class="reading-log-top"><h2 id="reading-log-title" class="sr-only">朗讀測評次數及AI聊天次數</h2><div class="reading-tabs" role="group" aria-label="查看">${[['reading','朗讀測評次數'],['chat','AI聊天次數']].map(([v,label])=>`<button type="button" class="reading-tab" data-reading-view="${v}" aria-pressed="${readingLog.view===v}">${label}</button>`).join('')}</div><div class="usage-days" role="group" aria-label="時間範圍">${READING_RANGES.map(([d,label])=>`<button type="button" class="button small quiet" data-reading-days="${d}" aria-pressed="${readingLog.days===d}">${label}</button>`).join('')}</div></div>
<div class="usage-filters reading-log-filters"><label class="field">年級<select name="grade" data-reading-filter>${options([1,2,3,4,5,6].map(g=>[g,g+' 年級']),readingLog.grade)}</select></label><label class="field">班別<select name="cls" data-reading-filter>${options('ABCDEFGH'.split('').map(c=>[c,c+' 班']),readingLog.cls)}</select></label><label class="field usage-search">搜尋學生<input type="search" id="reading-search" value="${esc(readingLog.q)}" placeholder="姓名、班別或座號" autocomplete="off"></label></div>
<div id="reading-log-body"></div></section>`;}
function readingQuery(extra={},path=READING_LOG){
 const p=new URLSearchParams({days:String(readingLog.days)});if(readingLog.grade)p.set('grade',readingLog.grade);if(readingLog.cls)p.set('cls',readingLog.cls);
 for(const [key,value] of Object.entries(extra))p.set(key,value);return path+'&'+p.toString();
}
function readingCurrent(){return readingLog.view==='chat'?readingLog.chat:readingLog.data;}
function readingBody(){return readingLog.view==='chat'?chatLogBody(readingLog.chat):readingLogBody(readingLog.data);}
function showReadingLog(){const host=document.querySelector('#reading-log-body');if(!host)return;
 document.querySelectorAll('[data-reading-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.readingView===readingLog.view)));
 if(readingCurrent())host.innerHTML=readingBody();else void loadReadingLog();}
async function loadReadingLog(){
 const host=document.querySelector('#reading-log-body');if(!readingLogAllowed()||!host)return;
 readingLog.controller?.abort();const controller=new AbortController(),generation=++readingLog.generation,chat=readingLog.view==='chat',what=chat?'AI聊天次數':'朗讀測評次數';readingLog.controller=controller;
 document.querySelectorAll('[data-reading-days]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.readingDays)===readingLog.days)));
 host.innerHTML=`<div class="data-loading" role="status"><span class="loader" aria-hidden="true"></span><p>正在讀取${what}</p></div>`;
 try{
  const data=await requestJSON(readingQuery({},chat?CHAT_LOG:READING_LOG),{signal:controller.signal,timeoutMs:20000});if(generation!==readingLog.generation)return;
  readingLog[chat?'chat':'data']=data;host.innerHTML=readingBody();
 }catch(error){
  if(generation!==readingLog.generation)return;
  if(error.status===401){clearPrivate();renderLogin('登入已失效，請重新登入。');return;}
  if(error.status===403){document.querySelector('#reading-log')?.remove();return;}
  host.innerHTML=`<p class="status-strip error" role="alert">未能讀取${what}（${esc(error.name==='AbortError'?'20 秒內沒有回應':error.status?'伺服器回覆 '+error.status:'網絡未能連線')}）。<button type="button" class="button small" data-action="reading-retry">再試一次</button></p>`;
 }finally{if(readingLog.controller===controller)readingLog.controller=null;}
}
// 搜尋學生 narrows the loaded list in the browser: name, class (2A, 二年級A班) or seat.
function readingSearchKey(s){return [pupilName(s),pupilClass(s),`${s.grade||''}${s.cls||''}`,number(s.classNo)===null?'':s.classNo+'號'].join(' ').toLowerCase();}
function readingMatches(list){const words=readingLog.q.trim().toLowerCase().split(/\s+/).filter(Boolean);return words.length?list.filter(s=>{const key=readingSearchKey(s);return words.every(w=>key.includes(w));}):list;}
function readingLogBody(d){
 const all=rows(d.students),list=readingMatches(all),range=readingRange(d.days),f=d.filters||{},scope=[f.grade?f.grade+' 年級':'',f.cls?f.cls+' 班':''].filter(Boolean).join(' · ')||'全校';
 if(!d.available)return '<p class="status-strip error" role="alert">未能讀取朗讀測評紀錄。<button type="button" class="button small" data-action="reading-retry">再試一次</button></p>';
 if(!all.length)return `<p class="reading-log-summary">${esc(range)}（${esc(scope)}）沒有朗讀測評。</p>`;
 if(!list.length)return `<p class="reading-log-summary">${esc(range)}（${esc(scope)}）找不到「${esc(readingLog.q.trim())}」。</p>`;
 const searching=list.length!==all.length,total=searching?list.reduce((n,s)=>n+(number(s.total)||0),0):d.readings;
 return `<p class="reading-log-summary">${esc(range)} · ${esc(scope)}：<strong>${shown(list.length)}</strong> 位學生${searching?`（共 ${shown(all.length)} 位）`:''}，共 <strong>${shown(total)}</strong> 次測評</p><div class="table-area"><table class="monitor-table usage-students reading-log-table"><caption class="sr-only">每位學生的朗讀測評次數；按「看每句」可看每一句測評了多少次</caption><thead><tr><th scope="col">姓名</th><th scope="col">班別座號</th><th scope="col">測評</th><th scope="col">每首古詩</th><th scope="col"><span class="sr-only">每句</span></th></tr></thead><tbody>${list.map(s=>`<tr><th scope="row">${esc(pupilName(s))}</th><td>${esc(pupilClass(s))}</td><td>${shown(s.total)}</td><td>${esc(rows(s.poems).map(p=>p.title+' '+p.total).join('、'))}</td><td><button type="button" class="button small quiet" data-reading-student="${esc(s.student)}">看每句</button></td></tr>`).join('')}</tbody></table></div>${d.truncated?'<p class="tools-hint">紀錄太多，只列出部分，請選擇年級或班別。</p>':''}<p class="tools-hint">每句錄音送去評分一次算一次。由 2026-10-03 初始化後開始計算，之前的測試紀錄不計。</p>`;
}
function readingDialog(s,body){
 return `<header class="dialog-header"><div><h2 id="student-dialog-title">${esc(pupilName(s))}</h2><p class="helper">${esc(pupilClass(s))} · ${esc(readingRange(readingLog.days))}</p></div><button type="button" class="button icon-only" data-action="close-dialog" aria-label="關閉朗讀測評次數">×</button></header><div class="dialog-body reading-lines-body">${body}</div>`;
}
function readingLinesBody(s){
 const poems=rows(s.poems);
 const exportBar=`<div class="reading-export"><button type="button" class="button primary" data-action="reading-export" ${poems.length?'':'disabled'}>${icon('download')}匯出 Excel（每句每次的分數）</button><p id="reading-export-status" class="helper" role="status"></p></div>`;
 if(!poems.length)return '<p class="helper">這段時間沒有朗讀測評。</p>'+exportBar;
 return `<p class="helper">共 ${shown(s.total)} 次測評${s.failed?'，其中 '+shown(s.failed)+' 次未能評分':''}</p>${exportBar}`+poems.map(p=>`<div class="table-area"><table class="monitor-table usage-lines"><caption>《${esc(p.title)}》 ${shown(p.total)} 次</caption><thead><tr><th scope="col">句</th><th scope="col">句子</th><th scope="col">測評次數</th><th scope="col">未能評分次數</th></tr></thead><tbody>${rows(p.lines).map(l=>`<tr><td>第 ${shown(l.line)} 句</td><th scope="row">${esc(l.text||'')}</th><td>${shown(l.count)}</td><td>${shown(l.failed)}</td></tr>`).join('')}</tbody></table></div>`).join('');
}
// AI聊天次數: counts per pupil. 「⚠ 需要關注」 only once Jasper 轉告 it in 網站後台, with just the parts
// he ticked, the same for jasper, molly and llp-pslau (school72); pupils with one are listed first.
function chatConcernText(s){return Object.entries(CHAT_CONCERNS).filter(([k])=>number(s.concerns?.[k])).map(([k,label])=>label+' '+shown(s.concerns[k])+' 次').join('、');}
function chatConcernWords(s){const words=[...new Set(rows(s.flagged).map(c=>String(c.question||'').trim()).filter(Boolean))];
 return words.slice(0,4).map(w=>'「'+([...w].length>14?[...w].slice(0,14).join('')+'…':w)+'」').join('')+(words.length>4?'…':'');}
function chatLogBody(d){
 const all=rows(d.students),list=readingMatches(all),range=readingRange(d.days),f=d.filters||{},scope=[f.grade?f.grade+' 年級':'',f.cls?f.cls+' 班':''].filter(Boolean).join(' · ')||'全校';
 if(!d.available)return '<p class="status-strip error" role="alert">未能讀取AI聊天紀錄。<button type="button" class="button small" data-action="reading-retry">再試一次</button></p>';
 if(!all.length)return `<p class="reading-log-summary">${esc(range)}（${esc(scope)}）沒有學生和 AI 詩人聊天。</p>`;
 if(!list.length)return `<p class="reading-log-summary">${esc(range)}（${esc(scope)}）找不到「${esc(readingLog.q.trim())}」。</p>`;
 const searching=list.length!==all.length,sum=key=>searching?list.reduce((n,s)=>n+(number(s[key])||0),0):number(d[key])||0,admin=Object.hasOwn(d,'concern'),flagged=admin?sum('concern'):0,ordered=admin?[...list.filter(s=>s.concern),...list.filter(s=>!s.concern)]:list;
 return `<p class="reading-log-summary">${esc(range)} · ${esc(scope)}：<strong>${shown(list.length)}</strong> 位學生${searching?`（共 ${shown(all.length)} 位）`:''}，共 <strong>${shown(sum('questions'))}</strong> 次提問${sum('invalid')?`（另有 ${shown(sum('invalid'))} 次無效輸入）`:''}${flagged?`，<span class="chat-flag">⚠ ${shown(flagged)} 次需要關注</span>`:''}</p><div class="table-area"><table class="monitor-table usage-students reading-log-table chat-log-table"><caption class="sr-only">每位學生問 AI 詩人的次數；按「看聊天」可看問題的類別</caption><thead><tr><th scope="col">姓名</th><th scope="col">班別座號</th><th scope="col">提問</th><th scope="col">無效輸入</th>${admin?'<th scope="col">需要關注</th>':''}<th scope="col"><span class="sr-only">類別</span></th></tr></thead><tbody>${ordered.map(s=>`<tr${s.concern&&admin?' class="chat-concern-row"':''}><th scope="row">${esc(pupilName(s))}</th><td>${esc(pupilClass(s))}</td><td>${shown(s.questions)}</td><td>${shown(s.invalid)}</td>${admin?`<td>${s.concern?`<span class="chat-flag">⚠ 需要關注</span><small>${esc(chatConcernText(s))}</small><small>${esc(chatConcernWords(s))}</small>`:'—'}</td>`:''}<td><button type="button" class="button small quiet" data-chat-topics="${esc(s.student)}">看聊天</button></td></tr>`).join('')}</tbody></table></div>${d.truncated?'<p class="tools-hint">紀錄太多，只列出部分，請選擇年級或班別。</p>':''}<p class="tools-hint">學生每送出一個問題算一次；亂打的字、純表情或數字算「無效輸入」，不計入提問。類別由 AI 自動判斷，只供參考。</p>`;
}
function openChatTopics(id){
 const s=rows(readingLog.chat?.students).find(x=>x.student===id);if(!s)return;
 state.detailRequest?.abort();state.detailStudent=null;state.detailData=null;readingLog.detail?.abort();readingLog.student=null;
 const topics=Object.entries(CHAT_TOPICS).map(([k,label])=>[label,Object.keys(s.topics||{}).filter(t=>(CHAT_TOPIC_AS[t]||t)===k).reduce((n,t)=>n+(number(s.topics[t])||0),0)]).concat(number(s.unclassified)?[['未分類',s.unclassified]]:[]).concat(number(s.concern)?[['⚠ 需要關注',s.concern]]:[]);
 const flagged=rows(s.flagged),concern=k=>CHAT_CONCERNS[k]||'其他不當';
 const body=`<p class="helper">共 ${shown(s.questions)} 次提問${s.invalid?'，另有 '+shown(s.invalid)+' 次無效輸入':''}</p><div class="table-area"><table class="monitor-table usage-lines chat-topic-table"><caption>問題類別</caption><thead><tr><th scope="col">類別</th><th scope="col">次數</th></tr></thead><tbody>${topics.map(([label,n])=>`<tr${label==='⚠ 需要關注'?' class="chat-concern-row"':''}><th scope="row">${esc(label)}</th><td>${shown(n)}</td></tr>`).join('')}</tbody></table></div>`
  +(flagged.length?`<div class="chat-concern-box"><p><span class="chat-flag">⚠ 需要關注</span> ${esc(chatConcernText(s))}</p><ol class="chat-concern-list">${flagged.map(c=>`<li><p class="chat-concern-meta"><strong class="chat-flag">${esc(concern(c.concern))}</strong><span>${c.poemTitle?'《'+esc(c.poemTitle)+'》':''}</span><time>${esc(when(c.at,Date.now()))}</time></p>${c.question?`<p class="chat-concern-who">學生：</p><blockquote>${esc(c.question)}</blockquote>`:''}${c.reply?`<p class="chat-concern-who">詩人：</p><blockquote class="chat-concern-reply">${esc(c.reply)}</blockquote>`:''}</li>`).join('')}</ol></div>`:'')
  +'<p class="helper">類別由 AI 自動判斷，只供參考。</p>';
 document.querySelector('#student-dialog-content').innerHTML=`<header class="dialog-header"><div><h2 id="student-dialog-title">${esc(pupilName(s))}</h2><p class="helper">${esc(pupilClass(s))} · ${esc(readingRange(readingLog.days))} · AI聊天</p></div><button type="button" class="button icon-only" data-action="close-dialog" aria-label="關閉AI聊天次數">×</button></header><div class="dialog-body reading-lines-body">${body}</div>`;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
async function openReadingStudent(id){
 const row=rows(readingLog.data?.students).find(s=>s.student===id);if(!row)return;
 state.detailRequest?.abort();state.detailStudent=null;state.detailData=null;readingLog.detail?.abort();
 const controller=new AbortController();readingLog.detail=controller;readingLog.student=row;
 const content=document.querySelector('#student-dialog-content');content.innerHTML=readingDialog(row,'<div class="empty" role="status"><span class="loader" aria-hidden="true"></span><p>正在讀取每句的次數</p></div>');
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
 const current=()=>!controller.signal.aborted&&readingLog.student===row&&dialog.open;
 try{
  const data=await requestJSON(readingQuery({view:'student',student:id}),{signal:controller.signal,timeoutMs:20000});if(!current())return;
  if(!data.available||data.student?.student!==id)throw new Error('Reading scope mismatch');
  content.innerHTML=readingDialog(row,readingLinesBody(data.student));
 }catch(error){if(!current())return;if(error.status===401){dialog.close();clearPrivate();renderLogin('登入已失效，請重新登入。');return;}
  content.innerHTML=readingDialog(row,'<p class="helper">暫時未能讀取每句的次數。</p><button type="button" class="button" data-reading-student="'+esc(id)+'">再試一次</button>');}
 finally{if(readingLog.detail===controller)readingLog.detail=null;}
}
async function exportReadingScores(button){
 const s=readingLog.student;if(!s||readingLog.exporting)return;
 const say=text=>{const el=document.querySelector('#reading-export-status');if(el)el.textContent=text;};
 readingLog.exporting=true;button.disabled=true;say('正在匯出…');
 const controller=new AbortController(),epoch=sessionEpoch;let timeout;pendingRequests.add(controller);
 try{
  // Busy, gateway and network hiccups are retried quietly before telling the teacher.
  let response;
  for(let attempt=0;;attempt++){
   if(attempt){say('連線較慢，正在自動重試…');await new Promise(resolve=>setTimeout(resolve,1500*attempt));if(epoch!==sessionEpoch)return;}
   const once=new AbortController(),relay=()=>once.abort();controller.signal.addEventListener('abort',relay,{once:true});timeout=setTimeout(()=>once.abort(),40000);
   try{response=await fetch(readingQuery({view:'xlsx',student:s.student}),{credentials:'same-origin',cache:'no-store',signal:once.signal});}
   catch(error){if(controller.signal.aborted||attempt>=3)throw error;response=null;}
   finally{clearTimeout(timeout);controller.signal.removeEventListener('abort',relay);}
   if(epoch!==sessionEpoch)return;
   if(response&&![408,429,500,502,503,504].includes(response.status)||attempt>=3)break;
  }
  if(!response)throw new Error('匯出未完成，請再試一次。');
  if(response.status===401){dialog.close();clearPrivate();renderLogin('登入已失效，請重新登入。');return;}
  if(!response.ok){let data=null;try{data=await response.json();}catch{}throw new Error(data?.error||'匯出未完成，請再試一次。');}
  const blob=await response.blob();if(epoch!==sessionEpoch)return;
  const head=new Uint8Array(await blob.slice(0,4).arrayBuffer());if(blob.size<4||head[0]!==80||head[1]!==75||head[2]!==3||head[3]!==4)throw new Error('匯出檔案不完整，請再試一次。');
  download(blob,`朗讀測評分數_${s.grade||''}${s.cls||''}${number(s.classNo)===null?'':'_'+s.classNo+'號'}_${pupilName(s)}_${readingRange(readingLog.days)}.xlsx`.replace(/[\\/:*?"<>|\s]/g,''));
  say('已下載。');
 }catch(error){if(epoch===sessionEpoch)say(error.name==='AbortError'?'連線等候時間較長，請再試一次。':error.message||'匯出未完成，請再試一次。');}
 finally{clearTimeout(timeout);pendingRequests.delete(controller);readingLog.exporting=false;if(document.contains(button))button.disabled=false;}
}
function renderMonitor(){
 const host=document.querySelector('#site-monitor-body');if(!host)return;const d=monitor.data;
 if(!d){host.innerHTML=monitor.failed?`<p class="monitor-banner level-bad"><span class="monitor-dot" aria-hidden="true"></span><strong>未能取得網站狀態（${esc(monitor.failed)}），稍後自動重試。</strong></p>`:'<div class="data-loading" role="status"><span class="loader" aria-hidden="true"></span><p>正在讀取網站狀態</p></div>';return;}
 const now=Date.parse(d.generatedAt)||Date.now(),s=d.verdict.sections,o=d.origin||{},hk=d.hk||{},db=d.db||{},st=d.students||{};
 const units=Array.isArray(o.units)?o.units:[],stopped=units.filter(u=>u.activeState!=='active');
 const server=monitorCard('廣州伺服器',s.server,monitorStats([['已運行',...lasted(o.uptimeS)],['內存',o.rssMB,' / '+o.memoryLimitMB+' MB'],['剩餘空間',o.diskFreePct,'%'],['系統服務',o.unitsAvailable?units.length-stopped.length:'未能讀取',o.unitsAvailable?' / '+units.length+' 運行中':''],
  ...(Array.isArray(o.loadavg)?[['CPU 負載',number(o.loadavg[0]),o.cpus?' / '+o.cpus+' 核':''],['系統可用內存',number(o.memory?.availableMB)===null?null:Math.round(o.memory.availableMB/102.4)/10,number(o.memory?.totalMB)===null?' GB':' / '+Math.round(o.memory.totalMB/102.4)/10+' GB']]:[])])
  +monitorNote([o.unitsAvailable&&stopped.length?'未運行：'+stopped.map(u=>u.label).join('、'):'',number(o.eventLoopP99Ms)===null?'':'程式最慢反應 '+o.eventLoopP99Ms+' ms',o.release?.commit?'版本 '+o.release.commit+'（'+timestamp(o.release.builtAt)+'）':'']));
 const tunnels=(Array.isArray(hk.tunnels)?hk.tunnels:[]).map(t=>{const level=t.state==='active'?'ok':t.state==='unknown'?'unknown':'bad';return `<li class="level-${level}"><span class="monitor-dot" aria-hidden="true"></span>${esc(t.port)}<span class="sr-only">：${level==='ok'?'正常':level==='bad'?'中斷':'未知'}</span></li>`;}).join('');
 const relay=monitorCard('香港中轉',s.hk,`<ul class="monitor-tunnels" aria-label="香港通道">${tunnels}</ul>`+monitorStats([['最近經過',...since(hk.lastHeartbeatAt,now)],['繞道美國（15 分鐘）',number(hk.hop15?.ratio)===null?null:Math.round(hk.hop15.ratio*100),'%'],['伺服器到期',hk.renewal?.daysLeft,' 天後']])
  +monitorNote([(()=>{const n=rows(hk.tunnels).reduce((n,t)=>n+(number(t.restarts)||0),0);return n?'通道曾自動重連 '+n+' 次':'';})()]));
 const via=Object.values(hk.mix15||{}).reduce((n,v)=>n+(number(v)||0),0);
 const vercel=monitorCard('Vercel',s.vercel,monitorStats([['香港節點',...since(d.vercel?.hkg1?.lastAt,now)],['美國節點',...since(d.vercel?.iad1?.lastAt,now)],['近 15 分鐘請求',via,' 次']])+monitorNote(['兩個節點每分鐘自動檢查一次']));
 const pool=db.pools?.auth,today=d.today;
 const database=monitorCard('資料庫',s.db,monitorStats([['回應時間',db.ok?db.latencyMs:null,' ms'],['使用中連線',pool?pool.total-pool.idle:null,pool?' / '+pool.total:''],['學習紀錄查詢',st.available?'正常':st.reason==='timeout'?'超時':st.reason==='disabled'?'未啟用':'未能讀取'],
  ...(d.usage||d.today?[['資料庫大小',d.usage?.available?d.usage.dbMB:null,' MB'],['最新學習紀錄',...(today?.available?since(today.lastRecordAt,now):['—'])],['今日學習紀錄',today?.available?today.events:null,' 條']]:[])]));
 // 學生使用, 近期報錯, 外部服務: each card switches on its own between the last
 // hour and the last 24 hours. Server counts are saved every minute and filled
 // back from the service log after a restart, so a deploy does not empty them.
 const w60=d.traffic?.[60]||{},w24=d.traffic?.[1440]||null,last24=today?.available?today.last24||null:null,counted=number(d.traffic?.since);
 const view=card=>{const wide=monitor.spans[card]===1440,win=wide?w24:w60;return {wide,win,span:wide?'近 24 小時':'近 1 小時',routesIn:rows(win?.routes).filter(r=>number(r.count)),pupil:wide?last24:(st.available?st:null),
  partDay:wide&&counted!==null&&now-counted<86400000-60000?'伺服器數字由 '+when(counted,now)+' 開始統計':''};};
 const toggle=card=>`<div class="usage-days monitor-span" role="group" aria-label="時間範圍">${[[60,'近 1 小時'],[1440,'近 24 小時']].map(([v,label])=>`<button type="button" class="button small quiet" data-monitor-span="${card}:${v}" aria-pressed="${monitor.spans[card]===v}">${label}</button>`).join('')}</div>`;
 const sec=v=>number(v)===null?'—':seconds(v)+' 秒';
 const L=view('latency'),soe=L.routesIn.find(r=>r.route==='soe'),waits=rows(L.pupil?.latency).filter(r=>number(r.count));
 const timingTable=(caption,list)=>list.length?`<div class="table-area"><table class="monitor-table"><caption>${esc(caption)}（${L.span}）</caption><thead><tr><th scope="col">功能</th><th scope="col">次數</th><th scope="col">中位</th><th scope="col">最慢一成</th></tr></thead><tbody>${list.map(r=>`<tr><th scope="row">${esc(r.label)}</th><td>${shown(r.count)}</td><td>${sec(r.p50Ms)}</td><td>${sec(r.p95Ms)}</td></tr>`).join('')}</tbody></table></div>`:'';
 const sampled=L.routesIn.filter(r=>number(r.p50Ms)!==null||number(r.p95Ms)!==null);
 // The verdict speaks for the last hour; the 24-hour view states its own figures.
 const latencyText=L.wide?{...s.latency,text:!w24?'未能讀取近 24 小時的數字。':L.routesIn.length?'近 24 小時共 '+shown(L.routesIn.reduce((n,r)=>n+r.count,0))+' 個學生請求'+(soe&&number(soe.p50Ms)!==null?'，朗讀評分中位 '+seconds(soe.p50Ms)+' 秒':'')+'。':'近 24 小時沒有學生使用。'}:s.latency;
 const latency=monitorCard('學生使用（回應時間）',latencyText,toggle('latency')+monitorStats([['在線學生（5 分鐘）',st.available?st.active5:null,' 人'],['近 1 小時學生',st.available?st.active60:null,' 人'],['朗讀評分中位',seconds(soe?.p50Ms),' 秒'],['最慢一成',seconds(soe?.p95Ms),' 秒']])
  +timingTable('伺服器回應',sampled)+timingTable('學生畫面等候',waits)+monitorNote([L.partDay]));
 const E=view('errors'),totals=E.win?.totals||{},timeouts=t=>number(t.s504)===null?null:t.s504+(number(t.s408)||0);
 const clientN=src=>src?['network','timeout'].reduce((n,code)=>n+(number(src.clientErrors?.[code])||0),0):null,providerN=src=>src?rows(src.providerErrors).reduce((n,e)=>n+(number(e.n)||0),0):null;
 const errorRows=[['伺服器錯誤',E.win?totals.s5xx:null,' 個'],['請求超時',E.win?timeouts(totals):null,' 個'],['學生網絡中斷',clientN(E.pupil),' 次'],['外部服務出錯',providerN(E.pupil),' 次']];
 const recent=(Array.isArray(d.traffic?.recentErrors)?d.traffic.recentErrors:[]).filter(e=>E.wide||now-e.at<3600000).slice(0,5);
 const errorsText=E.wide?{...s.errors,text:!w24?'未能讀取近 24 小時的數字。':number(totals.s5xx)?'近 24 小時有 '+shown(totals.s5xx)+' 個伺服器錯誤。':'近 24 小時沒有伺服器錯誤。'}:s.errors;
 const errors=monitorCard('近期報錯',errorsText,toggle('errors')+`<div class="table-area"><table class="monitor-table monitor-error-table"><caption class="sr-only">${E.span}的報錯次數</caption><thead><tr><th scope="col">類別</th><th scope="col">${E.span}</th></tr></thead><tbody>${errorRows.map(([label,n,unit])=>`<tr><th scope="row">${label}</th><td${number(n)?' class="bad"':''}>${number(n)===null?'—':shown(n)+unit}</td></tr>`).join('')}</tbody></table></div>`
  +monitorNote([E.partDay])
  +(recent.length?`<ol class="monitor-errors" aria-label="最近的伺服器錯誤">${recent.map(e=>`<li><time>${esc(when(e.at,now))}</time><span>${esc(e.label)}</span><strong>${esc(STATUS_TEXT[e.status]||'錯誤 '+e.status)}</strong></li>`).join('')}</ol>`:`<p class="monitor-note">${E.span}沒有伺服器錯誤紀錄。</p>`));
 let summary='',week='',trend='',services='',upkeep='',clients='';
 if(today?.available){
  const peak=today.peak?[today.peak.pupils,' 人（'+hourMinute(today.peak.at)+'）']:[0,' 人'];
  summary=monitorCard('今日概況',s.today,monitorStats([['今日學生',today.pupils,' 人'],['朗讀',today.readings,' 句'],['對話',today.chats,' 次'],['最多同時在線',...peak]])
   +(rows(today.byGrade).length?`<ul class="monitor-chips" aria-label="各年級今日學生">${rows(today.byGrade).map(g=>`<li>${esc((GRADES[g.grade-1]||g.grade)+'年級')}<strong>${shown(g.pupils)}</strong>人</li>`).join('')}</ul>`:'')
   +monitorNote(['同時在線按每 5 分鐘計']));
  const days=rows(today.week?.days),busiest=days.reduce((a,b)=>(number(b.pupils)||0)>(number(a?.pupils)||0)?b:a,null);
  week=monitorCard('近 7 日',s.week,monitorStats([['7 日內學生',today.week?.pupils,' 人'],['最多一天',busiest?busiest.pupils:null,busiest?' 人（'+dayLabel(busiest.date)+'）':'']])+(days.length?dayBars(days):''));
  // 今日 or 3 日 (today and the two days before); an older server sends today only.
  const three=Array.isArray(today.clientErrors3)&&s.clients3,wide=three&&monitor.clientDays===3,list=rows(wide?today.clientErrors3:today.clientErrors);
  const dayToggle=three?`<div class="usage-days monitor-span" role="group" aria-label="時間範圍">${[[1,'今日'],[3,'近 3 日']].map(([v,label])=>`<button type="button" class="button small quiet" data-monitor-client-days="${v}" aria-pressed="${monitor.clientDays===v}">${label}</button>`).join('')}</div>`:'';
  clients=monitorCard(wide?'學生端問題（近 3 日）':'學生端問題（今日）',wide?s.clients3:s.clients,dayToggle+monitorList(clientErrorItems(list))+monitorNote(['學生裝置自動回報，已排除標記為取消的操作'])+chatConcernsMarkup(now));
 }else if(today)summary=monitorCard('今日概況',s.today,'');
 const series=rows(d.traffic?.series);
 if(series.length){
  const count=series.reduce((n,m)=>n+(number(m.count)||0),0),failed=series.reduce((n,m)=>n+(number(m.failed)||0),0);
  trend=monitorCard('近 60 分鐘',s.trend,monitorStats([['請求',count,' 個'],['出錯',failed,' 個']])+minuteBars(series,'近 60 分鐘每分鐘請求 '+count+' 個，出錯 '+failed+' 個')
   +monitorNote([number(o.uptimeS)!==null&&o.uptimeS<3600&&!number(d.traffic?.restoredAt)?'伺服器 '+lasted(o.uptimeS).join('')+'前重啟，之前的數據已清空':'不含定時檢查']));
 }
 const usage=d.usage;
 if(d.traffic?.[60]||usage){
  const S=view('services'),failedIn=r=>(number(r.s5xx)||0)+(number(r.s408)||0),count=S.routesIn.reduce((n,r)=>n+r.count,0),failed=S.routesIn.reduce((n,r)=>n+failedIn(r),0);
  const table=S.routesIn.length?`<div class="table-area"><table class="monitor-table"><caption>各服務（${S.span}，所有帳戶）</caption><thead><tr><th scope="col">服務</th><th scope="col">次數</th><th scope="col">失敗</th><th scope="col">成功率</th></tr></thead><tbody>${S.routesIn.map(r=>{const bad=failedIn(r);return `<tr><th scope="row">${esc(r.label)}</th><td>${shown(r.count)}</td><td${bad?' class="bad"':''}>${shown(bad)}</td><td>${shown(Math.floor((r.count-bad)/r.count*1000)/10,1)}%</td></tr>`;}).join('')}</tbody></table></div>`:'';
  const speech=usage?.available?usage.speech:null,providers=rows(S.pupil?.providers);
  const servicesText=S.wide?{...s.services,text:!w24?'未能讀取近 24 小時的數字。':count?'近 24 小時成功率 '+shown(Math.floor((count-failed)/count*1000)/10,1)+'%。':'近 24 小時沒有人使用外部服務。'}:s.services;
  services=monitorCard('外部服務',servicesText,toggle('services')+monitorStats([['本月語音輸入',speech?speech.used:null,speech?' / '+speech.limit+' 次':''],['本月學生朗讀評分',today?.available?today.monthReadings:null,' 次']])+table
   +monitorNote([providers.length?'學生'+S.span+'：'+providers.map(p=>p.label+' '+p.count+' 次'+(p.failed?'（失敗 '+p.failed+'）':'')).join('、'):'',S.partDay]));
 }
 if(d.upkeep){
  const items=rows(d.upkeep.jobs).map(job=>{const [level,text]=jobState(job,now);return [level,job.label,text,'上次 '+when(job.lastAt,now)+(number(job.nextAt)!==null?' · 下次 '+when(job.nextAt,now):'')];})
   .concat(rows(d.upkeep.certs).map(c=>[number(c.daysLeft)===null?'unknown':!c.matches||c.daysLeft<7?'bad':c.daysLeft<20?'warn':'ok',c.label,number(c.daysLeft)===null?'未能讀取':c.matches?c.daysLeft+' 天後到期':'與網址不符',c.host]));
  upkeep=monitorCard('維護與備份',s.upkeep,d.upkeep.available||rows(d.upkeep.certs).length?monitorList(items):'');
 }
 if(!clients)clients=monitorCard('需要關注的聊天',{level:'info',text:'由 AI 自動標記，請先核實。'},chatConcernsMarkup(now));
 const lost=monitor.failures>=3,level=lost?'bad':levelOf(d.verdict);
 host.innerHTML=`<div class="monitor-banner level-${level}"><span class="monitor-dot" aria-hidden="true"></span><strong>${esc(lost?`連續 ${monitor.failures} 次未能取得網站狀態（${monitor.failed}），學生可能也連不上。`:d.verdict.text)}</strong></div><p class="monitor-meta"><span>更新於 ${clockTime(now)}</span>${monitor.link?`<span>${esc(monitor.link)}</span>`:''}${monitor.failed&&!lost?`<span class="monitor-stale">最近一次更新未完成（${esc(monitor.failed)}）</span>`:''}</p><div class="monitor-grid${lost?' stale':''}">${summary}${week}${trend}${server}${relay}${vercel}${database}${latency}${errors}${services}${upkeep}${clients}</div>`;
}
root.addEventListener('submit',event=>{
 if(event.target.id==='teacher-login-form'){event.preventDefault();void login(event.target);}
 if(event.target.id==='teacher-filters'){event.preventDefault();applyFilters(draftFilters());}
 if(event.target.id==='usage-filters'){event.preventDefault();void loadUsageLog();}
});
root.addEventListener('change',event=>{
 if(event.target.matches('[data-reading-filter]')){readingLog[event.target.name]=event.target.value;readingLog.data=readingLog.chat=null;void loadReadingLog();return;}
 if(event.target.name==='grade'&&event.target.form?.id==='usage-filters'){
  const poem=event.target.form.elements.poem,keep=poem.value,list=usagePoemsOf(event.target.value);
  poem.innerHTML='<option value="">全部</option>'+list.map(([v,t])=>`<option value="${v}">${esc(t)}</option>`).join('');
  poem.value=list.some(([v])=>String(v)===keep)?keep:'';return;
 }
 if(event.target.id==='student-construct'){state.constructFilter=event.target.value;state.page=0;updateStudentList();document.querySelector('#student-construct')?.focus({preventScroll:true});return;}
 if(event.target.id==='filter-grade'){
  void applyFilters({...state.filters,grade:event.target.value,poemId:'',cls:''});return;
 }
 if(event.target.id==='filter-poem'){void applyFilters({...state.filters,poemId:event.target.value,cls:''});return;}
 if(event.target.closest('#teacher-filters'))markFilterDraft();
});
root.addEventListener('input',event=>{
 if(event.target.closest('#teacher-filters'))return;
 if(event.isComposing||event.target.id!=='student-search')return;state.search=event.target.value;state.page=0;const cursor=event.target.selectionStart;updateStudentList();const input=document.querySelector('#student-search');input?.focus();try{input?.setSelectionRange(cursor,cursor);}catch{}
});
root.addEventListener('input',event=>{if(event.isComposing||event.target.id!=='reading-search')return;readingLog.q=event.target.value;const host=document.querySelector('#reading-log-body');if(host&&readingCurrent())host.innerHTML=readingBody();});
root.addEventListener('compositionend',event=>{if(event.target.id==='reading-search')event.target.dispatchEvent(new Event('input',{bubbles:true}));if(event.target.id==='student-search')event.target.dispatchEvent(new Event('input',{bubbles:true}));});
function click(event){const button=event.target.closest('button');if(!button||button.disabled)return;
 if(button.dataset.action==='close-monitor'){closeMonitor();document.querySelector('#teacher-site-monitor')?.focus();return;}
 if(button.dataset.monitorClientDays){monitor.clientDays=button.dataset.monitorClientDays==='3'?3:1;renderMonitor();document.querySelector(`[data-monitor-client-days="${monitor.clientDays}"]`)?.focus();return;}
 if(button.dataset.monitorSpan){const [card,span]=button.dataset.monitorSpan.split(':');if(!(card in monitor.spans))return;monitor.spans[card]=span==='1440'?1440:60;renderMonitor();
  document.querySelector(`[data-monitor-span="${card}:${monitor.spans[card]}"]`)?.focus();return;}
 if(button.dataset.chatReview){const id=button.dataset.chatEvent,act=button.dataset.chatReview;
  if(act==='open'){const c=rows(chatConcerns.data?.items).find(x=>x.eventId===id);chatConcerns.draft={eventId:id,question:c?.share==null||String(c.share).includes('q'),reply:String(c?.share||'').includes('r')};renderMonitor();}
  else if(act==='cancel'){chatConcerns.draft=null;renderMonitor();}
  else if(act==='share')void reviewChatConcern(id,'share');
  else if(act==='dismiss'&&confirm('確定這條不算違規？⚠ 會被清除，老師不會看到。'))void reviewChatConcern(id,'dismiss');
  return;}
 if(button.dataset.petTab){petWishes.tab=button.dataset.petTab;renderPetWishes();return;}
 if(button.dataset.petDelete){void deletePetWish(button.dataset.petDelete);return;}
 if(button.dataset.petReview){void reviewPetWish(button.dataset.petOwner,button.dataset.petReview==='decline'?'decline':'accept');return;}
 if(button.dataset.action==='pet-wishes-reload'){void loadPetWishes();return;}
 if(button.dataset.usageDays){void loadUsageLog(Number(button.dataset.usageDays));return;}
 if(button.dataset.chatStudent){void openChatStudent(button.dataset.chatStudent);return;}
 if(button.dataset.action==='usage-back'){usageBack();return;}
 if(button.dataset.readingDays){readingLog.days=Number(button.dataset.readingDays)||7;readingLog.data=readingLog.chat=null;void loadReadingLog();return;}
 if(button.dataset.readingView){readingLog.view=button.dataset.readingView==='chat'?'chat':'reading';showReadingLog();return;}
 if(button.dataset.chatTopics){openChatTopics(button.dataset.chatTopics);return;}
 if(button.dataset.readingStudent){void openReadingStudent(button.dataset.readingStudent);return;}
 if(button.dataset.action==='reading-retry'){void loadReadingLog();return;}
 if(button.dataset.action==='reading-export'){void exportReadingScores(button);return;}

 if(button.dataset.beta){openBeta(button.dataset.beta);return;}
 if(button.dataset.studentWords){void openStudentWords(button.dataset.studentWords);return;}
 if(button.dataset.action==='retry-student-words'&&state.detailStudent){void openStudentWords(state.detailStudent.researchId);return;}
 if(button.dataset.action==='more-student-words'&&state.detailStudent&&state.detailData){document.querySelector('#student-dialog-content').innerHTML=studentWordDialog(state.detailStudent,studentLearningBody(state.detailData,true));return;}
 if(button.dataset.teacherTool){const tool=button.dataset.teacherTool;if(tool==='docx')void generateAnalysis();else if(tool==='cancel-analysis')cancelAnalysis();else if(tool==='cancel-document')cancelDocument();else void exportDocument(tool);return;}
 if(button.dataset.action==='refresh'||button.dataset.action==='retry-roster'){if(state.rosterError||!state.poems.length||button.dataset.action==='retry-roster')void enterDashboard();else void loadData({force:true});}
 if(button.dataset.action==='boot')void boot();if(button.dataset.action==='logout')void logout();
 if(button.dataset.action==='reset-filters')applyFilters({grade:'',poemId:'',cls:'',from:dayOffset(-29),to:dayOffset(0),attempt:'best',activity:''});
 if(button.dataset.dateOffset!==undefined){const form=document.querySelector('#teacher-filters');form.elements.from.value=presetFrom(button.dataset.dateOffset);form.elements.to.value=dayOffset(0);markFilterDraft();}
 if(button.dataset.action==='close-dialog'){readingLog.detail?.abort();readingLog.student=null;state.detailRequest?.abort();state.detailStudent=null;state.detailData=null;dialog.close();document.querySelector('#student-dialog-content').replaceChildren();}
 if(button.dataset.page!==undefined){state.page=Math.max(0,Number(button.dataset.page)||0);updateStudentList();document.querySelector('#student-list')?.scrollIntoView({block:'start',behavior:'instant'});}
 if(button.dataset.groupGrade)applyFilters({...state.filters,grade:button.dataset.groupGrade,cls:button.dataset.groupClass||''});
}
root.addEventListener('click',click);dialog.addEventListener('click',click);
root.addEventListener('change',event=>{const part=event.target.dataset?.chatShare;if(part&&chatConcerns.draft)chatConcerns.draft[part==='reply'?'reply':'question']=event.target.checked;});
root.addEventListener('toggle',event=>{if(event.target.id==='student-list')state.studentsOpen=event.target.open;},true);
dialog.addEventListener('close',()=>{if(dialog.open)return;readingLog.detail?.abort();readingLog.student=null;state.detailRequest?.abort();state.detailStudent=null;state.detailData=null;document.querySelector('#student-dialog-content').replaceChildren();});
dialog.addEventListener('submit',event=>{if(event.target.id==='teacher-password-form'){event.preventDefault();void changePassword(event.target);}});document.querySelector('#teacher-logout').addEventListener('click',logout);
// Remove the old teacher-token persistence once; school credentials are never stored in browser storage.
try{sessionStorage.removeItem('maanshan-teacher-access');}catch{}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){void checkSession();if(monitorOpen()&&!monitor.timer)void pollMonitor();}else{clearTimeout(monitor.timer);monitor.timer=null;}});
window.addEventListener('pagehide',()=>{clearPrivate();root.replaceChildren();});window.addEventListener('pageshow',event=>{if(event.persisted)void boot();else void checkSession();});
boot();
