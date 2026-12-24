import {parsePinyin, toneName} from './pronunciation.mjs';

// Scores describe the whole syllable. A lower mean can guide practice, but
// doesn't establish whether a pupil missed the initial, the final or the tone.
export function syllableSummary(analysis, poem) {
  const groups = new Map();
  if (analysis?.source !== 'server_verified' || !Array.isArray(analysis.poems) || !poem) return [];
  const source = analysis.poems.find(row => Number(row.poemId) === poem.id && Number(row.grade) === poem.grade);
  if (!Array.isArray(source?.lines)) return [];
  for (const [index, line] of poem.lines.entries()) {
    const measured = source.lines.find(row => row.lineIndex === index);
    if (measured?.text !== line.text || !Array.isArray(measured.words)) continue;
    const chars = [...line.text].filter(c => /\p{Script=Han}/u.test(c));
    for (const [position, char] of chars.entries()) {
      const word = measured.words.find(row => row.index === position && row.char === char);
      const pinyin = line.pinyin?.[position]?.trim().toLowerCase().normalize('NFC');
      if (!pinyin || word?.pinyin?.trim().toLowerCase().normalize('NFC') !== pinyin ||
          !Number.isInteger(word.count) || word.count <= 0 ||
          !Number.isFinite(word.meanScore) || word.meanScore < 0 || word.meanScore > 100) continue;
      // Include *all* positions, even the high-scoring ones, before ranking.
      // count is the number of observations, not necessarily distinct pupils.
      const group = groups.get(pinyin) || {total:0, count:0};
      group.total += word.meanScore * word.count;
      group.count += word.count;
      groups.set(pinyin, group);
    }
  }
  return [...groups].map(([pinyin,{total,count}]) => ({pinyin, count, meanScore:total/count}))
    .sort((a,b) => a.meanScore-b.meanScore || b.count-a.count);
}

const tones = {
  1:'第一聲保持高而平穩',
  2:'第二聲從中音升到高音',
  3:'第三聲單讀時先降到低處，再往上揚',
  4:'第四聲從高音快速降到低音',
  5:'輕聲要跟前一個音節連讀，讀得輕而短'
};
const initials = {
  b:'雙唇閉合再放開，氣流要弱', p:'雙唇閉合再放開，讓氣流明顯送出',
  m:'雙唇輕合，氣流從鼻腔通過', f:'上齒輕觸下唇，讓氣流擦出',
  d:'舌尖先抵上齒齦，放開時氣流要弱', t:'舌尖先抵上齒齦，放開時明顯送氣',
  n:'舌尖抵上齒齦，氣流從鼻腔通過', l:'舌尖抵上齒齦，氣流從舌頭兩側通過',
  g:'舌根抬起再放開，氣流要弱', k:'舌根抬起再放開，讓氣流明顯送出',
  h:'舌根靠近軟顎，讓氣流從窄縫擦出',
  j:'舌尖抵下齒背，舌面前部先貼近硬顎再鬆開，氣流要弱',
  q:'舌尖抵下齒背，舌面前部先貼近硬顎再鬆開，明顯送氣',
  x:'舌尖抵下齒背，氣流從舌面與硬顎之間擦出',
  zh:'舌尖微翹，輕抵硬顎前部再放開，氣流要弱',
  ch:'舌尖微翹，輕抵硬顎前部再放開，明顯送氣',
  sh:'舌尖微翹，靠近硬顎前部，讓氣流從窄縫擦出',
  r:'舌尖微翹，靠近硬顎前部，感受聲帶振動',
  z:'舌尖先抵上齒背，再稍微放開，氣流要弱',
  c:'舌尖先抵上齒背，再稍微放開，明顯送氣',
  s:'舌尖靠近上齒背，讓氣流從窄縫擦出'
};
function finalCue(final) {
  if (final === 'i-apical') return '保持舌尖的位置，接着讓聲帶振動';
  if (final === 'ong') return '雙唇圓攏，舌根抬起，用後鼻音收尾';
  if (final.endsWith('ng')) return '收尾時舌根抬起，讓氣流從鼻腔通過';
  if (final.endsWith('n')) return '收尾時舌尖抵住上齒齦，發出前鼻音';
  if (final.startsWith('ü')) return '舌面向前抬高，雙唇收圓起音';
  if (final === 'er') return '發音時輕輕捲起舌尖';
  if (final === 'ui') return '從圓唇的 u 滑向 ei，口形由圓變扁';
  if (final === 'iu') return '從 i 滑向 ou，雙唇逐漸收圓';
  if (final.length > 1) return '口形自然過渡，把韻母連成一個音';
  return {a:'張口放鬆，舌位放低',o:'雙唇微圓，舌頭稍向後縮',e:'嘴角微展，舌頭稍向後縮',
    i:'嘴角微展，舌面向前抬高',u:'雙唇收圓，舌面後部抬高'}[final];
}

export function syllablePractice(pinyin) {
  const {initial, final, tone} = parsePinyin(pinyin);
  const labels = [initial ? '聲母 '+initial : '零聲母',
    '韻母 '+(final === 'i-apical' ? 'i（舌尖元音）' : final), toneName(tone)];
  const drill = [initials[initial], finalCue(final), tones[tone]].filter(Boolean).join('。');
  return {labels, tip:'跟讀 '+pinyin+'。'+drill+'。'};
}
