'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const obs=require('../scripts/observability-report.cjs');

test('sub-skills split word match tags and initial / final phone scores from the stored provider words',()=>{
  const v=obs.subskills({accuracyScore:80,fluencyScore:.9,completionScore:1},[
    {a:95,ph:[{a:97,s:'zh'},{a:94,s:'u3'}]},
    {a:50,m:3,ph:[{a:91,s:'d'},{a:31,s:'ou4'}]},
    {a:30,m:3,ph:[{a:12,s:'c'},{a:55,s:'in2'}]},
    {a:0,m:2,ph:[]},
    {a:90,ph:[{a:88,s:'e2'}]},
    {i:9,m:1,a:10,ph:[{a:10,s:'a1'}]}                    // inserted: ignored
  ]);
  assert.equal(v.accuracy,80);assert.equal(v.fluency,90);assert.equal(v.completion,100);
  assert.equal(v.wordMatched,40);assert.equal(v.wordMisread,40);assert.equal(v.wordMissing,20);
  assert.equal(Math.round(v.initialPass),67);      // 2 of 3 initials >= 60
  assert.equal(v.finalPass,50);                    // 2 of 4 finals >= 60
  assert.equal(v.character,53);
  assert.equal(v.initialScore,(97+91+12)/3);
  assert.equal('toneCorrect' in v,false);
});

test('reading report pairs within pupils and never returns an identifier',()=>{
  const rows=[];
  for(const who of ['r_a','r_b','r_c'])for(const [at,score] of [['2026-10-01T01:00:00.000Z',60],['2026-10-01T01:05:00.000Z',70],['2026-10-03T01:00:00.000Z',66]])
    rows.push({who,at,item:'p1.l0',metrics:{accuracyScore:score+(who==='r_b'?4:who==='r_c'?-3:0)},providerWords:[]});
  const r=obs.readingReport(rows);
  assert.equal(r.pupils,3);assert.equal(r.recordings,9);
  const acc=r.subskills.accuracy;
  assert.equal(acc.sameDayReread.pupils,3);assert.equal(acc.sameDayReread.meanDiff,10);
  assert.equal(acc.laterDay.meanDiff,6);assert.equal(acc.laterVsDayOneBest.meanDiff,-4);
  assert.equal(acc.retest.pairs,3);
  assert.doesNotMatch(JSON.stringify(r),/r_[abc]/);
});

test('chat report counts own questions, open questions and poem word reuse without text',()=>{
  const poems=[{id:1,lines:[{text:'鵝鵝鵝',simplified:'鹅鹅鹅'},{text:'曲項向天歌',simplified:'曲项向天歌'}]}];
  const rows=[
    {who:'r_a',at:'2026-10-01T01:00:00.000Z',poemId:1,mode:'typed',question:'你為什麼要寫曲項？'},
    {who:'r_a',at:'2026-10-01T01:01:00.000Z',poemId:1,mode:'suggestion',question:'這首詩寫了甚麼？'},
    {who:'r_b',at:'2026-10-02T01:00:00.000Z',poemId:1,mode:'voice',question:'鵝會唱歌嗎'}
  ];
  const r=obs.chatReport(rows,poems);
  assert.equal(r.questions,3);assert.equal(r.pupilsWithOwnQuestion,2);
  assert.equal(r.byMode.typed.openPct,100);assert.equal(r.byMode.typed.poemWordReusePct,100);
  assert.equal(r.byMode.voice.poemWordReusePct,0);
  assert.doesNotMatch(JSON.stringify(r),/r_[ab]|為什麼|唱歌/);
});
