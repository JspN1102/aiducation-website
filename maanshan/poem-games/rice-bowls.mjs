import {mountEarGame} from './ear-core.mjs?v=20261030-round3';

/** 《憫農（其二）》「米粒回碗」: a rice-grain baby says a character; the pupil sends it to the blue bowl
 *  (翹舌音 zh ch sh) or the brown bowl (平舌音 z c s), then picks the right reading of 「當」 and 「飧」. */
export const RICE_BOWLS = Object.freeze({
  theme: 'rice',
  title: '米粒回碗',
  researchPrefix: 'game.rice',
  backdrop: 'min-nong/game/backdrop.webp',
  alt: '中午的田邊，農夫在鋤地',
  carrier: 'min-nong/game/grain.webp',
  choiceArt: 'min-nong/game/grain-happy.webp',
  targetGroup: '兩個碗：翹舌音和平舌音',
  loading: '田邊的小路正在打開…',
  targets: [
    {id: 'qiao', label: '翹舌音', sub: 'zh ch sh', aria: '青花碗，翹舌音', x: 27, y: 68, w: 28, art: 'min-nong/game/bowl-blue.webp', example: {char: '十', pinyin: 'shí'}, hint: '翹舌音：十 shí，舌尖翹起來。'},
    {id: 'ping', label: '平舌音', sub: 'z c s', aria: '陶土碗，平舌音', x: 73, y: 68, w: 28, art: 'min-nong/game/bowl-brown.webp', example: {char: '四', pinyin: 'sì'}, hint: '平舌音：四 sì，舌頭平平的。'}
  ],
  items: [
    {char: '鋤', pinyin: 'chú', target: 'qiao'},
    {char: '誰', pinyin: 'shuí', target: 'qiao'},
    {char: '知', pinyin: 'zhī', target: 'qiao'},
    {char: '中', pinyin: 'zhōng', target: 'qiao'},
    {char: '飧', pinyin: 'sūn', target: 'ping', note: '飧就是飯'},
    {char: '早', pinyin: 'zǎo', target: 'ping', note: '農夫早早下田'},
    {char: '草', pinyin: 'cǎo', target: 'ping', note: '鋤禾就是除草'},
    {char: '菜', pinyin: 'cài', target: 'ping', note: '吃飯也要吃菜'}
  ],
  picks: [
    {word: '日當午', focus: '當', line: '鋤禾日當午', task: '「日當午」的「當」怎樣讀？', choices: [{char: '日當午', pinyin: 'rì dāng wǔ'}, {char: '日當午', pinyin: 'rì dàng wǔ'}], answer: 0,
      explain: '「當」讀第一聲 dāng，日當午就是正在中午。', hint: '「當」讀第一聲 dāng 喔。'},
    {word: '盤中飧', focus: '飧', line: '誰知盤中飧', task: '「盤中飧」的「飧」怎樣讀？', choices: [{char: '盤中飧', pinyin: 'pán zhōng sūn'}, {char: '盤中飧', pinyin: 'pán zhōng cān'}], answer: 0,
      explain: '「飧」讀 sūn，是平舌音，意思是飯。', hint: '「飧」讀 sūn，不讀 cān 喔。'}
  ],
  // 【注釋】鋤禾、飧
  meanings: [
    {word: '鋤禾', pinyin: 'chú hé', line: '鋤禾日當午', task: '「鋤禾」是甚麼意思？', choices: ['給禾苗鋤草翻土', '把禾苗割下來'], answer: 0,
      explain: '鋤禾就是給禾苗鋤草、翻鬆泥土。'},
    {word: '盤中飧', pinyin: 'pán zhōng sūn', line: '誰知盤中飧', task: '「盤中飧」是甚麼意思？', choices: ['盤子裏煮好的米飯', '盤子裏的水果'], answer: 0,
      explain: '「飧」是煮好的米飯，盤中飧就是我們吃的飯。'}
  ],
  // 默書：易錯字
  glyphs: [
    {line: '鋤禾日當午', index: 0, choices: ['鋤', '助'], answer: 0, explain: '「鋤」是金字旁，鋤頭是鐵做的。'},
    {line: '汗滴禾下土', index: 0, choices: ['汗', '汁'], answer: 0, explain: '「汗」右邊是「干」，流汗的汗。'},
    {line: '誰知盤中飧', index: 4, choices: ['飧', '餐'], answer: 0, explain: '「飧」左邊是「夕」，右邊是「食」喔。'}
  ],
  // 【想一想】2
  think: {task: '想一想：我們可以怎樣珍惜食物？', ask: '農夫種米很辛苦，我們可以怎樣珍惜食物？',
    say: '想一想：農夫種米很辛苦，我們可以怎樣珍惜食物？選一個你會做的。',
    choices: [
      {text: '把飯吃光光', reply: '真棒！一粒米也不浪費，粒粒皆辛苦。'},
      {text: '不挑食', reply: '好孩子！甚麼都吃，身體棒棒的。'},
      {text: '謝謝農夫', reply: '你真有禮貌！可以做一張感謝卡送給農夫。'}
    ]},
  sequence: true,
  lines: ['鋤禾日當午', '汗滴禾下土', '誰知盤中飧', '粒粒皆辛苦'],
  tasks: {meaning: '這個詞語是甚麼意思？', order: '詩句亂了，按順序點一點。', glyph: '默書小練習：選出空格裏的字。', warm: '先點兩個碗，聽聽翹舌音和平舌音。', sort: '聽字音，把米粒寶寶送回對的碗。', pick: '聽兩個讀法，選對的那個。', done: '米粒都回到碗裏了！'},
  say: {
    meaning: '我們來看看詩裏的詞語是甚麼意思。',
    order: '詩句的次序亂了。從第一句開始，按順序點一點。',
    orderDone: '全首詩排好了，真棒！',
    glyph: '默書小練習：聽詩句，選出空格裏的字。',
    warm: '點一點兩個碗，聽聽翹舌音和平舌音。',
    ready: '兩個碗都聽過了，按開始喔。',
    sort: '米粒寶寶唸一個字，是翹舌還是平舌？點那個碗。',
    pick: '聽兩個讀法，選對的那個。',
    done: '粒粒皆辛苦，要愛惜糧食喔。'
  },
  rightText: (it, t) => `「${it.char}」是${t.label}。`,
  hintText: (it, t) => `聽：「${it.char}」${it.pinyin}，是${t.label}喔。`,
  warmNote: '翹舌音 zh ch sh：舌尖翹起來；平舌音 z c s：舌頭平平的。',
  rule: '翹舌音 zh ch sh：舌尖翹起來；平舌音 z c s：舌頭平平的。',
  endTitle: '粒粒皆辛苦',
  endLine: '讀音、詞語、詩句都學會了喔！',
  knowledge: '平翹舌：翹舌音 zh ch sh（鋤、誰、知、中），平舌音 z c s（飧、早、草、菜）；「當午」的「當」讀 dāng，「飧」讀 sūn；鋤禾＝給禾苗鋤草翻土，飧＝煮好的米飯；默書易錯字：鋤（金字旁）、汗、飧'
});

export function mountRiceBowls(holder, options = {}) {
  return mountEarGame(holder, RICE_BOWLS, options);
}
