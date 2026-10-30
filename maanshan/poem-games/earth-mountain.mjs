import {mountChantTrail} from './chant-trail.mjs?v=20261030-round3';

// 勸學：積土成山. Every correct answer adds earth to a small mound in the corner of the painting;
// the whole game piles up a hill, as 積土成山 says. Rounds mix readings with the 注釋 (淵、鍥) and
// 默書 characters; the last round is 想一想 with the order of the 駢句 and the 賞析重點.
const scene = name => `quan-xue/game/${name}.webp`;
const ROWS = [5, 4, 3, 2];
const blocks = ROWS.flatMap((n, row) => Array.from({length: n}, (_, k) => [58 + row * 21 + k * 42, 210 - row * 30]));
export const EARTH_MOUNTAIN = {
  title: '積土成山', prefix: 'game.earth-mountain', className: 'gt-earth-mountain', sound: 'earth',
  knowledge: ['多音字', '一不變調', 'n/l', '聲調', '文言讀音', '句讀停頓', '字詞解釋', '默寫字形', '按序排句', '賞析'],
  lines: [
    {text: '積土成山，風雨興焉；積水成淵，蛟龍生焉', pinyin: ['jī', 'tǔ', 'chéng', 'shān', 'fēng', 'yǔ', 'xīng', 'yān', 'jī', 'shuǐ', 'chéng', 'yuān', 'jiāo', 'lóng', 'shēng', 'yān'], punctuation: '；'},
    {text: '積善成德，而神明自得，聖心備焉', pinyin: ['jī', 'shàn', 'chéng', 'dé', 'ér', 'shén', 'míng', 'zì', 'dé', 'shèng', 'xīn', 'bèi', 'yān'], punctuation: '。'},
    {text: '故不積蹞步，無以至千里', pinyin: ['gù', 'bù', 'jī', 'kuǐ', 'bù', 'wú', 'yǐ', 'zhì', 'qiān', 'lǐ'], punctuation: '；'},
    {text: '不積小流，無以成江海', pinyin: ['bù', 'jī', 'xiǎo', 'liú', 'wú', 'yǐ', 'chéng', 'jiāng', 'hǎi'], punctuation: '。'},
    {text: '騏驥一躍，不能十步；駑馬十駕，功在不舍', pinyin: ['qí', 'jì', 'yí', 'yuè', 'bù', 'néng', 'shí', 'bù', 'nú', 'mǎ', 'shí', 'jià', 'gōng', 'zài', 'bù', 'shě'], punctuation: '。'},
    {text: '鍥而舍之，朽木不折；鍥而不舍，金石可鏤', pinyin: ['qiè', 'ér', 'shě', 'zhī', 'xiǔ', 'mù', 'bù', 'zhé', 'qiè', 'ér', 'bù', 'shě', 'jīn', 'shí', 'kě', 'lòu'], punctuation: '。'}
  ],
  rounds: [
    {name: '積土成山', scene: scene('pool'), alt: '雲霧中的高山，山下一潭深水，細雨落在水面上。', lines: [0, 1],
      intro: '一點一點積累，就能堆成高山。讀準一個字，就添一塊土！',
      done: '土堆起來了！聽一聽這兩句。', doneFeedback: '積土成山，積水成淵：小小的積累，能變成高山深淵。',
      items: [
        {id: 'xing', type: 'pick', phrase: '風雨興焉', at: 2, char: '興', pinyin: 'xīng', options: ['xīng', 'xìng', 'xīn'], focus: '多音字',
          tip: '這裏的「興」是興起，讀第一聲；「高興」的「興」才讀 xìng 喔。', why: '「興」讀 xīng，風雨從這裏興起。'},
        {id: 'yan', type: 'pick', phrase: '興焉', at: 1, char: '焉', pinyin: 'yān', options: ['yān', 'yán', 'ān'], focus: '文言讀音',
          tip: '「焉」讀第一聲，有「在這裏」的意思喔。', why: '「焉」讀 yān，文言裏常放在句尾。'},
        {id: 'yuan', type: 'pick', phrase: '積水成淵', at: 3, char: '淵', pinyin: 'yuān', options: ['yuān', 'yuán', 'wān'], focus: '聲調',
          tip: '「淵」的韻母是 üan，寫作 yuān，讀第一聲喔。', why: '「淵」讀 yuān。'},
        {id: 'yuan-mean', type: 'quiz', phrase: '積水成淵', at: 3, char: '淵', pinyin: 'yuān', line: 0, ask: '「積水成淵」的「淵」是甚麼意思？', options: ['深水之處', '小小的水滴', '一條大河'], focus: '字詞解釋',
          tip: '蛟龍住在哪裏？要很深很深的水喔。', why: '注釋說：「淵」是深水之處。水一點點積起來，就成了蛟龍生長的深潭。'}
      ]},
    {name: '蹞步千里', scene: scene('road'), alt: '一條古道伸向遠方，細小的溪流匯成大江，流向大海。', lines: [2, 3],
      intro: '半步半步地走，也能走到千里之外。',
      done: '小溪匯成了江海！聽一聽這兩句。', doneFeedback: '不積蹞步，無以至千里：一步一步來，才走得遠。',
      items: [
        {id: 'kui', type: 'pick', phrase: '不積蹞步', at: 2, char: '蹞', pinyin: 'kuǐ', options: ['kuǐ', 'guī', 'kuí'], focus: '生字',
          tip: '「蹞步」是半步，「蹞」讀第三聲 kuǐ 喔。', why: '「蹞」讀 kuǐ，蹞步就是半步。'},
        {id: 'pause1', type: 'pause', phrase: '無以至千里', line: 2, options: ['無以／至千里', '無／以至千里', '無以至／千里'], focus: '句讀停頓',
          tip: '「無以」是「沒有辦法」，這兩個字要連着讀喔。', why: '「無以／至千里」：沒有辦法到達千里遠的地方。'},
        {id: 'liu', type: 'pick', phrase: '小流', at: 1, char: '流', pinyin: 'liú', options: ['liú', 'niú', 'lóu'], focus: 'n/l',
          tip: '「流」是邊音 l，韻母是 iu 喔。', why: '「流」讀 liú，小流就是小溪。'},
        {id: 'ji-form', type: 'form', phrase: '不積小流', at: 1, char: '積', pinyin: 'jī', options: ['積', '績', '漬'], focus: '默寫字形',
          tip: '古人把收成的禾堆起來，所以是「禾」字旁喔。', why: '「積」是禾字旁，堆積的意思。「績」是絲字旁，「漬」是水字旁。'}
      ]},
    {name: '駑馬十駕', scene: scene('horses'), alt: '古道上，一匹白色駿馬高高躍起，後面一匹棕馬拉着車一步步前進。', lines: [4],
      intro: '駿馬跳得遠，慢慢走的馬也能到達。讀準一個字，再添一塊土！',
      done: '駑馬不停地走，也到了！聽一聽這一句。', doneFeedback: '駑馬十駕，功在不舍：不停下來，就能成功。',
      items: [
        {id: 'ji', type: 'pick', phrase: '騏驥', at: 1, char: '驥', pinyin: 'jì', options: ['jì', 'qì', 'jí'], focus: '聲調',
          tip: '「驥」是千里馬，讀第四聲 jì 喔。', why: '「驥」讀 jì，騏驥就是好馬。'},
        {id: 'yi', type: 'pick', say: '一躍', phrase: '一躍', at: 0, char: '一', pinyin: 'yí', options: ['yí', 'yī', 'yì'], focus: '一不變調',
          tip: '「躍」是第四聲。「一」在第四聲前面要變讀第二聲喔。', why: '「一躍」讀 yí yuè。'},
        {id: 'nu', type: 'pick', phrase: '駑馬', at: 0, char: '駑', pinyin: 'nú', options: ['nú', 'lú', 'nǔ'], focus: 'n/l',
          tip: '「駑」是鼻音 n，讀第二聲喔。', why: '「駑」讀 nú，駑馬是跑得慢的馬。'},
        {id: 'she', type: 'pick', phrase: '功在不舍', at: 3, char: '舍', pinyin: 'shě', options: ['shě', 'shè', 'sě'], focus: '多音字',
          tip: '「不舍」是不放棄。這裏的「舍」讀第三聲；「宿舍」才讀 shè 喔。', why: '「舍」讀 shě，放棄的意思。'},
        {id: 'she-form', type: 'form', phrase: '功在不舍', at: 3, char: '舍', pinyin: 'shě', options: ['舍', '拾', '捨'], focus: '默寫字形',
          tip: '「舍」古文通「捨」，可是課文裏寫的是沒有提手旁的那個字喔。', why: '默書照課文寫「舍」。注釋說「舍」通「捨」，意思是放棄。'}
      ]},
    {name: '金石可鏤', scene: scene('carving'), alt: '工作檯上，青石和銅板刻滿了精美的花紋，旁邊放着刻刀和一段朽木。', lines: [5],
      intro: '最後一關！一刀一刀地刻，連金石也刻得動。',
      done: '金石也刻出花紋了！聽一聽最後一句。', doneFeedback: '鍥而不舍，金石可鏤：堅持不放棄，再硬也能刻。',
      items: [
        {id: 'qie', type: 'pick', phrase: '鍥而', at: 0, char: '鍥', pinyin: 'qiè', options: ['qiè', 'qì', 'xiè'], focus: '生字',
          tip: '「鍥」是用刀刻，讀 qiè，韻母是 ie 喔。', why: '「鍥」讀 qiè。'},
        {id: 'zhe', type: 'pick', phrase: '朽木不折', at: 3, char: '折', pinyin: 'zhé', options: ['zhé', 'zé', 'zhè'], focus: '平翹舌',
          tip: '「折」是翹舌音 zh，讀第二聲喔。', why: '「不折」的「折」讀 zhé：刻刻停停，朽木也刻不斷。'},
        {id: 'lou', type: 'pick', phrase: '金石可鏤', at: 3, char: '鏤', pinyin: 'lòu', options: ['lòu', 'lóu', 'lǚ'], focus: '聲調',
          tip: '「鏤」是雕刻，讀第四聲 lòu 喔。', why: '「鏤」讀 lòu。'},
        {id: 'pause2', type: 'pause', phrase: '鍥而不舍', line: 5, options: ['鍥而／不舍', '鍥／而不舍', '鍥而不／舍'], focus: '句讀停頓',
          tip: '「不舍」是一個意思，兩個字要連着讀喔。', why: '「鍥而／不舍」：刻下去，不停下來。'},
        {id: 'qie-mean', type: 'quiz', phrase: '鍥而不舍', at: 0, char: '鍥', pinyin: 'qiè', line: 5, ask: '「鍥而不舍」的「鍥」是甚麼意思？', options: ['雕刻', '鋸開', '敲打'], focus: '字詞解釋',
          tip: '看看圖：工作檯上的刻刀在做甚麼？', why: '注釋說：「鍥」是雕刻。「鏤」也是雕刻。'},
        {id: 'lou-form', type: 'form', phrase: '金石可鏤', at: 3, char: '鏤', pinyin: 'lòu', options: ['鏤', '樓', '縷'], focus: '默寫字形',
          tip: '雕刻要用金屬刀子，所以是「金」字旁喔。', why: '「鏤」是金字旁；「樓」是木字旁，「縷」是絲字旁。'}
      ]},
    {name: '鍥而不舍', badge: '想一想', scene: scene('carving'), alt: '工作檯上，青石和銅板刻滿了精美的花紋，旁邊放着刻刀和一段朽木。', lines: [4, 5],
      intro: '最後一關！把正反對比的句子排好，再想一想荀子想告訴我們甚麼。',
      done: '全文都會了！聽一聽全文，跟着讀。', doneFeedback: '一點一滴積累，堅持不懈，就能成功。',
      items: [
        {id: 'order', type: 'order', pieces: ['騏驥一躍，不能十步', '駑馬十駕，功在不舍', '鍥而舍之，朽木不折', '鍥而不舍，金石可鏤'], lines: [4, 5], focus: '按序排句',
          ask: '按原文的次序，一句一句點出來，默一默最後兩句。',
          tip: '先說兩匹馬，再說刻東西；每組都是先說「不好」的，再說「好」的。', why: '騏驥對駑馬，舍之對不舍：一正一反，對比着說。'},
        {id: 'key', type: 'quiz', line: 5, ask: '駑馬跑得慢，卻比騏驥走得遠。荀子認為，成功的關鍵是甚麼？', options: ['堅持不懈，用心專一', '天生條件好', '跑得快、跳得遠'], focus: '賞析',
          tip: '想一想「功在不舍」這四個字。', why: '成敗的關鍵不在條件好壞，而在是否堅持不懈、用心專一。'},
        {id: 'cram', type: 'quiz', line: 2, ask: '想一想：只在考試前「臨急抱佛腳」，考完真的能掌握所學嗎？', options: ['不能，學習要一點一滴積累', '能，最後一晚溫習就夠了', '能，考完就不用再學'], focus: '想一想',
          tip: '「不積蹞步，無以至千里。」一晚能走千里嗎？', why: '學習像積土成山，要每天一點一滴積累，臨急抱佛腳記不牢。'},
        {id: 'youxin', type: 'quiz', line: 5, ask: '想一想：「世上無難事，只怕有心人」和《勸學》有甚麼相同的地方？', options: ['都說只要堅持用心，難事也能做成', '都說做事要找人幫忙', '都說難事不用去做'], focus: '想一想',
          tip: '「有心人」和「鍥而不舍」，說的是同一種態度嗎？', why: '兩句都說：用心、堅持，再難的事也能成功，就像金石也刻得動。'},
        {id: 'think', type: 'quiz', any: true, ask: '想一想：你會抱怎樣的態度去做事和求學呢？', options: ['每天積累一點點', '遇到困難不放棄', '專心一意', '一步一步來'], focus: '想一想',
          replies: ['積土成山，你也會堆出自己的高山。', '鍥而不舍，金石可鏤！', '用心專一，就像荀子說的一樣。', '不積蹞步，無以至千里；一步一步就能走遠。'],
          tip: '選哪一個都可以喔。', why: '這些都是荀子說的好態度。'}
      ]}
  ],
  finalScene: scene('pool'), finalAlt: '雲霧中的高山和深潭。', finalBadge: '土山堆成', finalTitle: '鍥而不舍',
  wholeLabel: '聽全文',
  finalText: '你一塊一塊地添土，堆成了一座小山，也會默全文了！學習也是這樣，鍥而不舍，金石可鏤。',
  finalFeedback: '土山堆成了！可以聽聽全文，或者再玩一次。',
  burstAt: [[12, 82], [12, 82], [12, 82], [12, 82], [12, 82]],
  overlay: {
    html: `<svg class="gt-em-mound" viewBox="0 0 300 260" preserveAspectRatio="xMinYMax meet">
      <path class="gt-em-ground" d="M20 238h260"/>
      ${blocks.map(([x, y], i) => `<rect class="gt-em-block" data-n="${i}" x="${x - 20}" y="${y}" width="40" height="28" rx="6"/>`).join('')}
      <path class="gt-em-flag" d="M142 120v-56l32 13-32 13"/>
    </svg>`,
    update(root, {solved, total, done}) {
      const lit = Math.round(solved / Math.max(1, total) * blocks.length);
      root.querySelectorAll('.gt-em-block').forEach(block => block.classList.toggle('is-on', +block.dataset.n < lit));
      root.querySelector('.gt-em-mound')?.classList.toggle('is-top', done || solved >= total);
    }
  }
};

export function mountEarthMountain(holder, options = {}) {
  return mountChantTrail(holder, options, EARTH_MOUNTAIN);
}
