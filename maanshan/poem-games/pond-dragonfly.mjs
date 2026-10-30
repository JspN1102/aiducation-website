import {mountEarGame} from './ear-core.mjs?v=20261030-round3';

/** 《小池》「蜻蜓點荷葉」: a dragonfly brings a character from the poem; the pupil lands it on the leaf of
 *  前鼻音 (-n) or 後鼻音 (-ng), then picks the reading of 「晴柔」 and 「尖尖角」. */
export const POND_DRAGONFLY = Object.freeze({
  theme: 'pond',
  title: '蜻蜓點荷葉',
  researchPrefix: 'game.pond',
  backdrop: 'xiao-chi/game/backdrop.webp',
  alt: '小池塘，泉水流進來，柳樹照在水上',
  carrier: 'xiao-chi/game/dragonfly.webp',
  choiceArt: 'xiao-chi/game/bud.webp',
  decor: [{art: 'xiao-chi/game/bud.webp', x: 50, y: 76, w: 6.5}],
  targetGroup: '兩片荷葉：前鼻音和後鼻音',
  loading: '小池塘正在打開…',
  targets: [
    {id: 'front', label: '前鼻音', sub: '-n', aria: '荷葉，前鼻音', x: 25, y: 70, w: 32, art: 'xiao-chi/game/leaf.webp', example: {char: '心', pinyin: 'xīn'}, hint: '前鼻音：心 xīn，舌尖抵住上牙。'},
    {id: 'back', label: '後鼻音', sub: '-ng', aria: '荷葉，後鼻音', x: 75, y: 70, w: 32, art: 'xiao-chi/game/leaf-drop.webp', example: {char: '星', pinyin: 'xīng'}, hint: '後鼻音：星 xīng，舌根往後收。'}
  ],
  items: [
    {char: '泉', pinyin: 'quán', target: 'front'},
    {char: '眼', pinyin: 'yǎn', target: 'front'},
    {char: '陰', pinyin: 'yīn', target: 'front'},
    {char: '尖', pinyin: 'jiān', target: 'front'},
    {char: '聲', pinyin: 'shēng', target: 'back'},
    {char: '晴', pinyin: 'qíng', target: 'back'},
    {char: '蜻', pinyin: 'qīng', target: 'back'},
    {char: '蜓', pinyin: 'tíng', target: 'back'}
  ],
  picks: [
    {word: '晴柔', focus: '晴', line: '樹陰照水愛晴柔', task: '「晴柔」的「晴」怎樣讀？', choices: [{char: '晴柔', pinyin: 'qíng róu'}, {char: '晴柔', pinyin: 'qín róu'}], answer: 0,
      explain: '「晴」是後鼻音 qíng，晴天的晴。', hint: '「晴」收 ng，讀 qíng 喔。'},
    {word: '尖尖角', focus: '角', line: '小荷才露尖尖角', task: '「尖尖角」的「角」怎樣讀？', choices: [{char: '尖尖角', pinyin: 'jiān jiān jiǎo'}, {char: '尖尖角', pinyin: 'jiān jiān jué'}], answer: 0,
      explain: '「尖尖角」的「角」讀 jiǎo，就是捲着的小荷葉尖。', hint: '「角」讀 jiǎo，不讀 jué 喔。'},
    {word: '上頭', focus: '頭', line: '早有蜻蜓立上頭', task: '「立上頭」的「頭」怎樣讀？', choices: [{char: '上頭', pinyin: 'shàng tóu'}, {char: '上頭', pinyin: 'shàng tou'}], answer: 0,
      explain: '句末的「頭」讀第二聲 tóu，和「流」、「柔」押韻。', hint: '這裏的「頭」要讀 tóu，不讀輕聲喔。'}
  ],
  // 【注釋】惜、尖尖角、上頭
  meanings: [
    {word: '惜', pinyin: 'xī', line: '泉眼無聲惜細流', task: '「惜細流」的「惜」是甚麼意思？', choices: ['憐愛，捨不得', '可惜，很失望'], answer: 0,
      explain: '泉眼捨不得流水，讓它靜靜地慢慢流。'},
    {word: '尖尖角', pinyin: 'jiān jiān jiǎo', line: '小荷才露尖尖角', task: '「尖尖角」是甚麼？', choices: ['剛露出水面、還捲着的小荷葉', '小牛頭上的角'], answer: 0,
      explain: '小荷葉剛冒出水面，還捲着，尖尖的像一隻角。'},
    {word: '上頭', pinyin: 'shàng tóu', line: '早有蜻蜓立上頭', task: '「立上頭」的「上頭」是甚麼意思？', choices: ['在上面', '在頭上'], answer: 0,
      explain: '上頭就是上面，蜻蜓停在小荷葉上面。'}
  ],
  // 默書：易錯字
  glyphs: [
    {line: '泉眼無聲惜細流', index: 4, choices: ['惜', '借'], answer: 0, explain: '「惜」是豎心旁，心裏捨不得。'},
    {line: '早有蜻蜓立上頭', index: 2, choices: ['蜻', '晴'], answer: 0, explain: '「蜻蜓」是小蟲，所以是虫字旁。'},
    {line: '小荷才露尖尖角', index: 3, choices: ['露', '路'], answer: 0, explain: '「露」是雨字頭，露出水面的露。'}
  ],
  // 【想一想】2
  think: {task: '想一想：你最喜歡小池裏的甚麼？', ask: '小池裏的景物，你最喜歡哪一個？',
    say: '想一想：小池裏的景物，你最喜歡哪一個？',
    choices: [
      {text: '泉眼和細流', reply: '泉水靜靜地流，好像捨不得流走，真溫柔。'},
      {text: '樹陰和池水', reply: '樹陰映在水面上，在晴天裏明淨又柔美。'},
      {text: '尖尖的小荷', reply: '小荷才露尖尖角，初夏剛剛來了。'},
      {text: '小蜻蜓', reply: '蜻蜓早早就停在上頭，好像在說：我第一個發現小荷！'}
    ]},
  sequence: true,
  lines: ['泉眼無聲惜細流', '樹陰照水愛晴柔', '小荷才露尖尖角', '早有蜻蜓立上頭'],
  tasks: {meaning: '這個詞語是甚麼意思？', order: '詩句亂了，按順序點一點。', glyph: '默書小練習：選出空格裏的字。', warm: '先點兩片荷葉，聽聽前鼻音和後鼻音。', sort: '聽字音，讓蜻蜓飛到對的荷葉上。', pick: '聽兩個讀法，選對的那個。', done: '蜻蜓找到荷葉了！'},
  say: {
    meaning: '我們來看看詩裏的詞語是甚麼意思。',
    order: '詩句的次序亂了。從第一句開始，按順序點一點。',
    orderDone: '全首詩排好了，真棒！',
    glyph: '默書小練習：聽詩句，選出空格裏的字。',
    warm: '點一點兩片荷葉，聽聽前鼻音和後鼻音。',
    ready: '兩片荷葉都聽過了，按開始喔。',
    sort: '蜻蜓帶來一個字，是前鼻音還是後鼻音？點那片荷葉。',
    pick: '聽兩個讀法，選對的那個。',
    done: '真棒！小荷才露尖尖角，早有蜻蜓立上頭。'
  },
  rightText: (it, t) => `「${it.char}」是${t.label}。`,
  hintText: (it, t) => `聽：「${it.char}」${it.pinyin}，是${t.label}喔。`,
  warmNote: '前鼻音收 n：心 xīn；後鼻音收 ng：星 xīng。',
  rule: '前鼻音收 n：泉、眼、陰、尖；後鼻音收 ng：聲、晴、蜻、蜓。',
  endTitle: '早有蜻蜓立上頭',
  endLine: '讀音、詞語、詩句都學會了喔！',
  knowledge: '前後鼻音：前鼻音 -n（泉、眼、陰、尖），後鼻音 -ng（聲、晴、蜻、蜓）；「晴」讀 qíng，「角」讀 jiǎo，句末「上頭」讀 shàng tóu（押韻）；惜＝憐愛，尖尖角＝捲着的嫩荷葉，上頭＝上面；默書易錯字：惜（豎心旁）、蜻（虫字旁）、露（雨字頭）'
});

export function mountPondDragonfly(holder, options = {}) {
  return mountEarGame(holder, POND_DRAGONFLY, options);
}
