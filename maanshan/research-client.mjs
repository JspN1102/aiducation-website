// Structured learning events, never raw speech, strokes, chat, IP or device IDs.
// Durable browser queues are partitioned by authenticated school account.
import {createPersistentQueue} from './persistent-queue.mjs?v=20260920b';
export const RESEARCH_APP_VERSION = 'school-research-20261217-readfix1';
export const RESEARCH_CONTENT_VERSION = 'edb-20260919b-challenge-20260919d';
const MAX_QUEUE = 5000, BATCH_SIZE = 32, MAX_BODY_BYTES = 48000, MAX_BATCHES = 4;
const OPTIONAL = ['attemptId','itemId','attemptNo','hint','retryCount','result','error','metrics','context','response','interaction'];
// school48 optional process detail: enums and bounded integers only. Invalid
// values are dropped one by one; an older server that rejects them gets the
// same event again without them.
const oneOf=values=>value=>values.includes(value),int=(min,max)=>value=>Number.isSafeInteger(value)&&value>=min&&value<=max,bool=value=>typeof value==='boolean';
export const AUDIO_TRIGGERS=['poem-heading-audio','line-tts','word-tts','sentence-tts','practice-word','practice-sequence','practice-compare','report-line-tts','record-pending-play','replay','replay-all','chat-speak'];
const REJECTION_DETAILS=['rejected-text','rejected-audio','rejected-other'];
export const ERROR_DETAILS=['mic-denied','mic-missing','mic-busy','unsupported','too-short','too-long','offline','network','timeout','busy','service','transcode','decode','incomplete','aborted','other',...REJECTION_DETAILS];
// Page errors (client.runtime/client.unhandled): where the failing script came from and its error class, never the message, URL or stack.
export const ERROR_SOURCES=['own-module','own-page','extension','other-origin','none'];
export const ERROR_KINDS=['type','reference','range','syntax','security','abort','not-allowed','network','muted','resize-loop','other'];
const ERROR_VIEWS=['library','lesson','record','animation','quiz','warmup','explore','chat','report'];
const ERROR_MODULES=['app','recording','challenge','games','vendor','other'];
const EXT_CONTEXT={mediaRoute:oneOf(['public','local']),audioSource:oneOf(['recitation','static','tts','recording']),
  audioTrigger:oneOf([...AUDIO_TRIGGERS,'challenge','other']),lineIndex:int(0,199),pinyinShown:bool,
  demoArm:oneOf(['attempt-first','open']),pinyinArm:oneOf(['faded','kept','ineligible']),
  recorderFormat:oneOf(['webm-opus','webm','mp4','ogg','default','other']),stopReason:oneOf(['manual','time-limit']),
  uploadPath:oneOf(['compact','pcm','pcm-fallback']),resend:bool,errorDetail:oneOf(ERROR_DETAILS),httpStatus:int(400,599),
  inputMode:oneOf(['typed','voice','suggestion']),pointer:oneOf(['coarse','fine','none']),viewport:oneOf(['small','medium','large']),
  pageLoad:oneOf(['navigate','reload','back-forward','prerender','other']),deviceAccounts:int(1,10),
  errorSource:oneOf(ERROR_SOURCES),errorKind:oneOf(ERROR_KINDS),errorView:oneOf(ERROR_VIEWS),errorModule:oneOf(ERROR_MODULES)};
const EXT_METRICS={fallbackCount:10,mediaDurationMs:3600000,seekFromMs:3600000,stallCount:10000,selectionChanges:1000,
  firstResponseMs:600000,prepareMs:600000,pendingCount:100000,heldCount:100000};
const EXT={context:EXT_CONTEXT,metrics:EXT_METRICS},has=(table,key)=>Object.prototype.hasOwnProperty.call(table,key);
// Rebuilds context/metrics as new objects (never the caller's) only when they carry extension keys.
function prune(event,keep){
  let found=false;
  for(const field of ['context','metrics']){
    const source=event[field],table=EXT[field];
    if(!source||typeof source!=='object'||Array.isArray(source))continue;
    const keys=Object.keys(source);if(!keys.some(key=>has(table,key)))continue;
    found=true;const next={};
    // An extension value that cannot even be read (hostile getter) is dropped like an invalid one.
    for(const key of keys){if(!has(table,key)){next[key]=source[key];continue;}try{const value=source[key];if(keep(field,key,value))next[key]=value;}catch{}}
    if(Object.keys(next).length)event[field]=next;else delete event[field];
  }
  return found;
}
function sanitize(event){prune(event,(field,key,value)=>field==='context'?EXT_CONTEXT[key](value)===true:int(0,EXT_METRICS[key])(value));}
export function stripExtensions(event){try{const copy=JSON.parse(JSON.stringify(event));return prune(copy,()=>false)?copy:null;}catch{return null;}}
// A rolling deployment can still be on the previous validator. Preserve its
// script origin, class and HTTP status before trying the legacy minimal event.
function compatibleEvent(event){
  const context=event.context;
  if(context&&(context.errorView||context.errorModule||REJECTION_DETAILS.includes(context.errorDetail))){
    const next={...context};delete next.errorView;delete next.errorModule;
    if(REJECTION_DETAILS.includes(next.errorDetail))next.errorDetail='other';
    const copy={...event,context:next};if(!Object.keys(next).length)delete copy.context;
    return copy;
  }
  return stripExtensions(event);
}
export function createResearchTracker({actorId, csrfToken, learningEpoch, storage,
  fetchImpl = globalThis.fetch, now = Date.now, monotonic = () => performance.now(),
  uuid = () => crypto.randomUUID(), visible = () => document.visibilityState !== 'hidden',
  onStatus = () => {}, enabled = true, startFields = null} = {}) {
  const epoch = /^[a-f0-9]{32}$/.test(learningEpoch || '') ? learningEpoch : null;
  const key = 'maanshan-research-v1:' + actorId + (epoch ? ':epoch:' + epoch : '');
  const eventPrefix = key + ':event:';
  if(storage===undefined){try{storage=globalThis.localStorage;}catch{storage=null;}}
  const sessionId = uuid();
  let seq = 0, activity = 'navigation', poemId = null, started = monotonic(), accounted = started;
  let lastInteraction = started, activeMs = 0, inFlight = null, stopped = false, lost = 0, spanOpen = true;
  let failures=0,retryAt=0,lastSyncedAt=null,lastStatus='pending',queue,batchCeiling=BATCH_SIZE,paused=false;
  function notify(state) {lastStatus=state;try{onStatus(state,status());}catch{}}
  function status(){return {...(queue?.status()||{pending:0,held:0,volatile:0,storageAvailable:Boolean(storage)}),lost,stopped,enabled,lastStatus,lastSyncedAt,retryAt};}
  if (!actorId || !csrfToken) enabled = false;
  queue=createPersistentQueue({prefix:eventPrefix,storage,limit:MAX_QUEUE,notify,
    identify:event=>event.eventId,
    valid:event=>event&&typeof event==='object'&&/^[a-f0-9-]{36}$/i.test(event.eventId||'')&&typeof event.clientAt==='string'&&Number.isFinite(Date.parse(event.clientAt))&&Number.isInteger(event.seq),
    compare:(a,b)=>a.clientAt.localeCompare(b.clientAt)||a.seq-b.seq});
  if(enabled){
    try {
      const data=JSON.parse(storage?.getItem(key)||'null');
      if(data?.actorId===actorId&&Array.isArray(data.events)){
        let migrated=true;for(const event of data.events)migrated=queue.add(event)&&migrated;
        lost=Number(data.lost)||0;
        if(migrated&&!queue.status().volatile)storage.removeItem(key);
      }
    }catch{notify('storage_unavailable');}
  }
  function updateActive(wasVisible = visible()) {
    const tick = monotonic();
    if (wasVisible) activeMs += Math.max(0, Math.min(tick, lastInteraction + 60000) - accounted);
    accounted = tick;
    return Math.round(Math.min(activeMs, 21600000));
  }
  function touch() { updateActive(); lastInteraction = monotonic(); }
  function emit(type, fields = {}) {
    if (!enabled || stopped) return null;
    const event = {eventId:uuid(), sessionId, seq:seq++, clientAt:new Date(now()).toISOString(),
      activeMs:updateActive(), poemId, activity, type, appVersion:RESEARCH_APP_VERSION, contentVersion:RESEARCH_CONTENT_VERSION};
    for (const name of OPTIONAL) if (fields[name] !== undefined) event[name] = fields[name];
    if (fields.activity) event.activity = fields.activity;
    if (fields.poemId !== undefined) event.poemId = fields.poemId;
    try{sanitize(event);}catch{try{prune(event,()=>false);}catch{}}
    if(!queue.add(event)){lost++;notify('queue_full');return null;}
    notify('queued');
    if (queue.status().pending >= BATCH_SIZE) void flush();
    return event;
  }
  function begin(nextActivity, nextPoemId) {
    closeSpan();
    activity = nextActivity; poemId = nextPoemId;
    started = accounted = lastInteraction = monotonic(); spanOpen = true;
    emit('activity_start');
  }
  function context(fields = {}) {
    return {actorId, sessionId, attemptId:fields.attemptId || uuid(), itemId:fields.itemId || 'activity', poemId:fields.poemId??poemId,
      activity:fields.activity || activity, appVersion:RESEARCH_APP_VERSION, contentVersion:RESEARCH_CONTENT_VERSION,
      ...(fields.context ? {context:fields.context} : {})};
  }
  function flush({keepalive = false, force = false} = {}) {
    if (!enabled || stopped || paused) return;
    if (inFlight) return inFlight;
    if(!force&&now()<retryAt)return;
    const selected=queue.recover().slice(0,keepalive?BATCH_SIZE:BATCH_SIZE*MAX_BATCHES);
    if(!selected.length){notify(queue.status().held?'records_held':'synced');return;}
    // Select a fixed snapshot. Events emitted during this upload stay queued.
    inFlight=Promise.resolve().then(async()=>{
      let remaining=selected,calls=0,ceiling=batchCeiling;
      while(remaining.length&&!stopped&&calls<(keepalive?1:MAX_BATCHES)){
        const events=[],batchId=uuid();
        for(const event of remaining.slice(0,ceiling)){
          if(new TextEncoder().encode(JSON.stringify({schemaVersion:1,batchId,actorId,events:[...events,event]})).length>MAX_BODY_BYTES)break;
          events.push(event);
        }
        if(!events.length){queue.hold(remaining[0].eventId,'event_too_large');remaining=remaining.slice(1);continue;}
        const ids=new Set(events.map(event=>event.eventId));
        const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
        try{
          calls++;notify('syncing');
          const response=await fetchImpl('/api/research-events/',{method:'POST',credentials:'same-origin',keepalive,
            headers:{'Content-Type':'application/json','X-CSRF-Token':csrfToken,...(epoch?{'X-Learning-Epoch':epoch}:{})},body:JSON.stringify({schemaVersion:1,batchId,actorId,events}),signal:controller.signal});
          const data=await response.json().catch(()=>null),code=data?.code||data?.error;
          if(response.status===409&&code==='LEARNING_RESET'){stopped=true;notify('learning_reset');return;}
          if([401,403].includes(response.status)||(response.status===409&&!['EVENT_ID_CONFLICT','BATCH_ID_CONFLICT'].includes(code))){stopped=true;notify('session_changed');return;}
          if([400,413].includes(response.status)||(response.status===422&&['POEM_GRADE_FORBIDDEN','RESEARCH_EXCLUDED'].includes(code))||(response.status===409&&['EVENT_ID_CONFLICT','BATCH_ID_CONFLICT'].includes(code))){
            if(events.length>1){batchCeiling=ceiling=Math.max(1,Math.floor(events.length/2));continue;}
            if(response.status===400){const stripped=compatibleEvent(events[0]);if(stripped){queue.acknowledge([events[0].eventId]);queue.add(stripped);remaining=[stripped,...remaining.slice(1)];batchCeiling=ceiling=BATCH_SIZE;continue;}}
            if(response.status===422)queue.acknowledge([events[0].eventId]);
            else queue.hold(events[0].eventId,response.status===409?'record_conflict':'schema_rejected');
            remaining=remaining.slice(1);batchCeiling=ceiling=BATCH_SIZE;
            continue;
          }
          if(!response.ok||data?.accepted!==true||data.batchId!==batchId||!Array.isArray(data.eventIds)||data.eventIds.length!==ids.size||!data.eventIds.every(id=>ids.has(id))||new Set(data.eventIds).size!==ids.size)throw Error('unconfirmed');
          queue.acknowledge(ids);remaining=remaining.slice(events.length);batchCeiling=ceiling=BATCH_SIZE;
          failures=0;retryAt=0;lastSyncedAt=now();
        }catch{
          failures++;retryAt=now()+Math.min(60000,1500*2**Math.min(failures-1,6));notify('sync_pending');return;
        }finally{clearTimeout(timer);}
      }
      if(lost&&queue.status().pending<MAX_QUEUE-1){const count=lost;lost=0;emit('error',{error:{code:'storage_unavailable',retryable:false},metrics:{lostEventCount:count}});}
      notify(queue.status().held?'records_held':queue.status().pending?'sync_pending':'synced');
    }).finally(()=>{inFlight=null;});
    return inFlight;
  }
  function closeSpan() { if (!spanOpen) return; emit('activity_end', {metrics:{elapsedMs:Math.min(21600000,Math.round(monotonic()-started))}}); spanOpen = false; }
  function leave() { closeSpan(); return flush({keepalive:true}); }
  // Logout: close the open span and upload everything while the session still
  // exists, after any upload already running (it holds an older snapshot).
  async function finish() { closeSpan(); if (inFlight) await inFlight; return flush({force:true}); }
  function visibilityChanged(hidden) { if (hidden) { updateActive(true); void leave(); } else if (!spanOpen) { started = accounted = lastInteraction = monotonic(); spanOpen = true; emit('activity_start'); void flush(); } }
  function stop() { stopped = true; }
  // While the session is being revoked nothing may upload; events stay queued
  // on this device for the pupil's next login.
  function pause() { paused = true; }
  function resume() { paused = false; }
  let start={};
  try{const s=typeof startFields==='function'?startFields():startFields;const q=queue.status();start={...(s?.context?{context:{...s.context}}:{}),metrics:{...(s?.metrics||{}),pendingCount:Math.min(100000,q.pending),heldCount:Math.min(100000,q.held)}};}catch{start={};}
  emit('session_start',start);
  return {emit, begin, touch, context, flush, leave, finish, stop, pause, resume, visibilityChanged, sessionId,
    status};
}
export function attachResearchLifecycle(tracker, scope = globalThis) {
  const controller = new AbortController();
  const options = {passive:true,signal:controller.signal};
  for (const event of ['pointerdown','keydown','scroll']) scope.document.addEventListener(event, () => tracker.touch(), options);
  scope.document.addEventListener('visibilitychange', () => tracker.visibilityChanged(scope.document.visibilityState === 'hidden'), options);
  scope.addEventListener('online', () => void tracker.flush(), options);
  scope.addEventListener('pagehide', () => void tracker.leave(), options);
  // Bound repeated errors without letting browser notices exhaust the app error budget.
  let errorBudget=8,mutedBudget=8,resizeBudget=1;
  const report=(itemId,code,context)=>{
    const remaining=context.errorKind==='resize-loop'?resizeBudget--:context.errorKind==='muted'?mutedBudget--:errorBudget--;
    if(remaining<=0)return;
    // The current view is context only, never evidence that its code caused the error.
    try{const view=scope.document.body?.dataset?.screen;if(ERROR_VIEWS.includes(view))context.errorView=view;}catch{}
    tracker.emit('error',{itemId,error:{code,retryable:false},context});
  };
  scope.addEventListener('unhandledrejection',event=>{
    let reason,code='unknown';
    try{reason=event.reason;code=researchErrorCode(reason);}catch{}
    const context=pageErrorContext({error:reason});
    // Outside a fetch, a TypeError alone is not evidence of network failure.
    if(code==='network'&&context.errorKind==='type')code='unknown';
    report('client.unhandled',code,context);
  },options);
  scope.addEventListener('error',event=>report('client.runtime','unknown',pageErrorContext(event)),options);
  const timer = setInterval(() => void tracker.flush(), 15000);
  return () => { clearInterval(timer); controller.abort(); tracker.stop(); };
}
const EXTENSION_URL=/^(?:chrome-extension|safari-extension|safari-web-extension|moz-extension|webkit-masked-url):/i;
const ERROR_NAMES={TypeError:'type',ReferenceError:'reference',RangeError:'range',SyntaxError:'syntax',SecurityError:'security',
  AbortError:'abort',NotAllowedError:'not-allowed',NetworkError:'network'};
const FETCH_FAILED=/^(?:Failed to fetch|Load failed|NetworkError when attempting to fetch resource\.?|Network request failed|The network connection was lost\.?)$/;
let APP_BASE;try{APP_BASE=new URL('./',import.meta.url).href;}catch{}
// Enum-only origin and class of a window error event or a rejection reason; never throws.
// A rejection has no filename: only WebKit's sourceURL / Firefox's fileName on the reason, never its stack.
export function pageErrorContext(event,page=globalThis.location?.href,base=APP_BASE){
  let errorSource='none',errorKind='other',errorModule;
  try{
    const error=event?.error;let file=typeof event?.filename==='string'?event.filename:'';
    if(!file&&error&&typeof error==='object'){const own=error.sourceURL??error.fileName;if(typeof own==='string')file=own;}
    if(file){
      if(EXTENSION_URL.test(file))errorSource='extension';
      else{errorSource='other-origin';
        const url=new URL(file),home=base?new URL(base):null;
        if(home&&url.origin===home.origin&&url.pathname.startsWith(home.pathname)&&/\.m?js$/.test(url.pathname)){
          errorSource='own-module';
          const path=url.pathname.slice(home.pathname.length);
          errorModule=path==='app.js'?'app':path.startsWith('recording-')?'recording':path.startsWith('challenge')?'challenge'
            :path.startsWith('poem-games/')?'games':path.startsWith('vendor/')?'vendor':'other';
        }
        else if(url.origin===new URL(page).origin)errorSource='own-page';}
    }
  }catch{}
  try{
    const error=event?.error,text=typeof event?.message==='string'?event.message:'';
    if(text.startsWith('ResizeObserver loop'))errorKind='resize-loop';
    else if(/^Script error\.?$/.test(text)&&error==null)errorKind='muted';
    else{
      // Without an error object (older engines) the class is read off the message; the message itself is never kept.
      const name=typeof error?.name==='string'?error.name:error==null?/^(?:Uncaught )?([A-Za-z]*Error)\b/.exec(text)?.[1]:undefined;
      errorKind=has(ERROR_NAMES,name)?ERROR_NAMES[name]:'other';
      if(errorKind==='type'&&(FETCH_FAILED.test(error?.message)||['NETWORK','OFFLINE'].includes(error?.code)))errorKind='network';
    }
  }catch{}
  return {errorSource,errorKind,...(errorModule?{errorModule}:{})};
}
export function researchErrorCode(error) {
  if (['NotAllowedError','SecurityError'].includes(error?.name)) return 'permission_denied';
  if (['TimeoutError'].includes(error?.name) || error?.code === 'TIMEOUT') return 'timeout';
  if (error?.name === 'AbortError') return 'aborted';
  if (error instanceof TypeError || ['NETWORK','OFFLINE'].includes(error?.code)) return 'network';
  if (error?.code === 'AUDIO_UNSUPPORTED') return 'unsupported';
  if (error?.code === 'SERVICE' || error?.code === 'BUSY') return 'provider_unavailable';
  if (error?.code === 'REJECTED') return 'invalid_response';
  return 'unknown';
}
// Finer, enum-only reason for an error event's context; never throws.
export function researchErrorContext(error) {
  try {
    const name=error?.name,code=error?.code;
    const errorDetail=ERROR_DETAILS.includes(error?.researchDetail)?error.researchDetail
      :['NotAllowedError','SecurityError'].includes(name)?'mic-denied'
      :['NotFoundError','OverconstrainedError'].includes(name)?'mic-missing'
      :name==='NotReadableError'?'mic-busy'
      :name==='AbortError'?'aborted'
      :name==='TimeoutError'||code==='TIMEOUT'?'timeout'
      :code==='AUDIO_UNSUPPORTED'?'unsupported'
      :code==='TOO_SHORT'?'too-short'
      :code==='TOO_LONG'?'too-long'
      :code==='OFFLINE'?'offline'
      :code==='NETWORK'||error instanceof TypeError?'network'
      :code==='BUSY'?'busy'
      :code==='SERVICE'?'service'
      :code==='TRANSCODE'?'transcode'
      :['AUDIO_DECODE','AUDIO_RENDER'].includes(code)?'decode'
      :'other';
    const httpStatus=error?.researchHttpStatus;
    return {errorDetail,...(Number.isInteger(httpStatus)&&httpStatus>=400&&httpStatus<=599?{httpStatus}:{})};
  } catch { return {errorDetail:'other'}; }
}
