// Observation prompts are grounded in the selected poem; they are not speech scores.
export const EXPLORATION_CONTENT = Object.freeze({
  // Grades 1-3 have no AR exploration, so they have no entry here.
  'bo-chuan-gua-zhou': {
    object: '江岸', motif: 'moon', scene: '春風又到江南岸',
    assetVersion: '20260919b', modelFile: 'model-20260919b.glb',
    initialView: [1, .9, .02], viewDistance: .68,
    alt: '春日江水隔開兩岸，岸邊新綠與遠山映在柔和的天光中。',
    finish: '一江春水，一岸新綠；眼前的風景，牽起了詩人的歸鄉心情。',
    observations: [
      {title: '兩地之間，隔着甚麼？', verse: '京口瓜洲一水間', word: ['洲', 'zhōu'],
        guide: '從上方看看兩岸，找出中間的江水。', inspect: 'top', clue: '用手指在空中連一連兩岸，中間要經過哪裏？',
        question: '京口和瓜洲之間隔着甚麼？', choices: ['一片沙漠', '一條長江'], answer: 1,
        feedback: '京口和瓜洲隔江相望。「一水」指兩地之間的長江。'},
      {title: '哪個字，讓江岸有了春意？', verse: '春風又綠江南岸', word: ['綠', 'lǜ'],
        guide: '靠近江岸，找找春天剛添上的綠色。', inspect: 'near', clue: '留意岸邊草木的顏色，想像春風吹過。',
        question: '「綠」在這一句寫出甚麼？', choices: ['春風讓江岸草木變綠', '江水變成了冰'], answer: 0,
        feedback: '「綠」寫出草木在春風中重新生長，讓江岸有了鮮活的春意。'}
    ]
  },
  'gui-yuan-tian-ju': {
    object: '田地', motif: 'sprout', scene: '草盛豆苗稀',
    assetVersion: '20260920a', modelFile: 'model-20260920a.glb',
    initialView: [0, 1.05, 1],
    viewDistance: .72,
    alt: '田地裏細長的野草密密生長，只有幾株寬葉豆苗疏疏落落地夾在其中。',
    finish: '豆苗雖稀，耕作雖累，詩人仍願意守着自己的田園心願。',
    observations: [
      {title: '分清豆苗和野草', verse: '草盛豆苗稀', word: ['稀', 'xī'],
        guide: '找找寬寬的豆葉，轉動田地，比較野草和豆苗的疏密。', inspect: 'top', clue: '細長的是野草，寬葉的是豆苗。從上面看，哪一種長得更多？',
        question: '詩中哪一種長得更茂盛？', choices: ['野草', '豆苗'], answer: 0,
        feedback: '「盛」是茂盛，「稀」是稀疏。野草長得盛，豆苗卻疏疏落落。'},
      {title: '月亮出來，才回家', verse: '帶月荷鋤歸', word: ['荷', 'hè'],
        guide: '想像忙完農活，試着做一做扛鋤頭的動作。', inspect: 'picture', clue: '把一隻手放到肩旁，想像扛着鋤頭回家。',
        question: '這裏的「荷鋤」是甚麼意思？', choices: ['把鋤頭當作荷花', '扛着鋤頭'], answer: 1,
        feedback: '「荷」在這裏讀 hè，意思是扛着。詩人伴着月色，扛着鋤頭回家。'}
    ]
  },
  'zao-chun': {
    object: '春草', motif: 'swallow', scene: '早春的一點新綠',
    assetVersion: '20260919b', modelFile: 'model-20260919b.glb',
    initialView: [1, 1.05, 1.2], viewDistance: .62,
    alt: '細雨滋潤的土地上，稀疏的嫩草帶着很淡的綠意。',
    finish: '剛冒出的春草很細很稀。遠近之間的一點不同，也能成為詩中的美。',
    observations: [
      {title: '遠看有綠，近看呢？', verse: '草色遙看近卻無', word: ['遙', 'yáo'],
        guide: '用雙指放大、縮小，找找綠色的草芽與棕色的泥土。', inspect: 'near', clue: '近看時留意草芽之間露出的泥土。',
        question: '遠看有淡綠，近看卻不明顯，為甚麼？', choices: ['草會突然消失', '新草細小，長得稀疏'], answer: 1,
        feedback: '新草剛冒出來，遠看連成淡淡的綠；走近看，細小的草芽還散在泥土間。'},
      {title: '留意早春的小雨', verse: '天街小雨潤如酥', word: ['潤', 'rùn'],
        guide: '靠近土地，想像小雨輕輕落下來的感覺。', inspect: 'near', clue: '讀一讀「潤如酥」，是輕柔的小雨，還是猛烈的暴雨？',
        question: '「潤」寫出小雨帶來甚麼感覺？', choices: ['細細滋潤', '乾燥灼熱'], answer: 0,
        feedback: '細雨輕輕滋潤大地。「潤如酥」寫出了早春小雨的細膩與柔和。'}
    ]
  },
  // Preview poems 10-12 (grades 4-6): shown only to accounts that load poems-preview.json.
  'jue-ju': {
    object: '草堂春景', motif: 'oriole', scene: '窗含西嶺千秋雪',
    assetVersion: '20261006', modelFile: 'model-20261006.glb',
    liteAssetVersion: '20261005', liteModelFile: 'model-20261005.glb',
    initialView: [1, .4, .3], viewDistance: .68,
    alt: '草堂旁一棵翠綠的柳樹，枝上停着黃鸝；遠處是積雪的西嶺，門前江邊泊着一艘船。',
    finish: '近處有黃鸝翠柳，遠處有雪山和船；四句詩畫出一幅有遠有近的春景。',
    observations: [
      {title: '柳樹上有誰？', verse: '兩個黃鸝鳴翠柳', word: ['鸝', 'lí'],
        guide: '靠近柳樹，找找枝上黃色的小鳥。', inspect: 'near', clue: '「黃鸝」是黃色的鳥；「翠」是青綠色；「鳴」是叫。',
        question: '「兩個黃鸝鳴翠柳」寫了哪兩種顏色？', choices: ['黃色和翠綠色', '紅色和白色'], answer: 0,
        feedback: '黃鸝的黃，配上柳樹的翠綠，顏色鮮明，充滿春天的生氣。'},
      {title: '窗外的雪為甚麼不化？', verse: '窗含西嶺千秋雪', word: ['含', 'hán'],
        guide: '退遠一點，從草堂往外看遠處的雪山。', inspect: 'far', clue: '「千秋」是很多很多年；高山上的積雪終年不化。',
        question: '「千秋雪」是甚麼意思？', choices: ['剛下了一千天的雪', '山上多年不化的積雪'], answer: 1,
        feedback: '西嶺高山上的雪多年不化，從窗口望去，好像被窗框「含」在裏面。'}
    ]
  },
  'zheng-ren-mai-lu': {
    object: '座位和量繩', motif: 'shoe', scene: '先自度其足',
    assetVersion: '20261005', modelFile: 'model-20261005.glb',
    initialView: [1, .55, .8], viewDistance: .68,
    alt: '一張木座位上放着量腳用的繩子和竹尺，旁邊擺着一雙布鞋。',
    finish: '尺碼是死的，腳是活的。做事要從實際出發，懂得變通。',
    observations: [
      {title: '量好的尺碼放在哪裏？', verse: '鄭人有且置履者，先自度其足而置之其坐', word: ['度', 'duó'],
        guide: '從上面看看座位上的繩子和尺。', inspect: 'top', clue: '「度」讀 duó 時是動詞，即「量」；「坐」通「座」，指座位。',
        question: '「先自度其足」的「度」是甚麼意思？', choices: ['量', '尺碼'], answer: 0,
        feedback: '鄭國人先量好自己的腳，再把量好的尺碼放在座位上。'},
      {title: '買鞋該相信甚麼？', verse: '人曰：「何不試之以足？」曰：「寧信度，無自信也。」', word: ['度', 'dù'],
        guide: '轉到側面，看看那雙鞋，再看看量繩。', inspect: 'side', clue: '「度」讀 dù 時是名詞，指量好的尺碼。腳就長在自己身上。',
        question: '鄭國人錯在哪裏？', choices: ['他沒有帶錢去市集', '寧可相信尺碼，不相信自己的腳'], answer: 1,
        feedback: '用腳一試就知道合不合穿。只相信尺碼、不懂變通，結果買不到鞋。'}
    ]
  },
  'ke-zhi': {
    object: '草堂', motif: 'cup', scene: '蓬門今始為君開',
    assetVersion: '20261006', modelFile: 'model-20261006.glb',
    liteAssetVersion: '20261005', liteModelFile: 'model-20261005.glb',
    initialView: [1, .5, .2], viewDistance: .65,
    alt: '春水環繞的草堂，院子裏有花徑、竹籬笆和小桌，簡樸而清靜。',
    finish: '家貧菜少，卻真誠待客，還隔着籬笆請鄰翁同飲，主客情誼真摯。',
    observations: [
      {title: '為客人打開的門', verse: '花徑不曾緣客掃，蓬門今始為君開', word: ['蓬', 'péng'],
        guide: '轉到草堂正面，沿着花徑找找草屋的門。', inspect: 'side', clue: '「蓬門」是用蓬草編成的門，可見家境簡樸；「君」指來訪的客人。',
        question: '「蓬門今始為君開」表達了詩人怎樣的心情？', choices: ['嫌客人來得太早', '平日少客，今天特意為客人開門，十分歡喜'], answer: 1,
        feedback: '平日少有客人，花徑也沒有打掃；今天第一次為你開門，可見詩人多麼高興。'},
      {title: '隔着籬笆叫誰？', verse: '肯與鄰翁相對飲，隔籬呼取盡餘杯', word: ['籬', 'lí'],
        guide: '轉一轉，看看院子四周的竹籬笆。', inspect: 'top', clue: '「籬」是用竹子或樹枝編成的圍欄；「鄰翁」是隔壁的老人家。',
        question: '詩人想隔着籬笆做甚麼？', choices: ['叫鄰居老翁過來一起喝酒', '叫鄰居幫忙打掃花徑'], answer: 0,
        feedback: '「肯」是願意。詩人問客人願不願意和鄰翁對飲，再隔着籬笆把老人家叫來，一起喝完剩下的酒。'}
    ]
  },
  // Round-three poems 16-18 and 22-24 (grades 4-6): shown only to accounts that load poems-round3.json.
  'feng-qiao-ye-bo': {
    object: '楓橋客船', motif: 'bell', scene: '夜半鐘聲到客船',
    assetVersion: '20261030', modelFile: 'model-20261030.glb',
    initialView: [1, .42, .18], viewDistance: .58,
    alt: '江邊停着一艘有竹篷的小客船，船頭掛着燈；岸上一棵紅楓，旁邊的小亭子裏掛着一口大鐘。',
    finish: '月落、烏啼、江楓、漁火，再加上遠遠傳來的鐘聲，這個秋夜顯得又靜又冷清。',
    observations: [
      {title: '江邊的紅葉和燈火', verse: '江楓漁火對愁眠', word: ['楓', 'fēng'],
        guide: '找找岸邊紅紅的楓葉，再看看船頭亮着的小燈。', inspect: 'near', clue: '「江楓」是江邊的楓樹，「漁火」是漁船上的燈火。「楓」讀 fēng，聲母是 f。',
        question: '「江楓漁火」寫了哪兩樣東西？', choices: ['江邊的楓樹和船上的燈火', '江上的冰塊和天上的星星'], answer: 0,
        feedback: '江邊的楓樹，漁船上一點點的燈火，陪着睡不着的詩人。'},
      {title: '鐘聲從哪裏來？', verse: '夜半鐘聲到客船', word: ['鐘', 'zhōng'],
        guide: '轉一轉，找找岸上亭子裏掛着的大銅鐘。', inspect: 'side', clue: '看看岸上亭子裏的大鐘。「鐘」讀 zhōng，是翹舌音，韻母是後鼻音 ong。',
        question: '半夜的鐘聲從哪裏傳到客船上？', choices: ['從城外的寒山寺傳來', '從客船的船頭傳來'], answer: 0,
        feedback: '寒山寺在姑蘇城外。夜很靜，半夜敲響的鐘聲一直傳到詩人的客船上。'}
    ]
  },
  'shi-hui-yin': {
    object: '石灰窯', motif: 'hammer', scene: '要留清白在人間',
    assetVersion: '20261030', modelFile: 'model-20261030.glb',
    initialView: [1, .45, .3], viewDistance: .6,
    alt: '深山石壁前有一塊大石灰石，上面放着鐵錘和鑿子；旁邊的石窯裏燒着火，窯前有一堆雪白的石灰粉。',
    finish: '千錘萬擊、烈火焚燒、粉骨碎身，石灰都不怕，只為留下一片潔白。',
    observations: [
      {title: '石頭從哪裏來？', verse: '千錘萬擊出深山', word: ['錘', 'chuí'],
        guide: '找找大石頭旁邊的鐵錘和鑿子。', inspect: 'near', clue: '看看大石頭旁的鐵錘和地上碎碎的石塊。「錘」讀 chuí，是翹舌音。',
        question: '「千錘萬擊」是甚麼意思？', choices: ['輕輕摸了一下', '用錘子敲打了很多很多次'], answer: 1,
        feedback: '石灰石要從深山裏一錘一錘地開鑿出來，「千錘萬擊」寫出了它經過的艱辛。'},
      {title: '燒好的石灰是甚麼顏色？', verse: '要留清白在人間', word: ['清', 'qīng'],
        guide: '轉到石窯前面，看看那堆雪白的石灰粉。', inspect: 'side', clue: '看看石窯前那堆雪白的粉末。「清」讀 qīng，是後鼻音。',
        question: '詩人借潔白的石灰，想說甚麼？', choices: ['做人要清清白白，不怕磨煉', '石灰最好一直留在深山裏'], answer: 0,
        feedback: '石灰經過烈火焚燒，變成潔白的粉末。詩人借石灰說自己：不怕磨煉，要在人間留下清白的名聲。'}
    ]
  },
  'quan-xue': {
    object: '駑馬和石碑', motif: 'footprints', scene: '鍥而不舍，金石可鏤',
    assetVersion: '20261030', modelFile: 'model-20261030.glb',
    initialView: [1, .38, .12], viewDistance: .56,
    alt: '長長的土路上，一匹普通的馬拉着木車；路邊有一塊刻了一半花紋的石碑，碑上放着鑿子，旁邊有一段朽木。',
    finish: '一步一步、一刀一刀，只要不放棄，慢馬也能走千里，硬石也能刻出花紋。',
    observations: [
      {title: '跑得慢的馬', verse: '駑馬十駕，功在不舍', word: ['駑', 'nú'],
        guide: '看看拉着木車的那匹馬。', inspect: 'side', clue: '「駑馬」是跑不快的馬，「十駕」是拉車走十天。「駑」讀 nú，聲母是 n。',
        question: '跑得慢的駑馬，靠甚麼也能走得很遠？', choices: ['天天走，不停下來', '偶然用力跳一下'], answer: 0,
        feedback: '駑馬跑得慢，可是天天拉車不停，十天也能走很遠。「功在不舍」：成功在於不放棄。'},
      {title: '石頭上的花紋', verse: '鍥而不舍，金石可鏤', word: ['鏤', 'lòu'],
        guide: '走近路邊的石碑，看看刻了一半的花紋和鑿子。', inspect: 'near', clue: '看看石碑上刻了一半的花紋。「鍥」和「鏤」都是雕刻。「鏤」讀 lòu，聲母是 l。',
        question: '「鍥而不舍，金石可鏤」是甚麼意思？', choices: ['石頭太硬，刻一下就要放棄', '不停地刻下去，連金屬和石頭也能刻出花紋'], answer: 1,
        feedback: '只要一直刻下去，堅硬的金屬和石頭也能刻出花紋。學習也要這樣，不放棄。'}
    ]
  },
  'wang-mei-zhi-ke': {
    object: '梅林和水井', motif: 'plum', scene: '前有大梅林',
    assetVersion: '20261030', modelFile: 'model-20261030.glb',
    initialView: [1, .42, .2], viewDistance: .6,
    alt: '乾裂的土路上有一口乾了的石井和空水桶，旁邊插着一面紅旗；另一邊有一棵掛滿黃綠色梅子的梅樹，樹下有一汪清清的泉水。',
    finish: '曹操用一片想像中的梅林給士兵打氣，大家忍着口渴，終於走到前面的水源。',
    observations: [
      {title: '找不到水', verse: '魏武行役失汲道，軍皆渴', word: ['汲', 'jí'],
        guide: '看看乾乾的水井和空空的水桶。', inspect: 'near', clue: '看看井底乾裂的泥土和吊着的空水桶。「汲」是打水，讀 jí，第二聲喔。',
        question: '「失汲道」是甚麼意思？', choices: ['找不到通往水源的路', '走錯了回家的路'], answer: 0,
        feedback: '「汲」是打水。曹操的軍隊找不到打水的地方，井也乾了，士兵都渴得很。'},
      {title: '掛滿梅子的樹', verse: '前有大梅林，饒子，甘酸可以解渴', word: ['饒', 'ráo'],
        guide: '轉到梅樹旁，數一數樹上的梅子。', inspect: 'side', clue: '看看梅樹上一串串的梅子。「饒」讀 ráo，聲母 r 是翹舌音。',
        question: '「饒子」是甚麼意思？', choices: ['樹上一個果子也沒有', '樹上的果子很多很多'], answer: 1,
        feedback: '「饒」是多，「子」是果實。士兵一想到又甜又酸的梅子，口裏就流出口水，趁着這股勁走到了前面的水源。'}
    ]
  },
  'chang-ge-xing': {
    object: '園中葵', motif: 'dew', scene: '青青園中葵',
    assetVersion: '20261030', modelFile: 'model-20261030.glb',
    initialView: [1, .45, .2], viewDistance: .56,
    alt: '小菜園裏，一邊是掛着露珠的青青葵菜，一邊是枯黃的葵菜；前面有一條小溪流過。',
    finish: '春天的葵菜會枯黃，東流的江河不回頭；趁着年少，要好好努力。',
    observations: [
      {title: '葵葉上的露珠', verse: '青青園中葵，朝露待日晞', word: ['朝', 'zhāo'],
        guide: '走近綠色的葵菜，找找葉子上亮晶晶的水珠。', inspect: 'near', clue: '找找綠葉上亮晶晶的水珠。「朝」在這裏讀 zhāo，是早上的意思。',
        question: '「朝露待日晞」的「朝露」是甚麼？', choices: ['早上的露水', '傍晚的雨水'], answer: 0,
        feedback: '「朝露」是早上的露水，「晞」是曬乾。葵葉上的露水，正等着太陽把它曬乾。'},
      {title: '秋天來了會怎樣？', verse: '常恐秋節至，焜黃華葉衰', word: ['華', 'huā'],
        guide: '轉到另一邊，看看秋天的葵菜。', inspect: 'side', clue: '比一比綠綠的葵菜和黃黃的葵菜。「華」同「花」，這裏讀 huā。',
        question: '秋天到了，葵菜變成甚麼樣子？', choices: ['花和葉都枯黃了', '葉子變得更綠了'], answer: 0,
        feedback: '秋天一到，花和葉都會枯黃衰敗。時光也不會停留，所以「少壯不努力，老大徒傷悲」。'}
    ]
  },
  'shu-du-jing-si': {
    object: '書案', motif: 'book', scene: '須整頓几案',
    assetVersion: '20261030', modelFile: 'model-20261030.glb',
    initialView: [1, .55, .25], viewDistance: .62,
    alt: '草蓆上放着一張整潔的矮書桌，桌上整齊地疊着線裝書，中間攤開一本書，旁邊有毛筆、硯台和紙鎮。',
    finish: '整頓几案、坐正身體，心到、眼到、口到，書就能讀得熟、記得久。',
    observations: [
      {title: '讀書前先做甚麼？', verse: '凡讀書，須整頓几案，令潔淨端正', word: ['几', 'jī'],
        guide: '看看這張矮書桌，和桌上排得整整齊齊的書。', inspect: 'top', clue: '看看桌上整整齊齊的書和文具。「几」讀 jī，「几案」就是書桌。',
        question: '朱熹說讀書前要先怎樣？', choices: ['把書桌收拾乾淨、擺放端正', '把書本隨手堆在一起'], answer: 0,
        feedback: '讀書前先整頓几案，讓桌子潔淨端正，書冊放整齊，再坐正身體，心就靜下來了。'},
      {title: '讀熟了，意思自己出來', verse: '讀書千遍，其義自見', word: ['見', 'xiàn'],
        guide: '走近攤開的那本書。', inspect: 'near', clue: '這裏的「見」讀 xiàn，和「現」的意思一樣。',
        question: '「其義自見」的「見」是甚麼意思？', choices: ['看見', '顯現出來'], answer: 1,
        feedback: '書讀得熟了，不用別人解說，書中的道理自然會顯現出來。'}
    ]
  }
});
