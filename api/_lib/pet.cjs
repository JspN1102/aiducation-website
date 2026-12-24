'use strict';
// 古詩靈寵 (pet1–pet6). A pupil, Jasper or Molly picks one of four pets or the mystery egg;
// reading earns rewards, each claimed by hand, and the last claim lets it hatch. Progress is worked out from the saved
// reading rows on every request, so it always agrees with what was read.
// The owner is the learning namespace (teacher-learning-reset), so a teacher's
// 重置進度 starts a new pick. pet_state is a new table; nothing else changes.
const crypto=require('node:crypto');
const auth=require('./school-auth.cjs');
const teacherLearning=require('./teacher-learning-reset.cjs');
const {poems}=require('./all-poems.cjs');
const {readingCredit}=require('./reading-credit.cjs');

const PETS=['deer','crane','peacock','rabbit'];
const CHOICES=[...PETS,'mystery'];
const NEED_DAYS={pet:3,mystery:5};
// pet4: every mystery wish goes to Jasper (網站後台 → 神秘願望). 同意 grants it;
// 不同意 gives one of the four, drawn when he answers. He can answer or change
// his answer until the pupil has opened the pouch and seen it; a pouch opened
// first waits for him, and the pupil's page picks the answer up.
const HK=8*3600000;
// pet5/pet6: pupils may play Monday to Friday from 16:00 to midnight, and all day on
// weekends and Hong Kong public holidays (1823.gov.hk list to the end of 2027).
// Outside the hours a pupil still sees the page state but cannot pick, claim or
// open. Of the teachers only Jasper and Molly have a pet; they and the demo pupils
// (示範帳號 demo1–6, isTest) may always come in. Trial accounts (試用帳號) also get
// a teacher's path: tasks done, every reward claimed by hand, start again by reset.
const HOLIDAYS=new Set(['2026-12-25','2026-12-26','2027-01-01','2027-02-06','2027-02-08','2027-02-09','2027-03-26','2027-03-27',
  '2027-03-29','2027-04-05','2027-05-01','2027-05-13','2027-06-09','2027-07-01','2027-09-16','2027-10-01','2027-10-08','2027-12-25','2027-12-27']);
const PET_TEACHERS=new Set(['jasper','molly']);
// pet8: a granted wish that has been drawn becomes that pupil's own pet. The
// pouch turns into its egg and the egg hatches it; the row keeps result 'wish'
// (the result CHECK is unchanged). Keyed by the pupil's account, so only they
// get it, also after a 重置進度. pet9: a second pupil who wished for a dragon
// gets the same one. pet10: the 6A pupil who wished for a duck gets a duckling.
const CUSTOM=new Map([['s_a3d2ccfc5af8ef12719acd00','dragon'],['s_92b4967a5d35de0d1d2fd1c1','dragon'],['s_850cd25d4532bae0e7914753','duck'],
  // pet11: 6C 死神 → 大司命, 4F 火電水草神龍 → 彩虹龍, 3D 一隻火龍 → 火龍, 1B 會飛的小鹿 and 2B (Gchhgh) → 白鹿.
  ['s_7fadc73d6db32c96dcd098fb','siming'],['s_6499c4effcd7b94c8eadb6bf','rainbow'],['s_038a2fc9e8805c86ec1756fe','fire'],['s_bbe171a71cf61d9da656944e','whitedeer'],['s_b915f011ac02ffc1047ef60c','whitedeer']]);
// pet12: keep new account identifiers out of source and public assets.
const CUSTOM_HASHED=new Map([
  // pet13: approved custom wishes, stored as one-way actor hashes.
  ['972f9086a70b3fe39ac3bae098f30394ce903cdf02db06f463a23d7b2214324c','monkey'],
  ['adfa08db13193c638b7262d8d1c41ec9be6b95ed4381ca10ad472b1af80af198','springflower'],
  ['4291ff227b790dbea2908dcb7918bc40c037a391b603b61d1a2a7f6243082bbb','british'],
  ['bbf8e80a70b63727b4a630c856170be71481df47b1a93cda8280ea8cbd5fedbe','brownbear'],
  ['b9b7e3cb86cd4f398b7fc98dc01da817869bfe33508390913ddb4a13db32012f','caiman'],
  // pet14: an existing accepted small-cat wish reuses the shared British shorthair.
  ['5ef3b8c1e514b9853f81247405183a281614ac0a261a6ee24d9a746abd20d965','british']
]);
function customOf(row){
  if(row?.choice!=='mystery'||typeof row.actor_id!=='string')return null;
  return CUSTOM.get(row.actor_id)||CUSTOM_HASHED.get(crypto.createHash('sha256').update(row.actor_id).digest('hex'))||null;
}
function openNow(t){const d=new Date(t+HK),day=d.getUTCDay();return day===0||day===6||HOLIDAYS.has(d.toISOString().slice(0,10))||d.getUTCHours()>=16;}
function petAllowed(actor){return actor?.role==='student'||actor?.role==='teacher'&&PET_TEACHERS.has(actor.login);}
function openFor(actor,t){return actor?.role==='teacher'||actor?.isTest===true||openNow(t);}
const SCHEMA=`CREATE TABLE IF NOT EXISTS pet_state (
  owner_id varchar(64) PRIMARY KEY,
  actor_id varchar(128) NOT NULL,
  role varchar(16) NOT NULL,
  grade smallint,
  choice varchar(16) NOT NULL CHECK (choice IN ('deer','crane','peacock','rabbit','mystery')),
  wish varchar(60),
  looks varchar(120),
  input_mode varchar(8),
  chosen_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  test_complete boolean NOT NULL DEFAULT false,
  claimed smallint NOT NULL DEFAULT 0,
  hatched_at timestamptz,
  result varchar(16) CHECK (result IN ('deer','crane','peacock','rabbit','wish')),
  review varchar(8) CHECK (review IN ('accept','decline')),
  reviewed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
)`;
// pet3 adds the claim count to tables made by pet1/pet2.
const MIGRATE=`ALTER TABLE pet_state ADD COLUMN IF NOT EXISTS claimed smallint NOT NULL DEFAULT 0`;
const ready=new WeakMap();
function schema(pool){
  if(!ready.has(pool))ready.set(pool,pool.query(SCHEMA).then(()=>pool.query(MIGRATE)).catch(error=>{ready.delete(pool);throw error;}));
  return ready.get(pool);
}
const fail=(status,code)=>{throw new auth.AuthError(status,code);};
const LINES=new Map(poems.map(p=>[p.id,p.lines.length]));
const TITLES=new Map(poems.map(p=>[p.id,p.title]));
// Teachers have no grade of their own; their tasks use 一年級's four poems.
const gradeOf=actor=>Number.isInteger(actor.grade)&&actor.grade>=1&&actor.grade<=6?actor.grade:1;
const gradePoems=grade=>poems.filter(p=>p.grade===grade).map(p=>p.id).sort((a,b)=>a-b);
const hkDate=t=>new Date(t+HK).toISOString().slice(0,10);
const iso=v=>v?new Date(v).toISOString():null;
// What the pupil may see: nothing before the pouch is opened, then Jasper's
// answer. A pet from the pet2/pet3 random draw stays; a wish that draw granted
// waits for him like any other.
// A pet from that old draw, which the pupil has already seen.
const drawn=row=>!!row.hatched_at&&!row.review&&PETS.includes(row.result);
const DRAWN=`(hatched_at IS NOT NULL AND review IS NULL AND COALESCE(result,'') IN (${PETS.map(p=>`'${p}'`).join(',')}))`;
function outcome(row){
  if(!row?.hatched_at)return null;
  if(row.choice!=='mystery')return row.result||row.choice;
  return row.review||PETS.includes(row.result)?row.result:null;
}

// A poem is read once every line has a score, before or after the pick (pet5).
// The four are done on the day the last of their lines was first scored; after
// that, a Hong Kong day from the pick day on counts when at least one line was
// scored that day.
function tally(rows,poemIds,from=null,credit=null){
  const first=new Map(),byDay=new Map();
  for(const r of rows){
    const id=Number(r.poem_id),n=LINES.get(id),line=Number(r.li);
    if(!n||!Number.isInteger(line)||line<0||line>=n||typeof r.d!=='string')continue;
    if(!first.has(id))first.set(id,new Map());
    const lines=first.get(id);if(!lines.has(line)||r.d<lines.get(line))lines.set(line,r.d);
    const key=r.d+'|'+id;if(!byDay.has(key))byDay.set(key,new Set());byDay.get(key).add(line);
  }
  // A historical completion changes the whole-poem milestone only. It is
  // neither a newly scored line nor an extra day of reading on the grant date.
  if(credit && poemIds.includes(24)){
    const dates=first.get(24)||new Map();
    if(!dates.has(6)||dates.get(6)>credit.day)dates.set(6,credit.day);
    first.set(24,dates);
  }
  const list=poemIds.map(id=>{const read=first.get(id)?.size||0,lines=LINES.get(id);return {id,title:TITLES.get(id),read,lines,done:read>=lines};});
  const doneOn=list.every(p=>p.done)?list.map(p=>[...first.get(p.id).values()].sort().pop()).sort().pop():null;
  const days=new Set();
  if(doneOn)for(const key of byDay.keys()){const d=key.split('|')[0];if(d>doneOn&&(!from||d>=from))days.add(d);}
  if(doneOn&&credit&&poemIds.includes(24))for(const d of credit.days)if(d>doneOn&&(!from||d>=from))days.add(d);
  return {poems:list,doneOn,days:[...days].sort()};
}

function createPet({store=()=>auth.getStore(),scope=actor=>teacherLearning.scope(actor),now=Date.now}={}){
  async function context(req,options){
    const actor=await auth.requireActor(req,{roles:['student','teacher'],...options});
    if(!actor)fail(403,'AUTH_DISABLED');
    // Other teachers get no pet: the page hides the button (enabled:false).
    if(!petAllowed(actor)){if(req.method==='GET')return {actor,pool:null};fail(403,'PET_FORBIDDEN');}
    if(req.method==='POST'&&!openFor(actor,now()))fail(403,'PET_CLOSED');
    const pool=store().pool;
    if(!pool)return {actor,pool:null};
    await schema(pool);
    const {studentId}=await scope(actor);
    return {actor,pool,ownerId:studentId,who:[studentId,auth.allGrades(actor)?null:actor.grade,actor.cls||'T']};
  }
  async function load(pool,ownerId){
    return (await pool.query(`SELECT * FROM pet_state WHERE owner_id=$1`,[ownerId])).rows[0]||null;
  }
  async function progress(pool,who,actor,row){
    const grade=gradeOf(actor),ids=gradePoems(grade);
    const base={grade,poems:ids.map(id=>({id,title:TITLES.get(id),read:0,lines:LINES.get(id),done:false})),doneOn:null,days:[],bonusDaily:0};
    if(!row)return base;
    const allowed=auth.allowedPoemIds(actor);
    const rows=(await pool.query(`SELECT DISTINCT poem_id,payload->>'lineIdx' AS li,
      to_char(updated_at AT TIME ZONE 'Asia/Hong_Kong','YYYY-MM-DD') AS d
      FROM student_data WHERE student_id=$1 AND ($2::int IS NULL OR grade=$2) AND cls=$3 AND section='reading'
      AND poem_id=ANY($4::int[])
      AND payload->>'lineIdx' ~ '^[0-9]{1,2}$' AND payload->>'lineScore' ~ '^-?[0-9]'`,
    [...who,allowed])).rows;
    // Every poem the reader can open counts for the daily reading.
    const credit=await readingCredit(pool,actor,who[0]);
    const t=tally(rows,ids,hkDate(Date.parse(iso(row.chosen_at))),credit);
    return {grade,poems:t.poems,doneOn:t.doneOn,days:t.days,bonusDaily:credit?.bonusDaily||0};
  }
  // Rewards: one for the four poems, then one per reading day. Each is claimed
  // by hand (pet_claim); the pet comes out once all need+1 are claimed. A
  // teacher's tasks count as done so the whole path can be tried from step 0.
  function view(actor,row,p){
    const need=row?NEED_DAYS[row.choice==='mystery'?'mystery':'pet']:NEED_DAYS.pet;
    const today=hkDate(now());
    const full=!!row&&(row.test_complete||actor.role==='teacher'||auth.trialAccount(actor));
    const poemsDone=full||!!p.doneOn,days=full?need:Math.min(p.days.length+(p.bonusDaily||0),need);
    const poemList=full?p.poems.map(x=>({...x,read:x.lines,done:true})):p.poems;
    const available=row?(poemsDone?1+days:0):0,claimed=row?Math.min(Number(row.claimed)||0,need+1):0;
    const complete=available>=need+1;
    return {enabled:true,teacher:actor.role==='teacher',open:openFor(actor,now()),grade:p.grade,needDays:NEED_DAYS,
      pet:row?{choice:row.choice,custom:customOf(row),wish:row.wish||null,looks:row.looks||null,chosenAt:iso(row.chosen_at),hatchedAt:iso(row.hatched_at),
        result:outcome(row),review:row.hatched_at&&row.review||null,reviewedAt:row.hatched_at&&row.review?iso(row.reviewed_at):null,testComplete:row.test_complete===true}:null,
      tasks:{poems:poemList,poemsDone,poemsDoneOn:p.doneOn,poemsToday:p.doneOn===today,days,readDays:p.days.length,bonusDaily:p.bonusDaily||0,needDays:need,
        today:p.days.includes(today),complete,available,claimed,
        canHatch:!!row&&!row.hatched_at&&claimed>=need+1}};
  }
  async function state(req){
    const c=await context(req);
    if(!c.pool)return {enabled:false};
    const row=await load(c.pool,c.ownerId);
    return view(c.actor,row,await progress(c.pool,c.who,c.actor,row));
  }
  const text=(value,max)=>{
    if(value===undefined||value===null)return null;
    if(typeof value!=='string')fail(400,'INVALID_REQUEST');
    const clean=value.normalize('NFC').replace(/[\u0000-\u001f\u007f\u2028\u2029]/g,' ').replace(/\s+/g,' ').trim();
    if([...clean].length>max)fail(400,'PET_TEXT_TOO_LONG');
    return clean||null;
  };
  async function choose(req){
    const body=req.body;
    if(Object.keys(body).some(k=>!['action','choice','wish','looks','inputMode','learningEpoch'].includes(k))||!CHOICES.includes(body.choice))fail(400,'INVALID_REQUEST');
    const wish=body.choice==='mystery'?text(body.wish,60):null,looks=body.choice==='mystery'?text(body.looks,120):null;
    if(body.choice==='mystery'&&!wish)fail(400,'PET_WISH_REQUIRED');
    const mode=body.choice==='mystery'?(body.inputMode==='voice'?'voice':'text'):null;
    const c=await context(req);
    if(!c.pool)fail(503,'PET_UNAVAILABLE');
    // Pupils without a pet at the time of the incident receive their earned
    // rewards on choosing one. No automatic hatch and no change to later days.
    const credit=await readingCredit(c.pool,c.actor,c.ownerId);
    const paid=credit?.unlocked ? 1 : 0;
    const added=(await c.pool.query(`INSERT INTO pet_state(owner_id,actor_id,role,grade,choice,wish,looks,input_mode,claimed)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (owner_id) DO NOTHING RETURNING owner_id`,
    [c.ownerId,c.actor.id,c.actor.role,Number.isInteger(c.actor.grade)?c.actor.grade:null,body.choice,wish,looks,mode,paid])).rows.length;
    if(!added)fail(409,'PET_ALREADY_CHOSEN');
    const row=await load(c.pool,c.ownerId);
    return view(c.actor,row,await progress(c.pool,c.who,c.actor,row));
  }
  async function claim(req){
    if(Object.keys(req.body).some(k=>!['action','learningEpoch'].includes(k)))fail(400,'INVALID_REQUEST');
    const c=await context(req);
    if(!c.pool)fail(503,'PET_UNAVAILABLE');
    let row=await load(c.pool,c.ownerId);
    if(!row)fail(409,'PET_NOT_CHOSEN');
    const p=await progress(c.pool,c.who,c.actor,row),t=view(c.actor,row,p).tasks;
    if(row.hatched_at||t.claimed>=t.available)fail(409,'PET_NOTHING_TO_CLAIM');
    const done=(await c.pool.query(`UPDATE pet_state SET claimed=claimed+1,updated_at=CURRENT_TIMESTAMP
      WHERE owner_id=$1 AND hatched_at IS NULL AND claimed<$2 RETURNING owner_id`,[c.ownerId,t.available])).rows.length;
    if(!done)fail(409,'PET_NOTHING_TO_CLAIM');
    row=await load(c.pool,c.ownerId);
    return view(c.actor,row,p);
  }
  // test:true (pet1/pet2 teacher button, still sent by old cached pages) marks
  // the tasks done and hatches at once.
  async function hatch(req){
    const body=req.body;
    if(Object.keys(body).some(k=>!['action','test','learningEpoch'].includes(k))||(body.test!==undefined&&body.test!==true))fail(400,'INVALID_REQUEST');
    const c=await context(req);
    if(!c.pool)fail(503,'PET_UNAVAILABLE');
    if(body.test&&c.actor.role!=='teacher')fail(403,'ROLE_FORBIDDEN');
    let row=await load(c.pool,c.ownerId);
    if(!row)fail(409,'PET_NOT_CHOSEN');
    if(!row.hatched_at){
      const p=await progress(c.pool,c.who,c.actor,row);
      if(!body.test&&!view(c.actor,row,p).tasks.canHatch)fail(409,'PET_NOT_READY');
      // A mystery pouch keeps Jasper's answer, or none yet; a drawn wish's egg is granted.
      const own=!!customOf(row);
      await c.pool.query(`UPDATE pet_state SET hatched_at=CURRENT_TIMESTAMP,result=COALESCE($2,result),test_complete=test_complete OR $3,
        review=CASE WHEN $4 THEN 'accept' ELSE review END,reviewed_at=CASE WHEN $4 THEN COALESCE(reviewed_at,CURRENT_TIMESTAMP) ELSE reviewed_at END,updated_at=CURRENT_TIMESTAMP
        WHERE owner_id=$1 AND hatched_at IS NULL`,[c.ownerId,row.choice==='mystery'?(own?'wish':null):row.choice,body.test===true,own]);
      row=await load(c.pool,c.ownerId);
    }
    return view(c.actor,row,await progress(c.pool,c.who,c.actor,row));
  }
  // 網站後台 → 神秘願望 → 看學生畫面: the page exactly as this reader gets it.
  async function inspect(pool,row,actor){
    const who=[row.owner_id,auth.allGrades(actor)?null:actor.grade,actor.cls||'T'];
    return view(actor,row,await progress(pool,who,actor,row));
  }
  return {state,choose,claim,hatch,inspect};
}

// 網站後台 → 小動物領養 (Jasper): current adoptions by active school pupils.
// 同意 (Jasper will draw it) or 不同意 (one of the four) any time until the
// pupil has seen the answer. pet5: × deletes the record, so the reader picks
// again; ?view=<owner> returns that reader's page for watching it live.
function createWishes({store=()=>auth.getStore(),directory=()=>auth.directory(true),randomInt=crypto.randomInt,now=Date.now}={}){
  const pets=createPet({store,now});
  const students=require('./student-learning-reset.cjs');
  const learning=students.createStudentLearning({store,enabled:()=>true});
  return async function handler(req,res){
    res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
    if(req.method!=='GET'&&req.method!=='POST'){res.setHeader('Allow','GET, POST');return res.status(405).json({ok:false,code:'METHOD_NOT_ALLOWED',error:'不支援這個操作。'});}
    try{
      const actor=await auth.requireActor(req,{roles:['teacher']});
      if(!actor)return res.status(503).json({ok:false,code:'AUTH_DISABLED',error:'需要學校帳戶服務。'});
      if(!auth.siteAdmin(actor))return res.status(403).json({ok:false,code:'SITE_ADMIN_ONLY',error:'只有網站管理員可以查看。'});
      const pool=store().pool;
      if(!pool)return res.status(200).json({ok:true,available:false,items:[]});
      await schema(pool);
      // A reset leaves previous pet records intact. Use the current roster and
      // cohort for the list, counts, direct views and actions from older pages.
      const [roster,cohort]=await Promise.all([directory(),learning.current()]);
      const owners=new Map((roster?.accounts||[])
        .filter(a=>a.active===true&&a.role==='student'&&a.isTest!==true&&a.trial!==true)
        .map(a=>[students.storageId(a,cohort),a]));
      const visible=row=>row?.role==='student'&&owners.has(row.owner_id)&&owners.get(row.owner_id).id===row.actor_id;
      if(req.method==='POST'){
        const b=req.body&&typeof req.body==='object'?req.body:{};
        if(typeof b.owner!=='string'||!/^[A-Za-z0-9_]{1,64}$/.test(b.owner)||!['accept','decline','delete'].includes(b.action))return res.status(400).json({ok:false,code:'INVALID_REVIEW',error:'操作不正確。'});
        const missing={ok:false,code:'WISH_NOT_FOUND',error:'找不到這個願望，可能已重置。'};
        const row=(await pool.query(`SELECT * FROM pet_state WHERE owner_id=$1`,[b.owner])).rows[0];
        if(!visible(row)||row.choice!=='mystery')return res.status(404).json(missing);
        if(b.action==='delete'){
          const gone=(await pool.query(`DELETE FROM pet_state WHERE owner_id=$1 AND choice='mystery' AND role='student' AND actor_id=$2 RETURNING owner_id`,[b.owner,row.actor_id])).rows.length;
          return gone?res.status(200).json({ok:true}):res.status(404).json(missing);
        }
        const seen={ok:false,code:'WISH_SEEN',error:'學生已經看到結果，不能再改。'};
        if(row.hatched_at&&row.review||drawn(row))return res.status(409).json(seen);
        // Saying 不同意 again keeps the pet already drawn.
        const result=b.action==='accept'?'wish':PETS.includes(row.result)?row.result:PETS[randomInt(PETS.length)];
        const done=(await pool.query(`UPDATE pet_state SET review=$2,result=$3,reviewed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP
          WHERE owner_id=$1 AND choice='mystery' AND role='student' AND actor_id=$4 AND (hatched_at IS NULL OR review IS NULL) AND NOT ${DRAWN} RETURNING owner_id`,[b.owner,b.action,result,row.actor_id])).rows.length;
        if(!done)return res.status(409).json(seen);
        return res.status(200).json({ok:true});
      }
      const owner=req.query?.view;
      if(owner!==undefined){
        const missing={ok:false,code:'WISH_NOT_FOUND',error:'找不到這個願望，可能已刪除或重置。'};
        if(typeof owner!=='string'||!/^[A-Za-z0-9_]{1,64}$/.test(owner))return res.status(400).json({ok:false,code:'INVALID_REQUEST',error:'操作不正確。'});
        const row=(await pool.query(`SELECT * FROM pet_state WHERE owner_id=$1`,[owner])).rows[0];
        // pet9: any adopted pet can be watched, not just a mystery wish.
        if(!visible(row))return res.status(404).json(missing);
        const account=owners.get(row.owner_id);
        const reader=auth.publicActor(account);
        return res.status(200).json({ok:true,...await pets.inspect(pool,row,reader),
          viewing:{name:account.displayName||'',role:account.role,grade:account.grade??null,cls:account.cls||null,classNo:account.classNo??null,open:openFor(reader,now())}});
      }
      // Exclude hidden records before ordering so they cannot displace pupils.
      const rows=(await pool.query(`SELECT owner_id,actor_id,role,grade,choice,wish,looks,input_mode,chosen_at,claimed,hatched_at,result,review,reviewed_at
        FROM pet_state WHERE role='student' AND owner_id=ANY($1::varchar[])
        ORDER BY (choice='mystery' AND hatched_at IS NOT NULL AND review IS NULL AND NOT ${DRAWN}) DESC,(choice='mystery' AND review IS NULL AND NOT ${DRAWN}) DESC,chosen_at DESC`,[[...owners.keys()]])).rows;
      const items=rows.filter(visible).map(r=>{
        const a=owners.get(r.owner_id),wish=r.choice==='mystery',old=wish&&drawn(r),steps=NEED_DAYS[wish?'mystery':'pet']+1;
        const done={claimed:Math.min(Number(r.claimed)||0,steps),steps,hatchedAt:iso(r.hatched_at)};
        if(!wish)return {owner:r.owner_id,choice:r.choice,name:a?.displayName||'',login:a?.login||'',role:r.role,grade:a?.grade??r.grade??null,cls:a?.cls||null,classNo:a?.classNo??null,
          isTest:a?.isTest===true,chosenAt:iso(r.chosen_at),...done,result:r.hatched_at?r.result||r.choice:null};
        return {owner:r.owner_id,choice:'mystery',name:a?.displayName||'',login:a?.login||'',role:r.role,grade:a?.grade??r.grade??null,cls:a?.cls||null,classNo:a?.classNo??null,
          isTest:a?.isTest===true,custom:customOf(r),wish:r.wish,looks:r.looks,inputMode:r.input_mode,chosenAt:iso(r.chosen_at),
          ...done,
          result:r.review||old?r.result:null,review:r.review||null,reviewedAt:r.review?iso(r.reviewed_at):null,
          waiting:!!r.hatched_at&&!r.review&&!old,seen:!!r.hatched_at&&!!r.review||old};
      });
      return res.status(200).json({ok:true,available:true,items,waiting:items.filter(i=>i.waiting).length,undecided:items.filter(i=>i.choice==='mystery'&&!i.review&&!i.seen).length});
    }catch(error){return auth.sendError(res,error);}
  };
}

module.exports={SCHEMA,MIGRATE,PETS,CUSTOM,CUSTOM_HASHED,CHOICES,NEED_DAYS,HOLIDAYS,openNow,petAllowed,openFor,tally,gradePoems,createPet,createWishes,...createPet(),wishes:createWishes()};
