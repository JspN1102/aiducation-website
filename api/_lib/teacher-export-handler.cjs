'use strict';
const auth=require('./school-auth.cjs');
const research=require('./research-store.cjs');
const data=require('./teacher-data.cjs');
const documents=require('./teacher-documents.cjs');
const {poems}=require('./all-poems.cjs');
const MIME={xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
// Exports must not fail because the server is busy or the data is large. Work
// runs as a job keyed by teacher and request: a reply carries the file when it
// is ready within the relay's patience, otherwise 202 and the browser asks again
// with the same request until the same job hands the file over. Busy slots queue
// instead of refusing, transient faults retry, and a grade too large to read in
// one pass is read class by class (the Excel has one row per pupil, so the
// pieces join without changing any number).
const TRANSIENT=new Set(['EXPORT_TIMEOUT','EXPORT_BUSY','EXPORT_UNAVAILABLE','RESEARCH_STORAGE_UNAVAILABLE','ANALYTICS_PENDING_SYNC','SNAPSHOT_CHECKSUM']);
const sleep=ms=>new Promise(resolve=>{const t=setTimeout(resolve,ms);t.unref?.();});
const isKnown=error=>error instanceof data.TeacherDataError||error instanceof research.ResearchError||error instanceof require('./teacher-analysis.cjs').AnalysisError;
const transient=error=>!(error instanceof auth.AuthError)&&(!isKnown(error)||TRANSIENT.has(error.code)||error.status>=500);
let exportLoader;
const defaultLoad=(req,filters)=>(exportLoader||(exportLoader=data.createDatasetLoader({timeoutMs:120000})))(req,filters);
async function defaultClasses(req,filters){
  const set=new Set(),add=list=>{for(const p of Array.isArray(list)?list:Object.values(list?.accounts||list||{}))if(p&&String(p.grade)===String(filters.grade)&&/^[A-Z]$/.test(p.cls||''))set.add(p.cls);};
  add(await auth.listAccounts(req).catch(()=>[]));add(await Promise.resolve().then(()=>auth.directory()).catch(()=>[]));
  if(research.mode()==='postgres'){
    const values=[Number(filters.grade),filters.from,filters.to],where=['grade=$1',"received_at >= ($2::date::timestamp AT TIME ZONE 'UTC')","received_at < (($3::date + 1)::timestamp AT TIME ZONE 'UTC')"];
    if(filters.poemId!==undefined){values.push(Number(filters.poemId));where.push('poem_id=$'+values.length);}
    const rows=(await research.getPool().query('SELECT DISTINCT cls FROM research_events WHERE '+where.join(' AND '),values)).rows;
    for(const row of rows)if(/^[A-Z]$/.test(row.cls||''))set.add(row.cls);
  }
  return [...set].sort();
}
function joinParts(parts,filters){
  const first=parts[0],students=parts.flatMap(p=>p.students).sort((a,b)=>a.grade-b.grade||String(a.cls).localeCompare(String(b.cls))||(a.classNo??999)-(b.classNo??999)||String(a.researchId).localeCompare(String(b.researchId)));
  const studentDetails=Object.assign({},...parts.map(p=>p.analytics.studentDetails||{})),sum=key=>parts.reduce((n,p)=>n+(Number(p.rosterSummary?.[key])||0),0);
  return {...first,filters,students,snapshotId:research.hash(research.canonical(parts.map(p=>p.snapshotId))),analytics:{...first.analytics,studentDetails},
    rosterSummary:{totalStudents:sum('totalStudents'),withRecords:sum('withRecords'),noRecords:sum('noRecords'),unmatchedWithRecords:sum('unmatchedWithRecords')}};
}
function createHandler({requireTeacher=req=>auth.requireActor(req,{roles:['teacher'],csrf:true}),loadDataset=defaultLoad,listClasses=defaultClasses,getReport=id=>require('./teacher-analysis.cjs').getReport(id),xlsx=documents.buildXlsx,docx=documents.buildDocx,timeoutMs=20000,maxConcurrent=2,jobTimeoutMs=240000,jobTtlMs=600000,maxJobs=200,retryDelayMs=1500,now=Date.now}={}){
  let active=0;const waiting=[],jobs=new Map();
  const acquire=()=>{if(active<maxConcurrent){active++;return Promise.resolve();}return new Promise(resolve=>waiting.push(resolve));};
  const release=()=>{const next=waiting.shift();if(next)next();else active--;};
  async function patiently(task){
    for(let attempt=0;;attempt++){
      try{return await task();}
      catch(error){if(attempt>=2||!transient(error))throw error;await sleep(retryDelayMs*(attempt+1));}
    }
  }
  async function liveDataset(req,filters,deadline){
    try{return await patiently(()=>loadDataset(req,filters));}
    catch(error){
      if(error?.code!=='NARROW_DATE_OR_CLASS_FILTER'||filters.cls||filters.student||filters.grade===undefined)throw error;
      const classes=await listClasses(req,filters);if(!classes.length)throw error;
      const parts=[];
      for(const cls of classes){if(now()>deadline)throw new data.TeacherDataError('EXPORT_TIMEOUT',504);parts.push(await patiently(()=>loadDataset(req,{...filters,cls})));}
      return joinParts(parts,filters);
    }
  }
  async function build(req,body,filters,actor){
    const deadline=now()+jobTimeoutMs;
    await acquire();
    try{
      let report,dataset;
      if(body.reportId){report=await patiently(()=>getReport(body.reportId));if(!report)throw new data.TeacherDataError('REPORT_NOT_FOUND',404);if(report.reportId!==body.reportId)throw new data.TeacherDataError('REPORT_SNAPSHOT_INVALID',409);dataset=report.dataset;documents.assertDataset(dataset);}
      else dataset=await liveDataset(req,filters,deadline);
      data.requireTeacherScope(dataset.filters,actor);
      const bytes=await(body.action==='xlsx'?xlsx(dataset):docx(report));
      if(bytes.length>documents.MAX_BYTES)throw new data.TeacherDataError('EXPORT_TOO_LARGE',413);
      return {bytes,dataset};
    }finally{release();}
  }
  function sweep(){const t=now();for(const [key,job] of jobs)if(job.expires<=t)jobs.delete(key);}
  return async function teacherExport(req,res){
    res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');res.setHeader('X-Content-Type-Options','nosniff');
    if(req.method!=='POST')return res.status(405).json({ok:false,code:'POST_ONLY',error:'請使用匯出按鈕。'});
    let timer,actor;
    try{
      actor=await requireTeacher(req);if(!actor||actor.role!=='teacher')throw new auth.AuthError(403,'ROLE_FORBIDDEN');
      const body=req.body;
      if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(key=>!['action','filters','reportId'].includes(key))||!['xlsx','docx'].includes(body.action)||body.action==='docx'&&!body.reportId||body.reportId!==undefined&&!/^ta_[a-f0-9]{64}$/.test(body.reportId)||body.reportId&&body.filters)throw new data.TeacherDataError('INVALID_EXPORT_REQUEST',400);
      const filters=body.reportId?null:data.requireTeacherScope(data.normalizeFilters(body.filters||{}),actor);
      sweep();
      const key=research.canonical([actor.id,body.action,body.reportId||filters]);
      let job=jobs.get(key);
      if(!job){
        if(jobs.size>=maxJobs)throw new data.TeacherDataError('EXPORT_BUSY',429);
        job={expires:now()+jobTtlMs,settled:false};
        job.promise=build(req,body,filters,actor).then(result=>{job.result=result;return result;},error=>{job.error=error;throw error;}).finally(()=>{job.settled=true;job.expires=Math.min(job.expires,now()+jobTtlMs);});
        job.promise.catch(()=>{});
        jobs.set(key,job);
      }
      const outcome=await Promise.race([job.promise.then(result=>({result})),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),timeoutMs);timer.unref?.();})]);
      if(!outcome){res.setHeader('Retry-After','3');return res.status(202).json({ok:true,status:'preparing',code:'EXPORT_PREPARING',retryAfterSeconds:3,error:'資料較多，仍在整理檔案，請稍候。'});}
      if(jobs.get(key)===job)jobs.delete(key);
      const result=outcome.result;
      const f=result.dataset.filters,date=f.from.replaceAll('-','')+'-'+f.to.replaceAll('-',''),scope=f.grade?f.grade+(f.cls?f.cls+'班':'年級'):'全校'+(f.cls?'_'+f.cls+'班':'');
      const poem=poems.find(item=>item.id===Number(f.poemId));
      const filename=`${result.dataset.demo?'模擬_':''}${body.action==='docx'?'普通話教研報告':'學生數據表格'}_${scope}_${poem?.title||'古詩'}_${date}.${body.action}`;
      res.setHeader('Content-Type',MIME[body.action]);res.setHeader('Content-Disposition',`attachment; filename="mandarin-learning-${date}.${body.action}"; filename*=UTF-8''${encodeURIComponent(filename)}`);res.setHeader('Content-Length',String(result.bytes.length));res.setHeader('X-Data-Snapshot',result.dataset.snapshotId);
      if(!result.dataset.demo)void require('./teacher-activity.cjs').record(actor,body.action);
      return res.status(200).send(Buffer.from(result.bytes));
    }catch(error){
      if(error instanceof auth.AuthError)return auth.sendError(res,error);
      if(actor&&req.body&&typeof req.body==='object'){try{const key=research.canonical([actor.id,req.body.action,req.body.reportId||data.normalizeFilters(req.body.filters||{})]);const job=jobs.get(key);if(job?.settled)jobs.delete(key);}catch{}}
      const known=isKnown(error);
      const status=known?error.status:503,code=known?error.code:'EXPORT_UNAVAILABLE';
      const messages={INVALID_EXPORT_REQUEST:'匯出要求不完整，請重新操作。',INVALID_FILTER:'請核對日期及班級範圍。',REPORT_NOT_FOUND:'找不到這份報告，請重新產生。',REPORT_SNAPSHOT_INVALID:'報告資料未能核對，請重新產生。',EXPORT_BUSY:'已有匯出正在處理，請稍後再試。',EXPORT_TIMEOUT:'整理資料需時較長，請縮小日期或班級範圍後再試。',EXPORT_TOO_LARGE:'檔案過大，請縮小範圍後再匯出。',NARROW_DATE_OR_CLASS_FILTER:'資料較多，請縮短日期或選擇一個班別。'};
      if(status===429)res.setHeader('Retry-After','10');
      return res.status(status||503).json({ok:false,code,error:messages[code]||'暫時未能匯出，請稍後再試。'});
    }finally{clearTimeout(timer);}
  };
}
module.exports=createHandler();module.exports.createHandler=createHandler;Object.assign(module.exports,{joinParts});
