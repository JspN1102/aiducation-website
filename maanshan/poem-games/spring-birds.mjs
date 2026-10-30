import {mountEarGame, toneSVG} from './ear-core.mjs?v=20261030-round3';

/** 《春曉》「小鳥回枝頭」: four peach branches are the four tones. A bird sings one character of the poem;
 *  the pupil sends it to the branch of its tone, then picks the right reading of 「覺」 and 「少」. */
export const SPRING_BIRDS = Object.freeze({
  theme: 'spring',
  title: '小鳥回枝頭',
  researchPrefix: 'game.birds',
  backdrop: 'chun-xiao/game/backdrop.webp',
  alt: '春天的院子，桃花開了',
  carrier: 'chun-xiao/game/bird-fly.webp',
  choiceArt: 'chun-xiao/game/bird-perch.webp',
  targetGroup: '四根樹枝，四個聲調',
  loading: '春天的院子正在打開…',
  targets: [
    {id: 't1', label: '第一聲', icon: toneSVG(1), aria: '第一聲的樹枝', x: 27, y: 29, w: 31, art: 'chun-xiao/game/branch-a.webp', example: {char: '花', pinyin: 'huā'}, hint: '第一聲：花 huā，平平的。'},
    {id: 't2', label: '第二聲', icon: toneSVG(2), aria: '第二聲的樹枝', x: 73, y: 29, w: 31, art: 'chun-xiao/game/branch-b.webp', example: {char: '來', pinyin: 'lái'}, hint: '第二聲：來 lái，往上揚。'},
    {id: 't3', label: '第三聲', icon: toneSVG(3), aria: '第三聲的樹枝', x: 27, y: 72, w: 31, art: 'chun-xiao/game/branch-b.webp', example: {char: '曉', pinyin: 'xiǎo'}, hint: '第三聲：曉 xiǎo，先降後升。'},
    {id: 't4', label: '第四聲', icon: toneSVG(4), aria: '第四聲的樹枝', x: 73, y: 72, w: 31, art: 'chun-xiao/game/branch-a.webp', example: {char: '落', pinyin: 'luò'}, hint: '第四聲：落 luò，往下降。'}
  ],
  items: [
    {char: '春', pinyin: 'chūn', target: 't1'},
    {char: '風', pinyin: 'fēng', target: 't1'},
    {char: '眠', pinyin: 'mián', target: 't2'},
    {char: '啼', pinyin: 'tí', target: 't2'},
    {char: '鳥', pinyin: 'niǎo', target: 't3'},
    {char: '雨', pinyin: 'yǔ', target: 't3'},
    {char: '處', pinyin: 'chù', target: 't4'},
    {char: '夜', pinyin: 'yè', target: 't4'}
  ],
  picks: [
    {word: '不覺', focus: '覺', line: '春眠不覺曉', task: '「不覺」的「覺」怎樣讀？', choices: [{char: '不覺', pinyin: 'bù jué'}, {char: '不覺', pinyin: 'bù jiào'}], answer: 0,
      explain: '「不覺」讀 bù jué，就是不知不覺。', hint: '「不覺」的「覺」讀 jué，不讀 jiào 喔。'},
    {word: '多少', focus: '少', line: '花落知多少', task: '「多少」的「少」怎樣讀？', choices: [{char: '多少', pinyin: 'duō shǎo'}, {char: '多少', pinyin: 'duō shào'}], answer: 0,
      explain: '「多少」讀 duō shǎo，「少」是第三聲。', hint: '「多少」的「少」是第三聲 shǎo 喔。'}
  ],
  // 【注釋】春曉、不覺曉
  meanings: [
    {word: '春曉', pinyin: 'chūn xiǎo', line: '', task: '題目「春曉」是甚麼意思？', choices: ['春天的早晨', '春天的晚上'], answer: 0,
      explain: '「曉」是天剛亮，春曉就是春天的早晨。'},
    {word: '不覺曉', pinyin: 'bù jué xiǎo', line: '春眠不覺曉', task: '「不覺曉」是甚麼意思？', choices: ['天亮了都不知道', '很早就起來了'], answer: 0,
      explain: '春天睡得香，天亮了都不知道。'}
  ],
  // 默書：易錯字
  glyphs: [
    {line: '處處聞啼鳥', index: 3, choices: ['啼', '蹄'], answer: 0, explain: '「啼」是口字旁，小鳥用嘴巴叫。'},
    {line: '花落知多少', index: 4, choices: ['少', '小'], answer: 0, explain: '「多少」的「少」，下面多一撇喔。'},
    {line: '春眠不覺曉', index: 4, choices: ['曉', '燒'], answer: 0, explain: '「曉」是日字旁，太陽出來，天亮了。'}
  ],
  // 【想一想】4
  think: {task: '想一想：花被風雨打落了，你會怎樣？', ask: '如果你種的花，一夜風雨後被打落了，你會怎樣？',
    say: '想一想：如果你種的花，一夜風雨後被打落了，你會怎樣？選一個你喜歡的答案。',
    choices: [
      {text: '有點難過', reply: '有點難過，因為你很愛惜花兒。詩人也是這樣，想着花落知多少。'},
      {text: '把花扶起來', reply: '你真細心！好好照顧花兒，它們會更漂亮。'},
      {text: '明年再種新的花', reply: '好主意！春天還會再來，花兒也會再開。'}
    ]},
  sequence: true,
  lines: ['春眠不覺曉', '處處聞啼鳥', '夜來風雨聲', '花落知多少'],
  tasks: {meaning: '這個詞語是甚麼意思？', order: '詩句亂了，按順序點一點。', glyph: '默書小練習：選出空格裏的字。', warm: '先點每根樹枝，聽聽四個聲調。', sort: '聽字音，點小鳥要飛去的樹枝。', pick: '聽兩個讀法，選對的那個。', done: '小鳥都回到枝頭了！'},
  say: {
    meaning: '我們來看看詩裏的詞語是甚麼意思。',
    order: '詩句的次序亂了。從第一句開始，按順序點一點。',
    orderDone: '全首詩排好了，真棒！',
    glyph: '默書小練習：聽詩句，選出空格裏的字。',
    warm: '點一點每根樹枝，聽聽四個聲調。',
    ready: '四個聲調都聽過了，按開始喔。',
    sort: '小鳥唱一個字，它是第幾聲？點那根樹枝。',
    pick: '聽兩個讀法，選對的那個。',
    done: '真棒！小鳥都回家了，處處聞啼鳥。'
  },
  rightText: (it, t) => `「${it.char}」是${t.label}。`,
  hintText: (it, t) => `聽：「${it.char}」${it.pinyin}，是${t.label}喔。`,
  warmNote: '第一聲平平，第二聲往上，第三聲先降後升，第四聲往下。',
  rule: '第一聲平平，第二聲往上，第三聲先降後升，第四聲往下。',
  endTitle: '處處聞啼鳥',
  endLine: '聲調、詞語、詩句都學會了喔！',
  knowledge: '聲調：第一聲平、第二聲揚、第三聲降升、第四聲降；多音字「覺」讀 jué、「少」讀 shǎo；春曉＝春天的早晨，不覺曉＝天亮了都不知道；默書易錯字：啼（口字旁）、少、曉（日字旁）'
});

export function mountSpringBirds(holder, options = {}) {
  return mountEarGame(holder, SPRING_BIRDS, options);
}
