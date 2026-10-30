import {mountChantTrail} from './chant-trail.mjs?v=20261030-round3';

// 長歌行：朝露待日晞. The garden of 冬葵 goes from morning dew through spring and autumn to the
// rivers running east, then to a boy reading at dawn; each correct reading moves the day on:
// the dew dries, the sun warms, leaves fall, the water flows east. Each round also asks a 注釋
// (晞、德澤、百川比喻、徒) or a 默書 character; the last round is 想一想: the order of the lines, 比興
// from the 賞析重點, a 跟進活動 story for 少壯不努力 and what else must not be missed.
const scene = name => `chang-ge-xing/game/${name}.webp`;
export const MORNING_DEW = {
  title: '朝露待日晞', prefix: 'game.morning-dew', className: 'gt-morning-dew', sound: 'drop',
  knowledge: ['多音字', '文言讀音', '平翹舌', '前後鼻音', 'n/l', '聲調', '一不變調', '字詞解釋', '默寫字形', '按序排句', '賞析'],
  lines: [
    {text: '青青園中葵，朝露待日晞', pinyin: ['qīng', 'qīng', 'yuán', 'zhōng', 'kuí', 'zhāo', 'lù', 'dài', 'rì', 'xī'], punctuation: '。'},
    {text: '陽春布德澤，萬物生光輝', pinyin: ['yáng', 'chūn', 'bù', 'dé', 'zé', 'wàn', 'wù', 'shēng', 'guāng', 'huī'], punctuation: '。'},
    {text: '常恐秋節至，焜黃華葉衰', pinyin: ['cháng', 'kǒng', 'qiū', 'jié', 'zhì', 'kūn', 'huáng', 'huā', 'yè', 'shuāi'], punctuation: '。'},
    {text: '百川東到海，何時復西歸', pinyin: ['bǎi', 'chuān', 'dōng', 'dào', 'hǎi', 'hé', 'shí', 'fù', 'xī', 'guī'], punctuation: '。'},
    {text: '少壯不努力，老大徒傷悲', pinyin: ['shào', 'zhuàng', 'bù', 'nǔ', 'lì', 'lǎo', 'dà', 'tú', 'shāng', 'bēi'], punctuation: '！'}
  ],
  rounds: [
    {name: '朝露待日晞', scene: scene('dew'), alt: '清晨的菜園，冬葵葉上掛滿露珠，遠處太陽剛剛升起。', lines: [0],
      intro: '清晨，葵葉上掛滿露珠。每讀準一個字，太陽就把露珠曬乾一些。',
      done: '露珠曬乾了，太陽升起來了。聽一聽這一句。', doneFeedback: '朝露待日晞：早上的露水等着太陽曬乾。',
      items: [
        {id: 'zhao', type: 'pick', phrase: '朝露', at: 0, char: '朝', pinyin: 'zhāo', options: ['zhāo', 'cháo', 'zhào'], focus: '多音字',
          tip: '「朝露」是早晨的露水，這裏的「朝」是早晨喔。', hint2: '早晨的「朝」讀第一聲。', why: '「朝」讀 zhāo，早晨的意思；「朝代」才讀 cháo。'},
        {id: 'xi', type: 'pick', phrase: '待日晞', at: 2, char: '晞', pinyin: 'xī', options: ['xī', 'xí', 'qī'], focus: '聲調',
          tip: '「晞」是曬乾的意思，讀第一聲喔。', why: '「晞」讀 xī：太陽出來，露水被曬乾了。'},
        {id: 'xi-mean', type: 'quiz', phrase: '朝露待日晞', at: 4, char: '晞', pinyin: 'xī', line: 0, ask: '「待日晞」的「晞」是甚麼意思？', options: ['曬乾', '照亮', '升起'], focus: '字詞解釋',
          tip: '露珠在等太陽做甚麼呢？', why: '注釋說：「晞」是曬乾。早上的露水，等着太陽把它曬乾。'},
        {id: 'xi-form', type: 'form', phrase: '朝露待日晞', at: 4, char: '晞', pinyin: 'xī', options: ['晞', '稀', '希'], focus: '默寫字形',
          tip: '要靠太陽才能曬乾，所以是「日」字旁喔。', why: '「晞」是日字旁加「希」；「稀」是禾字旁，「希」沒有偏旁。'}
      ]},
    {name: '陽春布德澤', scene: scene('spring'), alt: '春天的菜園，桃花盛開，柳樹青青，陽光溫暖。', lines: [1],
      intro: '春天來了。讀準一個字，陽光就更暖一點。',
      done: '萬物都閃着光！聽一聽這一句。', doneFeedback: '春天把恩澤灑給萬物，萬物都生出光彩。',
      items: [
        {id: 'ze', type: 'pick', phrase: '布德澤', at: 2, char: '澤', pinyin: 'zé', options: ['zé', 'zhé', 'zè'], focus: '平翹舌',
          tip: '「澤」是平舌音 z，讀第二聲喔。', why: '「澤」讀 zé，平舌音。'},
        {id: 'sheng', type: 'hear', phrase: '萬物生光輝', at: 2, char: '生', pinyin: 'shēng', focus: '前後鼻音',
          tip: '聽清楚：翹舌 sh 加後鼻音 eng。再聽一次喔。', why: '是「生」shēng，後鼻音 eng。'},
        {id: 'dezhe', type: 'quiz', phrase: '陽春布德澤', line: 1, ask: '「布德澤」的「德澤」是甚麼意思？', options: ['恩惠', '品德很好', '一個大湖'], focus: '字詞解釋',
          tip: '春天的陽光給了萬物甚麼？', why: '「德澤」是恩惠：春天把溫暖的陽光施予萬物。'},
        {id: 'hui-form', type: 'form', phrase: '萬物生光輝', at: 4, char: '輝', pinyin: 'huī', options: ['輝', '揮', '渾'], focus: '默寫字形',
          tip: '這是課文用的「光輝」的「輝」，左邊是「光」，右邊是「軍」喔。', why: '「光輝」的「輝」左「光」右「軍」；「揮」是提手旁，「渾」是三點水。'}
      ]},
    {name: '焜黃華葉衰', scene: scene('autumn'), alt: '秋天的菜園，冬葵枯黃，黃葉隨風飄落。', lines: [2],
      intro: '秋風起了。讀準一個字，就有一片黃葉飄下來。',
      done: '秋天到了，花葉都枯黃了。聽一聽這一句。', doneFeedback: '常恐秋節至：最怕秋天一到，花葉就枯黃凋落。',
      items: [
        {id: 'kun', type: 'pick', phrase: '焜黃', at: 0, char: '焜', pinyin: 'kūn', options: ['kūn', 'gǔn', 'hūn'], focus: '生字',
          tip: '「焜黃」形容草木枯黃的樣子，「焜」讀第一聲 kūn 喔。', why: '「焜」讀 kūn。'},
        {id: 'hua', type: 'pick', phrase: '黃華葉', at: 1, char: '華', pinyin: 'huā', options: ['huā', 'huá', 'huà'], focus: '文言讀音',
          tip: '這裏的「華」就是「花」，讀第一聲喔。', why: '「華」同「花」，讀 huā。'},
        {id: 'shuai', type: 'pick', phrase: '葉衰', at: 1, char: '衰', pinyin: 'shuāi', options: ['shuāi', 'suāi', 'shuài'], focus: '平翹舌',
          tip: '「衰」是翹舌音 sh，讀第一聲喔。', why: '「衰」讀 shuāi，翹舌音。'},
        {id: 'shuai-form', type: 'form', phrase: '焜黃華葉衰', at: 4, char: '衰', pinyin: 'shuāi', options: ['衰', '哀', '衷'], focus: '默寫字形',
          tip: '三個字很像！「衰」中間比「哀」多一橫，又不像「衷」有一豎穿出來喔。', why: '「衰」中間比「哀」多一橫；「衷」中間是「中」，有一豎穿出來。'}
      ]},
    {name: '百川東到海', scene: scene('rivers'), alt: '千百條河流從西邊的群山流出，匯合向東流進大海。', lines: [3],
      intro: '千百條河向東流。讀準一個字，河水就流得更遠。',
      done: '河水流進大海，再也不回來了。聽一聽這一句。', doneFeedback: '百川東到海，何時復西歸：時間像河水，一去不回頭。',
      items: [
        {id: 'chuan', type: 'pick', phrase: '百川', at: 1, char: '川', pinyin: 'chuān', options: ['chuān', 'cuān', 'chuāng'], focus: '平翹舌',
          tip: '「川」是翹舌音 ch，韻母是前鼻音 uan 喔。', why: '「川」讀 chuān，翹舌、前鼻音。'},
        {id: 'fu', type: 'pick', phrase: '何時復', at: 2, char: '復', pinyin: 'fù', options: ['fù', 'fú', 'hù'], focus: '聲調',
          tip: '「復」是「再」的意思，讀第四聲喔。', why: '「復」讀 fù，再、又的意思。'},
        {id: 'bichuan', type: 'quiz', line: 3, ask: '「百川東到海，何時復西歸」用河水比喻甚麼？', options: ['時光一去不回頭', '河水流得很快', '大海非常大'], focus: '字詞解釋',
          tip: '河水流進大海，會再流回來嗎？還有甚麼也是這樣？', why: '注釋說：河水不會從海裏倒流回來，比喻時日一去不復返。'}
      ]},
    {name: '少壯不努力', scene: scene('youth'), alt: '清晨，一個少年坐在窗前認真讀書，窗外朝陽和青青冬葵。', lines: [4],
      intro: '最後一關！讀準每個字，把時光珍惜起來。',
      done: '年輕時就要努力喔！聽一聽最後一句。', doneFeedback: '少壯不努力，老大徒傷悲：趁年少好好學習。',
      items: [
        {id: 'shao', type: 'pick', phrase: '少壯', at: 0, char: '少', pinyin: 'shào', options: ['shào', 'shǎo', 'sào'], focus: '多音字',
          tip: '「少壯」是年輕力壯，這裏的「少」是年輕喔。', hint2: '年輕的「少」讀第四聲。', why: '「少」讀 shào，年輕的意思；「多少」才讀 shǎo。'},
        {id: 'bu', type: 'pick', say: '不努力', phrase: '不努力', at: 0, char: '不', pinyin: 'bù', options: ['bù', 'bú', 'bū'], focus: '一不變調',
          tip: '「努」是第三聲。「不」只在第四聲前面才變調，這裏讀本調喔。', why: '「不努力」的「不」讀 bù：後面不是第四聲，不變調。'},
        {id: 'nu', type: 'pick', phrase: '努力', at: 0, char: '努', pinyin: 'nǔ', options: ['nǔ', 'lǔ', 'nù'], focus: 'n/l',
          tip: '「努」是鼻音 n，讀第三聲喔。', why: '「努」讀 nǔ，鼻音 n，氣從鼻子出來。'},
        {id: 'shang', type: 'hear', phrase: '老大徒傷悲', at: 3, char: '傷', pinyin: 'shāng', focus: '前後鼻音',
          tip: '聽清楚：翹舌 sh 加後鼻音 ang。再聽一次喔。', why: '是「傷」shāng，後鼻音 ang。'},
        {id: 'tu', type: 'quiz', phrase: '老大徒傷悲', at: 2, char: '徒', pinyin: 'tú', line: 4, ask: '「老大徒傷悲」的「徒」是甚麼意思？', options: ['只有，白白地', '徒弟', '走路'], focus: '字詞解釋',
          tip: '年輕時不努力，老了能做的只剩下甚麼？', why: '「徒」是只有、白白地：老了只能白白地傷心。'}
      ]},
    {name: '珍惜時光', badge: '想一想', scene: scene('youth'), alt: '清晨，一個少年坐在窗前認真讀書，窗外朝陽和青青冬葵。', lines: [0, 1, 2, 3, 4],
      intro: '最後一關！把全詩排好，再想一想詩人想告訴我們甚麼。',
      done: '整首詩都會了！聽一聽全詩，跟着讀。', doneFeedback: '從冬葵到河水，詩人勸我們趁年少努力。',
      items: [
        {id: 'order', type: 'order', pieces: ['青青園中葵，朝露待日晞', '陽春布德澤，萬物生光輝', '常恐秋節至，焜黃華葉衰', '百川東到海，何時復西歸', '少壯不努力，老大徒傷悲'], lines: [0, 1, 2, 3, 4], focus: '按序排句',
          ask: '按原文次序點出來，默一默全詩。',
          tip: '從早晨的露珠，到春天、秋天，再到河水和少年。下一句是甚麼？', why: '露珠、春天、秋天、河水、少年：景物一步一步推到人生道理。'},
        {id: 'xing', type: 'quiz', line: 0, ask: '詩人看到園中的冬葵，想到青春容易過去，用來做詩的開頭。這叫甚麼手法？', options: ['興', '問答', '對話'], focus: '賞析',
          tip: '「興」是「起」的意思：看到景物，觸動了心情。', why: '這是「興」：由冬葵起頭，引出青春易逝的感觸；後面用冬葵枯萎、河水東流做「比」。'},
        {id: 'story', type: 'quiz', line: 4, ask: '跟進活動：哪一個故事最能說明「少壯不努力，老大徒傷悲」？', options: ['方仲永小時候很聰明，卻沒有繼續學習，長大後變得平凡', '烏龜一步一步爬，最後贏了兔子', '司馬光打破水缸，救出朋友'], focus: '跟進活動',
          tip: '想一想：誰小時候沒有好好努力，長大後後悔了？', why: '方仲永小時候是神童，但沒有好好學習，長大後和普通人一樣，正是「少壯不努力」。'},
        {id: 'now', type: 'quiz', line: 4, ask: '想一想：「我年紀還小，長大後才認真努力吧。」讀過這首詩，你會怎樣想？', options: ['從現在起就要努力，時光不會回頭', '長大後再努力也一樣', '只有大人才需要努力'], focus: '想一想',
          tip: '時光像河水，流走了還會回來嗎？', why: '時光一去不回，從現在起就要好好學習、珍惜時間。'},
        {id: 'think', type: 'quiz', any: true, ask: '想一想：除了光陰和青春，還有甚麼不及時把握就會失去？', options: ['和家人相處的時間', '學習的好時機', '朋友的友誼', '健康的身體'], focus: '想一想',
          replies: ['家人陪伴的時間很寶貴，要好好珍惜。', '好時機錯過了，就很難再有。', '友誼要用心經營，才不會走遠。', '身體要從小照顧，多運動、早睡覺。'],
          tip: '選哪一個都可以喔。', why: '要珍惜的東西很多，從現在開始把握吧！'}
      ]}
  ],
  finalScene: scene('youth'), finalAlt: '清晨，少年在窗前讀書。', finalBadge: '珍惜時光', finalTitle: '少年惜時光', wholeLabel: '聽全詩',
  finalText: '從朝露到秋葉，從百川到少年，你把《長歌行》的每個字都讀準了，也會默全詩了。時光像河水一去不回，要好好珍惜喔！',
  finalFeedback: '全部讀準了！可以聽聽全詩，或者再玩一次。',
  burstAt: [[30, 70], [84, 22], [35, 25], [82, 30], [40, 55], [40, 55]],
  overlay: {html: `<svg viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice">
    <g class="gt-md-dew">${[[150, 700], [330, 820], [470, 690], [620, 760], [780, 860], [900, 720], [1010, 800], [1150, 900], [560, 920]].map(([x, y], i) => `<circle class="d${i % 3}" cx="${x}" cy="${y}" r="9"/>`).join('')}</g>
    <g class="gt-md-sun"><circle cx="1298" cy="205" r="160"/></g>
    <g class="gt-md-leaves">${Array.from({length: 9}, (_, i) => `<path class="l${i % 3}" style="--x:${180 + i * 130}px;--d:${(i * .43) % 2.6}s" d="M0 0c10-12 26-12 30 0c-6 10-22 12-30 0z"/>`).join('')}</g>
    <g class="gt-md-flow">${[[260, 560, 'M260 560c120 30 200 0 330 40s260 60 400 30'], [420, 690, 'M420 700c150 10 260 60 420 70s300-30 460 10'], [600, 820, 'M600 830c180 0 300 30 470 20s240 10 330 0']].map(([, , d], i) => `<path class="f${i}" d="${d}"/>`).join('')}</g>
  </svg>`}
};

export function mountMorningDew(holder, options = {}) {
  return mountChantTrail(holder, options, MORNING_DEW);
}
