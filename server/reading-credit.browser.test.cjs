'use strict';
// Synthetic sixth-grade profile, fully local. Simulate a slow progress response.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../maanshan');
const poem=require('../api/_lib/poems.js').getPoem(24);
const actor='s_'+'a'.repeat(24);
(async()=>{
  const {mapAssessment}=await import('../maanshan/core.mjs');
  const reading=poem.lines.map((line,i)=>i===6?null:mapAssessment({
    SuggestedScore:82,PronAccuracy:82,
    Words:[...line.simplified].filter(c=>/\p{Script=Han}/u.test(c)).map(Word=>({Word,PronAccuracy:82}))
  },line));
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
    page.setDefaultTimeout(10000);
    page.on('pageerror',e=>errors.push(e.name));
    let release;
    const held=new Promise(resolve=>{release=resolve;});
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url()),endpoint=url.pathname.replace(/\/$/,'');
      const send=json=>route.fulfill({json}).catch(()=>{});
      if(endpoint==='/api/school-auth'){
        if(url.searchParams.get('action')==='progress'){
          await held;
          return send({enabled:true,userId:actor,poems:{24:{readingCredit:true,reading:{updatedAt:new Date().toISOString(),learningState:{reading}}}}});
        }
        if(url.searchParams.get('action')==='pet_state')return send({enabled:false});
        return send({enabled:true,authenticated:true,user:{id:actor,role:'student',grade:6,cls:'A',classNo:1,
          displayName:'同學',learningScope:'own-grade',round3PoemIds:[18,24],previewPoems:true,researchEnabled:false},csrfToken:'fixture'});
      }
      if(endpoint==='/api/school-recordings')return send({ok:true,userId:actor,recordings:[]});
      if(!url.pathname.startsWith('/maanshan/'))return route.abort();
      const file=path.resolve(root,decodeURIComponent(url.pathname.slice('/maanshan/'.length))||'index.html');
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort();
      const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css'};
      return route.fulfill({path:file,contentType:mime[path.extname(file)]}).catch(()=>{});
    });
    await page.goto('http://localhost/maanshan/',{waitUntil:'domcontentloaded'});
    await page.locator('.poem-color-24 .poem-entry').click();
    const card=page.locator('.lesson-map-step-record');
    await card.waitFor();
    release();
    await page.locator('.lesson-map-step-record.is-complete').waitFor();
    assert.match(await card.textContent(),/已補記完成/);
    await card.click();
    await page.locator('.report-summary').waitFor();
    assert.equal(await page.locator('.score-line-tabs button').count(),7);
    assert.equal(await page.locator('.score-ring strong').textContent(),'82');
    await page.locator('.record-credit-note a').click();
    await page.locator('.record-counter').waitFor();
    assert.match(await page.locator('.record-counter').textContent(),/7 \/ 8/);
    assert.deepEqual(errors,[]);
    console.log('PASS delayed credit, no fake grade, seven real scores and retry of line 7');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
