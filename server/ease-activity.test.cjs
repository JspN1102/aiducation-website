'use strict';
const {test,before}=require('node:test');
const assert=require('node:assert/strict');
const {poems}=require('../api/_lib/all-poems.cjs');
const {getDemoData}=require('../api/_lib/ease-demo.cjs');

const now=Date.parse('2026-12-24T16:10:00Z');
let demoActivities, filterActivities, activityCSV, chatBody, records;
before(async()=>{
  ({demoActivities,filterActivities,activityCSV,chatBody}=await import('../maanshan/ease-activity.mjs'));
  const roster=getDemoData({tool:'demo-data',kind:'roster'}).students;
  records=demoActivities({roster,poems},now);
});

test('time selectors agree with the underlying attempts, questions and Hong Kong calendar',()=>{
  for(const [days,n,reads,questions,concerns] of [[1,9,52,16,1],[7,18,347,121,3],[30,24,975,338,4],[0,30,1551,540,4]]){
    const reading=filterActivities(records,{view:'reading',days});
    const chat=filterActivities(records,{view:'chat',days});
    assert.equal(reading.length,n);
    assert.equal(reading.flatMap(row=>row.entries).length,reads);
    assert.equal(chat.flatMap(row=>row.entries).length,questions);
    assert.equal(chat.filter(row=>row.pending).length,concerns);
    for(const {entries,pupil} of [...reading,...chat]){
      const source=entries[0].score==null?pupil.chat:pupil.reading;
      assert.deepEqual(entries,source.filter(e=>!days||e.days<days).sort((a,b)=>a.days-b.days));
      for(const e of entries){
        const day=Date.parse('2026-12-25T00:00:00Z')-e.days*86400000;
        assert.equal(e.date,new Date(day).toISOString().slice(0,10));
      }
    }
  }
});

test('every reading entry has a corresponding line in the same grade and a valid score',()=>{
  for(const pupil of records){
    for(const entry of pupil.reading){
      const book=poems.find(p=>p.title===entry.book && p.grade===pupil.grade);
      assert.equal(book.lines[entry.line-1].text,entry.text);
      assert.ok(Number.isFinite(entry.score)&&entry.score>=0&&entry.score<=100);
    }
  }
});

test('filter by combined grade, class, pupil name and full-width or abbreviated seat',()=>{
  const ids=filters=>filterActivities(records,{view:'reading',days:7,...filters}).map(r=>r.pupil.id);
  assert.deepEqual(ids({grade:'3',cls:'G'}),['3G13']);
  assert.deepEqual(ids({grade:'2',cls:'H'}),['2H15']);
  assert.deepEqual(ids({grade:'4',cls:'G'}),[]);
  for(const query of ['4A07','4a7','４ａ０７','四年級A班7號','4 年級 A 班 7 號',records[0].displayName]){
    assert.deepEqual(ids({query}),['4A07']);
  }
  assert.deepEqual(ids({grade:'3',query:'4A07'}),[]);
});

test('the teacher sees only approved excerpts with the relevant poem and timestamp',()=>{
  const rows=filterActivities(records,{view:'chat',days:30,onlyPending:true});
  const lookup=id=>rows.find(r=>r.pupil.id===id);
  for(const row of rows){
    const {kind,time,poemTitle,share,next}=row.flagged.flag;
    assert.ok([kind,time,poemTitle,next].every(Boolean));
    assert.ok(poems.some(p=>p.title===poemTitle && p.grade===row.pupil.grade));
    const html=chatBody(row);
    for(const text of ['需要關注','已轉告老師','待老師跟進',kind,time,poemTitle,next])assert.ok(html.includes(text));
    assert.doesNotMatch(html,/系統標記|專人覆核|半結構化紀錄|ea-process/);
    assert.equal(html.includes('學生原話'),share.includes('q'));
    assert.equal(html.includes('詩人回覆'),share.includes('r'));
    assert.ok(Date.parse(row.flagged.date+'T'+time+':00+08:00')<=now);
  }
  const both=lookup('4A07'),onlyPupil=lookup('6B14'),categoryOnly=lookup('5D09');
  assert.equal(both.flagged.flag.share,'qr');
  assert.ok(chatBody(both).includes(both.flagged.flag.reply));
  assert.equal(onlyPupil.flagged.flag.share,'q');
  assert.ok(chatBody(onlyPupil).includes(onlyPupil.flagged.flag.question));
  assert.equal(Object.hasOwn(onlyPupil.flagged.flag,'reply'),false);
  assert.equal(categoryOnly.flagged.flag.share,'');
  assert.equal(Object.hasOwn(categoryOnly.flagged.flag,'question'),false);
  assert.equal(Object.hasOwn(categoryOnly.flagged.flag,'reply'),false);
  const hidden=structuredClone(categoryOnly);
  Object.assign(hidden.flagged.flag,{question:'PRIVATE_Q',reply:'PRIVATE_R'});
  assert.doesNotMatch(chatBody(hidden),/PRIVATE_|ea-messages/);
  assert.doesNotMatch(chatBody(filterActivities(records,{view:'chat',days:7}).find(r=>!r.flagged)),/已轉告|ea-messages/);
});

test('teacher follow-up keeps the referral visible in all chats and removes it only from the pending queue',()=>{
  const decisions=new Map();
  const rows=(onlyPending=true,days=7)=>filterActivities(records,{view:'chat',days,onlyPending},decisions);
  const queue=rows().map(r=>r.pupil.id);
  assert.deepEqual(queue,['4A07','6B14','3C21']);
  decisions.set('4A07','已跟進');
  decisions.set('6B14','無需跟進');
  assert.deepEqual(rows().map(r=>r.pupil.id),['3C21']);
  assert.equal(rows(false).find(r=>r.pupil.id==='4A07').decision,'已跟進');
  const updated=chatBody(rows(false).find(r=>r.pupil.id==='4A07'));
  assert.match(updated,/已轉告老師/);
  assert.match(updated,/已跟進/);
  assert.doesNotMatch(updated,/待老師跟進/);
  assert.equal(rows(false).length,18);
  assert.equal(rows(true,1).length,0);
  assert.equal(rows(true,30).length,2);
  decisions.clear();
  assert.deepEqual(rows().map(r=>r.pupil.id),queue);
});

test('the CSV covers precisely the filtered entries and omits dialogue text and internal IDs',()=>{
  const decisions=new Map([['4A07','已跟進']]);
  const chat=filterActivities(records,{view:'chat',days:7},decisions);
  const csv=activityCSV(chat,'chat');
  assert.ok(csv.startsWith('\uFEFF'));
  assert.equal(csv.split('\r\n').length,122);
  assert.match(csv,/已跟進/);
  assert.match(csv,/待跟進/);
  assert.doesNotMatch(csv,/r_demo_/);
  for(const {flagged} of chat.filter(r=>r.flagged)){
    const {kind,question,reply,reason}=flagged.flag;
    assert.ok(csv.includes(kind));
    for(const text of [question,reply,reason].filter(Boolean)) assert.ok(!csv.includes(text));
  }
  const reading=filterActivities(records,{view:'reading',days:7,grade:'4',cls:'A'});
  const individual=activityCSV(reading,'reading');
  assert.equal(individual.split('\r\n').length,37);
  assert.ok(individual.includes(reading[0].entries[0].text));
});

test('any roster entries missing either demo marker are ignored, and CSV cells are quoted',()=>{
  const roster=[
    {grade:4,cls:'A',classNo:7,demo:false,researchId:'r_demo_1',displayName:'non-demo'},
    {grade:6,cls:'B',classNo:14,demo:true,researchId:'non-demo',displayName:'non-demo'},
    {grade:3,cls:'C',classNo:21,demo:true,researchId:'r_demo_2',displayName:' =1+"2"'}
  ];
  const data=demoActivities({roster,poems},now);
  assert.ok(!data.some(p=>p.displayName==='non-demo'));
  const csv=activityCSV(filterActivities(data,{view:'chat',days:7}),'chat');
  assert.ok(csv.includes('"\' =1+""2"""'));
});
