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
      const r=pets.get(params[0]);if(r&&!r.hatched_at)Object.assign(r,{hatched_at:new Date(this.clock),result:params[1]??r.result,test_complete:r.test_complete||params[2]},
        params[3]?{review:'accept',reviewed_at:r.reviewed_at||new Date(this.clock)}:{});
      return {rows:[]};
    }
    if(/^UPDATE pet_state SET claimed=claimed\+1/.test(sql)){
      const r=pets.get(params[0]);if(!r||r.hatched_at||r.claimed>=params[1])return {rows:[]};
      r.claimed++;return {rows:[{owner_id:params[0]}]};
    }
    if(/^UPDATE pet_state SET review/.test(sql)){
      const r=pets.get(params[0]);if(!r||r.choice!=='mystery'||r.hatched_at&&(r.review||['deer','crane','peacock','rabbit'].includes(r.result)))return {rows:[]};
      Object.assign(r,{review:params[1],result:params[2],reviewed_at:new Date(this.clock)});return {rows:[{owner_id:params[0]}]};
    }
    if(/^DELETE FROM pet_state WHERE owner_id=\$1 AND choice='mystery'/.test(sql)){
      if(pets.get(params[0])?.choice!=='mystery')return {rows:[]};
      pets.delete(params[0]);return {rows:[{owner_id:params[0]}]};
    }
    if(/FROM pet_state ORDER BY/.test(sql))return {rows:[...pets.values()]};
    if(/FROM student_data/.test(sql)){
      assert.equal(params.length,4,'every reading counts, whenever it was');
      const [studentId,,,allowed]=params,seen=new Set();
      return {rows:reading.filter(r=>r.student===studentId&&allowed.includes(r.poem)).map(r=>({poem_id:r.poem,li:String(r.line),d:new Date(r.t+8*3600000).toISOString().slice(0,10)}))
        .filter(r=>{const k=r.poem_id+'|'+r.li+'|'+r.d;if(seen.has(k))return false;seen.add(k);return true;})};
    }
    throw new Error('unexpected '+sql);
  },clock:HK('2026-11-17','17:00')};
}
function setup({reading=[],actor=pupil}={}){
  const pool=fakePool(reading);
  auth.requireActor=async(req,{roles})=>{const a=req.actor||actor;if(!roles.includes(a.role))throw new auth.AuthError(403,'ROLE_FORBIDDEN');return a;};
  const api=pet.createPet({store:()=>({pool}),scope:async a=>({studentId:a.scopeId||a.id}),now:()=>pool.clock});
  const wishes=pet.createWishes({store:()=>({pool}),directory:async()=>({accounts:[{...pupil,displayName:'測試'},{...jasper,displayName:'Jasper'}]}),randomInt:n=>n-1,now:()=>pool.clock});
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
  t=pet.tally([...rows,{poem_id:2,li:'3',d:'2026-11-20'},{poem_id:20,li:'0',d:'2026-11-22'}],[2,8],'2026-11-21');
  assert.deepEqual([t.doneOn,t.days],['2026-11-18',['2026-11-22']],'days count from the pick day');
  assert.deepEqual(pet.gradePoems(2),[2,8,14,20]);
  assert.deepEqual(pet.gradePoems(6),[6,12,18,24]);
});

test('a pupil picks once; poems read before the pick count; each reward is claimed by hand before the pet comes',async()=>{
  const old=read(pupil.id,2,4,HK('2026-11-16'));
  const {pool,api}=setup({reading:old});
  const before=await api.state({method:'GET'});
  assert.equal(before.pet,null);assert.deepEqual(before.tasks.poems.map(p=>p.id),[2,8,14,20],'the four poems of the pupil\'s own grade');
  await assert.rejects(api.claim(post({action:'pet_claim'})),{code:'PET_NOT_CHOSEN'});
  const chosen=await api.choose(post({action:'pet_choose',choice:'rabbit'}));
  assert.equal(chosen.pet.choice,'rabbit');assert.equal(chosen.tasks.poems[0].done,true,'a poem read before the pick counts');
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

test('every mystery wish waits for Jasper; he can answer before the pouch opens and change it until the pupil has seen it',async()=>{
  const {pool,api,wishes}=setup({actor:jasper});
  await assert.rejects(api.choose(post({action:'pet_choose',choice:'mystery',wish:'  '})),{code:'PET_WISH_REQUIRED'});
  await assert.rejects(api.choose(post({action:'pet_choose',choice:'mystery',wish:'龍'.repeat(61)})),{code:'PET_TEXT_TOO_LONG'});
  await assert.rejects(api.choose(post({action:'pet_choose',choice:'dragon'})),{code:'INVALID_REQUEST'});
  const s=await api.choose(post({action:'pet_choose',choice:'mystery',wish:' 小 龍 ',looks:'藍色的，會飛',inputMode:'voice'}));
  assert.deepEqual([s.pet.wish,s.pet.looks,s.tasks.needDays,s.teacher,s.grade],['小 龍','藍色的，會飛',5,true,1]);
  assert.deepEqual([s.tasks.poemsDone,s.tasks.poems.every(p=>p.done),s.tasks.days,s.tasks.available,s.tasks.claimed,s.tasks.canHatch],[true,true,5,6,0,false],
    "a teacher's tasks are all done, nothing claimed yet");
  await assert.rejects(api.hatch(post({action:'pet_hatch'})),{code:'PET_NOT_READY'});
  for(let n=1;n<=3;n++)await api.claim(post({action:'pet_claim'}));
  let list=await call(wishes,{method:'GET',actor:jasper});
  assert.equal(list.code,200);
  assert.deepEqual([list.body.waiting,list.body.undecided],[0,1],'every wish is listed, opened or not');
  const item=list.body.items[0];
  assert.deepEqual([item.wish,item.inputMode,item.role,item.claimed,item.steps,item.hatchedAt,item.review,item.waiting,item.seen],['小 龍','voice','teacher',3,6,null,null,false,false]);
  assert.equal((await call(wishes,{method:'GET',actor:molly})).code,403);
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:jasper.id,action:'maybe'}})).code,400);
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:pupil.id,action:'accept'}})).code,404);
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:jasper.id,action:'decline'}})).code,200);
  assert.equal(pool.pets.get(jasper.id).result,'rabbit','不同意 draws one of the four');
  let seen=await api.state({method:'GET'});
  assert.deepEqual([seen.pet.result,seen.pet.review,seen.pet.reviewedAt],[null,null,null],'the pupil learns nothing before opening the pouch');
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:jasper.id,action:'accept'}})).code,200,'he can change his mind');
  for(let n=4;n<=6;n++)await api.claim(post({action:'pet_claim'}));
  pool.clock+=60000;
  const h=await api.hatch(post({action:'pet_hatch'}));
  assert.deepEqual([h.pet.result,h.pet.review,h.pet.testComplete,h.tasks.complete],['wish','accept',false,true]);
  assert.ok(h.pet.reviewedAt<h.pet.hatchedAt,'answered before the pouch opened');
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:jasper.id,action:'decline'}})).code,409,'locked once the pupil has seen it');
  list=await call(wishes,{method:'GET',actor:jasper});
  assert.deepEqual([list.body.items[0].result,list.body.items[0].seen,list.body.waiting],['wish',true,0]);
});

test("pet8: the dragon pupil's pouch is its egg and hatches the dragon, even after 不同意; nobody else gets it",async()=>{
  const {pool,api,wishes}=setup({actor:jasper});
  pet.CUSTOM.set(jasper.id,'dragon');
  try{
    const s=await api.choose(post({action:'pet_choose',choice:'mystery',wish:'會飛的小龍'}));
    assert.deepEqual([s.pet.custom,s.tasks.needDays],['dragon',5]);
    assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:jasper.id,action:'decline'}})).code,200);
    for(let n=1;n<=6;n++)await api.claim(post({action:'pet_claim'}));
    pool.clock+=60000;
    const h=await api.hatch(post({action:'pet_hatch'}));
    assert.deepEqual([h.pet.custom,h.pet.result,h.pet.review],['dragon','wish','accept']);
    assert.ok(h.pet.reviewedAt<h.pet.hatchedAt,'nothing left to reveal afterwards');
    const list=await call(wishes,{method:'GET',actor:jasper});
    assert.deepEqual([list.body.items[0].custom,list.body.items[0].result,list.body.items[0].seen],['dragon','wish',true]);
  }finally{pet.CUSTOM.delete(jasper.id);}
  const other=setup({actor:molly});
  const m=await other.api.choose(post({action:'pet_choose',choice:'mystery',wish:'會飛的小龍'}));
  assert.equal(m.pet.custom,null,'the same wish from someone else stays a pouch');
});

test('pet10: the 6A duck wish is a duck; the two dragons stay dragons',()=>{
  assert.equal(pet.CUSTOM.get('s_850cd25d4532bae0e7914753'),'duck');
  assert.deepEqual([...pet.CUSTOM.values()].filter(v=>v==='dragon').length,2);
});

test('pet11: four more wishes become their own pets',()=>{
  assert.equal(pet.CUSTOM.get('s_7fadc73d6db32c96dcd098fb'),'siming');
  assert.equal(pet.CUSTOM.get('s_6499c4effcd7b94c8eadb6bf'),'rainbow');
  assert.equal(pet.CUSTOM.get('s_038a2fc9e8805c86ec1756fe'),'fire');
  assert.equal(pet.CUSTOM.get('s_bbe171a71cf61d9da656944e'),'whitedeer');
  assert.equal(pet.CUSTOM.get('s_b915f011ac02ffc1047ef60c'),'whitedeer');
});

test('a pouch opened before Jasper answers waits; his answer reaches the pupil; old draws stay; a teacher reset starts again from 0',async()=>{
  const {pool,api,wishes}=setup({actor:jasper});
  await api.choose(post({action:'pet_choose',choice:'mystery',wish:'貓'}));
  const opened=await api.hatch(post({action:'pet_hatch',test:true}));
  assert.ok(opened.pet.hatchedAt);assert.equal(opened.pet.result,null,'the old one-tap test opens it, still waiting');
  let list=await call(wishes,{method:'GET',actor:jasper});
  assert.deepEqual([list.body.waiting,list.body.items[0].waiting],[1,true]);
  pool.clock+=5*60000;
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:jasper.id,action:'decline'}})).code,200);
  const told=await api.state({method:'GET'});
  assert.deepEqual([told.pet.result,told.pet.review],['rabbit','decline']);
  assert.ok(told.pet.reviewedAt>told.pet.hatchedAt,'answered after the pouch opened: the page shows it live');
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:jasper.id,action:'accept'}})).code,409);
  const row=pool.pets.get(jasper.id);
  Object.assign(row,{review:null,reviewed_at:null,result:'wish'});
  assert.equal((await api.state({method:'GET'})).pet.result,null,'a wish granted by the old draw waits for him');
  Object.assign(row,{result:'crane'});
  assert.equal((await api.state({method:'GET'})).pet.result,'crane','a pet from the old draw stays');
  list=await call(wishes,{method:'GET',actor:jasper});
  assert.deepEqual([list.body.items[0].seen,list.body.items[0].waiting,list.body.items[0].result,list.body.waiting,list.body.undecided],[true,false,'crane',0,0],'the pupil has seen it');
  for(const action of ['accept','decline'])assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:jasper.id,action}})).code,409);
  assert.equal(row.result,'crane');
  const reset={...jasper,scopeId:'v_'+'d'.repeat(28)};
  const fresh=await api.state({method:'GET',actor:reset});
  assert.equal(fresh.pet,null);
  const again=await api.choose(post({action:'pet_choose',choice:'deer'},reset));
  assert.deepEqual([again.pet.choice,again.tasks.claimed,again.tasks.available],['deer',0,4]);
});

test('pet5: the four finished last week count; days count from the pick day; pupils come in on weekdays 16:00–24:00 and all weekend',async()=>{
  const reading=[...read(pupil.id,2,4,HK('2026-11-10')),...read(pupil.id,8,4,HK('2026-11-10')),...read(pupil.id,14,4,HK('2026-11-11')),
    ...read(pupil.id,20,3,HK('2026-11-12')),{student:pupil.id,poem:2,line:0,t:HK('2026-11-13')}];
  const {pool,api}=setup({reading});
  pool.clock=HK('2026-11-17','15:59');
  let s=await api.state({method:'GET'});
  assert.equal(s.open,false,'Tuesday before 16:00');
  await assert.rejects(api.choose(post({action:'pet_choose',choice:'deer'})),{code:'PET_CLOSED'});
  pool.clock=HK('2026-11-17','16:00');
  s=await api.choose(post({action:'pet_choose',choice:'deer'}));
  assert.deepEqual([s.open,s.tasks.poemsDone,s.tasks.poemsDoneOn,s.tasks.days,s.tasks.readDays,s.tasks.available],[true,true,'2026-11-12',0,0,1],
    'reading before the pick finishes the poems but is not a day');
  pool.reading.push({student:pupil.id,poem:8,line:0,t:HK('2026-11-17','16:30')});
  s=await api.claim(post({action:'pet_claim'}));
  assert.deepEqual([s.tasks.days,s.tasks.today,s.tasks.available,s.tasks.claimed],[1,true,2,1],'one line on the pick day is the first day');
  pool.clock=HK('2026-11-18','23:59');
  assert.equal((await api.state({method:'GET'})).open,true);
  pool.clock=HK('2026-11-19','00:00');
  s=await api.state({method:'GET'});
  assert.deepEqual([s.open,s.tasks.available,s.tasks.claimed],[false,2,1],'closed at midnight; the page state is still there');
  await assert.rejects(api.claim(post({action:'pet_claim'})),{code:'PET_CLOSED'});
  await assert.rejects(api.hatch(post({action:'pet_hatch'})),{code:'PET_CLOSED'});
  pool.clock=HK('2026-11-21','09:00');
  assert.equal((await api.claim(post({action:'pet_claim'}))).tasks.claimed,2,'Saturday is open all day');
  pool.clock=HK('2026-11-22','03:00');
  assert.equal((await api.state({method:'GET'})).open,true,'and Sunday');
  pool.clock=HK('2026-11-23','12:00');
  assert.equal((await api.state({method:'GET'})).open,false,'Monday noon');
  assert.deepEqual([0,1,2,3,4,5,6].map(d=>pet.openNow(HK('2026-11-'+String(22+d).padStart(2,'0'),'10:00'))),[true,false,false,false,false,false,true]);
  const t=setup({actor:jasper});
  t.pool.clock=HK('2026-11-23','08:00');
  const teacher=await t.api.choose(post({action:'pet_choose',choice:'crane'}));
  assert.equal(teacher.open,true,'teachers may always come in');
});

test("pet5: Jasper watches a reader's page and can delete a mystery record so the reader picks again",async()=>{
  const {pool,api,wishes}=setup({reading:read(pupil.id,2,4,HK('2026-11-01'))});
  pool.clock=HK('2026-11-21','10:00');
  await api.choose(post({action:'pet_choose',choice:'mystery',wish:'小龍',looks:'藍色'}));
  const look=view=>call(wishes,{method:'GET',actor:jasper,query:{view}});
  let v=await look(pupil.id);
  assert.equal(v.code,200);
  assert.deepEqual([v.body.ok,v.body.pet.choice,v.body.pet.wish,v.body.teacher,v.body.grade,v.body.tasks.poems.map(p=>p.done),v.body.tasks.claimed,v.body.viewing.name,v.body.viewing.open],
    [true,'mystery','小龍',false,2,[true,false,false,false],0,'測試',true],"the reader's own page");
  assert.equal((await call(wishes,{method:'GET',actor:molly,query:{view:pupil.id}})).code,403);
  assert.equal((await look('../x')).code,400);
  assert.equal((await look('s_nobody')).code,404);
  pool.clock=HK('2026-11-23','10:00');
  v=await look(pupil.id);
  assert.deepEqual([v.code,v.body.viewing.open,v.body.pet.choice],[200,false,'mystery'],'shown in school hours too');
  assert.equal((await call(wishes,{method:'POST',actor:molly,body:{owner:pupil.id,action:'delete'}})).code,403);
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:pupil.id,action:'delete'}})).code,200);
  assert.equal(pool.pets.has(pupil.id),false);
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:pupil.id,action:'delete'}})).code,404);
  assert.equal((await look(pupil.id)).code,404);
  pool.clock=HK('2026-11-23','17:00');
  assert.equal((await api.state({method:'GET'})).pet,null,'the reader picks again');
  await api.choose(post({action:'pet_choose',choice:'deer'}));
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:pupil.id,action:'delete'}})).code,404,'only mystery records');
  assert.equal((await call(wishes,{method:'POST',actor:jasper,body:{owner:pupil.id,action:'accept'}})).code,404,'nothing to agree to');
  assert.equal(pool.pets.get(pupil.id).choice,'deer');
  // pet9: every adopted pet is listed and can be watched.
  v=await look(pupil.id);
  assert.deepEqual([v.code,v.body.pet.choice,v.body.tasks.needDays,v.body.viewing.name],[200,'deer',3,'測試']);
  const list=await call(wishes,{method:'GET',actor:jasper});
  assert.deepEqual(list.body.items.map(i=>[i.choice,i.name,i.steps,i.hatchedAt,i.result,'wish' in i]),[['deer','測試',4,null,null,false]]);
  assert.deepEqual([list.body.waiting,list.body.undecided],[0,0],'a deer waits for nobody');
});

test('pet6: only pupils, Jasper and Molly have a pet; demo pupils, Jasper and Molly may always come in; public holidays are open all day',async()=>{
  const other={id:'t_'+'d'.repeat(24),role:'teacher',login:'llp-pslau',grade:null,cls:null,classNo:null};
  const demo={id:'s_'+'e'.repeat(24),role:'student',login:'demo2',grade:2,cls:'A',classNo:1,isTest:true};
  const {pool,api}=setup();
  pool.clock=HK('2026-11-23','09:00');
  assert.deepEqual(await api.state({method:'GET',actor:other}),{enabled:false},'another teacher sees no button');
  await assert.rejects(api.choose(post({action:'pet_choose',choice:'deer'},other)),{code:'PET_FORBIDDEN'});
  await assert.rejects(api.claim(post({action:'pet_claim'},other)),{code:'PET_FORBIDDEN'});
  assert.equal(pool.pets.size,0);
  for(const actor of [jasper,molly,demo]){
    const s=await api.choose(post({action:'pet_choose',choice:'deer'},actor));
    assert.deepEqual([s.enabled,s.open,s.pet.choice],[true,true,'deer'],actor.login+' on a Monday morning');
  }
  assert.equal((await api.state({method:'GET'})).open,false,'a pupil still waits for 16:00');
  await assert.rejects(api.choose(post({action:'pet_choose',choice:'deer'})),{code:'PET_CLOSED'});
  assert.deepEqual(['2026-12-25','2027-02-08','2027-02-09','2027-03-29','2027-05-13','2027-10-08'].map(d=>pet.openNow(HK(d,'09:00'))),[true,true,true,true,true,true]);
  assert.deepEqual(['2026-12-24','2026-12-28','2027-02-10'].map(d=>pet.openNow(HK(d,'09:00'))),[false,false,false]);
  pool.clock=HK('2026-12-25','09:00');
  assert.equal((await api.choose(post({action:'pet_choose',choice:'rabbit'}))).open,true,'Christmas Day (a Friday) is open all day');
});

test('without a database the pet is switched off',async()=>{
  auth.requireActor=async()=>pupil;
  const api=pet.createPet({store:()=>({pool:null})});
  assert.deepEqual(await api.state({method:'GET'}),{enabled:false});
});
