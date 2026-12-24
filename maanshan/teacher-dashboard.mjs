import {mountEaseActivity} from './ease-activity.mjs?v=20261224ea1';
import {BETA_FEATURES,betaBody} from './beta-features.mjs?v=20261209-trial4';
import {syllableSummary,syllablePractice} from './ease-pronunciation.mjs';
import('./font-extension.mjs?v=20261007-school46').then(module=>module.installFontExtension({families:{sans:'TeacherSans',serif:'TeacherSerif'}})).catch(()=>{});
// EASE Fund's read-only demonstration. No access to live teacher or site-admin endpoints.
const AUTH='/api/school-auth/',DEMO_DATA='/api/teacher-tools/?tool=demo-data&kind=';
const analyticsQuery=params=>DEMO_DATA+'analytics&'+params;
const teacherUser=user=>user?.role==='teacher'||(user?.role==='student'&&user?.trial===true);
const root=document.querySelector('#teacher-root'),dialog=document.querySelector('#student-dialog');
const state={
  auth:null,roster:null,data:null,poems:[],search:'',page:0,generation:0,rosterGeneration:0,
  request:null,detailRequest:null,detailStudent:null,detailData:null,studentFilter:'all',studentsOpen:false,
  filters:{grade:'4',poemId:'4',cls:'A',from:dayOffset(-29),to:dayOffset(0),attempt:'best'},
  scopeCache:new Map()
};
const rows=list=>Array.isArray(list)?list:[];
const pendingRequests=new Set();let sessionEpoch=0,sessionCheck=null;
const sessionChannel=globalThis.BroadcastChannel?new BroadcastChannel('maanshan-school-session'):null;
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
const DATE_PRESETS=[[0,'今日'],[-6,'近 7 天'],[-29,'近 30 天']];
function presetFrom(offset){return dayOffset(Number(offset));}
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
function clearPrivate(){
 sessionEpoch++;state.generation++;state.rosterGeneration=(state.rosterGeneration||0)+1;
 for(const controller of pendingRequests)controller.abort();
 pendingRequests.clear();state.scopeCache.clear();sessionCheck=null;
 state.request?.abort();state.detailRequest?.abort();state.detailStudent=state.detailData=null;
 state.data=state.roster=state.auth=null;state.search='';state.page=0;
 if(dialog.open)dialog.close();
 document.querySelector('#student-dialog-content').replaceChildren();
 document.querySelector('#teacher-identity').textContent='';
 document.querySelector('#teacher-identity').hidden=document.querySelector('#teacher-logout').hidden=true;
 root.replaceChildren();
}
function lockSession(){clearPrivate();location.replace('./');}
function validateAuth(auth){
 if(auth.enabled!==true||auth.authenticated&&(!auth.user?.id||!teacherUser(auth.user)||!auth.csrfToken))throw Error('無法確認演示帳戶');
 return auth;
}
async function checkSession(){
 if(!state.auth||sessionCheck)return sessionCheck;
 const epoch=sessionEpoch,previous=state.auth;
 sessionCheck=(async()=>{try{const next=validateAuth(await requestJSON(AUTH));if(epoch!==sessionEpoch)return;if(!next.enabled||!next.authenticated||next.user?.id!==previous.user.id||next.user?.role!==previous.user.role||next.csrfToken!==previous.csrfToken)lockSession();}catch{if(epoch===sessionEpoch)lockSession();}finally{if(epoch===sessionEpoch)sessionCheck=null;}})();
 return sessionCheck;
}
sessionChannel?.addEventListener('message',event=>{if(['signed-in','signed-out','session-changing','password-changed'].includes(event.data?.kind))lockSession();});
async function boot(){
 const epoch=sessionEpoch;
 try{
  const auth=validateAuth(await requestJSON(AUTH));
  if(epoch!==sessionEpoch)return;
  if(!auth.authenticated)return lockSession();
  state.auth=auth;
  const identity=document.querySelector('#teacher-identity');
  identity.textContent=auth.user.displayName||'演示教師';identity.hidden=false;
  document.querySelector('#teacher-logout').hidden=false;
  await enterDashboard();
 }catch(error){
  if(epoch!==sessionEpoch)return;
  if([401,403].includes(error.status))return lockSession();
  root.innerHTML='<main id="teacher-main" class="initial-state"><h1>未能載入教師後台</h1><button class="button primary" data-action="boot">再試一次</button></main>';
 }
}
async function logout(){
 try{
  await requestJSON(AUTH,{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':state.auth?.csrfToken||''},body:JSON.stringify({action:'logout'})});
  sessionChannel?.postMessage({kind:'signed-out'});lockSession();
 }catch(error){if(error.status===401)return lockSession();toast('登出尚未完成，請檢查連線後再試。');}
}
async function enterDashboard(){
 renderShell();
 const generation=++state.rosterGeneration,epoch=sessionEpoch;
 const current=()=>generation===state.rosterGeneration&&epoch===sessionEpoch;
 const host=document.querySelector('#dashboard-content');
 host.innerHTML='<div class="data-loading" role="status"><span class="loader"></span>正在整理模擬班級</div>';
 try{
  const [roster,...catalog]=await Promise.all([requestJSON(DEMO_DATA+'roster'),...['poems','poems-preview','poems-round3'].map(name=>requestJSON('./'+name+'.json'))]);
  if(!current())return;
  if(roster.demo!==true||!Array.isArray(roster.students)||!roster.students.length||!roster.students.every(person=>person.demo===true&&person.researchId.startsWith('r_demo_')))throw Error('無法確認示例名冊');
  state.roster=roster.students;
  state.poems=catalog.flatMap(part=>rows(part.poems));
  mountEaseActivity(document.querySelector('#reading-log'),{roster:state.roster,poems:state.poems});
  renderFilters();await loadData();
 }catch(error){
  if(!current())return;
  if([401,403].includes(error.status))return lockSession();
  host.innerHTML='<div class="status-strip error" role="alert">未能載入示例名冊及篇目。<button class="button" data-action="retry-roster">重新載入</button></div>';
 }
}
function betaStrip(){
 if(!teacherUser(state.auth?.user))return '';
 const card=(kind,glyph)=>`<button type="button" class="beta-card" data-beta="${kind}"><span class="beta-icon">${icon(glyph)}</span><span class="beta-text"><strong>${BETA_FEATURES[kind].title}</strong><span>${BETA_FEATURES[kind].short}</span></span><span class="beta-more">了解功能${icon('chevron')}</span></button>`;
 return `<section class="beta-strip" aria-labelledby="beta-title"><div class="beta-head"><h2 id="beta-title">新功能預告</h2><span class="beta-chip">內測中</span><p>按下卡片，了解教學應用。</p></div><div class="beta-cards">${card('dictation','camera')}${card('poetCall','phone')}</div></section>`;
}
function openBeta(kind){
 if(!BETA_FEATURES[kind])return;
 document.querySelector('#student-dialog-content').innerHTML=`<header class="dialog-header beta-dialog-header"><div><p class="eyebrow">新功能預告</p><h2 id="student-dialog-title">${BETA_FEATURES[kind].title}<span class="beta-chip">內測中</span></h2></div><button type="button" class="button icon-only" data-action="close-dialog" aria-label="關閉功能說明">×</button></header><div class="dialog-body beta-body">${betaBody(kind,{audience:'teacher'})}<div class="form-actions"><button type="button" class="button primary" data-action="close-dialog">知道了</button></div></div>`;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}

function renderShell(){
 root.innerHTML=`<main class="teacher-main workspace" id="teacher-main">
   <section class="cohort-panel" aria-labelledby="view-title">
     <div class="teacher-controls"><div id="filter-holder"></div></div>
     <div class="cohort-content">
       <div class="scope-line"><h1 id="view-title">${esc(scopeLabel())}</h1>
         <div class="scope-actions"><a class="button quiet" href="#reading-log">${icon('students')}朗讀與聊天紀錄</a><span id="sync-state" class="sync-state" role="status">學生姓名及學習紀錄均為模擬資料</span>
         <button type="button" class="button quiet" data-action="refresh" aria-label="更新示例數據">${icon('refresh')}更新</button></div>
       </div>
       <div id="dashboard-content"></div>
     </div>
   </section>
   <div id="teacher-tools" class="downloads-panel"></div>
   <section id="reading-log" class="downloads-panel ease-activity" tabindex="-1" aria-label="學生活動紀錄"></section>
   ${betaStrip()}
 </main>`;
}
function renderFilters(){
 const f=state.filters,classes=[...new Set((state.roster||[]).filter(s=>!f.grade||String(s.grade)===f.grade).map(s=>String(s.cls||'')))].filter(Boolean).sort();
 const poems=state.poems.filter(poem=>String(poem.grade)===f.grade);

 const holder=document.querySelector('#filter-holder');if(!holder)return;
 const focused=holder.contains(document.activeElement)?document.activeElement:null;
 holder.innerHTML=`<form class="filters" id="teacher-filters"><label class="field" for="filter-grade">年級<select id="filter-grade" name="grade"><option value="">選擇年級</option>${[1,2,3,4,5,6].map(g=>`<option value="${g}" ${f.grade===String(g)?'selected':''}>${g} 年級</option>`).join('')}</select></label><label class="field" for="filter-poem">古詩<select id="filter-poem" name="poemId" ${!f.grade||!poems.length?'disabled':''}><option value="">${f.grade?'選擇古詩':'先選年級'}</option>${poems.map(p=>`<option value="${p.id}" ${f.poemId===String(p.id)?'selected':''}>${esc(p.title)}</option>`).join('')}</select></label><label class="field" for="filter-class">班級<select id="filter-class" name="cls" ${scopeReady()?'':'disabled'}><option value="">${scopeReady()?'全部班級':'先選古詩'}</option>${classes.map(c=>`<option value="${esc(c)}" ${f.cls===c?'selected':''}>${esc(c)} 班</option>`).join('')}</select></label><div class="date-presets"><span class="field-label">日期</span><div role="group" aria-label="日期範圍">${DATE_PRESETS.map(([offset,label])=>`<button class="date-preset" type="button" data-date-offset="${offset}" aria-pressed="${f.from===presetFrom(offset)&&f.to===dayOffset(0)}" >${label}</button>`).join('')}</div></div>${['from','to','attempt'].map(key=>`<input type="hidden" name="${key}" value="${esc(f[key])}">`).join('')}</form>`;
 if(focused?.id)document.getElementById(focused.id)?.focus({preventScroll:true});
 else if(focused?.dataset.dateOffset!==undefined)holder.querySelector('[data-date-offset="'+focused.dataset.dateOffset+'"]')?.focus({preventScroll:true});
}
function draftFilters(){const form=document.querySelector('#teacher-filters'),next={...state.filters};if(form)for(const key of ['grade','poemId','cls','from','to','attempt'])if(form.elements[key]&&!form.elements[key].disabled)next[key]=form.elements[key].value;return next;}
function markFilterDraft(){const draft=draftFilters();if(filterKey(draft)!==filterKey(state.filters))void applyFilters(draft);}
async function applyFilters(next){if(!rangeValid(next)){const detail=document.querySelector('.filter-details');if(detail)detail.open=true;toast('請選擇有效日期（開始日期要早於或等於結束日期）。');return false;}state.filters=next;state.search='';state.studentFilter='all';state.studentsOpen=false;renderFilters();await loadData();return !!state.data;}
function selectedPoem(filters=state.filters){return state.poems.find(poem=>String(poem.grade)===String(filters.grade)&&String(poem.id)===String(filters.poemId));}
function scopeReady(filters=state.filters){return !!selectedPoem(filters);}
function scopeLabel(){const poem=selectedPoem();return state.filters.grade?`${state.filters.grade} 年級${poem?' · '+poem.title:''}${state.filters.cls?' · '+state.filters.cls+' 班':''}`:'載入示例班級';}
function rangeValid(f=state.filters){const a=new Date(f.from+'T00:00:00Z'),b=new Date(f.to+'T00:00:00Z');return /^\d{4}-\d{2}-\d{2}$/.test(f.from)&&/^\d{4}-\d{2}-\d{2}$/.test(f.to)&&Number.isFinite(a.getTime())&&Number.isFinite(b.getTime())&&a.toISOString().slice(0,10)===f.from&&b.toISOString().slice(0,10)===f.to&&b>=a&&(b-a)/86400000<400;}
async function loadData({force=false}={}){
 const generation=++state.generation;state.detailRequest?.abort();state.detailStudent=null;state.detailData=null;if(dialog.open)dialog.close();state.request?.abort();const controller=new AbortController();state.request=controller;state.data=null;state.page=0;
 const host=document.querySelector('#dashboard-content');if(!host)return;document.querySelector('#view-title').textContent=scopeLabel();
 renderTeacherTools();
 if(!scopeReady()){host.innerHTML=empty(state.filters.grade?'請選擇一首古詩':'請先選擇年級');state.request=null;renderTeacherTools();return;}
 if(!rangeValid()){host.innerHTML='<p class="status-strip error" role="alert">請選擇有效日期（開始日期要早於或等於結束日期）。</p>';return;}
 host.innerHTML='<div class="data-loading" role="status"><span class="loader" aria-hidden="true"></span><p>正在整理學習紀錄</p></div>';
 try{
  const key=filterKey(state.filters),cached=state.scopeCache.get(key);
  if(!force&&cached&&cached.expires>Date.now()){state.data=cached.data;renderDashboard();return;}
  const data=await requestJSON(analyticsQuery(selectionQuery()),{signal:controller.signal});
  if(generation!==state.generation)return;
  if(data.demo!==true||data.source!=='synthetic_demo'||!Array.isArray(data.students)||!data.students.every(row=>row.researchId?.startsWith('r_demo_'))||
    String(data.filters?.grade)!==state.filters.grade||String(data.filters?.poemId)!==state.filters.poemId||
    String(data.filters?.cls||'')!==state.filters.cls||data.filters?.from!==state.filters.from||data.filters?.to!==state.filters.to)throw Error('示例紀錄範圍不符');
  state.data=data;state.scopeCache.set(key,{data,expires:Date.now()+30000});
  if(state.scopeCache.size>8)state.scopeCache.delete(state.scopeCache.keys().next().value);
  renderDashboard();
 }catch(error){
  if(generation!==state.generation)return;
  if([401,403].includes(error.status))return lockSession();
  host.innerHTML='<div class="status-strip error" role="alert">暫時未能取得模擬紀錄。<button class="button" data-action="refresh">重試</button></div>';
 }finally{if(generation===state.generation){state.request=null;renderTeacherTools();}}
}
function selectedSummary(row){return row?.[state.filters.attempt]||row||{};}
function filteredRoster(){return (state.roster||[]).filter(s=>(!state.filters.grade||String(s.grade)===state.filters.grade)&&(!state.filters.cls||s.cls===state.filters.cls));}
function joinedStudents(){
 const analytics=state.data?.students||[],map=new Map(analytics.map(s=>[s.researchId,s]));
 const list=filteredRoster().map(person=>({...map.get(person.researchId),researchId:person.researchId,grade:person.grade,cls:person.cls,person}));
 const known=new Set(list.map(s=>s.researchId));for(const row of analytics)if(!known.has(row.researchId))list.push({...row,person:{displayName:'未連結姓名',grade:row.grade,cls:row.cls,classNo:null}});
 return list.sort((a,b)=>(a.grade||0)-(b.grade||0)||String(a.cls).localeCompare(String(b.cls))||(Number(a.person.classNo)||999)-(Number(b.person.classNo)||999)||String(a.researchId).localeCompare(String(b.researchId)));
}
function isActive(row){return number(row.nEvents)!==null&&row.nEvents>0;}
function readingMetric(summary){return summary?.byConstruct?.['reading.pronunciation']?.serverVerified||{};}
function readingScore(row){return score(readingMetric(selectedSummary(row)).meanScore);}
function recordsReady(){return state.data&&state.data.sync?.status!=='unavailable';}
function absenceReliable(){return Array.isArray(state.roster)&&recordsReady()&&['direct','current','fresh','ready','ok','synced','live','published'].includes(state.data.sync?.status);}

function studentMatches(row,filter=state.studentFilter){
 if(filter==='unstarted')return !isActive(row);
 if(filter==='unmeasured')return isActive(row)&&readingScore(row)===null;
 if(filter==='support')return readingScore(row)!==null&&scoreBand(shown(readingScore(row),1))==='low';
 return true;
}
function selectedStudents(){const term=state.search.trim().toLowerCase();return joinedStudents().filter(row=>studentMatches(row)&&(!term||[row.person.displayName,row.researchId,row.person.classNo,row.grade+row.cls,row.person.login].some(value=>String(value??'').toLowerCase().includes(term))));}

function renderDashboard(){
 if(!state.data)return;
 document.querySelector('#view-title').textContent=scopeLabel();
 document.querySelector('#dashboard-content').innerHTML=overview();
 renderTeacherTools();
}
// One calculation feeds the screen and both Office exports.
function classInsights(){
 const students=joinedStudents(),active=students.filter(isActive);
 const measured=students.filter(row=>readingScore(row)!==null),scoreMean=mean(measured.map(readingScore));
 const low=students.filter(row=>studentMatches(row,'support'));
 const unmeasured=active.length-measured.length,unstarted=students.length-active.length;
 const syllables=syllableSummary(state.data.readingCharacterAnalysis,selectedPoem());
 const focus=syllables.filter(item=>item.meanScore<80).slice(0,3);
 const summary=state.data.summary;
 const plan=focus.map(item=>syllablePractice(item.pinyin).tip);
 if(!focus.length)plan.push(syllables.length
  ?'兩人一組，輪流用普通話說一句問候語，聽辨聲調，再用自然語速重說一次。'
  :'先請學生跟讀一組普通話音節，錄音後比較聲調的高低變化。待有音節評分後，再安排重點練習。');
 if(low.length)plan.push(`有 ${low.length} 位學生的朗讀分數低於 60 分。可安排小組聽辨，先慢讀音節，再把音節帶進日常對話。`);
 if(unmeasured||unstarted)plan.push([`有 ${unmeasured} 位學生參與過但未有朗讀評分`,`${unstarted} 位學生尚未開始`].filter((_,index)=>index?unstarted:unmeasured).join('，')+'。可預留課堂時間試錄一句，檢查收音及播放效果。');
 return {students,active:active.length,measured:measured.length,scoreMean,low:low.length,unmeasured,unstarted,focus,plan,hasSyllables:!!syllables.length,
  lines:summary.nReadingLines||0,exercises:summary.nExerciseItems||0,scope:filterDescription(state.filters)};
}
function practiceMarkup(pinyin){
 const {labels,tip}=syllablePractice(pinyin);
 return `<div class="sound-parts">${labels.map(label=>`<span>${esc(label)}</span>`).join('')}</div><p>${esc(tip)}</p>`;
}
function insightMarkup(info){
 const {focus,plan}=info;
 return `<section class="lesson-guidance" aria-labelledby="lesson-guidance-title">
   <div><div class="focus-heading"><h2 id="lesson-guidance-title">${focus.length?'建議先練':'下一步教學'}</h2>${focus.length?'<p>點選音節看練法</p>':''}</div>
    <div class="focus-words">${focus.map(({pinyin,meanScore,count},i)=>`<button type="button" data-syllable="${esc(pinyin)}" aria-pressed="${i===0}" aria-controls="sound-guide" title="音節平均分 · 共 ${count} 筆評分"><b>${esc(pinyin)}</b><small><span class="sr-only">平均 </span>${characterScore(meanScore)} 分</small></button>`).join('')}</div>
   </div>
   <div class="guided-reading" id="sound-guide" aria-live="polite" aria-atomic="true">${focus.length?practiceMarkup(focus[0].pinyin):`<p>${esc(plan[0])}</p>`}</div>
  </section>`;
}
function overview(){
 const info=classInsights(),{students,active,measured,scoreMean,lines,exercises}=info;
 const cards=[
  ['參與學生',active,'共 '+students.length+' 人'],
  ['朗讀平均',scoreMean===null?'未測':shown(scoreMean,1),measured+' 人有評分'],
  ['朗讀句數',shown(lines),'含重讀句子'],
  ['作答題數',shown(exercises),'練習及遊戲']
 ].map(([title,value,note])=>`<article class="kpi"><p class="kpi-label">${title}</p><p class="kpi-value">${value}<small>${note}</small></p></article>`).join('');
 const ready=recordsReady();
 // Counted with the same displayed-value bands as the student table colours.
 const bands=students.map(row=>{const value=readingScore(row);return value===null?'none':scoreBand(shown(value,1));}),groups=[['80–100 分','high'],['60–79 分','mid'],['低於 60 分','low'],['未測','none']].map(([label,band])=>[label,bands.filter(value=>value===band).length,band]);
 const max=Math.max(1,...groups.map(([,count])=>count));
 const chart=`<section class="class-chart performance-panel" aria-labelledby="reading-chart-title"><h2 id="reading-chart-title">朗讀分布</h2><div class="score-distribution">${groups.map(([label,count,tone])=>`<div class="distribution-row"><span class="band-chip band-${tone}">${label}</span><div class="distribution-track"><span class="distribution-fill band-${tone}" style="width:${ready?count/max*100:0}%"></span></div><strong>${ready?count:'—'}<small>人</small></strong></div>`).join('')}</div><p class="chart-note">${noteParts(state.filters.attempt==='best'?'每位學生每句取最高分的一次朗讀':'','未測不計入平均分')}</p></section>`;

 return `<div class="overview-summary"><div class="kpi-grid">${cards}</div>${chart}</div>${insightMarkup(info)}${classWordAnalysis()}${studentList()}`;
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
 return `<header class="dialog-header"><div><h2 id="student-dialog-title">${esc(student.person.displayName)}</h2><p class="helper">${esc(student.grade+student.cls)} 班 · ${esc(student.person.classNo)} 號 · 模擬學生</p></div><button type="button" class="button icon-only" data-action="close-dialog" aria-label="關閉學生紀錄">×</button></header><div class="dialog-body student-words-body">${body}</div>`;
}
async function openStudentWords(researchId){
 const student=joinedStudents().find(row=>row.researchId===researchId);if(!student)return;
 state.detailRequest?.abort();const controller=new AbortController(),scope=filterKey(state.filters);state.detailRequest=controller;state.detailStudent=student;state.detailData=null;
 const content=document.querySelector('#student-dialog-content');content.innerHTML=studentWordDialog(student,'<div class="empty" role="status"><span class="loader" aria-hidden="true"></span><p>正在讀取字音紀錄</p></div>');if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
 const current=()=>!controller.signal.aborted&&state.detailStudent===student&&filterKey(state.filters)===scope&&dialog.open;
 const prepared=state.data?.studentDetails?.[researchId];
 if(prepared||absenceReliable()&&!isActive(student)){state.detailData=prepared||{};content.innerHTML=studentWordDialog(student,studentLearningBody(state.detailData));return;}

 try{
  const data=await requestJSON(analyticsQuery(selectionQuery({student:researchId,grade:student.grade,cls:student.cls})),{signal:controller.signal});if(!current())return;
  if(data.demo!==true||data.source!=='synthetic_demo'||data.filters?.student!==researchId||String(data.filters?.grade)!==String(student.grade)||String(data.filters?.poemId)!==state.filters.poemId||data.filters?.cls!==student.cls||!Array.isArray(data.students)||data.students.some(row=>row.researchId!==researchId))throw new Error('Student scope mismatch');
  state.detailData=data;content.innerHTML=studentWordDialog(student,studentLearningBody(data));
 }catch(error){if(!current())return;if(error.status===401||error.status===403){lockSession();return;}content.innerHTML=studentWordDialog(student,empty('暫時未能讀取字音紀錄')+'<button type="button" class="button" data-action="retry-student-words">再試一次</button>');}
}

function studentList(){
 const filtered=selectedStudents(),size=8,pages=Math.max(1,Math.ceil(filtered.length/size));state.page=Math.min(state.page,pages-1);const page=filtered.slice(state.page*size,(state.page+1)*size);
 const count=(row,key)=>isActive(row)?number(row[key]):absenceReliable()?0:null;
 const rows=page.map(row=>{return `<tr><td><button type="button" class="student-name student-word-link" data-student-words="${esc(row.researchId)}" aria-label="查看${esc(row.person.displayName)}的學習紀錄">${esc(row.person.displayName)}</button><p class="student-meta">${esc(row.grade+row.cls)}${row.person.classNo?' · '+esc(row.person.classNo)+' 號':''}</p></td><td class="reading-cell">${scoreMarkup(readingScore(row))}</td><td class="attempt-cell">${shown(count(row,'nExerciseItems'))}</td><td class="attempt-cell">${shown(count(row,'nReadingLines'))}</td></tr>`;}).join('');
 return `<details class="student-overview" id="student-list" ${state.studentsOpen?'open':''}><summary><span>學生概況 <small>${joinedStudents().length} 人</small></span><span class="details-chevron" aria-hidden="true">⌄</span></summary><div class="student-overview-content"><div class="student-groups" role="group" aria-label="篩選學生">${Object.entries({all:'所有學生',support:'朗讀低於 60 分',unmeasured:'已參與未評分',unstarted:'未開始'}).map(([id,label])=>`<button type="button" data-student-group="${id}" aria-pressed="${id===state.studentFilter}">${label} ${joinedStudents().filter(row=>studentMatches(row,id)).length}</button>`).join('')}</div><div class="list-toolbar"><label class="search-field"><span class="sr-only">搜尋學生</span><input type="search" id="student-search" value="${esc(state.search)}" placeholder="搜尋學生" autocomplete="off"></label>${bandLegend()}<span class="list-result">${filtered.length} 人</span></div>${rows?`<div class="table-area"><table class="student-table"><thead><tr><th scope="col">學生</th><th scope="col">朗讀</th><th scope="col" class="attempt-cell" title="練一練、詩裏玩一玩、默寫答了幾題（每輪每題算一次，跳過的不計）">做習題</th><th scope="col" class="attempt-cell" title="朗讀時送去評分的句數（每句錄音算一次）">朗讀句子</th></tr></thead><tbody>${rows}</tbody></table></div>${pages>1?`<div class="pagination"><button class="button small" data-page="${state.page-1}" ${state.page===0?'disabled':''}>上一頁</button><span>${state.page+1} / ${pages}</span><button class="button small" data-page="${state.page+1}" ${state.page+1>=pages?'disabled':''}>下一頁</button></div>`:''}`:empty('暫時沒有符合的學生')}</div></details>`;
}
function updateStudentList(){const previous=document.querySelector('#student-list');if(previous){state.studentsOpen=previous.open;previous.outerHTML=studentList();}}
function filterKey(filters){return JSON.stringify(Object.fromEntries(['grade','poemId','cls','from','to','attempt','activity'].map(key=>[key,String(filters?.[key]??(key==='attempt'?'best':''))])));}
function filterDescription(filters){return `${filters.grade} 年級 · ${selectedPoem(filters)?.title||'古詩'}${filters.cls?' · '+filters.cls+' 班':''} · ${filters.from} 至 ${filters.to}`;}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}

function renderTeacherTools(){
 const host=document.querySelector('#teacher-tools');if(!host)return;
 if(!state.data||!scopeReady()){host.replaceChildren();return;}
 host.innerHTML=`<section class="teacher-tools-bar" aria-label="下載本次示例">
  <div><h2>教研報告與數據</h2><p class="tools-hint">按所選篇目、班級及日期整理，僅包含模擬資料。</p></div>
  <div class="teacher-tools-actions">
   <button type="button" class="button" data-teacher-tool="xlsx">${icon('download')}學生明細 Excel</button>
   <button type="button" class="button primary" data-action="show-report">查看教研報告 ${icon('chevron')}</button>
  </div></section>`;
}
function reportData(){
 const info=classInsights();
 const pupils=info.students.map(row=>[row.grade,row.cls,row.person.classNo,row.person.displayName,readingScore(row),number(row.nReadingLines)??0,number(row.nExerciseItems)??0,isActive(row)?readingScore(row)===null?'已參與未評分':'已有朗讀評分':'未開始']);
 const paragraphs=[
  ['班級概況',[`共 ${info.students.length} 位學生，${info.active} 位參與學習，${info.measured} 位取得朗讀評分。合共朗讀 ${info.lines} 句，作答 ${info.exercises} 題。`+(info.scoreMean!==null?`有評分學生的朗讀平均分為 ${shown(info.scoreMean,1)} 分。`:'')]],
  ['普通話音節觀察',info.focus.length?info.focus.map(item=>`${item.pinyin}（${syllablePractice(item.pinyin).labels.join('、')}）平均 ${characterScore(item.meanScore)} 分，共 ${item.count} 筆評分。`):[info.hasSyllables?'有紀錄的音節平均分均達 80 分。':'暫未有足夠的音節評分。']],
  ['下次課堂建議',info.plan],
  ['統計方法',['每位學生每句取最高分的一次朗讀，再按學生計算平均分。未評分者不計入平均分。朗讀句數包括重讀。','拼音和聲調相同的音節合併計算，每個有評分的位置各計一筆。列出平均低於 80 分的音節中分數最低的三項，少於三項則全部列出。聲母、韻母及聲調提示供練習參考，未作分項評分。']]
 ];
 return {scope:info.scope,paragraphs,pupils};
}
function showReport(){
 if(!state.data)return;
 const report=reportData();
 const host=document.querySelector('#student-dialog-content');
 host.innerHTML=`<header class="dialog-header"><div><h2 id="student-dialog-title">教研報告</h2><p class="helper">示例 · ${esc(report.scope)}</p></div>
  <button type="button" class="button icon-only" data-action="close-dialog" aria-label="關閉教研報告">×</button></header>
  <div class="dialog-body demo-report"><p class="demo-label">按模擬學習紀錄自動整理</p>
   ${report.paragraphs.map(([title,parts])=>`<section><h3>${esc(title)}</h3>${parts.map(part=>`<p>${esc(part)}</p>`).join('')}</section>`).join('')}
   <button class="button primary" type="button" data-teacher-tool="docx">${icon('download')}下載 Word 報告</button>
  </div>`;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
async function exportFile(button){
 const generation=state.generation,kind=button.dataset.teacherTool;
 if(!state.data||!['xlsx','docx'].includes(kind))return;
 const data=reportData(),name=kind==='xlsx'?'學生明細':'教研報告';
 const label=button.innerHTML;button.disabled=true;button.textContent='正在準備檔案…';
 try{
  const {makeFile}=await import('./ease-teacher-files.mjs?v=20261224intro1');
  const blob=await makeFile(kind,data);
  if(generation===state.generation&&button.isConnected)download(blob,`模擬數據_${name}_${selectedPoem().title}_${state.filters.grade}${state.filters.cls}_${state.filters.to}.${kind}`);
 }catch{
  button.parentElement.querySelector('.export-error')?.remove();
  button.insertAdjacentHTML('afterend','<p role="alert" class="export-error">未能下載，請檢查連線後重試。</p>');
 }finally{button.innerHTML=label;button.disabled=false;}
}
root.addEventListener('submit',event=>{
 if(event.target.id==='teacher-filters'){event.preventDefault();void applyFilters(draftFilters());}
});
root.addEventListener('change',event=>{
 if(event.target.id==='filter-grade'){
  const grade=event.target.value;
  const poem=state.poems.find(p=>String(p.grade)===grade);
  void applyFilters({...state.filters,grade,poemId:poem?String(poem.id):'',cls:grade?'A':''});return;
 }
 if(event.target.id==='filter-poem'){void applyFilters({...state.filters,poemId:event.target.value});return;}
 if(event.target.closest('#teacher-filters'))markFilterDraft();
});
root.addEventListener('input',event=>{
 if(event.target.closest('#teacher-filters'))return;
 if(event.isComposing||event.target.id!=='student-search')return;state.search=event.target.value;state.page=0;const cursor=event.target.selectionStart;updateStudentList();const input=document.querySelector('#student-search');input?.focus();try{input?.setSelectionRange(cursor,cursor);}catch{}
});

root.addEventListener('compositionend',event=>{if(event.target.id==='student-search')event.target.dispatchEvent(new Event('input',{bubbles:true}));});
function click(event){
 const button=event.target.closest('button');if(!button||button.disabled)return;
 if(button.dataset.syllable){
  for(const item of button.parentElement.querySelectorAll('[data-syllable]'))item.setAttribute('aria-pressed',String(item===button));
  document.querySelector('#sound-guide').innerHTML=practiceMarkup(button.dataset.syllable);return;
 }
 if(button.dataset.studentGroup){
  state.studentFilter=button.dataset.studentGroup;state.page=0;state.search='';updateStudentList();
  document.querySelector('.student-groups [aria-pressed="true"]')?.focus({preventScroll:true});return;
 }
 if(button.dataset.action==='open-list'){
  const list=document.querySelector('#student-list');if(!list)return;
  state.studentsOpen=list.open=true;list.querySelector('summary').focus({preventScroll:true});list.scrollIntoView({block:'start'});return;
 }
 if(button.dataset.action==='show-report'){showReport();return;}
 if(button.dataset.teacherTool){void exportFile(button);return;}
 if(button.dataset.beta){openBeta(button.dataset.beta);return;}
 if(button.dataset.studentWords){void openStudentWords(button.dataset.studentWords);return;}
 if(button.dataset.action==='retry-student-words'&&state.detailStudent){void openStudentWords(state.detailStudent.researchId);return;}
 if(button.dataset.action==='more-student-words'&&state.detailStudent&&state.detailData){document.querySelector('#student-dialog-content').innerHTML=studentWordDialog(state.detailStudent,studentLearningBody(state.detailData,true));return;}
 if(button.dataset.action==='refresh'||button.dataset.action==='retry-roster'){if(!state.poems.length||button.dataset.action==='retry-roster')void enterDashboard();else void loadData({force:true});}
 if(button.dataset.action==='boot')void boot();if(button.dataset.action==='logout')void logout();
 if(button.dataset.dateOffset!==undefined){const form=document.querySelector('#teacher-filters');form.elements.from.value=presetFrom(button.dataset.dateOffset);form.elements.to.value=dayOffset(0);markFilterDraft();}
 if(button.dataset.action==='close-dialog'){state.detailRequest?.abort();state.detailStudent=null;state.detailData=null;dialog.close();document.querySelector('#student-dialog-content').replaceChildren();}
 if(button.dataset.page!==undefined){state.page=Math.max(0,Number(button.dataset.page)||0);updateStudentList();document.querySelector('#student-list')?.scrollIntoView({block:'start',behavior:'instant'});}
}
root.addEventListener('click',click);dialog.addEventListener('click',click);
root.addEventListener('toggle',event=>{if(event.target.id==='student-list')state.studentsOpen=event.target.open;},true);
dialog.addEventListener('close',()=>{if(dialog.open)return;state.detailRequest?.abort();state.detailStudent=null;state.detailData=null;document.querySelector('#student-dialog-content').replaceChildren();});

document.querySelector('#teacher-brand').addEventListener('click',event=>{
 const host=document.querySelector('#student-dialog-content');
 host.innerHTML='<header class="dialog-header"><h2 id="student-dialog-title">資助及支持</h2><button type="button" class="button icon-only" data-action="close-dialog" aria-label="關閉機構資料">×</button></header><div class="dialog-body partner-info"></div>';
 host.querySelector('.partner-info').append(event.currentTarget.querySelector('.teacher-partners').cloneNode(true));
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
});
document.querySelector('#teacher-logout').addEventListener('click',logout);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')void checkSession();});
window.addEventListener('pagehide',clearPrivate);
window.addEventListener('pageshow',event=>{if(event.persisted)void boot();});
void boot();
