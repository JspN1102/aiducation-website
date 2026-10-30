import {mountSoundQuest, wordItem, writeItem} from './sound-quest.mjs?v=20261030-round3';

// 遊子吟「慈母縫衣」(二年級，默書五): every right answer is one stitch on the son's robe. The rounds follow the
// Education Bureau notes: 讀準字音 (平舌 z c s / 翹舌 zh ch sh, 多音字 縫), 字詞小解釋 from 注釋 (遊子, 寸草,
// 三春暉), 默書小幫手 for the characters often written wrong (慈, 縫, 暉), the six verses in order, and
// 想一想 2–3 (how a child can repay a mother's love, a 心意卡) to close.
// The stage is in the 1200×800 coordinates of media/you-zi-yin/game/stage.webp.
const L1 = '慈母手中線，遊子身上衣', L2 = '臨行密密縫，意恐遲遲歸', L3 = '誰言寸草心，報得三春暉';
const TONGUE = [{id: 'flat', label: '平舌音', small: 'z c s'}, {id: 'curl', label: '翹舌音', small: 'zh ch sh'}];
const FLAT = '平舌音：舌尖平平地碰着下牙背。', CURL = '翹舌音：舌尖翹起來，碰着上牙後面。';
const READ = {round: 1, roundName: '第一關　讀準字音'};
const tongue = (id, line, index, pinyin, answer, initial) => ({
 id, kind: 'binary', line, index, pinyin, answer, ...READ,
 prompt: `「${Array.from(line)[index]}」是平舌音，還是翹舌音？`,
 explain: `「${Array.from(line)[index]}」讀 ${pinyin}，聲母是 ${initial}，${answer === 'flat' ? FLAT : CURL}`,
 hints: answer === 'flat'
  ? {curl: `它的聲母是 ${initial}，後面沒有 h 喔，舌尖不用翹起來。再試一次！`}
  : {flat: `它的聲母是 ${initial}，後面有 h 喔，舌尖要翹起來。再試一次！`}
});
const WORD = {round: 2, roundName: '第二關　字詞小解釋', task: '書上的注釋說了甚麼？選出詞語在詩裏的意思。'};
const WRITE = {round: 3, roundName: '第三關　默書小幫手', task: '默書時最容易寫錯這些字。看看空格，選出正確的字。'};
const VERSES = ['慈母手中線', '遊子身上衣', '臨行密密縫', '意恐遲遲歸', '誰言寸草心', '報得三春暉'];

export const ITEMS = [
 tongue('ci', L1, 0, 'cí', 'flat', 'c'),
 tongue('shou', L1, 2, 'shǒu', 'curl', 'sh'),
 tongue('zi', L1, 7, 'zǐ', 'flat', 'z'),
 tongue('shui', L3, 0, 'shuí', 'curl', 'sh'),
 {id: 'feng', kind: 'choice', line: L2, index: 4, pinyin: 'féng', answer: 'feng2', reveal: true, ...READ,
  options: [{id: 'feng2', label: 'féng', small: '縫衣服'}, {id: 'feng4', label: 'fèng', small: '門縫'}],
  prompt: '「縫」有兩個讀音，在這句詩裏讀哪一個？',
  explain: '「密密縫」是媽媽一針一針地縫衣服，是動作，所以讀 féng。',
  hints: {feng4: '想一想：媽媽在做甚麼？是在縫衣服喔。'}},
 wordItem('youzi', L1, 6, 2, '「遊子」是甚麼人？', '離家在外地遠遊的人', ['喜歡遊玩的小孩子', '在河裏游泳的人'],
  '注釋說：「遊子」是離家在外地遠遊的人，就是要出遠門的孩子。', '詩裏的孩子快要出門遠行了喔。', WORD),
 wordItem('cuncao', L3, 2, 2, '「寸草」在詩裏比喻誰？', '小草，比喻兒女', ['一寸長的布', '田裏的稻草'],
  '「寸草」是小草，比喻兒女。小草的心意，怎能報答春天的陽光呢？', '小草要靠陽光才能長大，就像誰要靠媽媽照顧？', WORD),
 wordItem('chunhui', L3, 8, 3, '「三春暉」比喻甚麼？', '春天的陽光，比喻媽媽的愛', ['三個春天的雨水', '三盞明亮的燈'],
  '「三春暉」是春天的陽光，比喻媽媽對子女深厚的愛。', '「暉」是陽光喔，又溫暖又明亮。', WORD),
 writeItem('xie_ci', L1, 0, 'cí', [['磁', '磁石'], ['慈', '慈母'], ['詞', '生詞']],
  '「慈母」是慈愛的媽媽，「慈」的下面是「心」。', '媽媽愛孩子要用心，找下面有「心」的那個字喔。', WRITE),
 writeItem('xie_feng', L2, 4, 'féng', [['逢', '相逢'], ['峰', '山峰'], ['縫', '縫衣服']],
  '縫衣服要用線，所以「縫」是「糸」字旁。', '縫衣服要用針和線，找有「糸」字旁的字喔。', WRITE),
 writeItem('xie_hui', L3, 10, 'huī', [['輝', '光輝'], ['暉', '春暉'], ['揮', '揮手']],
  '「暉」是陽光，和太陽有關，所以是「日」字旁。', '陽光從太陽來，找「日」字旁的字喔。', WRITE),
 {id: 'order', kind: 'order', line: L1, round: 4, roundName: '第四關　排排詩句',
  task: '默書要記得句子的次序。按次序點一點詩句，把整首詩排出來。',
  prompt: '先點第一句，再一句一句接下去。',
  options: [3, 0, 5, 2, 4, 1].map(i => ({id: `v${i + 1}`, label: VERSES[i]})),
  answer: VERSES.map((_, i) => `v${i + 1}`),
  explain: '六句詩都排好了！先寫媽媽縫衣，再寫媽媽的擔心，最後寫孩子的心意。',
  hint: '想想這首詩的意思：先說媽媽手中的線，再說縫衣，最後說小草和陽光喔。'},
 {id: 'think', kind: 'think', line: L3, round: 5, roundName: '第五關　想一想',
  task: '想一想：年紀還小的你，可以怎樣報答媽媽的愛？選一張心意卡吧！',
  prompt: '你想送給媽媽哪一張心意卡？',
  options: [{id: 'help', label: '幫媽媽收拾碗筷'}, {id: 'hug', label: '給媽媽一個大擁抱'}, {id: 'self', label: '自己的事自己做'}, {id: 'thanks', label: '對媽媽說：謝謝你！'}],
  replies: {
   help: '好貼心！幫媽媽做家務，媽媽就可以休息一下了。',
   hug: '好溫暖！一個大擁抱，媽媽一定很開心。',
   self: '真懂事！自己的事自己做，媽媽就少一點操心。',
   thanks: '說得好！把心裏的謝謝說出來，媽媽會很感動喔。'
  },
  explain: '每一個心意都很珍貴喔！'}
];

// One stitch per question along the robe's front edge, from the hem up to the mother's hands.
const P0 = [330, 735], C = [560, 690], P1 = [835, 440];
const at = t => [0, 1].map(k => (1 - t) ** 2 * P0[k] + 2 * (1 - t) * t * C[k] + t * t * P1[k]);
const STITCHES = ITEMS.map((_, i) => {const a = at((i + .15) / ITEMS.length), b = at((i + .7) / ITEMS.length); return {a, b};});
const NEEDLE = [748, 318];
const n = v => v.toFixed(1);

function stageHTML() {
 const guide = STITCHES.map(({a, b}) => `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`).join('');
 const sewn = STITCHES.map(({a, b}, i) => `<path data-sq-n="${i + 1}" d="M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}"/>`).join('');
 return `<div class="sr-glow" aria-hidden="true"></div>
 <svg class="sq-art sr-art" viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden="true">
  <path class="sr-guide" d="${guide}"/>
  <path class="sr-thread" d=""/>
  <g class="sr-sewn">${sewn}</g>
  <circle class="sr-needle" r="9" cx="${P0[0]}" cy="${P0[1]}"/>
 </svg>
 <div class="sr-count" aria-hidden="true"><b>0</b> / ${ITEMS.length} 針</div>`;
}
function paint(root, {solved: k, total, finished}) {
 const svg = root.querySelector('.sr-art');
 root.querySelector('.sr-count b').textContent = String(k);
 const needle = svg.querySelector('.sr-needle'), thread = svg.querySelector('.sr-thread');
 const tip = finished || k >= total ? STITCHES[total - 1].b : STITCHES[k].a;
 needle.setAttribute('cx', n(tip[0])); needle.setAttribute('cy', n(tip[1]));
 thread.setAttribute('d', finished || k >= total ? '' : `M${NEEDLE[0]} ${NEEDLE[1]}Q${n((NEEDLE[0] + tip[0]) / 2 - 40)} ${n((NEEDLE[1] + tip[1]) / 2 + 60)} ${n(tip[0])} ${n(tip[1])}`);
}

export function mountStitchRobe(holder, options = {}) {
 return mountSoundQuest(holder, options, {
  id: 'stitch', title: '慈母縫衣', image: 'you-zi-yin/game/stage.webp', items: ITEMS, options: TONGUE,
  alt: '油燈下，媽媽一針一針地為快要出門的孩子縫長衣，門邊放着包袱和雨傘，窗外有月亮。',
  stageHTML, paint, endTitle: '報得三春暉', endLine: '慈母手中線，遊子身上衣',
  task: '聽一聽，這個字是平舌音還是翹舌音？答對了，媽媽就縫一針。',
  intro: '媽媽要為孩子縫一件遠行的長衣。每答對一題，就縫上一針喔！',
  doneText: '長衣縫好了！十三針，針針都是媽媽的心意。',
  doneFeedback: '長衣縫好了！你讀準了字音，記住了字詞，還會默寫難字。按「聽全詩」，再聽一次吧。',
  knowledge: '平舌音 z、c、s（慈、子）舌尖平；翹舌音 zh、ch、sh（手、誰）舌尖翹；「密密縫」讀 féng。遊子：離家遠遊的人；寸草：比喻兒女；三春暉：比喻媽媽的愛。默書記住：慈（下面是心）、縫（糸字旁）、暉（日字旁）。',
  fullText: L1 + L2 + L3,
  solutionText: '答案：慈、子是平舌音，手、誰是翹舌音，縫讀 féng；遊子是離家遠遊的人，寸草比喻兒女，三春暉比喻媽媽的愛；默書寫「慈、縫、暉」；詩句次序：慈母手中線，遊子身上衣，臨行密密縫，意恐遲遲歸，誰言寸草心，報得三春暉。',
  replayText: '新的布料準備好了，再縫一次吧！'
 });
}
