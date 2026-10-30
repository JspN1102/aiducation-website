import {mountEarGame} from './ear-core.mjs?v=20261030-round3';

/** 《望梅止渴》「找梅林」: the thirsty soldier walks one step towards the plum grove for every word of the
 *  story read the right way (多音字, 平翹舌, 聲調). Seven picks, no sorting. */
export const PLUM_MARCH = Object.freeze({
  theme: 'plum',
  title: '找梅林',
  researchPrefix: 'game.plum',
  backdrop: 'wang-mei-zhi-ke/game/backdrop.webp',
  alt: '乾旱的山路上，軍隊在行軍',
  carrier: 'wang-mei-zhi-ke/game/soldier-thirsty.webp',
  choiceArt: 'wang-mei-zhi-ke/game/plum.webp',
  march: true,
  decor: [
    {art: 'wang-mei-zhi-ke/game/plum-branch.webp', x: 89, y: 15, w: 19},
    {art: 'wang-mei-zhi-ke/game/soldier-point.webp', x: 80, y: 74, w: 11, className: 'eg-show-done'}
  ],
  loading: '行軍的山路正在打開…',
  picks: [
    {word: '軍皆渴', focus: '渴', line: '魏武行役失汲道，軍皆渴', task: '「軍皆渴」的「渴」怎樣讀？', choices: [{char: '軍皆渴', pinyin: 'jūn jiē kě'}, {char: '軍皆渴', pinyin: 'jūn jiē hē'}], answer: 0,
      explain: '「渴」讀 kě，口渴的渴。', hint: '「渴」讀 kě，不讀 hē 喔。'},
    {word: '汲道', focus: '汲', line: '魏武行役失汲道，軍皆渴', task: '「汲道」的「汲」怎樣讀？', choices: [{char: '汲道', pinyin: 'jí dào'}, {char: '汲道', pinyin: 'jī dào'}], answer: 0,
      explain: '「汲」讀第二聲 jí，汲水就是打水。', hint: '「汲」是第二聲 jí 喔。'},
    {word: '饒子', focus: '饒', line: '乃令曰：「前有大梅林，饒子，甘酸可以解渴。」', task: '「饒子」的「饒」怎樣讀？', choices: [{char: '饒子', pinyin: 'ráo zǐ'}, {char: '饒子', pinyin: 'yáo zǐ'}], answer: 0,
      explain: '「饒」讀 ráo，饒子就是結了很多果子。', hint: '「饒」讀 ráo，不讀 yáo 喔。'},
    {word: '甘酸', focus: '酸', line: '乃令曰：「前有大梅林，饒子，甘酸可以解渴。」', task: '「甘酸」的「酸」怎樣讀？', choices: [{char: '甘酸', pinyin: 'gān suān'}, {char: '甘酸', pinyin: 'gān shuān'}], answer: 0,
      explain: '「酸」是平舌音 suān，舌頭平平的。', hint: '「酸」是平舌音 suān 喔。'},
    {word: '士卒', focus: '卒', line: '士卒聞之，口皆出水', task: '「士卒」的「卒」怎樣讀？', choices: [{char: '士卒', pinyin: 'shì zú'}, {char: '士卒', pinyin: 'shì cù'}], answer: 0,
      explain: '「卒」讀 zú，士卒就是士兵。', hint: '「卒」讀 zú 喔。'},
    {word: '乘此', focus: '乘', line: '乘此得及前源', task: '「乘此」的「乘」怎樣讀？', choices: [{char: '乘此', pinyin: 'chéng cǐ'}, {char: '乘此', pinyin: 'shèng cǐ'}], answer: 0,
      explain: '「乘」讀 chéng，乘此就是趁着這個機會。', hint: '「乘」讀 chéng，不讀 shèng 喔。'}
  ],
  // 【注釋】行役、失汲道、饒子；【賞析重點】成語的意思
  meanings: [
    {word: '行役', pinyin: 'xíng yì', line: '魏武行役失汲道，軍皆渴', task: '「行役」是甚麼意思？', choices: ['行軍', '走路回家', '去做買賣'], answer: 0,
      explain: '行役就是行軍，曹操正帶着軍隊趕路。'},
    {word: '失汲道', pinyin: 'shī jí dào', line: '魏武行役失汲道，軍皆渴', task: '「失汲道」是甚麼意思？', choices: ['找不到通向水源的路', '水桶丟了', '路上沒有樹'], answer: 0,
      explain: '「汲」是取水，失汲道就是找不到通向水源的路。'},
    {word: '饒子', pinyin: 'ráo zǐ', line: '乃令曰：「前有大梅林，饒子，甘酸可以解渴。」', task: '「饒子」是甚麼意思？', choices: ['果實很多', '有很多孩子', '樹葉很多'], answer: 0,
      explain: '「饒」是多，饒子就是梅樹上結了很多果子。'},
    {word: '望梅止渴', pinyin: 'wàng méi zhǐ kě', line: '', task: '成語「望梅止渴」比喻甚麼？', choices: ['用想像來安慰自己', '吃梅子可以解渴', '走路要看前面'], answer: 0,
      explain: '軍隊其實沒有吃到梅子，是用想像來安慰自己。'}
  ],
  // 默書：易錯字
  glyphs: [
    {line: '魏武行役失汲道，軍皆渴', index: 5, choices: ['汲', '吸', '級'], answer: 0, explain: '「汲」是三點水，取水要用水。'},
    {line: '乃令曰：「前有大梅林，饒子，甘酸可以解渴。」', text: '前有大梅林，饒子', index: 6, choices: ['饒', '繞', '燒'], answer: 0, explain: '「饒」是食字旁，吃的東西多。'},
    {line: '魏武行役失汲道，軍皆渴', index: 10, choices: ['渴', '喝', '竭'], answer: 0, explain: '「渴」是三點水，口渴想喝水。'}
  ],
  // 【想一想】3
  think: {task: '想一想：如果你是曹操，你會怎樣做？', ask: '軍隊又累又渴，如果你是曹操，你會用甚麼方法？',
    say: '想一想：軍隊又累又渴，如果你是曹操，你會用甚麼方法？',
    choices: [
      {text: '說前面有梅林', reply: '這就是曹操的妙計！先讓大家有力氣走下去。'},
      {text: '派人先去找水源', reply: '好主意！找到水源，才能真正解渴。'},
      {text: '和士兵一起唱歌打氣', reply: '真暖心！大家一起打氣，就不怕累了。'}
    ]},
  sequence: true,
  lines: ['魏武行役失汲道，軍皆渴', '乃令曰：「前有大梅林，饒子，甘酸可以解渴。」', '士卒聞之，口皆出水', '乘此得及前源'],
  tasks: {meaning: '這個詞語是甚麼意思？', order: '故事的句子亂了，按順序點一點。', glyph: '默書小練習：選出空格裏的字。', pick: '聽兩個讀法，選對的那個。', done: '軍隊走到前面的水源了！'},
  say: {
    meaning: '我們來看看詩裏的詞語是甚麼意思。',
    order: '故事的次序亂了。從第一句開始，按順序點一點。',
    orderDone: '整個故事排好了，真棒！',
    glyph: '默書小練習：聽句子，選出空格裏的字。',
    pick: '曹操的軍隊口渴了。聽兩個讀法，選對的，就能往前走一步喔！',
    done: '真棒！大家想到梅子，口水都出來了，終於走到水源。'
  },
  rule: '多音字要看意思讀；平舌 z c s、翹舌 zh ch sh 要分清。',
  endTitle: '乘此得及前源',
  endLine: '讀音、詞語、故事都學會了喔！',
  knowledge: '多音字與易錯音：渴 kě、汲 jí、饒 ráo、酸 suān、卒 zú、乘 chéng；行役＝行軍，失汲道＝找不到通向水源的路，饒子＝果實很多；望梅止渴＝用想像來安慰自己；默書易錯字：汲、饒、渴'
});

export function mountPlumMarch(holder, options = {}) {
  return mountEarGame(holder, PLUM_MARCH, options);
}
