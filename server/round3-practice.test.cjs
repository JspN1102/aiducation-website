'use strict';
// Round three (poems 13-24): every poem has 小老師找錯, 讀音小偵探, a challenge bank and words to write,
// with the readings of poems_lines (poems-round3.json). No network, no account data.
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const modules=Promise.all([import('../maanshan/practice-games-data.mjs'),import('../maanshan/challenge-data.mjs'),import('../maanshan/challenge-state.mjs'),import('../maanshan/challenge.mjs')]);
const poems=JSON.parse(fs.readFileSync(path.join(root,'maanshan/poems-round3.json'),'utf8')).poems;
const HAN=/\p{Script=Han}/u;
// Simplified-only characters that must not reach students (accept lists may hold them on purpose).
const SIMPLIFIED=/[这们说时来个为会对过还进远东车长马鱼话让应该实现点种样头认识爱欢乐师学习书读写听见门开发声题鸟风语边钟锤积跃专响诵劝园阳叶伤缝线迟归报枫渔烧击渊龙盘军记黄绿洁净细树处闻]/u;

const readings=poem=>{
 const chars=[],pinyin=[];
 for(const line of poem.lines){chars.push(...Array.from(line.text).filter(c=>HAN.test(c)));pinyin.push(...line.pinyin);}
 return {text:chars.join(''),pinyin};
};
const studentText=value=>{
 const out=[];
 const walk=(v,key)=>{
  if(key==='accept'||key==='audio'||key==='image')return;
  if(typeof v==='string')out.push(v);
  else if(Array.isArray(v))v.forEach(x=>walk(x));
  else if(v&&typeof v==='object')for(const [k,x] of Object.entries(v))walk(x,k);
 };
 walk(value);return out;
};

test('round three has twelve poems, ids 13-24',()=>{
 assert.deepEqual(poems.map(p=>p.id),[13,14,15,16,17,18,19,20,21,22,23,24]);
});

test('小老師找錯 rounds read the poem as poems_lines does',async()=>{
 const [games]=await modules;
 for(const poem of poems){
  const spot=games.PRACTICE_GAMES[poem.slug]?.spot;assert(spot,poem.slug);
  assert.equal(spot.mode,poem.grade<=2?'judge':'find',poem.slug);
  assert(spot.rounds.length>=3,poem.slug);
  const book=readings(poem);
  for(const round of spot.rounds){
   const text=Array.from(round.text).filter(c=>HAN.test(c)).join(''),at=book.text.indexOf(text);
   assert(at>=0,`${poem.slug} ${round.text} is not in the poem`);
   assert.deepEqual(round.right,book.pinyin.slice(at,at+text.length),`${poem.slug} ${round.text}`);
   if(spot.mode==='find'){
    const options=poem.grade<=4?2:3;
    assert.equal(round.options.length,options,poem.slug);
    assert(round.options.includes(round.said)&&round.options.includes(round.right[round.wrong]),`${poem.slug} ${round.text}`);
    assert.notEqual(round.said,round.right[round.wrong]);
   }else if(round.said){
    assert.equal(round.said.length,round.right.length);
    assert.notEqual(round.said.join(' '),round.right.join(' '));
   }
  }
  // 每日溫故 takes the first two rounds: one read right and one read wrong for the youngest.
  if(spot.mode==='judge')assert.deepEqual(spot.rounds.slice(0,2).map(r=>!!r.said),[false,true],poem.slug);
 }
});

test('讀音小偵探 exists; sort cards start with two different baskets',async()=>{
 const [games]=await modules;
 for(const poem of poems){
  const rule=games.PRACTICE_GAMES[poem.slug]?.rule;assert(rule&&rule.rule,poem.slug);
  assert.equal(rule.mode,poem.grade<=2?'pick':'sort',poem.slug);
  if(rule.mode==='pick'){
   assert.equal(rule.rounds.length,3);
   for(const r of rule.rounds){assert.equal(r.right.length,Array.from(r.text).filter(c=>HAN.test(c)).length);assert.notEqual(r.right.join(' '),r.other.join(' '));assert.equal(typeof r.rightFirst,'boolean');}
  }else{
   assert.equal(rule.baskets.length,2);assert.equal(rule.cards.length,4);
   const ids=rule.baskets.map(b=>b.id);
   for(const card of rule.cards){assert(ids.includes(card.basket),poem.slug);assert.equal(card.right.length,Array.from(card.text).filter(c=>HAN.test(c)).length);}
   assert.notEqual(rule.cards[0].basket,rule.cards[1].basket,poem.slug);
   assert.equal(new Set(rule.cards.map(c=>c.basket)).size,2);
   assert(rule.options[rule.answer]&&rule.transfer.options[rule.transfer.answer],poem.slug);
  }
 }
});

test('every practice clip has a pre-recorded file name and a reading for each character',async()=>{
 const [games]=await modules;
 for(const poem of poems){
  const clips=games.PRACTICE_GAME_CLIPS.filter(c=>c.id.startsWith(poem.slug+'-'));
  assert(clips.length>=8,poem.slug);
  for(const clip of clips){
   assert.equal(clip.spoken.length,Array.from(clip.text).filter(c=>HAN.test(c)).length,clip.id);
   assert.match(games.clipMarkup(clip.id),/^<speak>.*<\/speak>$/);
  }
 }
});

test('challenge bank: sounds, words to write, the hands-on card and both practice games',async()=>{
 const [,data,state]=await modules;
 const ids=new Set();
 for(const poem of poems){
  const set=data.CHALLENGE_SETS[poem.slug];assert(set,poem.slug);
  assert.equal(set.grade,poem.grade,poem.slug);
  for(const item of set.bank){assert(item.id.startsWith(`p${poem.id}-`),item.id);assert(!ids.has(item.id),item.id);ids.add(item.id);}
  const sounds=set.bank.filter(i=>i.type==='sound');
  for(const item of sounds)assert(item.options.some(o=>o.id===item.answerId),item.id);
  if(poem.grade<=3){
   assert(sounds.filter(i=>i.difficulty===1).length>=4,poem.slug);
   assert(sounds.filter(i=>i.difficulty===2).length>=4,poem.slug);
  }
  const words=set.bank.filter(i=>i.type==='dictation');
  assert(words.length>=8,poem.slug);
  for(const item of words){assert(item.target.accept.includes(item.target.char));assert(item.audio.text.includes(item.target.char));}
  // The words to write are the poem's own list.
  assert.deepEqual(new Set(words.map(i=>i.target.char)),new Set(poem.dictation.map(d=>d.char)),poem.slug);
  for(const d of poem.dictation)assert.equal(words.find(i=>i.target.char===d.char).target.pinyin,d.pinyin,`${poem.slug} ${d.char}`);
  const hands=set.bank.find(i=>i.id===`p${poem.id}-m1`);assert(hands&&['match','sequence'].includes(hands.type),poem.slug);
  for(const card of hands.cards)assert(fs.existsSync(path.join(root,'maanshan',card.image)),card.image);
  for(const slot of hands.slots)assert(hands.cards.some(c=>c.id===slot.accepts),poem.slug);
  assert.equal(new Set(hands.slots.map(s=>s.accepts)).size,hands.slots.length);
  assert.deepEqual(set.bank.filter(i=>i.game).map(i=>i.id).sort(),[`p${poem.id}-rule-20261029`,`p${poem.id}-spot-20261029`]);
  // The poem's own little world opens every round; its loader is keyed by slug.
  const play=data.POEM_GAME_ITEMS[poem.slug];
  assert.equal(play?.id,`p${poem.id}-play-20261030`,poem.slug);
  assert.equal(play.type,'microgame');assert.equal(play.slug,poem.slug);
  assert(set.bank.some(i=>i.id===play.id),poem.slug);
  // A real round can be planned in both modes.
  for(const mode of ['standard','advanced']){
   const attempt=state.newAttempt(set,{mode,seed:`${poem.slug}-${mode}`});
   assert(attempt&&attempt.itemIds.length>=5,`${poem.slug} ${mode}`);
   assert.equal(attempt.itemIds[0],`p${poem.id}-play-20261030`,`${poem.slug} ${mode}`);
   for(const id of attempt.itemIds)assert(set.bank.some(i=>i.id===id),`${poem.slug} ${id}`);
  }
 }
});

test('listening form for round three, round one and two unchanged',async()=>{
 const [,,,ui]=await modules;
 assert.equal(ui.soundFormId(3,1,0),'chest');
 assert.deepEqual([0,1].map(i=>ui.soundFormId(3,2,i)),['shop','clinic']);
 assert.deepEqual([0,1,2].map(i=>ui.soundFormId(3,3,i)),['chest','shop','police']);
 assert.equal(ui.soundFormId(3,9,9),'shop');
 assert.equal(ui.soundFormId(false,1,0),'police');assert.equal(ui.soundFormId(true,1,0),'clinic');
 assert.equal(ui.soundFormId(1,2,1),'clinic');assert.equal(ui.soundFormId(2,2,0),'chest');
 assert.equal(ui.soundForm({slug:'chun-xiao'},{id:'p13-s1'},['p13-s1']).id,'chest');
 assert.equal(ui.soundForm({slug:'yong-xue'},{id:'p7-s1'},['p7-s1']).id,'clinic');
});

test('student text is Traditional Chinese and says 喔, not 哦',async()=>{
 const [games,data]=await modules;
 for(const poem of poems){
  const texts=[...studentText(games.PRACTICE_GAMES[poem.slug]),...studentText(data.CHALLENGE_SETS[poem.slug].bank),data.CHALLENGE_SETS[poem.slug].title];
  for(const text of texts){
   assert(!text.includes('哦'),`${poem.slug}: ${text}`);
   assert(!SIMPLIFIED.test(text),`${poem.slug}: ${text}`);
  }
 }
});

// 2026-11-16: 小老師找錯 and 讀音小偵探 are practice items only for poems 13-24. Poems 1-12 keep them for
// 每日溫故; their rounds are five, game first, and saved rounds of seven still open as they were.
test('rounds: poems 13-24 hold both listening games, poems 1-12 hold neither',async()=>{
 const [,data,state]=await modules;
 const round3=new Set(poems.map(p=>p.slug)),listening=id=>/-(spot|rule)-20261029$/.test(id);
 for(const [slug,set] of Object.entries(data.CHALLENGE_SETS))for(const mode of ['standard','advanced']){
  const attempt=state.newAttempt(set,{mode,seed:`${slug}-${mode}-rounds`});
  if(round3.has(slug)){
   assert.equal(attempt.schedule,'seven-20261029',slug);assert.equal(attempt.itemIds.length,7,slug);
   assert.equal(attempt.itemIds.filter(listening).length,2,`${slug} ${mode}`);
  }else{
   assert.equal(attempt.schedule,'game-first-20260919',slug);assert.equal(attempt.itemIds.length,5,slug);
   assert.equal(attempt.itemIds.filter(listening).length,0,`${slug} ${mode}`);
   assert(set.bank.some(i=>listening(i.id)),`${slug} keeps the games in its bank for saved rounds`);
  }
  assert.equal(state.readAttempt(structuredClone(attempt),set)?.attemptId,attempt.attemptId,slug);
 }
 const set=data.CHALLENGE_SETS['zao-chun'],old=state.newAttempt({...set,listeningInRound:true},{seed:'old-seven'});
 assert.equal(old.itemIds.filter(listening).length,2);
 assert.equal(state.readAttempt(structuredClone(old),set)?.itemIds.length,7,'a saved round of seven still reads');
 assert.equal(state.prepareAttempt(set,old).itemIds.length,5,'an untouched round of seven is replaced by a round of five');
 const begun=structuredClone(old);begun.answers=[];
 const game=state.attemptItems(begun,set)[0];
 assert(state.recordAnswer(begun,set,0,{status:'correct',...game.type==='microgame'?{response:{gameCompleted:true}}:{}}));
 assert.equal(state.prepareAttempt(set,begun).attemptId,begun.attemptId,'an answered round of seven is kept');
 assert.equal(state.challengeSummary(null,set).total,5);
});
