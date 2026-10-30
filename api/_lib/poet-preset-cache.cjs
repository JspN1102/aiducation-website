'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {getPoem}=require('./poems.js');
const {poetSystemPrompt,POET_PROMPT_VERSION}=require('./poet-prompt.cjs');
const MAX_BYTES=32*1024;
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
const catalogue=()=>import('../../maanshan/poet-presets.mjs');
const GROUNDED_PRESETS={
  'p1.call':'本題問真實白鵝的叫聲，用小學生容易理解的「嘎嘎」模仿。不要把詩中的「鵝鵝鵝」說成叫聲的擬聲詞，詩的第一句是呼喚或讚歎白鵝。直接說一至兩句。',
  'p1.read':'本題只需答「好，我們一起讀：鵝，鵝，鵝。」不解釋、不說這三字是白鵝發出的叫聲、不添加後續问题。',
  'p2.friend':'已確定的答覆只有：汪倫是李白的朋友，李白將要乘船離開時，他在岸上踏歌送別。「踏歌」是一邊唱歌一邊用腳打節拍。不能添加他的職業、常釀酒、酒樓、官職、家世或相識經過。用兩句容易聽懂的話。',
  'p2.boat':'本題只需答「我坐小船離開」，可接詩中「李白乘舟將欲行」。不要憑空補上船是否有人划、划得多慢、波紋或其他未提供情節。',
  'p3.sides':'準確說明：山本身沒有變，是人站的位置不同；從正面看像連綿山嶺，從側面看像高高山峰。兩三短句，不用「變成」「變臉」「變形」描寫山。',
  'p3.view':'準確說明：看到連綿的山嶺和高高的山峰；從不同位置看，同一座山的樣子不同，山本身沒有改變。不要使用「變成」「變臉」「變形」，不自行加雲霧等原詩未交代細節。最多三個短句。',
  'p4.other-poems':'直接選王安石《梅花》前兩句「牆角數枝梅，凌寒獨自開」並說作者是聊天角色自己。寒冷中梅花仍開放，可寫其堅強；不要聲稱寒冬所有其他花都凋謝，也不要先列分類反問。約八十字。',
  'p5.farming':'本題只用兩句答清農事：「晨興」是清早起來，「理荒穢」是清除豆田的雜草。接上「草盛豆苗稀」所寫的野草茂盛、豆苗稀疏即可。不要添加豆苗幼小、長得慢、蹲下、彎腰、一株一株用手拔等未交代動作；後文扛着鋤頭，不能把除草工具改成只靠手拔。不需談土壤或養分等擴展。',
  'p6.rain':'酥指酥油，「潤如酥」借其細膩潤澤寫早春小雨。只說春雨細細、帶來潤澤，不描寫街道濕滑或酥油黏不黏、膩不膩、摸起來滑等原詩沒有表達的觸覺；不要讓學生塗抹酥油。兩三句約八十字。',
  'p6.other-poems':'可選柳宗元《江雪》，引用四句原文後簡單解釋雪天寂靜和一位老翁獨自釣魚。老翁釣的是魚，不是雪；「人蹤」指人的蹤跡，不能斷言所有腳印被抹去。不需補作者生平或心境病因。引用加說明總計約一百字。',
  'p7.read':'本題只需答「好，我們一起讀：一片兩片三四片。」不解釋、不添加後續問題。',
  'p7.where':'雪花飛進梅花叢裏，一下子都看不見了。材料沒有說明為甚麼不見，可請學生看看梅花的顏色猜一猜，不要講成唯一答案。兩三短句。',
  'p8.call':'公雞在清早天亮時啼叫報曉，其他時候不隨便亂叫；牠一叫，天就亮了。不要說公雞整天都在叫。兩三短句。',
  'p9.cry':'「泣」是把豆子當成人來寫：豆在鍋裏被豆萁燒的火煎熬，好像在哭。可說豆和豆萁本來長在同一條根上，像兄弟姊妹一樣，要和睦相處。不要細述七步作詩的故事或殺害情節，不追問學生家事。兩三短句。',
  'p9.stalks':'豆萁是豆子成熟後曬乾的豆梗，可以當柴燒火煮豆。兩句。',
  'p10.window-view':'依詩句回答：近處兩隻黃鸝在翠綠的柳樹上鳴叫，一行白鷺飛上青天，從窗口遠望西嶺終年不化的積雪，門前江上停泊着要開往東吳的船。「千秋雪」是終年積雪，不要說是哪一座山。語氣閒適愉快。約一百字。',
  'p11.try-shoes':'先說明這是寓言，不是真實發生的事。鄭人寧願相信量好的尺寸，也不相信自己的腳；量尺寸本身沒有錯，可笑的是不肯變通。不要展開法家理論。約八十字。',
  'p12.flower-path':'「緣」是因為。這兩句互文見義：長滿花的小路不曾因為客人來而打掃，簡陋的蓬門也不曾為客人打開，今天卻為崔明府掃路開門，表示詩人很少待客、特別歡迎這位客人。不要斷定崔明府是誰的親戚。約八十字。',
  'p13.birds':'醒來時聽到到處都是小鳥在叫，「啼鳥」就是啼叫的鳥兒。不要說出是哪一種鳥，也不要添加起床、開窗等原詩沒有的動作。兩三短句。',
  'p13.rain':'昨天夜裏颳風下雨，詩人在睡夢中聽到風聲雨聲；早上醒來，想到不知道有多少花被打落了。不要說花全部落光，也不要說詩人出門看花。兩三短句。',
  'p13.read':'本題只需答「好，我們一起讀：春眠不覺曉，處處聞啼鳥。」不解釋、不添加後續問題。',
  'p14.dragonfly':'蜻蜓早早就站在小荷葉尖尖的角上。「上頭」就是上面。不要說蜻蜓站在荷花上或水面上。兩三短句。',
  'p14.lotus':'「小荷」是剛長出水面、還捲着的嫩荷葉，尖尖的角從水裏露出來；它不是荷花的花苞，不要說成花。可用「像一個尖尖的小角」作比喻。兩三短句。',
  'p14.read':'本題只需答「好，我們一起讀：小荷才露尖尖角，早有蜻蜓立上頭。」不解釋、不添加後續問題。',
  'p15.golden-coat':'金縷衣是用金線織成的漂亮衣服，很貴重。可是詩人說，比起衣服，少年時光更寶貴，要好好珍惜。只說聊天角色是唐代女詩人，不談婚姻、宮廷或身世故事。兩三短句。',
  'p15.flower':'「花開堪折直須折」是一個比喻：花開得正好時就要摘，不要等花謝了只折到空枝。意思是好時光要好好把握，趁年少多學習、多做有意義的事；不是叫學生真的去摘花。兩三短句。',
  'p15.read':'本題只需答「好，我們一起讀：勸君莫惜金縷衣，勸君惜取少年時。」不解釋、不添加後續問題。',
  'p16.night-scene':'依詩句回答：月亮落下，烏鴉啼叫，寒霜好像佈滿天空；江邊的楓樹和漁船上的燈火，陪着睡不着的自己；半夜，蘇州城外寒山寺的鐘聲傳到客船上。不要斷言自己睡不着的具體原因，例如考試失利，只說心中有旅途的愁緒。約八十字。',
  'p16.other-poems':'可選李白《靜夜思》，引用四句原文，說明同樣是夜晚在外、看到月光而想家，作者是李白，不是聊天角色自己。不要聲稱與李白認識。引用加說明總計約一百字。',
  'p17.limestone':'石灰石要經過千錘萬擊、烈火焚燒，粉骨碎身也不怕，最後留下潔白的石灰；詩人借它說自己不怕艱難、要做清清白白的人。這首詩是他十六歲時寫的。不要講他後來被誣陷殺害的經過。約一百字。',
  'p17.other-poems':'可選鄭燮《竹石》，引用「咬定青山不放鬆，立根原在破巖中。千磨萬擊還堅勁，任爾東西南北風」四句，說明竹子扎根石縫、經得起風吹，和石灰一樣堅強，作者是清代鄭燮，不是聊天角色自己。不要聲稱與鄭燮認識。引用加說明總計約一百字。',
  'p18.slow-horse':'「騏驥一躍，不能十步；駑馬十駕，功在不舍。」好馬跳一下也跳不了十步；慢的馬連續拉車走十天，也能走得很遠，成功在於不停下來。學習也是一點一點積累、堅持下去。不要把駑馬說成懶惰的馬。約一百字。',
  'p18.other-poems':'可選《勸學》開頭的「青，取之於藍，而青於藍；冰，水為之，而寒於水」，說明青色從藍草中提煉，卻比藍草更青；冰由水變成，卻比水更冷，比喻學習能讓人超越原來的自己。這也是聊天角色自己的話，可說「我在《勸學》開頭也寫過」。「藍」是可以做染料的藍草。約一百字。',
  'p19.noon':'在中午太陽最猛烈的時候，農民還在田裏給禾苗鋤草，汗水一滴一滴落進泥土裏。不要說農民整天都不休息，也不要描寫原詩沒有的天氣細節。兩三短句。',
  'p19.rice':'米飯是農民辛辛苦苦種出來的：要種禾苗、鋤草、澆水，等稻子成熟再收割，才變成碗裏的米飯。所以每一粒米都要珍惜。不要批評學生浪費。兩三短句。',
  'p19.read':'本題只需答「好，我們一起讀：誰知盤中飧，粒粒皆辛苦。」不解釋、不添加後續問題。',
  'p20.sew':'媽媽拿着針線，在給快要出遠門的孩子縫衣服。不要說媽媽在做飯或洗衣服，也不要追問學生的家事。兩三短句。',
  'p20.why-sew':'孩子快要出遠門，媽媽怕耽誤了出門的日子，心裏更怕孩子很久才回家，所以一針一線縫得密密的，把關心都縫進衣服裏。不要說孩子去做官、考試或打仗等原詩沒有交代的事，不追問學生家事。兩三短句。',
  'p20.thanks':'「寸草心」是小草一樣的心意，「三春暉」是春天的陽光，比喻媽媽的愛很大，孩子很難報答得完。可以說說聽媽媽的話、幫忙做家務、說一聲謝謝等容易做到的小事。不要假設學生和媽媽同住，不追問家事。兩三短句。',
  'p21.season':'是初冬時節：荷葉已經枯萎，菊花也謝了，只剩下不怕霜凍的枝幹；橙子黃了，橘子還綠着。不要說是秋天下雪。兩三短句。',
  'p21.oranges':'橙子是黃色的，橘子還帶着綠色，所以說「橙黃橘綠」，這是一年中好看的風景。兩句。',
  'p21.friend':'劉景文名叫劉季孫，我在杭州做官時，他也在杭州做官；我們常一起寫詩，我很看重他，稱他是「慷慨奇士」。這首詩是初冬時送給他的，用橙黃橘綠的好景鼓勵他。不要添加他的家世、年齡或其他未提供的細節。兩三短句。',
  'p22.plum-forest':'曹操帶兵行軍，找不到有水的路，士兵都十分口渴；他便說前面有一大片梅林，梅子又甜又酸可以解渴。士兵一想到酸梅，口裏就流出口水，趁着這股勁走到了前面有水源的地方。這是《世說新語》記下的故事，聊天角色是編書的劉義慶，不是曹操本人；可以說曹操急中生智，但真正解決口渴的是找到水源。不要說士兵吃到了梅子。約一百字。',
  'p22.other-poems':'聊天角色劉義慶以和門客編成《世說新語》聞名，可選書中〈言語〉篇謝道韞詠雪的故事：謝安問「白雪紛紛何所似」，侄兒說「撒鹽空中差可擬」，謝道韞說「未若柳絮因風起」，大家稱讚她比得更美。說明這是書中記下的前代故事，聊天角色沒有親眼見過他們。約一百字。',
  'p22.new-poem':'聊天角色劉義慶不是曹操，以編《世說新語》聞名。創作時明說是這次新寫的，可以把望梅止渴寫成簡單的小詩或小故事。',
  'p23.river':'許多條河流都向東流進大海，甚麼時候會再流回西邊呢？不會的。這是比喻時間像流水，一去不回，所以要珍惜時光，年輕時努力。聊天角色是唱這首樂府民歌的無名歌者，不要編造姓名或生平。約一百字。',
  'p23.other-poems':'可選漢樂府《江南》開頭「江南可採蓮，蓮葉何田田，魚戲蓮葉間」三句，說明這也是漢代的樂府民歌，寫江南採蓮時魚兒在蓮葉間游玩，同樣沒有留下作者名字。不要編造作者或聊天角色的姓名。引用加說明總計約一百字。',
  'p23.new-poem':'聊天角色是唱樂府民歌的無名歌者。創作時明說是這次新寫的，可用樂府民歌簡單、重複、好唱的風格；不要編造自己的姓名。',
  'p24.three-arrivals':'「三到」是心到、眼到、口到：心要專注，眼睛看清楚，嘴巴讀出聲來。三到之中，心到最要緊；心到了，眼睛和嘴巴自然也會到。可以舉讀書時不分心的小例子。約一百字。',
  'p24.other-poems':'可選聊天角色自己的《觀書有感》（其一）：「半畝方塘一鑑開，天光雲影共徘徊。問渠那得清如許？為有源頭活水來。」說明池塘清澈是因為有源頭活水，就像讀書不斷學新知識，心裏就會明白清楚。引用加說明總計約一百字。'
};
function modelConfig(env=process.env){
  const model=String(env.POET_PRESET_MODEL||env.TEACHER_AI_MODEL||'deepseek-v4-pro').trim();
  const key=env.GPT_API_KEY,base=env.GPT_API_BASE;
  if(!/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,79}$/.test(model)||!key||!base)throw new Error('PRESET_AI_NOT_CONFIGURED');
  const url=new URL(base);
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw new Error('PRESET_AI_NOT_CONFIGURED');
  let pathname=url.pathname.replace(/\/+$/,'');
  if(!pathname.endsWith('/chat/completions'))pathname+=(pathname.endsWith('/v1')?'':'/v1')+'/chat/completions';
  url.pathname=pathname;
  return {model,key,url:url.href};
}
function preparedMessages(poem,preset,grade){
  const independent='這是一個學生主動點選的獨立開場問題。直接回應這個問題，不假設任何先前對話、學生姓名或個人經歷。答案要具體、簡短、適合本年級。若請一起寫新詩，先明說「我們現在一起新寫幾句」，給出這次新作，不冒充傳世原作；若聊別的詩，直接選一首確定作者及原文的真實作品，簡短聊起，不只反問想聊甚麼。';
  return [{role:'system',content:poetSystemPrompt(poem,grade)+'\n\n'+independent+(GROUNDED_PRESETS[preset.id]?'\n'+GROUNDED_PRESETS[preset.id]:'')},{role:'user',content:preset.question}];
}
function descriptor(poem,preset,grade,config){
  const messages=preparedMessages(poem,preset,grade);
  const identity={schemaVersion:1,poemId:poem.id,grade,presetId:preset.id,presetVersion:preset.version,
    promptVersion:POET_PROMPT_VERSION,question:preset.question,model:config.model,provider:config.url,
    contentChecksum:digest(JSON.stringify(messages))};
  return {...identity,key:digest(JSON.stringify(identity)),messages};
}
function filename(directory,key){
  if(typeof directory!=='string'||!path.isAbsolute(directory)||!/^[a-f0-9]{64}$/.test(key))throw new Error('PRESET_CACHE_NOT_CONFIGURED');
  return path.join(directory,key+'.json');
}
function validReply(reply){return typeof reply==='string'&&reply.trim().length>=2&&reply.length<=4000&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(reply);}
function validRecord(record,expected){
  const {messages,...identity}=expected;
  return record&&Object.keys(identity).every(key=>record[key]===identity[key])&&validReply(record.reply)&&
    record.reply===record.reply.trim()&&record.replyChecksum===digest(record.reply)&&record.responseModel===expected.model&&
    typeof record.createdAt==='string'&&Number.isFinite(Date.parse(record.createdAt));
}
async function readPrepared(expected,{directory=process.env.POET_PRESET_CACHE_DIR}={}){
  if(!directory)return null;
  try{
    const target=filename(directory,expected.key),info=await fs.lstat(target);
    if(!info.isFile()||info.isSymbolicLink()||info.size>MAX_BYTES)return null;
    const bytes=await fs.readFile(target);if(bytes.length>MAX_BYTES)return null;
    const record=JSON.parse(bytes.toString('utf8'));
    return validRecord(record,expected)?record:null;
  }catch{return null;}
}
async function storePrepared(expected,generated,{directory=process.env.POET_PRESET_CACHE_DIR,now=Date.now}={}){
  const {messages,...identity}=expected;
  const record={...identity,reply:generated.reply,replyChecksum:digest(generated.reply),responseModel:generated.responseModel,
    createdAt:new Date(now()).toISOString()};
  if(!validRecord(record,expected))throw new Error('PRESET_INVALID_RESPONSE');
  const target=filename(directory,expected.key),bytes=JSON.stringify(record);
  if(Buffer.byteLength(bytes)>MAX_BYTES)throw new Error('PRESET_RECORD_TOO_LARGE');
  await fs.mkdir(directory,{recursive:true,mode:0o700});
  const info=await fs.lstat(directory);if(!info.isDirectory()||info.isSymbolicLink())throw new Error('PRESET_CACHE_DIRECTORY_INVALID');
  const temporary=target+'.'+crypto.randomUUID()+'.tmp';
  try{await fs.writeFile(temporary,bytes,{flag:'wx',mode:0o600});await fs.rename(temporary,target);}
  finally{await fs.unlink(temporary).catch(()=>{});}
  return record;
}
// An arbitrary client flag cannot change the catalogue or the stored question.
// Typed follow-ups keep their history, even if their text matches a starter.
async function matchRequest(body,poem,grade){
  const {matchPoetPreset,POET_PRESET_VERSION}=await catalogue();
  const last=body?.messages?.at(-1);
  if(last?.role!=='user'||grade!==poem.grade)return null;
  const preset=matchPoetPreset(poem.id,last.content);if(!preset)return null;
  if(body.presetId!==undefined||body.presetVersion!==undefined){
    return body.presetId===preset.id&&body.presetVersion===POET_PRESET_VERSION?preset:null;
  }
  return body.messages.length===1&&!preset.explicitOnly?preset:null;
}
async function lookup(body,poem,grade,{env=process.env}={}){
  if(!env.POET_PRESET_CACHE_DIR)return null;
  try{
    const preset=await matchRequest(body,poem,grade);if(!preset)return null;
    const config=modelConfig(env),expected=descriptor(poem,preset,grade,config);
    return await readPrepared(expected,{directory:env.POET_PRESET_CACHE_DIR});
  }catch{return null;}
}
async function listPrepared({env=process.env,poemId}={}){
  const config=modelConfig(env),{POET_PRESETS}=await catalogue();
  // Presets whose poem is not in this build's catalogue are skipped, not fatal.
  return POET_PRESETS.filter(preset=>(poemId===undefined||preset.poemId===poemId)&&getPoem(preset.poemId,null)).map(preset=>{
    const poem=getPoem(preset.poemId,null);return descriptor(poem,preset,poem.grade,config);
  });
}
async function generatePrepared(expected,{env=process.env,fetchImpl=globalThis.fetch,timeoutMs=180000}={}){
  const config=modelConfig(env);if(config.model!==expected.model||config.url!==expected.provider)throw new Error('PRESET_CONFIGURATION_CHANGED');
  const response=await fetchImpl(config.url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+config.key},
    body:JSON.stringify({model:config.model,messages:expected.messages,max_tokens:expected.grade<=3?1000:1800,temperature:0.5,stream:false,thinking:{type:'disabled'}}),signal:AbortSignal.timeout(timeoutMs)});
  if(!response.ok){await response.body?.cancel().catch(()=>{});throw new Error('PRESET_PROVIDER_HTTP_'+response.status);}
  const reader=response.body?.getReader();if(!reader)throw new Error('PRESET_EMPTY_RESPONSE');
  const chunks=[];let size=0;
  try{for(;;){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>128*1024)throw new Error('PRESET_RESPONSE_TOO_LARGE');chunks.push(Buffer.from(part.value));}}
  catch(error){await reader.cancel().catch(()=>{});throw error;}
  const data=JSON.parse(Buffer.concat(chunks).toString('utf8')),choice=data.choices?.[0],reply=choice?.message?.content?.trim();
  if(data.model!==expected.model||choice?.finish_reason!=='stop'||!validReply(reply))throw new Error('PRESET_INVALID_RESPONSE');
  return {reply,responseModel:data.model};
}
module.exports={MAX_BYTES,modelConfig,descriptor,preparedMessages,validRecord,readPrepared,storePrepared,matchRequest,lookup,listPrepared,generatePrepared};
