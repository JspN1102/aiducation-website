// Questions are assessment content, not a claim that an entire phonics lesson is covered.
// Render only prompt/options/cards/slot labels before submission. Audio text, targets,
// explanations and curriculum metadata must never become pre-answer captions or aria labels.
import {DICTATION_BANK} from './challenge-dictation-bank.mjs?v=20260918c';
import {PREVIEW_SETS} from './challenge-preview-sets.mjs?v=20261005-school40';
import {ROUND3_SETS} from './challenge-round3-sets.mjs?v=20261111-r3i';
import {PRACTICE_GAMES} from './practice-games-data.mjs?v=20261116-r3l';
export const CHALLENGE_VERSION = 2;

const toneOptions = () => [
  {id: 'a', label: '第一聲', contour: 'level'},
  {id: 'b', label: '第二聲', contour: 'rising'},
  {id: 'c', label: '第三聲', contour: 'dipping'},
  {id: 'd', label: '第四聲', contour: 'falling'}
];
const options = (...labels) => labels.map((label, index) => ({id: String.fromCharCode(97 + index), label}));
const scene = (slug, number) => `media/${slug}/scene-${number}.webp`;

const LEGACY_SETS = {
  'yong-e': {
    grade: 1,
    title: '清波小遊記',
    curriculum: {unit: 1, lesson: 1, focus: '學習四聲', sampled: ['第二聲', '第三聲'], notSampled: ['第一聲', '第四聲'], source: '概覽：一年級第一學段第一單元第一課；教材照片 1-1.2（第4頁）。'},
    items: [
      {id: 'g1-s1', type: 'sound', focus: '第二聲', prompt: '聽一聽，這個字是第幾聲？', audio: {char: '鵝', pinyin: 'é'}, options: toneOptions(), answerId: 'b', explanation: '「鵝」讀 é，是第二聲。聲音向上揚，像走上一個小斜坡。'},
      {id: 'g1-d1', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「白色」的「白」。', char: '白', pinyin: 'bái'}, target: {char: '白', pinyin: 'bái', accept: ['白']}, explanation: '白色的「白」。詩裏寫的是白色的羽毛。'},
      {id: 'g1-s2', type: 'sound', focus: '第三聲', prompt: '再聽一個字，把聲音送到合適的聲調小站。', audio: {char: '水', pinyin: 'shuǐ'}, options: toneOptions(), answerId: 'c', explanation: '「水」單獨讀 shuǐ，是第三聲。聲音先往下，再往上。'},
      {id: 'g1-d2', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「羽毛」的「毛」。', char: '毛', pinyin: 'máo'}, target: {char: '毛', pinyin: 'máo', accept: ['毛']}, explanation: '羽毛的「毛」。最後一筆豎彎鈎，把小尾巴寫出來。'},
      {id: 'g1-m1', type: 'match', prompt: '白鵝的世界有甚麼顏色？把色彩卡放到合適的位置。', modelSlug: 'yong-e', cards: [{id: 'a', label: '白色', color: '#fffdf6'}, {id: 'b', label: '紅色', color: '#c7594c'}, {id: 'c', label: '綠色', color: '#689781'}], slots: [{id: 'one', label: '腳掌', accepts: 'b'}, {id: 'two', label: '羽毛', accepts: 'a'}, {id: 'three', label: '水面', accepts: 'c'}], explanation: '白毛、紅掌、綠水，三種顏色讓白鵝游水的畫面鮮明起來。'}
    ]
  },
  'zeng-wang-lun': {
    grade: 2,
    title: '桃花潭的來信',
    curriculum: {unit: 2, lesson: 4, focus: 'ua、uo、uai、ui（uei）', sampled: ['ua', 'ui（uei）'], notSampled: ['uo', 'uai'], source: '概覽：二年級第一學段第二單元第四課；教材照片 2-4.3（第27頁）。uai 在詩正文沒有直接例字，在朗讀活動以「快」作拓展練習。'},
    items: [
      {id: 'g2-s1', type: 'sound', focus: 'ua', prompt: '「花」的韻母是哪一個？', audio: {char: '花', pinyin: 'huā'}, options: options('uo', 'ua', 'uai'), answerId: 'b', explanation: '「花」讀 huā，韻母是 ua。「火」的韻母才是 uo，聽起來不一樣。'},
      {id: 'g2-d1', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「汪倫」的「汪」。', char: '汪', pinyin: 'wāng'}, target: {char: '汪', pinyin: 'wāng', accept: ['汪']}, explanation: '汪倫的「汪」。左邊是三點水，別和日字旁的「旺」混淆。'},
      {id: 'g2-s2', type: 'sound', focus: 'ui（uei）', prompt: '「水」的韻母，在拼音中寫成甚麼？', audio: {char: '水', pinyin: 'shuǐ'}, options: options('iu', 'uai', 'ui'), answerId: 'c', explanation: '「水」讀 shuǐ。uei 跟聲母相拼時寫成 ui；iu 的先後次序不同。'},
      {id: 'g2-d2', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「汪倫」的「倫」。', char: '倫', pinyin: 'lún'}, target: {char: '倫', pinyin: 'lún', accept: ['倫', '伦']}, explanation: '汪倫的「倫」，左邊是單人旁；「輪」的部首和意思都不同。'},
      {id: 'g2-m1', type: 'sequence', prompt: '這首詩怎樣展開？把三張故事卡依次放好。', modelSlug: 'zeng-wang-lun', cards: [{id: 'a', label: '準備乘船離開', image: scene('zeng-wang-lun', 1)}, {id: 'b', label: '聽見岸邊的歌聲', image: scene('zeng-wang-lun', 2)}, {id: 'c', label: '用潭水比友情', image: scene('zeng-wang-lun', 4)}], slots: [{id: 'one', label: '先', accepts: 'a'}, {id: 'two', label: '接着', accepts: 'b'}, {id: 'three', label: '最後', accepts: 'c'}], explanation: '詩先寫乘舟將走，再寫忽然聽見踏歌聲，最後用深潭水襯托友情。這是詩意展開的順序。'}
    ]
  },
  'ti-xi-lin-bi': {
    grade: 3,
    title: '山中觀察日記',
    curriculum: {unit: 2, lesson: 4, focus: '複習聲母 g、k、h', sampled: ['g', 'k'], notSampled: ['h'], source: '概覽：三年級第一學段第二單元第四課；教材照片 3-4.1（第25頁）、3-4.2。'},
    items: [
      {id: 'g3-s1', type: 'sound', focus: 'g', prompt: '聽清楚開頭的聲音，應送到哪個聲母貨架？', audio: {char: '高', pinyin: 'gāo'}, options: options('h', 'k', 'g'), answerId: 'c', explanation: '「高」讀 gāo，聲母是 g。g 不送氣，k 送氣，讀 k 時氣流較強。'},
      {id: 'g3-d1', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「山嶺」的「嶺」。', char: '嶺', pinyin: 'lǐng'}, target: {char: '嶺', pinyin: 'lǐng', accept: ['嶺', '岭']}, explanation: '山嶺的「嶺」，有山字旁。從正面看，山脈綿延，像一道長長的山嶺。'},
      {id: 'g3-s2', type: 'sound', focus: 'k', prompt: '再聽一個字，這次開頭的聲母是哪個？', audio: {char: '看', pinyin: 'kàn'}, options: options('k', 'g', 'h'), answerId: 'a', explanation: '這裏的「看」讀 kàn，聲母是 k。把手放在嘴前讀一讀，能感到較明顯的氣流。'},
      {id: 'g3-d2', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「側面」的「側」。', char: '側', pinyin: 'cè'}, target: {char: '側', pinyin: 'cè', accept: ['側', '侧']}, explanation: '側面的「側」，左邊是單人旁。「側看」就是換到側面去看。'},
      {id: 'g3-m1', type: 'match', prompt: '同一座山，兩個角度。轉轉模型，把照片放到對應的觀察位置。', modelSlug: 'ti-xi-lin-bi', cards: [{id: 'a', label: '照片甲', image: 'media/challenges/ti-xi-lin-bi-horizontal.webp'}, {id: 'b', label: '照片乙', image: 'media/challenges/ti-xi-lin-bi-side.webp'}], slots: [{id: 'one', label: '側看', accepts: 'b'}, {id: 'two', label: '橫看', accepts: 'a'}], explanation: '橫看是連綿的山嶺，側看是高聳的山峯。變的是觀察角度，不是山真的變了形。'}
    ]
  },
  'bo-chuan-gua-zhou': {
    grade: 4,
    title: '月光寄往江南',
    curriculum: {unit: 2, lesson: 3, focus: '複習韻母 u、ua、uo', sampled: ['u', 'uo'], notSampled: ['ua', '零聲母音節 wu、wa 的寫法'], source: '概覽：四年級第一學段第二單元第三課；教材照片 4-3.1（第20頁）。'},
    items: [
      {id: 'g4-s1', type: 'sound', focus: 'u', prompt: '「數重山」的「數」，韻母是哪一個？', audio: {char: '數', pinyin: 'shù'}, options: options('ua', 'u', 'uo'), answerId: 'b', explanation: '「數重山」指幾重山，「數」讀 shù，韻母是 u。這裏不是「數一數」的 shǔ。'},
      {id: 'g4-d1', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「新綠」的「綠」。', char: '綠', pinyin: 'lǜ'}, target: {char: '綠', pinyin: 'lǜ', accept: ['綠', '绿']}, explanation: '新綠的「綠」。詩裏把「綠」用作動詞，寫出春風使江岸草木變綠。'},
      {id: 'g4-s2', type: 'sound', focus: 'uo', prompt: '「我」的韻母是哪一個？仔細聽，再放入貨架。', audio: {char: '我', pinyin: 'wǒ'}, options: options('uo', 'u', 'ua'), answerId: 'a', explanation: '「我」讀 wǒ，韻母是 uo。uo 前面沒有聲母時，寫成 wo，不能只把 o 當作完整韻母。'},
      {id: 'g4-d2', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「還鄉」的「還」。', char: '還', pinyin: 'huán'}, target: {char: '還', pinyin: 'huán', accept: ['還', '还']}, explanation: '還鄉的「還」，意思是回去，讀 huán。詩人盼望回到家鄉。'},
      {id: 'g4-m1', type: 'match', prompt: '替三張畫配上心聲：哪張寫距離，哪張寫春意，哪張寫思念？', modelSlug: 'bo-chuan-gua-zhou', cards: [{id: 'a', label: '畫片甲', image: scene('bo-chuan-gua-zhou', 1)}, {id: 'b', label: '畫片乙', image: scene('bo-chuan-gua-zhou', 3)}, {id: 'c', label: '畫片丙', image: scene('bo-chuan-gua-zhou', 4)}], slots: [{id: 'one', label: '春天又回來了', accepts: 'b'}, {id: 'two', label: '兩地只隔一江水', accepts: 'a'}, {id: 'three', label: '盼望回到家鄉', accepts: 'c'}], explanation: '隔江相望寫距離，江岸新綠寫春意，明月照歸途寫思鄉。同一首詩，風景也能帶出心情。'}
    ]
  },
  'gui-yuan-tian-ju': {
    grade: 5,
    title: '田園的一日',
    curriculum: {unit: 2, lesson: 3, focus: '分辨聲母 n、l', sampled: ['n', 'l'], notSampled: ['句子中的 n、l 連續辨讀及口語產出'], source: '概覽：五年級第一學段第二單元第三課；教材照片 5-3.1（第20頁）。兩道聽辨只記錄辨認表現，不能推斷實際發音能力。'},
    items: [
      {id: 'g5-s1', type: 'sound', focus: 'n', prompt: '只靠耳朵找聲母：這個聲音應放到哪一格？', audio: {char: '南', pinyin: 'nán'}, options: options('l', 'n'), answerId: 'b', explanation: '聽到的是「南」nán，聲母是鼻音 n；「蘭」lán 的聲母是 l。n 的氣流經鼻腔發出。'},
      {id: 'g5-d1', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「稀疏」的「稀」。', char: '稀', pinyin: 'xī'}, target: {char: '稀', pinyin: 'xī', accept: ['稀']}, explanation: '稀疏的「稀」，左邊是禾字旁。豆苗長得少，不能把它想成茂密的一大片。'},
      {id: 'g5-s2', type: 'sound', focus: 'l', prompt: '留意字音的開頭，這次應放到哪一格？', audio: {char: '露', pinyin: 'lù'}, options: options('n', 'l'), answerId: 'b', explanation: '「夕露」的「露」讀 lù，聲母是 l，氣流從舌頭兩側通過。不要和聲母是 n 的「怒」nù 混淆。'},
      {id: 'g5-d2', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「鋤頭」的「鋤」。', char: '鋤', pinyin: 'chú'}, target: {char: '鋤', pinyin: 'chú', accept: ['鋤', '锄']}, explanation: '鋤頭的「鋤」，有金字旁。「帶月荷鋤歸」中的「荷」讀 hè，意思是扛着。'},
      {id: 'g5-m1', type: 'scene-builder', prompt: '把田地變成詩中的樣子。分別調整野草和豆苗，看看畫面怎樣變。', modelSlug: 'gui-yuan-tian-ju', layers: [{id: 'grass', label: '野草', choices: [{id: 'sparse', label: '稀疏'}, {id: 'dense', label: '茂盛'}]}, {id: 'beans', label: '豆苗', choices: [{id: 'sparse', label: '稀疏'}, {id: 'dense', label: '茂盛'}]}], answer: {grass: 'dense', beans: 'sparse'}, explanation: '草盛豆苗稀：茂盛的是野草，稀疏的是豆苗。耕種並不輕鬆，這才接得上詩人清晨除草、月下歸家的辛勞。'}
    ]
  },
  'zao-chun': {
    grade: 6,
    title: '收集一點春色',
    curriculum: {unit: 2, lesson: 3, focus: '分辨聲母 x、s、sh', sampled: ['x', 's'], notSampled: ['sh 的獨立聽辨', 'x 與 ü 行韻母相拼的省點規則'], source: '概覽：六年級第一學段第二單元第三課；教材照片 6-3.1（第20頁）。sh 作干擾項不等於已獨立考查 sh。'},
    items: [
      {id: 'g6-s1', type: 'sound', focus: 'x', prompt: '不看漢字，只聽開頭。這個字的聲母是哪一個？', audio: {char: '小', pinyin: 'xiǎo'}, options: options('s', 'sh', 'x'), answerId: 'c', explanation: '聽到的是「小」xiǎo，聲母是舌面音 x。「少」shǎo 用的是翹舌音 sh，兩個字的聲母不同。'},
      {id: 'g6-d1', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「滋潤」的「潤」。', char: '潤', pinyin: 'rùn'}, target: {char: '潤', pinyin: 'rùn', accept: ['潤', '润']}, explanation: '滋潤的「潤」，左邊是三點水。「潤如酥」寫出細雨柔和、細膩地滋養大地的感覺。'},
      {id: 'g6-s2', type: 'sound', focus: 's', prompt: '再分辨一次：把聽到的聲音送到合適的聲母貨架。', audio: {char: '酥', pinyin: 'sū'}, options: options('sh', 's', 'x'), answerId: 'b', explanation: '聽到的是「酥」sū，聲母是平舌音 s；「書」shū 的聲母才是翹舌音 sh。'},
      {id: 'g6-d2', type: 'dictation', prompt: '聽一聽，寫出指定的字。', audio: {text: '請寫出「遙望」的「遙」。', char: '遙', pinyin: 'yáo'}, target: {char: '遙', pinyin: 'yáo', accept: ['遙', '遥']}, explanation: '遙望的「遙」，有走之旁，表示從遠處看。別與提手旁的「搖」混淆。'},
      {id: 'g6-m1', type: 'match', prompt: '同一片早春草地，兩次觀察。比較照片，把它們放到合適的距離。', modelSlug: 'zao-chun', cards: [{id: 'a', label: '照片甲', image: 'media/challenges/zao-chun-far.webp'}, {id: 'b', label: '照片乙', image: 'media/challenges/zao-chun-near.webp'}], slots: [{id: 'one', label: '走近細看', accepts: 'b'}, {id: 'two', label: '站遠眺望', accepts: 'a'}], explanation: '遠處，細小草芽的綠意彷彿連成一片；走近，草芽仍稀疏，泥土清楚可見。「近卻無」不是草突然消失，而是連成一片的草色不明顯。'}
    ]
  }
};

const extraSound = (grade, index, char, pinyin, focus, labels, answerId, explanation) => ({
  id: `g${grade}-s${index}`, type: 'sound', focus,
  prompt: grade === 1 ? '聽一聽，這個字是第幾聲？' : grade === 2 || grade === 4 ? '聽清楚，找出這個字的韻母。' : '聽開頭，找出這個字的聲母。',
  audio: {char, pinyin}, options: labels || toneOptions(), answerId, explanation
});
const MORE_SOUNDS = {
  'yong-e': [
    extraSound(1, 3, '歌', 'gē', '第一聲', null, 'a', '「歌」讀 gē，是第一聲。聲音平平地保持住。'),
    extraSound(1, 4, '綠', 'lǜ', '第四聲', null, 'd', '「綠」讀 lǜ，是第四聲。聲音從高處往下降。')
  ],
  'zeng-wang-lun': [
    extraSound(2, 3, '我', 'wǒ', 'uo', options('ua', 'uai', 'uo'), 'c', '「我」讀 wǒ，韻母是 uo。uo 前面沒有聲母時，音節寫成 wo。'),
    extraSound(2, 4, '快', 'kuài', 'uai', options('uai', 'ui', 'ua'), 'a', '拓展字「快」讀 kuài，韻母是 uai。這個字也可以在讀詩時點來聽。')
  ],
  'ti-xi-lin-bi': [
    extraSound(3, 3, '橫', 'héng', 'h', options('g', 'h', 'k'), 'b', '「橫」讀 héng，聲母是 h。讀 h 時，氣流從舌根和軟顎之間摩擦出來。'),
    {...extraSound(3, 4, '各', 'gè', 'g、k、h 聽辨', options('各', '客', '賀'), 'a', '聽到的是「各」gè。三個字分別讀 gè、kè、hè，開頭的聲母不同。'), prompt: '聽一聽，剛才讀的是哪個字？'}
  ],
  'bo-chuan-gua-zhou': [
    extraSound(4, 3, '瓜', 'guā', 'ua', options('uo', 'ua', 'u'), 'b', '「瓜洲」的「瓜」讀 guā，韻母是 ua，嘴形由圓唇轉向張開。'),
    extraSound(4, 4, '不', 'bù', 'u', options('u', 'uo', 'ua'), 'a', '「不」單獨讀 bù，韻母是 u。嘴唇向前收圓，聲音保持集中。')
  ],
  'gui-yuan-tian-ju': [
    extraSound(5, 3, '年', 'nián', 'n', options('l', 'n'), 'b', '拓展字「年」讀 nián，聲母是 n。讀 n 時，氣流經鼻腔發出。'),
    extraSound(5, 4, '理', 'lǐ', 'l', options('n', 'l'), 'b', '「晨興理荒穢」的「理」讀 lǐ，聲母是 l，氣流從舌頭兩側通過。')
  ],
  'zao-chun': [
    extraSound(6, 3, '勝', 'shèng', 'sh', options('x', 's', 'sh'), 'c', '「絕勝」的「勝」讀 shèng，聲母是翹舌音 sh，舌尖輕輕翹起。'),
    extraSound(6, 4, '色', 'sè', 's', options('sh', 's', 'x'), 'b', '「草色」的「色」讀 sè，聲母是平舌音 s，舌尖不翹起。')
  ]
};

// The second level asks children to distinguish complete, closely related
// syllables. It uses the same curriculum and the same recorded female voice.
const contrast = (grade, index, char, pinyin, focus, labels, answerId, explanation) => ({
  ...extraSound(grade, index, char, pinyin, focus, options(...labels), answerId, explanation),
  difficulty: 2, prompt: grade === 1 ? '聽一聽，找出一樣的聲調。' : '仔細聽，哪個拼音和聲音一樣？'
});
const VARIED_SOUNDS = {
  'yong-e': [
    extraSound(1, 5, '毛', 'máo', '第二聲', null, 'b', '「毛」讀 máo，是第二聲，聲音往上揚。'),
    extraSound(1, 6, '掌', 'zhǎng', '第三聲', null, 'c', '「掌」單獨讀 zhǎng，是第三聲，先低下來，再往上揚。'),
    contrast(1, 7, '曲', 'qū', '第一聲', ['qǔ', 'qū', 'qù', 'qú'], 'b', '「曲項」的「曲」讀 qū。第一聲的聲調符號是平平的一橫。'),
    contrast(1, 8, '紅', 'hóng', '第二聲', ['hòng', 'hōng', 'hóng', 'hǒng'], 'c', '「紅」讀 hóng。第二聲的聲調符號向上揚。'),
    contrast(1, 9, '水', 'shuǐ', '第三聲', ['shuī', 'shuí', 'shuǐ', 'shuì'], 'c', '「水」單獨讀 shuǐ。第三聲的符號先往下，再往上。'),
    contrast(1, 10, '綠', 'lǜ', '第四聲', ['lǜ', 'lǘ', 'lǚ', 'lǖ'], 'a', '「綠」讀 lǜ。第四聲的聲調符號從高處往下降。'),
    contrast(1, 11, '白', 'bái', '第二聲', ['bāi', 'bǎi', 'bài', 'bái'], 'd', '「白」讀 bái。留意聲調符號向上揚，是第二聲。')
  ],
  'zeng-wang-lun': [
    extraSound(2, 5, '歸', 'guī', 'ui（uei）', options('ua', 'ui', 'uo'), 'b', '拓展字「歸」讀 guī，韻母 uei 跟聲母相拼時寫成 ui。'),
    extraSound(2, 6, '瓜', 'guā', 'ua', options('ui', 'uo', 'ua'), 'c', '拓展字「瓜」讀 guā，韻母是 ua，和「花」的韻母一樣。'),
    contrast(2, 7, '鍋', 'guō', 'uo、ua、ui 聽辨', ['guā', 'guī', 'guō'], 'c', '拓展字「鍋」讀 guō，韻母是 uo；guā 的韻母是 ua，guī 的韻母寫作 ui。'),
    contrast(2, 8, '快', 'kuài', 'uai、ua、ui 聽辨', ['kuī', 'kuài', 'kuā'], 'b', '「快」讀 kuài，韻母是 uai。不要漏掉尾音 i，讀成 kuā。'),
    contrast(2, 9, '水', 'shuǐ', 'ui、uai 聽辨', ['shuǐ', 'shuǎi', 'shuǎ'], 'a', '「水」讀 shuǐ，韻母寫作 ui；shuǎi 的韻母是 uai。'),
    contrast(2, 10, '花', 'huā', 'ua、uo、ui 聽辨', ['huī', 'huō', 'huā'], 'c', '「花」讀 huā，韻母是 ua。huī 和 huō 的韻母分別是 ui 和 uo。'),
    contrast(2, 11, '歸', 'guī', 'ui、ua、uo 聽辨', ['guī', 'guā', 'guō'], 'a', '拓展字「歸」讀 guī，韻母寫作 ui。聽清收尾的聲音，再和 ua、uo 分辨。')
  ],
  'ti-xi-lin-bi': [
    extraSound(3, 5, '口', 'kǒu', 'k', options('h', 'g', 'k'), 'c', '拓展字「口」讀 kǒu，聲母是 k，讀時能感到較明顯的氣流。'),
    extraSound(3, 6, '隔', 'gé', 'g', options('k', 'g', 'h'), 'b', '拓展字「隔」讀 gé，聲母是 g；它和送氣的 k 不同。'),
    contrast(3, 7, '看', 'kàn', 'g、k、h 聽辨', ['gàn', 'hàn', 'kàn'], 'c', '這裏聽到 kàn，聲母是 k。三個拼音的韻母、聲調相同，要聽清開頭。'),
    contrast(3, 8, '各', 'gè', 'g、k、h 聽辨', ['hè', 'gè', 'kè'], 'b', '「各」讀 gè，開頭是 g，不是送氣的 k，也不是摩擦音 h。'),
    contrast(3, 9, '何', 'hé', 'g、k、h 聽辨', ['hé', 'ké', 'gé'], 'a', '拓展字「何」讀 hé，聲母是 h。三個選項只換了開頭的聲母。'),
    contrast(3, 10, '口', 'kǒu', 'g、k、h 聽辨', ['gǒu', 'kǒu', 'hǒu'], 'b', '拓展字「口」讀 kǒu，聲母 k 要送氣；gǒu 和 hǒu 的開頭不同。'),
    contrast(3, 11, '隔', 'gé', 'g、k、h 聽辨', ['hé', 'ké', 'gé'], 'c', '拓展字「隔」讀 gé，聲母是 g。不要把開頭讀成 h 或送氣的 k。')
  ],
  'bo-chuan-gua-zhou': [
    extraSound(4, 5, '無', 'wú', 'u', options('uo', 'u', 'ua'), 'b', '拓展字「無」讀 wú，韻母是 u；沒有聲母時，音節寫成 wu。'),
    extraSound(4, 6, '鍋', 'guō', 'uo', options('uo', 'ua', 'u'), 'a', '拓展字「鍋」讀 guō，韻母是 uo。'),
    contrast(4, 7, '瓜', 'guā', 'u、ua、uo 聽辨', ['gū', 'guō', 'guā'], 'c', '「瓜」讀 guā，韻母是 ua。三個選項聲母、聲調相同，韻母不同。'),
    contrast(4, 8, '我', 'wǒ', 'u、ua、uo 聽辨', ['wǎ', 'wǒ', 'wǔ'], 'b', '「我」讀 wǒ，韻母是 uo。uo 沒有聲母時，音節寫成 wo。'),
    {...contrast(4, 9, '無', 'wú', '零聲母 u 的寫法', ['wú', 'ú', 'wó'], 'a', '拓展字「無」讀 wú。韻母 u 單獨成音節時，前面要加 w，寫作 wu。'), prompt: '聽一聽，「無」的拼音應怎樣寫？'},
    contrast(4, 10, '鍋', 'guō', 'u、ua、uo 聽辨', ['guā', 'gū', 'guō'], 'c', '拓展字「鍋」讀 guō，韻母是 uo。聽清從 u 滑向 o 的聲音。')
  ],
  'gui-yuan-tian-ju': [
    extraSound(5, 5, '廬', 'lú', 'l', options('n', 'l'), 'b', '拓展字「廬」讀 lú，聲母是 l，氣流從舌頭兩側通過。'),
    extraSound(5, 6, '柳', 'liǔ', 'l', options('l', 'n'), 'a', '拓展字「柳」讀 liǔ，聲母是 l，不是鼻音 n。'),
    contrast(5, 7, '南', 'nán', 'n、l 聽辨', ['lán', 'nán'], 'b', '「南」讀 nán，「蘭」讀 lán。韻母和聲調相同，要聽清鼻音 n 和邊音 l。'),
    contrast(5, 8, '年', 'nián', 'n、l 聽辨', ['nián', 'lián'], 'a', '拓展字「年」讀 nián，「連」讀 lián。年字的開頭是鼻音 n。'),
    contrast(5, 9, '露', 'lù', 'n、l 聽辨', ['nù', 'lù'], 'b', '「夕露」的「露」讀 lù；「怒」讀 nù。這次聽到的是邊音 l。'),
    contrast(5, 10, '理', 'lǐ', 'n、l 聽辨', ['lǐ', 'nǐ'], 'a', '「理」讀 lǐ，「你」讀 nǐ。仔細分辨開頭，兩個字的韻母和聲調相同。')
  ],
  'zao-chun': [
    extraSound(6, 5, '惜', 'xī', 'x', options('sh', 'x', 's'), 'b', '拓展字「惜」讀 xī，聲母是舌面音 x。'),
    extraSound(6, 6, '是', 'shì', 'sh', options('s', 'sh', 'x'), 'b', '「最是」的「是」讀 shì，聲母是翹舌音 sh。'),
    contrast(6, 7, '稀', 'xī', 'x、s、sh 聽辨', ['shī', 'sī', 'xī'], 'c', '拓展字「稀」讀 xī，是舌面音 x；shī 的聲母是 sh，sī 的聲母是 s。'),
    contrast(6, 8, '酥', 'sū', 's、sh 聽辨', ['shū', 'sū'], 'b', '「酥」讀 sū，「書」讀 shū。韻母和聲調相同，要分辨平舌音和翹舌音。'),
    contrast(6, 9, '是', 'shì', 'x、s、sh 聽辨', ['shì', 'sì', 'xì'], 'a', '「是」讀 shì，聲母是 sh；不要讀成「四」sì 或「細」xì。'),
    contrast(6, 10, '細', 'xì', 'x、s、sh 聽辨', ['sì', 'xì', 'shì'], 'b', '拓展字「細」讀 xì，聲母是 x。平舌音 s 和翹舌音 sh 都不是這個聲音。')
  ]
};

export const POEM_GAME_ITEMS = Object.freeze(Object.fromEntries([
  ['yong-e', 1, '白鵝的調色盤', '替白鵝、紅掌和水面上色。', '白毛、紅掌、綠水。邊聽邊上色，把詩裏的畫面找出來。'],
  ['zeng-wang-lun', 2, '送別小劇場', '划小舟、踏歌聲，把友情送給李白。', '李白乘舟，汪倫在岸上踏歌送別。「不及」是比不上，潭水再深，也比不上朋友的情意。'],
  ['ti-xi-lin-bi', 3, '山中小攝影師', '換個角度，拍下山的樣子。', '橫看成嶺，側看成峯。同一座山，從不同位置看，樣子也不同。'],
  ['bo-chuan-gua-zhou', 4, '拼出江南春色', '把六塊畫片放回畫中，拼出江岸和小舟。', '王安石泊船瓜洲，春風使江岸草木變綠；月光下，他盼望回到鍾山的家。'],
  ['gui-yuan-tian-ju', 5, '豆苗小園丁', '照顧小豆苗，整理詩中的田地。', '草盛豆苗稀。野草茂盛，豆苗稀疏；詩人一早起來整理田地。'],
  ['zao-chun', 6, '春雨接字', '左右移動小葉舟，一局收集五個詩中字。', '「小」xiǎo 的聲母是 x；「酥」sū、「色」sè 是 s；「是」shì、「勝」shèng 是 sh。把五個字放回詩句，再讀一讀。'],
  // Preview poems 7-12 share grades with poems 1-6, so their ids name the poem.
  ['yong-xue', 1, '數雪花', '接住雪花數一數，藏進白梅裏，再找找詩裏的「雪」字。', '雪花從一片數到無數片，越下越多。白雪飛進白梅花裏，顏色一樣，分不出來，所以「都不見」。題目叫《詠雪》，詩裏卻一個「雪」字也沒有，這就是詩的「奇」。', 'p7-play-20261005'],
  ['hua-ji', 2, '公雞叫天亮', '找出紅冠和雪白的羽毛，再讓公雞叫開千門萬戶。', '公雞頭戴紅冠、全身雪白。牠平時不隨便叫，一叫天就亮了，千家萬戶都打開門。', 'p8-play-20261005'],
  ['qi-bu-shi', 3, '七步煮豆', '一步一步煮豆、燒萁，走完曹植的七步。', '豆和豆萁從同一條根長出來，比喻親兄弟。「相煎何太急」是勸哥哥不要互相傷害。', 'p9-play-20261005'],
  ['jue-ju', 4, '草堂窗前畫春景', '刷綠柳樹、請白鷺上青天、推窗看雪山，再把東吳來的船泊好。', '杜甫在草堂窗前寫下四句詩：黃鸝在翠柳上鳴叫，白鷺飛上青天，窗外遠望西嶺積雪，門前停泊着從東吳來的船。近景遠景交錯，有聲有色，有動有靜。', 'p10-play-20261005'],
  ['zheng-ren-mai-lu', 5, '鄭人買鞋記', '跟着鄭人從腳跟量到腳尖，趕集、試鞋，找出最合腳的一雙。', '鄭國人寧可相信量好的尺碼，也不相信自己的腳。做事要從實際出發，懂得變通。', 'p11-play-20261005'],
  ['ke-zhi', 6, '草堂迎客', '掃花徑、開蓬門、端菜倒酒，再隔着籬笆請鄰翁。', '杜甫家貧，只有家常菜和舊酒，卻真誠熱情地招待客人，還隔着籬笆請鄰居一起喝酒。', 'p12-play-20261005'],
  // Round three poems 13-24; ids name the poem.
  ['chun-xiao', 1, '小鳥回枝頭', '聽字音，點小鳥要飛去的樹枝。', '春天睡得香，天亮了也不知道。到處都是鳥兒的叫聲，想起昨夜的風雨聲，不知道打落了多少花。', 'p13-play-20261030'],
  ['xiao-chi', 2, '小池塘的早晨', '讓小池塘醒過來：引泉水、照樹陰、等小荷、請蜻蜓。', '泉眼靜靜流出細細的泉水，樹陰照在水面上。小荷葉才露出尖尖的角，早就有蜻蜓站在上面了。', 'p14-play-20261030'],
  ['jin-lv-yi', 3, '天平和花枝', '把金縷衣和少年時放上天平比一比，再等花開到最美時把它折下來。', '金縷衣是金線織成的華貴衣服，壞了還可以再做；少年時光過去了就不會回來。花開了能摘就要摘，不要等到花謝了，只折到空枝。', 'p15-play-20261030'],
  ['feng-qiao-ye-bo', 4, '夜半鐘聲', '讓夜色變深、點亮漁火、提燈找寒山寺，再撞響夜半的鐘聲。', '月亮落下，烏鴉啼叫，寒霜滿天。江邊楓樹和漁船燈火陪着難以入睡的詩人。半夜裏，寒山寺的鐘聲傳到客船上。', 'p16-play-20261030'],
  ['shi-hui-yin', 5, '石灰的一生', '一錘、一拉、一圈、一刷，陪石頭走完石灰的一生。', '石灰石經過千錘萬擊從深山開採出來，又經過烈火焚燒，粉骨碎身也不怕，只要把清白留在人間。詩人借石灰說出自己的志向。', 'p17-play-20261030'],
  ['quan-xue', 6, '一點一點到千里', '堆土、聚水、走半步、拉馬車，再按住刻刀不放，一點一點積累。', '積土成山，積水成淵。不積蹞步，無以至千里。駑馬十駕，功在不舍；鍥而不舍，金石可鏤。學習要一點一滴積累，堅持下去。', 'p18-play-20261030'],
  ['min-nong', 1, '一滴汗，一粒米', '幫農夫鋤地、擦汗，再把米粒寶寶送回碗裏。', '中午太陽很大，農夫在田裏鋤草，汗水滴進禾苗下的泥土。盤中的每一粒米飯，都是農夫辛苦種出來的，要好好珍惜喔。', 'p19-play-20261030'],
  ['you-zi-yin', 2, '穿針縫衣', '幫媽媽穿針、比衣、密密縫，把小草拉高去報答陽光。', '媽媽手中的線，變成孩子身上的衣服。孩子快要出門了，媽媽一針一針縫得密密的，怕孩子很久才回家。小草一樣的心意，怎能報答春天陽光一樣的母愛呢？', 'p20-play-20261030'],
  ['zeng-liu-jing-wen', 3, '轉季節盤', '轉動季節盤、把霜壓到菊枝上、點亮橙和橘，看蘇軾說的「一年好景」。', '荷花謝了，再沒有像傘一樣擋雨的荷葉；菊花殘了，還有不怕霜的花枝。蘇軾說，一年最好的風景，是橙子黃、橘子綠的時候。', 'p21-play-20261030'],
  ['wang-mei-zhi-ke', 4, '口渴與梅林', '倒倒空水壺，再幫曹操喊出梅林，讓士兵想着酸梅撐到水源。', '曹操行軍找不到水，士兵都很口渴。他說前面有一大片梅林，梅子又甜又酸。士兵一聽，口水都流出來了，趁着這股勁走到了有水的地方。', 'p22-play-20261030'],
  ['chang-ge-xing', 5, '百川東到海', '跟着《長歌行》走過四季：每做好一件事，就念一句詩。', '園中的葵菜沾着朝露，春天的陽光讓萬物發出光輝；秋天一到，花葉就枯黃了。河水向東流到大海，不會再向西流回來。少壯不努力，老大徒傷悲。', 'p23-play-20261030'],
  ['shu-du-jing-si', 6, '讀書三到', '收拾書桌、跟着亮字看、改正念錯的句子，再找出三到裏最要緊的一到。', '朱熹說，讀書先要把書桌收拾整潔，坐正身體，仔細讀，不錯字、不漏字、不多字、不顛倒。讀書有三到：心到、眼到、口到，其中心到最重要。', 'p24-play-20261030']
].map(([slug, grade, title, prompt, explanation, id = `g${grade}-play-20260918`]) => [slug, Object.freeze({
  id, type: 'microgame', slug, title, prompt, explanation, difficulty: 1
})])));

// Keep the original five IDs available for version-one saved attempts. New attempts
// draw from bank and store their five selected IDs; set.items is never a live attempt.
// Preview and round-three sets carry their own extra sounds and words; their ids start p<poem id>.
export const CHALLENGE_SETS = Object.freeze(Object.fromEntries(Object.entries({...LEGACY_SETS, ...PREVIEW_SETS, ...ROUND3_SETS}).map(([slug, source]) => {
  const {moreSounds = MORE_SOUNDS[slug], variedSounds = VARIED_SOUNDS[slug], dictationBank = DICTATION_BANK[slug], idPrefix = `g${source.grade}`, ...set} = source;
  const additions = dictationBank.filter(word => !set.items.some(item => item.type === 'dictation' && item.target.char === word.char)).map(word => ({
    id: `${idPrefix}-d-${word.char.codePointAt(0).toString(16)}`, type: 'dictation',
    prompt: '聽一聽，寫出指定的字。',
    audio: {text: `${word.word}，${word.word}的${word.char}。`, char: word.char, pinyin: word.pinyin},
    target: {char: word.char, pinyin: word.pinyin, accept: word.accept},
    explanation: `「${word.word}」的「${word.char}」。聽清讀音，再看看這個字怎樣寫。`
  }));
  // school74: every poem's two listening games, 小老師找錯 and 讀音小偵探. Only round 3 poems (13-24) play them in a
  // round of seven; poems 1-12 keep them for 每日溫故 (2026-11-16), and the items stay in the bank for saved rounds.
  // The result page names what each game practised: the misread characters, then the two baskets.
  const misread = PRACTICE_GAMES[slug]?.spot.rounds.filter(round => Number.isInteger(round.wrong)).map(round => Array.from(round.text.replace(/[^\p{Script=Han}]/gu, ''))[round.wrong]);
  const practice = PRACTICE_GAMES[slug] ? [
    {id: `${idPrefix}-spot-20261029`, type: 'microgame', game: 'spot', slug, title: '小老師找錯', detail: `讀錯的字：${misread.join('・')}`, prompt: '小墨讀詩，請你當小老師，找出讀錯的地方。', explanation: '每個字的聲母、韻母和聲調都聽清楚，才找得到讀錯的地方。'},
    {id: `${idPrefix}-rule-20261029`, type: 'microgame', game: 'rule', slug, title: '讀音小偵探', detail: (PRACTICE_GAMES[slug].rule.baskets || PRACTICE_GAMES[slug].rule.rounds).map(part => part.label || part.text).join('・'), prompt: '聽一聽，找出讀音的規律。', explanation: PRACTICE_GAMES[slug].rule.rule}
  ] : [];
  const bank = [...set.items, ...moreSounds, ...variedSounds, ...additions, ...(POEM_GAME_ITEMS[slug] ? [POEM_GAME_ITEMS[slug]] : []), ...practice].map(item => ({difficulty: 1, ...item}));
  const {sampled, notSampled, ...curriculum} = set.curriculum;
  return [slug, Object.freeze({...set, listeningInRound: slug in ROUND3_SETS, curriculum: {...curriculum, legacySampled: sampled, legacyNotSampled: notSampled,
    bankFocus: [...new Set(bank.filter(item => item.type === 'sound').map(item => item.focus))],
    assessmentNote: '題庫輪換抽題。聽辨結果只表示本輪題目的表現，不能代表已掌握整課或實際發音能力。'}, bank: Object.freeze(bank)})];
})));
