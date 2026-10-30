import {mountChantTrail} from './chant-trail.mjs?v=20261030-round3';

// 石灰吟：千錘煉石灰. Four rounds follow the stone from the quarry to the white wall; each correct
// answer strikes the boulder, feeds the kiln, lifts the white powder or brightens the wall. Besides the
// readings, each round asks the 注釋 (千錘萬擊、等閑、清白) and how a 默書 character is written; the
// last round is the 跟進活動 (石灰的燒製過程 = the order of the lines), 賞析重點 and 想一想.
const scene = name => `shi-hui-yin/game/${name}.webp`;
export const LIMESTONE = {
  title: '千錘煉石灰', prefix: 'game.limestone', className: 'gt-limestone', sound: 'hammer',
  knowledge: ['平翹舌', '前後鼻音', 'n/l', '聲調', '一不變調', '多音字', '文言讀音', '字詞解釋', '默寫字形', '按序排句', '賞析'],
  lines: [
    {text: '千錘萬擊出深山', pinyin: ['qiān', 'chuí', 'wàn', 'jī', 'chū', 'shēn', 'shān'], punctuation: '，'},
    {text: '烈火焚燒若等閑', pinyin: ['liè', 'huǒ', 'fén', 'shāo', 'ruò', 'děng', 'xián'], punctuation: '。'},
    {text: '粉骨碎身全不怕', pinyin: ['fěn', 'gǔ', 'suì', 'shēn', 'quán', 'bú', 'pà'], punctuation: '，'},
    {text: '要留清白在人間', pinyin: ['yào', 'liú', 'qīng', 'bái', 'zài', 'rén', 'jiān'], punctuation: '。'}
  ],
  rounds: [
    {name: '千錘萬擊', scene: scene('quarry'), alt: '深山採石場上，一塊巨大的青白石頭，旁邊放着鐵錘和鑿子。', lines: [0],
      intro: '石頭還藏在深山裏。每讀準一個字，就給它敲一錘！',
      done: '石頭敲出來了！聽一聽這一句，跟着輕聲讀。', doneFeedback: '千錘萬擊，石頭終於離開深山了。',
      items: [
        {id: 'chui', type: 'pick', phrase: '千錘萬擊', at: 1, char: '錘', pinyin: 'chuí', options: ['chuí', 'cuí', 'chuì'], focus: '平翹舌',
          tip: '「錘」是翹舌音 ch，舌尖要翹起來喔。', hint2: '再想想聲調：錘子的「錘」讀第二聲。', why: '「錘」讀 chuí，翹舌、第二聲。'},
        {id: 'shen', type: 'hear', phrase: '出深山', at: 1, char: '深', pinyin: 'shēn', focus: '前後鼻音',
          tip: '聽清楚韻母：是 en，不是 an 喔。再聽一次。', why: '是「深」shēn。「山」讀 shān，兩個字的韻母不一樣喔。'},
        {id: 'ji', type: 'tone', phrase: '萬擊', at: 1, char: '擊', pinyin: 'jī', focus: '聲調',
          tip: '再聽一次，聲音一直高高平平的喔。', why: '「擊」讀 jī，第一聲，像錘子敲下去一樣乾脆。'},
        {id: 'qcwj', type: 'quiz', phrase: '千錘萬擊出深山', line: 0, ask: '「千錘萬擊」是甚麼意思？', options: ['無數次錘打敲擊', '用一千個錘子', '只敲了一萬下'], focus: '字詞解釋',
          tip: '「千」和「萬」不是真的數目，是說次數很多很多喔。', why: '注釋說：千錘萬擊，就是無數次錘打敲擊。'},
        {id: 'chui-form', type: 'form', phrase: '千錘萬擊', at: 1, char: '錘', pinyin: 'chuí', options: ['錘', '捶', '垂'], focus: '默寫字形',
          tip: '錘子是鐵做的，所以是「金」字旁喔。', why: '「錘」是金字旁。「捶」是用手打，「垂」是掛下來。'}
      ]},
    {name: '烈火焚燒', scene: scene('kiln'), alt: '石灰窯裏燒着熊熊烈火，窯頂冒出白煙。', lines: [1],
      intro: '石頭送進窯裏了。讀準一個字，火就燒得旺一點！',
      done: '烈火燒過了，石頭一點也不怕。聽一聽這一句。', doneFeedback: '烈火焚燒，石灰看作平常事。',
      items: [
        {id: 'lie', type: 'pick', phrase: '烈火', at: 0, char: '烈', pinyin: 'liè', options: ['liè', 'niè', 'lè'], focus: 'n/l',
          tip: '「烈」是邊音 l，韻母是 ie 喔。', why: '「烈」讀 liè，邊音 l，舌尖抵住上牙床，氣從兩邊出來。'},
        {id: 'xian', type: 'pick', phrase: '若等閑', at: 2, char: '閑', pinyin: 'xián', options: ['xián', 'jiān', 'xiàn'], focus: '文言讀音',
          tip: '「閑」通「閒」，讀第二聲喔。', why: '「閑」讀 xián，第二聲；「閑」通「閒」。'},
        {id: 'fen-form', type: 'form', phrase: '烈火焚燒', at: 2, char: '焚', pinyin: 'fén', options: ['焚', '梵', '禁'], focus: '默寫字形',
          tip: '火在樹林下面燒：上面是「林」，下面是「火」喔。', why: '「焚」上林下火，就是用火燒。'},
        {id: 'dengxian', type: 'quiz', phrase: '烈火焚燒若等閑', line: 1, ask: '「若等閑」的「等閑」是甚麼意思？', options: ['尋常，平常', '等一會兒', '空閒的時候'], focus: '字詞解釋',
          tip: '石灰怕不怕烈火？想一想它把烈火看成甚麼。', why: '「等閑」是尋常、平常：石灰把烈火焚燒看作平常事，一點也不怕。'}
      ]},
    {name: '粉骨碎身', scene: scene('powder'), alt: '燒好的石灰堆成一座雪白的小山，旁邊有竹篩和木鏟。', lines: [2],
      intro: '燒好的石頭碎成白粉。讀準一個字，白粉就揚起來！',
      done: '粉骨碎身也不怕！聽一聽這一句。', doneFeedback: '粉骨碎身全不怕，多勇敢啊。',
      items: [
        {id: 'sui', type: 'pick', phrase: '碎身', at: 0, char: '碎', pinyin: 'suì', options: ['suì', 'shuì', 'suí'], focus: '平翹舌',
          tip: '「碎」是平舌音 s，舌尖不要翹喔。', why: '「碎」讀 suì，平舌音。'},
        {id: 'bu', type: 'pick', say: '不怕', phrase: '全不怕', at: 1, char: '不', pinyin: 'bú', options: ['bú', 'bù', 'bū'], focus: '一不變調',
          tip: '「怕」是第四聲。「不」在第四聲前面要變讀第二聲喔。', why: '「不怕」讀 bú pà：「不」在第四聲前變讀第二聲。'},
        {id: 'shen2', type: 'hear', phrase: '粉骨碎身', at: 3, char: '身', pinyin: 'shēn', focus: '前後鼻音',
          tip: '聽到的是翹舌音 sh 加前鼻音 en，再聽一次喔。', why: '是「身」shēn，翹舌加前鼻音。'},
        {id: 'sui-form', type: 'form', phrase: '粉骨碎身', at: 2, char: '碎', pinyin: 'suì', options: ['碎', '醉', '粹'], focus: '默寫字形',
          tip: '石頭碎了，所以是「石」字旁喔。', why: '「碎」是石字旁，右邊是「卒」。'}
      ]},
    {name: '清白人間', scene: scene('wall'), alt: '石灰刷成的白牆，牆邊柳樹低垂，遠處青山。', lines: [3],
      intro: '石灰刷上了牆。讀準一個字，白牆就更亮一點！',
      done: '清清白白留在人間。聽一聽最後一句。', doneFeedback: '要留清白在人間，這就是石灰的志向。',
      items: [
        {id: 'qing', type: 'pick', phrase: '清白', at: 0, char: '清', pinyin: 'qīng', options: ['qīng', 'qīn', 'qìng'], focus: '前後鼻音',
          tip: '「清」是後鼻音 ing，收音時舌根往後縮喔。', why: '「清」讀 qīng，後鼻音。'},
        {id: 'jian', type: 'pick', phrase: '在人間', at: 2, char: '間', pinyin: 'jiān', options: ['jiān', 'jiàn', 'qiān'], focus: '多音字',
          tip: '「間」是多音字：「間隔」讀 jiàn，「人間」讀第一聲喔。', why: '「人間」的「間」讀 jiān。'},
        {id: 'liu', type: 'tone', phrase: '要留', at: 1, char: '留', pinyin: 'liú', focus: '聲調',
          tip: '再聽一次，聲音是往上揚的喔。', why: '「留」讀 liú，第二聲。'},
        {id: 'qingbai', type: 'quiz', phrase: '要留清白在人間', line: 3, ask: '「清白」在這裏是甚麼意思？', options: ['純潔，沒有污點', '又清又白的顏色', '清楚明白'], focus: '字詞解釋',
          tip: '詩人借石灰說自己。一個人怎樣才算「清白」？', why: '「清白」是純潔、沒有污點：既說石灰潔白，也說人的好名聲。'}
      ]},
    {name: '借物言志', badge: '想一想', scene: scene('wall'), alt: '石灰刷成的白牆，牆邊柳樹低垂，遠處青山。', lines: [0, 1, 2, 3],
      intro: '最後一關！石灰是怎樣煉成的？詩人又想借它說甚麼？',
      done: '整首詩都會了！聽一聽全詩，跟着讀。', doneFeedback: '句句寫石灰，也句句寫詩人自己。',
      items: [
        {id: 'order', type: 'order', pieces: ['千錘萬擊出深山', '烈火焚燒若等閑', '粉骨碎身全不怕', '要留清白在人間'], lines: [0, 1, 2, 3], focus: '按序排句',
          ask: '石灰是怎樣煉成的？按詩句的次序點出來，默一默全詩。',
          tip: '先開採，再燒，然後碎成粉，最後刷上牆。下一步是甚麼？', why: '採石、焚燒、成粉、留白：這是石灰的燒製過程，也是全詩的次序。'},
        {id: 'shuangguan', type: 'quiz', line: 2, ask: '「粉骨碎身」和「清白」既寫石灰，又寫人。這叫甚麼手法？', options: ['雙關', '誇張', '擬聲'], focus: '賞析',
          tip: '一個詞同時說兩樣東西，這種手法叫……？', why: '這是雙關：一面寫石灰，一面寫詩人的意志和品格。'},
        {id: 'zhixiang', type: 'quiz', line: 3, ask: '于謙十六歲寫這首詩。他借石灰說自己有甚麼志向？', options: ['忠誠為國，不怕犧牲，留下清白', '想到深山裏去採石頭', '喜歡看窯裏的烈火'], focus: '賞析',
          tip: '再讀一讀「粉骨碎身全不怕，要留清白在人間」。', why: '于謙借石灰說自己忠誠為國、不怕犧牲；他的一生也真的是這樣。'},
        {id: 'think', type: 'quiz', any: true, ask: '想一想：如果要你選一件物品表達自己的志向，你會選甚麼？', options: ['竹子', '蠟燭', '小草', '梅花'], focus: '想一想',
          replies: ['竹子堅韌挺直，風吹也不折。', '蠟燭燃燒自己，照亮別人。', '小草不怕踩，年年都長出來。', '梅花在寒冬裏開，不怕冷。'],
          tip: '選哪一個都可以喔。', why: '用物品說自己的志向，就是「借物言志」，和《石灰吟》一樣。'}
      ]}
  ],
  finalScene: scene('wall'), finalAlt: '石灰刷成的白牆，清清白白。', finalBadge: '石灰煉成', finalTitle: '清白留人間', wholeLabel: '聽全詩',
  finalText: '千錘萬擊、烈火焚燒、粉骨碎身，石灰把清白留在人間。你把每個字讀準了，也會默全詩了！',
  finalFeedback: '石灰煉成了！可以聽聽全詩，或者再玩一次。',
  burstAt: [[54, 62], [53, 70], [55, 62], [45, 62], [45, 62]],
  overlay: {html: `<svg viewBox="0 0 1536 1024" preserveAspectRatio="xMidYMid slice">
    <g class="gt-ls-cracks">
      <path class="c1" d="M760 500l-30 70 26 40-34 80 18 60"/>
      <path class="c2" d="M560 560l70 40 20 70 60 40 30 90"/>
      <path class="c3" d="M1080 520l-60 80 30 60-50 70 40 90M880 610l60 50"/>
    </g>
    <g class="gt-ls-fire"><ellipse cx="815" cy="740" rx="120" ry="110"/></g>
    <g class="gt-ls-dust">${Array.from({length: 14}, (_, i) => `<circle cx="${700 + (i * 53) % 330}" cy="${640 - (i * 37) % 140}" r="${5 + i % 4 * 2}" style="--d:${i * .18}s"/>`).join('')}</g>
    <g class="gt-ls-wall"><rect x="20" y="560" width="1170" height="270" rx="12"/></g>
  </svg>`}
};

export function mountLimestone(holder, options = {}) {
  return mountChantTrail(holder, options, LIMESTONE);
}
