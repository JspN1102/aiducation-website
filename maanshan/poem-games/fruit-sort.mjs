import {mountSoundQuest, wordItem, writeItem, markOf} from './sound-quest.mjs?v=20261030-round3';

// 贈劉景文「橙黃橘綠」(三年級，默書五): tangerines on the tree carry the poem's questions. The rounds follow the
// Education Bureau notes: 前鼻音 (-n) or 後鼻音 (-ng) baskets (drag a fruit or use the buttons), 讀準字音
// (一 變調, 綠), 字詞小解釋 from 注釋 (擎, 傲霜), 賞析 (the 流水對 and 想一想 1: why 荷殘菊敗 comes first),
// 默書小幫手 (須, 傲, the four verses in order), and 想一想 2 (a plant for your own character) to close. An answered fruit
// on the tree turns golden.
// The stage is in the 1020×680 coordinates of media/zeng-liu-jing-wen/game/stage.webp.
const L1 = '荷盡已無擎雨蓋', L2 = '菊殘猶有傲霜枝', L3 = '一年好景君須記', L4 = '最是橙黃橘綠時';
const NASAL = [{id: 'front', label: '前鼻音', small: '-n'}, {id: 'back', label: '後鼻音', small: '-ng'}];
const nasal = (id, line, index, pinyin, answer, final) => ({
 id, kind: 'binary', line, index, pinyin, answer, round: 1, roundName: '第一關　前鼻音還是後鼻音',
 prompt: `「${Array.from(line)[index]}」是前鼻音，還是後鼻音？`,
 explain: `「${Array.from(line)[index]}」讀 ${pinyin}，韻母 ${final} ${answer === 'front' ? '收在 n，舌尖頂住上牙後面，是前鼻音。' : '收在 ng，舌根往後抬，是後鼻音。'}`,
 hints: answer === 'front'
  ? {back: '讀完時舌尖要頂住上牙後面喔，聲音短一點。再聽聽！'}
  : {front: '讀完時聲音要從鼻子後面出來，嘴巴微微張開喔。再聽聽！'}
});
const READ = {round: 2, roundName: '第二關　讀準字音', reveal: true, task: '想想詩的意思和後面的字，選出詩裏的讀音，把果子變成金黃色。'};
const WORD = {round: 3, roundName: '第三關　字詞小解釋', task: '書上的注釋說了甚麼？選出詞語在詩裏的意思。'};
const ART = {round: 4, roundName: '第四關　詩人的巧思', task: '讀懂詩人怎樣寫：兩句詩怎樣相對？為甚麼這樣寫？'};
const WRITE = {round: 5, roundName: '第五關　默書小幫手', task: '默書時最容易寫錯這些字。看看空格，選出正確的字。'};

export const ITEMS = [
 nasal('jin', L1, 1, 'jìn', 'front', 'in'),
 nasal('qing', L1, 4, 'qíng', 'back', 'ing'),
 nasal('can', L2, 1, 'cán', 'front', 'an'),
 nasal('shuang', L2, 5, 'shuāng', 'back', 'uang'),
 nasal('jun', L3, 4, 'jūn', 'front', 'ün'),
 nasal('cheng', L4, 2, 'chéng', 'back', 'eng'),
 {id: 'yi', kind: 'choice', line: L3, index: 0, pinyin: 'yì', answer: 'yi4', ...READ,
  options: [{id: 'yi1', label: 'yī', small: '一、二、三'}, {id: 'yi2', label: 'yí', small: '一個'}, {id: 'yi4', label: 'yì', small: '一起'}],
  prompt: '「一」在「一年」裏讀哪一個音？',
  explain: '「一」後面的「年」是第二聲，「一」要變成第四聲，讀 yì nián。',
  hints: {yi1: '「一」單獨讀才是 yī。後面有字時，它的聲調會變喔。', yi2: '「一」在第四聲前面才讀 yí，「年」是第二聲喔。'}},
 {id: 'lv', kind: 'choice', line: L4, index: 5, pinyin: 'lǜ', answer: 'lv4', ...READ,
  options: [{id: 'lu4', label: 'lù', small: '綠林'}, {id: 'lv4', label: 'lǜ', small: '綠色'}],
  prompt: '「綠」在「橘綠」裏讀哪一個音？',
  explain: '「橘綠」是橘子還青青綠綠的，說顏色讀 lǜ，嘴唇要圓圓地撮起來。', hints: {lu4: '說顏色時要讀 ü，嘴唇撮圓喔。'}},
 wordItem('qing_m', L1, 4, 1, '「擎」是甚麼意思？', '舉起', ['敬重', '看見'],
  '注釋說：「擎」是舉的意思。「擎雨蓋」就是舉着擋雨的傘子，指像傘子一樣的荷葉。', '荷葉像一把傘，荷莖把它怎樣了？', WORD),
 wordItem('aoshuang', L2, 4, 2, '「傲霜」是甚麼意思？', '不怕霜打', ['被霜打壞', '像霜一樣白'],
  '「傲霜」是不怕霜打。花謝了，菊花的枝還是挺拔地站着。', '菊花謝了，枝還「猶有」，還在喔。', WORD),
 wordItem('duizi', L1, 4, 3, '「擎雨蓋」和下一句哪個詞相對？', '傲霜枝', ['猶有', '橘綠時'],
  '這兩句是「流水對」：荷盡對菊殘，已無對猶有，擎雨蓋對傲霜枝。字面相對，意思又連在一起。', '找下一句裏同樣是三個字、也在句子末尾的詞喔。', {...ART, mark: '對'}),
 wordItem('why', undefined, undefined, undefined, '為甚麼詩人先寫荷殘菊敗，才說橙黃橘綠是一年好景？', '用荷、菊的衰殘，襯托橙橘最美', ['因為詩人不喜歡荷花和菊花', '因為冬天只有橙和橘'],
  '對！荷不如菊，菊不如橙橘，「已無」、「猶有」、「最是」一層一層襯托，突出橙黃橘綠最好看。', '想想「已無」、「猶有」、「最是」，是不是一個比一個好？', {...ART, line: L3, mark: '景'}),
 writeItem('xie_xu', L3, 5, 'xū', [['需', '需要'], ['須', '必須'], ['鬚', '鬍鬚']],
  '「君須記」是你應該記住，「須」是必須的「須」。', '「須記」是「一定要記住」，找「必須」的「須」喔。', WRITE),
 writeItem('xie_ao', L2, 4, 'ào', [['熬', '熬湯'], ['遨', '遨遊'], ['傲', '驕傲']],
  '「傲霜」說菊花很有骨氣，「傲」是人字旁，像一個挺直身子的人。', '菊花像一個挺直身子的人，找人字旁的字喔。', WRITE),
 {id: 'order', kind: 'order', line: L1, ...WRITE, task: '默書還要記得句子的次序。按次序點一點詩句，把整首詩排出來。', prompt: '按詩的次序，一句一句點出來。',
  options: [2, 0, 3, 1].map(i => ({id: `v${i + 1}`, label: [L1, L2, L3, L4][i]})), answer: ['v1', 'v2', 'v3', 'v4'],
  explain: '四句都排好了！先寫荷殘菊敗，再說一年好景，最後是橙黃橘綠。',
  hint: '先是荷，再是菊，然後勸你記住好景，最後才是橙黃橘綠喔。'},
 {id: 'think', kind: 'think', line: L4, round: 6, roundName: '第六關　想一想',
  task: '詩人用橘樹比喻劉景文品格高尚。想一想：哪一種植物最像你？',
  prompt: '選一種植物來代表你自己吧！',
  options: [{id: 'orange', label: '橘樹：品格高尚'}, {id: 'bamboo', label: '竹子：正直有節'}, {id: 'sunflower', label: '向日葵：樂觀向上'}, {id: 'plum', label: '梅花：不怕寒冷'}],
  replies: {
   orange: '你選了橘樹！和蘇軾稱讚劉景文一樣，做一個品格高尚的人。',
   bamboo: '你選了竹子！一節一節往上長，做一個正直的人。',
   sunflower: '你選了向日葵！總是向着太陽，天天都開開心心。',
   plum: '你選了梅花！越冷越開花，遇到困難也不怕。'
  },
  explain: '每一種植物都有它的好品格喔！'}
];

// Fruits hang where the painted tree has room; the baskets are the two painted ones.
const FRUITS = [[150, 120], [262, 58], [372, 150], [452, 62], [560, 128], [650, 196], [742, 140], [300, 262], [470, 238], [585, 300], [205, 345], [95, 238], [392, 330], [700, 275], [812, 205], [660, 95]];
const BASKETS = {front: [118, 585, 132, 92], back: [718, 615, 136, 80]};
const place = (x, y) => [`${(x / 10.2).toFixed(2)}%`, `${(y / 6.8).toFixed(2)}%`];
const pct = (x, y) => {const [l, t] = place(x, y); return `left:${l};top:${t}`;};
const put = (el, x, y) => {[el.style.left, el.style.top] = place(x, y);};
const ORANGE = '<svg viewBox="0 0 60 60" aria-hidden="true"><path class="fs-leaf" d="M30 9c5-7 14-7 18-4-4 6-11 8-18 4Z"/><circle class="fs-peel" cx="30" cy="34" r="22"/><circle class="fs-shine" cx="21" cy="25" r="6"/></svg>';

function stageHTML() {
 const baskets = Object.entries(BASKETS).map(([id, [x, y, w, h]]) => `<button type="button" class="fs-basket" data-sq-choose="${id}" style="${pct(x, y)};width:${(w / 10.2).toFixed(2)}%;height:${(h / 6.8).toFixed(2)}%" aria-label="放進${id === 'front' ? '前鼻音 -n' : '後鼻音 -ng'}籃子"><span>${id === 'front' ? '-n 前鼻音' : '-ng 後鼻音'}</span></button>`).join('');
 const fruits = ITEMS.map((item, i) => {
  const mark = markOf(item);
  if (item.kind !== 'binary') return `<span class="fs-fruit${mark.long ? ' is-long' : ''}" data-sq-item="${item.id}" style="${pct(...FRUITS[i])}" aria-hidden="true">${ORANGE}<b>${mark.html}</b></span>`;
  return `<button type="button" class="fs-fruit" data-sq-item="${item.id}" data-sq-drag style="${pct(...FRUITS[i])}" aria-label="果子「${mark.html}」，拖到籃子裏，或點一下聽讀音">${ORANGE}<b>${mark.html}</b></button>`;
 }).join('');
 return `${baskets}${fruits}`;
}
// A sorted fruit sits in its basket, three in each, in a small pile.
function paint(root, {solved}) {
 const counts = {front: 0, back: 0};
 ITEMS.forEach((item, i) => {
  const el = root.querySelector(`[data-sq-item="${item.id}"]`), into = item.kind === 'binary' && i < solved ? item.answer : '';
  if (!el) return;
  if (into) {
   const [x, y, w] = BASKETS[into], k = counts[into]++;
   put(el, x + (k - 1) * w * .26, y - 16 - (k % 2) * 9);
  } else put(el, ...FRUITS[i]);
  el.classList.toggle('is-basket', !!into);
 });
}

export function mountFruitSort(holder, options = {}) {
 return mountSoundQuest(holder, options, {
  id: 'fruit', title: '橙黃橘綠', image: 'zeng-liu-jing-wen/game/stage.webp', width: 1020, height: 680, items: ITEMS, options: NASAL,
  alt: '初冬的橘樹結滿果子，樹下有兩個空籃子，池塘裏荷葉已枯，籬笆邊的菊花還開着。',
  stageHTML, paint, endTitle: '一年好景君須記', endLine: '最是橙黃橘綠時',
  task: '把發亮的果子拖到籃子裏：前鼻音放左邊，後鼻音放右邊。也可以按旁邊的按鈕。',
  intro: '橘子熟了！聽聽果子上的字，收尾是前鼻音 n，還是後鼻音 ng？',
  doneText: '果子都收好了！這就是一年最好的風景。',
  doneFeedback: '豐收啦！你分清了前後鼻音，讀懂了詩人的巧思，還記住了難寫的字。按「聽全詩」，再聽一次吧。',
  knowledge: '前鼻音收在 n（盡、殘、君），後鼻音收在 ng（擎、霜、橙）；「一年」的「一」讀 yì，「橘綠」讀 lǜ。擎：舉起；傲霜：不怕霜打。荷盡對菊殘，擎雨蓋對傲霜枝；先寫荷殘菊敗，襯托橙黃橘綠最美。默書記住：須（必須）、傲（人字旁）。',
  fullText: L1 + L2 + L3 + L4,
  solutionText: '答案：盡、殘、君是前鼻音，擎、霜、橙是後鼻音；一讀 yì，綠讀 lǜ；擎是舉起，傲霜是不怕霜打；擎雨蓋對傲霜枝；先寫荷殘菊敗是為了襯托橙橘最美；默書寫「須、傲」；詩句次序：荷盡已無擎雨蓋，菊殘猶有傲霜枝，一年好景君須記，最是橙黃橘綠時。',
  replayText: '樹上又長滿果子了，再收一次吧！'
 });
}
