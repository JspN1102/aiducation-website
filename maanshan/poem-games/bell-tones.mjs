import {mountSoundQuest, wordItem, writeItem} from './sound-quest.mjs?v=20261030-round3';

// 楓橋夜泊「夜半鐘聲」(四年級，默書五): four bells ring the four tones, each hum follows its tone's shape. Every
// right answer lights one lantern on the river and sends a ring of sound from 寒山寺. The rounds follow the
// Education Bureau notes: 聽聲調敲鐘, a whole verse struck character by character (夜半鐘聲到客船), the 疊韻
// of 姑蘇 and 寒山 (賞析), what the poet sees, hears and feels in the first verse (月落、烏啼、霜滿天),
// 字詞小解釋 from 注釋 (漁火, 客船), 默書小幫手 (楓, the four verses in order) and 想一想 1 to close.
// The stage is in the 1200×800 coordinates of media/feng-qiao-ye-bo/game/stage.webp.
const L1 = '月落烏啼霜滿天', L2 = '江楓漁火對愁眠', L3 = '姑蘇城外寒山寺', L4 = '夜半鐘聲到客船';
const CURVE = {t1: 'M5 7H35', t2: 'M5 21L35 5', t3: 'M5 9Q14 23 21 21T35 5', t4: 'M5 5L35 21'};
const NAMES = {t1: '第一聲', t2: '第二聲', t3: '第三聲', t4: '第四聲'};
const SHAPE = {t1: '又高又平', t2: '從中間往上揚', t3: '先降下去再升起來', t4: '從高處一下子落下來'};
const BELLS = Object.keys(CURVE).map(id => ({id, label: NAMES[id].slice(1), small: '',
 art: `<svg class="bt-bell" viewBox="0 0 40 26" aria-hidden="true"><path d="${CURVE[id]}"/></svg>`}));
const tone = (id, line, index, pinyin, answer) => {
 const char = Array.from(line)[index];
 return {
  id, kind: 'tone', line, index, pinyin, answer, round: 1, roundName: '第一關　聽聲調敲鐘',
  prompt: `「${char}」是第幾聲？敲響那一口鐘。`,
  explain: `「${char}」讀 ${pinyin}，是${NAMES[answer]}，聲音${SHAPE[answer]}。`,
  hint: `按「聽字音」，聽聽「${char}」的聲音是平的、往上的、拐彎的，還是往下的？`
 };
};
const verse = (id, line, pinyin, answer) => ({
 id, kind: 'sequence', line, from: 0, pinyin, answer, round: 2, roundName: '第二關　一句詩敲一串鐘',
 task: '一個字敲一下鐘，把整句詩的聲調敲出來。',
 prompt: '發亮的字是第幾聲？一個接一個敲下去。',
 explain: `整句敲完了！「${line}」的聲調你都分清了。`,
 hints: answer.map((t, i) => `「${Array.from(line)[i]}」讀 ${pinyin[i]}，是${NAMES[t]}，聲音${SHAPE[t]}。`)
});

const SENSE = [{id: 'see', label: '看到的', small: '眼睛'}, {id: 'hear', label: '聽到的', small: '耳朵'}, {id: 'feel', label: '感到的', small: '身體'}];
const sense = (id, index, span, answer, explain) => {
 const word = Array.from(L1).slice(index, index + span).join('');
 return {id, kind: 'choice', line: L1, index, span, answer, options: SENSE, round: 4, roundName: '第四關　看到、聽到、感到',
  task: '第一句寫了三種景象。想一想，詩人是用眼睛看、用耳朵聽，還是用身體感覺？',
  prompt: `「${word}」是詩人看到的、聽到的，還是感到的？`,
  explain, hints: Object.fromEntries(SENSE.filter(o => o.id !== answer).map(o => [o.id, `再想想：「${word}」要用${SENSE.find(x => x.id === answer).small}才知道喔。`]))};
};
const WORD = {round: 5, roundName: '第五關　字詞小解釋', task: '書上的注釋說了甚麼？選出詞語在詩裏的意思。'};
const WRITE = {round: 6, roundName: '第六關　默書小幫手', task: '默書時要寫對字，也要記得句子的次序。'};

export const ITEMS = [
 tone('yue', L1, 0, 'yuè', 't4'),
 tone('wu', L1, 2, 'wū', 't1'),
 tone('ti', L1, 3, 'tí', 't2'),
 tone('man', L1, 5, 'mǎn', 't3'),
 tone('huo', L2, 3, 'huǒ', 't3'),
 verse('yeban', L4, ['yè', 'bàn', 'zhōng', 'shēng', 'dào', 'kè', 'chuán'], ['t4', 't4', 't1', 't1', 't4', 't4', 't2']),
 {id: 'dieyun', kind: 'choice', line: L3, index: 0, span: 2, answer: 'hanshan', round: 3, roundName: '第三關　好聽的疊韻',
  task: '韻母相同的兩個字連在一起，叫「疊韻」，讀起來特別好聽。',
  options: [{id: 'chengwai', label: '城外', small: 'chéng wài'}, {id: 'hanshan', label: '寒山', small: 'hán shān'}, {id: 'shansi', label: '山寺', small: 'shān sì'}],
  prompt: '「姑蘇」gū sū 兩個字的韻母都是 u。這句詩裏，哪一個詞也是疊韻？',
  explain: '「寒山」hán shān 的韻母都是 an，和「姑蘇」一樣是疊韻，所以這句詩讀起來抑揚頓挫，特別動聽。',
  hints: {chengwai: 'chéng 和 wài 的韻母不一樣喔，再聽聽。', shansi: 'shān 和 sì 的韻母不一樣喔，再聽聽。'}},
 sense('yueluo', 0, 2, 'see', '「月落」是詩人抬頭看到月亮西沉，表示已經是後半夜了。'),
 sense('wuti', 2, 2, 'hear', '「烏啼」是詩人聽到幾聲烏鴉啼叫。'),
 sense('shuang', 4, 3, 'feel', '「霜滿天」是詩人感到寒氣逼人，好像滿天都是霜。'),
 wordItem('yuhuo', L2, 2, 2, '「漁火」是甚麼？', '漁船上的燈火', ['打魚時生的火堆', '江上紅紅的晚霞'],
  '注釋說：「漁火」是漁舟的燈火，一閃一閃地陪着睡不着的詩人。', '晚上江上的漁船會點起甚麼呢？', WORD),
 wordItem('kechuan', L4, 5, 2, '為甚麼叫「客船」？', '詩人在外鄉作客，坐的船', ['船上坐滿了客人', '朋友家借來的船'],
  '「客船」是詩人坐的船。他離開家鄉，漂泊在外地，所以稱「客」。', '詩人離開了家鄉，在別的地方就像一個「客人」喔。', WORD),
 writeItem('xie_feng', L2, 1, 'fēng', [['風', '風雨'], ['楓', '楓樹'], ['瘋', '瘋狂']],
  '「江楓」是江邊的楓樹，楓樹是樹，所以是「木」字旁。', '江邊的楓是一種樹，找「木」字旁的字喔。', WRITE),
 {id: 'order', kind: 'order', line: L1, ...WRITE, prompt: '按詩的次序，一句一句點出來。',
  options: [2, 0, 3, 1].map(i => ({id: `v${i + 1}`, label: [L1, L2, L3, L4][i]})), answer: ['v1', 'v2', 'v3', 'v4'],
  explain: '四句都排好了！先寫看到、聽到的夜景，最後鐘聲傳到客船。',
  hint: '想想詩的次序：先是月落烏啼，再是江楓漁火，然後是姑蘇城外，最後才是夜半鐘聲喔。'},
 {id: 'think', kind: 'think', line: L4, round: 7, roundName: '第七關　想一想',
  task: '想一想：在寧靜的夜裏，你躺在牀上睡不着，會聽到甚麼聲音？',
  prompt: '選一個你最常聽到的聲音。',
  options: [{id: 'rain', label: '窗外沙沙的雨聲'}, {id: 'clock', label: '時鐘滴答滴答'}, {id: 'car', label: '遠處的汽車聲'}, {id: 'bug', label: '草叢裏的蟲鳴'}],
  replies: {
   rain: '沙沙的雨聲，讓夜晚顯得更安靜了。',
   clock: '滴答滴答，越安靜就聽得越清楚。',
   car: '夜深了，遠處的車聲也聽得見。',
   bug: '蟲兒在唱歌，夜晚更寧靜了。'
  },
  explain: '靜夜裏一點小聲音都聽得很清楚。詩人用鐘聲襯托夜的寧靜，這叫「以動寫靜」。'}
];

// Lanterns float on the open water right of the boat.
const LANTERNS = [[610, 600], [735, 650], [860, 590], [975, 665], [1090, 610], [650, 728], [800, 752], [930, 742], [1060, 720], [1150, 680], [555, 690], [700, 570], [1015, 565], [880, 700], [1160, 760]];
const LANTERN = '<svg viewBox="0 0 40 52" aria-hidden="true"><ellipse class="bt-halo" cx="20" cy="26" rx="19" ry="22"/><path class="bt-paper" d="M10 14h20c5 6 5 18 0 24H10c-5-6-5-18 0-24Z"/><path class="bt-cap" d="M11 11h18v4H11zM11 37h18v4H11z"/><path class="bt-glow" d="M20 49v-6"/></svg>';

function stageHTML() {
 const lanterns = LANTERNS.map(([x, y], i) => `<span class="bt-lantern" data-sq-n="${i + 1}" style="left:${x / 12}%;top:${y / 8}%;--i:${i}">${LANTERN}</span>`).join('');
 return `<span class="bt-ring" aria-hidden="true"></span><span class="bt-ring is-late" aria-hidden="true"></span><div class="bt-lanterns" aria-hidden="true">${lanterns}</div>`;
}
// Every struck character sends a fresh ring from the temple.
const rung = new WeakMap();
function paint(root, {at, seq, finished, item, picked}) {
 const count = finished ? Infinity : at * 100 + (item.kind === 'sequence' ? seq : 0) + (picked ? 50 : 0);
 const last = rung.get(root);
 rung.set(root, count);
 if (last === undefined || count <= last) return;
 root.querySelectorAll('.bt-ring').forEach(ring => {ring.classList.remove('is-on'); void ring.offsetWidth; ring.classList.add('is-on');});
}

export function mountBellTones(holder, options = {}) {
 return mountSoundQuest(holder, options, {
  id: 'bell', title: '夜半鐘聲', image: 'feng-qiao-ye-bo/game/stage.webp', items: ITEMS, options: BELLS,
  alt: '月夜的楓橋邊，一艘小船停在江上，船上的旅人望着遠處的石橋和寒山寺。',
  stageHTML, paint, endTitle: '夜半鐘聲到客船', endLine: '楓橋夜泊　張繼',
  task: '聽一聽這個字的聲調，敲響對的那一口鐘。答對了，江上就亮起一盞燈。',
  intro: '夜深了，寒山寺的鐘有四種聲音。每口鐘的線條，就是聲調的樣子喔！',
  doneText: '江上的燈都亮了！鐘聲傳到了客船。',
  doneFeedback: '鐘聲響遍楓橋！你分清了聲調，讀懂了詩人的所見所聞，還會默寫整首詩。按「聽全詩」，再聽一次吧。',
  knowledge: '第一聲又高又平（烏），第二聲往上揚（啼），第三聲先降後升（滿、火），第四聲往下落（月）。姑蘇、寒山是疊韻。月落是看到的，烏啼是聽到的，霜滿天是感到的。漁火：漁船上的燈火。默書記住：楓（木字旁）。鐘聲襯托夜的寧靜，叫「以動寫靜」。',
  fullText: L1 + L2 + L3 + L4,
  solutionText: '答案：月4　烏1　啼2　滿3　火3；夜半鐘聲到客船 4-4-1-1-4-4-2；寒山是疊韻；月落看到、烏啼聽到、霜滿天感到；漁火是漁船上的燈火，客船是詩人在外鄉坐的船；默書寫「楓」；詩句次序：月落烏啼霜滿天，江楓漁火對愁眠，姑蘇城外寒山寺，夜半鐘聲到客船。',
  replayText: '燈熄了，鐘聲又要響起來，再敲一次吧！'
 });
}
