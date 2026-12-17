import {imageAsset} from './media-images.mjs?v=20261007-school46';
import {manageAnimationSource} from './animation-source.mjs?v=20261005-school41';
import {escapeHTML as esc, clamp, mapAssessment, mergeAssessments, migrateReadingState, readingProgress, createSyncQueue} from './core.mjs?v=20261217-readfix1';
import {mountStage, getScenePreview, preloadScene, addScenePreviews} from './scene-stage.mjs?v=20261007-school46';
import {configurePronunciation, getPronunciationPractice, syllableParts, toneName} from './pronunciation.mjs?v=20260929-parts1';
import {getWordAudioURL} from './word-audio.mjs?v=20261116-r3l';
import {ROUND3_PRACTICE_CLIP_FILES} from './media/round3-tts-20261030/index.mjs?v=20261116-r3l';
import {getSpeechAudioURL, speechChunks} from './speech-audio.mjs?v=20261116-r3l';
import {getRecitationAudioURL,getRecitationSequence} from './recitation-audio.mjs?v=20261111-r3i';
import {schoolTtsURL,schoolTtsRemote} from './school-audio-url.mjs?v=20260930-school29';
import {mountShishi} from './shishi.mjs?v=20261007-school46';
import {openSelfCheck, selfCheckClauses} from './self-check.mjs?v=20261016-school69d';
import {mountWeeklyReport} from './weekly-report.mjs?v=20261029-school74';
import {mountPetGarden} from './pet-garden.mjs?v=20261217-readfix1';
import {openPoetCallPreview} from './poet-call-preview.mjs?v=20261209-trial4';
import {mountLibraryShishi} from './library-shishi.mjs?v=20261007-school46';
import {mountTeacherLearningReset} from './teacher-learning-reset.mjs?v=20261121-pet5';
import {mountPoemSwipe} from './poem-swipe.mjs?v=20260921-school9';
import {mountLessonMap} from './lesson-map.mjs?v=20261217-readfix1';
import {CHALLENGE_SETS} from './challenge-data.mjs?v=20261116-r3l';
import {challengeSummary,practiceRecordSummary,mergeChallengeRecords} from './challenge-state.mjs?v=20261116-r3l';
import {compactLearningSnapshot,mergeWarmup,mergeStudy} from './learning-snapshot.mjs?v=20261029-school74';
import {noteAttempt,noteScore,demoArm,demoWaits,pinyinArm} from './study-design.mjs?v=20261029-school74';
import {PRACTICE_GAMES,clipMarkup} from './practice-games-data.mjs?v=20261116-r3l';
import {encodeRecording, compactRecording, prepareAssessmentPayload, submitAssessment, submitSpeech, recordingErrorMessage, micDeniedHelp, micNeedsReload, unsupportedHelp, prewarmAssessment} from './recording-audio.mjs?v=20261217-readfix1';
import {createRecordingLibrary} from './recording-library.mjs?v=20261116-r3k';
import {requestJSON, requestChat} from './network.mjs?v=20261016-school69e';
import {schoolState, schoolFetch, logoutSchoolSession, loadSchoolProgress, onSchoolSessionInvalid, onSchoolLearningReset, invalidateSchoolSession} from './school-session.mjs?v=20261016-school69e';
import {schoolSession} from './bootstrap.mjs?v=20261217-readfix1';
import {createResearchTracker, attachResearchLifecycle, researchErrorCode, researchErrorContext, AUDIO_TRIGGERS} from './research-client.mjs?v=20261217-readfix1';
import {createAnswerOutbox} from './answer-outbox.mjs?v=20261116-r3k';
import {loadCurriculum,loadPreviewCurriculum,loadRound3Curriculum,round3PoemIds,round3Site} from './curriculum-data.mjs?v=20261116-r3k';
import {getPoetSuggestions, matchPoetPreset} from './poet-presets.mjs?v=20261005-school40';
import {audioCandidates} from './audio-source.mjs?v=20261005-school40';
import {rememberRoute,orderRoutes} from './media-route.mjs?v=20260923-school23';
import {packView, onPackChange, resumeResourcePack, togglePack} from './resource-pack.mjs?v=20261009-school52';

const $ = (selector, root = document) => root.querySelector(selector);
const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`;
const icons = () => window.lucide?.createIcons();
const video = $('#recital-video');
const app = $('#app');
const school = await schoolSession;
// Login may be invalidated while the learning modules are downloading.
// Do not restore a previous pupil's storage or queues after that happens.
if (schoolState() !== school || school.enabled && (!school.authenticated || !['student','teacher'].includes(school.user?.role))) throw new Error('School session changed during startup');
const accountSuffix = school.enabled ? ':' + school.user.id : '';
const isTeacher = school.enabled && school.user?.role === 'teacher';
const allGrades = school.enabled && (isTeacher || school.user?.learningScope === 'all-grades');
const collectResearch = school.enabled && !isTeacher && school.user?.researchEnabled !== false;
const learningEpoch = isTeacher ? (school.learningEpoch || 'initial') : school.enabled && /^[a-f0-9]{32}$/.test(school.learningEpoch || '') ? school.learningEpoch : null;
// Student resets select a fresh namespace. Keep all old progress and unsent
// queues on the device, rather than erasing or replaying them into this batch.
const learningSuffix = accountSuffix + (!isTeacher && learningEpoch ? ':' + learningEpoch : '');
const STORE = 'maanshan-learning-v2' + learningSuffix;
const PROFILE = 'ms_student_info' + accountSuffix;
const STUDENT_GRADE = 'ms_student_grade' + accountSuffix;
const REPORT_VERSION = 'grade-v4-compact';
const PENDING = 'ms_pending_sync' + learningSuffix;
const LEARNING_EPOCH = 'ms_learning_epoch' + accountSuffix;
let memoryStore = {};
function readStorage(key, fallback) { if(Object.hasOwn(memoryStore,key))return memoryStore[key];try { const value=JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } }
function writeStorage(key, value) { try { localStorage.setItem(key,JSON.stringify(value)); delete memoryStore[key]; return true; } catch { memoryStore[key]=value; queueMicrotask(()=>toast('此裝置的儲存空間不足，請保留本頁。')); return false; } }
if(isTeacher){
  if(readStorage(LEARNING_EPOCH,'initial')!==learningEpoch){writeStorage(STORE,{});writeStorage(PENDING,[]);}
  writeStorage(LEARNING_EPOCH,learningEpoch);
}else if(school.enabled)writeStorage(LEARNING_EPOCH,learningEpoch||'initial');
let saved = readStorage(STORE, {});
if (!saved || Array.isArray(saved) || typeof saved !== 'object') saved={};
let profile=school.enabled ? {id:school.user.id,name:school.user.displayName,grade:school.user.grade,cls:school.user.cls} : readStorage(PROFILE,null);
let researchState=null,answerState=null,recordingState={pending:0,held:0,volatile:0,syncing:false};
function recordSyncStatus(kind,status,state){
  if(kind==='events')researchState=state;else answerState=state;
  if(status==='learning_reset')reloadLearning();
  if(status==='session_changed')invalidateSchoolSession();
  renderRecordSyncStatus();
}
// Invisible research detail (school48): enums and bounded numbers only, never a visible or behavioural change.
// Pending PI/ethics confirmation: how many school accounts have used this browser (1-10), for shared iPads.
const SHARED_DEVICE_SIGNAL=true;
function researchExtra(build){try{const value=build();return value&&typeof value==='object'?value:{};}catch{return {};}}
function researchStartFields(){
  try{
    const media=query=>{try{return window.matchMedia?.(query)?.matches===true;}catch{return false;}};
    const short=Math.min(window.innerWidth,window.innerHeight),type=performance.getEntriesByType?.('navigation')?.[0]?.type;
    let accounts=0;
    if(school.enabled&&SHARED_DEVICE_SIGNAL){try{for(let i=0;i<localStorage.length;i++)if(localStorage.key(i)?.startsWith('ms_learning_epoch:'))accounts++;}catch{accounts=0;}}
    return {metrics:{latencyMs:Math.min(600000,Math.max(0,Math.round(performance.now())))},
      context:{pointer:media('(pointer: coarse)')?'coarse':media('(pointer: fine)')?'fine':'none',
        ...(Number.isFinite(short)?{viewport:short<480?'small':short<900?'medium':'large'}:{}),
        ...(typeof type==='string'?{pageLoad:{navigate:'navigate',reload:'reload',back_forward:'back-forward',prerender:'prerender'}[type]||'other'}:{}),
        ...(accounts>=1?{deviceAccounts:Math.min(10,accounts)}:{})}};
  }catch{return {};}
}
// Time from an item being shown to its answer, for activities that do not measure it themselves.
const presentedAt=new Map();
function timedResearch(type,fields){
  try{
    const key=(fields?.attemptId||'')+'|'+fields?.itemId;
    if(type==='item_presented'){presentedAt.delete(key);presentedAt.set(key,performance.now());if(presentedAt.size>200)presentedAt.delete(presentedAt.keys().next().value);}
    else if(type==='answer_submitted'&&fields.metrics===undefined&&presentedAt.has(key))return {...fields,metrics:{elapsedMs:Math.min(21600000,Math.max(0,Math.round(performance.now()-presentedAt.get(key))))}};
  }catch{}
  return fields;
}
const research=createResearchTracker({enabled:collectResearch,actorId:school.user?.id,csrfToken:school.csrfToken,learningEpoch,onStatus:(status,state)=>recordSyncStatus('events',status,state),startFields:()=>{try{return researchStartFields();}catch{return {};}}});
const answerOutbox=createAnswerOutbox({enabled:collectResearch,actorId:school.user?.id,csrfToken:school.csrfToken,learningEpoch,onStatus:(status,state)=>recordSyncStatus('answers',status,state)});
if(collectResearch)attachResearchLifecycle(research);
if(school.enabled){
  const answerTimer=setInterval(()=>{void answerOutbox.flush();void sync.flush();},15000);
  window.addEventListener('online',()=>void answerOutbox.flush({force:true}));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')void answerOutbox.flush({keepalive:true});else void answerOutbox.flush();});
  window.addEventListener('pagehide',()=>void answerOutbox.flush({keepalive:true}));
  onSchoolSessionInvalid(()=>{clearInterval(answerTimer);answerOutbox.stop();});
}
let poems=[], poem=null, view='record', routeVersion=0, showPinyin=true, sessionLocked=false, challengeTarget=null;
// school74 study (study-design.mjs): pupils only. pinyinChoice is the pupil's own last choice,
// which lines outside the pinyin-fading comparison keep.
const studyUser=school.enabled&&!isTeacher?school.user.id:null;
let pinyinChoice=true;
const studyContext=(p,index)=>studyUser?{demoArm:demoArm(studyUser,p,index),pinyinArm:pinyinArm(state(p),studyUser,p,index)}:{};
const demoWaitsNow=(p,index)=>!!studyUser&&demoWaits(state(p),studyUser,p,index);
let transientAudio=null, transientUrl=null, speechVersion=0, toastTimer=null;
let currentLine=0, recorder=null, stream=null, recordContext=null, recordTimer=null, recordStarted=0, recordBusy=false, recordingVersion=0, micDenied='', recordUnsupported=false;
let recordStep='read', recordWordIndex=0;
let recordCards={id:'',seen:0,open:false,timer:0},cardsShown=new Map(),cardDrag=null,cardClickBlock=0;
let reportGeneration=0;
let chatBusy=false,chatVoice=null,chatVoiceInserted=false,recordStopReason='manual';
let sceneStage=null, exploration=null, activeSpeechButton=null, finishTransient=null;
// Every clip plays on one <audio>: iPad Safari lets an element play without a tap once a tap has started it,
// so the line a game reads when a piece is dropped (a drag is not a tap there) still plays. A silent clip
// started by the first tap unlocks it; taps that open the microphone are left alone.
const sharedAudio=new Audio(),SILENT_CLIP='data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
let audioUnlocked=false;
function unlockAudio(event){
  if(audioUnlocked||transientAudio||stream||recordBusy||event.target?.closest?.('[data-action="record-start"],[data-action="chat-voice"],[data-pet-voice]'))return;
  sharedAudio.src=SILENT_CLIP;
  sharedAudio.play().then(()=>{audioUnlocked=true;if(!transientAudio&&sharedAudio.src===SILENT_CLIP)sharedAudio.pause();}).catch(()=>{});
}
for(const type of ['touchend','click','keydown'])document.addEventListener(type,unlockAudio,{capture:true,passive:true});
// A two-finger pinch while playing a game or writing zoomed the whole page on iPad (also when one finger lands
// beside the game box or the writing square). Safari reports pinches as gesture events; reading pages still zoom.
const noPagePinch=event=>{if(document.querySelector('.workspace.view-quiz,.workspace.view-write'))event.preventDefault();};
for(const type of ['gesturestart','gesturechange'])document.addEventListener(type,noPagePinch,{passive:false});
let shishi=null,libraryShishi=null,teacherReset=null,challenge=null,lessonMap=null,poemSwipe=null;
let animationPlayer=null,disposeAnimation=null;
let activityLoad=0;
let practiceIndex=0, reportTab='advice', reportLine=0, practiceMode='sound';
const TTS_VOICE=403001;
const TTS_SPEED=-.25;
const TTS_PRONUNCIATION='edb-20260921-natural1-yunxiaohe';
const speechCache=new Map(), speechPending=new Map(), speechFailureUntil=new Map(), staticAudioFailures=new Map();
// Signed speech URL -> the same phrase's public COS copy, when the origin reports one.
const publishedSpeech=new Map();
const STATIC_AUDIO_RETRY_MS=60000;
let ttsUnavailableUntil=0,ttsSuccessVersion=0,ttsFailures=0;
const requests=new Set();
// Paid pronunciation scoring outlives navigation; only logout/session loss aborts it.
// Each controller maps to an abort that first records it for research (logout).
const scoringRequests=new Map();
const recordings=createRecordingLibrary({enabled:school.enabled,actorId:school.user?.id,learningEpoch,fetch:schoolFetch,
  canUse:()=>!sessionLocked&&(!school.enabled||schoolState().user?.id===school.user.id),preparePayload:prepareAssessmentPayload,
  onEpochChanged:()=>reloadLearning(),onStorageError:()=>toast('錄音正在同步，請稍後再關閉本頁。'),
  onChange:status=>{
    recordingState=status;
    renderRecordSyncStatus();
    if(!poem)return;
    document.querySelectorAll('#view [data-action="replay"]').forEach(button=>{if(recordings.has(poem.id+'-'+Number(button.dataset.value))){button.disabled=false;button.removeAttribute('title');}});
  }});
const pendingRecordings=new Map();
let recordResearch=null, speechResearchItem=null, speechResearchContext=null, presentedReadingItem=null;
const sync=createSyncQueue({
  read:()=>{if(sessionLocked)return [];const list=readStorage(PENDING,[]);return Array.isArray(list)?list:[];},
  write:value=>{if(sessionLocked)return false;const stored=writeStorage(PENDING,value);renderRecordSyncStatus();return stored;},
  send:async item=>{
    const response=await schoolFetch('/api/maanshan-save/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item),signal:AbortSignal.timeout(30000)});
    if(response.status===409&&(await response.clone().json().catch(()=>null))?.code==='LEARNING_RESET')reloadLearning();
    return response;
  }
});
const titleOf=p=>p.id===5 ? '歸園田居·其三' : p.title;
const lineLabel=index=>'第'+(['一','二','三','四','五','六','七','八'][index]||String(index+1))+'句';
const asset=(name,p=poem)=>imageAsset(`media/${p.slug}/${name}`);
// 試用帳號 (trial accounts) get the synthetic teacher backend (made-up pupils only).
const isTrial = school.enabled && school.user?.trial === true;
const teacherEntry = () => isTeacher ? '<a class="teacher-entry" href="teacher.html">教師後台</a>' : isTrial ? '<a class="teacher-entry" href="teacher-demo.html">教師後台</a>' : '';
if(isTeacher||isTrial){$('#profile-open').insertAdjacentHTML('beforebegin',teacherEntry());}
// 上週學習報告: the bell beside the name, for pupils, teachers and demo accounts (weekly-report.mjs).
if(school.enabled)mountWeeklyReport({anchor:$('#profile-open'),userId:school.user.id,studentName:school.user.displayName||'同學',load:()=>schoolFetch('/api/school-auth/?action=weekly-report').then(r=>r.ok?r.json():null).then(d=>d?.reports),
  // 下週挑戰句 opens that line in 朗讀 (route() picks challengeTarget up).
  onChallenge:({slug,lineIndex})=>{if(!poems.some(p=>p.slug===slug))return;challengeTarget={slug,lineIndex};const hash='#'+slug+'/record';if(location.hash===hash)route();else location.hash=hash;}});
// Poetry pets: the head button after the school name (pet-garden.mjs). ?pet-view=<owner> is 網站後台's
// 看學生畫面: Jasper watches that reader's pet page, read only.
const petView=school.user?.siteAdmin===true?new URLSearchParams(location.search).get('pet-view')||'':'';
if(school.enabled)mountPetGarden({anchor:$('.school-title'),fetch:schoolFetch,onOpen:()=>{stopMedia();cancelRecording();},spectate:petView,
  openPoem:id=>{const p=poems.find(item=>item.id===id);if(!p)return;const hash='#'+p.slug+'/record';if(location.hash===hash)route();else location.hash=hash;}});
const poemMotif=(p=poem)=>'media/poetry-motifs/'+['goose','boat','mountain','moon','sprout','swallow','snow','rooster','beans','oriole','shoe','cup','petals','dragonfly','flower','bell','hammer','footprints','rice','needle','orange','plum','dew','book'][p.id-1]+'.svg';
// Only poems with prepared AR scenes offer the exploration activity.
const hasExplore=(p=poem)=>p.grade>=4&&p.explore!==false;
const hasAnimation=(p=poem)=>p.round!==3||!!p.animation?.src;
const link=(v='record',p=poem)=>`#${p.slug}/${v}`;
const state=p=>{
  const old=saved[p.id];
  if (!old || typeof old!=='object' || Array.isArray(old)) saved[p.id]={};
  const s=saved[p.id];
  if (!Array.isArray(s.reading)) s.reading=Array(p.lines.length).fill(null);
  if (!Array.isArray(s.writing)) s.writing=[];
  if (!Array.isArray(s.chat)) s.chat=[];
  if (!Array.isArray(s.quiz)) s.quiz=[];
  if (!s.quizGames || typeof s.quizGames !== 'object' || Array.isArray(s.quizGames)) s.quizGames={};
  if (migrateReadingState(s,p)) writeStorage(STORE,saved);
  return s;
};
const persist=()=>!sessionLocked&&writeStorage(STORE,saved);
// Every line read at least once and the practice finished at least once: the poem card gets its seal.
function poemStudied(p){
  const s=state(p),{current,best}=practiceSnapshot(p);
  return readingProgress(s,p).completed>=p.lines.length&&(best.completed||current.completed);
}
const POEM_SEALS='鵝舟山月豆雨雪雞萁鷺履客曉荷衣鐘灰學禾線橘梅葵讀';
function poemSealHTML(p){
  const mark=POEM_SEALS[p.id-1];
  return mark&&poemStudied(p)?'<span class="poem-seal" role="img" aria-label="'+esc(titleOf(p))+'：句子讀完、練習做完"><span>'+mark+'</span></span>':'';
}
function practiceSnapshot(p=poem){
  const stored=state(p).challenge,set=CHALLENGE_SETS[p.slug],current=challengeSummary(stored,set);
  return {current,assessment:practiceRecordSummary(stored,set),best:practiceRecordSummary(stored,set,{which:'best'}),pending:stored?.reviewPending?.length||0};
}
const validGrade=value=>Number.isInteger(Number(value))&&Number(value)>=1&&Number(value)<=6;
function studentGrade(p=poem){
  if(allGrades && p)return p.grade;
  const preferred=profile?.grade??readStorage(STUDENT_GRADE,null);
  return validGrade(preferred)?Number(preferred):p.grade;
}
function currentReport(p=poem){
  const s=state(p);
  return s.reportVersion===REPORT_VERSION&&s.reportStudentGrade===studentGrade(p)&&typeof s.report==='string'?s.report:'';
}
function changeStudentGrade(grade){
  if(school.enabled)return;
  if(!validGrade(grade))return;
  writeStorage(STUDENT_GRADE,Number(grade));
  if(profile){profile={...profile,grade:Number(grade)};writeStorage(PROFILE,profile);}
  reportGeneration++;
  if(poem&&view==='report')renderReport();
}
function queueSection(section,payload,p=poem) {
  if(sessionLocked)return;
  persist();
  if (!profile?.id || !profile.name || (!allGrades && (!profile.grade || !profile.cls))) return;
  sync.add({syncId:crypto.randomUUID(),studentId:profile.id,name:profile.name,grade:allGrades?p.grade:Number(profile.grade),cls:allGrades?'T':profile.cls,poemId:p.id,section,payload,queuedAt:Date.now(),...(learningEpoch?{learningEpoch}:{})});
  sync.flush();
}
// A pupil's chat follows them to another device. Each save carries the whole recent conversation, so a lost one is
// replaced by the next; it skips the sync queue, where an older server refusing the chat section would block progress.
function saveChat(p=poem) {
  if(!school.enabled||sessionLocked||!profile?.id||!profile.name||(!allGrades&&(!profile.grade||!profile.cls)))return;
  const s=state(p);s.chatUpdatedAt=Date.now();persist();
  const payload={messages:s.chat.slice(-30).map(({role,content})=>({role,content})),updatedAt:s.chatUpdatedAt};
  void schoolFetch('/api/maanshan-save/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({syncId:crypto.randomUUID(),studentId:profile.id,name:profile.name,grade:allGrades?p.grade:Number(profile.grade),cls:allGrades?'T':profile.cls,poemId:p.id,section:'chat',payload,...(learningEpoch?{learningEpoch}:{})}),signal:AbortSignal.timeout(30000)}).catch(()=>{});
}
function queueReading(p=poem,extra={}) {
  const s=state(p),result=poemAssessment(p),groups={};
  const practice=practiceSnapshot(p),challengeResult=practice.assessment;
  challengeResult.answers?.forEach(answer=>{if(answer.type==='sound'&&answer.status!=='skipped'){(groups['聽辨：'+answer.focus]??=[]).push(answer.status==='correct'?100:0);}});
  const phonics=Object.fromEntries(Object.entries(groups).map(([label,scores])=>[label,Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)]));
  queueSection('reading',{...extra,...(result?{totalScore:result.total_score}:{}),linesCompleted:s.reading.filter(Boolean).length,words:result?.words||[],phonics,challenge:challengeResult,...(school.enabled?{learningState:compactLearningSnapshot(s)}:{}),...(practice.current.mode==='review'?{challengeReview:practice.current}:{}),updatedAt:new Date().toISOString()},p);
}
function toast(text) { clearTimeout(toastTimer);$('#toast').textContent=text;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3800); }
function stopTransient() {
  speechVersion++;speechResearchItem=null;speechResearchContext=null;
  if(transientAudio){transientAudio.pause();transientAudio.onended=null;transientAudio.onerror=null;}
  finishTransient?.(false);finishTransient=null;transientAudio=null;
  if(transientUrl)URL.revokeObjectURL(transientUrl);transientUrl=null;
  if(activeSpeechButton){delete activeSpeechButton.dataset.audioState;activeSpeechButton.removeAttribute('aria-busy');activeSpeechButton.setAttribute('aria-pressed',String(activeSpeechButton.dataset.action==='practice-word'&&activeSpeechButton.classList.contains('selected')));}
  activeSpeechButton=null;
}
function speechState(button,status) {
  if(!button)return;
  button.dataset.audioState=status;button.setAttribute('aria-busy',String(status==='loading'));button.setAttribute('aria-pressed','true');
}
function xmlText(value){return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');}
function pinyinNumbered(value){
  const marks=['āēīōūǖ','áéíóúǘ','ǎěǐǒǔǚ','àèìòùǜ'];
  let tone=5;for(let i=0;i<marks.length;i++)if(Array.from(value).some(char=>marks[i].includes(char)))tone=i+1;
  return value.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g,'').normalize('NFC').replace(/ü/g,'v')+tone;
}
function phonemeMarkup(char,pinyin){return '<phoneme alphabet="py" ph="'+pinyinNumbered(pinyin)+'">'+xmlText(char)+'</phoneme>';}
function lineMarkup(line,text){
  const phrase=String(text),characters=Array.from(String(line?.text||'')).filter(char=>/\p{Script=Han}/u.test(char));
  let cursor=0;
  const parts=[];
  for(const char of phrase){
    if(!/\p{Script=Han}/u.test(char)){parts.push({text:char});continue;}
    const index=characters.indexOf(char,cursor),p=line?.pinyin?.[index];
    parts.push({char,reading:p?pinyinNumbered(p):null});
    cursor=index>=0?index+1:cursor+1;
  }
  // A third tone before another third tone is spoken rising (小雨 xiáo yǔ); the page keeps the book tones.
  parts.forEach((part,i)=>{if(part.reading?.endsWith('3')&&parts[i+1]?.reading?.endsWith('3'))part.reading=part.reading.slice(0,-1)+'2';});
  return '<speak>'+parts.map(part=>part.char===undefined?xmlText(part.text):part.reading?'<phoneme alphabet="py" ph="'+part.reading+'">'+xmlText(part.char)+'</phoneme>':xmlText(part.char)).join('')+'</speak>';
}
function wordMarkup(char,pinyin){return '<speak>'+phonemeMarkup(char,pinyin)+'</speak>';}
function challengeMarkup(target){
  if(!target.text)return wordMarkup(target.char,target.pinyin);
  const readings=new Map((target.parts||[]).map(item=>[item.char,item.pinyin]));
  if(target.char&&target.pinyin)readings.set(target.char,target.pinyin);
  return '<speak>'+Array.from(target.text,char=>readings.has(char)?phonemeMarkup(char,readings.get(char)):xmlText(char)).join('')+'</speak>';
}
function speechKey(text,markup,voice=TTS_VOICE){return voice+':'+(markup?'ssml:':'plain:')+String(text);}
async function speechSource(text,{markup=null,voice=TTS_VOICE,purpose}={}) {
  const requestText=markup||String(text),key=speechKey(requestText,markup,voice);
  if(speechCache.has(key))return speechCache.get(key);
  if(speechPending.has(key))return speechPending.get(key);
  const failedUntil=speechFailureUntil.get(key);
  if(failedUntil>Date.now())throw new Error('TTS phrase temporarily unavailable');
  if(failedUntil)speechFailureUntil.delete(key);
  if(Date.now()<ttsUnavailableUntil)throw new Error('TTS temporarily unavailable');
  const pending=(async()=>{
    const successVersion=ttsSuccessVersion;
    try{
      const response=await schoolFetch('/api/tts/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:requestText,voice,speed:TTS_SPEED,pronunciationVersion:TTS_PRONUNCIATION,delivery:'url',allowSSML:Boolean(markup),...(purpose?{purpose}:{})}),signal:AbortSignal.timeout(20000)});
      if(!response.ok){const error=new Error('TTS');error.status=response.status;throw error;}
      let source;
      const type=response.headers.get('content-type')||'';
      if(type.startsWith('application/json')){
        const result=await response.json();
        source=schoolTtsURL(result.url);
        const remote=schoolTtsRemote(result.remote,source);
        if(remote){if(publishedSpeech.size>=80)publishedSpeech.delete(publishedSpeech.keys().next().value);publishedSpeech.set(source,remote);}
      }else if(type.startsWith('audio/')){
        source=await response.blob();
        if(!source.size)throw new Error('empty audio');
      }else throw new Error('TTS response');
      if(speechCache.size>=80)speechCache.delete(speechCache.keys().next().value);
      speechCache.set(key,source);
      speechFailureUntil.delete(key);
      ttsUnavailableUntil=0;ttsFailures=0;
      ttsSuccessVersion++;
      return source;
    }catch(error){
      if(error?.name!=='AbortError'){
        if([400,413,422].includes(error.status)){
          if(speechFailureUntil.size>=80)speechFailureUntil.delete(speechFailureUntil.keys().next().value);
          speechFailureUntil.set(key,Date.now()+45000);
        // One lost phrase is not an outage: speech pauses for 10 s only after two failures in a row.
        }else if(ttsSuccessVersion===successVersion&&++ttsFailures>=2)ttsUnavailableUntil=Date.now()+10000;
      }
      throw error;
    }
  })().finally(()=>speechPending.delete(key));
  speechPending.set(key,pending);return pending;
}
function playBlob(blob,meta={}) {
  return playSource(URL.createObjectURL(blob),true,1,meta);
}
function playSpeech(source,meta={}) {
  return typeof source==='string'?playSource(source,false,1,meta):playBlob(source,meta);
}
async function speakPoemHeading(kind,button) {
  if(recordBusy||!poem||!['title','author'].includes(kind))return;
  if(activeSpeechButton===button){stopMedia();return;}
  stopMedia();const version=speechVersion,route=routeVersion,events=new AbortController();
  const current=()=>version===speechVersion&&route===routeVersion;
  activeSpeechButton=button;speechResearchItem='p'+poem.id+'.'+kind;speechState(button,'loading');
  try{
    const url=getRecitationAudioURL(poem,kind);if(!url)throw new Error('Recording unavailable');
    const playback=playSource(url,false,1,{sourceKind:'recitation'});
    transientAudio?.addEventListener('playing',()=>{if(current())speechState(button,'playing');},{signal:events.signal});
    transientAudio?.addEventListener('waiting',()=>{if(current())speechState(button,'loading');},{signal:events.signal});
    const finished=await playback;
    if(current()&&!finished)toast('示範錄音暫時未能播放，請再點一次重試。');
  }catch{if(current())toast('示範錄音暫時未能播放，請再點一次重試。');}
  finally{events.abort();if(current())stopTransient();}
}
function playSource(url,revoke=false,playbackRate=1,meta={}) {
  return new Promise(resolve=>{
    // A published recording has two copies (deployed and COS), as does speech the origin published (signed URL and COS);
    // a recording made on the spot has one.
    const routes=revoke?[{route:'local',url}]:publishedSpeech.has(url)?orderRoutes(url,publishedSpeech.get(url)):audioCandidates(url);
    let attempt=0;
    // A clip still settling on the shared element ends first, so its handlers cannot reach this one.
    finishTransient?.(false);
    const player=sharedAudio;player.src=routes[0].url;player.preload='auto';player.defaultPlaybackRate=playbackRate;
    let settled=false,watchdog,started=false;
    const audit=speechResearchContext||research.context({activity:'listen',itemId:speechResearchItem||(poem?'p'+poem.id+'.l'+currentLine:'demonstration')});
    let audibleAt=null,playedMs=0,playbackReported=false;
    const t0=performance.now(),ext=researchExtra(()=>{const action=activeSpeechButton?.dataset?.action,trigger=AUDIO_TRIGGERS.includes(action)?action:speechResearchContext?'challenge':'other';
      return {audioSource:meta?.sourceKind,audioTrigger:trigger,...(['line-tts','report-line-tts','replay','replay-all','record-pending-play'].includes(trigger)&&Number.isInteger(meta?.lineIndex)&&meta.lineIndex>=0&&meta.lineIndex<=199?{lineIndex:meta.lineIndex}:{})};});
    const countAudio=(until=performance.now())=>{if(audibleAt!==null){playedMs+=Math.max(0,until-audibleAt);audibleAt=null;}};
    transientUrl=revoke?url:null;transientAudio=player;
    const finish=(ok,reason='cancelled')=>{
      if(settled)return;settled=true;clearTimeout(watchdog);
      countAudio();
      if(playbackReported||reason==='error')research.emit('playback_ended',{activity:audit.activity,poemId:audit.poemId,attemptId:audit.attemptId,itemId:audit.itemId,...(audit.context?{context:audit.context}:{}),result:{status:ok?'completed':reason,score:null,correct:null},metrics:{playbackMs:Math.min(21600000,Math.round(playedMs)),playbackRate,...researchExtra(()=>Number.isFinite(player.duration)&&player.duration>0?{mediaDurationMs:Math.min(3600000,Math.round(player.duration*1000))}:{})},...(reason==='error'?{error:{code:'audio_unavailable',retryable:true}}:{})});
      player.onended=null;player.onerror=null;player.onplaying=null;player.onwaiting=null;player.ontimeupdate=null;
      player.pause();if(!ok){player.removeAttribute('src');player.load();}if(revoke)URL.revokeObjectURL(url);
      if(transientAudio===player){transientAudio=null;transientUrl=null;finishTransient=null;}
      resolve(ok);
    };
    // Before anything was heard, a failing or silent route hands the same element the other copy of the
    // recording (the original tap's playback permission carries over); afterwards a stall ends playback as before.
    const nextRoute=()=>!playbackReported&&attempt+1<routes.length;
    const fail=()=>{if(settled)return;if(!nextRoute()){finish(false,'error');return;}attempt++;started=false;player.src=routes[attempt].url;player.load();waitForAudio();start();};
    const stallMs=15000;
    const waitForAudio=()=>{clearTimeout(watchdog);watchdog=setTimeout(fail,nextRoute()?8000:stallMs);};
    // Some devices stop advancing without firing "waiting". Track the media
    // clock, including a final sample if the browser throttled timeupdate.
    let lastTime,advancedAt;
    const noteProgress=()=>{
      if(player.currentTime>lastTime){lastTime=player.currentTime;advancedAt=performance.now();}
    };
    const checkProgress=()=>{
      if(settled)return;
      if(player.ended){finish(true);return;}
      noteProgress();
      const remaining=stallMs-(performance.now()-advancedAt);
      if(remaining>0){watchdog=setTimeout(checkProgress,remaining);return;}
      countAudio(advancedAt);fail();
    };
    finishTransient=finish;player.onended=()=>finish(true);
    // A copy's error may arrive after play() already rejected for it and the element moved on to the other
    // copy; load() cleared player.error then, so a stale event must not count against the new copy.
    player.onerror=()=>{if(player.error)fail();};
    player.onplaying=()=>{
      if(settled)return;
      audioUnlocked=true;
      if(audibleAt===null)audibleAt=performance.now();
      research.touch();
      if(playbackReported){noteProgress();return;}
      playbackReported=true;
      if(attempt>0)rememberRoute(routes[attempt].route);
      clearTimeout(watchdog);
      lastTime=player.currentTime;advancedAt=performance.now();
      player.ontimeupdate=noteProgress;
      watchdog=setTimeout(checkProgress,stallMs);
      research.emit('playback_started',{activity:audit.activity,poemId:audit.poemId,attemptId:audit.attemptId,itemId:audit.itemId,...(audit.context?{context:audit.context}:{}),...researchExtra(()=>({context:{...(audit.context||{}),...ext,...(['public','local'].includes(routes[attempt]?.route)?{mediaRoute:routes[attempt].route}:{})}})),metrics:{playbackRate,...researchExtra(()=>({latencyMs:Math.min(600000,Math.max(0,Math.round(performance.now()-t0))),fallbackCount:Math.min(10,attempt),...(Number.isInteger(meta?.prepareMs)?{prepareMs:Math.min(600000,Math.max(0,meta.prepareMs))}:{})}))}});
    };
    player.onwaiting=()=>{if(playbackReported){noteProgress();countAudio();}};
    waitForAudio();
    // Safari rejects play() instead of firing error when a copy cannot be fetched; that too hands over to the other copy.
    const start=()=>{if(started||settled)return;started=true;const mine=attempt;player.playbackRate=playbackRate;player.play().catch(error=>{if(attempt!==mine||settled)return;if(error?.name!=='NotAllowedError'&&nextRoute())fail();else finish(false);});};
    // Queue playback during the original tap. Waiting for canplay before
    // calling play() loses Safari's user gesture on slower mobile networks.
    player.load();start();
  });
}
function shouldTryStaticAudio(url){
  const failedAt=staticAudioFailures.get(url);
  if(!failedAt)return true;
  if(Date.now()-failedAt<STATIC_AUDIO_RETRY_MS)return false;
  staticAudioFailures.delete(url);return true;
}
function rememberStaticAudioFailure(url){
  if(staticAudioFailures.size>=80)staticAudioFailures.delete(staticAudioFailures.keys().next().value);
  staticAudioFailures.set(url,Date.now());
}
async function playDemonstration(url,text,markup,isCurrent,onPhase=()=>{},meta={}){
  const requestText=markup||String(text),key=speechKey(requestText,markup);
  try{
    const official=getRecitationSequence(text);
    if(official){
      for(const source of official){
        if(!isCurrent())return false;
        onPhase('playing');if(!await playSource(source,false,1,{...meta,sourceKind:'recitation'}))return false;
      }
      return true;
    }
    if(url&&shouldTryStaticAudio(url)){
      onPhase('playing');
      const finished=await playSource(url,false,1,{...meta,sourceKind:'static'});
      if(finished||!isCurrent())return finished;
      rememberStaticAudioFailure(url);
    }
    onPhase('loading');
    const prepareAt=performance.now();
    const source=await speechSource(text,{markup});
    if(!isCurrent())return false;
    onPhase('playing');
    const finished=await playSpeech(source,{...meta,sourceKind:'tts',prepareMs:Math.round(performance.now()-prepareAt)});
    if(finished||!isCurrent())return finished;
    if(typeof source==='string')speechCache.delete(key);
  }catch{}
  if(!isCurrent())return false;
  return false;
}
async function speakWord(char,pinyin,button=null) {
  if(button&&activeSpeechButton===button){stopMedia();return;}
  stopMedia();const version=speechVersion,route=routeVersion;activeSpeechButton=button;
  const lineIndex=view==='record'&&poem?.lines[currentLine]?.text.includes(char)?currentLine:poem?.lines.findIndex(line=>line.text.includes(char));
  speechResearchItem=lineIndex>=0?'p'+poem.id+'.l'+lineIndex+'.c'+Array.from(poem.lines[lineIndex].text).indexOf(char):'word-demonstration';
  speechState(button,'loading');
  let finished=false;
  try{finished=await playDemonstration(getWordAudioURL(char,pinyin),char,wordMarkup(char,pinyin),()=>version===speechVersion&&route===routeVersion,status=>speechState(button,status));}catch{}
  if(version!==speechVersion||route!==routeVersion)return;
  if(!finished)toast('字音暫時未能播放，請再試一次。');
  stopTransient();
}
function focusSound(sample){
  const char=sample.focusChar||sample.char;
  const index=Array.from(sample.text||char).indexOf(char);
  return {char,pinyin:sample.focusPinyin||(Array.isArray(sample.pinyin)?sample.pinyin[index]:sample.pinyin?.split(/\s+/)[index])||''};
}
async function speakWords(items,button){
  if(activeSpeechButton===button){stopMedia();return;}
  stopMedia();const version=speechVersion,route=routeVersion;activeSpeechButton=button;speechState(button,'loading');
  try{for(const item of items){speechResearchItem='word-demonstration';const finished=await playDemonstration(getWordAudioURL(item.char,item.pinyin),item.char,wordMarkup(item.char,item.pinyin),()=>version===speechVersion&&route===routeVersion,status=>speechState(button,status));if(version!==speechVersion||route!==routeVersion)return;if(!finished)throw new Error('playback');}}
  catch{if(version===speechVersion&&route===routeVersion)toast('字音暫時未能播放，請再試一次。');}
  finally{if(version===speechVersion&&route===routeVersion)stopTransient();}
}
function stopMedia() { video.pause();animationPlayer?.pause();stopTransient(); }
function cancelRecording() {
  recordingVersion++;
  if(recorder?.state==='recording'&&recordResearch)research.emit('recording_stopped',{activity:'read',poemId:recordResearch.poemId,attemptId:recordResearch.attemptId,itemId:recordResearch.itemId,result:{status:'cancelled',score:null,correct:null}});
  if (recorder) {recorder.onerror=null;recorder.onstop=null;if(recorder.state!=='inactive'){try{recorder.stop();}catch{}}}
  stream?.getTracks().forEach(track=>track.stop());stream=null;recorder=null;
  if(recordContext?.state!=='closed')recordContext?.close().catch(()=>{});recordContext=null;
  clearInterval(recordTimer);recordTimer=null;recordBusy=false;
  cancelChatVoice();
}
async function api(path,body,timeout=35000,retry=false) {
  const controller=new AbortController();requests.add(controller);
  try {
    const data=await requestJSON(path,body,{timeout,signal:controller.signal,retry});
    if(data.researchRecorded===false&&body.researchContext)research.emit('error',{poemId:body.researchContext.poemId,activity:body.researchContext.activity,attemptId:body.researchContext.attemptId,itemId:body.researchContext.itemId,error:{code:'storage_unavailable',retryable:true}});
    return data;
  } finally {requests.delete(controller);}
}
function verseHTML(line,extra='') {
  let index=0;
  const clauses=(line.text+(line.punctuation||'')).match(/[^，。！？；」]+[，。！？；」]*/g)||[];
  const han=c=>/\p{Script=Han}/u.test(c),open=c=>/[「『（《“‘]/.test(c);
  const cell=c=>han(c)?`<ruby>${esc(c)}<rt>${esc(line.pinyin[index++])}</rt></ruby>`:`<span class="punct${open(c)?' open':/[」』）》”’]/.test(c)?' close':''}">${esc(c)}</span>`;
  const counts=clauses.map(clause=>Array.from(clause).filter(han).length);
  if(counts.length>1&&counts.some(n=>n!==counts[0]))return proseVerseHTML(line,extra,clauses,cell);
  const contents=clauses.map(clause=>Array.from(clause).map(cell).join(''));
  return `<div class="verse ${extra}${contents.length>1?' verse-compound':''}" aria-label="${esc(line.text+(line.punctuation||''))}">${contents.length>1?contents.map(part=>'<span class="verse-clause">'+part+'</span>').join(''):contents.join('')}</div>`;
}
// Prose (鄭人買履): clauses of unequal length wrap like a paragraph. A unit keeps
// an opening quote with the next character and closing marks with the previous
// one. --fit is the row width in em (pinyin included) that holds the sentence in
// two rows (three when long); CSS sizes the characters from it.
function proseVerseHTML(line,extra,clauses,cell) {
  let at=0;
  const width=c=>/\p{Script=Han}/u.test(c)?Math.max(1,.23*String(line.pinyin[at++]||'').length)+.08:/[「『（《“‘」』）》”’]/.test(c)?.54:.6;
  const parts=clauses.map(clause=>{
    const units=[];let lead=null;
    for(const c of clause){
      const piece={html:cell(c),w:width(c)},last=units[units.length-1];
      if(/[「『（《“‘]/.test(c))lead=lead?{html:lead.html+piece.html,w:lead.w+piece.w}:piece;
      else if(!/\p{Script=Han}/u.test(c)&&last&&!lead){last.html+=piece.html;last.w+=piece.w;}
      else{units.push(lead?{html:lead.html+piece.html,w:lead.w+piece.w}:piece);lead=null;}
    }
    if(lead)units.push(lead);
    return {units,w:units.reduce((sum,u)=>sum+u.w,0)};
  });
  const pack=limit=>{let rows=1,x=0;for(const p of parts){if(p.w>limit&&x){rows++;x=0;}for(const u of p.w>limit?p.units:[p]){if(x&&x+u.w>limit){rows++;x=0;}x+=u.w;}}return rows;};
  const fit=rows=>{let limit=Math.max(...parts.flatMap(p=>p.units.map(u=>u.w)),parts.reduce((sum,p)=>sum+p.w,0)/rows);while(pack(limit)>rows)limit+=.25;return limit;};
  const limit=fit(2)>13?fit(3):fit(2);
  return `<div class="verse verse-prose ${extra}" style="--fit:${(limit+.3).toFixed(2)}" aria-label="${esc(line.text+(line.punctuation||''))}">${parts.map(p=>'<span class="verse-clause">'+p.units.map(u=>'<span class="verse-unit">'+u.html+'</span>').join('')+'</span>').join('')}</div>`;
}
const GRADE_NAMES=['','一','二','三','四','五','六'];
// Teachers can narrow the library to one grade (0: every grade); the order stays the catalogue's.
let gradeFilter=0;
const libraryPoems=()=>gradeFilter?poems.filter(p=>p.grade===gradeFilter):poems;
function gradeFilterHTML(){
  const grades=[...new Set(poems.map(p=>p.grade))].sort((a,b)=>a-b);
  if(!(isTeacher||isTrial)||grades.length<2)return '';
  return '<select class="pack-filter" aria-label="按年級篩選古詩"><option value="0">全部年級</option>'+grades.map(g=>'<option value="'+g+'"'+(g===gradeFilter?' selected':'')+'>'+GRADE_NAMES[g]+'年級</option>').join('')+'</select>';
}
function renderLibrary() {
  poem=null;document.title='AI普通話學習平台';
  if(!poems.some(p=>p.grade===gradeFilter))gradeFilter=0;
  app.innerHTML='<main class="library" id="main">'+
    '<div class="library-heading library-with-shishi"><div><h1><span class="library-title-start">AI普通話</span><span class="library-title-end">學習平台</span></h1><div class="pack-row">'+gradeFilterHTML()+'<button type="button" class="pack-button" data-action="pack" hidden></button></div></div></div>'+
    '<div class="poem-grid library-books" id="poem-grid" aria-label="選擇古詩"></div></main>';
  renderCards();icons();
  libraryShishi?.destroy();
  libraryShishi=mountLibraryShishi($('.library-heading'),{canPlay:()=>!sessionLocked&&!poem});
}
// The one-tap resource pack (resource-pack.mjs): the big button under the
// library title (the header's left corner holds the school badge) downloads
// every poem shown, each card's round button its own poem; both follow the
// download state and size of their poems. Nothing else waits on them.
function packMB(bytes){return Math.max(1,Math.round(bytes/1048576));}
const packPct=s=>s.totalBytes?Math.min(99,Math.floor(s.bytesDone/s.totalBytes*100)):0;
function packButtonView(s){
  const size=s.totalBytes?'（約 '+packMB(s.totalBytes)+' MB）':'';
  const what=!isTeacher&&school.enabled&&!allGrades?'本年級資源包':gradeFilter?GRADE_NAMES[gradeFilter]+'年級資源包':'資源包';
  switch(s.status){
    case 'unsupported':return null;
    case 'checking':return {text:'正在準備資源包…',label:'正在準備資源包',busy:true,disabled:true};
    case 'downloading':{const pct=packPct(s);return {text:'下載中 '+pct+'%　點擊暫停',label:what+'下載中，已完成 '+pct+'%，點擊暫停',busy:true};}
    case 'paused':return {text:'已暫停　點擊繼續下載',label:what+'下載已暫停，點擊繼續下載'};
    case 'error':return {text:'下載失敗　點擊重試',label:what+'下載失敗，點擊重試'};
    case 'complete':return {text:what+'已下載',label:what+'已下載到本機，圖片、錄音、動畫和模型不用再等候',disabled:true};
    default:return {text:'一鍵下載'+what+size,label:'一鍵下載'+what+'的圖片、錄音、動畫和模型到本機'+size+'，下載期間可照常使用'};
  }
}
const PACK_GLYPHS={idle:'<path d="M12 4.5v10.5M7.5 10.5 12 15l4.5-4.5M6 19h12"/>',downloading:'<path d="M9.5 8v8M14.5 8v8"/>',complete:'<path d="m6 12.5 4 4 8-8.5"/>',error:'<path d="M12 7v6M12 16.5v.5"/>'};
function poemPackView(p,s){
  const title='《'+titleOf(p)+'》',size=s.totalBytes?'（約 '+packMB(s.totalBytes)+' MB）':'';
  switch(s.status){
    case 'unsupported':return null;
    case 'checking':return {glyph:'idle',label:title+'資源準備中',disabled:true};
    case 'downloading':{const pct=packPct(s);return {glyph:'downloading',label:title+'資源下載中，已完成 '+pct+'%，點擊暫停',pct};}
    case 'paused':return {glyph:'idle',label:title+'資源下載已暫停，點擊繼續下載'+size,pct:packPct(s)};
    case 'error':return {glyph:'error',label:title+'資源下載失敗，點擊重試'};
    case 'complete':return {glyph:'complete',label:title+'資源已下載到本機',disabled:true};
    default:return {glyph:'idle',label:'下載'+title+'的圖片、錄音、動畫和模型'+size};
  }
}
function renderPackButtons(){
  const button=$('.pack-button');if(!button)return;
  const s=packView(libraryPoems().map(p=>p.id)),view=packButtonView(s);
  if(!view)button.hidden=true;
  else{
    button.hidden=false;button.textContent=view.text;button.setAttribute('aria-label',view.label);button.disabled=!!view.disabled;button.dataset.state=s.status;
    if(view.busy)button.setAttribute('aria-busy','true');else button.removeAttribute('aria-busy');
  }
  for(const round of document.querySelectorAll('.poem-download')){
    const p=poems.find(item=>item.id===Number(round.dataset.value)),ps=p&&packView([p.id]),pv=p&&poemPackView(p,ps);
    if(!pv){round.hidden=true;continue;}
    round.hidden=false;round.disabled=!!pv.disabled;round.setAttribute('aria-label',pv.label);round.title=pv.label;
    if(round.dataset.state!==ps.status){round.dataset.state=ps.status;round.firstElementChild.innerHTML=PACK_GLYPHS[pv.glyph];}
    if(pv.pct!==undefined)round.style.setProperty('--pack-pct',pv.pct+'%');else round.style.removeProperty('--pack-pct');
  }
}
onPackChange(renderPackButtons);
function renderCards() {
  $('#poem-grid').innerHTML=libraryPoems().map(p=>'<article class="poem-card poem-color-'+p.id+'"><a class="poem-entry" href="'+link('lesson',p)+'" aria-label="學習'+esc(titleOf(p))+'"><div class="poem-art" style="background-image:url('+getScenePreview(p.slug,p.lines.at(-1).scene)+')"><img src="'+asset('cover-final.webp',p)+'" width="800" height="450" alt="'+esc(p.lines.at(-1).text)+'" '+(p.id>3?'loading="lazy"':'fetchpriority="high"')+'></div><div class="poem-card-body"><img class="poem-emblem" src="'+poemMotif(p)+'" width="56" height="56" alt="" aria-hidden="true"><div class="poem-card-title"><h2>'+esc(p.title)+(p.id===5?'<small>其三</small>':'')+'</h2></div><p class="poem-author">'+esc(p.dynasty)+' · '+esc(p.author)+'</p><span class="poem-open">'+icon('book-open')+'<span>一起讀</span>'+icon('arrow-right')+'</span>'+poemSealHTML(p)+'</div></a><button type="button" class="poem-download" data-action="poem-pack" data-value="'+p.id+'" hidden><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button></article>').join('');icons();renderPackButtons();
}
const NAV=[['lesson','map','學習路線','路線'],['record','mic','AI讀古詩','AI讀古詩'],['animation','clapperboard','動畫看古詩','動畫看古詩'],['quiz','flag','練習小遊戲','練習小遊戲'],['explore','sparkles','AR體驗','AR體驗'],['chat','messages-square','與詩人對話','詩人'],['report','award','朗讀成果','成果']];
function headingAudioHTML(kind,text){return '<button type="button" class="poem-heading-audio" data-action="poem-heading-audio" data-value="'+kind+'" aria-label="聽'+(kind==='title'?'詩名':'詩人姓名')+'：'+esc(text)+'" aria-pressed="false"><span>'+esc(text)+'</span><span class="heading-audio-symbol">'+icon('volume-2')+'</span></button>';}
function renderWorkspace() {
  if(sessionLocked)return;
  const name=NAV.find(n=>n[0]===view)?.[2]||'',game=view==='quiz'||view==='warmup';
  document.title='AI普通話學習平台';
  const activityOrder=['record','animation','explore','quiz','chat','report'];
  const activities=NAV.filter(([id])=>activityOrder.includes(id)&&(id!=='explore'||hasExplore())&&(id!=='animation'||hasAnimation())).sort((a,b)=>activityOrder.indexOf(a[0])-activityOrder.indexOf(b[0]));
  app.innerHTML='<div class="workspace lesson-shell poem-color-'+poem.id+' view-'+view+'"><div class="lesson-bar"><a class="back-library" href="'+(view==='lesson'?'#':link('lesson'))+'">'+icon('arrow-left')+'<span>'+(view==='lesson'?'選詩':'返回')+'</span></a><div class="lesson-title">'+(game?'':'<img class="lesson-portrait" src="'+asset('avatar.webp')+'" width="48" height="48" alt="'+esc(poem.author)+'">')+'<div class="lesson-heading"><h1>'+(game?(view==='quiz'?'練習小遊戲':'每日溫故'):headingAudioHTML('title',titleOf(poem)))+'</h1><p>'+(game?['','一','二','三','四','五','六'][poem.grade]+'年級':(view==='record'?'':esc(poem.dynasty)+' · ')+headingAudioHTML('author',poem.author))+'</p></div></div><div class="lesson-tools">'+teacherEntry()+'<details class="lesson-menu"><summary title="切換學習欄目" aria-label="切換學習欄目">'+icon('ellipsis')+'<span>更多</span></summary><nav class="menu-panel" aria-label="切換學習欄目">'+activities.map(([id,symbol,label])=>'<a href="'+link(id)+'" '+(view===id?'aria-current="page"':'')+'>'+icon(symbol)+'<span>'+label+'</span></a>').join('')+(isTeacher||isTrial?'<a class="menu-teacher" href="'+(isTeacher?'teacher.html':'teacher-demo.html')+'">'+icon('layout-dashboard')+'<span>教師後台</span></a>':'')+'</nav></details></div></div>'+lessonTabs()+'<main class="study-main" id="main"><section id="view" class="view-section '+(showPinyin?'':'hide-pinyin')+'"></section></main></div>';
  renderView();attachShishi();icons();
}
function lessonTabs(){
  return '';
}
function renderLesson(refresh=false){
  const s=state(poem),{current:assessment}=practiceSnapshot();
  const reading=readingProgress(s,poem),readingCompleted=reading.completed;
  const unfinished=assessment.answered>0&&!assessment.completed;
  const resume=unfinished?{view:'quiz',label:assessment.mode==='review'?'繼續錯題複習':'繼續小挑戰'}:readingCompleted>0&&readingCompleted<poem.lines.length?{view:'record',label:'繼續第 '+(s.reading.findIndex(r=>!r)+1)+' 句'}:null;
  const progress={readingCompleted,readingTotal:poem.lines.length,readingCredited:reading.credited,explorationCompleted:s.exploration?.completed===true,challengeCompleted:assessment.completed,challengeAnswered:assessment.answered,challengeTotal:assessment.total,challengeMode:assessment.mode};
  if(refresh&&lessonMap){lessonMap.update(progress,resume);return;}
  offerWarmup(poem);
  lessonMap=mountLessonMap($('#view'),{poem,progress,resume,onNavigate:next=>{if(next==='record')currentLine=Math.max(0,state(poem).reading.findIndex(r=>!r));location.hash=link(next);}});
}
// 每日溫故 (school74; 2026-11-16 rules): a pupil who has read every line of one of poems 1-12 and done its
// practice is offered its two sound games once, the next time the poem opens. These two games are not in
// the practice rounds of poems 1-12; round 3 poems (13-24) have no 溫故.
// The offer is remembered (and synced), whether taken or skipped.
// Jasper (site admin) gets the offer every time such a poem is opened from the library, to try it out.
let warmupDialog=null,warmupGames=null,warmupTried=null;
const warmupTester=school.enabled&&school.user?.siteAdmin===true;
const practiceArt=name=>imageAsset('media/poem-games/practice/'+name);
function warmupDue(p){
  const s=state(p);
  if(p.id>12||!PRACTICE_GAMES[p.slug]||!poemStudied(p))return false;
  if(warmupTester)return warmupTried!==p.id;
  return !s.warmup?.offeredAt;
}
function offerWarmup(p){
  if(sessionLocked||warmupDialog?.open||!warmupDue(p))return;
  if(warmupTester)warmupTried=p.id;
  else{const s=state(p);s.warmup={...(s.warmup||{}),offeredAt:new Date().toISOString()};persist();}
  if(school.enabled)queueReading(p);
  if(!warmupDialog){
    warmupDialog=document.createElement('dialog');warmupDialog.className='warmup-dialog';warmupDialog.setAttribute('aria-labelledby','warmup-title');
    warmupDialog.innerHTML='<div class="warmup-cover"><img src="'+esc(practiceArt('warmup-cover-20261029.webp'))+'" width="1200" height="800" alt="" draggable="false"><div class="warmup-cover-title"><p class="eyebrow">今天的小寶箱</p><h2 id="warmup-title">每日溫故</h2></div></div><div class="warmup-body"><ul class="warmup-tasks"><li><b>小老師找錯</b><span>2 題</span></li><li><b>讀音小偵探</b><span>2 題</span></li></ul><p>和小墨一起打開寶箱，大約一分鐘就完成。</p><div class="dialog-actions"><button type="button" class="button" data-warmup="skip">跳過</button><button type="button" class="button primary" data-warmup="go">去溫故</button></div></div>';
    warmupDialog.addEventListener('click',event=>{
      const choice=event.target.closest('[data-warmup]')?.dataset.warmup;
      if(!choice)return;
      const id=Number(warmupDialog.dataset.poem);warmupDialog.close();
      const target=poems.find(item=>item.id===id);
      if(choice==='go'&&target)location.hash=link('warmup',target);
    });
    document.body.append(warmupDialog);
  }
  warmupDialog.dataset.poem=String(p.id);
  warmupDialog.showModal();
  warmupDialog.querySelector('[data-warmup="go"]').focus({preventScroll:true});
}
async function renderWarmup(){
  warmupGames?.destroy();warmupGames=null;
  const p=poem,version=routeVersion;
  const module=await loadActivity('每日溫故',()=>import('./poem-games/index.mjs?v=20261217-readfix1'));
  if(!module||version!==routeVersion||poem!==p)return;
  const holder=$('#view'),attemptId=crypto.randomUUID(),order=['spot','rule'],titles={spot:'小老師找錯',rule:'讀音小偵探'};
  // 溫故 is short: two items of each game, the first two so their recorded audio still matches.
  const games=PRACTICE_GAMES[p.slug],short={spot:{...games.spot,rounds:games.spot.rounds.slice(0,2)},rule:games.rule.mode==='pick'?{...games.rule,rounds:games.rule.rounds.slice(0,2)}:{...games.rule,cards:games.rule.cards.slice(0,2),sortOnly:true}};
  const s=state(p);s.warmup={...(s.warmup||{}),offeredAt:s.warmup?.offeredAt||new Date().toISOString()};
  let at=warmupTester?0:order.findIndex(kind=>s.warmup[kind]?.completed!==true);
  const save=()=>{state(p).updatedAt=Date.now();persist();if(school.enabled)queueReading(p);};
  function done(){
    warmupGames?.destroy();warmupGames=null;
    holder.innerHTML='<section class="warmup-view"><div class="warmup-done"><img src="'+esc(practiceArt('spot-thanks-20261029.webp'))+'" width="1536" height="1024" alt="小墨拱手謝謝你。" draggable="false"><h2>今天的溫故完成了！</h2><a class="button primary" href="'+link('lesson',p)+'">回到詩</a></div></section>';
    holder.querySelector('.button')?.focus({preventScroll:true});
  }
  function show(){
    warmupGames?.destroy();warmupGames=null;
    if(at<0||at>=order.length){done();return;}
    const kind=order[at];
    holder.innerHTML='<section class="warmup-view"><div class="warmup-top"><p>第 '+(at+1)+' 關，共 '+order.length+' 關 · '+titles[kind]+'</p><button type="button" class="button" data-warmup-skip>'+(at===order.length-1?'跳過，完成':'跳過這關')+'</button></div><div class="warmup-game"></div></section>';
    holder.querySelector('[data-warmup-skip]').addEventListener('click',()=>{stopMedia();at++;show();});
    const itemId='p'+p.id+'.warmup.'+kind,context={mode:'review',itemType:'microgame',position:at+1,total:order.length};
    warmupGames=module.mountPoemGame(holder.querySelector('.warmup-game'),{slug:p.slug,game:kind,content:short[kind],researchPrefix:'game.warmup.'+kind+'.'+p.slug,initialState:warmupTester?null:s.warmup[kind]||null,
      onResearch:(type,fields)=>research.emit(type,timedResearch(type,{attemptId,itemId,...fields,poemId:p.id,activity:'challenge',context:{...context,...(fields?.context||{})}})),
      playAudio:audio=>version===routeVersion?playChallengeAudio(audio,{attemptId,itemId}):null,
      onState:value=>{if(version!==routeVersion)return;state(p).warmup={...state(p).warmup,[kind]:value};persist();},
      onComplete:result=>{
        if(version!==routeVersion)return;
        state(p).warmup={...state(p).warmup,[kind]:{...result.response,completed:true}};save();
        const next=holder.querySelector('[data-warmup-skip]');
        if(next){next.textContent=at===order.length-1?'完成':'下一關';next.classList.add('primary');}
      }});
  }
  show();
}
function attachShishi(){
  const options={view,poem,onFindPoet:()=>{location.hash=link('chat');},onOpen:()=>{if(recordBusy)return false;stopMedia();challenge?.pause();return true;}};
  if(shishi)shishi.update(options);else shishi=mountShishi($('#shishi-guide-host'),options);
  setRecordingBusy();
}
function renderView() {
  if(view==='lesson')renderLesson();
  if(view==='record')renderRecord();
  if(view==='animation')renderAnimation();
  if(view==='report')renderReport();
  if(view==='quiz')renderQuiz();
  if(view==='warmup')renderWarmup();
  if(view==='explore')renderExploration();
  if(view==='chat')renderChat();
  icons();
}
function sceneText(n,p=poem){return p.lines.filter(l=>l.scene===Math.max(1,n)).map(l=>l.text).join('，');}
function renderAnimation() {
  const media=poem.animation;
  if(!media?.src){
    $('#view').innerHTML=`<section class="animation-pending"><img src="${poemMotif()}" width="88" height="88" alt=""><h2>動畫看古詩</h2><p>這首詩的動畫還在準備中。</p><a class="button primary" href="${link('record')}">${icon('mic')}先讀一讀</a></section>`;
    return;
  }
  $('#view').innerHTML=`<section class="animation-lesson" aria-labelledby="animation-heading"><header class="animation-heading"><h2 id="animation-heading">動畫看古詩</h2><p>${esc(media.caption||`跟着${poem.author}看動畫`)}</p></header><div class="animation-stage"><video id="animation-video" controls playsinline preload="metadata" poster="${esc(imageAsset(media.poster))}" aria-label="${esc(titleOf(poem))}動畫"></video></div><p class="animation-status" id="animation-status" role="status" aria-live="polite" hidden></p><div class="animation-actions"><button type="button" class="button primary" id="animation-toggle" aria-controls="animation-video">${icon('play')}<span>播放動畫</span></button><a class="button" href="${link(hasExplore()?'explore':'quiz')}"><span>${hasExplore()?'AR體驗':'練習小遊戲'}</span>${icon('arrow-right')}</a></div></section>`;
  const player=$('#animation-video'),button=$('#animation-toggle'),label=$('span',button),status=$('#animation-status');
  // Two routes for the same file (this origin and COS); registered first so a recoverable error never reaches the listeners below.
  const route=manageAnimationSource(player,media.src);
  const events=new AbortController(),listen=(target,event,callback)=>target.addEventListener(event,callback,{signal:events.signal});
  let started=false,failed=false,dead=false;
  const animationPoemId=poem.id,animationItem='p'+poem.id+'.animation';
  let animationAudit=research.context({poemId:animationPoemId,activity:'animation',itemId:animationItem});
  let watchingAt=null,watchedMs=0,segmentOpen=false,animationFinished=false,playAt=null,lastPos=null,seekFrom=null,stalls=0;
  const videoFields=()=>({activity:'animation',poemId:animationPoemId,itemId:animationItem,attemptId:animationAudit.attemptId});
  const countWatching=()=>{if(watchingAt!==null){watchedMs+=Math.max(0,performance.now()-watchingAt);watchingAt=null;}};
  function closeWatching(status='cancelled'){
    countWatching();if(!segmentOpen)return;segmentOpen=false;
    research.emit('playback_ended',{...videoFields(),result:{status,score:null,correct:null},metrics:{watchedMs:Math.min(21600000,Math.round(watchedMs)),videoPositionMs:Math.min(21600000,Math.max(0,Math.round(player.currentTime*1000))),...researchExtra(()=>({...(Number.isFinite(player.duration)&&player.duration>0?{mediaDurationMs:Math.min(3600000,Math.round(player.duration*1000))}:{}),stallCount:Math.min(10000,stalls)}))}});
    watchedMs=0;stalls=0;
  }
  research.emit('item_presented',videoFields());
  listen(player,'playing',()=>{
    if(animationFinished){animationAudit=research.context({poemId:animationPoemId,activity:'animation',itemId:animationItem});animationFinished=false;}
    if(!segmentOpen){segmentOpen=true;research.emit('playback_started',{...videoFields(),...researchExtra(()=>({context:{mediaRoute:route.route}})),metrics:{playbackRate:player.playbackRate,...researchExtra(()=>playAt!==null?{latencyMs:Math.min(600000,Math.max(0,Math.round(performance.now()-playAt)))}:{})}});playAt=null;}
    if(watchingAt===null)watchingAt=performance.now();
  });
  listen(player,'waiting',countWatching);
  listen(player,'play',()=>{if(!segmentOpen)playAt=performance.now();});
  listen(player,'waiting',()=>{if(segmentOpen&&!player.seeking)stalls++;});
  listen(player,'timeupdate',()=>{if(!player.seeking)lastPos=player.currentTime;});
  listen(player,'pause',()=>{closeWatching(player.ended?'completed':'cancelled');});
  listen(player,'ended',()=>{closeWatching('completed');if(!animationFinished)research.emit('activity_end',{...videoFields(),result:{status:'completed',score:null,correct:null}});animationFinished=true;});
  listen(player,'seeking',countWatching);
  listen(player,'seeking',()=>{seekFrom=lastPos;});
  listen(player,'seeked',()=>{research.emit('item_interacted',{...videoFields(),interaction:'video_seek',metrics:{videoPositionMs:Math.min(21600000,Math.max(0,Math.round(player.currentTime*1000))),...researchExtra(()=>seekFrom!==null?{seekFromMs:Math.min(3600000,Math.max(0,Math.round(seekFrom*1000)))}:{})}});seekFrom=null;if(!player.paused&&watchingAt===null)watchingAt=performance.now();});
  listen(player,'error',()=>{closeWatching('error');research.emit('error',{...videoFields(),error:{code:'audio_unavailable',retryable:true}});});
  animationPlayer=player;
  function message(text=''){status.textContent=text;status.hidden=!text;}
  function updateButton(){
    label.textContent=failed?'重新播放':player.ended?'再看一次':player.paused?(started?'繼續看':'播放動畫'):'暫停';
    const symbol=button.querySelector('svg,i');
    if(symbol){const replacement=document.createElement('i');replacement.dataset.lucide=!player.paused&&!failed?'pause':'play';replacement.setAttribute('aria-hidden','true');symbol.replaceWith(replacement);icons();}
  }
  async function toggle(){
    if(!player.paused&&!failed){player.pause();return;}
    if(failed){failed=false;route.retry();}
    if(player.ended)player.currentTime=0;
    message('動畫載入中…');
    try{await player.play();}
    catch(error){if(!dead&&error.name!=='AbortError'&&!route.recovering){failed=!!player.error;message(failed?'影片暫時未能播放，按「重新播放」再試一次。':'按畫面上的播放按鈕，再試一次。');updateButton();}}
  }
  listen(button,'click',toggle);
  listen(player,'play',()=>{video.pause();stopTransient();started=true;failed=false;updateButton();});
  listen(player,'playing',()=>{message();updateButton();});
  listen(player,'pause',()=>{if(!failed)message();updateButton();});
  listen(player,'ended',()=>{message();updateButton();});
  listen(player,'waiting',()=>{if(!player.paused)message('動畫載入中…');});
  listen(player,'error',()=>{failed=true;message('影片暫時未能播放，按「重新播放」再試一次。');updateButton();});
  disposeAnimation=()=>{closeWatching();dead=true;events.abort();route.dispose();player.pause();player.removeAttribute('src');player.load();if(animationPlayer===player)animationPlayer=null;};
}
async function openVideo() {
  if(recordBusy)return;
  stopMedia();$('#video-error').hidden=true;
  $('#video-title').textContent=`${poem.author} · ${titleOf(poem)}`;
  video.src=asset('recital.mp4');video.poster=asset('poster.webp');video.currentTime=0;
  $('#video-dialog').showModal();
  try{await video.play();}catch{ /* Native controls remain available after autoplay restrictions. */ }
}
async function speak(text,context='',button=null,lineIndex=currentLine) {
  if(button&&activeSpeechButton===button){stopMedia();return;}
  stopMedia();const version=speechVersion,route=routeVersion;
  speechResearchItem=button?.dataset?.action==='line-tts'||poem?.lines?.[lineIndex]?.text===(context||text)?'p'+poem.id+'.l'+lineIndex:'speech-demonstration';
  const texts=Array.isArray(text)?text:[context||text];
  activeSpeechButton=button;
  try {
    for(const phrase of texts){
      const url=getSpeechAudioURL(phrase);
      speechState(button,'loading');
      const line=poem?.lines?.[lineIndex];
      const markup=line?.text?.includes(phrase)?lineMarkup(line,phrase):null;
      const finished=await playDemonstration(url,phrase,markup,()=>version===speechVersion&&route===routeVersion,status=>speechState(button,status),{lineIndex});
      if(version!==speechVersion||route!==routeVersion)return;
      if(!finished)throw new Error('playback');
    }
  } catch {if(version===speechVersion&&route===routeVersion)toast('語音暫時無法播放，請再按一次重試。');}
  finally {if(version===speechVersion&&route===routeVersion)stopTransient();}
}
async function speakPoetReply(text,button){
  if(button&&activeSpeechButton===button){stopMedia();return;}
  stopMedia();const version=speechVersion,route=routeVersion;
  activeSpeechButton=button;speechResearchItem='poet-reply';speechState(button,'loading');
  try{
    // A long reply plays in parts (speechChunks); the next part loads while one plays.
    const parts=speechChunks(text),load=part=>speechSource(part,{voice:101021,purpose:'poet-chat'});
    if(!parts.length)throw new Error('empty');
    let prepareAt=performance.now(),next=load(parts[0]);
    for(let index=0;index<parts.length;index++){
      const source=await next;
      if(version!==speechVersion||route!==routeVersion)return;
      next=index+1<parts.length?load(parts[index+1]):null;next?.catch(()=>{});
      speechState(button,'playing');if(!await playSpeech(source,{sourceKind:'tts',prepareMs:Math.round(performance.now()-prepareAt)}))throw new Error('playback');
      if(version!==speechVersion||route!==routeVersion)return;
      speechResearchItem='poet-reply';prepareAt=performance.now();
    }
  }catch{if(version===speechVersion&&route===routeVersion)toast('語音暫時無法播放，請再按一次重試。');}
  finally{if(version===speechVersion&&route===routeVersion)stopTransient();}
}
function renderRecord() {
  if(sessionLocked||!$('#view'))return;
  poemSwipe?.cancel();
  const readingItem='p'+poem.id+'.l'+currentLine;
  if(presentedReadingItem!==readingItem){
    presentedReadingItem=readingItem;
    const study=studyContext(poem,currentLine);
    if(study.pinyinArm){showPinyin=study.pinyinArm==='faded'?false:study.pinyinArm==='kept'?true:pinyinChoice;$('#view').classList.toggle('hide-pinyin',!showPinyin);}
    research.emit('item_presented',{activity:'read',poemId:poem.id,itemId:readingItem,...(studyUser?{context:{lineIndex:currentLine,...study}}:{})});
  }
  const s=state(poem),line=poem.lines[currentLine],result=s.reading[currentLine];
  const weak=recordWeakWords();
  if((!result&&recordStep!=='extension')||(recordStep==='extension'&&poem.id!==2))recordStep='read';
  if(recordStep==='result'&&weak.length)recordStep='words';
  if(recordStep==='words'&&!weak.length)recordStep='result';
  // Browsing a painting never marks the verse read or changes assessment results.
  const sceneNumber=line.scene;
  for(const nearby of poem.lines.slice(Math.max(0,currentLine-1),currentLine+2))void preloadScene(poem.slug,nearby.scene);
  if(!$('#record-art')){
    $('#view').innerHTML='<div class="record-layout"><div class="record-landscape"><div class="record-art" id="record-art"></div><div class="record-line-nav"><button class="icon-button" data-action="record-step" data-value="-1" aria-label="上一句">'+icon('chevron-left')+'</button><p class="record-unfold-note" id="record-unfold-note"></p><button class="icon-button" data-action="record-step" data-value="1" aria-label="下一句">'+icon('chevron-right')+'</button></div><div class="record-progress" aria-hidden="true"></div></div><div class="record-practice"><div class="record-tool" id="record-tool"></div></div><div class="record-bottom" id="record-bottom"></div></div>';
    sceneStage=mountStage($('#record-art'),{poemSlug:poem.slug,scene:sceneNumber,alt:sceneNumber?sceneText(sceneNumber):'等待展開的古詩畫卷'});
    poemSwipe=mountPoemSwipe($('#record-art'),{stage:sceneStage,onStep:stepRecordLine,isLocked:()=>recordBusy||cardsLocked(),getAdjacent:()=>{
      const painting=index=>poem.lines[index]?{scene:poem.lines[index].scene,alt:sceneText(poem.lines[index].scene)}:null;
      return {previous:painting(currentLine-1),next:painting(currentLine+1)};
    }});
  }else sceneStage?.show(sceneNumber,sceneNumber?sceneText(sceneNumber):'等待展開的古詩畫卷',{previewImmediately:true});
  if($('#record-unfold-note'))$('#record-unfold-note').textContent='左右滑動，看畫讀詩';
  $('.record-progress').innerHTML=poem.lines.map((_,i)=>'<i class="'+(s.reading[i]?'done ':'')+(i===currentLine?'current':'')+'"></i>').join('');
  const next='<button class="button primary" data-action="record-next">'+(currentLine===poem.lines.length-1?'看看成果':'下一句')+icon('arrow-right')+'</button>';
  let content;
  if(recordStep==='read'){
    content=verseHTML(line,'active')+'<div class="record-model">'+demoButtonHTML()+'<button class="button pinyin-command" data-action="pinyin" aria-pressed="'+showPinyin+'">'+icon('languages')+'<span>'+(showPinyin?'隱藏拼音':'顯示拼音')+'</span></button></div><div id="record-controls">'+recordControlsHTML()+'</div>';
  }else if(recordStep==='extension'){
    content='<div class="record-extension"><div class="record-review"><button class="focus-word" data-action="word-tts" data-value="快" data-pinyin="kuài" aria-label="聽快，kuài 的讀音" aria-pressed="false"><ruby>快<rt>kuài</rt></ruby>'+icon('volume-2')+'</button></div><p class="extension-final">韻母 <strong>uai</strong></p><p class="record-word-hint">點字聽音，跟着讀一讀。</p><div class="record-actions"><button class="button primary" data-action="record-extension-back">'+icon('arrow-left')+'返回讀詩</button></div></div>';
  }else if(recordStep==='result'){
    content='<div class="record-feedback"><img class="feedback-motif" src="'+poemMotif()+'" width="64" height="64" alt=""><div class="record-result '+scoreBand(result.total_score)+'" aria-label="這次朗讀'+result.total_score+'分">'+result.total_score+'<small>分</small></div><h2 tabindex="-1" class="record-feedback-title">'+esc(result.grade)+'</h2><div class="record-actions"><button class="button" data-action="record-retry">'+icon('rotate-ccw')+'再讀一次</button>'+next+'</div></div>';
  }else{
    recordWordIndex=clamp(recordWordIndex,0,weak.length-1);const word=weak[recordWordIndex],parts=syllableParts(word,line);
    const cardId=result.recordingId||poem.id+'-'+currentLine+'-'+result.total_score;
    if(recordCards.id!==cardId){clearTimeout(recordCards.timer);recordCards={id:cardId,seen:0,open:false,timer:0};}
    recordCards.seen=Math.max(recordCards.seen,recordWordIndex);
    const locked=cardsLocked()?' disabled':'',dots='<span class="record-card-dots" aria-hidden="true">'+weak.map((_,i)=>'<i class="'+(i===recordWordIndex?'current':i<=recordCards.seen?'seen':'')+'"></i>').join('')+'</span>';
    content='<div class="record-word-heading"><span>這句 <b class="score-chip '+scoreBand(result.total_score)+'">'+result.total_score+'</b> 分</span><span>第 '+(recordWordIndex+1)+' / '+weak.length+' 個字</span></div><div class="record-review"><button class="focus-word" data-action="word-tts" data-value="'+esc(word.c)+'" data-pinyin="'+esc(word.p)+'" aria-label="聽'+esc(word.c)+'的讀音"><ruby>'+esc(word.c)+'<rt>'+esc(word.p)+'</rt></ruby>'+icon('volume-2')+'</button></div>'+syllablePartsHTML(parts,word.c)+'<p class="record-word-hint">'+syllableHint(parts)+'</p><div class="record-word-pager"><button class="icon-button" data-action="record-word-step" data-value="-1" aria-label="上一個字" '+(recordWordIndex===0?'disabled':'')+'>'+icon('chevron-left')+'</button>'+dots+'<button class="icon-button" data-action="record-word-step" data-value="1" aria-label="下一個字" '+(recordWordIndex===weak.length-1?'disabled':'')+'>'+icon('chevron-right')+'</button></div><p class="record-cards-note" role="status">'+(locked?cardsNote(weak.length):CARDS_DONE)+'</p><div class="record-actions"><button class="button" data-action="record-retry"'+locked+'>'+icon('rotate-ccw')+'再讀一次</button>'+next.replace('>',locked+'>')+'</div>';
  }
  $('#record-tool').dataset.step=recordStep;delete $('#record-tool').dataset.cardEnter;
  const extensionEntry=poem.id===2&&recordStep!=='extension'?'<button class="text-button extension-entry" data-action="record-extension" '+(recordBusy?'disabled':'')+'>拓展字：快</button>':'';
  $('#record-tool').innerHTML=(readingProgress(s,poem).credited?'<p class="record-credit-note" role="status">這篇已完成。第七句可自由重讀，取得評分。</p>':'')+'<div class="record-counter"><span>'+(recordStep==='extension'?'拓展字 · 不計分':'第 '+(currentLine+1)+' / '+poem.lines.length+' 句')+'</span>'+(result&&recordStep==='read'?'<button class="text-button" data-action="record-feedback" '+(recordBusy?'disabled':'')+'>'+icon('check')+'看看這句成果</button>':recordStep==='read'&&!extensionEntry?'<img class="practice-motif" src="'+poemMotif()+'" width="40" height="40" alt="">':'')+extensionEntry+'</div>'+content;
  $('#record-bottom').innerHTML=recordStep==='extension'||recordStep==='read'?'':recordings.has(poem.id+'-'+currentLine)?'<button class="text-button" data-action="replay" data-value="'+currentLine+'">'+icon('headphones')+'我的錄音</button>':'';
  updateLineNav();
  setRecordingBusy();
  icons();
  if(recordStep==='words')openCardsSoon();
}
function updateLineNav(){
  const locked=cardsLocked(),tool=$('#record-tool');if(tool)tool.dataset.cardsLocked=String(locked);
  document.querySelectorAll('[data-action="record-step"]').forEach(b=>b.disabled=recordBusy||locked||(Number(b.dataset.value)<0?currentLine===0:currentLine===poem.lines.length-1));
}
// Weak-word cards: 再讀一次 and 下一句 (and the line arrows and painting swipe) wait
// until the last card has been on screen for a moment, outside the self-check.
const CARDS_OPEN_MS=1500,CARDS_DONE='看完了，可以繼續了',cardsNote=n=>n>1?'左右滑動看完所有錯字卡，才可以繼續喔':'看完這張錯字卡，才可以繼續喔';
function cardsLocked(){return view==='record'&&recordStep==='words'&&!recordCards.open;}
function openCardsSoon(){
  if(recordCards.open||recordCards.timer||selfCheck||!cardsLocked()||recordWordIndex<recordWeakWords().length-1)return;
  const id=recordCards.id;
  recordCards.timer=setTimeout(()=>{
    if(recordCards.id!==id)return;recordCards.timer=0;
    if(selfCheck||!cardsLocked()||recordWordIndex<recordWeakWords().length-1)return;
    recordCards.open=true;$('#record-tool .record-actions')?.querySelectorAll('button').forEach(b=>b.disabled=false);
    const note=$('#record-tool .record-cards-note');if(note)note.textContent=CARDS_DONE;updateLineNav();
  },CARDS_OPEN_MS);
}
function stepRecordCard(step){
  const weak=recordWeakWords(),next=clamp(recordWordIndex+step,0,weak.length-1);
  if(recordBusy||recordStep!=='words'||next===recordWordIndex)return;
  recordWordIndex=next;setRecordStep('words');
  const tool=$('#record-tool');if(tool)tool.dataset.cardEnter=step>0?'next':'previous';
}
// The pupil's choice after the cards, once per recording whose cards were logged as shown.
function cardChoice(choice){
  const id=state(poem).reading[currentLine]?.recordingId;
  if(recordStep!=='words'||!cardsShown.has(id))return;
  const attemptId=cardsShown.get(id);cardsShown.delete(id);
  research.emit('answer_submitted',timedResearch('answer_submitted',{activity:'read',poemId:poem.id,attemptId,itemId:'p'+poem.id+'.l'+currentLine+'.cards',response:{choiceId:choice},result:{status:'completed',score:null,correct:null},context:{lineIndex:currentLine,position:Math.min(200,recordCards.seen+1),total:Math.min(200,recordWeakWords().length)}}));
}
// Cards turn with a sideways swipe or drag (touch, pen or mouse); vertical moves still scroll.
document.addEventListener('pointerdown',e=>{
  cardDrag=null;
  const tool=e.target.closest?.('#record-tool[data-step=words]');
  if(!tool||e.button!==0||e.isPrimary===false||recordBusy||e.target.closest('.record-actions,.record-word-pager'))return;
  cardDrag={id:e.pointerId,x:e.clientX,y:e.clientY,tool,horizontal:false};
});
document.addEventListener('pointermove',e=>{
  const drag=cardDrag;if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.horizontal){if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){cardDrag=null;return;}if(Math.abs(dx)<8)return;drag.horizontal=true;drag.tool.dataset.swiping='true';}
  drag.tool.style.setProperty('--card-dx',Math.max(-90,Math.min(90,dx))+'px');
});
function endCardDrag(e,cancelled){
  const drag=cardDrag;if(!drag||e.pointerId!==drag.id)return;cardDrag=null;
  delete drag.tool.dataset.swiping;drag.tool.style.removeProperty('--card-dx');
  if(!drag.horizontal)return;
  cardClickBlock=performance.now()+400;
  const dx=e.clientX-drag.x;if(!cancelled&&Math.abs(dx)>=40)stepRecordCard(dx<0?1:-1);
}
document.addEventListener('pointerup',e=>endCardDrag(e,false));
document.addEventListener('pointercancel',e=>endCardDrag(e,true));
document.addEventListener('click',e=>{if(performance.now()<cardClickBlock&&e.target.closest?.('#record-tool')){e.preventDefault();e.stopImmediatePropagation();}},true);
// Colour band of a sentence or poem score: the same 80 / 60 cut-offs as each
// word's status (core.mjs mapAssessment), so a score and its words agree.
function scoreBand(score){return typeof score!=='number'||!Number.isFinite(score)?'unknown':score<60?'error':score<80?'warn':'ok';}
// The word score ignores the tone, so a clearly wrong tone is practised too.
function recordWeakWords(){return weakWordsFor(state(poem).reading[currentLine],poem.lines[currentLine]);}
// school69 card-order study: each recording gets one order at random (from its own
// random id, so a reload keeps it) and the order shown is logged. position = the
// line's order; tonefirst = wrong tones, then wrong or unclear initials/finals and
// unread characters, then the rest, each group in line order.
function cardOrderArm(result){const last=String(result?.recordingId||'').slice(-1);return /^[0-9a-f]$/i.test(last)&&parseInt(last,16)%2?'tonefirst':'position';}
function weakWordsFor(result,line){
  const weak=result?.words?.filter(w=>Number.isFinite(w.score)&&(w.score<80||w.missing===true||syllableParts(w,line)?.tone.state==='miss'))||[];
  if(cardOrderArm(result)!=='tonefirst')return weak;
  const rank=w=>{const parts=syllableParts(w,line);if(parts?.tone?.state==='miss')return 0;if(w.missing===true||parts?.missing||['miss','near'].includes(parts?.initial?.state)||['miss','near'].includes(parts?.final?.state))return 1;return 2;};
  return weak.map((w,order)=>({w,order,rank:rank(w)})).sort((a,b)=>a.rank-b.rank||a.order-b.order).map(({w})=>w);
}
const partStates={ok:['check','讀對了'],near:['','差一點'],miss:['x','要再練'],unknown:['','未能判斷'],none:['','沒有聲母']};
function syllablePartsHTML(parts,char){
  if(!parts||parts.missing)return '';
  const card=(name,sound,state,label=partStates[state][1])=>'<li class="syllable-part '+state+'"><span class="part-name">'+name+'</span><strong class="part-sound">'+esc(sound)+'</strong><span class="part-state">'+(partStates[state][0]?icon(partStates[state][0]):'')+esc(label)+'</span></li>';
  const {initial,final,tone}=parts;
  return '<ul class="syllable-parts" aria-label="'+esc(char)+'的聲母、韻母和聲調">'+card('聲母',initial.sound||'—',initial.state)+card('韻母',final.sound,final.state)+card('聲調',toneName(tone.tone),tone.state,tone.state==='miss'?'像'+toneName(tone.heard):undefined)+'</ul>';
}
// Every part a report card names, so a pupil sees each thing to fix.
function partIssues(parts){
  if(!parts)return [];
  if(parts.missing)return ['漏讀'];
  const issues=[['聲母',parts.initial],['韻母',parts.final]].filter(([,part])=>['near','miss'].includes(part.state)).map(([name,part])=>name+(part.state==='miss'?'錯誤':'不準'));
  if(parts.tone.state==='miss')issues.push('聲調錯誤');
  if(!issues.length&&[parts.initial,parts.final,parts.tone].every(part=>['ok','none'].includes(part.state)))issues.push('讀清楚一點');
  return issues;
}
function syllableHint(parts){
  if(!parts)return '再練這個字，點字聽讀音。';
  if(parts.missing)return '這個字好像沒有讀出來，點字聽一聽，再讀一次。';
  const {initial,final,tone}=parts,weak=[['聲母',initial],['韻母',final]].filter(([,part])=>['near','miss'].includes(part.state)).map(([name])=>name);
  const notes=[];
  if(weak.length)notes.push('留意'+weak.join('、'));
  if(tone.state==='miss')notes.push('應讀'+toneName(tone.tone)+'，聽起來像'+toneName(tone.heard));
  if(notes.length)return notes.join('；')+'。點字聽讀音，再跟讀。';
  if([initial,final,tone].every(part=>['ok','none'].includes(part.state)))return '聲母、韻母、聲調都對了，再讀得清楚響亮一點。';
  return '再練這個字，點字聽讀音。';
}
function setRecordingBusy(){
  if(recordBusy)poemSwipe?.cancel();
  const layout=$('.record-layout');if(layout)layout.dataset.recordBusy=String(recordBusy);
  document.querySelectorAll('.record-bottom button,[data-action="line-tts"],[data-action="poem-heading-audio"],[data-action="pinyin"],[data-action="record-extension"]').forEach(button=>button.disabled=recordBusy);
  shishi?.update({disabled:recordBusy});
}
function setRecordStep(step,focus=true){
  stopMedia();recordStep=step;renderRecord();
  if(focus){const target=$('#record-tool .focus-word, #record-tool .record-feedback-title, #record-tool [data-action="record-start"]');target?.focus({preventScroll:true});}
}
// 先讀後聽: on the waiting lines 聽示範 opens once the pupil has read the line that day.
function demoButtonHTML(){
  const waits=demoWaitsNow(poem,currentLine);
  return '<button class="button'+(waits?' demo-waiting':'')+'" data-action="line-tts"'+(waits?' aria-label="先自己讀一次，再聽示範"':'')+'>'+icon('volume-2')+(waits?'先讀再聽':'聽示範')+'</button>';
}
function stepRecordLine(step){
  if(recordBusy||cardsLocked())return;const next=clamp(currentLine+step,0,poem.lines.length-1);if(next===currentLine)return;
  currentLine=next;recordWordIndex=0;setRecordStep('read',false);shishi?.pause(false);
}
function recordControlsHTML(){
  const pending=pendingRecordings.get(`${poem.id}-${currentLine}`);
  // A refused microphone keeps this browser's one step on screen until a retry, another line or page.
  if(micDenied!==routeVersion+':'+poem.id+'-'+currentLine)micDenied='';
  // No recording API in this browser: the notice stays (no button to press again) until the page is reloaded.
  if(recordUnsupported&&!recordBusy)return '<div class="record-recovery record-mic-denied"><p class="record-mic-title">這個瀏覽器不能錄音</p><p class="record-status" id="record-status" role="status">'+esc(unsupportedHelp(navigator))+'</p></div>';
  // A score already being paid for: no resend or re-record until it settles
  // (the request is time-limited, then this line shows its result or retry).
  if(pending?.scoring&&!recordBusy)return '<div class="record-recovery"><p class="record-status" id="record-status" role="status"><span class="spinner"></span> 正在等候評測，錄音已保留</p><button class="text-button" data-action="record-pending-play">'+icon('headphones')+'聽我的錄音</button></div>';
  if(pending&&!recordBusy){
    return '<div class="record-recovery"><p class="record-status" id="record-status" role="status">'+esc(pending.message||'錄音已保留，可以再送一次。')+'</p><div class="record-actions">'+(pending.canRetry?'<button class="button primary" data-action="record-send">'+icon('send')+'再送一次</button>':'')+'<button class="button" data-action="record-start">'+icon('mic')+'重新朗讀</button></div><button class="text-button" data-action="record-pending-play">'+icon('headphones')+'聽我的錄音</button></div>';
  }
  // Where the browser keeps refusing until the page is reloaded, 重新載入 is the main button.
  if(micDenied&&!recordBusy){const reload=micNeedsReload(navigator),retry='<button class="button'+(reload?'':' primary')+'" data-action="record-start">'+icon('mic')+'再試一次</button>',again='<button class="button'+(reload?' primary':'')+'" data-action="record-reload">'+icon('refresh-cw')+'重新載入</button>';return '<div class="record-recovery record-mic-denied"><p class="record-mic-title">麥克風未開啟</p><p class="record-status" id="record-status" role="status">'+esc(micDeniedHelp(navigator))+'</p><div class="record-actions">'+(reload?again+retry:retry+again)+'</div></div>';}
  return '<div class="record-actions"><button class="mic-button" data-action="record-start" aria-label="開始朗讀">'+icon('mic')+'<span>開始朗讀</span></button></div><p class="record-status" id="record-status" role="status"></p>';
}
function assessmentStatus(message){const controls=$('#record-controls');if(controls)controls.innerHTML='<p class="record-status" role="status"><span class="spinner"></span> '+esc(message)+'</p>';}
// 輕量自查 (school69): after every SELF_CHECK_EVERY recordings of a poem (any lines, in
// any mix) the pupil marks the characters they think they misread while the line is
// scored. The n-th painting given for a poem is the painting of its n-th line, round
// and round; 跳過 gives none, so the same painting waits for the next time. The counts
// travel with the poem's progress to the pupil's other devices.
// It also comes once when the pupil has first read every line of the poem (count starts
// again from there), unless the eight-recording check already came before that.
const SELF_CHECK_EVERY=8;
let selfCheck=null;
function selfCheckCount(value){const n=key=>Math.max(0,Math.trunc(Number(value?.[key]))||0);return {reads:n('reads'),checks:Math.max(n('checks'),n('gifts')),gifts:n('gifts'),lines:n('lines')};}
function maybeSelfCheck(p,index,blob,audit,durationMs){
  if(durationMs<1500||blob.size<100)return;
  const s=state(p),count=selfCheckCount(s.selfCheck);
  count.reads++;
  const before=count.lines;count.lines|=1<<index;
  const finished=!count.checks&&before!==count.lines&&count.lines===2**p.lines.length-1;
  if(count.reads<SELF_CHECK_EVERY&&!finished){s.selfCheck=count;persist();return;}
  count.reads=0;count.checks++;s.selfCheck=count;persist();
  const line=p.lines[index],pictureLine=count.gifts%p.lines.length;
  selfCheck?.handle.close();
  const handle=openSelfCheck({clauses:selfCheckClauses(line.text,line.pinyin),caption:p.lines[pictureLine].text,
    picture:imageAsset('media/selfcheck-v3/p'+p.id+'-l'+(pictureLine+1)+'.webp'),
    stillURL:imageAsset('media/shishi/guide-still-20260919a.webp'),waveURL:imageAsset('media/shishi/guide-wave-20260919a.webp'),
    speak:(text,button)=>{if(text)void speak(text,'',button);else if(activeSpeechButton?.closest?.('.self-check'))stopTransient();},
    onAnswer:({choice,tapped,elapsedMs,selectionChanges})=>{
      if(choice!=='skipped'){const kept=selfCheckCount(state(p).selfCheck);kept.gifts++;state(p).selfCheck=kept;persist();if(school.enabled)queueReading(p);}
      research.emit('answer_submitted',{activity:'read',poemId:p.id,attemptId:audit.attemptId,itemId:'p'+p.id+'.l'+index+'.selfcheck',
      response:{choiceId:choice,...(tapped.length?{placements:tapped.slice(0,30).map(i=>({slotId:'c'+i,choiceId:'tapped'}))}:{})},
      result:{status:choice==='skipped'?'skipped':'completed',score:null,correct:null},
      metrics:{elapsedMs:Math.min(21600000,elapsedMs),selectionChanges:Math.min(1000,selectionChanges)},
      context:{lineIndex:index,position:Math.min(200,count.checks),total:p.lines.length}});
    },
    onClose:()=>{if(selfCheck?.handle!==handle)return;selfCheck=null;if(view==='record'&&poem===p&&recordStep==='words')openCardsSoon();if(view==='record'&&poem===p)$('#record-tool .focus-word, #record-tool .record-feedback-title, #record-tool [data-action="record-start"]')?.focus({preventScroll:true});}});
  selfCheck={handle,blob};
}
async function startRecording() {
  if(recordBusy)return;if(recordUnsupported){recordStep='read';renderRecord();return;}
  stopMedia();cancelRecording();recordBusy=true;micDenied='';
  // Warm the relay now so a cold connection is not paid for when the score is awaited.
  prewarmAssessment();
  recordStep='read';renderRecord();
  const version=routeVersion,generation=recordingVersion,p=poem,index=currentLine;
  recordResearch=research.context({activity:'read',itemId:'p'+p.id+'.l'+index});
  const audit=recordResearch;
  research.emit('attempt_started',{activity:'read',poemId:audit.poemId,attemptId:audit.attemptId,itemId:audit.itemId,context:{pinyinShown:showPinyin===true,lineIndex:index,...studyContext(p,index)}});
  const tOpen=performance.now();recordStopReason='manual';
  const isCurrent=()=>version===routeVersion&&generation===recordingVersion;
  const controls=$('#record-controls');controls.innerHTML='<p class="record-status"><span class="spinner"></span> 正在開啟麥克風…看到提示請按「允許」</p>';
  try {
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Object.assign(new Error('此瀏覽器未能使用錄音，請使用新版 Safari、Chrome 或 Edge。'),{code:'AUDIO_UNSUPPORTED'});
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)throw Object.assign(new Error('此瀏覽器未能使用錄音，請使用新版 Safari、Chrome 或 Edge。'),{code:'AUDIO_UNSUPPORTED'});
    const context=new Audio();recordContext=context;
    // Start audio activation during the tap itself, before the permission prompt on Safari.
    context.resume().catch(()=>{});
    const acquired=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
    if(!isCurrent()){acquired.getTracks().forEach(t=>t.stop());return;}
    stream=acquired;
    if(!isCurrent()){acquired.getTracks().forEach(t=>t.stop());if(context.state!=='closed')context.close().catch(()=>{});return;}
    const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    const localRecorder=new MediaRecorder(acquired,mime?{mimeType:mime}:{});recorder=localRecorder;const chunks=[];
    localRecorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    localRecorder.onerror=event=>{research.emit('error',{activity:'read',poemId:audit.poemId,attemptId:audit.attemptId,itemId:audit.itemId,error:{code:researchErrorCode(event.error),retryable:true},context:researchErrorContext(event.error)});if(!isCurrent())return;cancelRecording();renderRecord();toast(recordingErrorMessage(event.error));};
    localRecorder.onstop=()=>{acquired.getTracks().forEach(t=>t.stop());if(isCurrent()){research.emit('recording_stopped',{activity:'read',poemId:audit.poemId,attemptId:audit.attemptId,itemId:audit.itemId,metrics:{audioDurationMs:Math.max(0,Math.min(600000,Date.now()-recordStarted))},context:{stopReason:recordStopReason}});stream=null;clearInterval(recordTimer);const blob=new Blob(chunks,{type:localRecorder.mimeType});
      if(studyUser&&Date.now()-recordStarted>=1500&&blob.size>=100){
        noteAttempt(state(p),index);persist();
        if(poem===p&&currentLine===index){const holder=document.createElement('div');holder.innerHTML=demoButtonHTML();const old=$('.record-model [data-action="line-tts"]');if(old){holder.firstChild.disabled=old.disabled;old.replaceWith(holder.firstChild);}}
      }
      maybeSelfCheck(p,index,blob,audit,Date.now()-recordStarted);assessRecording(blob,p,index,version,generation,context);}};
    localRecorder.start();pendingRecordings.delete(`${p.id}-${index}`);recordStarted=Date.now();
    research.emit('recording_started',{activity:'read',poemId:audit.poemId,attemptId:audit.attemptId,itemId:audit.itemId,...researchExtra(()=>{const type=String(localRecorder.mimeType||'').toLowerCase();return {metrics:{latencyMs:Math.min(600000,Math.max(0,Math.round(performance.now()-tOpen)))},context:{recorderFormat:type===''?'default':type.includes('webm')?(type.includes('opus')?'webm-opus':'webm'):type.includes('mp4')?'mp4':type.includes('ogg')?'ogg':'other'}};})});
    controls.innerHTML=`<div class="record-wave live">${'<span></span>'.repeat(19)}</div><div class="record-actions"><button class="mic-button recording" data-action="record-stop" aria-label="完成錄音" title="完成錄音">${icon('square')}<span>讀好了</span></button></div><p class="record-status" id="record-status">錄音中 · 0:00</p>`;icons();
    recordTimer=setInterval(()=>{const seconds=Math.floor((Date.now()-recordStarted)/1000);const status=$('#record-status');if(status)status.textContent=`錄音中 · 0:${String(seconds).padStart(2,'0')}`;if(seconds>=30){recordStopReason='time-limit';stopRecording();}},250);
  } catch(error) {
    // How long a refusal took tells a declined prompt (seconds) from a browser that refused without asking.
    const denied=['NotAllowedError','SecurityError'].includes(error?.name);
    research.emit('error',{activity:'read',poemId:audit.poemId,attemptId:audit.attemptId,itemId:audit.itemId,error:{code:researchErrorCode(error),retryable:true},context:researchErrorContext(error),...researchExtra(()=>denied?{metrics:{latencyMs:Math.min(600000,Math.max(0,Math.round(performance.now()-tOpen)))}}:{})});
    if(!isCurrent())return;cancelRecording();
    // A refused microphone shows steps that stay (not a passing toast); a kept recording keeps its resend instead.
    if(error?.code==='AUDIO_UNSUPPORTED'){recordUnsupported=true;renderRecord();}
    else if(denied&&!pendingRecordings.has(`${p.id}-${index}`)){micDenied=version+':'+p.id+'-'+index;renderRecord();}
    else{renderRecord();toast(denied?'請先允許使用麥克風：'+micDeniedHelp(navigator,{keep:true}):recordingErrorMessage(error));}
  }
}
function stopRecording(){if(recorder?.state==='recording'){recorder.stop();$('#record-controls').innerHTML='<p class="record-status"><span class="spinner"></span> 正在聆聽你的朗讀</p>';}}
async function assessRecording(blob,p,index,version,generation,context,existing=null) {
  const isCurrent=()=>version===routeVersion&&generation===recordingVersion,tAssess=performance.now();let uploadPath=null;
  const key=`${p.id}-${index}`,pending=existing||{blob,encoded:null,compact:undefined,recordingId:crypto.randomUUID(),recordedAt:Date.now(),canRetry:true,message:'錄音已保留，可以再送一次。',researchContext:recordResearch};
  // Leaving the page only stops UI updates; a returned score is kept while this
  // recording is still the line's latest one and the session is unchanged.
  const latest=()=>!sessionLocked&&pendingRecordings.get(key)===pending;
  const controller=new AbortController();pending.scoring=true;let committed=false,abortRecorded=false;
  const failed=(code,ctx,retryable=true)=>research.emit('error',{activity:'read',poemId:p.id,attemptId:pending.researchContext?.attemptId,itemId:'p'+p.id+'.l'+index,error:{code,retryable},...(ctx?{context:ctx}:{})});
  // Logout records the abort at once, so it is uploaded before the closing span.
  scoringRequests.set(controller,()=>{if(!controller.signal.aborted){abortRecorded=true;failed('aborted');}controller.abort();});
  const closeContext=()=>{if(context?.state!=='closed')context?.close().catch(()=>{});if(recordContext===context)recordContext=null;context=null;};
  // A resend has no recorder context; open one to convert (as the PCM fallback does).
  const openContext=()=>{if(!context||context.state==='closed'){const Audio=window.AudioContext||window.webkitAudioContext;context=Audio?new Audio():null;}return context;};
  try {
    if(blob.size>=100)pendingRecordings.set(key,pending);
    // The recorder's own compact Opus/AAC bytes go first: several times smaller
    // on the slow inbound leg, decoded on the origin to the same 16 kHz PCM.
    // Only a definite refusal before scoring falls back to browser PCM, once.
    if(pending.compact===undefined&&!pending.encoded)pending.compact=await compactRecording(blob);
    if(!pending.compact&&!pending.encoded)pending.encoded=await encodeRecording(blob,openContext());
    if(!isCurrent())return;
    if(pending.encoded)closeContext();
    // One id per recording: an automatic or manual resend of the same audio gets the first score instead of a second one.
    pending.requestId||=crypto.randomUUID();
    const payload=audio=>({...audio,requestId:pending.requestId,poemId:p.id,refText:p.lines[index].simplified,...(collectResearch?{researchContext:pending.researchContext}: {})});
    const options={signal:controller.signal,onRetry:()=>{research.emit('retry',{activity:'read',poemId:p.id,attemptId:pending.researchContext?.attemptId,itemId:'p'+p.id+'.l'+index,retryCount:1});if(isCurrent())assessmentStatus('正在重新連線，錄音已保留');},onWaiting:()=>{if(isCurrent())assessmentStatus('正在等候評測，錄音已保留');}};
    let raw;
    if(pending.encoded){uploadPath='pcm';raw=await submitAssessment(payload({audio:pending.encoded}),options);}
    else {
      try{uploadPath='compact';raw=await submitAssessment(payload({audio:pending.compact.audio,audioFormat:pending.compact.audioFormat}),options);}
      catch(error){
        if(error?.code!=='TRANSCODE')throw error;
        pending.compact=null;
        if(!isCurrent())return;
        pending.encoded=await encodeRecording(blob,openContext());closeContext();
        if(!isCurrent())return;
        uploadPath='pcm-fallback';raw=await submitAssessment(payload({audio:pending.encoded}),options);
      }
    }
    if(raw.researchRecorded===false)research.emit('error',{activity:'read',poemId:p.id,attemptId:pending.researchContext?.attemptId,itemId:'p'+p.id+'.l'+index,error:{code:'storage_unavailable',retryable:true}});
    if(!latest())return;
    const result=mapAssessment(raw,p.lines[index]);result.words=result.words.map(w=>({...w,lineIndex:index}));result.recordingId=pending.recordingId;const s=state(p);s.reading[index]=result;if(studyUser)noteScore(s,index,result.total_score);s.report='';s.updatedAt=Date.now();
    // Saving is independent of grading: return the score immediately, then
    // upload privately with a durable retry queue. No second SOE call is needed.
    void recordings.save({poemId:p.id,lineIndex:index,recordingId:pending.recordingId,recordedAt:pending.recordedAt,audio:pending.encoded||pending.compact.audio,...(pending.encoded?{}:{audioFormat:pending.compact.audioFormat}),blob});
    research.emit('feedback_shown',{activity:'read',poemId:p.id,attemptId:pending.researchContext?.attemptId,itemId:'p'+p.id+'.l'+index,result:{status:'completed',score:result.total_score,correct:null},...researchExtra(()=>({metrics:{latencyMs:Math.min(600000,Math.max(0,Math.round(performance.now()-tAssess)))},context:{...(uploadPath?{uploadPath}:{}),resend:existing!==null}}))});
    pendingRecordings.delete(key);
    const cards=weakWordsFor(result,p.lines[index]);
    if(cards.length){
      cardsShown.set(result.recordingId,pending.researchContext?.attemptId);if(cardsShown.size>50)cardsShown.delete(cardsShown.keys().next().value);
      research.emit('item_presented',timedResearch('item_presented',{activity:'read',poemId:p.id,attemptId:pending.researchContext?.attemptId,itemId:'p'+p.id+'.l'+index+'.cards',response:{choiceId:'order-'+cardOrderArm(result)},context:{lineIndex:index,optionOrder:cards.slice(0,30).map(w=>Number.isInteger(w.i)?'c'+w.i:'x')}}));
    }
    if(state(p).reading.every(Boolean))research.emit('activity_end',{activity:'read',poemId:p.id,attemptId:pending.researchContext?.attemptId,itemId:'p'+p.id+'.reading',result:{status:'completed',score:null,correct:null}});
    committed=true;if(isCurrent()){recordStep='result';recordWordIndex=0;}
    queueReading(p,{lineIdx:index,lineScore:result.total_score});
  } catch(error) {
    // A refused line or recording (REJECTED) offers 重新朗讀 only, never the same audio again.
    const rejected=error?.code==='REJECTED';
    if(!abortRecorded)failed(researchErrorCode(error),researchErrorContext(error),!rejected);
    pending.canRetry=!rejected&&Boolean(error.canRetry||pending.encoded||pending.compact);pending.message=recordingErrorMessage(error);
    if(isCurrent()){recordStep='read';if(!pendingRecordings.has(key))toast(pending.message);}
  }
  finally {
    closeContext();scoringRequests.delete(controller);pending.scoring=false;
    if(selfCheck?.blob===blob)selfCheck.handle.scoreReady(committed?'ok':'failed');
    if(isCurrent()){cancelRecording();setRecordStep(recordStep);}
    // The pupil came back to this line (its reading or older result) or its
    // report while it was scored. Audio playing on the report is not cut off.
    else if(!sessionLocked&&!recordBusy&&poem===p){
      if(view==='record'&&currentLine===index){
        if(committed&&['read','result','words'].includes(recordStep)){recordWordIndex=0;setRecordStep('result',false);}
        else if(!committed&&recordStep==='read'&&$('#record-controls')){$('#record-controls').innerHTML=recordControlsHTML();icons();}
      }
      else if(view==='report'&&committed&&!activeSpeechButton)renderReport();
    }
  }
}
function retryRecording(){
  const pending=pendingRecordings.get(`${poem.id}-${currentLine}`);if(recordBusy||!pending?.canRetry||pending.scoring)return;
  stopMedia();cancelRecording();recordBusy=true;recordStep='read';renderRecord();assessmentStatus('正在再送錄音');
  assessRecording(pending.blob,poem,currentLine,routeVersion,recordingVersion,null,pending);
}
async function replayPendingRecording(button){
  const pending=pendingRecordings.get(`${poem.id}-${currentLine}`);if(recordBusy||!pending)return;
  if(activeSpeechButton===button){stopMedia();return;}
  stopMedia();const version=speechVersion,route=routeVersion;activeSpeechButton=button;speechState(button,'playing');
  const finished=await playBlob(pending.blob,{sourceKind:'recording',lineIndex:currentLine});
  if(version!==speechVersion||route!==routeVersion)return;
  if(!finished)toast('錄音暫時無法播放，可以重新朗讀。');stopTransient();
}
async function replay(index,button=null) {
  if(button&&activeSpeechButton===button){stopMedia();return;}
  const sources=(index===null?poem.lines.map((_,i)=>[i,recordings.source(poem.id+'-'+i)]):[[index,recordings.source(poem.id+'-'+index)]]).filter(([,source])=>source);
  if(!sources.length){toast('還沒有這一句的錄音，讀一次就能保存。');return;}
  stopMedia();const version=speechVersion,route=routeVersion;activeSpeechButton=button;speechState(button,'playing');
  try{for(const [lineIndex,source] of sources){const meta={sourceKind:'recording',lineIndex};const finished=await(typeof source==='string'?playSource(source,false,1,meta):playBlob(source,meta));if(version!==speechVersion||route!==routeVersion)return;if(!finished)throw new Error('playback');}}
  catch{if(version===speechVersion&&route===routeVersion)toast('錄音暫時無法播放。');}
  finally{if(version===speechVersion&&route===routeVersion)stopTransient();}
}
function poemAssessment(p=poem) {
  return mergeAssessments(state(p).reading.map((result,lineIndex)=>result?{...result,words:result.words.map(w=>({...w,lineIndex}))}:null));
}
function soundButton(sample,target=false) {
  const {char,pinyin}=focusSound(sample);
  return '<button class="sound-word" data-action="word-tts" data-value="'+esc(char)+'" data-pinyin="'+esc(pinyin)+'" aria-label="聽'+esc(char)+'，'+esc(pinyin)+'的讀音" aria-pressed="false"><ruby>'+esc(char)+'<rt>'+esc(pinyin)+'</rt></ruby><small class="sound-context">'+esc(sample.text)+'</small>'+icon('volume-2')+'</button>';
}
function pronunciationHTML(result) {
  const practice=getPronunciationPractice(result,poem);
  if(!practice.items.length)return '<section class="practice-section"><div class="section-heading"><h2>'+icon('badge-check')+'字音小練習</h2></div><p class="practice-intro">'+((practice.unknownWords.length||!practice.assessedCount)?'有些字未取得分數，可以回到原句再讀一次。':'已評測的字都達到80分了，繼續保持！')+'</p></section>';
  practiceIndex=Math.min(practiceIndex,practice.items.length-1);
  return '<section class="practice-section" id="practice-section"><div id="focused-practice"></div></section>';
}
function renderFocusedPractice() {
  const item=getPronunciationPractice(poemAssessment(),poem).items[practiceIndex];if(!item||!$('#focused-practice'))return;
  const index=item.lineIndex,canReplay=Number.isInteger(index)&&recordings.has(poem.id+'-'+index);
  const count=getPronunciationPractice(poemAssessment(),poem).items.length;
  const content=practiceMode==='compare'?'<button class="text-button practice-back" data-action="practice-back">'+icon('chevron-left')+'返回字音</button><h3 class="comparison-title">相似字，聽聽看</h3><div class="contrast-pair">'+item.contrasts.slice(0,3).map(s=>soundButton(s)).join('')+'</div><div class="practice-actions"><button class="button" data-action="practice-sequence" data-value="'+practiceIndex+'" aria-pressed="false">'+icon('audio-lines')+'連續聽字音</button></div>':'<div class="practice-selector"><button class="practice-pick focus-word selected" data-action="practice-word" data-value="'+practiceIndex+'" aria-pressed="true" aria-label="聽'+esc(item.char)+'的讀音"><ruby>'+esc(item.char)+'<rt>'+esc(item.pinyin)+'</rt></ruby>'+icon('volume-2')+'</button></div><p class="practice-tip">'+esc(item.tip)+'</p><div class="practice-actions">'+(item.contrasts.length?'<button class="button" data-action="practice-compare">'+icon('ear')+'聽相似字</button>':'')+'</div>';
  $('#focused-practice').innerHTML='<div class="practice-card" data-mode="'+practiceMode+'"><div class="practice-card-heading"><h3>字音小練習</h3><div class="practice-pager"><button class="icon-button" data-action="practice-step" data-value="-1" aria-label="上一個字" '+(practiceIndex===0?'disabled':'')+'>'+icon('chevron-left')+'</button><span>'+(practiceIndex+1)+' / '+count+'</span><button class="icon-button" data-action="practice-step" data-value="1" aria-label="下一個字" '+(practiceIndex===count-1?'disabled':'')+'>'+icon('chevron-right')+'</button></div></div>'+content+'</div>';
  icons();
}
function quickAdvice(result){
  const practice=getPronunciationPractice(result,poem),item=practice.items[0],grade=studentGrade();
  if(item){
    const word='「'+item.char+'」（'+item.pinyin+'）',second=practice.items[1];
    return [
      '先練「'+item.char+'」吧。點「練字音」，聽一聽，再跟着讀兩次。一次練好一個字就很棒！',
      '這次先練'+word+'。'+item.tip+' 點「練字音」，聽一次，再跟讀兩次。',
      '先把'+word+'讀清楚。'+item.tip+' 在「練字音」聽示範、跟讀，再放回詩句讀一遍。',
      '這次先留意'+word+'。'+item.tip+' 先聽示範，再自然地跟讀；如果有「聽相似字」，可以比較它們的不同。最後回到詩句試一次。',
      '先練'+word+'。'+item.tip+' 聽示範後試着自己讀，留意聲調是否一致。'+(second?'這個字熟悉後，再練「'+second.char+'」。':'這個字熟悉後，再放回原句練習。')+' 每次專注一個小目標。',
      '優先調整'+word+'。'+item.tip+' 聽示範後自行朗讀，比較聲母、韻母和聲調；再回到原句，保持詞語連貫。'+(second?'接着可練「'+second.char+'」，逐一鞏固。':'字音穩定後，再練詩句的停頓。')
    ][grade-1];
  }
  if(practice.unknownWords.length||!practice.assessedCount)return grade<=2?'有些字還沒聽清楚。找個安靜的地方，對着麥克風再讀一次吧。':grade<=4?'有些字還沒有清楚的評測結果。請靠近麥克風一點，用自然的速度再讀一次。':'部分字音尚無可靠的評測結果，暫不判斷對錯。請在安靜的環境重讀，保持自然語速，字與字之間不用刻意停頓。';
  return [
    '已評測的字都讀得不錯！再聽一次示範，跟着讀一句吧。',
    '已評測的字音都達到八十分了！聽聽示範怎樣停一停，再讀一句。',
    '已評測的字音都達到八十分了。接着聽示範，練習在逗號稍停、句號停穩。',
    '已評測的字音都達到八十分了。下一步練句子的停頓：先聽示範，再自然地讀，讓詞語連在一起。',
    '已評測的字音都達到八十分了。可以把重點放在節奏：聽示範如何分組，讀時保持詞語連貫，在標點處適當停頓。',
    '已評測的字音都達到八十分了。接着練完整表達：參考示範的節奏，根據句意安排停頓和輕重，用自然的語速再讀一遍。'
  ][grade-1];
}
function renderReport() {
  const s=state(poem),result=poemAssessment();
  if(!result){$('#view').innerHTML='<div class="report-empty"><img class="empty-motif" src="'+poemMotif()+'" width="90" height="90" alt=""><h2>先讀一句，再看成果</h2><a class="button primary" href="'+link('record')+'">'+icon('mic')+'開始朗讀</a></div>';return;}
  const scoreLabel=value=>typeof value==='number'&&Number.isFinite(value)?String(Math.round(clamp(value,0,100)*10)/10):'—';
  const shownScore=scoreLabel(result.total_score);
  $('#view').innerHTML=(readingProgress(s,poem).credited?'<p class="record-credit-note">這篇已完成。分數只計已評分的句子。<a href="'+link('record')+'" data-action="record-target" data-value="6">再讀第七句</a></p>':'')+'<div class="report-summary"><div class="score-ring '+scoreBand(Number(shownScore))+'"><div><strong>'+shownScore+'</strong><span>朗讀得分</span></div></div>'+
    '<ul class="score-legend" aria-hidden="true"><li class="ok"><i></i>讀對了</li><li class="warn"><i></i>差一點</li><li class="error"><i></i>要再練</li></ul></div>'+
    '<section id="panel-scores" class="word-analysis" aria-label="朗讀成果"><div class="score-line-tabs" aria-label="選擇詩句">'+s.reading.map((r,i)=>r?'<button type="button" class="button" data-action="score-line" data-value="'+i+'">'+lineLabel(i)+'</button>':'').join('')+'</div>'+
    s.reading.map((lineResult,i)=>{
      if(!lineResult)return '';
      const rows=reportRows(poem.lines[i],lineResult.words),columns=Math.max(1,...rows.map(row=>row.length)),pinyinChars=Math.max(3,...lineResult.words.map(w=>Array.from(String(w.p||'')).length));
      return '<div class="report-line" data-line="'+i+'"><div class="report-sentence" role="group" aria-label="'+esc(poem.lines[i].text)+'"><span class="word-grid" data-columns="'+columns+'" style="--report-columns:'+columns+';--report-tracks:'+columns*2+';--pinyin-chars:'+pinyinChars+'">'+rows.flatMap(row=>row.map((w,j)=>[w,j?0:columns-row.length+1])).map(([w,start])=>{
        const parts=syllableParts(w,poem.lines[i]),status=w.status==='ok'&&parts?.tone.state==='miss'?'warn':w.status,issues=status==='ok'?[]:partIssues(parts);
        return '<button type="button" class="word-result '+esc(status)+'"'+(start?' style="grid-column:'+start+'/span 2"':'')+' data-action="word-tts" data-value="'+esc(w.c)+'" data-pinyin="'+esc(w.p)+'" aria-label="聽'+esc(w.c)+'，'+esc(w.p)+'的讀音'+(issues.length?'，'+issues.join('、'):'')+'" aria-pressed="false"><ruby>'+esc(w.c)+'<rt>'+esc(w.p)+'</rt></ruby><strong>'+(w.score??'未測')+'</strong>'+'<small class="word-part">'+issues.map(issue=>'<span>'+issue+'</span>').join('')+'</small></button>';
      }).join('')+'</span></div><div class="report-line-actions"><button type="button" class="button" data-action="report-line-tts" data-value="'+i+'" aria-pressed="false">'+icon('volume-2')+'聽原句</button><button type="button" class="button" data-action="replay" data-value="'+i+'" '+(recordings.has(poem.id+'-'+i)?'':'disabled title="這次重新朗讀後，就可以回聽錄音。"')+'>'+icon('headphones')+'聽自己讀</button><a class="button report-reread" href="'+link('record')+'" data-action="record-target" data-value="'+i+'">'+icon('mic')+'再讀這一句</a></div></div>';
    }).join('')+'</section>'+(hasAnimation()?'<div class="report-next"><a class="button primary report-animation-next" href="'+link('animation')+'">'+icon('clapperboard')+'<span>去看動畫</span>'+icon('arrow-right')+'</a></div>':'');
  if(!s.reading[reportLine])reportLine=s.reading.findIndex(Boolean);
  updateScoreLine();icons();
}
function updateReportTab(){
  // Older navigation state must not hide the single results view.
  if($('.report-summary'))$('.report-summary').hidden=false;
}
function updateScoreLine(){
  document.querySelectorAll('.report-line').forEach(line=>line.hidden=Number(line.dataset.line)!==reportLine);
  document.querySelectorAll('[data-action="score-line"]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.value)===reportLine)));
  levelReportCards();
}
// A line's words in rows that never split a clause; short clauses share a row of
// up to seven characters (or the longest clause), so each row reads as written.
function reportRows(line,words){
  const sizes=((line.text+(line.punctuation||'')).match(/[^，。！？；」]+[，。！？；」]*/g)||[]).map(clause=>Array.from(clause).filter(c=>/\p{Script=Han}/u.test(c)).length).filter(Boolean);
  if(sizes.reduce((sum,size)=>sum+size,0)!==words.length)return [words];
  const limit=Math.max(7,...sizes),rows=[];let at=0;
  for(const size of sizes){const row=rows.at(-1);if(row&&row.length+size<=limit)row.push(...words.slice(at,at+size));else rows.push(words.slice(at,at+size));at+=size;}
  return rows;
}
// Every card of the shown line reserves the tallest list of parts to practise,
// so the characters and scores of one line stay level.
function levelReportCards(){
  for(const grid of document.querySelectorAll('.workspace.view-report .report-line:not([hidden]) .word-grid')){
    grid.style.removeProperty('--parts-height');
    const height=Math.max(0,...[...grid.querySelectorAll('.word-part')].map(part=>part.getBoundingClientRect().height));
    if(height)grid.style.setProperty('--parts-height',Math.ceil(height)+'px');
  }
}
let levelFrame=0;
addEventListener('resize',()=>{cancelAnimationFrame(levelFrame);levelFrame=requestAnimationFrame(levelReportCards);});
document.fonts?.ready.then(levelReportCards);
async function generateReport() {
  const button=$('#report-button');if(!button||button.disabled)return;button.disabled=true;const version=routeVersion,p=poem,generation=++reportGeneration,grade=studentGrade(p);const result=poemAssessment(p);
  const audit=research.context({itemId:'p'+p.id+'.report',activity:'read'}),requestedAt=performance.now();
  research.emit('hint_used',{poemId:p.id,activity:'read',attemptId:audit.attemptId,itemId:audit.itemId,hint:{kind:'explanation',count:1}});
  $('#advice-details').hidden=false;$('#advice-details').open=true;
  $('.advice-placeholder').hidden=true;
  $('#report-prose').textContent=currentReport(p)||quickAdvice(result);button.setAttribute('aria-busy','true');button.innerHTML=icon('sparkles')+'整理中…';icons();
  try{
    const data=await api('/api/maanshan-report',{poemId:p.id,studentGrade:grade,soeResult:{...result,linesCompleted:state(p).reading.filter(Boolean).length},...(collectResearch?{researchContext:audit}:{})});
    if(version!==routeVersion||generation!==reportGeneration)return;
    if(!data.report||data.studentGrade!==grade||data.reportVersion!==REPORT_VERSION)throw new Error('建議尚未生成，請稍後再試。');
    Object.assign(state(p),{report:data.report,reportStudentGrade:grade,reportVersion:REPORT_VERSION});
    research.emit('feedback_shown',{poemId:p.id,activity:'read',attemptId:audit.attemptId,itemId:audit.itemId,metrics:{assistantCharacters:Math.min(20000,data.report.length),latencyMs:Math.min(600000,Math.round(performance.now()-requestedAt))}});
    queueSection('report',{content:data.report,totalScore:result.total_score,grade:result.grade,studentGrade:grade,reportVersion:REPORT_VERSION},p);$('#report-prose').textContent=data.report;
  }
  catch(error){research.emit('error',{poemId:p.id,activity:'read',attemptId:audit.attemptId,itemId:audit.itemId,error:{code:researchErrorCode(error),retryable:true},context:researchErrorContext(error)});if(version===routeVersion&&generation===reportGeneration){$('#report-prose').textContent=quickAdvice(result);toast('先照這個方法練一練，稍後可以再試老師建議。');}}
  finally{if(version===routeVersion&&generation===reportGeneration){button.disabled=false;button.removeAttribute('aria-busy');button.innerHTML=icon('sparkles')+'更新建議';icons();}}
}
// school74 practice-game clips are pre-recorded; without the file the same reading is synthesised.
// They never fall back to the official recitation: 小墨's misreadings must stay misread.
const clipURL=id=>new URL(Object.hasOwn(ROUND3_PRACTICE_CLIP_FILES,id)?'./media/round3-tts-20261030/'+ROUND3_PRACTICE_CLIP_FILES[id]:'./media/practice-games-20261029/'+id+'.mp3',import.meta.url).href;
async function playClip(target,isCurrent){
  const url=clipURL(target.clip);
  if(shouldTryStaticAudio(url)){
    const finished=await playSource(url,false,1,{sourceKind:'static'});
    if(finished||!isCurrent())return finished;
    rememberStaticAudioFailure(url);
  }
  const markup=clipMarkup(target.clip);
  if(!markup)return false;
  const source=await speechSource(target.text,{markup});
  if(!isCurrent())return false;
  return playSpeech(source,{sourceKind:'tts'});
}
async function playChallengeAudio(target,auditFields={}) {
  stopMedia();
  speechResearchContext=research.context({activity:'challenge',itemId:'game-demonstration',...auditFields});
  const version=speechVersion,route=routeVersion;
  if(target?.clip){
    let played=false;try{played=await playClip(target,()=>version===speechVersion&&route===routeVersion);}catch{}
    if(version!==speechVersion||route!==routeVersion)return null;
    stopTransient();return played;
  }
  const text=target.text||target.char;
  const markup=challengeMarkup(target);
  const url=target.text?getSpeechAudioURL(text):getWordAudioURL(target.char,target.pinyin);
  let played=false;try{played=await playDemonstration(url,text,markup,()=>version===speechVersion&&route===routeVersion);}catch{}
  // true: played; false: no copy could play; null: interrupted (a newer tap, stopMedia, the page hiding or a route change).
  if(version!==speechVersion||route!==routeVersion)return null;
  stopTransient();return played;
}
// A sound or dictation question fetches its recording while the pupil reads the prompt (and the next
// question's too), so the first tap plays at once. Speech with no recording is synthesised ahead the
// same way: speechSource keeps the result for the tap. Only the route the player tries first is warmed.
const prefetchedAudio=new Set();
function warmAudio(url){
  const first=(publishedSpeech.has(url)?orderRoutes(url,publishedSpeech.get(url)):audioCandidates(url))[0]?.url;
  if(!first||prefetchedAudio.has(first))return;
  if(prefetchedAudio.size>=120)prefetchedAudio.delete(prefetchedAudio.values().next().value);
  prefetchedAudio.add(first);
  fetch(first,{mode:'no-cors',credentials:'include'}).then(response=>response.blob()).catch(()=>prefetchedAudio.delete(first));
}
function prefetchChallengeAudio(targets){
  for(const target of Array.isArray(targets)?targets:[targets]){
    try{
      if(target?.clip){warmAudio(clipURL(target.clip));continue;}
      const text=target&&(target.text||target.char);
      if(typeof text!=='string'||!text)continue;
      const official=getRecitationSequence(text);
      const url=official?official[0]:target.text?getSpeechAudioURL(text):getWordAudioURL(target.char,target.pinyin);
      if(url){warmAudio(url);continue;}
      speechSource(text,{markup:challengeMarkup(target)}).then(source=>{if(typeof source==='string')warmAudio(source);}).catch(()=>{});
    }catch{}
  }
}
async function loadActivity(name,load) {
  const holder=$('#view'),version=routeVersion,generation=++activityLoad;
  const active=()=>version===routeVersion&&generation===activityLoad&&holder.isConnected;
  let timer;
  holder.innerHTML=`<div class="loading-page" role="status"><span class="spinner"></span><p>正在準備${name}…</p></div>`;
  try {
    // A slow dynamic import keeps downloading after a timeout. Keep listening
    // for it so a successful download can open the activity without another tap.
    timer=setTimeout(()=>{if(active())holder.innerHTML='<div class="loading-page" role="status"><p>載入有點慢，正在繼續準備…</p><button class="button primary" data-action="activity-retry">再試一次</button></div>';},15000);
    const module=await load();
    return active()?module:null;
  } catch {
    if(active())holder.innerHTML='<div class="loading-page"><p>剛才未能載入，請再試一次。</p><button class="button primary" data-action="activity-retry">再試一次</button></div>';
    return null;
  } finally {
    clearTimeout(timer);
  }
}
let activityModuleHints;
function preloadActivityModules(activity,slug) {
  // Fetch hints only: evaluation and authentication keep their existing order.
  // The generated URLs preserve every import query and work under /school/ too.
  try {
    activityModuleHints??=JSON.parse(document.getElementById('school-module-preloads')?.textContent||'{}');
    const group=activityModuleHints[activity];
    const urls=activity==='quiz'?[...(group?.common||[]),...(group?.games?.[slug]||[])]:group||[];
    const existing=new Set([...document.querySelectorAll('link[rel="modulepreload"]')].map(link=>link.href));
    for(const value of urls){
      const url=new URL(value,new URL('.',import.meta.url));
      if(url.origin!==location.origin||existing.has(url.href))continue;
      const link=document.createElement('link');link.rel='modulepreload';link.href=url.href;
      document.head.append(link);existing.add(url.href);
    }
  } catch { /* Missing dev metadata must never block an activity. */ }
}
async function renderQuiz() {
  challenge?.destroy();challenge=null;stopMedia();
  preloadActivityModules('quiz',poem?.slug);
  const module=await loadActivity('小挑戰',()=>import('./challenge.mjs?v=20261217-readfix1'));
  if(!module)return;
  const p=poem;
  challenge=module.mountChallenge($('#view'),{poem:p,saved:state(p).challenge,
    onChange:attempt=>{state(p).challenge=attempt;state(p).updatedAt=Date.now();persist();},
    onCorrectionProgress:()=>queueReading(p),
    onComplete:summary=>{research.emit('activity_end',{poemId:p.id,activity:'challenge',attemptId:summary.attemptId,itemId:'p'+p.id+'.challenge',context:{mode:summary.mode||'standard'},result:{status:'completed',score:null,correct:null},metrics:{itemCount:summary.total}});if(!school.enabled)queueReading(p);},
    onResearch:(type,fields)=>research.emit(type,timedResearch(type,{...fields,poemId:p.id})),
    onAnswer:answer=>{if(!school.enabled)return;queueMicrotask(()=>queueReading(p));const audit={...research.context({...answer}),poemId:p.id};if(!answerOutbox.enqueue({poemId:p.id,itemId:answer.itemId,status:answer.status,response:answer.response||{},researchContext:audit}))research.emit('error',{poemId:p.id,activity:answer.activity,attemptId:answer.attemptId,itemId:answer.itemId,error:{code:'storage_unavailable',retryable:false}});},
    playAudio:playChallengeAudio,prefetchAudio:prefetchChallengeAudio,stopAudio:stopMedia,prewarm:prewarmAssessment,
    recognize:(ink,context)=>api('/api/handwriting',{ink,poemId:p.id,requestId:crypto.randomUUID(),...(collectResearch?{researchContext:research.context(context)}:{})},16000,'transport')});
}
async function renderExploration(){
  preloadActivityModules('explore');
  const module=await loadActivity('畫中小發現',()=>import('./exploration.mjs?v=20261111-r3i'));
  if(!module)return;
  const holder=$('#view');
  if(!holder||!poem)return;
  holder.innerHTML='';
  const p=poem;
  exploration=module.mountExploration(holder,{
    poem:p,
    onResearch:(type,fields)=>research.emit(type,timedResearch(type,{...fields,poemId:p.id,activity:'explore'})),
    speakWord:(char,pinyin,button)=>speakWord(char,pinyin,button),
    onComplete:result=>{
      const s=state(p);
      s.exploration={...(s.exploration||{}),completed:true,completedAt:result.completedAt,version:result.version};
      s.updatedAt=Date.now();
      research.emit('answer_submitted',{poemId:p.id,activity:'explore',itemId:'p'+p.id+'.exploration',result:{status:'completed',score:null,correct:null},metrics:{itemCount:result.observations}});
      research.emit('activity_end',{poemId:p.id,activity:'explore',itemId:'p'+p.id+'.exploration',result:{status:'completed',score:null,correct:null}});
      queueReading(p);
    }
  });
}
function chatSuggestions(p=poem) {
  return getPoetSuggestions(p,Math.min(studentGrade(p),p.grade));
}
// An anonymous author (漢樂府) speaks as the persona the data names, never as a person called 漢樂府.
function poetName(p=poem){return p.voice?.name||p.author;}
// 和詩人實時語音對談 · 內測中 — only teachers and 試用帳號 see this entry; pupils' chat is unchanged.
function poetCallEntry(){if(!(isTeacher||isTrial))return '';return `<button type="button" class="poet-call-entry" data-action="poet-call-preview" aria-haspopup="dialog"><span class="poet-call-icon">${icon('phone-call')}</span><span class="poet-call-text"><strong>和${esc(poetName())}實時語音對談</strong><small>像打電話一樣，直接開口說普通話</small></span><span class="poet-call-badge">內測中</span><span class="poet-call-chevron">${icon('chevron-right')}</span></button>`;}
function chatGreeting(p=poem){
  if(Math.min(studentGrade(p),p.grade)<=3)return `你好，我是${poetName(p)}。`+(({1:'你見過白鵝嗎？',2:'你喜歡和朋友一起玩嗎？',3:'你喜歡看山嗎？',7:'你見過下雪嗎？',8:'你見過公雞嗎？',9:'你喜歡吃豆子嗎？',13:'你喜歡聽小鳥唱歌嗎？',14:'你見過小池塘裏的蜻蜓嗎？',15:'你最喜歡甚麼花？',19:'你知道米飯是怎樣來的嗎？',20:'媽媽為你做過甚麼事？',21:'你喜歡吃橙嗎？'})[p.id]||'我們一起讀一句詩，好嗎？');
  return `你好，我是${poetName(p)}。想聊《${titleOf(p)}》、別的詩，還是今天的趣事？也可以一起寫一首新詩！`;
}
// 和詩人對話 daily limit (20 questions; the day turns at 06:00 Hong Kong time, as on the server).
// Once used up, every further question is answered by the poet with CHAT_ENOUGH, without a request.
const CHAT_ENOUGH='今天聊得夠多啦，先把詩讀熟，明天再來找我。';
let chatQuota=null;
const chatDay=()=>new Date(Date.now()+2*3600000).toISOString().slice(0,10);
const chatUsedUp=()=>chatQuota?.day===chatDay()&&chatQuota.user===(schoolState().user?.id||null);
function renderChat() {
  chatVoiceInserted=false;
  const messages=state(poem).chat;
  $('#view').innerHTML=`<div class="chat-layout"><aside class="poet-profile"><img src="${asset('avatar.webp')}" width="480" height="600" alt="${esc(poetName())}"><h2>${esc(poetName())}</h2><p>${esc(poem.authorBio)}</p></aside><div class="chat-tool">${poetCallEntry()}<div class="chat-messages" id="chat-messages" role="log" aria-live="polite"><div class="chat-message"><img src="${asset('avatar.webp')}" width="32" height="32" alt="${esc(poem.author)}"><div class="chat-bubble">${esc(chatGreeting())}</div></div>${messages.map((m,i)=>chatMessage(m,i)).join('')}</div><div class="chat-suggestions">${chatSuggestions().map((q,i)=>`<button data-action="chat-suggestion" data-value="${i}">${esc(q)}</button>`).join('')}</div><form class="chat-form" id="chat-form"><textarea id="chat-input" aria-label="想和詩人聊的話" placeholder="我想聊……" rows="2" maxlength="1000" required></textarea><button type="button" class="icon-button chat-voice" id="chat-voice" data-action="chat-voice" aria-label="用說話輸入" title="用說話輸入">${icon('mic')}</button><button type="submit" class="icon-button" id="chat-send" aria-label="傳送問題" title="傳送問題">${icon('send')}</button></form><p id="chat-voice-status" class="chat-voice-status" role="status" aria-live="polite"></p><div id="chat-error" class="chat-error" role="status"></div></div></div>`;
  $('#chat-form').addEventListener('submit',event=>{event.preventDefault();sendChat($('#chat-input').value.trim());});
  $('#chat-input').addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();$('#chat-form').requestSubmit();}});icons();
  chatVoiceUI();
  const holder=$('#chat-messages');holder.scrollTop=holder.scrollHeight;
  if(messages.at(-1)?.role==='user'&&!chatBusy)showChatRetry('上一句還未收到回覆，可以再送一次。');
}
function chatMessage(message,index) {return `<div class="chat-message ${message.role==='user'?'user':''}">${message.role==='assistant'?`<img src="${asset('avatar.webp')}" width="32" height="32" alt="${esc(poem.author)}">`:''}<div class="chat-response"><div class="chat-bubble">${esc(message.content)}</div>${message.role==='assistant'?`<button class="icon-button chat-reply-audio" data-action="chat-speak" data-value="${index}" aria-label="朗讀回答" title="朗讀回答">${icon('volume-2')}</button>`:''}</div></div>`;}
function showChatRetry(message) {
  const holder=$('#chat-error');if(!holder)return;
  holder.innerHTML=`<span>${esc(message)}</span><button type="button" class="button chat-retry" data-action="chat-retry">再送一次</button>`;
}
async function sendChat(text,retry=false,presetId=null,inputMode=null) {
  if(chatBusy)return;
  const p=poem,version=routeVersion,s=state(p);
  let mode=null;
  if(retry){if(s.chat.at(-1)?.role!=='user')return;}
  if(chatUsedUp()){
    if(!retry){if(!text?.trim())return;s.chat.push({role:'user',content:text.trim().slice(0,1000)});}
    s.chat.push({role:'assistant',content:CHAT_ENOUGH});s.chat=s.chat.slice(-30);saveChat(p);renderChat();return;
  }
  else {if(!text?.trim())return;mode=inputMode==='suggestion'?'suggestion':chatVoiceInserted?'voice':'typed';chatVoiceInserted=false;const content=text.trim().slice(0,1000),preset=matchPoetPreset(p.id,content);s.chat.push({role:'user',content,...(presetId&&preset?.id===presetId?{presetId,presetVersion:preset.version}:{})});s.chat=s.chat.slice(-30);persist();}
  const audit=research.context({activity:'chat',itemId:'p'+p.id+'.chat'}),requestedAt=performance.now();
  research.emit(retry?'retry':'attempt_started',{poemId:p.id,activity:'chat',attemptId:audit.attemptId,itemId:audit.itemId,metrics:{userCharacters:s.chat.at(-1)?.content?.length||0},...(retry?{retryCount:1}:{}),...(mode?{context:{inputMode:mode}}:{})});
  stopMedia();cancelChatVoice();chatBusy=true;renderChat();$('#chat-send').disabled=true;
  $('#chat-error').innerHTML='<span class="spinner"></span><span>正在想一想…</span>';
  const controller=new AbortController();requests.add(controller);let partial=null,firstAt=null;
  const waiting=setTimeout(()=>{if(version===routeVersion&&chatBusy&&!partial)$('#chat-error').innerHTML='<span class="spinner"></span><span>還在等回覆，你的問題已保留。</span>';},8000);
  try {
    const last=s.chat.at(-1),selectedPreset=last?.presetId&&matchPoetPreset(p.id,last.content);
    const data=await requestChat({poemId:p.id,grade:Math.min(studentGrade(p),p.grade),messages:s.chat.slice(-10).map(({role,content})=>({role,content})),...(mode?{inputMode:mode}:{}),...(selectedPreset&&selectedPreset.id===last.presetId&&selectedPreset.version===last.presetVersion?{presetId:last.presetId,presetVersion:last.presetVersion}:{}),...(collectResearch?{researchContext:audit}:{})},{signal:controller.signal,onDelta:(_delta,text)=>{
      if(version!==routeVersion||sessionLocked)return;
      const holder=$('#chat-messages'),atBottom=holder.scrollHeight-holder.scrollTop-holder.clientHeight<100;
      if(!partial){
        firstAt=performance.now();
        $('#chat-error').textContent='';clearTimeout(waiting);
        const row=document.createElement('div');row.className='chat-message';row.dataset.streaming='true';
        const portrait=document.createElement('img');portrait.src=asset('avatar.webp');portrait.alt=p.author;portrait.width=portrait.height=32;
        partial=document.createElement('div');partial.className='chat-bubble';partial.setAttribute('aria-busy','true');row.append(portrait,partial);holder.append(row);
      }
      partial.textContent=text;
      if(atBottom)holder.scrollTop=holder.scrollHeight;
    }});
    if(version!==routeVersion)return;
    if(typeof data.reply!=='string'||!data.reply.trim())throw new Error('暫時未能回答，可以再送一次。');
    if(collectResearch&&data.researchRecorded===false)research.emit('error',{poemId:p.id,activity:'chat',attemptId:audit.attemptId,itemId:audit.itemId,error:{code:'storage_unavailable',retryable:true}});
    s.chat.push({role:'assistant',content:data.reply});saveChat(p);renderChat();
    research.emit('feedback_shown',{poemId:p.id,activity:'chat',attemptId:audit.attemptId,itemId:audit.itemId,metrics:{assistantCharacters:Math.min(20000,data.reply.length),latencyMs:Math.min(600000,Math.round(performance.now()-requestedAt)),...researchExtra(()=>firstAt!==null?{firstResponseMs:Math.min(600000,Math.max(0,Math.round(firstAt-requestedAt)))}:{})}});
  } catch(error) {
    partial?.closest('[data-streaming]')?.remove();
    if(error?.code==='CHAT_DAILY_LIMIT'){
      chatQuota={day:chatDay(),user:schoolState().user?.id||null};
      if(version===routeVersion&&s.chat.at(-1)?.role==='user'){s.chat.push({role:'assistant',content:CHAT_ENOUGH});persist();}
      return;
    }
    if(version===routeVersion)showChatRetry(error.message);
    research.emit('error',{poemId:p.id,activity:'chat',attemptId:audit.attemptId,itemId:audit.itemId,error:{code:researchErrorCode(error),retryable:true},context:researchErrorContext(error)});
  } finally {
    requests.delete(controller);
    clearTimeout(waiting);
    if(version===routeVersion){chatBusy=false;$('#chat-send').disabled=false;chatVoiceUI();if(chatUsedUp())renderChat();}
  }
}
// Speech input: record one question, turn it into Hong Kong traditional text
// on the server and leave it in the box, so the pupil checks it before sending.
function chatVoiceUI(){
  const button=$('#chat-voice');if(!button)return;
  const phase=chatVoice?.phase||'idle',recording=phase==='recording';
  button.classList.toggle('recording',recording);button.disabled=chatBusy||phase==='starting'||phase==='converting';
  button.setAttribute('aria-label',recording?'說完了':'用說話輸入');button.title=recording?'說完了':'用說話輸入';
  button.innerHTML=recording?icon('square'):phase==='idle'?icon('mic'):'<span class="spinner"></span>';icons();
}
function chatVoiceStatus(message,tone=''){const status=$('#chat-voice-status');if(!status)return;status.className='chat-voice-status'+(tone?' '+tone:'');status.textContent=message;}
function cancelChatVoice(){
  const voice=chatVoice;if(!voice)return;chatVoice=null;
  clearInterval(voice.timer);voice.controller?.abort();
  if(voice.recorder){voice.recorder.ondataavailable=null;voice.recorder.onerror=null;voice.recorder.onstop=null;if(voice.recorder.state!=='inactive'){try{voice.recorder.stop();}catch{}}}
  voice.stream?.getTracks().forEach(track=>track.stop());
  if(voice.context&&voice.context.state!=='closed')voice.context.close().catch(()=>{});
  chatVoiceStatus('');chatVoiceUI();
}
function chatVoiceError(voice,error){
  if(chatVoice!==voice)return;
  cancelChatVoice();
  chatVoiceStatus(error?.code==='TOO_SHORT'?'說得太短了，按一下麥克風再說一次。':error?.code==='AUDIO_UNSUPPORTED'?'這個瀏覽器未能使用說話輸入，請更新瀏覽器，或者先打字。':recordingErrorMessage(error),'error');
}
async function toggleChatVoice(){
  if(chatVoice?.phase==='recording'){stopChatVoice();return;}
  if(chatBusy||chatVoice)return;
  stopMedia();
  const voice={phase:'starting',chunks:[]};chatVoice=voice;chatVoiceUI();chatVoiceStatus('正在開啟麥克風…');
  prewarmAssessment();
  try {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder||!Audio)throw Object.assign(new Error('unsupported'),{code:'AUDIO_UNSUPPORTED'});
    // Start audio activation during the tap itself, before the permission prompt on Safari.
    voice.context=new Audio();voice.context.resume().catch(()=>{});
    const acquired=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
    if(chatVoice!==voice){acquired.getTracks().forEach(track=>track.stop());return;}
    voice.stream=acquired;
    const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(type=>MediaRecorder.isTypeSupported(type));
    const recorder=new MediaRecorder(acquired,mime?{mimeType:mime}:{});voice.recorder=recorder;
    recorder.ondataavailable=event=>{if(event.data.size)voice.chunks.push(event.data);};
    recorder.onerror=event=>chatVoiceError(voice,event.error);
    recorder.onstop=()=>{acquired.getTracks().forEach(track=>track.stop());if(chatVoice!==voice)return;chatVoiceConverting(voice);transcribeChatVoice(voice,new Blob(voice.chunks,{type:recorder.mimeType}));};
    recorder.start();voice.phase='recording';voice.started=Date.now();chatVoiceUI();
    const tick=()=>{const seconds=Math.floor((Date.now()-voice.started)/1000);chatVoiceStatus(`正在聽你說 0:${String(seconds).padStart(2,'0')} · 說完再按一下`,'live');if(seconds>=30)stopChatVoice();};
    tick();voice.timer=setInterval(tick,250);
  } catch(error) {chatVoiceError(voice,error);}
}
function chatVoiceConverting(voice){if(voice.phase==='converting')return;clearInterval(voice.timer);voice.phase='converting';chatVoiceUI();chatVoiceStatus('正在把聲音變成文字…');}
function stopChatVoice(){
  const voice=chatVoice;if(voice?.phase!=='recording')return;
  chatVoiceConverting(voice);
  try{voice.recorder.stop();}catch(error){chatVoiceError(voice,error);}
}
async function transcribeChatVoice(voice,blob){
  const controller=new AbortController();voice.controller=controller;requests.add(controller);
  try {
    // Compact Opus/AAC first, decoded on the origin; plain PCM only if that is refused.
    const compact=await compactRecording(blob);let result;
    if(chatVoice!==voice)return;
    try{result=await submitSpeech({...(compact?{audio:compact.audio,audioFormat:compact.audioFormat}:{audio:await encodeRecording(blob,voice.context)}),requestId:crypto.randomUUID()},{signal:controller.signal});}
    catch(error){
      if(error?.code!=='TRANSCODE'||!compact)throw error;
      if(chatVoice!==voice)return;
      result=await submitSpeech({audio:await encodeRecording(blob,voice.context),requestId:crypto.randomUUID()},{signal:controller.signal});
    }
    if(chatVoice!==voice)return;
    const text=typeof result?.text==='string'?result.text.trim():'',input=$('#chat-input');
    chatVoice=null;if(voice.context?.state!=='closed')voice.context?.close().catch(()=>{});chatVoiceUI();
    if(!text){chatVoiceStatus('聽不清楚，請靠近一點，按一下麥克風再說一次。','error');return;}
    if(input){input.value=(input.value.trim()+text).slice(0,1000);input.scrollTop=input.scrollHeight;chatVoiceInserted=true;}
    chatVoiceStatus('已變成文字。看看對不對，可以改一改，再按傳送。','done');
  } catch(error) {chatVoiceError(voice,error);}
  finally {requests.delete(controller);}
}
function route() {
  if(sessionLocked)return;
  libraryShishi?.destroy();libraryShishi=null;
  shishi?.pause(false);poemSwipe?.destroy();poemSwipe=null;challenge?.destroy();challenge=null;lessonMap?.destroy();lessonMap=null;warmupGames?.destroy();warmupGames=null;
  reportGeneration++;
  sceneStage?.destroy();sceneStage=null;
  exploration?.destroy();exploration=null;
  routeVersion++;stopMedia();cancelRecording();selfCheck?.handle.close();requests.forEach(c=>c.abort());requests.clear();chatBusy=false;
  disposeAnimation?.();disposeAnimation=null;
  clearTimeout(toastTimer);$('#toast').classList.remove('visible');
  if($('#video-dialog').open)$('#video-dialog').close();
  let parts;try{parts=decodeURIComponent(location.hash.slice(1)).split('/');}catch{parts=[];}
  const next=poems.find(p=>p.slug===parts[0]);
  if(!next){warmupTried=null;research.begin('navigation',null);shishi?.destroy();shishi=null;document.body.dataset.screen='library';renderLibrary();window.scrollTo({top:0});return;}
  if(parts[1]==='write'){parts[1]='quiz';history.replaceState(null,'','#'+next.slug+'/quiz');}
  if(parts[1]==='read'){parts[1]='record';history.replaceState(null,'','#'+next.slug+'/record');}
  if(parts[1]==='explore'&&!hasExplore(next)){parts[1]='lesson';history.replaceState(null,'','#'+next.slug+'/lesson');}
  const changed=poem?.id!==next.id;poem=next;view=NAV.some(n=>n[0]===parts[1])||parts[1]==='warmup'&&PRACTICE_GAMES[next.slug]&&next.id<=12?parts[1]:'lesson';
  if(warmupDialog?.open&&(warmupDialog.dataset.poem!==String(next.id)||view!=='lesson'))warmupDialog.close();
  presentedReadingItem=null;
  research.begin(({record:'read',animation:'animation',quiz:'challenge',warmup:'challenge',explore:'explore',chat:'chat'})[view]||'navigation',poem.id);
  document.body.dataset.screen=view;
  if(changed){practiceIndex=0;reportTab='advice';reportLine=0;currentLine=Math.max(0,state(poem).reading.findIndex(r=>!r));}
  if(challengeTarget?.slug===next.slug&&view==='record'&&next.lines[challengeTarget.lineIndex])currentLine=challengeTarget.lineIndex;
  challengeTarget=null;
  recordStep='read';recordWordIndex=0;practiceMode='sound';
  if(view==='report')reportTab='advice';
  if(view==='quiz')$('#video-title').textContent='示範朗讀';
  renderWorkspace();window.scrollTo({top:0});
  if(view==='report'||view==='record'&&state(poem).reading.some(Boolean))void recordings.hydrate({poemId:poem.id});
}
document.addEventListener('click',event=>{
  if(sessionLocked)return;
  const menu=$('.lesson-menu');if(menu?.open&&!menu.contains(event.target))menu.open=false;
  if(event.target.closest('.menu-panel a')){if(menu)menu.open=false;}
  const button=event.target.closest('[data-action]');if(!button||button.disabled)return;const action=button.dataset.action,value=button.dataset.value;
  if(button.closest('.menu-panel')&&menu)menu.open=false;
  if(action==='profile'){if(menu)menu.open=false;openProfile();return;}
  if(action==='pack'){togglePack(libraryPoems().map(p=>p.id));return;}
  if(action==='poem-pack'){togglePack([Number(value)]);return;}
  if(!poem)return;
  if(action==='poem-heading-audio')void speakPoemHeading(value,button);
  if(action==='activity-retry')location.reload();
  if(action==='pinyin'){showPinyin=!showPinyin;pinyinChoice=showPinyin;if(showPinyin)research.emit('hint_used',{itemId:'p'+poem.id+'.l'+currentLine,hint:{kind:'pinyin',count:1}});$('#view').classList.toggle('hide-pinyin',!showPinyin);button.setAttribute('aria-pressed',showPinyin);button.setAttribute('aria-label',showPinyin?'隱藏拼音':'顯示拼音');button.title=showPinyin?'隱藏拼音':'顯示拼音';if(button.classList.contains('pinyin-command'))$('span',button).textContent=button.title;}
  if(action==='video')openVideo();
  if(action==='line-tts'&&!recordBusy){
    if(demoWaitsNow(poem,currentLine))toast('先自己讀一次這句，再聽示範喔');
    else speak(poem.lines[currentLine].text,'',button);
  }
  if(action==='word-tts'&&!recordBusy)speakWord(value,button.dataset.pinyin||'',button);
  if(action==='practice-word'){const item=getPronunciationPractice(poemAssessment(),poem).items[practiceIndex];if(item)speakWord(item.char,item.pinyin,button);}
  if(action==='practice-step'){const items=getPronunciationPractice(poemAssessment(),poem).items;stopMedia();practiceIndex=clamp(practiceIndex+Number(value),0,items.length-1);practiceMode='sound';renderFocusedPractice();const selected=$('.practice-pick');selected.focus({preventScroll:true});speakWord(items[practiceIndex].char,items[practiceIndex].pinyin,selected);}
  if(action==='practice-compare'||action==='practice-back'){stopMedia();practiceMode=action==='practice-compare'?'compare':'sound';renderFocusedPractice();$('#focused-practice .sound-word, #focused-practice .practice-pick')?.focus({preventScroll:true});}
  if(action==='sentence-tts')speak(button.dataset.text,'',button);
  if(action==='practice-sequence'){const item=getPronunciationPractice(poemAssessment(),poem).items[Number(value)];if(item)speakWords([{char:item.char,pinyin:item.pinyin},...item.contrasts.slice(0,3).map(focusSound)],button);}
  if(action==='report-tab'){stopMedia();reportTab=value;updateReportTab();}
  if(action==='score-line'){stopMedia();reportLine=Number(value);updateScoreLine();}
  if(action==='report-line-tts'){const index=Number(value);if(Number.isInteger(index)&&state(poem).reading[index])speak(poem.lines[index].text,'',button,index);}
  if(action==='record-target'&&Number.isInteger(Number(value))){currentLine=Number(value);recordStep='read';location.hash=link('record');}
  if(action==='record-step')stepRecordLine(Number(value));
  if(action==='record-start')startRecording();
  if(action==='record-reload')location.reload();
  if(action==='record-send')retryRecording();
  if(action==='record-pending-play')replayPendingRecording(button);
  if(action==='record-stop')stopRecording();
  if(action==='record-feedback'&&!recordBusy)setRecordStep('result');
  if(action==='record-extension'&&view==='record'&&poem.id===2&&!recordBusy)setRecordStep('extension');
  if(action==='record-extension-back'&&view==='record'&&!recordBusy)setRecordStep('read');
  if(['record-retry','record-next'].includes(action)&&(recordBusy||cardsLocked()))return;
  if(['record-retry','record-next'].includes(action))cardChoice(action==='record-retry'?'retry':'next');
  if(action==='record-retry')setRecordStep('read');
  if(action==='record-word-step')stepRecordCard(Number(value));
  if(action==='record-next'){stopMedia();if(currentLine<poem.lines.length-1){currentLine++;recordWordIndex=0;setRecordStep('read');}else location.hash=link('report');}
  if(action==='replay')replay(Number(value),button);
  if(action==='replay-all')replay(null,button);
  if(action==='report-generate')generateReport();
  if(action==='chat-suggestion'){const question=chatSuggestions()[Number(value)];sendChat(question,false,matchPoetPreset(poem.id,question)?.id,'suggestion');}
  if(action==='chat-retry')sendChat('',true);
  if(action==='chat-voice')toggleChatVoice();
  if(action==='poet-call-preview'&&(isTeacher||isTrial))openPoetCallPreview({poet:poetName(),avatar:asset('avatar.webp'),audience:isTeacher?'teacher':'pupil',opener:button});
  if(action==='chat-speak'){const message=state(poem).chat[Number(value)];if(message?.role==='assistant')speakPoetReply(message.content,button);}
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){const menu=$('.lesson-menu');if(menu?.open){menu.open=false;menu.querySelector('summary').focus();}}
  if(['ArrowLeft','ArrowRight'].includes(event.key)&&event.target.closest?.('#record-tool[data-step=words]')){event.preventDefault();stepRecordCard(event.key==='ArrowRight'?1:-1);}
  if(event.target.matches('.report-tabs [role="tab"]')&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const tabs=[...document.querySelectorAll('.report-tabs [role="tab"]')],index=tabs.indexOf(event.target);const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[next].click();tabs[next].focus();}
});
document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>{if(button.dataset.close==='video-dialog')video.pause();document.getElementById(button.dataset.close).close();}));
$('#video-dialog').addEventListener('close',()=>video.pause());
$('#video-dialog').addEventListener('cancel',()=>video.pause());
video.addEventListener('play',()=>{animationPlayer?.pause();stopTransient();});video.addEventListener('error',()=>{$('#video-error').hidden=false;});
video.addEventListener('ended',()=>{if(poem){state(poem).listened=true;persist();}});
function renderProfileResult(slug){
  const p=poems.find(item=>item.slug===slug)||poem||poems[0];
  if(!p)return;
  const s=state(p),{completed:reading,credited}=readingProgress(s,p),assessment=poemAssessment(p),{current,assessment:practice,best,pending}=practiceSnapshot(p);
  const reviewing=current.mode==='review';
  $('#profile-results').innerHTML=`<h3>${esc(titleOf(p))}</h3><div class="profile-progress"><div><span>AI讀古詩</span><strong>${credited?'已補記完成':reading+' / '+p.lines.length+'<small>句</small>'}</strong><p>${assessment?'朗讀得分 '+assessment.total_score:'還未開始朗讀'}</p></div><div><span>練習小遊戲</span><strong>${practice.answered}<small>題已作答</small></strong><p>${practice.answered?'最近答對 '+practice.correct+' 題 · 最佳答對 '+best.correct+' 題':'還未開始練習'}</p></div></div>${reviewing?`<p class="profile-review-note">錯題複習：${current.answered} / ${current.total} 題${pending?'，另有 '+pending+' 題待複習':''}。</p>`:''}<div class="profile-result-links"><a class="button primary" data-profile-route href="${link(reading===p.lines.length?'report':'record',p)}">${reading===p.lines.length?'看朗讀成果':reading?'繼續朗讀':'開始朗讀'}</a><a class="button" data-profile-route href="${link('quiz',p)}">${reviewing?current.completed?'看複習成果':'繼續錯題複習':current.completed?'看練習成果':current.answered||practice.answered?'繼續練習':'開始練習'}</a></div>`;
}
function renderRecordSyncStatus(){
  let recordingWarning=$('#recording-save-warning');
  if(recordingState.volatile&&['record','report'].includes(view)&&!recordingWarning){
    recordingWarning=document.createElement('p');recordingWarning.id='recording-save-warning';recordingWarning.className='record-status';recordingWarning.setAttribute('role','status');
    const message=document.createElement('span');message.textContent='錄音尚未保存，請保留本頁';
    const retry=document.createElement('button');retry.type='button';retry.className='text-button';retry.textContent='再試同步';retry.onclick=()=>void recordings.flush({force:true});
    recordingWarning.append(message,retry);$('#view')?.append(recordingWarning);
  }
  if(recordingWarning){recordingWarning.hidden=!recordingState.volatile;recordingWarning.querySelector('button').disabled=recordingState.syncing;}
  const target=$('#school-record-sync');if(!target)return;
  const states=[researchState,answerState].filter(Boolean),progress=readStorage(PENDING,[]),progressPending=Array.isArray(progress)?progress.length:0;
  const pending=states.reduce((n,s)=>n+(s.pending||0),progressPending+recordingState.pending),held=states.reduce((n,s)=>n+(s.held||0),recordingState.held),volatile=states.reduce((n,s)=>n+(s.volatile||0),(Object.hasOwn(memoryStore,PENDING)?progressPending:0)+recordingState.volatile);
  const unavailable=states.some(s=>s.storageAvailable===false);
  const busy=recordingState.syncing||states.some(s=>s.lastStatus==='syncing');
  target.hidden=!pending&&!held&&!volatile&&!unavailable;
  target.querySelector('strong').textContent=held?'部分紀錄需要檢查':volatile||unavailable?'請先保留這個頁面':pending?'學習紀錄正在儲存':'';
  target.querySelector('p').textContent=held?'已保留有問題的紀錄，其餘紀錄會繼續上傳。請老師協助查看。':volatile||unavailable?'暫時無法使用裝置儲存，請保留本頁；連線後請按「再試同步」。':pending?'還有 '+pending+' 筆紀錄等待上傳。連線後會自動補傳。':'';
  if(recordingState.volatile){target.querySelector('strong').textContent='錄音尚未保存，請保留本頁';target.querySelector('p').textContent='連線後按「再試同步」。';}
  const button=target.querySelector('button');button.hidden=!pending&&!held&&!unavailable;button.disabled=busy;button.textContent=busy?'正在同步…':'再試同步';
}
function openProfile(){
  if(sessionLocked)return;
  if(recordBusy)return;
  stopMedia();challenge?.pause();
  const form=$('#profile-form');form.elements.name.value=profile?.name||'';form.elements.grade.value=poem?studentGrade():profile?.grade||readStorage(STUDENT_GRADE,2);form.elements.cls.value=profile?.cls||'A';
  const selected=poem||poems.find(p=>p.grade===Number(form.elements.grade.value))||poems[0];
  $('#profile-poem').innerHTML=poems.map(p=>`<option value="${p.slug}"${p===selected?' selected':''}>${['','一','二','三','四','五','六'][p.grade]}年級 · ${esc(titleOf(p))}</option>`).join('');
  renderProfileResult(selected?.slug);$('#profile-details').open=false;
  if(school.enabled){
    $('#profile-details').hidden=true;
    $('#profile-dialog .eyebrow').textContent='學校學習檔案';
    let syncStatus=$('#school-record-sync');
    if(!syncStatus){
      syncStatus=document.createElement('section');syncStatus.id='school-record-sync';syncStatus.hidden=true;
      syncStatus.setAttribute('role','status');syncStatus.setAttribute('aria-live','polite');
      syncStatus.innerHTML='<strong></strong><p></p><button class="button small" type="button">再試同步</button>';
      $('#profile-dialog').append(syncStatus);
      syncStatus.querySelector('button').onclick=()=>void Promise.allSettled([recordings.flush({force:true}),research.flush({force:true}),answerOutbox.flush({force:true}),sync.flush()]);
    }
    renderRecordSyncStatus();
  }
  $('#profile-dialog').showModal();
}
function openAccount(){
  if(sessionLocked||recordBusy)return;
  if(!school.enabled){openProfile();return;}
  stopMedia();challenge?.pause();
  $('#account-title').textContent=school.user.displayName;
  $('#account-dialog').showModal();
}
function reloadLearning(epoch){
  if(!school.enabled||sessionLocked)return;
  sessionLocked=true;routeVersion++;activityLoad++;reportGeneration++;
  recordings.stop();research.stop();answerOutbox.stop();
  stopMedia();cancelRecording();selfCheck?.handle.close();requests.forEach(controller=>controller.abort());scoringRequests.forEach((_,controller)=>controller.abort());
  poemSwipe?.destroy();sceneStage?.destroy();challenge?.destroy();lessonMap?.destroy();exploration?.destroy();shishi?.destroy();libraryShishi?.destroy();disposeAnimation?.();
  if(isTeacher&&epoch){saved={};writeStorage(STORE,{});writeStorage(PENDING,[]);writeStorage(LEARNING_EPOCH,epoch);}
  history.replaceState(null,'',location.pathname+location.search);location.reload();
}
onSchoolLearningReset(()=>reloadLearning());
// Teachers and the demo pupils (示範帳號) may start their own progress again.
if(isTeacher||school.user?.isTest===true){
  teacherReset=mountTeacherLearningReset({accountDialog:$('#account-dialog'),fetch:schoolFetch,actorId:school.user.id,learningEpoch:learningEpoch||'initial',
    ...(isTeacher?{}:{title:'重新體驗古詩？',text:'將清空這個示範帳戶的學習進度，從頭開始。其他帳戶和研究資料不受影響。'}),
    onOpen:()=>{stopMedia();cancelRecording();challenge?.pause();},onReset:reloadLearning,onEpochChanged:()=>reloadLearning()});
}
if(school.enabled)window.addEventListener('storage',event=>{if(event.key===LEARNING_EPOCH&&readStorage(LEARNING_EPOCH,'initial')!==(learningEpoch||'initial'))reloadLearning();});
$('#profile-open').addEventListener('click',openAccount);
$('#account-logout').addEventListener('click',async event=>{
  const button=event.currentTarget;button.disabled=true;
  try{
    stopMedia();cancelRecording();scoringRequests.forEach(abort=>abort());
    await Promise.race([Promise.allSettled([sync.flush(),recordings.flush(),research.finish(),answerOutbox.flush({force:true})]),new Promise(resolve=>setTimeout(resolve,10000))]);
    // After the session is revoked an upload can only fail with 401; anything
    // still queued waits on this device for the pupil's next login.
    research.pause();answerOutbox.pause();
    await logoutSchoolSession();
  }catch{research.resume();answerOutbox.resume();button.disabled=false;toast('暫時未能登出，請再試一次。');}
});
$('#profile-poem').addEventListener('change',event=>renderProfileResult(event.target.value));
$('#profile-results').addEventListener('click',event=>{
  const target=event.target.closest('[data-profile-route]');if(!target)return;
  const [slug,nextView]=target.hash.slice(1).split('/'),selected=poems.find(p=>p.slug===slug);
  if(selected&&nextView==='record')currentLine=Math.max(0,state(selected).reading.findIndex(r=>!r));
  $('#profile-dialog').close();
});
$('#profile-form').addEventListener('submit',event=>{event.preventDefault();if(school.enabled)return;const form=event.currentTarget;const name=form.elements.name.value.trim();if(!name)return;profile={id:profile?.id||`S${crypto.randomUUID().replaceAll('-','').slice(0,30)}`,name,grade:Number(form.elements.grade.value),cls:form.elements.cls.value};writeStorage(PROFILE,profile);writeStorage(STUDENT_GRADE,profile.grade);reportGeneration++;$('#profile-name').textContent=profile.name;$('#profile-dialog').close();if(poem&&view==='report')renderReport();toast('學習檔案已儲存。');});
document.addEventListener('change',event=>{if(event.target.id==='report-grade')changeStudentGrade(Number(event.target.value));});
document.addEventListener('change',event=>{if(!event.target.matches('.pack-filter'))return;gradeFilter=Number(event.target.value)||0;renderCards();});
if(profile?.name)$('#profile-name').textContent=profile.name;
$('.skip-link').addEventListener('click',event=>{event.preventDefault();const main=$('#main');if(main){main.tabIndex=-1;main.focus();}});
window.addEventListener('hashchange',route);window.addEventListener('online',()=>sync.flush());
function updateViewport(){
  const height=window.visualViewport?.height||innerHeight;
  document.documentElement.style.setProperty('--visual-height',height+'px');
  document.body.classList.toggle('keyboard-open',innerHeight-height>150&&document.activeElement?.matches('input,textarea'));
}
window.visualViewport?.addEventListener('resize',updateViewport);
document.addEventListener('focusin',updateViewport);document.addEventListener('focusout',()=>requestAnimationFrame(updateViewport));updateViewport();
document.addEventListener('visibilitychange',()=>{if(sessionLocked)return;if(document.visibilityState==='hidden'){stopMedia();cancelRecording();if(poem&&view==='record')renderRecord();}else{sync.flush();void recordings.hydrate({remote:Boolean(poem&&['record','report'].includes(view)),poemId:poem?.id});}});
window.addEventListener('online',()=>{if(!sessionLocked)void recordings.hydrate({remote:Boolean(poem&&['record','report'].includes(view)),poemId:poem?.id});});
onSchoolSessionInvalid(()=>recordings.stop());
window.addEventListener('pagehide',()=>{if(sessionLocked)return;stopMedia();cancelRecording();persist();});
onSchoolSessionInvalid(()=>{sessionLocked=true;routeVersion++;activityLoad++;reportGeneration++;stopMedia();cancelRecording();requests.forEach(controller=>controller.abort());scoringRequests.forEach((_,controller)=>controller.abort());libraryShishi?.destroy();libraryShishi=null;teacherReset?.destroy();teacherReset=null;challenge?.destroy();challenge=null;exploration?.destroy();exploration=null;disposeAnimation?.();disposeAnimation=null;research.stop();});
async function init(){
  try{
    const round3Ids=school.enabled?round3PoemIds(school.user):[];
    const [[data,pronunciation],preview2,round3]=await Promise.all([loadCurriculum(),school.enabled&&school.user?.previewPoems===true?loadPreviewCurriculum().catch(()=>null):null,round3Ids.length&&round3Site()?loadRound3Curriculum(round3Ids).catch(()=>null):null]);
    const previewSets=[preview2,round3].filter(set=>Array.isArray(set?.poems));
    const preview=previewSets.length?{poems:previewSets.flatMap(set=>set.poems)}:null;
    if(sessionLocked)return;
    if(!Array.isArray(data.poems)||!data.poems.length)throw new Error('catalog');
    // Preview poems join the library by grade, after that grade's current poem.
    const catalog=Array.isArray(preview?.poems)?[...data.poems,...preview.poems].sort((a,b)=>a.grade-b.grade||a.id-b.id):data.poems;
    for(const set of previewSets)addScenePreviews(set.scenePreviews);
    poems=school.enabled&&!allGrades ? catalog.filter(p=>p.grade===Number(school.user.grade)) : catalog;
    if(!poems.length)throw new Error('catalog-grade');
    // The resource pack follows the library: an own-grade pupil downloads that grade's poem and the shared files only.
    const previewIds=new Set((preview?.poems||[]).map(p=>p.id));
    void resumeResourcePack({poems:poems.map(p=>({id:p.id,grade:p.grade,preview:previewIds.has(p.id)}))});
    configurePronunciation(pronunciation);route();sync.flush();answerOutbox.flush();icons();
    void recordings.hydrate({remote:false});
    if(school.enabled)void(async()=>{
      const hydratedRoute=routeVersion;
      try{
        const remote=await loadSchoolProgress();
        if(sessionLocked)return;
        for(const p of poems){
          const sections=remote?.[p.id],reading=sections?.reading,local=state(p);
          if(sections?.readingCredit===true)local.readingCredit=true;
          const localTime=Number(local.updatedAt)||0,remoteTime=Date.parse(reading?.updatedAt)||0;
          if(reading?.learningState&&remoteTime>localTime){
            const snapshot=reading.learningState;
            if(Array.isArray(snapshot.reading)&&snapshot.reading.length===p.lines.length)local.reading=snapshot.reading;
            if(snapshot.challenge&&typeof snapshot.challenge==='object')local.challenge=mergeChallengeRecords(snapshot.challenge,local.challenge,CHALLENGE_SETS[p.slug]);
            if(snapshot.exploration&&typeof snapshot.exploration==='object')local.exploration=snapshot.exploration;
            if(snapshot.study||local.study)local.study=mergeStudy(local.study,snapshot.study);
            if(snapshot.selfCheck){const remote=selfCheckCount(snapshot.selfCheck),mine=selfCheckCount(local.selfCheck);if(remote.checks>=mine.checks&&remote.gifts>=mine.gifts)local.selfCheck={...remote,lines:remote.lines|mine.lines};}
            local.updatedAt=remoteTime;
          }
          else if(reading?.learningState?.challenge&&local.challenge)local.challenge=mergeChallengeRecords(local.challenge,reading.learningState.challenge,CHALLENGE_SETS[p.slug]);
          if(reading?.learningState?.warmup||local.warmup)local.warmup=mergeWarmup(local.warmup,reading?.learningState?.warmup);
          if(remoteTime<=localTime&&reading?.learningState?.study)local.study=mergeStudy(local.study,reading.learningState.study);
          const report=sections?.report;
          if(report?.reportVersion===REPORT_VERSION&&report.studentGrade===school.user.grade&&!local.report){local.report=report.content;local.reportVersion=report.reportVersion;local.reportStudentGrade=report.studentGrade;}
          const chat=sections?.chat,chatTime=Number(chat?.updatedAt)||0;
          if(Array.isArray(chat?.messages)&&chatTime>(Number(local.chatUpdatedAt)||0)&&!(chatBusy&&p===poem)){
            local.chat=chat.messages.filter(m=>['user','assistant'].includes(m?.role)&&typeof m.content==='string').slice(-30).map(({role,content})=>({role,content:content.slice(0,4000)}));
            local.chatUpdatedAt=chatTime;
          }
        }
        persist();
        if(routeVersion===hydratedRoute&&!chatBusy&&poem&&view==='chat')renderChat();
        if(routeVersion===hydratedRoute&&!recordBusy&&poem&&['record','report'].includes(view)){
          if(view==='report')renderReport();else renderRecord();
          if(state(poem).reading.some(Boolean))void recordings.hydrate({poemId:poem.id});
        }
        // Update the current view even if navigation occurred during the fetch.
        // Preserve open guides, keyboard focus and the current learning session.
        if(!poem&&$('#poem-grid')){
          for(const p of libraryPoems()){
            const card=$('.poem-color-'+p.id+' .poem-card-body');
            if(!card)continue;
            const seal=poemSealHTML(p),shown=$('.poem-seal',card);
            if(seal&&!shown)card.insertAdjacentHTML('beforeend',seal);
            if(!seal&&shown)shown.remove();
          }
        }
        if(poem&&view==='lesson'&&lessonMap)renderLesson(true);
      }catch(error){if(error?.code==='LEARNING_RESET'){reloadLearning();return;}if(!sessionLocked)setTimeout(()=>{if(!sessionLocked)toast('本機進度已保留；網絡恢復後會繼續同步。');},500);}
    })();
  }catch{
    if(sessionLocked)return;
    app.innerHTML='<main id="main" class="loading-page"><p>古詩暫時未能載入。</p><button class="button" onclick="location.reload()">重新載入</button></main>';
  }
}
init();
