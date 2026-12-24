'use strict';
// Isolated EASE deployment. The browser sees a synthetic teacher and a separate,
// short-lived encrypted session. No school data or administration routes exist here.
const {randomBytes,timingSafeEqual}=require('node:crypto');
const {Readable}=require('node:stream');
const {pipeline}=require('node:stream/promises');
const {EncryptJWT,jwtDecrypt}=require('jose');
const {getDemoData}=require('./ease-demo.cjs');
const ORIGIN='https://mandarin.aiducation.asia';
const SITES=new Set(['easefund.aiducation.asia','aiducation-easefund.vercel.app']);
const LEARNING=new Set(['soe','tts','speech-to-text','handwriting','maanshan-chat','maanshan-report']);
const LOGIN='school-auth', TEACHER='teacher-tools';
const NAME='__Host-ease_session', LIFETIME=4*3600, VERSION='ease-2026-12-24';
const USER=Object.freeze({id:'t_ee5500000000000000000001',role:'teacher',login:'molly',displayName:'Molly',
  learningScope:'all-grades',trial:true,isTest:true,siteAdmin:false,researchEnabled:false,readingLog:false,
  previewPoems:true,round3Poems:true,round3PoemIds:Array.from({length:12},(_,i)=>i+13)});
const guest={enabled:true,authenticated:false};
const signedIn=s=>({enabled:true,authenticated:true,user:USER,csrfToken:s.form,learningEpoch:'initial'});
function json(res,status,content){
  res.statusCode=status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.end(JSON.stringify(content));
}
const fail=(res,status,code)=>json(res,status,{code,error:code});
function secret(){
  const key=Buffer.from((process.env.EASE_SESSION_KEY||'').trim(),'base64url');
  if(key.length!==32)throw new Error('Missing session configuration');
  return key;
}
const token=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{43}$/.test(v);
function setCookie(res,value){
  res.setHeader('Set-Cookie',NAME+'='+value+'; Path=/; Max-Age='+(value?LIFETIME:0)+'; Secure; HttpOnly; SameSite=Lax');
}
async function session(req,host){
  const parts=(req.headers.cookie||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(NAME+'='));
  if(parts.length!==1)return null;
  const key=secret();
  try {
    const {payload:p}=await jwtDecrypt(parts[0].slice(NAME.length+1),key,{issuer:'easefund',audience:host,
      keyManagementAlgorithms:['dir'],contentEncryptionAlgorithms:['A256GCM'],maxTokenAge:LIFETIME});
    return token(p.form)&&token(p.csrf)&&token(p.sid)&&p.sub===USER.id?p:null;
  } catch {return null;}
}
function school(route,s,body,search=''){
  const headers={accept:route==='maanshan-chat'&&body?.stream?'text/event-stream':'application/json'};
  if(s)headers.cookie='__Host-maanshan_session='+s.sid;
  if(body){
    headers.origin=ORIGIN;
    headers['content-type']='application/json';
    if(s)headers['x-csrf-token']=s.csrf;
  }
  return fetch(ORIGIN+'/api/'+route+'/'+search,{method:body?'POST':'GET',headers,
    body:body?JSON.stringify(body):undefined,redirect:'manual',cache:'no-store',
    signal:AbortSignal.timeout(route===LOGIN?18000:55000)});
}
function allowed(data){
  return data?.authenticated===true&&data.enabled===true&&data.user?.role==='teacher'&&
    data.user.login==='molly'&&token(data.csrfToken);
}
async function signIn(res,host,b){
  if(b.termsAccepted!==true)return fail(res,400,'TERMS_REQUIRED');
  if(b.termsVersion!==VERSION)return fail(res,400,'TERMS_VERSION_CHANGED');
  if(typeof b.login!=='string'||b.login.trim().normalize('NFKC').toLowerCase()!=='molly'||
    typeof b.password!=='string'||!b.password||b.password.length>128)return fail(res,401,'INVALID_CREDENTIALS');
  const key=secret();
  // Only the existing authentication service knows the password. Apply its
  // normal throttling, terms, revocation and account status checks.
  const r=await school(LOGIN,null,{action:'login',login:'molly',password:b.password,
    termsAccepted:true,termsVersion:'2026-09-30-v3'});
  if(r.status===429){
    const seconds=Number(r.headers.get('retry-after'))||900;
    res.setHeader('Retry-After',String(Math.max(1,Math.min(900,seconds))));
    return fail(res,429,'RATE_LIMITED');
  }
  if(r.status===401)return fail(res,401,'INVALID_CREDENTIALS');
  if(!r.ok)return fail(res,503,'AUTH_UNAVAILABLE');
  const data=await r.json();
  const sid=/(?:^|,\s*)__Host-maanshan_session=([a-zA-Z0-9_-]{43})(?:;|$)/.exec(r.headers.get('set-cookie')||'')?.[1];
  if(!allowed(data)||!token(sid))return fail(res,503,'AUTH_UNAVAILABLE');
  const state={form:randomBytes(32).toString('base64url'),sid,csrf:data.csrfToken};
  const sealed=await new EncryptJWT(state).setProtectedHeader({alg:'dir',enc:'A256GCM'}).setIssuedAt()
    .setSubject(USER.id).setAudience(host).setIssuer('easefund')
    .setExpirationTime(Math.floor(Date.now()/1000)+LIFETIME).encrypt(key);
  setCookie(res,sealed);
  return json(res,200,signedIn(state));
}
async function learning(res,route,s,body,params){
  let search='';
  if(!body){
    if(route!=='tts'||params.size!==2||!['key','sig'].every(k=>/^[\da-f]{64}$/.test(params.get(k)||'')))return fail(res,400,'INVALID_REQUEST');
    search='?'+params.toString();
  } else {
    if(params.size)return fail(res,400,'INVALID_REQUEST');
    const clean={...body};
    for(const k of ['actorId','studentId','userId','researchContext','learningEpoch','researchId'])delete clean[k];
    body=clean;
  }
  const r=await school(route,s,body,search);
  if(r.status===401){setCookie(res,'');return fail(res,401,'AUTH_REQUIRED');}
  if(!body&&[302,307].includes(r.status)){
    const location=r.headers.get('location')||'';
    if(!/^https:\/\/[a-z0-9-]+\.cos\.[a-z0-9-]+\.myqcloud\.com\/tts\/[a-z0-9]+\/[a-f0-9]{64}\.wav$/.test(location)||
       !location.endsWith('/'+params.get('key')+'.wav'))return fail(res,502,'AUDIO_UNAVAILABLE');
    res.statusCode=302;res.setHeader('Location',location);return res.end();
  }
  const type=r.headers.get('content-type')||'';
  if(!/^(?:application\/json|text\/event-stream|audio\/[a-z0-9.+-]+|application\/octet-stream)(?:;|$)/i.test(type))
    return fail(res,502,'LEARNING_UNAVAILABLE');
  res.statusCode=r.status;res.setHeader('Content-Type',type);
  if(r.headers.has('retry-after'))res.setHeader('Retry-After',r.headers.get('retry-after'));
  if(!r.body)return res.end();
  await pipeline(Readable.fromWeb(r.body),res);
}
async function dispatch(req,res){
  const host=req.headers.host;
  if(!SITES.has(host))return fail(res,403,'ORIGIN_REJECTED');
  const url=new URL(req.url,'https://'+host);
  const q=url.searchParams, kind=q.getAll('__ease_route');
  if(kind.length>1)return fail(res,400,'INVALID_REQUEST');
  const route=req.query?.__ease_route||kind[0]||url.pathname.match(/^\/api\/([a-z-]+)\/?$/)?.[1];
  q.delete('__ease_route');
  if(!LEARNING.has(route)&&route!==LOGIN&&route!==TEACHER)return fail(res,404,'NOT_FOUND');
  const post=req.method==='POST';
  if(!post&&req.method!=='GET')return fail(res,405,'METHOD_NOT_ALLOWED');
  if(req.headers['sec-fetch-site']==='cross-site'||(post&&req.headers.origin!=='https://'+host))
    return fail(res,403,'ORIGIN_REJECTED');
  const b=post?req.body:null;
  if(post&&(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')||!b||typeof b!=='object'||Array.isArray(b)))return fail(res,400,'INVALID_REQUEST');
  if(route===LOGIN&&q.size)return fail(res,400,'INVALID_REQUEST');
  if(route===LOGIN&&post&&b.action==='login')return signIn(res,host,b);
  const s=await session(req,host);
  if(!s) {
    if(route===LOGIN&&(!post||b.action==='logout'))return json(res,200,guest);
    return fail(res,401,'AUTH_REQUIRED');
  }
  if(post&&(!token(req.headers['x-csrf-token'])||!timingSafeEqual(Buffer.from(req.headers['x-csrf-token']),Buffer.from(s.form))))
    return fail(res,403,'CSRF_REJECTED');
  if(route===LOGIN){
    if(post){
      if(b.action!=='logout')return fail(res,400,'INVALID_REQUEST');
      setCookie(res,'');
      await school(LOGIN,s,{action:'logout'}).catch(()=>null);
      return json(res,200,guest);
    }
    const response=await school(LOGIN,s,null);
    if(!response.ok)return fail(res,503,'AUTH_UNAVAILABLE');
    const data=await response.json();
    if(!allowed(data)||data.csrfToken!==s.csrf){setCookie(res,'');return json(res,200,guest);}
    return json(res,200,signedIn(s));
  }
  if(route===TEACHER){
    if(post||q.size!==new Set(q.keys()).size)return fail(res,400,'INVALID_REQUEST');
    try{return json(res,200,getDemoData(Object.fromEntries(q)));}
    catch{return fail(res,400,'INVALID_DEMO_QUERY');}
  }
  return learning(res,route,s,b,q);
}
module.exports=async function ease(req,res){
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  try{await dispatch(req,res);}
  catch{if(!res.headersSent)fail(res,503,'SERVICE_UNAVAILABLE');else if(!res.writableEnded)res.end();}
};
