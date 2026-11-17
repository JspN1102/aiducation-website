'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const auth=require('../api/_lib/school-auth.cjs');
const pet=require('../api/_lib/pet.cjs');

const HK=(date,time='12:00')=>Date.parse(date+'T'+time+'+08:00');
const pupil={id:'s_'+'a'.repeat(24),role:'student',login:'p1',grade:2,cls:'A',classNo:3};
const jasper={id:'t_'+'b'.repeat(24),role:'teacher',login:'jasper',grade:null,cls:null,classNo:null};
const molly={id:'t_'+'c'.repeat(24),role:'teacher',login:'molly',grade:null,cls:null,classNo:null};

// In-memory pet_state plus fixed reading rows (poem, line, Hong Kong date and time).
function fakePool(reading=[]){
  const pets=new Map();
  return {pets,reading,async query(sql,params){
    if(sql===pet.SCHEMA||sql===pet.MIGRATE)return {rows:[]};
    if(/^SELECT \* FROM pet_state/.test(sql))return {rows:pets.has(params[0])?[{...pets.get(params[0])}]:[]};
    if(/^INSERT INTO pet_state/.test(sql)){
      if(pets.has(params[0]))return {rows:[]};
      const [owner_id,actor_id,role,grade,choice,wish,looks,input_mode]=params;
      pets.set(owner_id,{owner_id,actor_id,role,grade,choice,wish,looks,input_mode,chosen_at:new Date(this.clock),test_complete:false,claimed:0,hatched_at:null,result:null,review:null,reviewed_at:null});
      return {rows:[{owner_id}]};
    }
    if(/^UPDATE pet_state SET hatched_at/.test(sql)){
      const r=pets.get(params[0]);if(r&&!r.hatched_at)Object.assign(r,{hatched_at:new Date(this.clock),result:params[1],test_complete:r.test_complete||params[2]});
      return {rows:[]};
    }
    if(/^UPDATE pet_state SET claimed=claimed\+1/.test(sql)){
      const r=pets.get(params[0]);if(!r||r.hatched_at||r.claimed>=params[1])return {rows:[]};
      r.claimed++;return {rows:[{owner_id:params[0]}]};
    }
    if(/^UPDATE pet_state SET review/.test(sql)){
      const r=pets.get(params[0]);if(!r||r.result!=='wish'||r.review)return {rows:[]};
      Object.assign(r,{review:params[1],result:params[2],reviewed_at:new Date(this.clock)});return {rows:[{owner_id:params[0]}]};
    }
    if(/FROM pet_state WHERE choice='mystery'/.test(sql))return {rows:[...pets.values()].filter(r=>r.choice==='mystery')};
    if(/FROM student_data/.test(sql)){
      const [studentId,,,allowed,since]=params,seen=new Set();
      return {rows:reading.filter(r=>r.student===studentId&&allowed.includes(r.poem)&&r.t>=Date.parse(since)).map(r=>({poem_id:r.poem,li:String(r.line),d:new Date(r.t+8*3600000).toISOString().slice(0,10)}))
        .filter(r=>{const k=r.poem_id+'|'+r.li+'|'+r.d;if(seen.has(k))return false;seen.add(k);return true;})};
    }
    throw new Error('unexpected '+sql);
  },clock:HK('2026-11-17','08:00')};
}
function setup({reading=[],actor=pupil,rolls=[]}={}){
  const pool=fakePool(reading),dice=[...rolls];
  auth.requireActor=async(req,{roles})=>{const a=req.actor||actor;if(!roles.includes(a.role))throw new auth.AuthError(403,'ROLE_FORBIDDEN');return a;};
  const api=pet.createPet({store:()=>({pool}),scope:async a=>({studentId:a.scopeId||a.id}),now:()=>pool.clock,randomInt:n=>dice.length?dice.shift():n-1});
  const wishes=pet.createWishes({store:()=>({pool}),directory:async()=>({accounts:[{...pupil,displayName:'測試',isTest:true},{...jasper,displayName:'Jasper'}]}),randomInt:n=>n-1});
  return {pool,api,wishes};
}
const read=(student,poem,lines,t)=>Array.from({length:lines},(_,line)=>({student,poem,line,t}));
const post=(body,actor)=>({method:'POST',body,actor});
function call(handler,req){
  return new Promise((resolve,reject)=>{
    const res={headers:{},setHeader(k,v){this.headers[k]=v;},status(code){this.code=code;return this;},json(v){resolve({code:this.code,body:v});}};
    handler(req,res).catch(reject);
  });
}

test('a poem is read once every line has a score; after the four, one line read makes a day',()=>{
  const rows=[{poem_id:2,li:'0',d:'2026-11-17'},{poem_id:2,li:'1',d:'2026-11-17'},{poem_id:2,li:'2',d:'2026-11-18'},{poem_id:2,li:'3',d:'2026-11-18'},
    {poem_id:8,li:'0',d:'2026-11-18'},{poem_id:8,li:'1',d:'2026-11-18'},{poem_id:8,li:'2',d:'2026-11-18'},{poem_id:8,li:'3',d:'2026-11-18'},{poem_id:8,li:'9',d:'2026-11-19'}];
  let t=pet.tally(rows,[2,8,14,20]);
  assert.deepEqual(t.poems.map(p=>[p.id,p.read,p.lines,p.done]),[[2,4,4,true],[8,4,4,true],[14,0,4,false],[20,0,3,false]]);
  assert.deepEqual([t.doneOn,t.days],[null,[]]);
  t=pet.tally(rows,[2,8]);
  assert.deepEqual([t.doneOn,t.days],['2026-11-18',[]],'the day the poems are finished is not one of the days');
  t=pet.tally([...rows,{poem_id:2,li:'3',d:'2026-11-20'},{poem_id:20,li:'0',d:'2026-11-22'},{poem_id:8,li:'1',d:'2026-11-22'}],[2,8]);
  assert.deepEqual([t.doneOn,t.days],['2026-11-18',['2026-11-20','2026-11-22']],'one line of any poem is a day');
  assert.deepEqual(pet.gradePoems(2),[2,8,14,20]);
  assert.deepEqual(pet.gradePoems(6),[6,12,18,24]);
});

test('a pupil picks once; reading only after the pick counts; each reward is claimed by hand before the pet comes',async()=>{
  const old=read(pupil.id,2,4,HK('2026-11-16'));
  const {pool,api}=setup({reading:old});
  const before=await api.state({method:'GET'});
  assert.equal(before.pet,null);assert.deepEqual(before.tasks.poems.map(p=>p.id),[2,8,14,20],'the four poems of the pupil\'s own grade');
  await assert.rejects(api.claim(post({action:'pet_claim'})),{code:'PET_NOT_CHOSEN'});
  const chosen=await api.choose(post({action:'pet_choose',choice:'rabbit'}));
  assert.equal(chosen.pet.choice,'rabbit');assert.equal(chosen.tasks.poems[0].done,false,'reading before the pick does not count');
  assert.deepEqual([chosen.tasks.available,chosen.tasks.claimed],[0,0]);
  await assert.rejects(api.choose(post({action:'pet_choose',choice:'deer'})),{code:'PET_ALREADY_CHOSEN'});
  await assert.rejects(api.claim(post({action:'pet_claim'})),{code:'PET_NOTHING_TO_CLAIM'});
  await assert.rejects(api.claim(post({action:'pet_claim',test:true})),{code:'INVALID_REQUEST'});
  await assert.rejects(api.hatch(post({action:'pet_hatch'})),{code:'PET_NOT_READY'});
  await assert.rejects(api.hatch(post({action:'pet_hatch',test:true})),{code:'ROLE_FORBIDDEN'});
  pool.reading.push(...read(pupil.id,2,4,HK('2026-11-17','16:00')),...read(pupil.id,8,4,HK('2026-11-18')),
    ...read(pupil.id,14,4,HK('2026-11-18')),...read(pupil.id,20,2,HK('2026-11-19')));
  pool.clock=HK('2026-11-19','18:00');
  let s=await api.state({method:'GET'});
  assert.deepEqual([s.tasks.poems.filter(p=>p.done).length,s.tasks.poemsDone,s.tasks.days,s.tasks.available,s.tasks.canHatch],[3,false,0,0,false]);
  pool.reading.push({...read(pupil.id,20,1,HK('2026-11-20'))[0],line:2},...read(pupil.id,2,4,HK('2026-11-20')));pool.clock=HK('2026-11-20','19:00');
  s=await api.state({method:'GET'});
  assert.deepEqual([s.tasks.poemsDone,s.tasks.poemsDoneOn,s.tasks.poemsToday,s.tasks.days,s.tasks.today,s.tasks.available,s.tasks.claimed],[true,'2026-11-20',true,0,false,1,0],
    'reading on the day the four are finished is not a day yet; the poems reward waits to be claimed');
  s=await api.claim(post({action:'pet_claim'}));
  assert.deepEqual([s.tasks.available,s.tasks.claimed,s.tasks.canHatch],[1,1,false]);
  await assert.rejects(api.claim(post({action:'pet_claim'})),{code:'PET_NOTHING_TO_CLAIM'},'one claim per reward');
  pool.reading.push({student:pupil.id,poem:8,line:1,t:HK('2026-11-21')},{student:pupil.id,poem:14,line:0,t:HK('2026-11-23')});
  pool.clock=HK('2026-11-23','10:00');
  s=await api.state({method:'GET'});
  assert.deepEqual([s.tasks.days,s.tasks.today,s.tasks.available,s.tasks.claimed],[2,true,3,1],'days need not be in a row');
  pool.reading.push({student:pupil.id,poem:20,line:2,t:HK('2026-11-24')});
  pool.clock=HK('2026-11-24','19:00');
  s=await api.state({method:'GET'});
  assert.deepEqual([s.tasks.days,s.tasks.today,s.tasks.available,s.tasks.claimed,s.tasks.complete,s.tasks.canHatch],[3,true,4,1,true,false],'one line a day is enough');
  await assert.rejects(api.hatch(post({action:'pet_hatch'})),{code:'PET_NOT_READY'},'every reward must be claimed first');
  for(const n of [2,3,4])assert.equal((await api.claim(post({action:'pet_claim'}))).tasks.claimed,n);
  pool.reading.push({student:pupil.id,poem:2,line:0,t:HK('2026-11-25')});pool.clock=HK('2026-11-25','19:00');
  s=await api.state({method:'GET'});
  assert.deepEqual([s.tasks.days,s.tasks.readDays,s.tasks.available,s.tasks.canHatch],[3,4,4,true]);
  await assert.rejects(api.claim(post({action:'pet_claim'})),{code:'PET_NOTHING_TO_CLAIM'});
  const hatched=await api.hatch(post({action:'pet_hatch'}));
  assert.equal(hatched.pet.result,'rabbit');assert.ok(hatched.pet.hatchedAt);assert.equal(hatched.tasks.canHatch,false);
  assert.equal((await api.hatch(post({action:'pet_hatch'}))).pet.result,'rabbit','hatching twice changes nothing');
  await assert.rejects(api.claim(post({action:'pet_claim'})),{code:'PET_NOTHING_TO_CLAIM'});
});

test('the mystery egg needs a wish and five days; a lucky roll sends the wish to Jasper',async()=>{
  const {pool,api,wishes}=setup({actor:jasper,rolls:[12]});
  await assert.rejects(api.choose(post({action:'pet_choose',choice:'mystery',wish:'  '})),{code:'PET_WISH_REQUIRED'});
  await assert.rejects(api.choose(post({action:'pet_choose',choice:'mystery',wish:'龍'.repeat(61)})),{code:'PET_TEXT_TOO_LONG'});
  await assert.rejects(api.choose(post({action:'pet_choose',choice:'dragon'})),{code:'INVALID_REQUEST'});
  const s=await api.choose(post({action:'pet_choose',choice:'mystery',wish:' 小 龍 ',looks:'藍色的，會飛',inputMode:'voice'}));
  assert.deepEqual([s.pet.wish,s.pet.looks,s.tasks.needDays,s.teacher,s.grade],['小 龍','藍色的，會飛',5,true,1]);
  assert.deepEqual([s.tasks.poemsDone,s.tasks.poems.every(p=>p.done),s.tasks.days,s.tasks.available,s.tasks.claimed,s.tasks.canHatch],[true,true,5,6,0,false],
    'a teacher\'s tasks are all done, nothing claimed yet');
  await assert.rejects(api.hatch(post({action:'pet_hatch'})),{code:'PET_NOT_READY'});
  for(let n=1;n<=6;n++)assert.equal((await api.claim(post({action:'pet_claim'}))).tasks.claimed,n);
  await assert.rejects(api.claim(post({action:'pet_claim'})),{code:'PET_NOTHING_TO_CLAIM'});
  const h=await api.hatch(post({action:'pet_hatch'}));
  assert.deepEqual([h.pet.result,h.pet.testComplete,h.tasks.complete],['wish',false,true]);
  const list=await call(wishes,{method:'GET',actor:jasper});
  assert.equal(list.code,200);assert.equal(list.body.waiting,1);
  assert.deepEqual([list.body.items[0].wish,list.body.items[0].inputMode,list.body.items[0].role],['小 龍','voice','teacher']);
  assert.equal((await call(wishes,{method:'GET',actor:molly})).code,403);
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:jasper.id,action:'decline'}})).code,200);
  assert.equal(pool.pets.get(jasper.id).result,'rabbit','婉拒 hatches a pet instead');
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:jasper.id,action:'accept'}})).code,404);
});

test('an unlucky mystery roll hatches one of the four; the old one-tap test still works; a teacher reset starts again from 0',async()=>{
  const {api}=setup({actor:jasper,rolls:[30,1]});
  await api.choose(post({action:'pet_choose',choice:'mystery',wish:'貓'}));
  assert.equal((await api.hatch(post({action:'pet_hatch',test:true}))).pet.result,'crane');
  const reset={...jasper,scopeId:'v_'+'d'.repeat(28)};
  const fresh=await api.state({method:'GET',actor:reset});
  assert.equal(fresh.pet,null);
  const again=await api.choose(post({action:'pet_choose',choice:'deer'},reset));
  assert.deepEqual([again.pet.choice,again.tasks.claimed,again.tasks.available],['deer',0,4]);
});

test('without a database the pet is switched off',async()=>{
  auth.requireActor=async()=>pupil;
  const api=pet.createPet({store:()=>({pool:null})});
  assert.deepEqual(await api.state({method:'GET'}),{enabled:false});
});
