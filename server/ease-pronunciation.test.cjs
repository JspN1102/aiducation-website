'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {poems}=require('../api/_lib/all-poems.cjs');
const {getDemoData}=require('../api/_lib/ease-demo.cjs');
const pronunciation=import('../maanshan/ease-pronunciation.mjs');

test('combine readings by complete tonal syllable, weighting by observations before ranking',async()=>{
  const {syllableSummary}=await pronunciation;
  const text='鍾，中重時水詩';
  const pinyin=['zhōng','zhōng','zhòng','shí','shuǐ','shī'];
  const poem={id:1,grade:1,lines:[{text,pinyin}]};
  const words=[...'鍾中重時水詩'].map((char,index)=>({
    index,char,pinyin:pinyin[index],count:[2,6,1,0,2,2][index],meanScore:[40,100,0,60,null,101][index]
  }));
  const analysis={source:'server_verified',poems:[{grade:1,poemId:1,lines:[{text,lineIndex:0,words}]}]};
  assert.deepEqual(syllableSummary(analysis,poem),[
    {pinyin:'zhòng',count:1,meanScore:0},
    {pinyin:'zhōng',count:8,meanScore:85}
  ]);
  assert.deepEqual(syllableSummary({...analysis,source:'client'},poem),[]);
  assert.deepEqual(syllableSummary(analysis,{...poem,id:2}),[]);
  assert.deepEqual(syllableSummary(analysis,{...poem,lines:[{text:'另文',pinyin}]}),[]);
});

test('practice cues cover the catalogue including zero initials, apical vowels and ü',async()=>{
  const {syllablePractice}=await pronunciation;
  assert.deepEqual(syllablePractice('zhōng').labels,['聲母 zh','韻母 ong','第一聲']);
  assert.deepEqual(syllablePractice('yǔ').labels,['零聲母','韻母 ü','第三聲']);
  assert.deepEqual(syllablePractice('shí').labels,['聲母 sh','韻母 i（舌尖元音）','第二聲']);
  assert.deepEqual(syllablePractice('shuǐ').labels,['聲母 sh','韻母 ui','第三聲']);
  assert.deepEqual(syllablePractice('què').labels,['聲母 q','韻母 üe','第四聲']);
  for(const pinyin of new Set(poems.flatMap(p=>p.lines.flatMap(l=>l.pinyin)))){
    const {labels,tip}=syllablePractice(pinyin);
    assert.equal(labels.length,3);
    assert.ok(labels.every(v=>v.trim() && !/undefined|i-apical/.test(v)));
    assert.ok(tip.includes(pinyin));
    assert.doesNotMatch(tip,/undefined|第 \d+ 句|古詩|《|》/);
  }
});

test('default teacher demonstration recommends three distinct sounds, without characters',async()=>{
  const {syllableSummary}=await pronunciation;
  const now=Date.now();
  const date=offset=>new Date(now+offset*86400000).toISOString().slice(0,10);
  const result=getDemoData({tool:'demo-data',kind:'analytics',grade:4,poemId:4,cls:'A',attempt:'best',from:date(-29),to:date(0)});
  const items=syllableSummary(result.readingCharacterAnalysis,poems.find(p=>p.id===4)).slice(0,3);
  assert.deepEqual(items.map(i=>i.pinyin),['zhōng','shí','shuǐ']);
  assert.ok(items.every(i=>i.count>0 && i.meanScore<80 && !Object.hasOwn(i,'char')));
});
