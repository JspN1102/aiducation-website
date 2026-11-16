// school74 practice games: 小老師找錯 and 讀音小偵探, one of each per poem (round three: poems 13-24).
// Grades 1-2 get the short listening versions; grades 3-6 find the misread character
// or sort words and state the rule. Every clip is pre-recorded under
// media/practice-games-20261029/<id>.mp3 (scripts/build-practice-game-audio.cjs);
// `spoken` is what the clip says, book tones, with 3+3 sandhi applied on synthesis.

// Pinyin written with the book tones; a wrong reading is the one the 書童 says.
const s = text => text.split(' ');

const SPOT = {
  // Grade 1 (聲調), grade 2 (韻母): 書童讀一個詞, 讀對了還是讀錯了?
  'yong-e': {mode: 'judge', rounds: [
    {text: '綠水', right: s('lǜ shuǐ')},
    {text: '白毛', right: s('bái máo'), said: s('bǎi máo'), wrong: 0},
    {text: '清波', right: s('qīng bō')},
    {text: '紅掌', right: s('hóng zhǎng'), said: s('hōng zhǎng'), wrong: 0}
  ]},
  'yong-xue': {mode: 'judge', rounds: [
    {text: '一片', right: s('yí piàn')},
    {text: '梅花', right: s('méi huā'), said: s('měi huā'), wrong: 0},
    {text: '飛入', right: s('fēi rù')},
    {text: '九十片', right: s('jiǔ shí piàn'), said: s('jiū shí piàn'), wrong: 0}
  ]},
  'zeng-wang-lun': {mode: 'judge', rounds: [
    {text: '乘舟', right: s('chéng zhōu')},
    {text: '歌聲', right: s('gē shēng'), said: s('gē shēn'), wrong: 1},
    {text: '汪倫', right: s('wāng lún')},
    {text: '潭水', right: s('tán shuǐ'), said: s('táng shuǐ'), wrong: 0}
  ]},
  'hua-ji': {mode: 'judge', rounds: [
    {text: '紅冠', right: s('hóng guān')},
    {text: '萬戶', right: s('wàn hù'), said: s('wàng hù'), wrong: 0},
    {text: '雪白', right: s('xuě bái')},
    {text: '走將來', right: s('zǒu jiāng lái'), said: s('zǒu jiān lái'), wrong: 1}
  ]},
  // Grades 3-6: 書童讀一句, 一個字讀錯了. 點出來, 再選對的讀音.
  'ti-xi-lin-bi': {mode: 'find', rounds: [
    {text: '橫看成嶺側成峯', right: s('héng kàn chéng lǐng cè chéng fēng'), wrong: 2, said: 'céng', options: ['chéng', 'céng']},
    {text: '不識廬山真面目', right: s('bù shí lú shān zhēn miàn mù'), wrong: 3, said: 'sān', options: ['sān', 'shān']},
    {text: '只緣身在此山中', right: s('zhǐ yuán shēn zài cǐ shān zhōng'), wrong: 6, said: 'zōng', options: ['zhōng', 'zōng']}
  ]},
  'qi-bu-shi': {mode: 'find', rounds: [
    {text: '煮豆持作羹', right: s('zhǔ dòu chí zuò gēng'), wrong: 0, said: 'zǔ', options: ['zǔ', 'zhǔ']},
    {text: '萁在釜下燃', right: s('qí zài fǔ xià rán'), wrong: 4, said: 'lán', options: ['rán', 'lán']},
    {text: '本是同根生', right: s('běn shì tóng gēn shēng'), wrong: 4, said: 'sēng', options: ['sēng', 'shēng']}
  ]},
  'bo-chuan-gua-zhou': {mode: 'find', rounds: [
    {text: '京口瓜洲一水間', right: s('jīng kǒu guā zhōu yì shuǐ jiān'), wrong: 6, said: 'jiāng', options: ['jiān', 'jiāng']},
    {text: '春風又綠江南岸', right: s('chūn fēng yòu lǜ jiāng nán àn'), wrong: 1, said: 'fēn', options: ['fēn', 'fēng']},
    {text: '明月何時照我還', right: s('míng yuè hé shí zhào wǒ huán'), wrong: 4, said: 'zào', options: ['zhào', 'zào']}
  ]},
  'jue-ju': {mode: 'find', rounds: [
    {text: '兩個黃鸝鳴翠柳', right: s('liǎng gè huáng lí míng cuì liǔ'), wrong: 2, said: 'wáng', options: ['wáng', 'huáng']},
    {text: '一行白鷺上青天', right: s('yì háng bái lù shàng qīng tiān'), wrong: 1, said: 'xíng', options: ['háng', 'xíng']},
    {text: '門泊東吳萬里船', right: s('mén bó dōng wú wàn lǐ chuán'), wrong: 6, said: 'chuáng', options: ['chuáng', 'chuán']}
  ]},
  'gui-yuan-tian-ju': {mode: 'find', rounds: [
    {text: '種豆南山下', right: s('zhòng dòu nán shān xià'), wrong: 2, said: 'lán', options: ['lán', 'nán', 'láng']},
    {text: '草盛豆苗稀', right: s('cǎo shèng dòu miáo xī'), wrong: 0, said: 'chǎo', options: ['cǎo', 'chǎo', 'zǎo']},
    {text: '帶月荷鋤歸', right: s('dài yuè hè chú guī'), wrong: 3, said: 'qú', options: ['qú', 'cú', 'chú']}
  ]},
  'zheng-ren-mai-lu': {mode: 'find', rounds: [
    {text: '鄭人有且置履者', right: s('zhèng rén yǒu qiě zhì lǚ zhě'), wrong: 0, said: 'zèng', options: ['zèng', 'jìng', 'zhèng']},
    {text: '先自度其足', right: s('xiān zì duó qí zú'), wrong: 4, said: 'zhú', options: ['zú', 'zhú', 'jú']},
    {text: '寧信度，無自信也', right: s('nìng xìn dù wú zì xìn yě'), wrong: 0, said: 'lìng', options: ['lìng', 'yìng', 'nìng']}
  ]},
  'zao-chun': {mode: 'find', rounds: [
    {text: '天街小雨潤如酥', right: s('tiān jiē xiǎo yǔ rùn rú sū'), wrong: 4, said: 'yùn', options: ['yùn', 'rùn', 'lùn']},
    {text: '草色遙看近卻無', right: s('cǎo sè yáo kàn jìn què wú'), wrong: 1, said: 'shè', options: ['sè', 'shè', 'cè']},
    {text: '最是一年春好處', right: s('zuì shì yì nián chūn hǎo chù'), wrong: 1, said: 'sì', options: ['xì', 'sì', 'shì']}
  ]},
  'ke-zhi': {mode: 'find', rounds: [
    {text: '但見群鷗日日來', right: s('dàn jiàn qún ōu rì rì lái'), wrong: 4, said: 'yì', options: ['rì', 'yì', 'lì']},
    {text: '花徑不曾緣客掃', right: s('huā jìng bù céng yuán kè sǎo'), wrong: 6, said: 'shǎo', options: ['shǎo', 'xiǎo', 'sǎo']},
    {text: '隔籬呼取盡餘杯', right: s('gé lí hū qǔ jìn yú bēi'), wrong: 1, said: 'ní', options: ['yí', 'lí', 'ní']}
  ]},
  // Round three (poems 13-24), same modes by grade. 每日溫故 uses the first two rounds.
  // The mistakes are ones Cantonese-speaking pupils really make (粵音 f/h、m/w、h/k、g/j、
  // r→y、平翹舌、前後鼻音、有邊讀邊、粵語同音字), not tone slips the ear can hardly catch.
  'chun-xiao': {mode: 'judge', rounds: [
    {text: '春眠', right: s('chūn mián')},
    {text: '花落', right: s('huā luò'), said: s('fā luò'), wrong: 0},
    {text: '風雨', right: s('fēng yǔ')},
    {text: '聞啼鳥', right: s('wén tí niǎo'), said: s('mén tí niǎo'), wrong: 0}
  ]},
  'min-nong': {mode: 'judge', rounds: [
    {text: '鋤禾', right: s('chú hé')},
    {text: '辛苦', right: s('xīn kǔ'), said: s('xīn fǔ'), wrong: 1},
    {text: '汗滴', right: s('hàn dī')},
    {text: '盤中飧', right: s('pán zhōng sūn'), said: s('pán zhōng cān'), wrong: 2}
  ]},
  'xiao-chi': {mode: 'judge', rounds: [
    {text: '泉眼', right: s('quán yǎn')},
    {text: '晴柔', right: s('qíng róu'), said: s('qíng yóu'), wrong: 1},
    {text: '小荷', right: s('xiǎo hé')},
    {text: '細流', right: s('xì liú'), said: s('xì lóu'), wrong: 1}
  ]},
  'you-zi-yin': {mode: 'judge', rounds: [
    {text: '慈母', right: s('cí mǔ')},
    {text: '春暉', right: s('chūn huī'), said: s('chūn fēi'), wrong: 1},
    {text: '寸草', right: s('cùn cǎo')},
    {text: '意恐', right: s('yì kǒng'), said: s('yì hǒng'), wrong: 1}
  ]},
  'zeng-liu-jing-wen': {mode: 'find', rounds: [
    {text: '荷盡已無擎雨蓋', right: s('hé jìn yǐ wú qíng yǔ gài'), wrong: 4, said: 'qióng', options: ['qíng', 'qióng']},
    {text: '菊殘猶有傲霜枝', right: s('jú cán yóu yǒu ào shuāng zhī'), wrong: 5, said: 'sāng', options: ['sāng', 'shuāng']},
    {text: '最是橙黃橘綠時', right: s('zuì shì chéng huáng jú lǜ shí'), wrong: 3, said: 'wáng', options: ['huáng', 'wáng']}
  ]},
  'feng-qiao-ye-bo': {mode: 'find', rounds: [
    {text: '江楓漁火對愁眠', right: s('jiāng fēng yú huǒ duì chóu mián'), wrong: 0, said: 'gāng', options: ['gāng', 'jiāng']},
    {text: '姑蘇城外寒山寺', right: s('gū sū chéng wài hán shān sì'), wrong: 6, said: 'shì', options: ['sì', 'shì']},
    {text: '夜半鐘聲到客船', right: s('yè bàn zhōng shēng dào kè chuán'), wrong: 2, said: 'zōng', options: ['zōng', 'zhōng']}
  ]},
  'wang-mei-zhi-ke': {mode: 'find', rounds: [
    {text: '魏武行役失汲道，軍皆渴', right: s('wèi wǔ xíng yì shī jí dào jūn jiē kě'), wrong: 5, said: 'xī', options: ['xī', 'jí']},
    {text: '乃令曰：「前有大梅林，饒子，甘酸可以解渴。」', right: s('nǎi lìng yuē qián yǒu dà méi lín ráo zǐ gān suān kě yǐ jiě kě'), wrong: 8, said: 'yáo', options: ['ráo', 'yáo']},
    {text: '乘此得及前源', right: s('chéng cǐ dé jí qián yuán'), wrong: 0, said: 'shèng', options: ['shèng', 'chéng']}
  ]},
  'jin-lv-yi': {mode: 'find', rounds: [
    {text: '勸君莫惜金縷衣', right: s('quàn jūn mò xī jīn lǚ yī'), wrong: 5, said: 'lóu', options: ['lǚ', 'lóu']},
    {text: '花開堪折直須折', right: s('huā kāi kān zhé zhí xū zhé'), wrong: 2, said: 'hān', options: ['hān', 'kān']},
    {text: '莫待無花空折枝', right: s('mò dài wú huā kōng zhé zhī'), wrong: 4, said: 'hōng', options: ['kōng', 'hōng']}
  ]},
  'shi-hui-yin': {mode: 'find', rounds: [
    {text: '千錘萬擊出深山', right: s('qiān chuí wàn jī chū shēn shān'), wrong: 1, said: 'zhuī', options: ['zhuī', 'chuí', 'chuǐ']},
    {text: '烈火焚燒若等閑', right: s('liè huǒ fén shāo ruò děng xián'), wrong: 6, said: 'hán', options: ['hán', 'xián', 'xiān']},
    {text: '粉骨碎身全不怕', right: s('fěn gǔ suì shēn quán bú pà'), wrong: 5, said: 'bù', options: ['bù', 'bú', 'pú']}
  ]},
  'chang-ge-xing': {mode: 'find', rounds: [
    {text: '青青園中葵，朝露待日晞', right: s('qīng qīng yuán zhōng kuí zhāo lù dài rì xī'), wrong: 5, said: 'cháo', options: ['cháo', 'zhāo', 'zhào']},
    {text: '常恐秋節至，焜黃華葉衰', right: s('cháng kǒng qiū jié zhì kūn huáng huā yè shuāi'), wrong: 6, said: 'wáng', options: ['wáng', 'huáng', 'huàng']},
    {text: '少壯不努力，老大徒傷悲', right: s('shào zhuàng bù nǔ lì lǎo dà tú shāng bēi'), wrong: 3, said: 'lǔ', options: ['lǔ', 'nǔ', 'nù']}
  ]},
  'quan-xue': {mode: 'find', rounds: [
    {text: '鍥而舍之，朽木不折', right: s('qiè ér shě zhī xiǔ mù bù zhé'), wrong: 0, said: 'jiē', options: ['jiē', 'qiè', 'qì']},
    {text: '鍥而不舍，金石可鏤', right: s('qiè ér bù shě jīn shí kě lòu'), wrong: 7, said: 'lóu', options: ['lóu', 'lòu', 'lǚ']},
    {text: '騏驥一躍，不能十步', right: s('qí jì yí yuè bù néng shí bù'), wrong: 3, said: 'yào', options: ['yào', 'yuè', 'yuē']}
  ]},
  'shu-du-jing-si': {mode: 'find', rounds: [
    {text: '凡讀書，須整頓几案', right: s('fán dú shū xū zhěng dùn jī àn'), wrong: 6, said: 'jǐ', options: ['jǐ', 'jī', 'jì']},
    {text: '不可牽強暗記', right: s('bù kě qiān qiǎng àn jì'), wrong: 3, said: 'jiàng', options: ['qiáng', 'qiǎng', 'jiàng']},
    {text: '讀書千遍，其義自見', right: s('dú shū qiān biàn qí yì zì xiàn'), wrong: 7, said: 'jiàn', options: ['jiàn', 'xiàn', 'xiān']}
  ]}
};

const YI_RULE = '「一」後面是第四聲，讀 yí；後面是第一、二、三聲，讀 yì。數數時單獨讀 yī。';
const BU_RULE = '「不」後面是第四聲，讀 bú；其他時候讀 bù。';
const SANDHI_RULE = '兩個第三聲連在一起，前一個字讀成第二聲。拼音照樣寫第三聲。';
const YI = {question: '放進 yí 籃子的詞，「一」後面的字是第幾聲？', options: ['第一聲', '第四聲', '第三聲'], answer: 1};
const BU = {question: '放進 bú 籃子的詞，「不」後面的字是第幾聲？', options: ['第二聲', '第三聲', '第四聲'], answer: 2};
const SANDHI = {question: '甚麼時候，前一個字要變成第二聲？', options: ['後面是第四聲', '兩個第三聲連在一起', '後面是第一聲'], answer: 1};
const YI_BASKETS = [{id: 'yi2', label: 'yí'}, {id: 'yi4', label: 'yì'}];
const BU_BASKETS = [{id: 'bu2', label: 'bú'}, {id: 'bu4', label: 'bù'}];
const SANDHI_BASKETS = [{id: 'change', label: '前一個字變調'}, {id: 'keep', label: '不用變'}];
// Round three adds 平翹舌 and 前後鼻音.
const ZCS_RULE = 'z、c、s 是平舌音，舌尖平平地伸着；zh、ch、sh 是翹舌音，舌尖要翹起來。';
const ZCS = {question: '放進翹舌音籃子的字，讀的時候舌尖怎樣？', options: ['舌尖翹起來', '舌尖平平地伸着', '嘴唇圓圓的'], answer: 0};
const ZCS_BASKETS = [{id: 'flat', label: '平舌音 z c s'}, {id: 'curl', label: '翹舌音 zh ch sh'}];
const NASAL = {question: '放進後鼻音籃子的字，拼音最後是甚麼？', options: ['n', 'ng', 'i'], answer: 1};
const NASAL_BASKETS = [{id: 'n', label: '前鼻音 -n'}, {id: 'ng', label: '後鼻音 -ng'}];

const RULE = {
  // Grades 1-2: 聽兩個讀音, 哪個是對的? `other` is the reading that forgets the change.
  'yong-e': {mode: 'pick', rule: YI_RULE, rounds: [
    {text: '一隻鵝', right: s('yì zhī é'), other: s('yī zhī é'), rightFirst: false},
    {text: '一個', right: s('yí gè'), other: s('yī gè'), rightFirst: true},
    {text: '一條魚', right: s('yì tiáo yú'), other: s('yí tiáo yú'), rightFirst: false}
  ]},
  'yong-xue': {mode: 'pick', rule: '「一」「不」後面是第四聲，就讀第二聲：一片 yí piàn，不見 bú jiàn。', rounds: [
    {text: '一片', right: s('yí piàn'), other: s('yī piàn'), rightFirst: true},
    {text: '不見', right: s('bú jiàn'), other: s('bù jiàn'), rightFirst: false},
    {text: '一朵花', right: s('yì duǒ huā'), other: s('yí duǒ huā'), rightFirst: true}
  ]},
  'zeng-wang-lun': {mode: 'pick', rule: BU_RULE, rounds: [
    {text: '不是', right: s('bú shì'), other: s('bù shì'), rightFirst: false},
    {text: '不及', right: s('bù jí'), other: s('bú jí'), rightFirst: true},
    {text: '不要', right: s('bú yào'), other: s('bù yào'), rightFirst: false}
  ]},
  'hua-ji': {mode: 'pick', rule: BU_RULE, rounds: [
    {text: '不用', right: s('bú yòng'), other: s('bù yòng'), rightFirst: true},
    {text: '不敢', right: s('bù gǎn'), other: s('bú gǎn'), rightFirst: false},
    {text: '一叫', right: s('yí jiào'), other: s('yī jiào'), rightFirst: true}
  ]},
  // Grades 3-6: 聽詞卡, 放進籃子, 說出規律, 再用到新詞上.
  'ti-xi-lin-bi': {mode: 'sort', rule: BU_RULE, baskets: BU_BASKETS, ...BU, cards: [
    {text: '不同', right: s('bù tóng'), basket: 'bu4'},
    {text: '不見', right: s('bú jiàn'), basket: 'bu2'},
    {text: '不好', right: s('bù hǎo'), basket: 'bu4'},
    {text: '不是', right: s('bú shì'), basket: 'bu2'}
  ], transfer: {text: '不怕', right: s('bú pà'), options: ['bú', 'bù'], answer: 0}},
  'qi-bu-shi': {mode: 'sort', rule: YI_RULE, baskets: YI_BASKETS, ...YI, cards: [
    {text: '一步', right: s('yí bù'), basket: 'yi2'},
    {text: '一根', right: s('yì gēn'), basket: 'yi4'},
    {text: '一首', right: s('yì shǒu'), basket: 'yi4'},
    {text: '一次', right: s('yí cì'), basket: 'yi2'}
  ], transfer: {text: '一半', right: s('yí bàn'), options: ['yì', 'yí'], answer: 1}},
  'bo-chuan-gua-zhou': {mode: 'sort', rule: YI_RULE, baskets: YI_BASKETS, ...YI, cards: [
    {text: '一水', right: s('yì shuǐ'), basket: 'yi4'},
    {text: '一個', right: s('yí gè'), basket: 'yi2'},
    {text: '一年', right: s('yì nián'), basket: 'yi4'},
    {text: '一路', right: s('yí lù'), basket: 'yi2'}
  ], transfer: {text: '一句', right: s('yí jù'), options: ['yí', 'yì'], answer: 0}},
  'jue-ju': {mode: 'sort', rule: YI_RULE, baskets: YI_BASKETS, ...YI, cards: [
    {text: '一片', right: s('yí piàn'), basket: 'yi2'},
    {text: '一行', right: s('yì háng'), basket: 'yi4'},
    {text: '一下', right: s('yí xià'), basket: 'yi2'},
    {text: '一隻', right: s('yì zhī'), basket: 'yi4'}
  ], transfer: {text: '一夜', right: s('yí yè'), options: ['yì', 'yí'], answer: 1}},
  'gui-yuan-tian-ju': {mode: 'sort', rule: SANDHI_RULE, baskets: SANDHI_BASKETS, ...SANDHI, cards: [
    {text: '小草', right: s('xiǎo cǎo'), basket: 'change'},
    {text: '草盛', right: s('cǎo shèng'), basket: 'keep'},
    {text: '雨水', right: s('yǔ shuǐ'), basket: 'change'},
    {text: '南山', right: s('nán shān'), basket: 'keep'}
  ], transfer: {text: '你好', right: s('nǐ hǎo'), prompt: '「你」聽起來像第幾聲？', options: ['第二聲', '第三聲'], answer: 0}},
  'zheng-ren-mai-lu': {mode: 'sort', rule: SANDHI_RULE, baskets: SANDHI_BASKETS, ...SANDHI, cards: [
    {text: '鄭人', right: s('zhèng rén'), basket: 'keep'},
    {text: '買履', right: s('mǎi lǚ'), basket: 'change'},
    {text: '取之', right: s('qǔ zhī'), basket: 'keep'},
    {text: '有且', right: s('yǒu qiě'), basket: 'change'}
  ], transfer: {text: '洗手', right: s('xǐ shǒu'), prompt: '「洗」聽起來像第幾聲？', options: ['第三聲', '第二聲'], answer: 1}},
  'zao-chun': {mode: 'sort', rule: SANDHI_RULE, baskets: SANDHI_BASKETS, ...SANDHI, cards: [
    {text: '小雨', right: s('xiǎo yǔ'), basket: 'change'},
    {text: '好處', right: s('hǎo chù'), basket: 'keep'},
    {text: '柳滿', right: s('liǔ mǎn'), basket: 'change'},
    {text: '春好', right: s('chūn hǎo'), basket: 'keep'}
  ], transfer: {text: '雨傘', right: s('yǔ sǎn'), prompt: '「雨」聽起來像第幾聲？', options: ['第二聲', '第三聲'], answer: 0}},
  'ke-zhi': {mode: 'sort', rule: SANDHI_RULE, baskets: SANDHI_BASKETS, ...SANDHI, cards: [
    {text: '春水', right: s('chūn shuǐ'), basket: 'keep'},
    {text: '水果', right: s('shuǐ guǒ'), basket: 'change'},
    {text: '鄰翁', right: s('lín wēng'), basket: 'keep'},
    {text: '洗手', right: s('xǐ shǒu'), basket: 'change'}
  ], transfer: {text: '老虎', right: s('lǎo hǔ'), prompt: '「老」聽起來像第幾聲？', options: ['第三聲', '第二聲'], answer: 1}},
  // Round three. Grades 1-2 pick; here `other` can also be a reading that ignores the meaning.
  'chun-xiao': {mode: 'pick', rule: '同一個字，意思不同，讀音也不同：「處處」是到處，讀 chù chù；「多少」讀 duō shǎo；「不覺」是不知不覺，讀 bù jué。', rounds: [
    {text: '處處', right: s('chù chù'), other: s('chǔ chǔ'), rightFirst: false},
    {text: '多少', right: s('duō shǎo'), other: s('duō shào'), rightFirst: true},
    {text: '不覺', right: s('bù jué'), other: s('bú jiào'), rightFirst: false}
  ]},
  'min-nong': {mode: 'pick', rule: 'zh、ch、sh、r 是翹舌音，讀的時候舌尖要翹起來：「日」讀 rì，「中」讀 zhōng，「知」讀 zhī，不要讀成 yì、zōng、zī 喔。', rounds: [
    {text: '日當午', right: s('rì dāng wǔ'), other: s('yì dāng wǔ'), rightFirst: true},
    {text: '盤中', right: s('pán zhōng'), other: s('pán zōng'), rightFirst: false},
    {text: '誰知', right: s('shuí zhī'), other: s('shuí zī'), rightFirst: true}
  ]},
  'xiao-chi': {mode: 'pick', rule: '拼音最後是 n 的，叫前鼻音，例如「眼」yǎn、「尖」jiān；最後是 ng 的，叫後鼻音，例如「聲」shēng。讀的時候要分清楚喔。', rounds: [
    {text: '無聲', right: s('wú shēng'), other: s('wú shēn'), rightFirst: true},
    {text: '尖尖角', right: s('jiān jiān jiǎo'), other: s('jiāng jiāng jiǎo'), rightFirst: false},
    {text: '泉眼', right: s('quán yǎn'), other: s('quán yǎng'), rightFirst: true}
  ]},
  'you-zi-yin': {mode: 'pick', rule: '一個字有幾個讀音，要按意思來讀：「臨行」是要出門，讀 xíng；「密密縫」是用針線縫，讀 féng；「報得」的「得」讀 dé。', rounds: [
    {text: '臨行', right: s('lín xíng'), other: s('lín háng'), rightFirst: true},
    {text: '密密縫', right: s('mì mì féng'), other: s('mì mì fèng'), rightFirst: false},
    {text: '報得', right: s('bào dé'), other: s('bào de'), rightFirst: true}
  ]},
  // Grades 3-6 sort; the first two cards go to different baskets (每日溫故 shows only those).
  'zeng-liu-jing-wen': {mode: 'sort', rule: ZCS_RULE + '殘 cán、最 zuì 是平舌音；枝 zhī、橙 chéng 是翹舌音。', baskets: ZCS_BASKETS, ...ZCS, cards: [
    {text: '菊殘', right: s('jú cán'), basket: 'flat'},
    {text: '霜枝', right: s('shuāng zhī'), basket: 'curl'},
    {text: '最好', right: s('zuì hǎo'), basket: 'flat'},
    {text: '橙黃', right: s('chéng huáng'), basket: 'curl'}
  ], transfer: {text: '霜', right: s('shuāng'), prompt: '「霜」是平舌音，還是翹舌音？', options: ['平舌音', '翹舌音'], answer: 1}},
  'feng-qiao-ye-bo': {mode: 'sort', rule: '拼音最後是 n 的是前鼻音，舌尖頂住上牙牀；最後是 ng 的是後鼻音，舌根往後縮。天 tiān、眠 mián 是前鼻音；鐘 zhōng、楓 fēng 是後鼻音。', baskets: NASAL_BASKETS, ...NASAL, cards: [
    {text: '滿天', right: s('mǎn tiān'), basket: 'n'},
    {text: '鐘聲', right: s('zhōng shēng'), basket: 'ng'},
    {text: '愁眠', right: s('chóu mián'), basket: 'n'},
    {text: '江楓', right: s('jiāng fēng'), basket: 'ng'}
  ], transfer: {text: '船', right: s('chuán'), prompt: '「船」的拼音最後是哪個？', options: ['n', 'ng'], answer: 0}},
  'wang-mei-zhi-ke': {mode: 'sort', rule: '「行」解作走路、出門做事，讀 xíng，例如行役、步行；解作排成的行列，讀 háng，例如行列、銀行。', baskets: [{id: 'xing', label: 'xíng'}, {id: 'hang', label: 'háng'}],
    question: '讀 xíng 的「行」，多數和甚麼有關？', options: ['排成一行', '走路、做事', '開店做買賣'], answer: 1, cards: [
      {text: '行役', right: s('xíng yì'), basket: 'xing'},
      {text: '行列', right: s('háng liè'), basket: 'hang'},
      {text: '步行', right: s('bù xíng'), basket: 'xing'},
      {text: '銀行', right: s('yín háng'), basket: 'hang'}
    ], transfer: {text: '行軍', right: s('xíng jūn'), options: ['háng', 'xíng'], answer: 1}},
  'jin-lv-yi': {mode: 'sort', rule: '「少」解作年紀輕，讀 shào，例如少年、年少；解作數量不多，讀 shǎo，例如多少、很少。', baskets: [{id: 'shao4', label: 'shào'}, {id: 'shao3', label: 'shǎo'}],
    question: '讀 shào 的「少」，是甚麼意思？', options: ['數量不多', '年紀輕', '不見了'], answer: 1, cards: [
      {text: '少年', right: s('shào nián'), basket: 'shao4'},
      {text: '多少', right: s('duō shǎo'), basket: 'shao3'},
      {text: '年少', right: s('nián shào'), basket: 'shao4'},
      {text: '很少', right: s('hěn shǎo'), basket: 'shao3'}
    ], transfer: {text: '少壯', right: s('shào zhuàng'), options: ['shǎo', 'shào'], answer: 1}},
  'shi-hui-yin': {mode: 'sort', rule: 'en 和 eng、in 和 ing 最容易讀混。拼音最後是 n 的是前鼻音，例如深 shēn、焚 fén；最後是 ng 的是後鼻音，例如等 děng、清 qīng。', baskets: NASAL_BASKETS, ...NASAL, cards: [
    {text: '深山', right: s('shēn shān'), basket: 'n'},
    {text: '相等', right: s('xiāng děng'), basket: 'ng'},
    {text: '焚燒', right: s('fén shāo'), basket: 'n'},
    {text: '清白', right: s('qīng bái'), basket: 'ng'}
  ], transfer: {text: '人', right: s('rén'), prompt: '「人」的拼音最後是哪個？', options: ['n', 'ng'], answer: 0}},
  'chang-ge-xing': {mode: 'sort', rule: '「朝」解作早晨，讀 zhāo，例如朝露、朝陽；解作朝代、面向，讀 cháo，例如朝代、朝向。', baskets: [{id: 'zhao', label: 'zhāo'}, {id: 'chao', label: 'cháo'}],
    question: '讀 zhāo 的「朝」，是甚麼意思？', options: ['朝代', '早晨', '面向'], answer: 1, cards: [
      {text: '朝露', right: s('zhāo lù'), basket: 'zhao'},
      {text: '朝代', right: s('cháo dài'), basket: 'chao'},
      {text: '朝陽', right: s('zhāo yáng'), basket: 'zhao'},
      {text: '朝向', right: s('cháo xiàng'), basket: 'chao'}
    ], transfer: {text: '朝霞', right: s('zhāo xiá'), options: ['zhāo', 'cháo'], answer: 0}},
  'quan-xue': {mode: 'sort', rule: '「興」解作興起、出現，讀 xīng，例如風雨興焉、興起；解作高興、興趣，讀 xìng。', baskets: [{id: 'xing1', label: 'xīng'}, {id: 'xing4', label: 'xìng'}],
    question: '讀 xīng 的「興」，是甚麼意思？', options: ['高興', '興起、出現', '喜歡'], answer: 1, cards: [
      {text: '興焉', right: s('xīng yān'), basket: 'xing1'},
      {text: '高興', right: s('gāo xìng'), basket: 'xing4'},
      {text: '興起', right: s('xīng qǐ'), basket: 'xing1'},
      {text: '興趣', right: s('xìng qù'), basket: 'xing4'}
    ], transfer: {text: '興旺', right: s('xīng wàng'), options: ['xīng', 'xìng'], answer: 0}},
  'shu-du-jing-si': {mode: 'sort', rule: '「一」在詞語最後或表示第幾，讀 yī，例如專一、第一；後面是第四聲，讀 yí，例如一字、一遍；後面是第一、二、三聲，讀 yì。', baskets: [{id: 'yi2', label: 'yí'}, {id: 'yi1', label: 'yī'}],
    question: '放進 yī 籃子的詞，「一」在哪裏？', options: ['在詞語最後，或者表示第幾', '在第四聲前面', '在第一聲前面'], answer: 0, cards: [
      {text: '一字', right: s('yí zì'), basket: 'yi2'},
      {text: '專一', right: s('zhuān yī'), basket: 'yi1'},
      {text: '一遍', right: s('yí biàn'), basket: 'yi2'},
      {text: '第一', right: s('dì yī'), basket: 'yi1'}
    ], transfer: {text: '一千', right: s('yì qiān'), options: ['yī', 'yí', 'yì'], answer: 2}}
};

// What a clip says. Wrong readings replace one syllable of the book reading.
function clipsOf(slug) {
  const clips = [], spot = SPOT[slug], rule = RULE[slug];
  spot.rounds.forEach((round, i) => {
    const said = spot.mode === 'find' ? round.right.map((value, at) => at === round.wrong ? round.said : value) : round.said || round.right;
    clips.push({id: `${slug}-spot-${i}-said`, text: round.text, spoken: said});
    if (said.join(' ') !== round.right.join(' ')) clips.push({id: `${slug}-spot-${i}-right`, text: round.text, spoken: round.right});
  });
  if (rule.mode === 'pick') rule.rounds.forEach((round, i) => {
    clips.push({id: `${slug}-rule-${i}-right`, text: round.text, spoken: round.right});
    clips.push({id: `${slug}-rule-${i}-other`, text: round.text, spoken: round.other});
  });
  else {
    rule.cards.forEach((card, i) => clips.push({id: `${slug}-rule-${i}-card`, text: card.text, spoken: card.right}));
    clips.push({id: `${slug}-rule-transfer`, text: rule.transfer.text, spoken: rule.transfer.right});
  }
  return clips;
}

export const PRACTICE_GAMES = Object.freeze(Object.fromEntries(Object.keys(SPOT).map(slug => [slug, Object.freeze({spot: SPOT[slug], rule: RULE[slug]})])));
export const PRACTICE_GAME_CLIPS = Object.freeze(Object.keys(SPOT).flatMap(clipsOf));
// What the synthesiser is sent instead of the shown text. Tencent ignores <phoneme> on a character
// that has only one reading, so a wrong (or rare) reading is spoken through a character that is
// read that way by itself: same length, punctuation in the same places. The screen keeps clip.text.
export const CLIP_SPEECH = Object.freeze({
  'yong-e-spot-1-said': '佰毛',
  'yong-e-spot-3-said': '轟掌',
  'yong-e-rule-0-other': '伊隻鵝',
  'yong-e-rule-1-other': '伊個',
  'yong-e-rule-2-other': '宜條魚',
  'yong-xue-spot-1-said': '美花',
  'yong-xue-spot-3-said': '揪十片',
  'yong-xue-rule-0-other': '衣片',
  'yong-xue-rule-0-right': '移片',
  'yong-xue-rule-1-other': '布見',
  'yong-xue-rule-2-other': '宜朵花',
  'zeng-wang-lun-spot-1-said': '歌身',
  'zeng-wang-lun-spot-3-said': '糖水',
  'zeng-wang-lun-rule-0-other': '布是',
  'zeng-wang-lun-rule-1-other': '醭及',
  'zeng-wang-lun-rule-2-other': '布要',
  'hua-ji-spot-1-said': '望戶',
  'hua-ji-spot-3-said': '走堅來',
  'hua-ji-rule-0-other': '布用',
  'hua-ji-rule-1-other': '醭敢',
  'hua-ji-rule-2-other': '伊叫',
  'ti-xi-lin-bi-spot-0-said': '橫看層嶺側成峯',
  'ti-xi-lin-bi-spot-1-said': '不識廬三真面目',
  'ti-xi-lin-bi-spot-2-said': '只緣身在此山宗',
  'qi-bu-shi-spot-0-said': '祖豆持作羹',
  'qi-bu-shi-spot-1-said': '萁在釜下蘭',
  'qi-bu-shi-spot-2-said': '本是同根僧',
  'bo-chuan-gua-zhou-spot-0-said': '京口瓜洲一水江',
  'bo-chuan-gua-zhou-spot-1-said': '春芬又綠江南岸',
  'bo-chuan-gua-zhou-spot-2-said': '明月何時造我還',
  'jue-ju-spot-0-said': '兩個王鸝鳴翠柳',
  'jue-ju-spot-1-said': '一形白鷺上青天',
  'jue-ju-spot-2-said': '門泊東吳萬里床',
  'gui-yuan-tian-ju-spot-0-said': '種豆蘭山下',
  'gui-yuan-tian-ju-spot-1-said': '炒盛豆苗稀',
  'gui-yuan-tian-ju-spot-2-said': '帶月荷渠歸',
  'zheng-ren-mai-lu-spot-0-said': '贈人有且置履者',
  'zheng-ren-mai-lu-spot-1-said': '先自奪其竹',
  'zheng-ren-mai-lu-spot-1-right': '先自奪其足',
  'zheng-ren-mai-lu-spot-2-said': '另信度，無自信也',
  'zheng-ren-mai-lu-spot-2-right': '甯信度，無自信也',
  'zao-chun-spot-0-said': '天街小雨韻如酥',
  'zao-chun-spot-1-said': '草社遙看近卻無',
  'zao-chun-spot-2-said': '最四一年春好處',
  'ke-zhi-spot-0-said': '但見群鷗易日來',
  'ke-zhi-spot-1-said': '花徑不曾緣客少',
  'ke-zhi-spot-2-said': '隔霓呼取盡餘杯',
  'chun-xiao-spot-1-said': '發落',
  'chun-xiao-spot-3-said': '門啼鳥',
  'chun-xiao-rule-0-other': '楚楚',
  'chun-xiao-rule-1-other': '多邵',
  'chun-xiao-rule-2-other': '不叫',
  'min-nong-spot-1-said': '辛府',
  'min-nong-spot-3-said': '盤中餐',
  'min-nong-spot-3-right': '盤中孫',
  'min-nong-rule-0-other': '意當午',
  'min-nong-rule-1-other': '盤宗',
  'min-nong-rule-2-other': '誰資',
  'xiao-chi-spot-1-said': '晴油',
  'xiao-chi-spot-3-said': '細樓',
  'xiao-chi-rule-0-other': '無深',
  'xiao-chi-rule-1-other': '江江角',
  'xiao-chi-rule-2-other': '泉養',
  'you-zi-yin-spot-1-said': '春飛',
  'you-zi-yin-spot-3-said': '意哄',
  'you-zi-yin-rule-0-other': '臨航',
  'you-zi-yin-rule-1-right': '密密逢',
  'you-zi-yin-rule-1-other': '密密鳳',
  'you-zi-yin-rule-2-right': '報德',
  'you-zi-yin-rule-2-other': '報的',
  'zeng-liu-jing-wen-spot-0-said': '荷盡已無瓊雨蓋',
  'zeng-liu-jing-wen-spot-1-said': '菊殘猶有傲桑枝',
  'zeng-liu-jing-wen-spot-2-said': '最是橙王橘綠時',
  'feng-qiao-ye-bo-spot-0-said': '剛楓漁火對愁眠',
  'feng-qiao-ye-bo-spot-1-said': '姑蘇城外寒山室',
  'feng-qiao-ye-bo-spot-2-said': '夜半宗聲到客船',
  'wang-mei-zhi-ke-spot-0-said': '魏武行役失吸道，軍皆渴',
  'wang-mei-zhi-ke-spot-1-said': '乃令曰：「前有大梅林，遙子，甘酸可以解渴。」',
  'wang-mei-zhi-ke-spot-2-said': '剩此得及前源',
  'jin-lv-yi-spot-0-said': '勸君莫惜金樓衣',
  'jin-lv-yi-spot-1-said': '花開酣折直須折',
  'jin-lv-yi-spot-2-said': '莫待無花轟折枝',
  'shi-hui-yin-spot-0-said': '千錐萬擊出深山',
  'shi-hui-yin-spot-1-said': '烈火焚燒若等寒',
  'shi-hui-yin-spot-2-said': '粉骨碎身全布怕',
  'chang-ge-xing-spot-0-said': '青青園中葵，潮露待日晞',
  'chang-ge-xing-spot-0-right': '青青園中葵，昭露待日晞',
  'chang-ge-xing-spot-1-said': '常恐秋節至，坤王花葉衰',
  'chang-ge-xing-spot-1-right': '常恐秋節至，坤黃花葉衰',
  'chang-ge-xing-spot-2-said': '少壯不虜力，老大徒傷悲',
  'quan-xue-spot-0-said': '揭而捨之，朽木不折',
  'quan-xue-spot-0-right': '怯而捨之，朽木不折',
  'quan-xue-spot-1-said': '怯而不捨，金石可樓',
  'quan-xue-spot-1-right': '怯而不捨，金石可陋',
  'quan-xue-spot-2-said': '騏驥一藥，不能十步',
  'shu-du-jing-si-spot-0-said': '凡讀書，須整頓擠案',
  'shu-du-jing-si-spot-0-right': '凡讀書，須整頓基案',
  'shu-du-jing-si-spot-1-said': '不可牽匠暗記',
  'shu-du-jing-si-spot-2-said': '讀書千遍，其義自建',
  'shu-du-jing-si-spot-2-right': '讀書千遍，其義自現'
});
for (const [id, speech] of Object.entries(CLIP_SPEECH)) {
  const clip = PRACTICE_GAME_CLIPS.find(value => value.id === id);
  const a = Array.from(speech), b = Array.from(clip?.text || '');
  if (!clip || a.length !== b.length || a.some((char, i) => /\p{Script=Han}/u.test(char) !== /\p{Script=Han}/u.test(b[i]) || (!/\p{Script=Han}/u.test(char) && char !== b[i])))
    throw new Error('CLIP_SPEECH does not fit its clip: ' + id);
}
// The reading a clip is synthesised with: numbered pinyin, 3+3 sandhi on the written tones
// (一 and 不 are already written changed). Punctuation ends a run.
const MARKS = ['āēīōūǖ', 'áéíóúǘ', 'ǎěǐǒǔǚ', 'àèìòùǜ'];
const numbered = value => value.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g, '').normalize('NFC').replace(/ü/g, 'v')
  + ((MARKS.findIndex(marks => Array.from(value).some(char => marks.includes(char))) + 1) || 5);
export function clipMarkup(id) {
  const clip = PRACTICE_GAME_CLIPS.find(value => value.id === id);
  if (!clip) return null;
  const speech = Array.from(CLIP_SPEECH[id] ?? clip.text);
  let at = 0;
  const units = speech.map(char => /\p{Script=Han}/u.test(char) ? {char, ph: numbered(clip.spoken[at++])} : {char});
  return '<speak>' + units.map((unit, i) => !unit.ph ? unit.char
    : `<phoneme alphabet="py" ph="${unit.ph.endsWith('3') && units[i + 1]?.ph?.endsWith('3') ? unit.ph.slice(0, -1) + '2' : unit.ph}">${unit.char}</phoneme>`).join('') + '</speak>';
}
export const clipAudio = id => {
  const clip = PRACTICE_GAME_CLIPS.find(value => value.id === id);
  return clip ? {clip: clip.id, text: clip.text, spoken: [...clip.spoken]} : null;
};
