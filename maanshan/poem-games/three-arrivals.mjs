import {mountChantTrail} from './chant-trail.mjs?v=20261030-round3';

// 熟讀精思：讀書三到. Three rounds light the three lanterns 眼到、口到、心到 on the study wall:
// first spot the wrongly marked pinyin (「不可誤一字」), then read 輕聲、變調 and 多音字 aloud
// correctly, then mind the pauses and the 一/不 that need a thinking reader. Each lamp also asks a
// 注釋 (几案、漫浪) and a 默書 character; the last round 心到最急 orders the four 不可 排句 and asks
// the 賞析重點 and 想一想.
const scene = name => `shu-du-jing-si/game/${name}.webp`;
export const THREE_ARRIVALS = {
  title: '讀書三到', prefix: 'game.three-arrivals', className: 'gt-three-arrivals', sound: 'lamp',
  knowledge: ['多音字', '文言讀音', '輕聲', '一不變調', '句讀停頓', '字詞解釋', '默寫字形', '按序排句', '賞析'],
  lines: [
    {text: '凡讀書，須整頓几案，令潔淨端正，將書冊齊整頓放', pinyin: ['fán', 'dú', 'shū', 'xū', 'zhěng', 'dùn', 'jī', 'àn', 'lìng', 'jié', 'jìng', 'duān', 'zhèng', 'jiāng', 'shū', 'cè', 'qí', 'zhěng', 'dùn', 'fàng'], punctuation: '，'},
    {text: '正身體，對書冊，詳緩看字，仔細分明讀之', pinyin: ['zhèng', 'shēn', 'tǐ', 'duì', 'shū', 'cè', 'xiáng', 'huǎn', 'kàn', 'zì', 'zǐ', 'xì', 'fēn', 'míng', 'dú', 'zhī'], punctuation: '。'},
    {text: '須要讀得字字響亮，不可誤一字，不可少一字，不可多一字，不可倒一字', pinyin: ['xū', 'yào', 'dú', 'de', 'zì', 'zì', 'xiǎng', 'liàng', 'bù', 'kě', 'wù', 'yí', 'zì', 'bù', 'kě', 'shǎo', 'yí', 'zì', 'bù', 'kě', 'duō', 'yí', 'zì', 'bù', 'kě', 'dào', 'yí', 'zì'], punctuation: '，'},
    {text: '不可牽強暗記，只是要多誦數遍，自然上口，久遠不忘', pinyin: ['bù', 'kě', 'qiān', 'qiǎng', 'àn', 'jì', 'zhǐ', 'shì', 'yào', 'duō', 'sòng', 'shù', 'biàn', 'zì', 'rán', 'shàng', 'kǒu', 'jiǔ', 'yuǎn', 'bú', 'wàng'], punctuation: '。'},
    {text: '古人云：「讀書千遍，其義自見。」謂讀得熟，則不待解說，自曉其義也', pinyin: ['gǔ', 'rén', 'yún', 'dú', 'shū', 'qiān', 'biàn', 'qí', 'yì', 'zì', 'xiàn', 'wèi', 'dú', 'de', 'shú', 'zé', 'bú', 'dài', 'jiě', 'shuō', 'zì', 'xiǎo', 'qí', 'yì', 'yě'], punctuation: '。'},
    {text: '余嘗謂，讀書有三到，謂心到、眼到、口到', pinyin: ['yú', 'cháng', 'wèi', 'dú', 'shū', 'yǒu', 'sān', 'dào', 'wèi', 'xīn', 'dào', 'yǎn', 'dào', 'kǒu', 'dào'], punctuation: '。'},
    {text: '心不在此，則眼不看仔細，心眼既不專一，卻只漫浪誦讀，決不能記，記亦不能久也', pinyin: ['xīn', 'bú', 'zài', 'cǐ', 'zé', 'yǎn', 'bú', 'kàn', 'zǐ', 'xì', 'xīn', 'yǎn', 'jì', 'bù', 'zhuān', 'yī', 'què', 'zhǐ', 'màn', 'làng', 'sòng', 'dú', 'jué', 'bù', 'néng', 'jì', 'jì', 'yì', 'bù', 'néng', 'jiǔ', 'yě'], punctuation: '。'},
    {text: '三到之中，心到最急。心既到矣，眼口豈不到乎', pinyin: ['sān', 'dào', 'zhī', 'zhōng', 'xīn', 'dào', 'zuì', 'jí', 'xīn', 'jì', 'dào', 'yǐ', 'yǎn', 'kǒu', 'qǐ', 'bú', 'dào', 'hū'], punctuation: '？'}
  ],
  rounds: [
    {name: '眼到', scene: scene('day'), alt: '宋代書齋裏，少年端坐在几案前看書，窗外竹林和遠山。', lines: [0, 1],
      intro: '第一盞燈是「眼到」。看仔細，每題有一個拼音標錯了，把它找出來！',
      done: '眼到了！「眼到」燈亮了。聽一聽這兩句。', doneFeedback: '詳緩看字：慢慢地、仔細地看每一個字。',
      items: [
        {id: 'ji', type: 'spot', phrase: '整頓几案', shown: ['zhěng', 'dùn', 'jǐ', 'àn'], at: 2, char: '几', pinyin: 'jī', focus: '多音字',
          tip: '再看一看，有一個字的聲調標錯了喔。', hint2: '「几案」就是書桌。', why: '「几」讀 jī，几案就是書桌；「幾個」的「幾」才讀 jǐ。'},
        {id: 'ling', type: 'spot', phrase: '令潔淨', shown: ['lǐng', 'jié', 'jìng'], at: 0, char: '令', pinyin: 'lìng', focus: '多音字',
          tip: '再看一看，哪個字的聲調不對？', hint2: '這裏的「令」是「使、讓」的意思。', why: '「令」讀 lìng，使的意思：讓書桌乾乾淨淨。'},
        {id: 'kan', type: 'spot', phrase: '詳緩看字', shown: ['xiáng', 'huǎn', 'kān', 'zì'], at: 2, char: '看', pinyin: 'kàn', focus: '多音字',
          tip: '再看一看，有一個字的聲調標錯了喔。', hint2: '「看守」的「看」才讀第一聲。', why: '「看字」的「看」讀 kàn，第四聲。'},
        {id: 'jian-mean', type: 'quiz', phrase: '整頓几案', at: 2, char: '几', pinyin: 'jī', line: 0, ask: '「整頓几案」的「几案」是甚麼？', options: ['桌子', '書本', '椅子'], focus: '字詞解釋',
          tip: '讀書前要把甚麼收拾乾淨？看看圖裏少年面前的東西。', why: '注釋說：「几案」就是桌子。讀書前先把書桌收拾整潔。'},
        {id: 'jie-form', type: 'form', phrase: '令潔淨端正', at: 1, char: '潔', pinyin: 'jié', options: ['潔', '結', '契'], focus: '默寫字形',
          tip: '乾淨要用水洗，所以左邊有三點水喔。', why: '「潔淨」的「潔」是三點水旁；「結」是絲字旁，「契」沒有三點水。'}
      ]},
    {name: '口到', scene: scene('day'), alt: '宋代書齋裏，少年端坐在几案前看書，窗外竹林和遠山。', lines: [2, 3],
      intro: '第二盞燈是「口到」。讀得字字響亮，不可誤一字！',
      done: '口到了！「口到」燈亮了。聽一聽這兩句。', doneFeedback: '多誦數遍，自然上口，久遠不忘。',
      items: [
        {id: 'de', type: 'pick', say: '讀得', phrase: '讀得', at: 1, char: '得', pinyin: 'de', options: ['de', 'dé', 'děi'], focus: '輕聲',
          tip: '「讀得響亮」的「得」要讀得又輕又短，是輕聲喔。', why: '「讀得」的「得」讀輕聲 de。'},
        {id: 'yi', type: 'pick', say: '一字', phrase: '誤一字', at: 1, char: '一', pinyin: 'yí', options: ['yí', 'yī', 'yì'], focus: '一不變調',
          tip: '「字」是第四聲。「一」在第四聲前面要變讀第二聲喔。', why: '「一字」讀 yí zì。'},
        {id: 'qiang', type: 'spot', phrase: '牽強暗記', shown: ['qiān', 'qiáng', 'àn', 'jì'], at: 1, char: '強', pinyin: 'qiǎng', focus: '多音字',
          tip: '再看一看，哪個字的聲調不對？', hint2: '「牽強」是勉強的意思。', why: '「牽強」的「強」讀 qiǎng，勉強的意思。'},
        {id: 'shu', type: 'pick', phrase: '多誦數遍', at: 2, char: '數', pinyin: 'shù', options: ['shù', 'shǔ', 'shuò'], focus: '多音字',
          tip: '「數遍」是好幾遍，讀第四聲；「數一數」才讀 shǔ 喔。', why: '「數」讀 shù，幾遍的意思。'},
        {id: 'xiang-form', type: 'form', phrase: '字字響亮', at: 2, char: '響', pinyin: 'xiǎng', options: ['響', '鄉', '嚮'], focus: '默寫字形',
          tip: '響亮是聲音，所以下面是「音」字喔。', why: '「響」上「鄉」下「音」；「嚮」下面是「向」。'}
      ]},
    {name: '心到', scene: scene('night'), alt: '夜晚的書齋，油燈下少年專心朗讀，窗外月光竹影。', lines: [4, 5, 6],
      intro: '最後一盞燈是「心到」，三到之中，心到最急。用心想一想！',
      done: '心到了，三盞燈都亮了！聽一聽這三句。', doneFeedback: '心既到矣，眼口豈不到乎？',
      items: [
        {id: 'xian', type: 'spot', phrase: '其義自見', shown: ['qí', 'yì', 'zì', 'jiàn'], at: 3, char: '見', pinyin: 'xiàn', focus: '文言讀音',
          tip: '再看一看，哪個字的讀音不對？', hint2: '這裏的「見」同「現」，是顯現出來。', why: '「見」同「現」，讀 xiàn：書讀熟了，意思自然顯現出來。'},
        {id: 'bu', type: 'pick', say: '不在', phrase: '心不在此', at: 1, char: '不', pinyin: 'bú', options: ['bú', 'bù', 'bū'], focus: '一不變調',
          tip: '「在」是第四聲。「不」在第四聲前面要變讀第二聲喔。', why: '「不在」讀 bú zài。'},
        {id: 'pause', type: 'pause', phrase: '則眼不看仔細', line: 6, options: ['則／眼不看仔細', '則眼不／看仔細', '則眼不看／仔細'], focus: '句讀停頓',
          tip: '「則」是「那麼」，先讀「則」，輕輕一停，再讀後面的話喔。', why: '「則／眼不看仔細」：心不在這裏，那麼眼睛就看不仔細。'},
        {id: 'yi2', type: 'pick', say: '專一', phrase: '不專一', at: 2, char: '一', pinyin: 'yī', options: ['yī', 'yí', 'yì'], focus: '一不變調',
          tip: '「一」在詞的最後，不變調，讀本調喔。', why: '「專一」的「一」讀 yī：放在最後，不變調。'},
        {id: 'manlang', type: 'quiz', phrase: '卻只漫浪誦讀', at: 2, line: 6, ask: '「漫浪誦讀」的「漫浪」是甚麼意思？', options: ['隨便散漫', '大聲朗讀', '像海浪一樣'], focus: '字詞解釋',
          tip: '心和眼都不專一，這樣讀書會是甚麼樣子？', why: '注釋說：「漫浪」是隨便散漫。心不在焉地讀，就記不住。'},
        {id: 'zhuan-form', type: 'form', phrase: '心眼既不專一', at: 4, char: '專', pinyin: 'zhuān', options: ['專', '傳', '轉'], focus: '默寫字形',
          tip: '專心的「專」，旁邊沒有人字旁，也沒有車字旁喔。', why: '「專一」寫「專」；「傳」有人字旁，「轉」有車字旁。'}
      ]},
    {name: '心到最急', badge: '想一想', scene: scene('night'), alt: '夜晚的書齋，油燈下少年專心朗讀，窗外月光竹影。', lines: [2, 7],
      intro: '最後一關！三到之中，哪一到最重要？默一默，想一想。',
      done: '全文都會了！聽一聽全文，跟着讀。', doneFeedback: '心既到矣，眼口豈不到乎？',
      items: [
        {id: 'order', type: 'order', pieces: ['不可誤一字', '不可少一字', '不可多一字', '不可倒一字'], line: 2, focus: '按序排句',
          ask: '這是四個排句。按原文的次序點出來，默寫時不可倒一字喔！',
          tip: '誤、少、多、倒：先錯字，再說少了、多了，最後是顛倒。', why: '不可誤、少、多、倒一字：四個排句反覆說明要讀得仔細。'},
        {id: 'which', type: 'quiz', line: 2, ask: '「讀得字字響亮」靠的是三到中的哪一到？', options: ['口到', '眼到', '心到'], focus: '賞析',
          tip: '響亮的聲音是從哪裏發出來的？', why: '讀出聲音、字字響亮，是「口到」。'},
        {id: 'ji-most', type: 'quiz', line: 7, ask: '朱熹說「三到之中，最急」的是哪一到？', options: ['心到', '眼到', '口到'], focus: '賞析',
          tip: '「急」是急切需要。心到了，眼和口會怎樣？', why: '心到最急：心思專注了，眼和口自然跟着到。'},
        {id: 'think', type: 'quiz', any: true, ask: '想一想：你覺得讀書還需要「手到」和「耳到」嗎？', options: ['需要手到：邊讀邊寫筆記', '需要耳到：聽老師和錄音', '心到最重要，其他會跟着到'], focus: '想一想',
          replies: ['寫下重點，記得更牢。', '多聽朗讀，讀音也會更準。', '和朱熹想的一樣：心到了，眼口手耳都會到。'],
          tip: '選哪一個都可以喔。', why: '用上多種感官一起學，就能記得又快又久。'}
      ]}
  ],
  finalScene: scene('night'), finalAlt: '夜晚的書齋，三盞燈都亮着。', finalBadge: '三到齊全', finalTitle: '三到齊全', wholeLabel: '聽全文',
  finalText: '眼到、口到、心到，三盞燈都亮了！熟讀精思，書裏的道理自然就明白了，你也會默全文了。',
  finalFeedback: '三盞燈都亮了！可以聽聽全文，或者再玩一次。',
  burstAt: [[74, 13], [84, 13], [94, 13], [84, 13]],
  overlay: {html: ['眼', '口', '心'].map((name, i) => `<span class="gt-ta-lamp" data-lamp="${i}"><i></i><b>${name}到</b></span>`).join('')}
};

export function mountThreeArrivals(holder, options = {}) {
  return mountChantTrail(holder, options, THREE_ARRIVALS);
}
