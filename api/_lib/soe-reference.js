// Tencent SOE TextMode 1 accepts a JSON wordList with optional pronunciation.
// https://cloud.tencent.com/document/product/884/78883
const { catalog: poems } = require('./poems.js');
const polyphonic = new Set(Array.from('曲乘將将行踏橫横看側侧識识只中泊間间祇數数重綠绿還还種种盛興兴荷長长露衣霑好處处都'+
  // Preview poems 7-12.
  '冠語语為为相度寧宁遂得罷罢舍見见曾掃扫與与飲饮盡尽'+
  // Round-three poems 13-24, plus rare characters always sent with their reading.
  '覺觉少落角縫缝誰谁要折石令解卒子橙空朝華华葉叶衰待大几正仔分倒強强熟說说當当'+
  '蹞鍥锲鏤镂駑驽騏骐驥骥焜晞汲'));
// Characters missing from the SOE lexicon (4103 RefTextOOV): always sent with their reading.
// Checked 2026-10-13 against every line's simplified text; only 萁 (七步詩) was missing.
const outOfLexicon = new Set(Array.from('萁'));
const pronounced = char => polyphonic.has(char) || outOfLexicon.has(char);
const compactText = text => text.replace(/[\s，。！？；、：「」『』,.!?;:]/gu, '');
// Tencent's Chinese limits count Han characters before punctuation removal or
// wordList encoding. Both modes accept the same pronunciation overrides.
// https://cloud.tencent.com/document/product/884/56131 and /884/84152
function evaluationMode(text) {
  let count = 0;
  for (const char of text) {
    if (/\p{Script=Han}/u.test(char) && ++count > 120) return null;
  }
  return count > 30 ? 2 : 1;
}
function numberedPinyin(value) {
  let tone=5;const marks=['āēīōūǖ','áéíóúǘ','ǎěǐǒǔǚ','àèìòùǜ'];
  marks.forEach((set,index)=>{if(Array.from(value).some(c=>set.includes(c)))tone=index+1;});
  return value.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g,'').normalize('NFC').replace(/ü/g,'v')+tone;
}
const references=new Map();
for(const poem of poems)for(const line of poem.lines){
 const traditional=Array.from(line.text).filter(c=>/\p{Script=Han}/u.test(c));
 for(const text of [line.text,line.simplified]){
  references.set(compactText(text),{characters:Array.from(text).filter(c=>/\p{Script=Han}/u.test(c)),readings:line.pinyin,traditional});
  let offset=0;for(const clause of text.split(/[，,]/)){const characters=Array.from(clause).filter(c=>/\p{Script=Han}/u.test(c));references.set(compactText(clause),{characters,readings:line.pinyin.slice(offset,offset+characters.length),traditional:traditional.slice(offset,offset+characters.length)});offset+=characters.length;}
 }
}
// Only known whole poem lines/clauses receive context-specific overrides.
// Unknown text and natural 一/不 connected-speech tone changes stay untouched.
function assessmentReference(refText) {
  if (typeof refText !== 'string') return { ref_text: refText, text_mode: 0 };
  const reference=references.get(compactText(refText));
  // Neutral-tone readings (讀得 de, 上頭 tou) are left to the engine.
  const explicit=index=>pronounced(reference.traditional[index])&&!numberedPinyin(reference.readings[index]).endsWith('5');
  if (!reference || !reference.traditional.some((_,index)=>explicit(index))) {
    return { ref_text: refText, text_mode: 0 };
  }
  const wordList = reference.characters.map((word,index)=>explicit(index)
    ? {word,pron:[[numberedPinyin(reference.readings[index])]]}:{word});
  return { ref_text: JSON.stringify({ wordList }), text_mode: 1 };
}

module.exports = { assessmentReference, evaluationMode };
