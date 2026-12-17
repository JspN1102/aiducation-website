'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

test('historical poem credit completes progress without creating a score',async()=>{
  const {readingProgress}=await import(pathToFileURL(path.join(__dirname,'../maanshan/core.mjs')));
  const poem={id:24,lines:Array(8).fill({})};
  const reading=Array(8).fill(null);for(let i=0;i<8;i++)if(i!==6)reading[i]={total_score:80};
  const credited={reading,readingCredit:true};
  assert.deepEqual(readingProgress(credited,poem),{completed:8,total:8,credited:true});
  assert.equal(reading[6],null);
  assert.equal(credited.reading.filter(Boolean).length,7,'the unscored line stays unscored');
  assert.equal(readingProgress({reading,readingCredit:true},{...poem,id:23}).completed,7,'credit applies only to the affected poem');
  assert.deepEqual(readingProgress({reading},{...poem,id:23}),{completed:7,total:8,credited:false});
  reading[6]={total_score:93};
  assert.deepEqual(readingProgress(credited,poem),{completed:8,total:8,credited:false});
});
