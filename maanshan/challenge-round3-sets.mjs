// Questions for the third set of poems (poems-round3.json, ids 13-24). Same shape and
// rules as challenge-preview-sets.mjs; ids start with p<poem id>. Render only
// prompt/options/cards/slot labels before submission.
export const ROUND3_SETS = {
  'chun-xiao': {
    grade: 1,
    idPrefix: "p13",
    title: "春天的早晨",
    curriculum: {"unit": 1, "lesson": 1, "focus": "學習四聲", "sampled": ["第二聲", "第三聲"], "notSampled": ["第一聲", "第四聲"], "source": "概覽：一年級第一學段第一單元第一課；教材照片 1-1.2（第4頁）。"},
    items: [
      {"id": "p13-s1", "type": "sound", "focus": "第二聲", "prompt": "聽一聽，這個字是第幾聲？", "audio": {"char": "眠", "pinyin": "mián"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "b", "explanation": "「眠」讀 mián，是第二聲。「春眠」就是春天的睡眠。聲音往上揚。"},
      {"id": "p13-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「春天」的「春」。", "char": "春", "pinyin": "chūn"}, "target": {"char": "春", "pinyin": "chūn", "accept": ["春"]}, "explanation": "春天的「春」，下面是「日」。春天的早上，太陽暖暖的，詩人睡得很香。"},
      {"id": "p13-s2", "type": "sound", "focus": "第三聲", "prompt": "再聽一個字，把聲音送到合適的聲調小站。", "audio": {"char": "鳥", "pinyin": "niǎo"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "c", "explanation": "「鳥」讀 niǎo，是第三聲。詩人醒來，聽見到處都是小鳥的叫聲。聲音先往下，再往上。"},
      {"id": "p13-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「下雨」的「雨」。", "char": "雨", "pinyin": "yǔ"}, "target": {"char": "雨", "pinyin": "yǔ", "accept": ["雨"]}, "explanation": "下雨的「雨」，裏面有四個點，像雨點落下來。昨夜下過一場風雨。"},
      {"id": "p13-m1", "type": "sequence", "prompt": "詩人醒來以後，聽到甚麼、想到甚麼？把三張故事卡依次放好。", "cards": [{"id": "a", "label": "一覺睡到天亮", "image": "media/chun-xiao/scene-1.webp"}, {"id": "b", "label": "到處聽見鳥叫", "image": "media/chun-xiao/scene-2.webp"}, {"id": "c", "label": "想想花兒落了多少", "image": "media/chun-xiao/scene-4.webp"}], "slots": [{"id": "one", "label": "先", "accepts": "a"}, {"id": "two", "label": "接着", "accepts": "b"}, {"id": "three", "label": "最後", "accepts": "c"}], "explanation": "春天好睡，詩人一覺睡到天亮；醒來聽見到處都是鳥叫聲；想起昨夜的風雨，不知道花兒落了多少。"}
    ],
    moreSounds: [
      {"id": "p13-s3", "type": "sound", "focus": "第一聲", "prompt": "聽一聽，這個字是第幾聲？", "audio": {"char": "風", "pinyin": "fēng"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "a", "explanation": "「風」讀 fēng，是第一聲。「風雨聲」的「風」。聲音平平地保持住。"},
      {"id": "p13-s4", "type": "sound", "focus": "第四聲", "prompt": "聽一聽，這個字是第幾聲？", "audio": {"char": "夜", "pinyin": "yè"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "d", "explanation": "「夜」讀 yè，是第四聲。「夜來」就是昨天晚上。聲音從高處往下降。"}
    ],
    variedSounds: [
      {"id": "p13-s5", "type": "sound", "focus": "第二聲", "prompt": "聽一聽，這個字是第幾聲？", "audio": {"char": "啼", "pinyin": "tí"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "b", "explanation": "「啼」讀 tí，是第二聲。「啼鳥」是正在叫的小鳥。聲音往上揚。"},
      {"id": "p13-s6", "type": "sound", "focus": "第三聲", "prompt": "聽一聽，這個字是第幾聲？", "audio": {"char": "雨", "pinyin": "yǔ"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "c", "explanation": "「雨」讀 yǔ，是第三聲。「雨」單獨讀 yǔ。聲音先往下，再往上。"},
      {"id": "p13-s7", "type": "sound", "focus": "第一聲", "prompt": "聽一聽，找出一樣的聲調。", "audio": {"char": "知", "pinyin": "zhī"}, "options": [{"id": "a", "label": "zhì"}, {"id": "b", "label": "zhī"}, {"id": "c", "label": "zhí"}, {"id": "d", "label": "zhǐ"}], "answerId": "b", "explanation": "「知」讀 zhī。第一聲的聲調符號是平平的一橫。", "difficulty": 2},
      {"id": "p13-s8", "type": "sound", "focus": "第二聲", "prompt": "聽一聽，找出一樣的聲調。", "audio": {"char": "來", "pinyin": "lái"}, "options": [{"id": "a", "label": "lǎi"}, {"id": "b", "label": "lài"}, {"id": "c", "label": "lái"}, {"id": "d", "label": "lāi"}], "answerId": "c", "explanation": "「來」讀 lái。第二聲的聲調符號向上揚。", "difficulty": 2},
      {"id": "p13-s9", "type": "sound", "focus": "第三聲", "prompt": "聽一聽，找出一樣的聲調。", "audio": {"char": "少", "pinyin": "shǎo"}, "options": [{"id": "a", "label": "shǎo"}, {"id": "b", "label": "sháo"}, {"id": "c", "label": "shào"}, {"id": "d", "label": "shāo"}], "answerId": "a", "explanation": "「少」讀 shǎo。「多少」的「少」單獨讀 shǎo。第三聲的符號先往下，再往上。", "difficulty": 2},
      {"id": "p13-s10", "type": "sound", "focus": "第四聲", "prompt": "聽一聽，找出一樣的聲調。", "audio": {"char": "落", "pinyin": "luò"}, "options": [{"id": "a", "label": "luō"}, {"id": "b", "label": "luó"}, {"id": "c", "label": "luò"}, {"id": "d", "label": "luǒ"}], "answerId": "c", "explanation": "「落」讀 luò。第四聲的聲調符號從高處往下降。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "春", "pinyin": "chūn", "word": "春天", "accept": ["春"]},
      {"char": "眠", "pinyin": "mián", "word": "睡眠", "accept": ["眠"]},
      {"char": "處", "pinyin": "chù", "word": "到處", "accept": ["處", "处"]},
      {"char": "聞", "pinyin": "wén", "word": "新聞", "accept": ["聞", "闻"]},
      {"char": "鳥", "pinyin": "niǎo", "word": "小鳥", "accept": ["鳥", "鸟"]},
      {"char": "夜", "pinyin": "yè", "word": "夜晚", "accept": ["夜"]},
      {"char": "風", "pinyin": "fēng", "word": "大風", "accept": ["風", "风"]},
      {"char": "雨", "pinyin": "yǔ", "word": "下雨", "accept": ["雨"]},
      {"char": "落", "pinyin": "luò", "word": "落下", "accept": ["落"]},
      {"char": "少", "pinyin": "shǎo", "word": "多少", "accept": ["少"]}
    ]
  },
  'xiao-chi': {
    grade: 2,
    idPrefix: "p14",
    title: "小池塘的夏天",
    curriculum: {"unit": 2, "lesson": 4, "focus": "ua、uo、uai、ui（uei）", "sampled": ["ua", "ui（uei）"], "notSampled": ["uo", "uai"], "source": "概覽：二年級第一學段第二單元第四課；教材照片 2-4.3（第27頁）。《小池》正文的 ui（uei）取自「照水」的「水」；ua、uo、uai 以和池塘、蜻蜓有關的拓展字練習。"},
    items: [
      {"id": "p14-s1", "type": "sound", "focus": "ua", "prompt": "聽一聽拓展字「花」，韻母是哪一個？", "audio": {"char": "花", "pinyin": "huā"}, "options": [{"id": "a", "label": "uo"}, {"id": "b", "label": "ua"}, {"id": "c", "label": "uai"}], "answerId": "b", "explanation": "拓展字「花」讀 huā，韻母是 ua。詩中的「小荷」，是剛露出水面的嫩荷葉，葉子還捲着，像尖尖的角。"},
      {"id": "p14-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「泉水」的「泉」。", "char": "泉", "pinyin": "quán"}, "target": {"char": "泉", "pinyin": "quán", "accept": ["泉"]}, "explanation": "泉水的「泉」，上面是「白」，下面是「水」。「泉眼」就是流出泉水的小洞。"},
      {"id": "p14-s2", "type": "sound", "focus": "ui（uei）", "prompt": "「照水」的「水」，韻母在拼音中寫成甚麼？", "audio": {"char": "水", "pinyin": "shuǐ"}, "options": [{"id": "a", "label": "iu"}, {"id": "b", "label": "uai"}, {"id": "c", "label": "ui"}], "answerId": "c", "explanation": "「照水」的「水」讀 shuǐ。uei 跟聲母相拼時寫成 ui；iu 的先後次序不同。"},
      {"id": "p14-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「小荷」的「荷」。", "char": "荷", "pinyin": "hé"}, "target": {"char": "荷", "pinyin": "hé", "accept": ["荷"]}, "explanation": "小荷的「荷」，上面是草字頭，下面是「何」。「小荷才露尖尖角」寫嫩荷葉剛剛露出水面，捲着的葉尖像尖尖的角。"},
      {"id": "p14-m1", "type": "sequence", "prompt": "小池塘裏有甚麼？從泉水看到蜻蜓，把三張畫卡依次放好。", "cards": [{"id": "a", "label": "泉水細細地流", "image": "media/xiao-chi/scene-1.webp"}, {"id": "b", "label": "小荷露出尖角", "image": "media/xiao-chi/scene-3.webp"}, {"id": "c", "label": "蜻蜓立在上頭", "image": "media/xiao-chi/scene-4.webp"}], "slots": [{"id": "one", "label": "先", "accepts": "a"}, {"id": "two", "label": "接着", "accepts": "b"}, {"id": "three", "label": "最後", "accepts": "c"}], "explanation": "泉水靜靜地細細流出；小荷剛剛露出尖尖的角；早就有一隻蜻蜓立在上頭了。"}
    ],
    moreSounds: [
      {"id": "p14-s3", "type": "sound", "focus": "uo", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "朵", "pinyin": "duǒ"}, "options": [{"id": "a", "label": "ua"}, {"id": "b", "label": "uai"}, {"id": "c", "label": "uo"}], "answerId": "c", "explanation": "拓展字「朵」讀 duǒ，韻母是 uo。泉水邊有一朵小小的白雲倒影。"},
      {"id": "p14-s4", "type": "sound", "focus": "uai", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "快", "pinyin": "kuài"}, "options": [{"id": "a", "label": "uai"}, {"id": "b", "label": "ui"}, {"id": "c", "label": "ua"}], "answerId": "a", "explanation": "拓展字「快」讀 kuài，韻母是 uai。蜻蜓飛得很快，一下子就停在小荷上。"}
    ],
    variedSounds: [
      {"id": "p14-s5", "type": "sound", "focus": "ua", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "畫", "pinyin": "huà"}, "options": [{"id": "a", "label": "ui"}, {"id": "b", "label": "uo"}, {"id": "c", "label": "ua"}], "answerId": "c", "explanation": "拓展字「畫」讀 huà，韻母是 ua。小池塘的夏天，美得像一幅畫。"},
      {"id": "p14-s6", "type": "sound", "focus": "ui（uei）", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "垂", "pinyin": "chuí"}, "options": [{"id": "a", "label": "ua"}, {"id": "b", "label": "ui"}, {"id": "c", "label": "uo"}], "answerId": "b", "explanation": "拓展字「垂」讀 chuí，韻母 uei 跟聲母相拼時寫成 ui。樹枝垂下來，樹陰照在水面上。"},
      {"id": "p14-s7", "type": "sound", "focus": "ui、uai、uo 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "水", "pinyin": "shuǐ"}, "options": [{"id": "a", "label": "shuǎi"}, {"id": "b", "label": "shuǐ"}, {"id": "c", "label": "shuǒ"}], "answerId": "b", "explanation": "「水」讀 shuǐ，韻母寫作 ui；shuǎi 的韻母是 uai，shuǒ 的韻母是 uo。", "difficulty": 2},
      {"id": "p14-s8", "type": "sound", "focus": "ua、uo、ui 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "花", "pinyin": "huā"}, "options": [{"id": "a", "label": "huī"}, {"id": "b", "label": "huō"}, {"id": "c", "label": "huā"}], "answerId": "c", "explanation": "拓展字「花」讀 huā，韻母是 ua。huī 和 huō 的韻母分別是 ui 和 uo。", "difficulty": 2},
      {"id": "p14-s9", "type": "sound", "focus": "uai、ua、ui 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "快", "pinyin": "kuài"}, "options": [{"id": "a", "label": "kuài"}, {"id": "b", "label": "kuà"}, {"id": "c", "label": "kuì"}], "answerId": "a", "explanation": "拓展字「快」讀 kuài，韻母是 uai。不要漏掉尾音 i，讀成 kuà；kuì 的韻母是 uei。", "difficulty": 2},
      {"id": "p14-s10", "type": "sound", "focus": "ui、uai、uo 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "垂", "pinyin": "chuí"}, "options": [{"id": "a", "label": "chuó"}, {"id": "b", "label": "chuái"}, {"id": "c", "label": "chuí"}], "answerId": "c", "explanation": "拓展字「垂」讀 chuí，韻母寫作 ui；chuó 的韻母是 uo，chuái 的韻母是 uai。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "泉", "pinyin": "quán", "word": "泉水", "accept": ["泉"]},
      {"char": "細", "pinyin": "xì", "word": "細小", "accept": ["細", "细"]},
      {"char": "流", "pinyin": "liú", "word": "河流", "accept": ["流"]},
      {"char": "樹", "pinyin": "shù", "word": "樹木", "accept": ["樹", "树"]},
      {"char": "晴", "pinyin": "qíng", "word": "晴天", "accept": ["晴"]},
      {"char": "荷", "pinyin": "hé", "word": "荷花", "accept": ["荷"]},
      {"char": "尖", "pinyin": "jiān", "word": "筆尖", "accept": ["尖"]},
      {"char": "角", "pinyin": "jiǎo", "word": "牛角", "accept": ["角"]},
      {"char": "早", "pinyin": "zǎo", "word": "早上", "accept": ["早"]}
    ]
  },
  'jin-lv-yi': {
    grade: 3,
    idPrefix: "p15",
    title: "花開堪折",
    curriculum: {"unit": 2, "lesson": 4, "focus": "複習聲母 g、k、h", "sampled": ["k", "h"], "notSampled": ["g"], "source": "概覽：三年級第一學段第二單元第四課；教材照片 3-4.1（第25頁）、3-4.2。《金縷衣》正文沒有 g 的例字，以拓展字「過」「光」練習。"},
    items: [
      {"id": "p15-s1", "type": "sound", "focus": "k", "prompt": "聽清楚開頭的聲音，應送到哪個聲母貨架？", "audio": {"char": "開", "pinyin": "kāi"}, "options": [{"id": "a", "label": "h"}, {"id": "b", "label": "g"}, {"id": "c", "label": "k"}], "answerId": "c", "explanation": "「花開」的「開」讀 kāi，聲母是 k。把手放在嘴前讀一讀，能感到較明顯的氣流。"},
      {"id": "p15-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「勸告」的「勸」。", "char": "勸", "pinyin": "quàn"}, "target": {"char": "勸", "pinyin": "quàn", "accept": ["勸", "劝"]}, "explanation": "勸告的「勸」，右邊是「力」。「勸君」是誠心地勸你。"},
      {"id": "p15-s2", "type": "sound", "focus": "h", "prompt": "再聽一個字，這次開頭的聲母是哪個？", "audio": {"char": "花", "pinyin": "huā"}, "options": [{"id": "a", "label": "k"}, {"id": "b", "label": "h"}, {"id": "c", "label": "g"}], "answerId": "b", "explanation": "「花開」的「花」讀 huā，聲母是 h。讀 h 時，氣流從舌根摩擦出來。"},
      {"id": "p15-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「可惜」的「惜」。", "char": "惜", "pinyin": "xī"}, "target": {"char": "惜", "pinyin": "xī", "accept": ["惜"]}, "explanation": "可惜的「惜」，左邊是豎心旁，右邊是「昔」。「惜取少年時」是要珍惜年輕的時光。"},
      {"id": "p15-m1", "type": "match", "prompt": "詩人勸我們怎樣做？把三張畫卡放到合適的勸告旁邊。", "cards": [{"id": "a", "label": "金縷衣", "image": "media/jin-lv-yi/scene-1.webp"}, {"id": "b", "label": "少年時", "image": "media/jin-lv-yi/scene-2.webp"}, {"id": "c", "label": "盛開的花", "image": "media/jin-lv-yi/scene-3.webp"}], "slots": [{"id": "one", "label": "要好好珍惜", "accepts": "b"}, {"id": "two", "label": "不必太看重", "accepts": "a"}, {"id": "three", "label": "趁早摘下來", "accepts": "c"}], "explanation": "華麗的金縷衣不必太看重；年輕的時光要好好珍惜；花開了就要趁早摘，別等到花謝了只能折空枝。"}
    ],
    moreSounds: [
      {"id": "p15-s3", "type": "sound", "focus": "k", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "堪", "pinyin": "kān"}, "options": [{"id": "a", "label": "g"}, {"id": "b", "label": "h"}, {"id": "c", "label": "k"}], "answerId": "c", "explanation": "「堪折」的「堪」讀 kān，聲母是 k，要送氣。「堪折」就是可以摘下來。"},
      {"id": "p15-s4", "type": "sound", "focus": "g", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "過", "pinyin": "guò"}, "options": [{"id": "a", "label": "h"}, {"id": "b", "label": "k"}, {"id": "c", "label": "g"}], "answerId": "c", "explanation": "拓展字「過」讀 guò，聲母是 g，不送氣。時間過得很快，少年時光不會再回來。"}
    ],
    variedSounds: [
      {"id": "p15-s5", "type": "sound", "focus": "h", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "紅", "pinyin": "hóng"}, "options": [{"id": "a", "label": "k"}, {"id": "b", "label": "h"}, {"id": "c", "label": "g"}], "answerId": "b", "explanation": "拓展字「紅」讀 hóng，聲母是 h。花兒開得紅紅的，要趁早欣賞。"},
      {"id": "p15-s6", "type": "sound", "focus": "g", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "光", "pinyin": "guāng"}, "options": [{"id": "a", "label": "g"}, {"id": "b", "label": "k"}, {"id": "c", "label": "h"}], "answerId": "a", "explanation": "拓展字「光」讀 guāng，聲母是 g，不送氣。「少年時」就是年輕的好時光。"},
      {"id": "p15-s7", "type": "sound", "focus": "g、k、h 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "開", "pinyin": "kāi"}, "options": [{"id": "a", "label": "gāi"}, {"id": "b", "label": "kāi"}, {"id": "c", "label": "hāi"}], "answerId": "b", "explanation": "「花開」的「開」讀 kāi，聲母 k 要送氣。三個拼音的韻母、聲調相同，要聽清開頭。", "difficulty": 2},
      {"id": "p15-s8", "type": "sound", "focus": "g、k、h 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "花", "pinyin": "huā"}, "options": [{"id": "a", "label": "guā"}, {"id": "b", "label": "kuā"}, {"id": "c", "label": "huā"}], "answerId": "c", "explanation": "「花開」的「花」讀 huā，聲母是 h。三個選項只換了開頭的聲母。", "difficulty": 2},
      {"id": "p15-s9", "type": "sound", "focus": "g、k、h 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "堪", "pinyin": "kān"}, "options": [{"id": "a", "label": "kān"}, {"id": "b", "label": "gān"}, {"id": "c", "label": "hān"}], "answerId": "a", "explanation": "「堪折」的「堪」讀 kān，聲母 k 要送氣；gān 和 hān 的開頭不同。", "difficulty": 2},
      {"id": "p15-s10", "type": "sound", "focus": "g、k、h 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "過", "pinyin": "guò"}, "options": [{"id": "a", "label": "kuò"}, {"id": "b", "label": "huò"}, {"id": "c", "label": "guò"}], "answerId": "c", "explanation": "拓展字「過」讀 guò，開頭是不送氣的 g，不是 k，也不是摩擦音 h。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "勸", "pinyin": "quàn", "word": "勸告", "accept": ["勸", "劝"]},
      {"char": "惜", "pinyin": "xī", "word": "可惜", "accept": ["惜"]},
      {"char": "金", "pinyin": "jīn", "word": "金色", "accept": ["金"]},
      {"char": "衣", "pinyin": "yī", "word": "衣服", "accept": ["衣"]},
      {"char": "少", "pinyin": "shào", "word": "少年", "accept": ["少"]},
      {"char": "時", "pinyin": "shí", "word": "時間", "accept": ["時", "时"]},
      {"char": "開", "pinyin": "kāi", "word": "開花", "accept": ["開", "开"]},
      {"char": "折", "pinyin": "zhé", "word": "折斷", "accept": ["折"]},
      {"char": "枝", "pinyin": "zhī", "word": "樹枝", "accept": ["枝"]},
      {"char": "空", "pinyin": "kōng", "word": "天空", "accept": ["空"]}
    ]
  },
  'feng-qiao-ye-bo': {
    grade: 4,
    idPrefix: "p16",
    title: "夜半的鐘聲",
    curriculum: {"unit": 2, "lesson": 3, "focus": "複習韻母 u、ua、uo", "sampled": ["u", "uo"], "notSampled": ["ua", "零聲母音節 wu、wa 的寫法"], "source": "概覽：四年級第一學段第二單元第三課；教材照片 4-3.1（第20頁）。"},
    items: [
      {"id": "p16-s1", "type": "sound", "focus": "u", "prompt": "「烏啼」的「烏」，韻母是哪一個？", "audio": {"char": "烏", "pinyin": "wū"}, "options": [{"id": "a", "label": "ua"}, {"id": "b", "label": "u"}, {"id": "c", "label": "uo"}], "answerId": "b", "explanation": "「烏啼」的「烏」讀 wū，韻母是 u。烏是烏鴉，夜裏烏鴉在啼叫。u 前面沒有聲母時，音節寫成 wu。"},
      {"id": "p16-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「冰霜」的「霜」。", "char": "霜", "pinyin": "shuāng"}, "target": {"char": "霜", "pinyin": "shuāng", "accept": ["霜"]}, "explanation": "冰霜的「霜」，上面是雨字頭，下面是「相」。「霜滿天」寫深秋夜裏寒氣很重。"},
      {"id": "p16-s2", "type": "sound", "focus": "uo", "prompt": "「漁火」的「火」，韻母是哪一個？仔細聽，再放入貨架。", "audio": {"char": "火", "pinyin": "huǒ"}, "options": [{"id": "a", "label": "uo"}, {"id": "b", "label": "u"}, {"id": "c", "label": "ua"}], "answerId": "a", "explanation": "「漁火」的「火」讀 huǒ，韻母是 uo。漁火是漁船上的燈火。"},
      {"id": "p16-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「鐘聲」的「鐘」。", "char": "鐘", "pinyin": "zhōng"}, "target": {"char": "鐘", "pinyin": "zhōng", "accept": ["鐘", "钟"]}, "explanation": "鐘聲的「鐘」，左邊是金字旁，右邊是「童」。半夜裏，寒山寺的鐘聲傳到了客船上。"},
      {"id": "p16-m1", "type": "match", "prompt": "詩人在船上，有的是看到的，有的是聽到的。把三張畫卡放到合適的位置。", "cards": [{"id": "a", "label": "江楓漁火", "image": "media/feng-qiao-ye-bo/scene-2.webp"}, {"id": "b", "label": "夜半鐘聲", "image": "media/feng-qiao-ye-bo/scene-4.webp"}, {"id": "c", "label": "月落霜滿天", "image": "media/feng-qiao-ye-bo/scene-1.webp"}], "slots": [{"id": "one", "label": "聽到的聲音", "accepts": "b"}, {"id": "two", "label": "看到的燈火", "accepts": "a"}, {"id": "three", "label": "感到的寒冷", "accepts": "c"}], "explanation": "江邊的楓樹和點點漁火，是詩人看到的；半夜傳來的鐘聲，是詩人聽到的；月亮落下、霜氣滿天，是詩人感到的寒冷。"}
    ],
    moreSounds: [
      {"id": "p16-s3", "type": "sound", "focus": "u", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "蘇", "pinyin": "sū"}, "options": [{"id": "a", "label": "u"}, {"id": "b", "label": "ua"}, {"id": "c", "label": "uo"}], "answerId": "a", "explanation": "「姑蘇」的「蘇」讀 sū，韻母是 u。姑蘇就是今天的蘇州。"},
      {"id": "p16-s4", "type": "sound", "focus": "ua", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "划", "pinyin": "huá"}, "options": [{"id": "a", "label": "uo"}, {"id": "b", "label": "ua"}, {"id": "c", "label": "u"}], "answerId": "b", "explanation": "拓展字「划」讀 huá，韻母是 ua。漁夫划着小船，在江上打魚。"}
    ],
    variedSounds: [
      {"id": "p16-s5", "type": "sound", "focus": "u", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "姑", "pinyin": "gū"}, "options": [{"id": "a", "label": "ua"}, {"id": "b", "label": "uo"}, {"id": "c", "label": "u"}], "answerId": "c", "explanation": "「姑蘇」的「姑」讀 gū，韻母是 u。"},
      {"id": "p16-s6", "type": "sound", "focus": "uo", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "落", "pinyin": "luò"}, "options": [{"id": "a", "label": "u"}, {"id": "b", "label": "uo"}, {"id": "c", "label": "ua"}], "answerId": "b", "explanation": "「月落」的「落」讀 luò，韻母是 uo。月亮已經落下去了。"},
      {"id": "p16-s7", "type": "sound", "focus": "u、uo 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "烏", "pinyin": "wū"}, "options": [{"id": "a", "label": "wō"}, {"id": "b", "label": "wū"}], "answerId": "b", "explanation": "「烏啼」的「烏」讀 wū，韻母是 u；wō 的韻母是 uo。兩個選項聲調相同，韻母不同，要聽清楚。", "difficulty": 2},
      {"id": "p16-s8", "type": "sound", "focus": "u、ua、uo 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "火", "pinyin": "huǒ"}, "options": [{"id": "a", "label": "hǔ"}, {"id": "b", "label": "huǒ"}, {"id": "c", "label": "huǎ"}], "answerId": "b", "explanation": "「漁火」的「火」讀 huǒ，韻母是 uo；hǔ 的韻母是 u，huǎ 的韻母是 ua。三個選項聲母、聲調相同，韻母不同。", "difficulty": 2},
      {"id": "p16-s9", "type": "sound", "focus": "零聲母 u 的寫法", "prompt": "聽一聽，「烏」的拼音應怎樣寫？", "audio": {"char": "烏", "pinyin": "wū"}, "options": [{"id": "a", "label": "ū"}, {"id": "b", "label": "wō"}, {"id": "c", "label": "wū"}], "answerId": "c", "explanation": "「烏啼」的「烏」讀 wū。韻母 u 單獨成音節時，前面要加 w，寫作 wu。", "difficulty": 2},
      {"id": "p16-s10", "type": "sound", "focus": "u、uo 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "落", "pinyin": "luò"}, "options": [{"id": "a", "label": "luò"}, {"id": "b", "label": "lù"}], "answerId": "a", "explanation": "「月落」的「落」讀 luò，韻母是 uo；lù 的韻母是 u。聽清從 u 滑向 o 的聲音。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "霜", "pinyin": "shuāng", "word": "冰霜", "accept": ["霜"]},
      {"char": "楓", "pinyin": "fēng", "word": "楓葉", "accept": ["楓", "枫"]},
      {"char": "漁", "pinyin": "yú", "word": "漁夫", "accept": ["漁", "渔"]},
      {"char": "愁", "pinyin": "chóu", "word": "憂愁", "accept": ["愁"]},
      {"char": "眠", "pinyin": "mián", "word": "睡眠", "accept": ["眠"]},
      {"char": "城", "pinyin": "chéng", "word": "城市", "accept": ["城"]},
      {"char": "寺", "pinyin": "sì", "word": "寺廟", "accept": ["寺"]},
      {"char": "鐘", "pinyin": "zhōng", "word": "鐘聲", "accept": ["鐘", "钟"]},
      {"char": "客", "pinyin": "kè", "word": "客人", "accept": ["客"]}
    ]
  },
  'shi-hui-yin': {
    grade: 5,
    idPrefix: "p17",
    title: "石灰的心願",
    curriculum: {"unit": 2, "lesson": 3, "focus": "分辨聲母 n、l", "sampled": ["n", "l"], "notSampled": ["句子中的 n、l 連續辨讀及口語產出"], "source": "概覽：五年級第一學段第二單元第三課；教材照片 5-3.1（第20頁）。兩道聽辨只記錄辨認表現，不能推斷實際發音能力。"},
    items: [
      {"id": "p17-s1", "type": "sound", "focus": "l", "prompt": "只靠耳朵找聲母：這個聲音應放到哪一格？", "audio": {"char": "烈", "pinyin": "liè"}, "options": [{"id": "a", "label": "n"}, {"id": "b", "label": "l"}], "answerId": "b", "explanation": "聽到的是「烈火」的「烈」liè，聲母是邊音 l，氣流從舌頭兩側通過。不要讀成 niè。"},
      {"id": "p17-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「清水」的「清」。", "char": "清", "pinyin": "qīng"}, "target": {"char": "清", "pinyin": "qīng", "accept": ["清"]}, "explanation": "清水的「清」，左邊是三點水，右邊是「青」。「要留清白在人間」的「清白」，是純潔、沒有污點。"},
      {"id": "p17-s2", "type": "sound", "focus": "n", "prompt": "留意字音的開頭，這次應放到哪一格？", "audio": {"char": "難", "pinyin": "nán"}, "options": [{"id": "a", "label": "l"}, {"id": "b", "label": "n"}], "answerId": "b", "explanation": "拓展字「難」讀 nán，聲母是鼻音 n，氣流經鼻腔發出。石灰經歷了重重困難，也不怕。"},
      {"id": "p17-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「破碎」的「碎」。", "char": "碎", "pinyin": "suì"}, "target": {"char": "碎", "pinyin": "suì", "accept": ["碎"]}, "explanation": "破碎的「碎」，左邊是石字旁，右邊是「卒」。「粉骨碎身」是說就算粉身碎骨也不怕。"},
      {"id": "p17-m1", "type": "sequence", "prompt": "石灰經歷了甚麼？把四張故事卡依次放好。", "cards": [{"id": "a", "label": "千錘萬擊，開出深山", "image": "media/shi-hui-yin/scene-1.webp"}, {"id": "b", "label": "烈火焚燒，平平常常", "image": "media/shi-hui-yin/scene-2.webp"}, {"id": "c", "label": "粉骨碎身全不怕", "image": "media/shi-hui-yin/scene-3.webp"}, {"id": "d", "label": "留下清白在人間", "image": "media/shi-hui-yin/scene-4.webp"}], "slots": [{"id": "one", "label": "先", "accepts": "a"}, {"id": "two", "label": "接着", "accepts": "b"}, {"id": "three", "label": "然後", "accepts": "c"}, {"id": "four", "label": "最後", "accepts": "d"}], "explanation": "石灰石先經過千錘萬擊從深山開採出來；再被烈火焚燒，也當作平常事；就算粉骨碎身也全不怕；只要把清白留在人間。詩人借石灰說自己的志向。"}
    ],
    moreSounds: [
      {"id": "p17-s3", "type": "sound", "focus": "l", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "留", "pinyin": "liú"}, "options": [{"id": "a", "label": "n"}, {"id": "b", "label": "l"}], "answerId": "b", "explanation": "「要留清白」的「留」讀 liú，聲母是邊音 l；「牛」niú 的聲母才是 n。"},
      {"id": "p17-s4", "type": "sound", "focus": "n", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "耐", "pinyin": "nài"}, "options": [{"id": "a", "label": "n"}, {"id": "b", "label": "l"}], "answerId": "a", "explanation": "拓展字「耐」讀 nài，聲母是鼻音 n。石灰耐得住烈火焚燒。"}
    ],
    variedSounds: [
      {"id": "p17-s5", "type": "sound", "focus": "l", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "力", "pinyin": "lì"}, "options": [{"id": "a", "label": "l"}, {"id": "b", "label": "n"}], "answerId": "a", "explanation": "拓展字「力」讀 lì，聲母是邊音 l。千錘萬擊要用很大的力氣。"},
      {"id": "p17-s6", "type": "sound", "focus": "n", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "能", "pinyin": "néng"}, "options": [{"id": "a", "label": "l"}, {"id": "b", "label": "n"}], "answerId": "b", "explanation": "拓展字「能」讀 néng，聲母是鼻音 n。"},
      {"id": "p17-s7", "type": "sound", "focus": "n、l 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "烈", "pinyin": "liè"}, "options": [{"id": "a", "label": "niè"}, {"id": "b", "label": "liè"}], "answerId": "b", "explanation": "「烈火」的「烈」讀 liè，聲母是 l。韻母和聲調相同，要分辨鼻音和邊音。", "difficulty": 2},
      {"id": "p17-s8", "type": "sound", "focus": "n、l 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "留", "pinyin": "liú"}, "options": [{"id": "a", "label": "liú"}, {"id": "b", "label": "niú"}], "answerId": "a", "explanation": "「要留清白」的「留」讀 liú，「牛」讀 niú。韻母和聲調相同，只差開頭。", "difficulty": 2},
      {"id": "p17-s9", "type": "sound", "focus": "n、l 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "難", "pinyin": "nán"}, "options": [{"id": "a", "label": "lán"}, {"id": "b", "label": "nán"}], "answerId": "b", "explanation": "拓展字「難」讀 nán，聲母是鼻音 n；lán 的聲母是邊音 l。", "difficulty": 2},
      {"id": "p17-s10", "type": "sound", "focus": "n、l 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "能", "pinyin": "néng"}, "options": [{"id": "a", "label": "néng"}, {"id": "b", "label": "léng"}], "answerId": "a", "explanation": "拓展字「能」讀 néng，聲母是鼻音 n；不要讀成 léng。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "擊", "pinyin": "jī", "word": "打擊", "accept": ["擊", "击"]},
      {"char": "深", "pinyin": "shēn", "word": "深山", "accept": ["深"]},
      {"char": "烈", "pinyin": "liè", "word": "熱烈", "accept": ["烈"]},
      {"char": "燒", "pinyin": "shāo", "word": "燃燒", "accept": ["燒", "烧"]},
      {"char": "粉", "pinyin": "fěn", "word": "粉筆", "accept": ["粉"]},
      {"char": "碎", "pinyin": "suì", "word": "破碎", "accept": ["碎"]},
      {"char": "怕", "pinyin": "pà", "word": "害怕", "accept": ["怕"]},
      {"char": "留", "pinyin": "liú", "word": "留下", "accept": ["留"]},
      {"char": "清", "pinyin": "qīng", "word": "清水", "accept": ["清"]}
    ]
  },
  'quan-xue': {
    grade: 6,
    idPrefix: "p18",
    title: "鍥而不舍",
    curriculum: {"unit": 2, "lesson": 3, "focus": "分辨聲母 x、s、sh", "sampled": ["x", "sh"], "notSampled": ["s 的獨立聽辨", "x 與 ü 行韻母相拼的省點規則"], "source": "概覽：六年級第一學段第二單元第三課；教材照片 6-3.1（第20頁）。《勸學》正文沒有 s 的例字，以拓展字「鬆」練習；s 作干擾項不等於已獨立考查 s。"},
    items: [
      {"id": "p18-s1", "type": "sound", "focus": "x", "prompt": "不看漢字，只聽開頭。這個字的聲母是哪一個？", "audio": {"char": "小", "pinyin": "xiǎo"}, "options": [{"id": "a", "label": "sh"}, {"id": "b", "label": "x"}, {"id": "c", "label": "s"}], "answerId": "b", "explanation": "聽到的是「小流」的「小」xiǎo，聲母是舌面音 x。「少」shǎo 用的是翹舌音 sh，兩個字的聲母不同。"},
      {"id": "p18-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「積累」的「積」。", "char": "積", "pinyin": "jī"}, "target": {"char": "積", "pinyin": "jī", "accept": ["積", "积"]}, "explanation": "積累的「積」，左邊是禾字旁，右邊是「責」。「積土成山」是一點一點把泥土堆成高山。"},
      {"id": "p18-s2", "type": "sound", "focus": "sh", "prompt": "再分辨一次：把聽到的聲音送到合適的聲母貨架。", "audio": {"char": "舍", "pinyin": "shě"}, "options": [{"id": "a", "label": "s"}, {"id": "b", "label": "sh"}, {"id": "c", "label": "x"}], "answerId": "b", "explanation": "「鍥而不舍」的「舍」讀 shě，聲母是翹舌音 sh，意思是停下來、放棄。"},
      {"id": "p18-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「跳躍」的「躍」。", "char": "躍", "pinyin": "yuè"}, "target": {"char": "躍", "pinyin": "yuè", "accept": ["躍", "跃"]}, "explanation": "跳躍的「躍」，左邊是足字旁。好馬一跳，也跳不了十步遠。"},
      {"id": "p18-m1", "type": "match", "prompt": "荀子用比喻講道理。把三張畫卡放到它說的道理旁邊。", "cards": [{"id": "a", "label": "積土成山", "image": "media/quan-xue/scene-1.webp"}, {"id": "b", "label": "駑馬十駕", "image": "media/quan-xue/scene-5.webp"}, {"id": "c", "label": "鍥而不舍", "image": "media/quan-xue/scene-6.webp"}], "slots": [{"id": "one", "label": "不停地刻，金石也能刻穿", "accepts": "c"}, {"id": "two", "label": "一點一點累積，變成高山", "accepts": "a"}, {"id": "three", "label": "慢慢走不停下，也能走得遠", "accepts": "b"}], "explanation": "泥土一點點堆起來，就成了高山；跑得慢的馬走十天，也能走得很遠；一直刻下去不放棄，連金石也能刻穿。學習也要這樣累積和堅持。"}
    ],
    moreSounds: [
      {"id": "p18-s3", "type": "sound", "focus": "x", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "心", "pinyin": "xīn"}, "options": [{"id": "a", "label": "s"}, {"id": "b", "label": "sh"}, {"id": "c", "label": "x"}], "answerId": "c", "explanation": "「聖心備焉」的「心」讀 xīn，聲母是舌面音 x。"},
      {"id": "p18-s4", "type": "sound", "focus": "sh", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "石", "pinyin": "shí"}, "options": [{"id": "a", "label": "sh"}, {"id": "b", "label": "x"}, {"id": "c", "label": "s"}], "answerId": "a", "explanation": "「金石可鏤」的「石」讀 shí，聲母是翹舌音 sh。"}
    ],
    variedSounds: [
      {"id": "p18-s5", "type": "sound", "focus": "s", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "鬆", "pinyin": "sōng"}, "options": [{"id": "a", "label": "x"}, {"id": "b", "label": "s"}, {"id": "c", "label": "sh"}], "answerId": "b", "explanation": "拓展字「鬆」讀 sōng，聲母是平舌音 s。學習要一直堅持，不能放鬆。"},
      {"id": "p18-s6", "type": "sound", "focus": "x", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "興", "pinyin": "xīng"}, "options": [{"id": "a", "label": "sh"}, {"id": "b", "label": "s"}, {"id": "c", "label": "x"}], "answerId": "c", "explanation": "「風雨興焉」的「興」讀 xīng，聲母是舌面音 x。"},
      {"id": "p18-s7", "type": "sound", "focus": "x、s、sh 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "小", "pinyin": "xiǎo"}, "options": [{"id": "a", "label": "xiǎo"}, {"id": "b", "label": "sǎo"}, {"id": "c", "label": "shǎo"}], "answerId": "a", "explanation": "「小流」的「小」讀 xiǎo，聲母是舌面音 x；sǎo 的聲母是 s，shǎo 的聲母是 sh。", "difficulty": 2},
      {"id": "p18-s8", "type": "sound", "focus": "x、s、sh 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "舍", "pinyin": "shě"}, "options": [{"id": "a", "label": "sě"}, {"id": "b", "label": "xiě"}, {"id": "c", "label": "shě"}], "answerId": "c", "explanation": "「鍥而不舍」的「舍」讀 shě，聲母是 sh；不要讀成 sě 或 xiě。", "difficulty": 2},
      {"id": "p18-s9", "type": "sound", "focus": "x、s、sh 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "石", "pinyin": "shí"}, "options": [{"id": "a", "label": "sí"}, {"id": "b", "label": "shí"}, {"id": "c", "label": "xí"}], "answerId": "b", "explanation": "「金石」的「石」讀 shí，聲母是翹舌音 sh；sí 是平舌音 s，xí 是舌面音 x。", "difficulty": 2},
      {"id": "p18-s10", "type": "sound", "focus": "x、s、sh 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "心", "pinyin": "xīn"}, "options": [{"id": "a", "label": "xīn"}, {"id": "b", "label": "shēn"}, {"id": "c", "label": "sēn"}], "answerId": "a", "explanation": "「聖心」的「心」讀 xīn，聲母是舌面音 x；shēn 和 sēn 的聲母分別是 sh 和 s。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "積", "pinyin": "jī", "word": "積累", "accept": ["積", "积"]},
      {"char": "淵", "pinyin": "yuān", "word": "深淵", "accept": ["淵", "渊"]},
      {"char": "龍", "pinyin": "lóng", "word": "龍舟", "accept": ["龍", "龙"]},
      {"char": "善", "pinyin": "shàn", "word": "善良", "accept": ["善"]},
      {"char": "德", "pinyin": "dé", "word": "品德", "accept": ["德"]},
      {"char": "步", "pinyin": "bù", "word": "跑步", "accept": ["步"]},
      {"char": "躍", "pinyin": "yuè", "word": "跳躍", "accept": ["躍", "跃"]},
      {"char": "功", "pinyin": "gōng", "word": "成功", "accept": ["功"]},
      {"char": "折", "pinyin": "zhé", "word": "折斷", "accept": ["折"]},
      {"char": "石", "pinyin": "shí", "word": "石頭", "accept": ["石"]}
    ]
  },
  'min-nong': {
    grade: 1,
    idPrefix: "p19",
    title: "一粒米的旅程",
    curriculum: {"unit": 1, "lesson": 1, "focus": "學習四聲", "sampled": ["第二聲", "第三聲"], "notSampled": ["第一聲", "第四聲"], "source": "概覽：一年級第一學段第一單元第一課；教材照片 1-1.2（第4頁）。"},
    items: [
      {"id": "p19-s1", "type": "sound", "focus": "第二聲", "prompt": "聽一聽，這個字是第幾聲？", "audio": {"char": "禾", "pinyin": "hé"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "b", "explanation": "「禾」讀 hé，是第二聲。「鋤禾」就是給禾苗鋤草。聲音往上揚。"},
      {"id": "p19-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「禾苗」的「禾」。", "char": "禾", "pinyin": "hé"}, "target": {"char": "禾", "pinyin": "hé", "accept": ["禾"]}, "explanation": "禾苗的「禾」，像一棵頂上垂着穗子的禾苗。農夫在田裏給禾苗鋤草。"},
      {"id": "p19-s2", "type": "sound", "focus": "第三聲", "prompt": "再聽一個字，把聲音送到合適的聲調小站。", "audio": {"char": "午", "pinyin": "wǔ"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "c", "explanation": "「午」讀 wǔ，是第三聲。「當午」就是正中午，太陽最熱的時候。聲音先往下，再往上。"},
      {"id": "p19-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「泥土」的「土」。", "char": "土", "pinyin": "tǔ"}, "target": {"char": "土", "pinyin": "tǔ", "accept": ["土"]}, "explanation": "泥土的「土」，上面一短橫，下面一長橫。農夫的汗水一滴一滴落進泥土。"},
      {"id": "p19-m1", "type": "sequence", "prompt": "盤子裏的飯是怎樣來的？把三張故事卡依次放好。", "cards": [{"id": "a", "label": "中午在田裏鋤草", "image": "media/min-nong/scene-1.webp"}, {"id": "b", "label": "汗水滴進泥土", "image": "media/min-nong/scene-2.webp"}, {"id": "c", "label": "盤中的飯來之不易", "image": "media/min-nong/scene-3.webp"}], "slots": [{"id": "one", "label": "先", "accepts": "a"}, {"id": "two", "label": "接着", "accepts": "b"}, {"id": "three", "label": "最後", "accepts": "c"}], "explanation": "農夫頂着中午的太陽鋤草，汗水一滴一滴落進泥土；我們盤子裏的每一粒米，都是這樣辛苦得來的。"}
    ],
    moreSounds: [
      {"id": "p19-s3", "type": "sound", "focus": "第四聲", "prompt": "聽一聽，這個字是第幾聲？", "audio": {"char": "日", "pinyin": "rì"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "d", "explanation": "「日」讀 rì，是第四聲。「日當午」的「日」是太陽。聲音從高處往下降。"},
      {"id": "p19-s4", "type": "sound", "focus": "第一聲", "prompt": "聽一聽，這個字是第幾聲？", "audio": {"char": "知", "pinyin": "zhī"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "a", "explanation": "「知」讀 zhī，是第一聲。「誰知」就是誰知道。聲音平平地保持住。"}
    ],
    variedSounds: [
      {"id": "p19-s5", "type": "sound", "focus": "第二聲", "prompt": "聽一聽，這個字是第幾聲？", "audio": {"char": "鋤", "pinyin": "chú"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "b", "explanation": "「鋤」讀 chú，是第二聲。「鋤禾」的「鋤」，是用鋤頭除草。聲音往上揚。"},
      {"id": "p19-s6", "type": "sound", "focus": "第三聲", "prompt": "聽一聽，這個字是第幾聲？", "audio": {"char": "苦", "pinyin": "kǔ"}, "options": [{"id": "a", "label": "第一聲", "contour": "level"}, {"id": "b", "label": "第二聲", "contour": "rising"}, {"id": "c", "label": "第三聲", "contour": "dipping"}, {"id": "d", "label": "第四聲", "contour": "falling"}], "answerId": "c", "explanation": "「苦」讀 kǔ，是第三聲。「辛苦」的「苦」單獨讀 kǔ。聲音先往下，再往上。"},
      {"id": "p19-s7", "type": "sound", "focus": "第一聲", "prompt": "聽一聽，找出一樣的聲調。", "audio": {"char": "辛", "pinyin": "xīn"}, "options": [{"id": "a", "label": "xìn"}, {"id": "b", "label": "xīn"}, {"id": "c", "label": "xín"}, {"id": "d", "label": "xǐn"}], "answerId": "b", "explanation": "「辛」讀 xīn。第一聲的聲調符號是平平的一橫。", "difficulty": 2},
      {"id": "p19-s8", "type": "sound", "focus": "第二聲", "prompt": "聽一聽，找出一樣的聲調。", "audio": {"char": "盤", "pinyin": "pán"}, "options": [{"id": "a", "label": "pān"}, {"id": "b", "label": "pàn"}, {"id": "c", "label": "pǎn"}, {"id": "d", "label": "pán"}], "answerId": "d", "explanation": "「盤」讀 pán。第二聲的聲調符號向上揚。", "difficulty": 2},
      {"id": "p19-s9", "type": "sound", "focus": "第三聲", "prompt": "聽一聽，找出一樣的聲調。", "audio": {"char": "土", "pinyin": "tǔ"}, "options": [{"id": "a", "label": "tǔ"}, {"id": "b", "label": "tú"}, {"id": "c", "label": "tù"}, {"id": "d", "label": "tū"}], "answerId": "a", "explanation": "「土」讀 tǔ。第三聲的符號先往下，再往上。", "difficulty": 2},
      {"id": "p19-s10", "type": "sound", "focus": "第四聲", "prompt": "聽一聽，找出一樣的聲調。", "audio": {"char": "汗", "pinyin": "hàn"}, "options": [{"id": "a", "label": "hān"}, {"id": "b", "label": "hán"}, {"id": "c", "label": "hàn"}, {"id": "d", "label": "hǎn"}], "answerId": "c", "explanation": "「汗」讀 hàn。第四聲的聲調符號從高處往下降。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "禾", "pinyin": "hé", "word": "禾苗", "accept": ["禾"]},
      {"char": "日", "pinyin": "rì", "word": "日出", "accept": ["日"]},
      {"char": "午", "pinyin": "wǔ", "word": "中午", "accept": ["午"]},
      {"char": "汗", "pinyin": "hàn", "word": "汗水", "accept": ["汗"]},
      {"char": "土", "pinyin": "tǔ", "word": "泥土", "accept": ["土"]},
      {"char": "知", "pinyin": "zhī", "word": "知道", "accept": ["知"]},
      {"char": "盤", "pinyin": "pán", "word": "盤子", "accept": ["盤", "盘"]},
      {"char": "粒", "pinyin": "lì", "word": "米粒", "accept": ["粒"]},
      {"char": "辛", "pinyin": "xīn", "word": "辛苦", "accept": ["辛"]},
      {"char": "苦", "pinyin": "kǔ", "word": "苦瓜", "accept": ["苦"]}
    ]
  },
  'you-zi-yin': {
    grade: 2,
    idPrefix: "p20",
    title: "媽媽的針線",
    curriculum: {"unit": 2, "lesson": 4, "focus": "ua、uo、uai、ui（uei）", "sampled": ["ua", "ui（uei）"], "notSampled": ["uo", "uai"], "source": "概覽：二年級第一學段第二單元第四課；教材照片 2-4.3（第27頁）。《遊子吟》正文的 ui（uei）取自「歸」「誰」「暉」；ua、uo、uai 以和媽媽縫衣有關的拓展字練習。"},
    items: [
      {"id": "p20-s1", "type": "sound", "focus": "ui（uei）", "prompt": "「遲遲歸」的「歸」，韻母在拼音中寫成甚麼？", "audio": {"char": "歸", "pinyin": "guī"}, "options": [{"id": "a", "label": "iu"}, {"id": "b", "label": "uai"}, {"id": "c", "label": "ui"}], "answerId": "c", "explanation": "「遲遲歸」的「歸」讀 guī。uei 跟聲母相拼時寫成 ui；iu 的先後次序不同。"},
      {"id": "p20-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「縫補」的「縫」。", "char": "縫", "pinyin": "féng"}, "target": {"char": "縫", "pinyin": "féng", "accept": ["縫", "缝"]}, "explanation": "縫補的「縫」，左邊是絞絲旁，右邊是「逢」。「密密縫」是媽媽一針一針縫得又細又密。"},
      {"id": "p20-s2", "type": "sound", "focus": "ua", "prompt": "媽媽心裏掛念孩子。「掛」的韻母是哪一個？", "audio": {"char": "掛", "pinyin": "guà"}, "options": [{"id": "a", "label": "uo"}, {"id": "b", "label": "ua"}, {"id": "c", "label": "uai"}], "answerId": "b", "explanation": "拓展字「掛」讀 guà，韻母是 ua。孩子出遠門，媽媽心裏一直掛念着他。"},
      {"id": "p20-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「報答」的「報」。", "char": "報", "pinyin": "bào"}, "target": {"char": "報", "pinyin": "bào", "accept": ["報", "报"]}, "explanation": "報答的「報」，左邊是「幸」。「報得三春暉」說的是：小草一樣的心意，怎能報答春天陽光一樣的母愛呢？"},
      {"id": "p20-m1", "type": "sequence", "prompt": "這首詩怎樣寫媽媽的愛？把三張故事卡依次放好。", "cards": [{"id": "a", "label": "媽媽拿着針線縫衣", "image": "media/you-zi-yin/scene-1.webp"}, {"id": "b", "label": "出發前密密地縫", "image": "media/you-zi-yin/scene-2.webp"}, {"id": "c", "label": "小草怎能報答春光", "image": "media/you-zi-yin/scene-3.webp"}], "slots": [{"id": "one", "label": "先", "accepts": "a"}, {"id": "two", "label": "接着", "accepts": "b"}, {"id": "three", "label": "最後", "accepts": "c"}], "explanation": "詩先寫媽媽手裏的針線和孩子身上的衣服；再寫孩子出發前，媽媽怕他遲遲不回來，縫得又細又密；最後說小草報答不了春天的陽光，孩子也報答不完媽媽的愛。"}
    ],
    moreSounds: [
      {"id": "p20-s3", "type": "sound", "focus": "uo", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "坐", "pinyin": "zuò"}, "options": [{"id": "a", "label": "ua"}, {"id": "b", "label": "uai"}, {"id": "c", "label": "uo"}], "answerId": "c", "explanation": "拓展字「坐」讀 zuò，韻母是 uo。媽媽坐在燈下，一針一針地縫衣服。"},
      {"id": "p20-s4", "type": "sound", "focus": "uai", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "乖", "pinyin": "guāi"}, "options": [{"id": "a", "label": "uai"}, {"id": "b", "label": "ui"}, {"id": "c", "label": "ua"}], "answerId": "a", "explanation": "拓展字「乖」讀 guāi，韻母是 uai。乖孩子會記住媽媽的愛。"}
    ],
    variedSounds: [
      {"id": "p20-s5", "type": "sound", "focus": "ui（uei）", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "暉", "pinyin": "huī"}, "options": [{"id": "a", "label": "ua"}, {"id": "b", "label": "ui"}, {"id": "c", "label": "uo"}], "answerId": "b", "explanation": "「三春暉」的「暉」讀 huī，韻母 uei 跟聲母相拼時寫成 ui。「暉」是春天的陽光。"},
      {"id": "p20-s6", "type": "sound", "focus": "ui（uei）", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "誰", "pinyin": "shuí"}, "options": [{"id": "a", "label": "uo"}, {"id": "b", "label": "ua"}, {"id": "c", "label": "ui"}], "answerId": "c", "explanation": "「誰言」的「誰」讀 shuí，韻母 uei 跟聲母相拼時寫成 ui。"},
      {"id": "p20-s7", "type": "sound", "focus": "ui、uai、uo 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "歸", "pinyin": "guī"}, "options": [{"id": "a", "label": "guāi"}, {"id": "b", "label": "guī"}, {"id": "c", "label": "guō"}], "answerId": "b", "explanation": "「歸」讀 guī，韻母寫作 ui；guāi 的韻母是 uai，guō 的韻母是 uo。", "difficulty": 2},
      {"id": "p20-s8", "type": "sound", "focus": "ua、uo、ui 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "掛", "pinyin": "guà"}, "options": [{"id": "a", "label": "guì"}, {"id": "b", "label": "guò"}, {"id": "c", "label": "guà"}], "answerId": "c", "explanation": "拓展字「掛」讀 guà，韻母是 ua。guì 和 guò 的韻母分別是 ui 和 uo。", "difficulty": 2},
      {"id": "p20-s9", "type": "sound", "focus": "uai、ua、ui 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "乖", "pinyin": "guāi"}, "options": [{"id": "a", "label": "guāi"}, {"id": "b", "label": "guā"}, {"id": "c", "label": "guī"}], "answerId": "a", "explanation": "拓展字「乖」讀 guāi，韻母是 uai。不要漏掉尾音 i，讀成 guā；guī 的韻母是 uei。", "difficulty": 2},
      {"id": "p20-s10", "type": "sound", "focus": "ui、ua、uo 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "暉", "pinyin": "huī"}, "options": [{"id": "a", "label": "huō"}, {"id": "b", "label": "huā"}, {"id": "c", "label": "huī"}], "answerId": "c", "explanation": "「三春暉」的「暉」讀 huī，韻母寫作 ui；huō 的韻母是 uo，huā 的韻母是 ua。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "母", "pinyin": "mǔ", "word": "母親", "accept": ["母"]},
      {"char": "線", "pinyin": "xiàn", "word": "針線", "accept": ["線", "线"]},
      {"char": "衣", "pinyin": "yī", "word": "衣服", "accept": ["衣"]},
      {"char": "縫", "pinyin": "féng", "word": "縫補", "accept": ["縫", "缝"]},
      {"char": "恐", "pinyin": "kǒng", "word": "恐怕", "accept": ["恐"]},
      {"char": "遲", "pinyin": "chí", "word": "遲到", "accept": ["遲", "迟"]},
      {"char": "歸", "pinyin": "guī", "word": "回歸", "accept": ["歸", "归"]},
      {"char": "草", "pinyin": "cǎo", "word": "小草", "accept": ["草"]},
      {"char": "報", "pinyin": "bào", "word": "報答", "accept": ["報", "报"]}
    ]
  },
  'zeng-liu-jing-wen': {
    grade: 3,
    idPrefix: "p21",
    title: "一年好景",
    curriculum: {"unit": 2, "lesson": 4, "focus": "複習聲母 g、k、h", "sampled": ["h", "g"], "notSampled": ["k"], "source": "概覽：三年級第一學段第二單元第四課；教材照片 3-4.1（第25頁）、3-4.2。《贈劉景文》正文沒有 k 的例字，以拓展字「枯」練習。"},
    items: [
      {"id": "p21-s1", "type": "sound", "focus": "h", "prompt": "聽清楚開頭的聲音，應送到哪個聲母貨架？", "audio": {"char": "荷", "pinyin": "hé"}, "options": [{"id": "a", "label": "h"}, {"id": "b", "label": "g"}, {"id": "c", "label": "k"}], "answerId": "a", "explanation": "「荷盡」的「荷」讀 hé，聲母是 h。讀 h 時，氣流從舌根和軟顎之間摩擦出來。"},
      {"id": "p21-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「菊花」的「菊」。", "char": "菊", "pinyin": "jú"}, "target": {"char": "菊", "pinyin": "jú", "accept": ["菊"]}, "explanation": "菊花的「菊」，上面是草字頭。菊花謝了，枝幹還是挺立着，不怕寒霜。"},
      {"id": "p21-s2", "type": "sound", "focus": "g", "prompt": "再聽一個字，這次開頭的聲母是哪個？", "audio": {"char": "蓋", "pinyin": "gài"}, "options": [{"id": "a", "label": "k"}, {"id": "b", "label": "g"}, {"id": "c", "label": "h"}], "answerId": "b", "explanation": "「擎雨蓋」的「蓋」讀 gài，聲母是 g，不送氣。荷葉像一把撐開的雨傘。"},
      {"id": "p21-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「橙色」的「橙」。", "char": "橙", "pinyin": "chéng"}, "target": {"char": "橙", "pinyin": "chéng", "accept": ["橙"]}, "explanation": "橙色的「橙」，左邊是木字旁，右邊是「登」。「橙黃橘綠」是橙子黃了、橘子還綠的時候。"},
      {"id": "p21-m1", "type": "sequence", "prompt": "詩人一句一句寫了甚麼？把三張畫卡依次放好。", "cards": [{"id": "a", "label": "荷葉枯了，撐不起雨傘", "image": "media/zeng-liu-jing-wen/scene-1.webp"}, {"id": "b", "label": "菊花謝了，枝還不怕霜", "image": "media/zeng-liu-jing-wen/scene-2.webp"}, {"id": "c", "label": "橙黃橘綠的好時節", "image": "media/zeng-liu-jing-wen/scene-4.webp"}], "slots": [{"id": "one", "label": "先", "accepts": "a"}, {"id": "two", "label": "接着", "accepts": "b"}, {"id": "three", "label": "最後", "accepts": "c"}], "explanation": "詩人先寫荷葉已經枯萎，再寫菊花謝了，枝幹還傲立在寒霜中；最後說一年最好的景色，正是橙黃橘綠的時候。"}
    ],
    moreSounds: [
      {"id": "p21-s3", "type": "sound", "focus": "k", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "枯", "pinyin": "kū"}, "options": [{"id": "a", "label": "g"}, {"id": "b", "label": "h"}, {"id": "c", "label": "k"}], "answerId": "c", "explanation": "拓展字「枯」讀 kū，聲母是 k，要送氣。「荷盡」就是荷葉都枯萎了。"},
      {"id": "p21-s4", "type": "sound", "focus": "h", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "黃", "pinyin": "huáng"}, "options": [{"id": "a", "label": "k"}, {"id": "b", "label": "h"}, {"id": "c", "label": "g"}], "answerId": "b", "explanation": "「橙黃」的「黃」讀 huáng，聲母是 h。"}
    ],
    variedSounds: [
      {"id": "p21-s5", "type": "sound", "focus": "g", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "果", "pinyin": "guǒ"}, "options": [{"id": "a", "label": "g"}, {"id": "b", "label": "k"}, {"id": "c", "label": "h"}], "answerId": "a", "explanation": "拓展字「果」讀 guǒ，聲母是 g。橙和橘都是秋天成熟的水果。"},
      {"id": "p21-s6", "type": "sound", "focus": "h", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "好", "pinyin": "hǎo"}, "options": [{"id": "a", "label": "k"}, {"id": "b", "label": "g"}, {"id": "c", "label": "h"}], "answerId": "c", "explanation": "「好景」的「好」讀 hǎo，聲母是 h。"},
      {"id": "p21-s7", "type": "sound", "focus": "g、k、h 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "蓋", "pinyin": "gài"}, "options": [{"id": "a", "label": "kài"}, {"id": "b", "label": "gài"}, {"id": "c", "label": "hài"}], "answerId": "b", "explanation": "「擎雨蓋」的「蓋」讀 gài，聲母是 g。三個拼音的韻母、聲調相同，要聽清開頭。", "difficulty": 2},
      {"id": "p21-s8", "type": "sound", "focus": "g、k、h 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "荷", "pinyin": "hé"}, "options": [{"id": "a", "label": "gé"}, {"id": "b", "label": "ké"}, {"id": "c", "label": "hé"}], "answerId": "c", "explanation": "「荷盡」的「荷」讀 hé，聲母是 h。三個選項只換了開頭的聲母。", "difficulty": 2},
      {"id": "p21-s9", "type": "sound", "focus": "g、k、h 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "枯", "pinyin": "kū"}, "options": [{"id": "a", "label": "kū"}, {"id": "b", "label": "gū"}, {"id": "c", "label": "hū"}], "answerId": "a", "explanation": "拓展字「枯」讀 kū，聲母 k 要送氣；gū 和 hū 的開頭不同。", "difficulty": 2},
      {"id": "p21-s10", "type": "sound", "focus": "g、k、h 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "好", "pinyin": "hǎo"}, "options": [{"id": "a", "label": "gǎo"}, {"id": "b", "label": "kǎo"}, {"id": "c", "label": "hǎo"}], "answerId": "c", "explanation": "「好景」的「好」讀 hǎo，開頭是摩擦音 h，不是 g，也不是 k。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "荷", "pinyin": "hé", "word": "荷花", "accept": ["荷"]},
      {"char": "菊", "pinyin": "jú", "word": "菊花", "accept": ["菊"]},
      {"char": "霜", "pinyin": "shuāng", "word": "冰霜", "accept": ["霜"]},
      {"char": "枝", "pinyin": "zhī", "word": "樹枝", "accept": ["枝"]},
      {"char": "景", "pinyin": "jǐng", "word": "風景", "accept": ["景"]},
      {"char": "記", "pinyin": "jì", "word": "記得", "accept": ["記", "记"]},
      {"char": "橙", "pinyin": "chéng", "word": "橙色", "accept": ["橙"]},
      {"char": "黃", "pinyin": "huáng", "word": "黃色", "accept": ["黃", "黄"]},
      {"char": "橘", "pinyin": "jú", "word": "橘子", "accept": ["橘"]},
      {"char": "綠", "pinyin": "lǜ", "word": "綠色", "accept": ["綠", "绿"]}
    ]
  },
  'wang-mei-zhi-ke': {
    grade: 4,
    idPrefix: "p22",
    title: "前面有梅林",
    curriculum: {"unit": 2, "lesson": 3, "focus": "複習韻母 u、ua、uo", "sampled": ["u", "uo"], "notSampled": ["ua", "零聲母音節 wa 的寫法"], "source": "概覽：四年級第一學段第二單元第三課；教材照片 4-3.1（第20頁）。《望梅止渴》正文沒有 uo 的例字，以拓展字「說」「果」練習。"},
    items: [
      {"id": "p22-s1", "type": "sound", "focus": "u", "prompt": "「魏武」的「武」，韻母是哪一個？", "audio": {"char": "武", "pinyin": "wǔ"}, "options": [{"id": "a", "label": "ua"}, {"id": "b", "label": "u"}, {"id": "c", "label": "uo"}], "answerId": "b", "explanation": "「魏武」的「武」讀 wǔ，韻母是 u。魏武就是曹操。u 前面沒有聲母時，音節寫成 wu。"},
      {"id": "p22-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「梅子」的「梅」。", "char": "梅", "pinyin": "méi"}, "target": {"char": "梅", "pinyin": "méi", "accept": ["梅"]}, "explanation": "梅子的「梅」，左邊是木字旁，右邊是「每」。梅子酸酸甜甜，想一想就會流口水。"},
      {"id": "p22-s2", "type": "sound", "focus": "uo", "prompt": "曹操對士兵說話。「說」的韻母是哪一個？仔細聽，再放入貨架。", "audio": {"char": "說", "pinyin": "shuō"}, "options": [{"id": "a", "label": "uo"}, {"id": "b", "label": "u"}, {"id": "c", "label": "ua"}], "answerId": "a", "explanation": "拓展字「說」讀 shuō，韻母是 uo。「乃令曰」就是曹操下令說。"},
      {"id": "p22-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「口渴」的「渴」。", "char": "渴", "pinyin": "kě"}, "target": {"char": "渴", "pinyin": "kě", "accept": ["渴"]}, "explanation": "口渴的「渴」，左邊是三點水。「軍皆渴」是說全軍的士兵都口渴了。"},
      {"id": "p22-m1", "type": "sequence", "prompt": "曹操怎樣讓士兵走到水源？把四張故事卡依次放好。", "cards": [{"id": "a", "label": "找不到水，人人口渴", "image": "media/wang-mei-zhi-ke/scene-1.webp"}, {"id": "b", "label": "曹操說前面有梅林", "image": "media/wang-mei-zhi-ke/scene-2.webp"}, {"id": "c", "label": "士兵想到梅子流口水", "image": "media/wang-mei-zhi-ke/scene-3.webp"}, {"id": "d", "label": "趁機趕到前面的水源", "image": "media/wang-mei-zhi-ke/scene-4.webp"}], "slots": [{"id": "one", "label": "先", "accepts": "a"}, {"id": "two", "label": "接着", "accepts": "b"}, {"id": "three", "label": "然後", "accepts": "c"}, {"id": "four", "label": "最後", "accepts": "d"}], "explanation": "行軍時找不到水，士兵都很口渴；曹操說前面有一大片梅林；士兵想到酸梅，口水都流出來了；大家趁着這股勁，走到了前面的水源。"}
    ],
    moreSounds: [
      {"id": "p22-s3", "type": "sound", "focus": "u", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "卒", "pinyin": "zú"}, "options": [{"id": "a", "label": "u"}, {"id": "b", "label": "ua"}, {"id": "c", "label": "uo"}], "answerId": "a", "explanation": "「士卒」的「卒」讀 zú，韻母是 u。士卒就是士兵。"},
      {"id": "p22-s4", "type": "sound", "focus": "ua", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "話", "pinyin": "huà"}, "options": [{"id": "a", "label": "uo"}, {"id": "b", "label": "ua"}, {"id": "c", "label": "u"}], "answerId": "b", "explanation": "拓展字「話」讀 huà，韻母是 ua。曹操一句話，讓士兵忘了口渴。"}
    ],
    variedSounds: [
      {"id": "p22-s5", "type": "sound", "focus": "u", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "出", "pinyin": "chū"}, "options": [{"id": "a", "label": "ua"}, {"id": "b", "label": "uo"}, {"id": "c", "label": "u"}], "answerId": "c", "explanation": "「口皆出水」的「出」讀 chū，韻母是 u。士兵想到酸梅，口水都流出來了。"},
      {"id": "p22-s6", "type": "sound", "focus": "uo", "prompt": "聽清楚，找出這個字的韻母。", "audio": {"char": "果", "pinyin": "guǒ"}, "options": [{"id": "a", "label": "u"}, {"id": "b", "label": "uo"}, {"id": "c", "label": "ua"}], "answerId": "b", "explanation": "拓展字「果」讀 guǒ，韻母是 uo。梅子是一種酸酸的果子。"},
      {"id": "p22-s7", "type": "sound", "focus": "零聲母 u 的寫法", "prompt": "聽一聽，「武」的拼音應怎樣寫？", "audio": {"char": "武", "pinyin": "wǔ"}, "options": [{"id": "a", "label": "ǔ"}, {"id": "b", "label": "wǒ"}, {"id": "c", "label": "wǔ"}], "answerId": "c", "explanation": "「魏武」的「武」讀 wǔ。韻母 u 單獨成音節時，前面要加 w，寫作 wu。", "difficulty": 2},
      {"id": "p22-s8", "type": "sound", "focus": "u、ua、uo 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "說", "pinyin": "shuō"}, "options": [{"id": "a", "label": "shū"}, {"id": "b", "label": "shuō"}, {"id": "c", "label": "shuā"}], "answerId": "b", "explanation": "拓展字「說」讀 shuō，韻母是 uo；shū 的韻母是 u，shuā 的韻母是 ua。三個選項聲母、聲調相同，韻母不同。", "difficulty": 2},
      {"id": "p22-s9", "type": "sound", "focus": "u、ua、uo 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "話", "pinyin": "huà"}, "options": [{"id": "a", "label": "hù"}, {"id": "b", "label": "huò"}, {"id": "c", "label": "huà"}], "answerId": "c", "explanation": "拓展字「話」讀 huà，韻母是 ua；hù 的韻母是 u，huò 的韻母是 uo。", "difficulty": 2},
      {"id": "p22-s10", "type": "sound", "focus": "u、uo 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "卒", "pinyin": "zú"}, "options": [{"id": "a", "label": "zú"}, {"id": "b", "label": "zuó"}], "answerId": "a", "explanation": "「士卒」的「卒」讀 zú，韻母是 u；zuó 的韻母是 uo。兩個選項聲母、聲調相同，韻母不同。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "渴", "pinyin": "kě", "word": "口渴", "accept": ["渴"]},
      {"char": "軍", "pinyin": "jūn", "word": "軍人", "accept": ["軍", "军"]},
      {"char": "前", "pinyin": "qián", "word": "前面", "accept": ["前"]},
      {"char": "梅", "pinyin": "méi", "word": "梅子", "accept": ["梅"]},
      {"char": "林", "pinyin": "lín", "word": "樹林", "accept": ["林"]},
      {"char": "酸", "pinyin": "suān", "word": "酸甜", "accept": ["酸"]},
      {"char": "解", "pinyin": "jiě", "word": "解決", "accept": ["解"]},
      {"char": "口", "pinyin": "kǒu", "word": "口水", "accept": ["口"]},
      {"char": "水", "pinyin": "shuǐ", "word": "喝水", "accept": ["水"]},
      {"char": "源", "pinyin": "yuán", "word": "水源", "accept": ["源"]}
    ]
  },
  'chang-ge-xing': {
    grade: 5,
    idPrefix: "p23",
    title: "百川東到海",
    curriculum: {"unit": 2, "lesson": 3, "focus": "分辨聲母 n、l", "sampled": ["n", "l"], "notSampled": ["句子中的 n、l 連續辨讀及口語產出"], "source": "概覽：五年級第一學段第二單元第三課；教材照片 5-3.1（第20頁）。兩道聽辨只記錄辨認表現，不能推斷實際發音能力。"},
    items: [
      {"id": "p23-s1", "type": "sound", "focus": "n", "prompt": "只靠耳朵找聲母：這個聲音應放到哪一格？", "audio": {"char": "努", "pinyin": "nǔ"}, "options": [{"id": "a", "label": "l"}, {"id": "b", "label": "n"}], "answerId": "b", "explanation": "聽到的是「努力」的「努」nǔ，聲母是鼻音 n，氣流經鼻腔發出。不要讀成 lǔ。"},
      {"id": "p23-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「露水」的「露」。", "char": "露", "pinyin": "lù"}, "target": {"char": "露", "pinyin": "lù", "accept": ["露"]}, "explanation": "露水的「露」，上面是雨字頭，下面是「路」。「朝露待日晞」是說早上的露水等着太陽曬乾。"},
      {"id": "p23-s2", "type": "sound", "focus": "l", "prompt": "留意字音的開頭，這次應放到哪一格？", "audio": {"char": "老", "pinyin": "lǎo"}, "options": [{"id": "a", "label": "l"}, {"id": "b", "label": "n"}], "answerId": "a", "explanation": "「老大」的「老」讀 lǎo，聲母是邊音 l；「腦」nǎo 的聲母才是 n。"},
      {"id": "p23-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「努力」的「努」。", "char": "努", "pinyin": "nǔ"}, "target": {"char": "努", "pinyin": "nǔ", "accept": ["努"]}, "explanation": "努力的「努」，上面是「奴」，下面是「力」。「少壯不努力」是說年輕時不努力。"},
      {"id": "p23-m1", "type": "sequence", "prompt": "詩人從甚麼想到要努力？把四張畫卡依次放好。", "cards": [{"id": "a", "label": "早上葵葉上的露水", "image": "media/chang-ge-xing/scene-1.webp"}, {"id": "b", "label": "春天萬物生光輝", "image": "media/chang-ge-xing/scene-2.webp"}, {"id": "c", "label": "秋天葉子枯黃", "image": "media/chang-ge-xing/scene-3.webp"}, {"id": "d", "label": "年輕時要努力", "image": "media/chang-ge-xing/scene-5.webp"}], "slots": [{"id": "one", "label": "先", "accepts": "a"}, {"id": "two", "label": "接着", "accepts": "b"}, {"id": "three", "label": "然後", "accepts": "c"}, {"id": "four", "label": "最後", "accepts": "d"}], "explanation": "詩人先寫早上園中葵葉上的露水，再寫春天萬物生機勃勃；接着想到秋天一到，花葉就會枯黃凋零；最後勸我們：年輕時不努力，老了只能白白傷心。"}
    ],
    moreSounds: [
      {"id": "p23-s3", "type": "sound", "focus": "l", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "露", "pinyin": "lù"}, "options": [{"id": "a", "label": "n"}, {"id": "b", "label": "l"}], "answerId": "b", "explanation": "「朝露」的「露」讀 lù，聲母是邊音 l；「怒」nù 的聲母才是 n。"},
      {"id": "p23-s4", "type": "sound", "focus": "n", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "年", "pinyin": "nián"}, "options": [{"id": "a", "label": "l"}, {"id": "b", "label": "n"}], "answerId": "b", "explanation": "拓展字「年」讀 nián，聲母是鼻音 n。「少壯」就是年輕的時候。"}
    ],
    variedSounds: [
      {"id": "p23-s5", "type": "sound", "focus": "l", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "力", "pinyin": "lì"}, "options": [{"id": "a", "label": "l"}, {"id": "b", "label": "n"}], "answerId": "a", "explanation": "「努力」的「力」讀 lì，聲母是邊音 l。"},
      {"id": "p23-s6", "type": "sound", "focus": "n", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "能", "pinyin": "néng"}, "options": [{"id": "a", "label": "n"}, {"id": "b", "label": "l"}], "answerId": "a", "explanation": "拓展字「能」讀 néng，聲母是鼻音 n。"},
      {"id": "p23-s7", "type": "sound", "focus": "n、l 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "努", "pinyin": "nǔ"}, "options": [{"id": "a", "label": "lǔ"}, {"id": "b", "label": "nǔ"}], "answerId": "b", "explanation": "「努力」的「努」讀 nǔ，聲母是 n。韻母和聲調相同，要分辨鼻音和邊音。", "difficulty": 2},
      {"id": "p23-s8", "type": "sound", "focus": "n、l 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "老", "pinyin": "lǎo"}, "options": [{"id": "a", "label": "nǎo"}, {"id": "b", "label": "lǎo"}], "answerId": "b", "explanation": "「老大」的「老」讀 lǎo，「腦」讀 nǎo。韻母和聲調相同，只差開頭。", "difficulty": 2},
      {"id": "p23-s9", "type": "sound", "focus": "n、l 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "露", "pinyin": "lù"}, "options": [{"id": "a", "label": "lù"}, {"id": "b", "label": "nù"}], "answerId": "a", "explanation": "「朝露」的「露」讀 lù，聲母是邊音 l；nù 的聲母是鼻音 n。", "difficulty": 2},
      {"id": "p23-s10", "type": "sound", "focus": "n、l 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "年", "pinyin": "nián"}, "options": [{"id": "a", "label": "lián"}, {"id": "b", "label": "nián"}], "answerId": "b", "explanation": "拓展字「年」讀 nián，聲母是鼻音 n；不要讀成 lián。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "園", "pinyin": "yuán", "word": "公園", "accept": ["園", "园"]},
      {"char": "露", "pinyin": "lù", "word": "露水", "accept": ["露"]},
      {"char": "陽", "pinyin": "yáng", "word": "太陽", "accept": ["陽", "阳"]},
      {"char": "光", "pinyin": "guāng", "word": "陽光", "accept": ["光"]},
      {"char": "秋", "pinyin": "qiū", "word": "秋天", "accept": ["秋"]},
      {"char": "葉", "pinyin": "yè", "word": "樹葉", "accept": ["葉", "叶"]},
      {"char": "川", "pinyin": "chuān", "word": "山川", "accept": ["川"]},
      {"char": "海", "pinyin": "hǎi", "word": "大海", "accept": ["海"]},
      {"char": "努", "pinyin": "nǔ", "word": "努力", "accept": ["努"]},
      {"char": "傷", "pinyin": "shāng", "word": "傷心", "accept": ["傷", "伤"]}
    ]
  },
  'shu-du-jing-si': {
    grade: 6,
    idPrefix: "p24",
    title: "讀書三到",
    curriculum: {"unit": 2, "lesson": 3, "focus": "分辨聲母 x、s、sh", "sampled": ["s", "sh"], "notSampled": ["x 與 ü 行韻母相拼的省點規則"], "source": "概覽：六年級第一學段第二單元第三課；教材照片 6-3.1（第20頁）。"},
    items: [
      {"id": "p24-s1", "type": "sound", "focus": "s", "prompt": "不看漢字，只聽開頭。這個字的聲母是哪一個？", "audio": {"char": "誦", "pinyin": "sòng"}, "options": [{"id": "a", "label": "x"}, {"id": "b", "label": "s"}, {"id": "c", "label": "sh"}], "answerId": "b", "explanation": "聽到的是「誦讀」的「誦」sòng，聲母是平舌音 s，舌尖平平地伸着。"},
      {"id": "p24-d1", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「響亮」的「響」。", "char": "響", "pinyin": "xiǎng"}, "target": {"char": "響", "pinyin": "xiǎng", "accept": ["響", "响"]}, "explanation": "響亮的「響」，上面是「鄉」，下面是「音」。讀書要讀得字字響亮。"},
      {"id": "p24-s2", "type": "sound", "focus": "sh", "prompt": "再分辨一次：把聽到的聲音送到合適的聲母貨架。", "audio": {"char": "書", "pinyin": "shū"}, "options": [{"id": "a", "label": "s"}, {"id": "b", "label": "x"}, {"id": "c", "label": "sh"}], "answerId": "c", "explanation": "「讀書」的「書」讀 shū，聲母是翹舌音 sh；「蘇」sū 的聲母才是平舌音 s。"},
      {"id": "p24-d2", "type": "dictation", "prompt": "聽一聽，寫出指定的字。", "audio": {"text": "請寫出「專心」的「專」。", "char": "專", "pinyin": "zhuān"}, "target": {"char": "專", "pinyin": "zhuān", "accept": ["專", "专"]}, "explanation": "專心的「專」，下面是「寸」。「心眼既不專一」是說心和眼都不專心。"},
      {"id": "p24-m1", "type": "match", "prompt": "「讀書三到」是哪三到？把三張畫卡放到合適的做法旁邊。", "cards": [{"id": "a", "label": "心到", "image": "media/shu-du-jing-si/scene-8.webp"}, {"id": "b", "label": "眼到", "image": "media/shu-du-jing-si/scene-2.webp"}, {"id": "c", "label": "口到", "image": "media/shu-du-jing-si/scene-3.webp"}], "slots": [{"id": "one", "label": "看清楚每一個字", "accepts": "b"}, {"id": "two", "label": "讀得字字響亮", "accepts": "c"}, {"id": "three", "label": "一心一意想着書", "accepts": "a"}], "explanation": "眼到是看清楚每一個字，口到是讀得字字響亮，心到是一心一意想着書。朱熹說三到之中，心到最要緊。"}
    ],
    moreSounds: [
      {"id": "p24-s3", "type": "sound", "focus": "x", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "心", "pinyin": "xīn"}, "options": [{"id": "a", "label": "sh"}, {"id": "b", "label": "x"}, {"id": "c", "label": "s"}], "answerId": "b", "explanation": "「心到」的「心」讀 xīn，聲母是舌面音 x。"},
      {"id": "p24-s4", "type": "sound", "focus": "s", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "三", "pinyin": "sān"}, "options": [{"id": "a", "label": "s"}, {"id": "b", "label": "sh"}, {"id": "c", "label": "x"}], "answerId": "a", "explanation": "「三到」的「三」讀 sān，聲母是平舌音 s。"}
    ],
    variedSounds: [
      {"id": "p24-s5", "type": "sound", "focus": "x", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "細", "pinyin": "xì"}, "options": [{"id": "a", "label": "s"}, {"id": "b", "label": "x"}, {"id": "c", "label": "sh"}], "answerId": "b", "explanation": "「仔細」的「細」讀 xì，聲母是舌面音 x。"},
      {"id": "p24-s6", "type": "sound", "focus": "sh", "prompt": "聽開頭，找出這個字的聲母。", "audio": {"char": "熟", "pinyin": "shú"}, "options": [{"id": "a", "label": "x"}, {"id": "b", "label": "s"}, {"id": "c", "label": "sh"}], "answerId": "c", "explanation": "「讀得熟」的「熟」讀 shú，聲母是翹舌音 sh。"},
      {"id": "p24-s7", "type": "sound", "focus": "x、s、sh 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "三", "pinyin": "sān"}, "options": [{"id": "a", "label": "sān"}, {"id": "b", "label": "shān"}, {"id": "c", "label": "xiān"}], "answerId": "a", "explanation": "「三到」的「三」讀 sān，聲母是平舌音 s；shān 的聲母是 sh，xiān 的聲母是 x。", "difficulty": 2},
      {"id": "p24-s8", "type": "sound", "focus": "x、s、sh 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "書", "pinyin": "shū"}, "options": [{"id": "a", "label": "sū"}, {"id": "b", "label": "shū"}, {"id": "c", "label": "xū"}], "answerId": "b", "explanation": "「讀書」的「書」讀 shū，聲母是翹舌音 sh；sū 是平舌音 s，xū 是舌面音 x。", "difficulty": 2},
      {"id": "p24-s9", "type": "sound", "focus": "x、s、sh 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "響", "pinyin": "xiǎng"}, "options": [{"id": "a", "label": "shǎng"}, {"id": "b", "label": "sǎng"}, {"id": "c", "label": "xiǎng"}], "answerId": "c", "explanation": "「響亮」的「響」讀 xiǎng，聲母是舌面音 x；不要讀成 shǎng 或 sǎng。", "difficulty": 2},
      {"id": "p24-s10", "type": "sound", "focus": "x、s、sh 聽辨", "prompt": "仔細聽，哪個拼音和聲音一樣？", "audio": {"char": "細", "pinyin": "xì"}, "options": [{"id": "a", "label": "sì"}, {"id": "b", "label": "shì"}, {"id": "c", "label": "xì"}], "answerId": "c", "explanation": "「仔細」的「細」讀 xì，聲母是舌面音 x；sì 的聲母是 s，shì 的聲母是 sh。", "difficulty": 2}
    ],
    dictationBank: [
      {"char": "讀", "pinyin": "dú", "word": "讀書", "accept": ["讀", "读"]},
      {"char": "整", "pinyin": "zhěng", "word": "整齊", "accept": ["整"]},
      {"char": "潔", "pinyin": "jié", "word": "清潔", "accept": ["潔", "洁"]},
      {"char": "淨", "pinyin": "jìng", "word": "乾淨", "accept": ["淨", "净"]},
      {"char": "細", "pinyin": "xì", "word": "仔細", "accept": ["細", "细"]},
      {"char": "響", "pinyin": "xiǎng", "word": "響亮", "accept": ["響", "响"]},
      {"char": "誦", "pinyin": "sòng", "word": "朗誦", "accept": ["誦", "诵"]},
      {"char": "遍", "pinyin": "biàn", "word": "一遍", "accept": ["遍"]},
      {"char": "眼", "pinyin": "yǎn", "word": "眼睛", "accept": ["眼"]},
      {"char": "專", "pinyin": "zhuān", "word": "專心", "accept": ["專", "专"]}
    ]
  }
};
