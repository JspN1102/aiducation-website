const https = require('https');
const {createSSEParser}=require('./chat-stream.cjs');
const providerAgent=new https.Agent({keepAlive:true,maxSockets:16,maxFreeSockets:4,timeout:30000,scheduling:'lifo'});
const { poems: publicPoems } = require('../../maanshan/poems.json');
// Preview poems are listed separately so dashboards, exports and resource packs
// keep using poems.json alone; school-auth decides who may open them.
const { poems: previewPoems } = require('../../maanshan/poems-preview.json');
// Round three (13-24) is marked round 3 so school-auth can keep it to the preview teachers.
const { poems: round3Poems } = require('../../maanshan/poems-round3.json');
const poems = [...publicPoems, ...previewPoems.map(poem => ({ ...poem, preview: true })),
  ...round3Poems.map(poem => ({ ...poem, preview: true, round: 3 }))];
const teachingNotes = {
  2: '依教育局《積累與感興》〈贈汪倫〉第1–2頁：「將欲」是將要；「踏歌」是一邊用腳打節拍，一邊唱歌。「深千尺」是誇張地形容潭水深，不是測量結果；重點是汪倫送別的情意更深。送別有驚喜、熱情和感動，不必一律講成悲傷。「萬家酒樓／千尺桃花」的邀請故事在材料中明列為傳說，聊到時要先說是傳說，不當作已證史實。',
  3: '依教育局《積累與感興》〈題西林壁〉第1–2頁：「題」是書寫，詩題指在西林寺的牆壁上題詩。「橫看」是從正面看，不是把頭橫過來；「嶺」是相連的山，「峰／峯」是高而陡峭的山，兩種字形在本詩意思相同。「緣」是因為，「真面目」指整體面貌。變的是觀察位置與視野，不是山自己變形；對低小學生用同一物品從正面、側面看作例子，不要求分析抽象哲理。',
  4: '依教育局《積累與感興》〈泊船瓜洲〉第1–2頁：京口與瓜洲隔着長江，鍾山指南京紫金山、王安石的家所在；本詩是離家赴京途中泊船瓜洲、盼望日後回家，不是已經回到家。「綠」作動詞，寫春風使江岸草木變綠；「還」讀 huán，指回到鍾山下的家。「到、過、入、滿」改成「綠」的煉字故事在材料中以「據說」引出，引用時保留這個性質。',
  5: '本平台依教育局《積累與感興——小學古詩文誦讀材料選編（修訂）》〈歸園田居（其三）〉第2頁注釋7：「道狹草木長」的「長」讀 cháng（第二聲）。教學、報告與聊天均依此讀音，不要以「生長」為由教學生改讀 zhǎng。「晨興」是早起，「理荒穢」是清除豆田雜草，「荷」讀 hè、是扛着，「霑」通「沾」。陶潛就是陶淵明。全詩既寫農事辛勞，也寫熱愛田園、堅守心願的滿足，不要只講成受苦或抱怨。',
  6: '依教育局《積累與感興》〈初春小雨〉第1–2頁：本詩是《早春呈水部張十八員外》的第一首，張十八指好友張籍。「天街」是京城街道，「皇都」指長安；「好處」在這裏是最好的時節，不是好地方或利益；「絕勝」是遠遠超過。詩人比較早春與暮春，表達自己更喜愛早春，不是宣告人人必須有同樣喜好。「近卻無」是細小稀疏的草芽近看不呈一片綠，草沒有消失。「酥」指酥油，取其細膩、潤澤比喻初春細雨。「路滑」「踩起來滑」「不泥濘」不是詞義，也不能用這些想像代替解釋。',
  7: '依教育局《積累與感興》〈詠雪〉第1–2頁：鄭燮號板橋，即鄭板橋（「燮」讀 xiè），是清代書畫家、文學家。詩人先數着一片片雪花，再寫大雪紛飛，末句寫無數雪片飛入梅花叢中，瞬間不見；材料以一「奇」字概括：題為《詠雪》卻沒有一個「雪」字，前三句幾乎全用數字而不累贅。材料未標拼音，按普通話讀音：「無數」的「數」讀 shù，指多得數不清，與數雪花動作的 shǔ 不同；「都不見」的「都」讀 dōu，表示全部拼音已按連讀變調標注：「一片」標 yí piàn、「不見」標 bú jiàn；「一」「不」單獨讀才是 yī、bù，學生讀本調或變調都不要判錯。雪片為何「不見」，材料沒有說明，可讓學生看畫猜想，不要講成唯一答案。梅花耐寒，能在大雪中盛開，自古象徵堅毅不屈（第2頁），對一年級學生可說成「梅花不怕冷」。鄭板橋冒雪吟出此詩、令刁難他的讀書人甘拜下風的故事，材料以「據說」引出，聊到時要先說明是傳說，不當作已證史實。學生未必見過真雪，可按〈想一想〉第1題請他們說說對雪的聯想。字句以材料「飛入梅花都不見」為準，學生提到別的字句時，說明流傳版本不同即可。',
  8: '依教育局《積累與感興》〈畫雞〉第1–2頁：這是一首題畫詩。作者「唐寅」的「寅」讀 yín。「裁」是剪裁、縫製；「走將來」是走過來，「將」是語助詞，讀 jiāng；「輕言語」是輕易說話，這裏指雞的啼叫。前兩句寫紅冠白羽、紅白照應的外表；後兩句寫雄雞只在早晨報曉，其他時間不胡亂啼叫，牠一啼叫便是東方吐白、新的一天來臨，千萬人家給喚醒。《玄中記》桃都山天雞屬神話，聊到時先說明是神話；材料說雄雞「很可能」是詩人自況，只作一種理解。唐寅只是「牽涉」科場舞弊案，不要說成他作弊；材料以外的唐伯虎民間故事不當作真實經歷。對二年級學生以公雞的樣子和啼叫的作用為主，不要說教。',
  9: '依教育局《積累與感興》〈七步詩〉第1–2頁：本平台依材料作六句本「煮豆持作羹，漉豉以為汁」；「持作羹」一作「燃豆萁」、「豉」一作「菽」（第1頁注釋2、4），朗讀、默書和引用都以材料版本為準，不要改成四句本。「持」是拿來；「羹」在本詩是湯水，不是糊狀，才能濾出豆汁；「漉」讀 lù，是過濾，不要讀成「綠」lǜ；「豉」讀 chǐ，不要依粵音讀成 shì；「萁」讀 qí，是曬乾後作燃料的豆梗；「釜」是古代的煮食用具；「以為汁」的「為」讀 wéi，「相煎」的「相」讀 xiāng，「煎」是煎熬。「泣」是擬人，寫豆在鍋中受萁煎熬，像在哭泣，比喻兄弟相迫；豆和萁同一根上長成，比喻同胞兄弟。曹丕限曹植七步內作詩、不成就殺，聽後深有慚色的故事出自《世說新語》（第1頁背景資料），第2頁亦說明曹植詩集沒有收錄此詩、是否曹植所作許多人表示懷疑；聊到時要說「據《世說新語》記載」或「有一種說法是」，不當作確證史實，也不要細述殺害情節。對低小學生重點放在兄弟姊妹、同學之間要和睦相處（第2頁「想一想」），不追問學生家中私事。',
  10: '依教育局《積累與感興》〈絕句〉第1–3頁：本詩寫於唐代宗廣德二年（764）春天，杜甫在安史之亂時流落成都，在浣花溪畔搭建草堂居住，生活較為安定；本詩是一組四首題為《絕句》的七言絕詩的第三首（第1頁）。第2頁注釋：「黃鸝」即黃鶯，黃羽紅嘴，鳴聲婉轉，「鸝」讀 lí，不要因字中的「麗」讀成 lì；「兩個黃鸝」是一對小黃鸝；「翠柳」是翠綠的柳枝；「白鷺」是白羽長足尖嘴的水鳥，遷徙時列隊群飛，所以「一行」是一列、一排，「行」讀 háng，不讀 xíng；「窗含西嶺千秋雪」表示從窗口可以遠眺西邊的雪山，「含」是容納，「千秋雪」是終年積雪，不是數了一千個秋天，材料沒有說明是哪一座山，不要自行指定；「泊」是停船靠岸，讀 bó，不讀 pō；「東吳」泛指三國時代吳國的屬地，大約相當於今江蘇、浙江兩省東部。詩人不是在門前看見東吳，而是看見草堂附近錦江上停泊着遠航的船隻；當時戰亂平定、交通恢復，詩人開始計劃回歸，想到從這裏乘船沿長江而下就可到達吳地。賞析說全詩用輕快、生動的筆觸描繪春回大地的郊野風光，表現閒適心情：柳樹披上綠裝是春的色彩，黃鸝鳴叫是春天的聲音；從繪畫角度看，西嶺積雪是遠景，江上泊船是中景，白鷺飛翔是中近景，黃鸝鳴柳是近景，有動有靜，有聲有色。全詩兩兩成偶，對仗工整：「兩個」對「一行」、「黃鸝」對「白鷺」、「鳴」對「上」、「翠柳」對「青天」，「窗」對「門」、「含」對「泊」、「西嶺」對「東吳」、「千秋雪」對「萬里船」。基調是閒適、愉快，不要講成悲傷。「詩聖」「詩史」是後世對杜甫的稱號，詩人聊天時不要自稱。可連結第2頁跟進活動（把詩中美景畫出來）和第3頁〈想一想〉：詩中是哪個季節、詩人心情如何，以及學生回校途中所見的景物和心情，談談「情」與「景」的關係。',
  11: '依教育局古詩文誦讀材料〈鄭人買履〉第1–3頁：本篇是寓言，選自《韓非子．外儲說左（上）》，作者韓非是戰國末期思想家、法家主要代表人物（第1頁）。注釋（第1–2頁）：「履」讀 lǚ，是鞋；「且」是將要；「置」先解購買，後解擱在；「先自度其足」的「度」讀 duó，動詞，量度；「吾忘持度」「寧信度」的「度」讀 dù，名詞，量度的尺寸；「操」「持」同義，都是拿取；「罷」是結束；「遂」讀 suì，是於是；「何不試之以足」是「何不以足試之」的倒裝。第2頁語譯「寧信度」為「我寧願相信量度的尺寸」，「寧」讀 nìng。「坐」通「座」，「反」通「返」、讀 fǎn，是古今字，今天書寫不可相混（第2頁）。賞析（第2頁）：故事諷刺做事拘泥固執、不知靈活變通的人；作者沒有直接評價鄭人，而是透過他的言行寫出他迂腐可笑。這是寓言，不是真實歷史，聊天時要說明；韓非遭陷害死於獄中雖見於材料，不宜向小學生渲染。可結合第3頁「想一想」談知所變通。',
  12: '依教育局《積累與感興》〈客至〉第1–3頁：本詩作於761年，杜甫住在成都草堂，很少與人交往。「明府」是唐代對縣令的尊稱；崔明府一說是杜甫母家親戚，一說是舅氏崔頊，兩說並存，不要斷定。「舍」指草堂，讀 shè；「飧」讀 sūn，指熟食，不讀 cān；「舊醅」是不是新釀的酒，「醅」讀 pēi；「肯」是願意；「呼取」的「取」是語助詞，等於「得」。第三、四句「互文見義」：花徑不曾為客掃、蓬門不曾為客開，今天都為崔明府掃徑開門，表示熱烈歡迎。「市遠」「家貧」是坦白說出款待簡樸，既有歉意，也見二人親密無間，不是怠慢客人；「隔籬呼取」鄰翁同飲，寫敦親睦鄰，把氣氛推向高潮。談到飲酒，重點放在待客的熱情與人情味，不要鼓勵學生飲酒。',
  13: '依教育局《積累與感興》〈春曉〉第1–2頁：「春曉」是春天的早晨；「不覺曉」是天亮了都不知道；「啼鳥」是鳥兒的鳴叫，本應說「鳥啼」，為了與「曉」「少」押韻而倒裝；「夜來」是一夜裏；「花落」是花朵被打落。「處處」的「處」讀 chù，不讀 chǔ；「多少」的「少」讀 shǎo；「不覺」的「不」在第二聲「覺」jué 前仍讀 bù。詩人先寫早晨醒來聽到鳥叫，再回想昨夜的風雨聲，是倒敍；「花落知多少」是料想，詩人醒了還沒起來，沒有親眼看見，所以用問句，表現愛惜春花的心情。不要說詩人出門看花或花全部落光。',
  14: '依教育局《積累與感興》〈小池〉第1–2頁：「泉眼」是流出泉水的窟窿；「惜」是憐愛；「細流」是細細流着的泉水；「樹陰」也作「樹蔭」；「晴柔」是明淨柔美；「尖尖角」是剛露出水面、還捲着沒有展開的嫩荷葉，不是荷花花苞；「上頭」是在上面，「頭」讀輕聲 tou。「角」讀 jiǎo，不讀 jué。「惜」「愛」用擬人手法，泉眼像捨不得泉水流走，樹木好像愛着晴光下柔和的水波；「才露」「早……立」寫出小荷剛探出頭、蜻蜓已急不及待站在上面，靜中有動。楊萬里的詩新奇風趣，人稱「誠齋體」。',
  15: '依教育局《積累與感興》〈金縷衣〉第1–2頁：《金縷衣》是樂府曲辭。「莫惜」是不要愛惜；「金縷衣」是用金線編織的華貴衣服，「縷」讀 lǚ；「惜取」是珍惜；「堪」是能夠；「直須」是正應當；「空」是徒然。「少年時」的「少」讀 shào，「折」讀 zhé。金縷衣破舊了還可再做，少年時光一去不返；折花比喻把握美好時光，不是及時行樂。聊天時只介紹杜秋娘是唐代金陵的女詩人，這首詩勸人珍惜少年時光；不談她的婚姻、入宮或身世故事。',
  16: '依教育局《積累與感興》〈楓橋夜泊〉第1–3頁：蘇州別稱姑蘇；寒山寺在蘇州城西楓橋鎮，據說初唐詩僧寒山、拾得在此居住而得名，今寺是晚清重建，寺中有本詩刻碑。「楓橋」據說原名封橋；「夜泊」是夜裏把船停泊在岸邊；「月落」指後半夜；「江楓」是江邊的楓樹；「漁火」是漁船的燈火；「對愁眠」是懷着客愁而睡；「夜半鐘聲」是當時寺院半夜敲鐘的習慣；「客船」指詩人所乘的船。「寺」讀平舌 sì，「霜」「愁」是翹舌音。首句寫所見、所聞、所感，後兩句以鐘聲寫夜靜（以動寫靜），抒發旅途愁思；詩人睡不着的具體原因材料沒有說，只說是離鄉在外的客愁。',
  17: '依教育局《積累與感興》〈石灰吟〉第1–2頁：本詩寫於1414年，于謙當時十六歲，借石灰比喻自己忠誠為國、不怕犧牲。「石灰」指石灰石，燒製後成白色粉末；「千錘萬擊」是無數次錘打敲擊，「錘」讀 chuí；「等閑」是尋常、平常，「閑」通「閒」，讀 xián；「清白」是純潔沒有污點。「不怕」的「不」變讀 bú。前兩句寫開採燒製，「若等閑」把石灰人格化；後兩句「粉骨碎身」「清白」既寫石灰又寫人，是雙關，全詩借物言志。于謙後來被誣陷遇害、明代萬曆年間平反，材料有載；對小學生不渲染遇害經過，重點放在他保衞北京、清正為官的品格。',
  18: '依教育局《積累與感興》〈勸學（節錄）〉第23–25頁：荀子名況，戰國時趙國人，曾三次在齊國擔任祭酒，後在楚國做蘭陵令；韓非、李斯是他的學生。注釋：「風雨興焉」的「興」讀 xīng，是興起；「淵」是深水處；「蛟龍」是傳說中似龍而獨角的動物；「積善成德」是多做好事、養成品德；「蹞步」一作「跬步」，「蹞」讀 kuǐ，跨一次腳為跬、兩次為步；「無以」是沒有辦法；「騏驥」讀 qí jì，是駿馬；「駑馬」的「駑」讀 nú，是跑不快的馬，不是懶馬；「十駕」是拉車十天；「舍」讀 shě，通「捨」，是放棄；「鍥」讀 qiè，「鏤」讀 lòu，都是雕刻；「折」讀 zhé，是斷裂。「騏驥一躍」的「一」變讀 yí。本節以積土、積水、駿馬駑馬、雕刻正反設喻，說明學習要點滴積累、堅持不懈、用心專一；「鍥而不捨」今天常用。',
  19: '依教育局《積累與感興》〈憫農（其二）〉第1–2頁：《憫農》共兩首，這是第二首；「憫農」是同情農民。「鋤禾」是給禾苗鋤草翻土；「飧」讀 sūn，是熟食，這裏指煮好的米飯，不讀 cān；「當」讀 dāng；「誰」讀 shuí；「粒粒皆辛苦」是每顆飯粒都是農民辛苦耕種得來的。「汗」和「飧」遙相呼應，盤中的米飯是農夫的汗珠換來的。勸人尊重農民、愛惜米糧，不要批評學生浪費。另一首是「春種一粒粟，秋收萬顆子。四海無閒田，農夫猶餓死。」',
  20: '依教育局《積累與感興》〈遊子吟〉第1–2頁：孟郊五十歲才當上溧陽縣尉，母親來到溧陽，這首詩是為迎接母親而作；「吟」是古樂府的一種體裁，《遊子吟》是孟郊自製的樂府詩。「遊子」是離家在外遠遊的人；「意」作動詞，表示心想；「寸草」比喻兒女；「三春暉」是春天的陽光，比喻母親的深厚恩情。「臨行密密縫」的「縫」讀 féng，不讀 fèng；「臨行」的「行」讀 xíng；「誰」讀 shuí。母親怕耽誤兒子出門，更怕他遲遲不回來，所以密密地縫；最後兩句用反問，說兒女小草般的孝心難以報答春暉般的母愛。不追問學生的家庭狀況。',
  21: '依教育局《積累與感興》〈贈劉景文〉第1–2頁：本詩是蘇軾1090年初冬在杭州所作；劉景文名季孫，蘇軾任杭州知府時他也在杭州做官，蘇軾稱他為「慷慨奇士」。注釋：「荷盡」的「盡」讀 jìn，不讀 jǐn，是完、沒有了；「荷盡已無擎雨蓋」是枯敗的莖再也撐不起像傘的荷葉，「擎」讀 qíng，是舉；「雨蓋」是擋雨的傘，指荷葉；「菊殘猶有傲霜枝」是菊花凋零，只剩不怕霜打的枝幹；「最是」是最好。「一年」的「一」變讀 yì，「橙」讀 chéng。首兩句是流水對，先寫荷菊衰殘，再揚出「橙黃橘綠」是一年好景；橘樹象徵品格高尚，也有讚美劉景文的意思。季節是秋末初冬，不要說成春天或下雪。',
  22: '依教育局《積累與感興》〈望梅止渴〉：本篇選自劉義慶編的《世說新語．假譎》，劉義慶是南朝宋臨川王，聊天角色是記錄故事的人，不是曹操。注釋：「魏武」即曹操；「行役」是行軍；「失汲道」是找不到通向水源的路，「汲」讀 jí，是取水；「饒子」是果實很多；「乘」讀 chéng，是趁；「得」是能夠；「及」是到達；「前源」是前面有水源的地方。「令」讀 lìng，「解渴」的「解」讀 jiě，「士卒」的「卒」讀 zú。故事寫曹操用前面有梅林的話鼓舞士兵，士兵口中生出唾液，趁着這股勁走到水源。材料賞析說今天可從多角度看：急中生智能鼓舞士氣，但真正解決問題還要找到水源，也不要隨便說謊。',
  23: '依教育局《積累與感興》〈長歌行〉第1–3頁：本詩是漢代樂府民歌，作者佚名；樂府是漢武帝時設置、處理音樂事務的官署，採集民間歌謠製成樂章，後人把這些歌辭叫「樂府詩」「樂府民歌」。「長歌」指長緩的歌聲，「行」是樂曲。注釋：「葵」是冬葵（葵菜），不是向日葵；「朝露」的「朝」讀 zhāo，是早晨；「晞」讀 xī，是曬乾；「陽春」是春天和暖的陽光；「布」通「佈」；「德澤」是恩惠；「焜黃」的「焜」讀 kūn，是枯黃的樣子；「華」同「花」，讀 huā；「百川」是許許多多的河流，中國地勢西高東低，所以河流向東流入海；「徒」是只有、白白地。「少壯」的「少」讀 shào，「不努力」的「不」在第三聲前讀 bù。全詩用比興，由園葵盛衰、河水東流比喻青春易逝，勉勵少壯時努力。聊天角色是唱這首歌的無名歌者，不編造作者姓名。',
  24: '依教育局《積累與感興》〈熟讀精思〉第155–157頁：本文選自《朱子語類》卷十，是朱熹與門人問答的記錄。注釋：「几案」是桌子，「几」讀 jī，不讀 jǐ；「頓放」是擺放；「正」作動詞，使身體端正；「詳緩」是審慎緩慢；「倒」讀 dào，是顛倒；「牽強」是勉強，「強」讀 qiǎng；「暗記」是暗暗記誦；「上口」是熟到能順口而出；「其義自見」的「見」讀 xiàn，是顯現；「嘗」是曾經；「漫浪」是隨便散漫；「急」是急切需要。「數遍」的「數」讀 shù，「讀得」的「得」讀輕聲 de，「仔細」的「仔」讀 zǐ，「不可少一字」的「少」讀 shǎo，「一字」的「一」變讀 yí。文章由外而內：先整頓書桌、端正身體，再字字讀得響亮、多讀熟讀，最後點出讀書三到：心到、眼到、口到，心到最要緊。'
};

function getPoem(poemId, defaultId = 2) {
  const id = poemId === undefined ? defaultId : poemId;
  return Number.isInteger(id) ? poems.find(poem => poem.id === id) || null : null;
}

// 戰國 is a period rather than a dynasty, so it is not followed by 代.
function dynastyLabel(poem) {
  return poem.dynasty.endsWith('國') ? poem.dynasty : `${poem.dynasty}代`;
}

function poemContext(poem) {
  const lines = poem.lines.map(line => `${line.text}${line.punctuation || ''} (${line.pinyin.join(' ')})`);
  return [
    `篇目：《${poem.title}》`,
    // Anonymous works (長歌行: author 漢樂府) name the chat voice instead of an author.
    poem.voice ? `作者：${poem.author}（作者佚名）；聊天角色：${poem.voice.name}` : `作者：${dynastyLabel(poem)}${poem.author}`,
    `作者資料：${poem.authorBio}`,
    `詩意：${poem.description}`,
    `主題：${poem.theme}`,
    ...(teachingNotes[poem.id] ? [`字詞教學參考：${teachingNotes[poem.id]}`] : []),
    ...lines
  ].join('\n');
}

function requestPoemText(res, messages, { field, temperature, timeoutMs, maxTokens, stream=false,providerVersion='poet-report-prompts-20260920' }) {
  const apiKey = process.env.GPT_API_KEY;
  const apiBase = process.env.GPT_API_BASE;
  if (!apiKey || !apiBase) return res.status(500).json({ error: 'GPT API not configured' });
  const model=String(process.env.POET_CHAT_MODEL||'deepseek-flash').trim();
  if(!/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,79}$/.test(model))return res.status(500).json({error:'Invalid GPT model configuration'});
  res.providerMetadata={provider:'deepseek',model,providerVersion};

  let url;
  try {
    url = new URL(apiBase);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw new Error();
  } catch (_) {
    return res.status(500).json({ error: 'Invalid GPT API configuration' });
  }
  const basePath = url.pathname.replace(/\/+$/, '');
  const path = basePath.endsWith('/chat/completions') ? basePath : basePath.endsWith('/v1') ? basePath + '/chat/completions' : basePath + '/v1/chat/completions';
  const streaming=stream===true&&typeof res.chatDelta==='function';
  const payload = JSON.stringify({
    model,
    messages,
    temperature,
    max_tokens: maxTokens,
    stream: streaming,
    thinking: { type: 'disabled' }
  });

  return new Promise((resolve,reject) => {
    let settled = false;
    let apiReq,apiResponse,drainListener;
    let timer;
    const started=performance.now(),signal=res.chatSignal;
    const cleanup=()=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);res.off?.('close',onClose);if(drainListener)res.off?.('drain',drainListener);};
    const abort=()=>{
      if(settled)return;settled=true;cleanup();apiResponse?.destroy();apiReq?.destroy();
      reject(new DOMException('Chat connection closed','AbortError'));
    };
    const onClose=()=>{if(!res.writableEnded)abort();};
    const finish = (status, body) => {
      if (settled) return;
      settled = true;
      cleanup();
      res.chatTimings={...(res.chatTimings||{}),providerTotalMs:Math.round(performance.now()-started)};
      // SSE has already sent HTTP 200; retain the provider's terminal status
      // separately so research records still distinguish timeout from failure.
      res.chatOutcomeStatus=status;
      try{res.status(status).json(body);resolve();}catch(error){reject(error);}
    };
    const failResponse=message=>{finish(502,{error:message});apiResponse?.destroy();apiReq?.destroy();};
    const firstText=()=>{
      if(res.chatTimings?.providerTtfbMs!==undefined)return;
      const elapsed=Math.round(performance.now()-started);res.chatTimings={providerTtfbMs:elapsed};
      if(!res.headersSent)res.setHeader('Server-Timing','ai_ttfb;dur='+elapsed);
    };
    if(signal?.aborted||res.destroyed){abort();return;}
    signal?.addEventListener('abort',abort,{once:true});res.once?.('close',onClose);
    timer = setTimeout(() => {
      finish(504, { error: 'GPT timeout' });
      apiResponse?.destroy();apiReq?.destroy();
    }, timeoutMs);

    try {
      apiReq = https.request({
        hostname: url.hostname,
        port: url.port || 443,
        path,
        method: 'POST',
        agent:providerAgent,
        headers: {
          'Content-Type': 'application/json',
          Accept:streaming?'text/event-stream':'application/json',
          Authorization: 'Bearer ' + apiKey,
          'Content-Length': Buffer.byteLength(payload)
        }
      }, apiRes => {
        apiResponse=apiRes;
        if(settled){apiRes.destroy();return;}
        if(apiRes.statusCode<200||apiRes.statusCode>=300){failResponse('GPT service unavailable');return;}
        const eventStream=streaming&&String(apiRes.headers?.['content-type']||'').toLowerCase().includes('text/event-stream');
        const chunks = [];
        let bytes = 0,reply='',done=false,finishReason=null;
        const parser=eventStream?createSSEParser(data=>{
          if(settled||done)return;
          if(data.trim()==='[DONE]'){done=true;return;}
          const event=JSON.parse(data);if(event.error)throw new Error('Provider error');
          if(typeof event.model==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,79}$/.test(event.model))res.providerMetadata.model=event.model;
          const choice=event.choices?.find(item=>item.index===0)||event.choices?.[0];if(!choice)return;
          if(choice.finish_reason!=null)finishReason=choice.finish_reason;
          if(choice.delta?.content==null)return;
          if(typeof choice.delta.content!=='string')throw new Error('Invalid content');
          let text=choice.delta.content.replace(/\*/g,'');if(!reply)text=text.trimStart();if(!text)return;
          reply+=text;firstText();
          if(res.chatDelta(text)===false&&typeof apiRes.pause==='function'&&typeof res.once==='function'&&!drainListener){
            apiRes.pause();drainListener=()=>{drainListener=null;if(!settled)apiRes.resume();};res.once('drain',drainListener);
          }
        }):null;
        apiRes.on('data', chunk => {
          if (settled) return;
          bytes += chunk.length;
          if (bytes > 512 * 1024) {
            failResponse('GPT response too large');
            return;
          }
          if(parser){try{parser.push(chunk);}catch{failResponse('Invalid GPT stream');}}
          else chunks.push(chunk);
        });
        apiRes.on('end', () => {
          if (settled) return;
          try {
            if(parser){
              parser.finish();
              if((!done&&finishReason!=='stop')||finishReason&&finishReason!=='stop'||!reply.trim())throw new Error('Incomplete stream');
              finish(200,{[field]:reply.trim()});return;
            }
            const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            if(typeof data.model==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,79}$/.test(data.model))res.providerMetadata.model=data.model;
            const content = data.choices?.[0]?.message?.content;
            const text = typeof content === 'string' ? content.replace(/\*/g, '').trim() : '';
            if (!text || data.error || streaming&&data.choices?.[0]?.finish_reason==='length') throw new Error();
            firstText();
            finish(200, { [field]: text });
          } catch (_) {
            finish(502, { error: 'Invalid or empty GPT response' });
          }
        });
        apiRes.on('aborted', () => finish(502, { error: 'GPT response interrupted' }));
        apiRes.on('error', () => finish(502, { error: 'GPT response failed' }));
      });
      apiReq.on('error', () => finish(502, { error: 'GPT request failed' }));
      apiReq.end(payload);
    } catch (_) {
      finish(502, { error: 'GPT request failed' });
      if (apiReq) apiReq.destroy();
    }
  });
}

module.exports = { catalog: poems, getPoem, dynastyLabel, poemContext, requestPoemText };
