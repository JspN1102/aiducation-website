'use strict';
// Run with node --test server/ease-gateway.test.cjs. No listener, school
// account, provider, persisted secret or network access is needed.
const {test, before, after, beforeEach, afterEach, mock} = require('node:test');
const assert = require('node:assert/strict');
const {randomBytes} = require('node:crypto');
const {Socket} = require('node:net');
const {Writable} = require('node:stream');

const host='easefund.aiducation.asia';
const origin='https://'+host;
const school='https://mandarin.aiducation.asia';
const auth='/api/school-auth/';
const teacher='/api/teacher-tools/?tool=demo-data&kind=';
const guest={enabled:true,authenticated:false};
const token=()=>randomBytes(32).toString('base64url');
const login={action:'login',login:'molly',password:'local-qa-only',termsAccepted:true,termsVersion:'ease-2026-12-24'};
const previousKey=process.env.EASE_SESSION_KEY;
let handle, sid, csrf, staff, pending, calls, unexpected;

before(()=>{
  // Install both guards before loading the application or any of its dependencies.
  mock.method(Socket.prototype,'connect',()=>{
    unexpected.push('outgoing socket');
    throw new Error('Network disabled');
  });
  mock.method(globalThis,'fetch',async(url,options)=>{
    const {method,headers,body,redirect,cache}=options;
    calls.push({url,method,headers:new Headers(headers),body:body?JSON.parse(body):null,redirect,cache});
    const fixture=pending.shift();
    if(!fixture){
      unexpected.push('unplanned fetch');
      throw new Error('No response fixture');
    }
    if(fixture instanceof Error)throw fixture;
    return fixture;
  });
  handle=require('../api/_lib/ease-gateway.cjs');
});
after(()=>{
  mock.restoreAll();
  if(previousKey===undefined)delete process.env.EASE_SESSION_KEY;
  else process.env.EASE_SESSION_KEY=previousKey;
});
beforeEach(()=>{
  process.env.EASE_SESSION_KEY=token();
  sid=token();
  csrf=token();
  staff={enabled:true,authenticated:true,csrfToken:csrf,
    user:{role:'teacher',login:'molly',id:'t_upstream_fixture',displayName:'Private fixture',siteAdmin:true}};
  pending=[];
  calls=[];
  unexpected=[];
});
afterEach(()=>{
  assert.deepEqual(unexpected,[]);
  assert.equal(pending.length,0,'an expected mock response was not consumed');
  for(const entry of calls){
    assert.equal(new URL(entry.url).origin,school);
    assert.equal(entry.redirect,'manual');
    assert.equal(entry.cache,'no-store');
  }
});

function accepted(data=staff){
  return Response.json(data,{headers:{'set-cookie':'__Host-maanshan_session='+sid+'; Path=/; Secure; HttpOnly'}});
}
async function request(path,{session,method,body,headers={},query,site=host}={}){
  const req={
    method:method||(body===undefined?'GET':'POST'),url:path,body,query,
    headers:{
      host:site,...(body===undefined?{}:{origin:'https://'+site,'content-type':'application/json; charset=utf-8'}),
      ...(session?{cookie:session.cookie,'x-csrf-token':session.form}:{}),...headers
    }
  };
  const chunks=[];
  const res=new Writable({write(chunk,encoding,next){this.headersSent=true;chunks.push(Buffer.from(chunk));next();}});
  res.setHeader=(name,value)=>res.headers[name.toLowerCase()]=value;
  res.headers={};
  res.statusCode=200;
  await handle(req,res);
  assert.ok(res.writableEnded,'gateway did not end its response');
  assert.equal(res.headers['cache-control'],'private, no-store');
  assert.equal(res.headers['x-content-type-options'],'nosniff');
  const bytes=Buffer.concat(chunks),text=bytes.toString('utf8');
  const json=res.headers['content-type']?.includes('application/json')?JSON.parse(text):null;
  return {status:res.statusCode,headers:res.headers,json,text,bytes};
}
function failed(result,status,code){
  assert.equal(result.status,status);
  assert.deepEqual(result.json,{code,error:code});
}
function cleared(result){
  assert.match(result.headers['set-cookie'],/^__Host-ease_session=; Path=\/; Max-Age=0; Secure; HttpOnly; SameSite=Lax$/);
}
async function signIn(body=login){
  pending.push(accepted());
  const result=await request(auth,{body});
  assert.equal(result.status,200);
  const value=result.headers['set-cookie'];
  assert.match(value,/^__Host-ease_session=[^;]+; Path=\/; Max-Age=14400; Secure; HttpOnly; SameSite=Lax$/);
  const {csrfToken:form,user}=result.json;
  assert.match(form,/^[\w-]{43}$/);
  assert.notEqual(form,csrf);
  for(const hidden of [sid,csrf,staff.user.id,staff.user.displayName,login.password]){
    assert.ok(!result.text.includes(hidden)&&!value.includes(hidden),'upstream data should stay private');
  }
  assert.equal(result.json.authenticated,true);
  assert.equal(result.json.learningEpoch,'initial');
  assert.equal(user.role,'teacher');assert.equal(user.login,'molly');
  assert.equal(user.siteAdmin,false);assert.equal(user.researchEnabled,false);
  assert.equal(user.readingLog,false);assert.equal(user.isTest,true);assert.equal(user.trial,true);
  return {cookie:value.split(';')[0],form,result};
}
function schoolCall(entry,route,{method='POST',search=''}={}){
  assert.equal(entry.url,school+'/api/'+route+'/'+search);
  assert.equal(entry.method,method);
  assert.equal(entry.headers.get('cookie'),'__Host-maanshan_session='+sid);
  if(method==='POST'){
    assert.equal(entry.headers.get('origin'),school);
    assert.equal(entry.headers.get('x-csrf-token'),csrf);
    assert.equal(entry.headers.get('content-type'),'application/json');
  }
}

test('guest status and idempotent logout are local; learning and teacher data require login',async()=>{
  for(const options of [{},{body:{action:'logout'}}]){
    const r=await request(auth,options);
    assert.equal(r.status,200);assert.deepEqual(r.json,guest);
  }
  failed(await request(teacher+'roster'),401,'AUTH_REQUIRED');
  failed(await request('/api/soe/',{body:{text:'demo'}}),401,'AUTH_REQUIRED');
  failed(await request('/api/admin/'),404,'NOT_FOUND');
  assert.equal(calls.length,0);
});
test('login requires current terms, the designated demo teacher and a JSON request from this site',async()=>{
  const cases=[
    [{body:{...login,termsAccepted:false}},400,'TERMS_REQUIRED'],
    [{body:{...login,termsVersion:'previous'}},400,'TERMS_VERSION_CHANGED'],
    [{body:{...login,login:'another-teacher'}},401,'INVALID_CREDENTIALS'],
    [{body:{...login,password:''}},401,'INVALID_CREDENTIALS'],
    [{body:login,headers:{origin:'https://example.invalid'}},403,'ORIGIN_REJECTED'],
    [{body:login,headers:{'sec-fetch-site':'cross-site'}},403,'ORIGIN_REJECTED'],
    [{body:login,headers:{'content-type':'text/plain'}},400,'INVALID_REQUEST'],
    [{body:login,site:'example.invalid'},403,'ORIGIN_REJECTED'],
    [{method:'PUT'},405,'METHOD_NOT_ALLOWED']
  ];
  for(const [options,status,code] of cases)failed(await request(auth,options),status,code);
  assert.equal(calls.length,0);
});
test('the demo signs in only Molly, presents a separate identity and refreshes upstream status',async()=>{
  const session=await signIn({...login,login:' Molly '});
  const [entry]=calls;
  assert.equal(entry.url,school+auth);
  assert.equal(entry.method,'POST');assert.equal(entry.headers.get('origin'),school);
  assert.equal(entry.headers.get('cookie'),null);
  assert.deepEqual(entry.body,{...login,termsVersion:'2026-09-30-v3'});
  pending.push(Response.json(staff));
  const status=await request(auth,{session});
  assert.equal(status.status,200);assert.deepEqual(status.json,session.result.json);
  schoolCall(calls[1],'school-auth',{method:'GET'});
});
test('login requires an active teacher profile, matching account and complete upstream response',async()=>{
  const cases=[
    accepted({...staff,user:{...staff.user,role:'student'}}),
    accepted({...staff,user:{...staff.user,login:'another-teacher'}}),
    accepted({...staff,enabled:false}),
    accepted({...staff,authenticated:false}),
    accepted({...staff,csrfToken:null}),
    Response.json(staff),
    Response.json({}, {status:503})
  ];
  for(const fixture of cases){
    pending.push(fixture);
    const r=await request(auth,{body:login});
    failed(r,503,'AUTH_UNAVAILABLE');
    assert.equal(r.headers['set-cookie'],undefined);
  }
});
test('login propagates refusal and bounded retry time; upstream errors are redacted',async()=>{
  pending.push(Response.json({}, {status:401}));
  failed(await request(auth,{body:login}),401,'INVALID_CREDENTIALS');
  for(const [sent,expected] of [['20','20'],['4000','900']]){
    pending.push(Response.json({}, {status:429,headers:{'retry-after':sent}}));
    const result=await request(auth,{body:login});
    failed(result,429,'RATE_LIMITED');assert.equal(result.headers['retry-after'],expected);
  }
  pending.push(new Error('fixture unavailable'));
  failed(await request(auth,{body:login}),503,'SERVICE_UNAVAILABLE');
});
test('an expired four-hour session is a guest without contacting the upstream service',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.now()});
  const session=await signIn();
  t.mock.timers.tick(4*3600*1000+1000);
  assert.deepEqual((await request(auth,{session})).json,guest);
  failed(await request(teacher+'roster',{session}),401,'AUTH_REQUIRED');
  assert.equal(calls.length,1);
});
test('status clears locally when the upstream session is revoked or its CSRF state changes',async()=>{
  for(const state of [guest,{...staff,csrfToken:token()}]){
    const session=await signIn();
    pending.push(Response.json(state));
    const r=await request(auth,{session});
    assert.equal(r.status,200);assert.deepEqual(r.json,guest);cleared(r);
  }
});
test('CSRF protects both learning and logout, which clears the local session even on a service outage',async()=>{
  const session=await signIn();
  for(const form of [undefined,token()]){
    const headers={'x-csrf-token':form};
    failed(await request(auth,{session,body:{action:'logout'},headers}),403,'CSRF_REJECTED');
    failed(await request('/api/tts/',{session,body:{text:'月'},headers}),403,'CSRF_REJECTED');
  }
  assert.equal(calls.length,1);
  for(const fixture of [Response.json(guest),new Error('offline')]){
    const active=fixture instanceof Error?await signIn():session;
    pending.push(fixture);
    const r=await request(auth,{session:active,body:{action:'logout'}});
    assert.deepEqual(r.json,guest);cleared(r);
    schoolCall(calls.at(-1),'school-auth');
    assert.deepEqual(calls.at(-1).body,{action:'logout'});
  }
});

test('teacher roster, class and individual drill-downs use only synthetic data, including rewritten routes',async()=>{
  const session=await signIn();
  const roster=await request('/api/ease?__ease_route=teacher-tools&tool=demo-data&kind=roster',{session});
  assert.equal(roster.status,200);
  assert.ok(roster.json.demo);assert.deepEqual(roster.json.teachers,[]);
  assert.equal(roster.json.students.length,775);
  assert.ok(roster.json.students.every(s=>s.demo&&s.researchId.startsWith('r_demo_')));
  const analytics=teacher+'analytics&grade=4&poemId=4&attempt=best&cls=A';
  const data=(await request(analytics,{session,query:{__ease_route:'teacher-tools'}})).json;
  assert.ok(data.demo);assert.equal(data.source,'synthetic_demo');
  assert.ok(data.students.length>0&&data.students.length<=25);
  assert.ok(data.students.every(row=>row.grade===4&&row.cls==='A'&&row.researchId.startsWith('r_demo_')));
  const pupil=data.students[0];
  const detail=(await request(analytics+'&student='+pupil.researchId,{session})).json;
  assert.deepEqual(detail.students,[pupil]);
  assert.deepEqual(data.studentDetails[pupil.researchId].readingCharacterAnalysis,detail.readingCharacterAnalysis);
  failed(await request(analytics+'&cls=B',{session}),400,'INVALID_REQUEST');
  failed(await request(analytics.replace('grade=4','grade=1'),{session}),400,'INVALID_DEMO_QUERY');
  failed(await request(teacher+'roster',{session,body:{}}),400,'INVALID_REQUEST');
  assert.equal(calls.length,1,'no school data is fetched to render the teacher dashboard');
});
test('learning requests use the upstream identity, exclude school tracking fields and stream JSON results',async()=>{
  const session=await signIn();
  const content={text:'明月',poemId:4};
  const meta={actorId:'demo',studentId:'demo',userId:'demo',researchContext:{mode:'standard'},learningEpoch:'initial',researchId:'demo'};
  for(const route of ['soe','tts','speech-to-text','handwriting','maanshan-chat','maanshan-report']){
    const expected={ok:true,route};
    pending.push(Response.json(expected,{headers:{'set-cookie':'other=mock; Path=/','x-internal':'mock'}}));
    const r=await request('/api/'+route+'/',{session,body:{...content,...meta}});
    assert.equal(r.status,200);assert.deepEqual(r.json,expected);
    assert.equal(r.headers['set-cookie'],undefined);
    assert.equal(r.headers['x-internal'],undefined);
    const entry=calls.at(-1);
    schoolCall(entry,route);
    assert.deepEqual(entry.body,content);
    assert.equal(entry.headers.get('accept'),'application/json');
  }
});
test('chat passes through UTF-8 SSE events and requests an event stream',async()=>{
  const session=await signIn();
  const events='event: delta\ndata: {"text":"明月"}\n\ndata: [DONE]\n\n';
  const bytes=Buffer.from(events);
  const offset=bytes.indexOf('明')+1;
  const stream=new ReadableStream({start(controller){
    controller.enqueue(bytes.subarray(0,offset));
    controller.enqueue(bytes.subarray(offset));
    controller.close();
  }});
  pending.push(new Response(stream,{headers:{'Content-Type':'text/event-stream; charset=utf-8'}}));
  const r=await request('/api/maanshan-chat/',{session,body:{stream:true,text:'fixture'}});
  assert.equal(r.status,200);
  assert.equal(r.text,events);assert.equal(r.headers['content-type'],'text/event-stream; charset=utf-8');
  assert.equal(calls.at(-1).headers.get('accept'),'text/event-stream');
  schoolCall(calls.at(-1),'maanshan-chat');
});
test('signed TTS GET carries the two opaque parameters and allows only the matching storage object',async()=>{
  const session=await signIn();
  const key=randomBytes(32).toString('hex'),sig=randomBytes(32).toString('hex');
  const search='?key='+key+'&sig='+sig;
  const path='/api/tts/'+search;
  const location='https://fixture.cos.ap-hongkong.myqcloud.com/tts/v1/'+key+'.wav';
  for(const status of [302,307]){
    pending.push(new Response(null,{status,headers:{location}}));
    const r=await request(path,{session});
    assert.equal(r.status,302);assert.equal(r.headers.location,location);
    schoolCall(calls.at(-1),'tts',{method:'GET',search});
  }
  for(const url of [location.replace(key,sig),location.replace('myqcloud.com','example.invalid')]){
    pending.push(new Response(null,{status:302,headers:{location:url}}));
    const r=await request(path,{session});
    failed(r,502,'AUDIO_UNAVAILABLE');assert.equal(r.headers.location,undefined);
  }
  const sample=Buffer.from('synthetic binary fixture');
  pending.push(new Response(sample,{headers:{'content-type':'application/octet-stream'}}));
  const bytes=await request(path,{session});
  assert.deepEqual(bytes.bytes,sample);
  failed(await request('/api/tts/?key='+key,{session}),400,'INVALID_REQUEST');
  failed(await request(path,{session,body:{text:'demo'}}),400,'INVALID_REQUEST');
});
test('learning handles rate limits, non-API errors and revoked access without forwarding origin cookies',async()=>{
  const session=await signIn();
  const path='/api/soe/',options={session,body:{poemId:4}};
  pending.push(Response.json({code:'RATE_LIMITED'},{status:429,headers:{'retry-after':'14'}}));
  const throttled=await request(path,options);
  assert.equal(throttled.status,429);assert.equal(throttled.headers['retry-after'],'14');
  pending.push(new Response('<html>upstream error</html>',{status:502,headers:{'content-type':'text/html'}}));
  failed(await request(path,options),502,'LEARNING_UNAVAILABLE');
  pending.push(Response.json(guest,{status:401}));
  const revoked=await request(path,options);
  failed(revoked,401,'AUTH_REQUIRED');cleared(revoked);
});
