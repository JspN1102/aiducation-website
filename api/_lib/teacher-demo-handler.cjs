'use strict';
const auth=require('./school-auth.cjs');
const data=require('./teacher-data.cjs');
const research=require('./research-store.cjs');
const demo=require('./teacher-demo-data.cjs');
const analysis=require('./teacher-analysis.cjs');
// 試用帳號 (trial accounts, role student) may open this synthetic backend as a
// stand-in teacher. Only these demo routes see them as a teacher; every real
// teacher route still refuses them, and they get trialRoster's made-up names.
async function demoActor(req,{roles,...options}={}){
  const actor=await auth.requireActor(req,{...options,roles:['teacher','student'],learningEpoch:false});
  if(!actor)return actor;
  if(auth.trialAccount(actor))return Object.freeze({...actor,role:'teacher',grade:null,cls:null,classNo:null});
  if(actor.role!=='teacher')throw new auth.AuthError(403,'ROLE_FORBIDDEN');
  return actor;
}
const demoAuth={...auth,requireActor:demoActor};
async function demoPeople(req){return (await demoActor(req,{csrf:false}))?.trial===true?demo.trialRoster():auth.listAccounts(req);}
async function loadDemo(req,filters){const scope=data.requireTeacherScope(data.normalizeFilters(filters));return demo.createDemoDataset(scope,{roster:await demoPeople(req)});}
const service=analysis.createService({namespace:analysis.NS+'-demo',loadDataset:loadDemo});
const assistant=require('./teacher-assistant-handler.cjs').createHandler({authModule:demoAuth,analysisModule:service});
const exporter=require('./teacher-export-handler.cjs').createHandler({requireTeacher:req=>demoActor(req,{csrf:true}),loadDataset:loadDemo,getReport:service.getReport});
async function demoData(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 try{
  const actor=await demoActor(req);if(!actor||actor.role!=='teacher')throw new auth.AuthError(403,'ROLE_FORBIDDEN');
  if(req.method!=='GET')return res.status(405).json({ok:false,code:'GET_ONLY'});
  const {kind,...filters}=req.query||{};
  if(kind==='roster'&&!Object.keys(filters).length)return res.status(200).json({demo:true,students:demo.demoRoster(actor.trial===true?demo.trialRoster():await auth.listAccounts(req)),teachers:[]});
  if(kind!=='analytics')return res.status(400).json({ok:false,code:'INVALID_DEMO_REQUEST'});
  data.requireTeacherScope(data.normalizeFilters(filters),actor);
  const dataset=await loadDemo(req,filters);
  return res.status(200).json({...dataset.analytics,demo:true,demoNotice:dataset.demoNotice});
 }catch(error){
  if(error instanceof auth.AuthError)return auth.sendError(res,error);
  if(error instanceof research.ResearchError)return research.sendError(res,error);
  return res.status(error.status||503).json({ok:false,code:error instanceof data.TeacherDataError?error.code:'DEMO_UNAVAILABLE'});
 }
}
module.exports={assistant,exporter,demoData};
