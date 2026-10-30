// Shared question catalogue. Creative/conversational starters are prepared
// only for an explicit button click; ordinary typed follow-ups retain history.
export const POET_PRESET_VERSION = 'poet-presets-20260922-v1';
const questions = [
  [1, 'colors', '白鵝是甚麼顏色？'], [1, 'call', '鵝怎樣叫？'], [1, 'read', '陪我讀「鵝鵝鵝」吧。', true],
  [2, 'friend', '汪倫是誰？'], [2, 'boat', '你坐甚麼離開？'], [2, 'farewell', '朋友來送你，你開心嗎？'],
  [3, 'height', '廬山高不高？'], [3, 'view', '你在山裏看到甚麼？'], [3, 'sides', '山從兩邊看一樣嗎？'],
  [4, 'places', '京口、瓜洲和鍾山在詩中有甚麼關係？'],
  [4, 'other-poems', '聊聊別的詩吧', true], [4, 'new-poem', '一起寫一首新詩吧', true],
  [5, 'farming', '「晨興理荒穢」寫的是甚麼農事？'],
  [5, 'other-poems', '聊聊別的詩吧', true], [5, 'new-poem', '一起寫一首新詩吧', true],
  [6, 'rain', '「潤如酥」寫出春雨怎樣的感覺？'],
  [6, 'other-poems', '聊聊別的詩吧', true], [6, 'new-poem', '一起寫一首新詩吧', true],
  // Preview poems 7-12 (jasper and molly only for now).
  [7, 'count', '你數了多少片雪花？'], [7, 'where', '雪花飛到哪裏去了？'], [7, 'read', '陪我讀「一片兩片三四片」吧。', true],
  [8, 'colors', '公雞是甚麼顏色？'], [8, 'call', '公雞甚麼時候叫？'], [8, 'wake', '公雞一叫，大家會怎樣？'],
  [9, 'beans', '鍋裏煮的是甚麼？'], [9, 'cry', '豆子為甚麼會哭？'], [9, 'stalks', '豆萁是甚麼？'],
  [10, 'window-view', '您在草堂窗前看到了哪些春天的景物？'],
  [10, 'other-poems', '聊聊別的詩吧', true], [10, 'new-poem', '一起寫一首新詩吧', true],
  [11, 'try-shoes', '鄭人為甚麼不用自己的腳試鞋？'],
  [11, 'other-poems', '聊聊別的詩吧', true], [11, 'new-poem', '一起寫一首新詩吧', true],
  [12, 'flower-path', '「花徑不曾緣客掃」是甚麼意思？'],
  [12, 'other-poems', '聊聊別的詩吧', true], [12, 'new-poem', '一起寫一首新詩吧', true],
  // Round-three poems 13-24.
  [13, 'birds', '你醒來聽到甚麼？'], [13, 'rain', '昨晚發生了甚麼事？'], [13, 'read', '陪我讀「春眠不覺曉」吧。', true],
  [14, 'dragonfly', '蜻蜓站在哪裏？'], [14, 'lotus', '小荷葉是甚麼樣子？'], [14, 'read', '陪我讀「小荷才露尖尖角」吧。', true],
  [15, 'golden-coat', '金縷衣是怎樣的衣服？'], [15, 'flower', '花開了，為甚麼要及時摘？'], [15, 'read', '陪我讀「勸君惜取少年時」吧。', true],
  [16, 'night-scene', '您在楓橋邊看到、聽到了甚麼？'],
  [16, 'other-poems', '聊聊別的詩吧', true], [16, 'new-poem', '一起寫一首新詩吧', true],
  [17, 'limestone', '您為甚麼用石灰來比喻自己？'],
  [17, 'other-poems', '聊聊別的詩吧', true], [17, 'new-poem', '一起寫一首新詩吧', true],
  [18, 'slow-horse', '駑馬跑得慢，為甚麼也能走得很遠？'],
  [18, 'other-poems', '聊聊別的詩吧', true], [18, 'new-poem', '一起寫一首新詩吧', true],
  [19, 'noon', '農民甚麼時候在田裏工作？'], [19, 'rice', '米飯是怎樣來的？'], [19, 'read', '陪我讀「粒粒皆辛苦」吧。', true],
  [20, 'sew', '媽媽在做甚麼？'], [20, 'why-sew', '媽媽為甚麼縫得這麼密？'], [20, 'thanks', '我們可以怎樣報答媽媽？'],
  [21, 'season', '詩裏是甚麼季節？'], [21, 'oranges', '橙和橘是甚麼顏色？'], [21, 'friend', '劉景文是誰？'],
  [22, 'plum-forest', '曹操為甚麼要說前面有梅林？'],
  [22, 'other-poems', '聊聊別的詩吧', true], [22, 'new-poem', '一起寫一首新詩吧', true],
  [23, 'river', '「百川東到海，何時復西歸」是甚麼意思？'],
  [23, 'other-poems', '聊聊別的詩吧', true], [23, 'new-poem', '一起寫一首新詩吧', true],
  [24, 'three-arrivals', '讀書的「三到」是甚麼？'],
  [24, 'other-poems', '聊聊別的詩吧', true], [24, 'new-poem', '一起寫一首新詩吧', true]
];
export const POET_PRESETS = Object.freeze(questions.map(([poemId, key, question, explicitOnly=false]) =>
  Object.freeze({id:`p${poemId}.${key}`,poemId,question,explicitOnly,version:POET_PRESET_VERSION})));
const lower = {
  1: ['白鵝是甚麼顏色？', '鵝怎樣叫？', '陪我讀「鵝鵝鵝」吧。'],
  2: ['汪倫是誰？', '你坐甚麼離開？', '朋友來送你，你開心嗎？'],
  3: ['廬山高不高？', '你在山裏看到甚麼？', '山從兩邊看一樣嗎？'],
  7: ['你數了多少片雪花？', '雪花飛到哪裏去了？', '陪我讀「一片兩片三四片」吧。'],
  8: ['公雞是甚麼顏色？', '公雞甚麼時候叫？', '公雞一叫，大家會怎樣？'],
  9: ['鍋裏煮的是甚麼？', '豆子為甚麼會哭？', '豆萁是甚麼？'],
  13: ['你醒來聽到甚麼？', '昨晚發生了甚麼事？', '陪我讀「春眠不覺曉」吧。'],
  14: ['蜻蜓站在哪裏？', '小荷葉是甚麼樣子？', '陪我讀「小荷才露尖尖角」吧。'],
  15: ['金縷衣是怎樣的衣服？', '花開了，為甚麼要及時摘？', '陪我讀「勸君惜取少年時」吧。'],
  19: ['農民甚麼時候在田裏工作？', '米飯是怎樣來的？', '陪我讀「粒粒皆辛苦」吧。'],
  20: ['媽媽在做甚麼？', '媽媽為甚麼縫得這麼密？', '我們可以怎樣報答媽媽？'],
  21: ['詩裏是甚麼季節？', '橙和橘是甚麼顏色？', '劉景文是誰？']
};
export function getPoetSuggestions(poem, grade = poem?.grade) {
  if (Math.min(Number(grade), Number(poem?.grade)) <= 3)
    return [...(lower[poem?.id] || ['你看到甚麼？', '這首詩說甚麼？', '陪我讀一句吧。'])];
  return [POET_PRESETS.find(item => item.poemId === poem?.id)?.question || poem?.suggestions?.[0] || '這首詩說甚麼？', '聊聊別的詩吧', '一起寫一首新詩吧'];
}
export function matchPoetPreset(poemId, text) {
  if (!Number.isInteger(poemId) || typeof text !== 'string') return null;
  return POET_PRESETS.find(item => item.poemId === poemId && item.question === text.trim().normalize('NFC')) || null;
}
