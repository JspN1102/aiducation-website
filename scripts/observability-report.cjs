'use strict';
// trial3 (2026-12-09) research indicators, read-only. Nothing a pupil sees changes.
// Prints aggregates only: never a researchId, a name, a question or a reply.
//
//   1. Assessment sensitivity per reading sub-skill: how many first readings already sit at
//      the ceiling, whether a same-day re-read and a later-day reading show a change
//      (within-pupil paired), and how well two back-to-back readings agree (retest r).
//      Sub-skills come from what the provider already returns and we already store:
//      overall accuracy/fluency/completion, and per character the initial (聲母), the
//      final (韻母) and its tone (聲調). Tone and segment are told apart when the
//      reference phone differs from the detected one only in its tone digit.
//   2. Expression in the poet chat (no new task): own questions (typed/voice) against tapped
//      suggestions, length in Han characters, open "why / what if / I think" questions,
//      reuse of a two-character word from the poem, and early-vs-late change per pupil.
//
// On the Guangzhou server (database read only, 120 s statement limit):
//   MAANSHAN_ROOT=/srv/maanshan/current node --env-file=<app env> observability-report.cjs [--from YYYY-MM-DD] [--to YYYY-MM-DD]
const path=require('node:path');
const {paired,studyDay}=require(path.join(__dirname,'school74-study-report.cjs'));

const mean=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
const round=(v,d=1)=>v===null||v===undefined||!Number.isFinite(v)?null:Math.round(v*10**d)/10**d;
const finite=v=>typeof v==='number'&&Number.isFinite(v);
function sd(values){const m=mean(values);return values.length>1?Math.sqrt(values.reduce((s,v)=>s+(v-m)**2,0)/(values.length-1)):null;}
function pearson(pairs){
  if(pairs.length<3)return null;
  const mx=mean(pairs.map(p=>p[0])),my=mean(pairs.map(p=>p[1]));let sxy=0,sxx=0,syy=0;
  for(const [x,y] of pairs){sxy+=(x-mx)*(y-my);sxx+=(x-mx)**2;syy+=(y-my)**2;}
  return sxx&&syy?sxy/Math.sqrt(sxx*syy):null;
}

const SUBSKILLS=['accuracy','fluency','completion','character','initialScore','finalScore','wordMatched','wordMisread','wordMissing','initialPass','finalPass'];
const LABELS={accuracy:'整句準確度',fluency:'流利度',completion:'完整度',character:'逐字分',initialScore:'聲母分',finalScore:'韻母分',
  wordMatched:'字讀對率(評測判定)',wordMisread:'錯讀字比例',wordMissing:'漏讀字比例',initialPass:'聲母≥60比例',finalPass:'韻母≥60比例'};
// The stored phones carry only the reference phone and its score (no "heard as" field), so a separate
// tone-correct rate cannot be derived; tone errors show up inside finalScore / finalPass.
const PASS=60;
const LOWER_IS_BETTER=new Set(['wordMisread','wordMissing']);

// One scored line recording -> its sub-skill values (0..100), absent when not measured.
function subskills(metrics={},providerWords=[]){
  const out={};
  if(finite(metrics.accuracyScore))out.accuracy=metrics.accuracyScore;
  // The provider reports fluency and completion on 0..1.
  if(finite(metrics.fluencyScore))out.fluency=metrics.fluencyScore<=1?metrics.fluencyScore*100:metrics.fluencyScore;
  if(finite(metrics.completionScore))out.completion=metrics.completionScore<=1?metrics.completionScore*100:metrics.completionScore;
  const chars=[],ini=[],fin=[];let words=0,matched=0,misread=0,missing=0;
  for(const w of Array.isArray(providerWords)?providerWords:[]){
    if(!w||w.m===1)continue; // inserted, not part of the line
    // Provider match tag: 0/absent matched, 2 missing, 3 misread.
    words++;if(w.m===2)missing++;else if(w.m===3)misread++;else matched++;
    if(finite(w.a))chars.push(w.a);
    const ph=Array.isArray(w.ph)?w.ph:[];
    // Two phones: initial + final. One phone: a zero-initial syllable (final only).
    const initial=ph.length>=2?ph[0]:null,final=ph.length?ph[ph.length-1]:null;
    if(initial&&finite(initial.a))ini.push(initial.a);
    if(final&&finite(final.a))fin.push(final.a);
  }
  if(chars.length)out.character=mean(chars);
  if(ini.length)out.initialScore=mean(ini);
  if(fin.length)out.finalScore=mean(fin);
  if(words){out.wordMatched=matched/words*100;out.wordMisread=misread/words*100;out.wordMissing=missing/words*100;}
  if(ini.length)out.initialPass=ini.filter(v=>v>=PASS).length/ini.length*100;
  if(fin.length)out.finalPass=fin.filter(v=>v>=PASS).length/fin.length*100;
  return out;
}

// rows: {who, at (ISO), item, mode, metrics, providerWords}
function readingReport(rows){
  const lines=new Map();
  for(const r of rows){
    if(!r||!r.who||!r.at||!/^p\d+\.l\d+$/.test(r.item||'')||['review','free'].includes(r.mode))continue;
    const k=r.who+'|'+r.item;if(!lines.has(k))lines.set(k,[]);
    lines.get(k).push({who:r.who,at:r.at,day:studyDay(r.at),v:subskills(r.metrics||{},r.providerWords||[])});
  }
  for(const list of lines.values())list.sort((a,b)=>a.at.localeCompare(b.at));
  const result={pupils:new Set([...lines.values()].map(l=>l[0].who)).size,pupilLines:lines.size,
    recordings:[...lines.values()].reduce((n,l)=>n+l.length,0),subskills:{}};
  for(const skill of SUBSKILLS){
    const first=[],retest=[],sameDay=new Map(),laterDay=new Map(),keep=new Map();
    for(const list of lines.values()){
      const measured=list.filter(r=>finite(r.v[skill]));if(!measured.length)continue;
      const a=measured[0],day1=measured.filter(r=>r.day===a.day),later=measured.find(r=>r.day>a.day);
      first.push(a.v[skill]);
      if(day1.length>=2){
        retest.push([a.v[skill],day1[1].v[skill]]);
        (sameDay.get(a.who)||sameDay.set(a.who,[]).get(a.who)).push(day1.at(-1).v[skill]-a.v[skill]);
      }
      if(later){
        (laterDay.get(a.who)||laterDay.set(a.who,[]).get(a.who)).push(later.v[skill]-a.v[skill]);
        // Against the best the pupil reached on day one: what was kept.
        (keep.get(a.who)||keep.set(a.who,[]).get(a.who)).push(later.v[skill]-(LOWER_IS_BETTER.has(skill)?Math.min:Math.max)(...day1.map(r=>r.v[skill])));
      }
    }
    if(!first.length)continue;
    const perPupil=map=>[...map.values()].map(mean);
    const withDz=diffs=>{const p=paired(diffs);return {...p,dz:p.sd?round(p.meanDiff/p.sd,2):null};};
    result.subskills[skill]={label:LABELS[skill],lines:first.length,firstMean:round(mean(first)),firstSd:round(sd(first)),
      lowerIsBetter:LOWER_IS_BETTER.has(skill),
      // Share of first readings already at the good end (>=90, or <=10 for error rates): no room left to show change.
      ceiling90:round(first.filter(v=>LOWER_IS_BETTER.has(skill)?v<=10:v>=90).length/first.length*100),perfect100:round(first.filter(v=>LOWER_IS_BETTER.has(skill)?v<=0.5:v>=99.5).length/first.length*100),
      retest:{pairs:retest.length,r:round(pearson(retest),2)},
      sameDayReread:{lines:[...sameDay.values()].reduce((n,l)=>n+l.length,0),...withDz(perPupil(sameDay))},
      laterDay:{lines:[...laterDay.values()].reduce((n,l)=>n+l.length,0),...withDz(perPupil(laterDay))},
      laterVsDayOneBest:withDz(perPupil(keep))};
  }
  return result;
}

const OPEN=/為什麼|为什么|為何|为何|如果|假如|要是|覺得|觉得|認為|认为|怎麼想|怎么想|會不會|会不会|感受|心情|想像|想象|假設|假设/;
const OWN_VIEW=/我覺得|我觉得|我認為|我认为|我想|我喜歡|我喜欢|我希望/;
const han=text=>[...String(text||'')].filter(c=>/\p{Script=Han}/u.test(c));
function poemWords(poems){
  const out=new Map();
  for(const p of poems){
    const words=new Set();
    for(const line of p.lines||[])for(const text of [line.text,line.simplified]){const c=han(text);for(let i=0;i+1<c.length;i++)words.add(c[i]+c[i+1]);}
    out.set(p.id,words);
  }
  return out;
}
// rows: {who, at, poemId, mode ('typed'|'voice'|'suggestion'), question}
function chatReport(rows,poems){
  const words=poemWords(poems);
  const ok=rows.filter(r=>r&&r.who&&r.at&&typeof r.question==='string'&&r.question.trim()).sort((a,b)=>a.at.localeCompare(b.at));
  const feature=r=>{const c=han(r.question),w=words.get(r.poemId)||new Set();let reuse=false;for(let i=0;i+1<c.length&&!reuse;i++)reuse=w.has(c[i]+c[i+1]);
    return {len:c.length,open:OPEN.test(r.question),view:OWN_VIEW.test(r.question),reuse};};
  const byMode={};
  for(const mode of ['typed','voice','suggestion']){
    const list=ok.filter(r=>r.mode===mode).map(feature);if(!list.length)continue;
    byMode[mode]={questions:list.length,pupils:new Set(ok.filter(r=>r.mode===mode).map(r=>r.who)).size,meanHanChars:round(mean(list.map(f=>f.len))),
      openPct:round(list.filter(f=>f.open).length/list.length*100),ownViewPct:round(list.filter(f=>f.view).length/list.length*100),
      poemWordReusePct:round(list.filter(f=>f.reuse).length/list.length*100)};
  }
  const pupils=new Map();for(const r of ok){if(!pupils.has(r.who))pupils.set(r.who,[]);pupils.get(r.who).push(r);}
  const own=[...pupils.values()].map(list=>list.filter(r=>r.mode==='typed'||r.mode==='voice'));
  // Pupils with at least six own questions: first third against last third.
  const growth={len:[],open:[],reuse:[]};
  for(const list of own){
    if(list.length<6)continue;const n=Math.floor(list.length/3),early=list.slice(0,n).map(feature),late=list.slice(-n).map(feature);
    growth.len.push(mean(late.map(f=>f.len))-mean(early.map(f=>f.len)));
    growth.open.push((mean(late.map(f=>+f.open))-mean(early.map(f=>+f.open)))*100);
    growth.reuse.push((mean(late.map(f=>+f.reuse))-mean(early.map(f=>+f.reuse)))*100);
  }
  const weeks={};
  for(const r of ok){if(r.mode==='suggestion')continue;const d=new Date(Date.parse(studyDay(r.at)+'T00:00:00Z'));d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));
    const k=d.toISOString().slice(0,10);(weeks[k]||=[]).push(feature(r));}
  return {questions:ok.length,pupils:pupils.size,
    pupilsWithOwnQuestion:own.filter(l=>l.length).length,pupilsOnlySuggestions:own.filter(l=>!l.length).length,byMode,
    earlyVsLateOwn:{pupils:growth.len.length,lengthHanChars:paired(growth.len),openPctPoints:paired(growth.open),poemWordReusePctPoints:paired(growth.reuse)},
    ownQuestionsByWeek:Object.keys(weeks).sort().map(k=>({weekOf:k,questions:weeks[k].length,meanHanChars:round(mean(weeks[k].map(f=>f.len))),openPct:round(weeks[k].filter(f=>f.open).length/weeks[k].length*100)}))};
}

function parseArgs(argv){
  const args={};
  for(let i=0;i<argv.length;i+=2){
    const key=argv[i],value=argv[i+1];
    if(!['--from','--to'].includes(key)||!/^\d{4}-\d\d-\d\d$/.test(value||''))throw new Error('INVALID_ARGUMENTS');
    args[key.slice(2)]=value;
  }
  return args;
}
async function main(){
  const root=process.env.MAANSHAN_ROOT||path.resolve(__dirname,'..');
  const {Pool}=require(path.join(root,'node_modules','pg'));
  const store=require(path.join(root,'api','_lib','research-store.cjs'));
  const {poems}=require(path.join(root,'api','_lib','all-poems.cjs'));
  const {from='2026-09-01',to='2099-12-31'}=parseArgs(process.argv.slice(2));
  const pool=new Pool({...store.pgConfig(),statement_timeout:120000,application_name:'maanshan-observability'});
  try{
    const range=["received_at >= ($1::date::timestamp AT TIME ZONE 'UTC')","received_at < (($2::date + 1)::timestamp AT TIME ZONE 'UTC')"];
    const client=await pool.connect();
    try{
      await client.query('BEGIN READ ONLY');
      const reading=(await client.query(`SELECT research_id who, received_at at, record->'event'->>'itemId' item, record->'event'->'context'->>'mode' mode,
        record->'event'->'metrics' metrics, record->'event'->'providerWords' pw FROM research_events
        WHERE activity='read' AND source='server_verified' AND record->'event'->>'type'='provider_result' AND record->'event'->>'operation'='reading'
        AND record->'event'->'result'->>'status'='completed' AND ${range.join(' AND ')}`,[from,to])).rows
        .map(r=>({who:r.who,at:r.at.toISOString(),item:r.item,mode:r.mode,metrics:r.metrics||{},providerWords:r.pw||[]}));
      const chat=(await client.query(`SELECT research_id who, received_at at, poem_id, record->'event'->'chat'->>'inputMode' mode, record->'event'->'chat'->>'question' q
        FROM research_events WHERE activity='chat' AND source='server_verified' AND record->'event'->'chat'->>'question' IS NOT NULL AND ${range.join(' AND ')}`,[from,to])).rows
        .map(r=>({who:r.who,at:r.at.toISOString(),poemId:r.poem_id,mode:r.mode,question:r.q}));
      await client.query('COMMIT');
      console.log(JSON.stringify({generatedAt:new Date().toISOString(),from,to,reading:readingReport(reading),chat:chatReport(chat,poems)},null,1));
    }finally{client.release();}
  }finally{await pool.end();}
}
if(require.main===module)main().catch(e=>{console.error('ERR',e.code||'',String(e.message).slice(0,200));process.exit(1);});
module.exports={subskills,readingReport,chatReport};
