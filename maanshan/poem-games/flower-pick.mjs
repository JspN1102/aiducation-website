import {mountSoundQuest, wordItem, writeItem, markOf} from './sound-quest.mjs?v=20261030-round3';

// 金縷衣「花開堪折」(三年級，默書四): one bud opens at a time on the crab-apple branch; answer before the flower
// fades (花開堪折直須折). A faded flower is not a mistake, a new one opens with the same question. The rounds
// follow the Education Bureau notes: 讀準字音 (多音字 少, 折, 空; 勸, 縷 from 注釋), 字詞小解釋 from 注釋 (堪,
// 直須, 惜取), the two 對比 of 賞析 (莫惜 and 惜取, 花開 and 無花), 默書小幫手 (勸, 縷, the four verses in
// order), and 想一想 1 (一寸光陰一寸金) to close.
// The stage is in the 1200×800 coordinates of media/jin-lv-yi/game/stage.webp.
const L1 = '勸君莫惜金縷衣', L2 = '勸君惜取少年時', L3 = '花開堪折直須折', L4 = '莫待無花空折枝';
const READ = {round: 1, roundName: '第一關　讀準字音', task: '花開了！趁花還開着，選出這個字在詩裏的讀音，把花摘下來。'};
const pick = (id, line, index, pinyin, right, wrong, explain, hint) => ({
 id, kind: 'choice', line, index, pinyin, answer: right.id, options: [right, wrong].sort((a, b) => a.id.localeCompare(b.id)),
 reveal: true, ...READ, prompt: `「${Array.from(line)[index]}」在詩裏讀哪一個音？`, explain, hints: {[wrong.id]: hint}
});
const WORD = {round: 2, roundName: '第二關　字詞小解釋', task: '書上的注釋說了甚麼？選出詞語在詩裏的意思。'};
const PAIR = {round: 3, roundName: '第三關　兩兩對比', task: '這首詩用了兩組對比。找出和發亮的詞意思相反的那個詞。'};
const WRITE = {round: 4, roundName: '第四關　默書小幫手', task: '默書時要寫對字，也要記得句子的次序。'};

export const ITEMS = [
 pick('quan', L1, 0, 'quàn', {id: 'quan4', label: 'quàn', small: '勸告'}, {id: 'quan2', label: 'quán', small: '權力的權'},
  '「勸君」是勸你，「勸」讀第四聲 quàn。', '「勸」的聲音是往下落的喔，不是往上揚。'),
 pick('lv', L1, 5, 'lǚ', {id: 'lv3', label: 'lǚ', small: '一縷線'}, {id: 'lou2', label: 'lóu', small: '高樓的樓'},
  '注釋說：「縷」讀 lǚ，「金縷衣」是用金線編織的華貴衣服。', '「縷」是絲線的意思，和「樓」長得像，讀音不同喔。'),
 pick('shao', L2, 4, 'shào', {id: 'shao4', label: 'shào', small: '少年'}, {id: 'shao3', label: 'shǎo', small: '多少'},
  '「少年」是年紀輕的時候，讀 shào。', '這裏說的是年輕的時候，不是「多少」喔。'),
 pick('zhe', L3, 3, 'zhé', {id: 'zhe2', label: 'zhé', small: '折斷'}, {id: 'she2', label: 'shé', small: '折本'},
  '「折」花是把花枝摘下來，讀 zhé。', '摘花是把花枝折斷，想想是哪一個讀音喔。'),
 pick('kong', L4, 4, 'kōng', {id: 'kong1', label: 'kōng', small: '天空'}, {id: 'kong4', label: 'kòng', small: '有空'},
  '「空折枝」是只能白白折下空枝，讀 kōng。', '這裏是「白白地、甚麼都沒有」的意思喔。'),
 wordItem('kan', L3, 2, 1, '「堪」是甚麼意思？', '能夠', ['不想', '已經'],
  '注釋說：「堪」是能夠。「花開堪折」就是花開了，可以摘了。', '花開了，就「可以」怎樣呢？', WORD),
 wordItem('zhixu', L3, 4, 2, '「直須」是甚麼意思？', '正應當', ['直直地', '不需要'],
  '注釋說：「直須」是正應當。花開了，就應當馬上摘。', '花開了不摘，就會錯過喔。詩人勸我們「應該」怎樣？', WORD),
 wordItem('xiqu', L2, 2, 2, '「惜取」是甚麼意思？', '珍惜', ['可惜', '拿取'],
  '注釋說：「惜取」是珍惜。要好好珍惜年少的時光。', '少年時光很寶貴，要好好「愛護」它喔。', WORD),
 wordItem('moxi', L1, 2, 2, '「莫惜」是不要愛惜。第二句哪個詞和它意思相反？', '惜取', ['勸君', '少年'],
  '「莫惜」和「惜取」是一對反義詞：金縷衣不必愛惜，少年時光卻要珍惜。', '找第二句裏也有「惜」字的那個詞喔。', PAIR),
 wordItem('wuhua', L3, 0, 2, '「花開」和最後一句哪個詞是對比？', '無花', ['莫待', '折枝'],
  '「花開」對「無花」：花開時要及時摘，等到無花，就只能折下空枝了。', '花開了的相反是甚麼？在最後一句找一找。', PAIR),
 writeItem('xie_quan', L1, 0, 'quàn', [['歡', '歡樂'], ['勸', '勸告'], ['觀', '觀看']],
  '「勸」是用力地說好話，所以右邊是「力」。', '勸人要出力說好話，找右邊是「力」的字喔。', WRITE),
 writeItem('xie_lv', L1, 5, 'lǚ', [['樓', '高樓'], ['縷', '金縷衣'], ['屢', '屢次']],
  '「縷」是絲線，所以是「糸」字旁。', '金縷衣是用金線織的，找「糸」字旁的字喔。', WRITE),
 {id: 'order', kind: 'order', line: L1, ...WRITE, prompt: '按詩的次序，一句一句點出來。',
  options: [3, 1, 0, 2].map(i => ({id: `v${i + 1}`, label: [L1, L2, L3, L4][i]})), answer: ['v1', 'v2', 'v3', 'v4'],
  explain: '四句都排好了！兩句「勸君」開頭，兩句用折花作比喻。',
  hint: '頭兩句都用「勸君」開頭，先說金縷衣，再說少年時；後兩句先是花開，最後才是無花喔。'},
 {id: 'think', kind: 'think', line: L2, round: 5, roundName: '第五關　想一想',
  task: '想一想：「一寸光陰一寸金，寸金難買寸光陰。」你覺得這句話說得對嗎？',
  prompt: '選一個你最同意的想法。',
  options: [{id: 'gold', label: '對！時間像金子一樣寶貴'}, {id: 'buy', label: '對！錢也買不回時間'}, {id: 'more', label: '時間比金子還寶貴'}, {id: 'plan', label: '我要定好計劃，用好每一天'}],
  replies: {
   gold: '說得好！就像詩裏的少年時光，要好好珍惜喔。',
   buy: '說得好！金縷衣可以再做，時間卻不會回來。',
   more: '你想得真深！時間過去了，多少金子也換不回來。',
   plan: '真棒！定好計劃，一步一步做完，就不會白白浪費時間。'
  },
  explain: '珍惜時間，就像花開時趕快摘花喔！'}
];

// Buds sit on the painted branch; the open flower shows its character, and a ring counts down its bloom.
const SPOTS = [[262, 80], [453, 194], [190, 350], [378, 410], [672, 222], [790, 285], [1016, 262], [1122, 365], [80, 200], [320, 150], [560, 175], [700, 330], [920, 330], [1150, 280]];
const PETALS = Array.from({length: 5}, (_, i) => `<ellipse class="fp-petal" cx="30" cy="15" rx="10" ry="14" transform="rotate(${i * 72} 30 30)"/>`).join('');
const FLOWER = `<svg viewBox="0 0 60 60" aria-hidden="true"><circle class="fp-ring" cx="30" cy="30" r="28" pathLength="100"/><g class="fp-bloom">${PETALS}<circle class="fp-heart" cx="30" cy="30" r="7"/></g><ellipse class="fp-bud" cx="30" cy="31" rx="9" ry="12"/></svg>`;

function stageHTML() {
 return ITEMS.map((item, i) => {
  const mark = markOf(item);
  return `<span class="fp-flower${mark.long ? ' is-long' : ''}" data-sq-item="${item.id}" style="left:${SPOTS[i][0] / 12}%;top:${SPOTS[i][1] / 8}%" aria-hidden="true">${FLOWER}<b>${mark.html}</b></span>`;
 }).join('');
}

export function mountFlowerPick(holder, options = {}) {
 return mountSoundQuest(holder, options, {
  id: 'flower', title: '花開堪折', image: 'jin-lv-yi/game/stage.webp', items: ITEMS, timer: 30,
  alt: '一枝海棠花從畫面上方伸出來，花苞點點；右下方的小桌上放着一件金線繡的衣服。',
  stageHTML, endTitle: '花開堪折直須折', endLine: '莫待無花空折枝',
  task: '花開了！趁花還開着，選出答案，把花摘下來。',
  intro: '海棠花一朵一朵地開。花不等人，答對了就快摘吧！花謝了也不怕，還會再開喔。',
  wiltText: '花謝了，別灰心！新的一朵又開了，再試一次喔。',
  doneText: '十四朵花都摘到了！珍惜好時光，就像珍惜花開。',
  doneFeedback: '你摘到了所有的花！讀準了字音，讀懂了詩人的勸告，還會默寫整首詩。按「聽全詩」，再聽一次吧。',
  knowledge: '「勸」讀 quàn，「縷」讀 lǚ，「少年」讀 shào，「折」花讀 zhé，「空折枝」讀 kōng。堪：能夠；直須：正應當；惜取：珍惜。莫惜對惜取，花開對無花。默書記住：勸（右邊是力）、縷（糸字旁）。',
  fullText: L1 + L2 + L3 + L4,
  solutionText: '答案：勸 quàn、縷 lǚ、少 shào、折 zhé、空 kōng；堪是能夠，直須是正應當，惜取是珍惜；莫惜對惜取，花開對無花；默書寫「勸、縷」；詩句次序：勸君莫惜金縷衣，勸君惜取少年時，花開堪折直須折，莫待無花空折枝。',
  replayText: '新的花苞又長出來了，再摘一次吧！'
 });
}
