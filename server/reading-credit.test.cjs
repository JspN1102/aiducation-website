'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readingCredit}=require('../api/_lib/reading-credit.cjs');

const pupil={role:'student',isTest:false,grade:6,learningScope:'own-grade'};
function pool(row){
  const calls=[];
  return {calls,async query(sql,values){calls.push({sql,values});return {rows:row?[row]:[]};}};
}

test('reading credit maps the separate one-time daily bonus into award count only after four poems',async()=>{
  const db=pool({day:'2026-11-10',reward_days:[],all_four:'2026-11-10',bonus_daily:1});
  assert.deepEqual(await readingCredit(db,pupil,'owner'),{day:'2026-11-10',days:[],bonusDaily:1,unlocked:2});
  assert.match(db.calls[0].sql,/bonus_daily/);
  assert.deepEqual(db.calls[0].values,['owner']);
});

test('daily bonus remains locked when historical four-poem completion is absent',async()=>{
  const db=pool({day:'2026-11-10',reward_days:[],all_four:null,bonus_daily:1});
  assert.deepEqual(await readingCredit(db,pupil,'owner'),{day:'2026-11-10',days:[],bonusDaily:0,unlocked:0});
});

test('missing accommodation table remains a no-op',async()=>{
  const db={async query(){const error=new Error('missing');error.code='42P01';throw error;}};
  assert.equal(await readingCredit(db,pupil,'owner'),null);
});

test('only formal sixth-grade student requests read historic credit',async()=>{
  const db=pool({day:'2026-11-10',reward_days:[],all_four:'2026-11-10',bonus_daily:1});
  assert.equal(await readingCredit(db,{...pupil,grade:5},'owner'),null);
  assert.equal(await readingCredit(db,{...pupil,isTest:true},'owner'),null);
  assert.equal(db.calls.length,0);
});
