'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const fs=require('node:fs'),path=require('node:path'),ExcelJS=require('exceljs'),JSZip=require('jszip');
const research=require('../api/_lib/research-store.cjs'),auth=require('../api/_lib/school-auth.cjs');
const data=require('../api/_lib/teacher-data.cjs'),docs=require('../api/_lib/teacher-documents.cjs');
const {createHandler}=require('../api/_lib/teacher-export-handler.cjs');
const NOW=Date.parse('2026-09-20T10:00:00Z'),filters={grade:2,poemId:2,cls:'A',from:'2026-09-01',to:'2026-09-20',attempt:'latest'};
const teacher={id:'t_'+'a'.repeat(24),role:'teacher'};
function fixture(){
  const roster=[{researchId:'r_'+'1'.repeat(24),displayName:'=測試學生',grade:2,cls:'A',classNo:1,login:'DO_NOT_EXPORT_LOGIN'},
    {researchId:'r_'+'2'.repeat(24),displayName:'未測學生',grade:2,cls:'A',classNo:2},
    {researchId:'r_'+'3'.repeat(24),displayName:'其他班學生',grade:2,cls:'B',classNo:1}];
  const row=(score,at,operation='reading',person=roster[0])=>{
    const event={eventId:randomUUID(),sessionId:randomUUID(),attemptId:randomUUID(),seq:0,activeMs:0,clientAt:at,poemId:2,activity:operation==='reading'?'read':'writing',type:'provider_result',appVersion:'test',contentVersion:'test',itemId:operation==='reading'?'p2.l0':'g2.d1',operation,provider:'synthetic',model:'synthetic',providerVersion:'test',result:{status:score===null?'unmeasured':'completed',score,correct:null},context:{mode:'standard'},...(operation==='reading'?{wordScores:[{index:0,char:'李',score}]}:{})};
    return {schemaVersion:1,researchId:person.researchId,grade:person.grade,cls:person.cls,source:'server_verified',serverReceivedAt:at,qualityFlags:[],event,eventChecksum:research.hash(research.canonical({researchId:person.researchId,source:'server_verified',event}))};
  };
  const rows=[row(80,'2026-09-10T00:00:00.000Z'),row(0,'2026-09-11T00:00:00.000Z'),row(null,'2026-09-12T00:00:00.000Z','handwriting'),row(99,'2026-09-11T00:00:00.000Z','reading',roster[2])];
  const dataset=data.buildDataset({rows,source:'postgres'},roster,filters,NOW);
  const report={schemaVersion:1,reportId:'ta_'+'a'.repeat(64),createdAt:new Date(NOW).toISOString(),dataset,filters,snapshotId:dataset.snapshotId,evidence:[{id:'zero',label:'最近朗讀平均分',value:0,unit:'分'}],analysis:{lessonPlans:[{grades:[2],title:'聽讀練習',durationMinutes:20,objectives:['跟讀原詩'],materials:['平台示範'],stages:[{title:'聽讀',minutes:10,teacher:'示範',students:'跟讀',check:'聽字音'},{title:'練習',minutes:10,teacher:'指導',students:'錄音',check:'再觀察'}],differentiation:{support:'重聽',extension:'自讀'},assessment:'同句複查'}],title:'普通話學習分析',overview:'請按分項觀察學生。',findings:[{title:'朗讀需要跟進',evidenceIds:['zero'],interpretation:'可先安排示範及短句跟讀。'}],teachingActions:[{priority:'high',title:'下一課先聽讀',evidenceIds:['zero'],steps:['老師示範一句。','學生跟讀後再嘗試一次。']}],reviewPlan:[{title:'觀察聆聽後的朗讀',steps:['保留第一次和最近一次結果。'],evidenceIds:['zero']}],limitations:['本結果只涵蓋所選期間。']}};
  return {roster,rows,dataset,report};
}
function response(){return {headers:{},statusCode:200,setHeader(k,v){this.headers[k]=v;},status(n){this.statusCode=n;return this;},json(value){this.body=value;return this;},send(value){this.body=value;return this;}};}
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};

test('dataset keeps all selected roster, exact scope, stable content identity, and separate zero/unmeasured first/latest',()=>{
  const f=fixture(),d=f.dataset;assert.deepEqual(d.rosterSummary,{totalStudents:2,withRecords:1,noRecords:1,unmatchedWithRecords:0});assert.equal(d.students.length,2);assert(!JSON.stringify(d).includes('DO_NOT_EXPORT_LOGIN'));assert(!JSON.stringify(d).includes('其他班學生'));
  const stats=d.students[0].stats;assert.equal(stats.first.byConstruct['reading.pronunciation'].serverVerified.meanScore,80);assert.equal(stats.latest.byConstruct['reading.pronunciation'].serverVerified.meanScore,0);assert.equal(stats.latest.byConstruct['writing.dictation'].serverVerified.meanScore,null);assert.equal(d.students[1].stats,null);
  assert.equal(data.buildDataset({rows:f.rows,source:'postgres'},f.roster,filters,NOW+1000).snapshotId,d.snapshotId);
  const changed=structuredClone(f.roster);changed[0].displayName='新姓名';assert.notEqual(data.buildDataset({rows:f.rows},changed,filters,NOW).snapshotId,d.snapshotId);
  const follow=data.buildFollowUp(d);assert.equal(follow.students.length,1);assert.equal(follow.students[0].reasons.length,1);assert.equal(follow.students[0].reasons[0].score,0);assert.equal(follow.unstartedIds.length,1);assert.equal(follow.absenceReliable,true);
});
test('one cached dataset is shared only after every caller is authorized; copies and snapshot stay consistent',async()=>{
  const f=fixture(),gate=deferred();let authCalls=0,rosterCalls=0,rowCalls=0,tick=NOW;
  const load=data.createDatasetLoader({requireTeacher:async req=>{authCalls++;return req.denied?null:teacher;},listAccounts:async()=>{rosterCalls++;return f.roster;},readRows:async()=>{rowCalls++;await gate.promise;return {rows:f.rows};},now:()=>tick,ttlMs:100});
  const first=load({},filters),second=load({},filters);gate.resolve();const [a,b]=await Promise.all([first,second]);assert.equal(authCalls,2);assert.equal(rosterCalls,1);assert.equal(rowCalls,1);assert.equal(a.snapshotId,b.snapshotId);a.students[0].displayName='mutated';assert.notEqual((await load({},filters)).students[0].displayName,'mutated');await assert.rejects(load({denied:true},filters),e=>e.status===403);
  tick+=101;assert.equal((await load({},filters)).snapshotId,b.snapshotId);assert.equal(rowCalls,2);
});
test('dataset timeout has bounded in-flight concurrency and a late completion cannot poison the next cache',async()=>{
  const f=fixture(),gate=deferred();let calls=0;
  const load=data.createDatasetLoader({requireTeacher:async()=>teacher,listAccounts:async()=>f.roster,readRows:async()=>{calls++;await gate.promise;return {rows:f.rows};},timeoutMs:15,maxEntries:1});
  await assert.rejects(load({},filters),e=>e.code==='EXPORT_TIMEOUT');await assert.rejects(load({},filters),e=>e.code==='EXPORT_TIMEOUT');assert.equal(calls,1);
  await assert.rejects(load({},{...filters,cls:'B'}),e=>e.code==='EXPORT_BUSY');gate.resolve();await new Promise(resolve=>setImmediate(resolve));assert.equal((await load({},filters)).students.length,2);assert.equal(calls,2);
});
test('Excel has eight clear learning columns and keeps zero distinct from unmeasured',async()=>{
  const f=fixture(),buffer=await docs.buildXlsx(f.dataset);assert.equal(buffer.subarray(0,2).toString(),'PK');const wb=new ExcelJS.Workbook();await wb.xlsx.load(buffer);assert.deepEqual(wb.worksheets.map(sheet=>sheet.name),['學生明細']);
  const students=wb.getWorksheet('學生明細');
  assert.deepEqual(students.getRow(1).values.slice(1),['年級','班別','座號','姓名','朗讀得分','聽音辨字（分）','聽寫（分）','練一練完成情況']);
  assert.equal(students.getCell('D2').value,'=測試學生');assert.equal(students.rowCount,3);assert.equal(students.getCell('E2').value,0);assert.equal(students.getCell('G2').value,null);assert.equal(students.getCell('E3').value,null);assert.equal(students.getCell('H2').value,'未有紀錄');
  assert.equal(students.views[0].xSplit,4);assert.equal(students.autoFilter,'A1:H3');assert.equal(students.pageSetup.printTitlesRow,'1:1');assert.match(wb.subject,/2 年級.*贈汪倫.*A 班.*2026-09-01 至 2026-09-20/);
  assert.equal(students.getCell('H2').alignment.wrapText,true);assert(students.getRow(2).height>=40);
  for(const sheet of wb.worksheets){assert.equal(sheet.views[0].state,'frozen');assert(sheet.autoFilter);sheet.eachRow(row=>row.eachCell(cell=>assert.notEqual(cell.type,ExcelJS.ValueType.Formula)));}
  const zip=await JSZip.loadAsync(buffer);for(const [name,file]of Object.entries(zip.files))if(name.startsWith('xl/')&&name.endsWith('.xml')){const xml=await file.async('string');assert(!/<f[ >]/.test(xml));assert(!xml.includes('DO_NOT_EXPORT_LOGIN'));assert(!xml.includes('其他班學生'));assert(!f.roster.some(person=>xml.includes(person.researchId)));}
  const folder=process.env.TEACHER_DOCUMENT_EVIDENCE_DIR;if(folder){fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,'synthetic-teacher.xlsx'),buffer);}
});
test('empty class learning data still exports its entire selected roster without invented scores',async()=>{
  const f=fixture(),dataset=data.buildDataset({rows:[]},f.roster,filters,NOW),wb=new ExcelJS.Workbook();await wb.xlsx.load(await docs.buildXlsx(dataset));const students=wb.getWorksheet('學生明細');assert.equal(students.rowCount,3);assert.equal(students.getCell('E2').value,null);assert.equal(students.getCell('H2').value,'未有紀錄');assert.equal(wb.worksheets.length,1);assert.equal(dataset.rosterSummary.noRecords,2);
});

test('Excel shows practice completion without turning a completed game into a correct answer',async()=>{
  const f=fixture(),id=f.dataset.students[0].researchId;
  f.dataset.analytics.studentDetails={...f.dataset.analytics.studentDetails,[id]:{practiceSummary:{completedN:1,total:5,correctN:0}}};
  const wb=new ExcelJS.Workbook();await wb.xlsx.load(await docs.buildXlsx(f.dataset));
  const sheet=wb.getWorksheet('學生明細');assert.equal(sheet.getCell('H2').value,'完成 1 / 5 題；答對 0 題');
  for(const label of ['跟進提示','練習重點','配對（分）','場景組合（分）','排序（分）','紀錄數'])assert(!sheet.getRow(1).values.includes(label));
});
test('single-sheet Excel never substitutes client scores for assessed scores or blanks',async()=>{
  const f=fixture(),client=structuredClone(f.rows[0]);client.source='client';client.event.type='feedback_shown';client.event.eventId=randomUUID();client.event.result.score=95;client.eventChecksum=research.hash(research.canonical({researchId:client.researchId,source:client.source,event:client.event}));
  for(const [rows,expectedScore]of [[[...f.rows,client],0],[[client],null]]){
    const dataset=data.buildDataset({rows},f.roster,filters,NOW),wb=new ExcelJS.Workbook();await wb.xlsx.load(await docs.buildXlsx(dataset));const students=wb.getWorksheet('學生明細');assert.equal(students.getCell('E2').value,expectedScore);assert.equal(wb.worksheets.length,1);
    assert.equal(students.columnCount,8);assert(!students.getRow(1).values.includes('跟進提示'));
  }
});

test('single-sheet Excel preserves grade, class, dates, first/latest and seat ordering',async()=>{
  const f=fixture();
  for(const [scope,seats,score]of [[filters,[1,2],0],[{...filters,attempt:'first'},[1,2],80],[{...filters,from:'2026-09-10',to:'2026-09-10'},[1,2],80],[{...filters,from:'2026-09-20',to:'2026-09-20'},[1,2],null],[{...filters,cls:'B'},[1],99],[{...filters,grade:1},[],null]]){
    const dataset=data.buildDataset({rows:f.rows},[...f.roster].reverse(),scope,NOW),wb=new ExcelJS.Workbook();await wb.xlsx.load(await docs.buildXlsx(dataset));const students=wb.getWorksheet('學生明細');
    assert.deepEqual(wb.worksheets.map(sheet=>sheet.name),['學生明細']);assert.deepEqual(students.getRows(2,seats.length)?.map(row=>row.getCell(3).value)||[],seats);assert.equal(students.rowCount,seats.length+1);
    if(seats.length)assert.equal(students.getCell('E2').value,score);assert.match(wb.subject,new RegExp(scope.from+' 至 '+scope.to));
  }
});

test('formula-like student text remains literal and never creates formulas or external links',async()=>{
  const f=fixture(),names=['=SUM(1,2)','+1+2','-2+3','@SUM(A1)'],roster=names.map((displayName,index)=>({...f.roster[0],researchId:'r_'+String(index+4).repeat(24),classNo:index+1,displayName}));
  const buffer=await docs.buildXlsx(data.buildDataset({rows:[]},roster,filters,NOW)),wb=new ExcelJS.Workbook();await wb.xlsx.load(buffer);const sheet=wb.getWorksheet('學生明細');
  for(let index=0;index<names.length;index++){const cell=sheet.getCell(index+2,4);assert.equal(cell.value,names[index]);assert.equal(cell.type,ExcelJS.ValueType.String);}
  const zip=await JSZip.loadAsync(buffer);for(const [name,file]of Object.entries(zip.files))if(name.endsWith('.xml')||name.endsWith('.rels')){const xml=await file.async('string');assert(!/<f[ >]/.test(xml));assert(!xml.includes('TargetMode="External"'));}assert(!Object.keys(zip.files).some(name=>name.includes('vbaProject')));
});
test('editable Word presents three narrative sections without data tables or numbered operation lists',async()=>{
  const f=fixture(),buffer=await docs.buildDocx(f.report),zip=await JSZip.loadAsync(buffer),xml=await zip.file('word/document.xml').async('string');
  for(const text of ['整體評價','主要發現','教學建議',f.report.analysis.overview,f.report.analysis.findings[0].interpretation])assert(xml.includes(text),text);
  for(const text of ['學生跟進','資料範圍與限制','伺服器','server_verified','依據：','=測試學生','未測學生','不代表已證明成效'])assert(!xml.includes(text),text);
  assert((await zip.file('docProps/core.xml').async('string')).includes(f.dataset.snapshotId));assert(!xml.includes('課後反思'));assert(!xml.includes('授課日期'));assert(!xml.includes('其他班學生'));assert(!xml.includes('DO_NOT_EXPORT_LOGIN'));assert(!xml.includes('w:type="page"'));assert(!xml.includes('<w:tbl>'));assert(!Object.keys(zip.files).some(name=>name.includes('vbaProject')));assert.doesNotMatch(xml,/<w:t[^>]*>(?:\d+[.)）]|• )/);
  const folder=process.env.TEACHER_DOCUMENT_EVIDENCE_DIR;if(folder){fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,'synthetic-teacher.docx'),buffer);}
});
test('export handler enforces teacher+CSRF, rejects client report text, and reportId exports never reload live data',async()=>{
  const f=fixture();let requireCalls=0,liveCalls=0;const handler=createHandler({requireTeacher:async req=>{requireCalls++;if(req.denied)throw new auth.AuthError(403,'CSRF_REJECTED');return teacher;},loadDataset:async()=>{liveCalls++;return f.dataset;},getReport:async()=>f.report});
  let res=response();await handler({method:'POST',denied:true,body:{action:'xlsx'}},res);assert.equal(res.statusCode,403);assert.equal(liveCalls,0);
  res=response();await handler({method:'POST',body:{action:'docx',reportId:f.report.reportId,content:'client text'}},res);assert.equal(res.statusCode,400);
  for(const action of ['docx','xlsx']){res=response();await handler({method:'POST',body:{action,reportId:f.report.reportId}},res);assert.equal(res.statusCode,200);assert(Buffer.isBuffer(res.body));assert.match(res.headers['Content-Disposition'],/filename\*=UTF-8''/);assert.equal(res.headers['X-Data-Snapshot'],f.dataset.snapshotId);assert.equal(res.headers['Cache-Control'],'private, no-store');}
  assert.equal(liveCalls,0);assert.equal(requireCalls,4);
});
test('slow document generation answers 202 and the repeated request collects the same job instead of failing',async()=>{
  const f=fixture(),gate=deferred();let renders=0;const handler=createHandler({requireTeacher:async()=>teacher,loadDataset:async()=>f.dataset,xlsx:async()=>{renders++;await gate.promise;return Buffer.from('PK');},timeoutMs:10,maxConcurrent:1});
  let res=response();await handler({method:'POST',body:{action:'xlsx',filters}},res);assert.equal(res.statusCode,202);assert.equal(res.body.code,'EXPORT_PREPARING');
  res=response();await handler({method:'POST',body:{action:'xlsx',filters}},res);assert.equal(res.statusCode,202);assert.equal(renders,1);gate.resolve();await new Promise(resolve=>setImmediate(resolve));
  res=response();await handler({method:'POST',body:{action:'xlsx',filters}},res);assert.equal(res.statusCode,200);assert.equal(renders,1);
  res=response();await handler({method:'POST',body:{action:'xlsx',filters}},res);assert.equal(res.statusCode,200);assert.equal(renders,2,'a delivered job is not served again later');
});
test('a busy export waits for a free slot instead of refusing the teacher',async()=>{
  const f=fixture(),gate=deferred();let renders=0;const handler=createHandler({requireTeacher:async()=>teacher,loadDataset:async()=>f.dataset,xlsx:async()=>{renders++;if(renders===1)await gate.promise;return Buffer.from('PK');},timeoutMs:1000,maxConcurrent:1});
  const first=response(),second=response(),a=handler({method:'POST',body:{action:'xlsx',filters}},first),b=handler({method:'POST',body:{action:'xlsx',filters:{...filters,cls:'B'}}},second);
  await new Promise(resolve=>setTimeout(resolve,20));assert.equal(renders,1);gate.resolve();await Promise.all([a,b]);
  assert.equal(first.statusCode,200);assert.equal(second.statusCode,200);assert.equal(renders,2);
});
test('transient storage faults are retried before the teacher sees anything',async()=>{
  const f=fixture();let loads=0;const handler=createHandler({requireTeacher:async()=>teacher,loadDataset:async()=>{if(++loads<3)throw loads===1?new Error('connection reset'):new data.TeacherDataError('EXPORT_TIMEOUT',504);return f.dataset;},retryDelayMs:1});
  const res=response();await handler({method:'POST',body:{action:'xlsx',filters}},res);assert.equal(res.statusCode,200);assert.equal(loads,3);
});
test('a grade too large to read at once is exported class by class with every pupil and number intact',async()=>{
  const f=fixture(),grade={...filters};delete grade.cls;const seen=[];
  const handler=createHandler({requireTeacher:async()=>teacher,listClasses:async()=>['A','B'],loadDataset:async(req,scope)=>{seen.push(scope.cls||'-');if(!scope.cls)throw new research.ResearchError('NARROW_DATE_OR_CLASS_FILTER',413);return data.buildDataset({rows:f.rows,source:'postgres'},f.roster,scope,NOW);},xlsx:async dataset=>{handler.dataset=dataset;return docs.buildXlsx(dataset);}});
  const res=response();await handler({method:'POST',body:{action:'xlsx',filters:grade}},res);assert.equal(res.statusCode,200);assert.deepEqual(seen,['-','A','B']);
  const whole=data.buildDataset({rows:f.rows,source:'postgres'},f.roster,data.normalizeFilters(grade),NOW),joined=handler.dataset;
  assert.deepEqual(joined.students.map(p=>[p.researchId,p.cls,p.stats?.latest?.byConstruct?.['reading.pronunciation']?.serverVerified?.meanScore??null]),whole.students.map(p=>[p.researchId,p.cls,p.stats?.latest?.byConstruct?.['reading.pronunciation']?.serverVerified?.meanScore??null]));
  assert.deepEqual(joined.rosterSummary,whole.rosterSummary);assert.equal(joined.filters.cls,undefined);
  const book=new ExcelJS.Workbook();await book.xlsx.load(res.body);assert.equal(book.getWorksheet('學生明細').rowCount,1+whole.students.length);
});
test('a failed export is not cached, so the next click starts afresh',async()=>{
  const f=fixture();let loads=0;const handler=createHandler({requireTeacher:async()=>teacher,loadDataset:async()=>{if(++loads===1)throw new data.TeacherDataError('INVALID_FILTER',400);return f.dataset;}});
  let res=response();await handler({method:'POST',body:{action:'xlsx',filters}},res);assert.equal(res.statusCode,400);
  res=response();await handler({method:'POST',body:{action:'xlsx',filters}},res);assert.equal(res.statusCode,200);
});

test('demo Word marks simulated learning once, has no forced limitations, and keeps classroom advice',async()=>{
 const f=fixture();f.dataset.demo=true;f.report.analysis.limitations=[];
 const zip=await JSZip.loadAsync(await docs.buildDocx(f.report)),xml=await zip.file('word/document.xml').async('string');
 assert.equal((xml.match(/模擬數據/g)||[]).length,1);assert.doesNotMatch(xml,/非真實學生|虛構|研究證據|伺服器|瀏覽器|資料範圍與限制|<w:t[^>]*>補充<\/w:t>/);
 assert(xml.includes('老师')||xml.includes('老師示範一句'));assert(xml.includes('學生跟讀後再嘗試一次'));
});

test('adding hundreds of roster identities does not lengthen the class-focused Word report',async()=>{
 const f=fixture(),before=await JSZip.loadAsync(await docs.buildDocx(f.report)),beforeXML=await before.file('word/document.xml').async('string');
 f.dataset.students.push(...Array.from({length:500},(_,i)=>({...f.dataset.students[0],displayName:'不應進入Word_'+i,researchId:'synthetic-extra-'+i})));
 const after=await JSZip.loadAsync(await docs.buildDocx(f.report)),afterXML=await after.file('word/document.xml').async('string');
 assert.equal(afterXML,beforeXML);assert.doesNotMatch(afterXML,/不應進入Word_|=測試學生|未測學生/);
});

test('Word preserves the reviewed narrative without adding repeated score tables from other sources',async()=>{
 for(const assessed of [true,false]){
  const f=fixture(),client=structuredClone(f.rows[0]);client.source='client';client.event.type='feedback_shown';client.event.eventId=randomUUID();client.event.result.score=95;client.eventChecksum=research.hash(research.canonical({researchId:client.researchId,source:client.source,event:client.event}));
  f.dataset=data.buildDataset({rows:assessed?[...f.rows,client]:[client]},f.roster,filters,NOW);f.report.dataset=f.dataset;f.report.snapshotId=f.dataset.snapshotId;
  f.report.analysis.findings[0].interpretation=`朗讀字音評分為 ${assessed?0:95} 分。教師可從同一句的朗讀觀察安排共同跟讀，再決定個別練習。`;
  const zip=await JSZip.loadAsync(await docs.buildDocx(f.report)),xml=await zip.file('word/document.xml').async('string');
  assert.equal((xml.match(/朗讀字音評分/g)||[]).length,1);assert.doesNotMatch(xml,/平台評分|練習回報/);
  assert(xml.includes(assessed?'0 分':'95 分'));if(assessed)assert(!xml.includes('95 分'));
  assert(!xml.includes('<w:tbl>'));
 }
});
