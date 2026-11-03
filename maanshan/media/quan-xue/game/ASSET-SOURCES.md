# 勸學 game art (`media/quan-xue/game/`)

Used by `poem-games/steady-steps.mjs` (`mountSteadySteps`).

## 2026-10-30 steady-steps.mjs（「功在不舍」重製）用到的 6 張精靈圖

- 生成：gpt-image-2，1536×1024，工筆淡彩米紙風格，純綠 #00FF00 底；提示詞見 C:/tmp/r3/rm-quan-xue 生成記錄（horses / items 兩張整圖）。
- 處理：Python PIL 色鍵摳圖、去綠邊、裁切、縮放，存 WebP q90。
- 授權：AI 生成圖，本項目自用，不主張任何 Creative Commons 授權。

| 文件 | 尺寸 | 字節 | SHA-256 前 12 位 | 內容 |
|---|---|---|---|---|
| steed-leap.webp | 420×292 | 32428 | 27d9709cb3f3 | 騏驥躍起 |
| steed-graze.webp | 380×281 | 39512 | 3e7289894f32 | 騏驥低頭吃草 |
| cart-horse.webp | 440×227 | 41678 | 72568b59e944 | 駑馬拉車（馬頭朝右） |
| soil-basket.webp | 260×179 | 24484 | 34f47aee148e | 一筐土 |
| water-bowl.webp | 260×169 | 17778 | b234eece1e02 | 一碗水 |
| peaches.webp | 240×169 | 12744 | e06360778f7d | 兩個桃子 |


## 2026-11-03 試玩意見重做（成德、跬步、小流匯海）

- 生成：gpt-image-2（C:/tmp/r2/keys/img2.py，1536×1024 high），提示詞存 C:/tmp/r3/redo/qx-people.txt、qx-wood.txt、qx-seal.txt、qx-flow-dry.txt、qx-flow-wet.txt；人物、柴、印章、腳印為純綠底色鍵摳圖（C:/tmp/r3/redo/cutall.py），兩張河流全景直接縮放。
- 授權：AI 生成圖，本項目自用。

| 文件 | 尺寸 | 字節 | SHA-256 前 12 位 | 內容 |
|---|---|---|---|---|
| boy-sad.webp | 267×420 | 32512 | 93a1c3ee3f56 | 第2步：沒水喝、口渴的小男孩 |
| boy-happy.webp | 311×420 | 42324 | 6a2212b0acfa | 第2步：喝到水、笑起來的小男孩 |
| granny-cold.webp | 330×420 | 38560 | d152f8f44bbf | 第2步：冷得發抖的老婆婆 |
| granny-happy.webp | 342×420 | 45296 | 889caed9c2f3 | 第2步：拿到柴、暖和起來的老婆婆 |
| firewood.webp | 300×104 | 16686 | 11eee8081816 | 第2步：一捆柴（禮物） |
| seal-stamp.webp | 145×360 | 17186 | adb90957750b | 第2步：「德」字印章（三件好事做完蓋章） |
| foot-a.webp | 92×200 | 11266 | 891109e01fe5 | 第3步：左腳腳印 |
| foot-b.webp | 91×200 | 10620 | ac37e124f4d1 | 第3步：右腳腳印 |
| flow-dry.webp | 1280×720 | 97686 | 88c1c81ba5eb | 第4步：小溪未匯流的乾河道全景（1280×720） |
| flow-wet.webp | 1280×720 | 114184 | 5f8b5ea00931 | 第4步：小溪匯成大海的全景，按水流進度用遮罩顯出 |
