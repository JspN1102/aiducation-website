# 贈劉景文 · 季節盤（season-dial）遊戲素材來源

場景 `../scene-1.webp` … `../scene-4.webp`（1600×900）沿用原有畫面，沒有重畫。
下面的新圖都由 gpt-image-2（image2 工具，quality high）生成，工筆淡彩畫風；提示詞、生成原圖和摳圖腳本都在
`C:/tmp/r3/rm-zeng-liu-jing-wen/`（`gen/p-*.txt` 是提示詞，`gen/*.png` 是原圖，`build_assets.py` / `build2.py` / `build3.py` / `build_rim.py` 是摳圖腳本）。
摳圖方法：先用綠幕生成，再按綠色色鍵去背、去綠邊、裁到內容、縮放，最後存成 webp（q≈88）。

| 檔案 | 尺寸 | 用途 | 來源 |
|---|---|---|---|
| summer.webp | 1080×600 | 第一步、第三步：夏天的荷塘（盤轉到「夏」時疊在 scene-1/3 上） | `p-summer.txt`，以 scene-1 作參考圖重繪成盛夏，裁出左下荷塘部分，右邊和上邊做了淡出；位置是畫面 left 0、top 16.67%、寬 84.375%、高 83.33% |
| leaf.webp | 480×530 | 第一步：前景帶雨珠的荷葉（擎雨蓋），轉到「秋」時收起 | `p-leaf.txt` |
| frost.webp | 256×255 | 第二步：一團霜（可拖動）、壓在菊花上的霜 | `p-frost.txt` |
| bloom.webp / stemmid.webp / stemlow.webp | 357×313 / 289×224 / 230×344 | 第二步：菊枝分三節（花頭、中段、下段），各自繞節點轉，做「壓彎又彈回」 | `p-branch.txt` 生成一整枝，再按節點切成三段（框 599×1443，節點見 season-dial.mjs 註解） |
| orange.webp / tangerine.webp | 240×253 / 240×237 | 第四步：可點亮的橙和橘 | `p-fruit.txt`，一張圖裏左右兩個果子分別摳出 |
| rim.webp | 440×440 | 季節盤的紅木外框（中間透明） | `p-rim.txt`，`build_rim.py` 摳圖 |

沒有用到的生成圖：`gen/ref-pond.png`、`gen/branch1.png`、`gen/branch-keyed.png`、`gen/scene-*.png`（場景的複本）。

舊遊戲 `zeng.mjs` 用的 `stage.webp` 仍然保留，新遊戲不用它。

## 2026-11-02 季節盤四季畫重繪（春、夏；第一輪冬去人）

用戶回饋：第一輪四季都不要人、第二輪四季都有人；第一輪春要有真正的春意（不用假花），第一輪秋刪掉雨，第二輪春和夏太像。
秋、冬原畫保留（第一輪秋 = `../scene-1.webp`，第二輪秋 = `../scene-3.webp`，第二輪冬 = `../scene-4.webp`）。
新圖都由 gpt-image-2（img2.py，images/edits，quality high，1536×864）以原場景作參考圖重繪，提示詞和原圖在 `C:/tmp/sdv/gen/`（`p-*.txt`、`r*-*.png`）。
縮到 1280×720 或 1040×585、webp，每張 ≤120KB；兩張夏圖色彩飽和度降到 0.88，跟原畫的淡彩一致。
原來疊在畫上的 CSS 雨絲、漣漪、前景荷葉（leaf.webp）和半張夏荷塘（summer.webp）已不再使用；檔案先保留。

| 檔案 | 用途 | 參考圖 | 提示詞要點 |
|---|---|---|---|
| season-spring.webp | 第一輪「春」，無人 | scene-1 | 同構圖仲春：嫩綠垂柳、桃花杏花自然開在樹上、燕子、春草野花、清水面幾片小荷錢；無枯荷、無菊、無雨、無人（`p-r1-spring.txt`） |
| season-summer-pond.webp | 第一輪「夏」，無人 | scene-1 | 同構圖盛夏：滿塘高擎的綠荷葉和粉荷花、濃綠樹、強烈夏日陽光、蜻蜓；無雨、無人（`p-r1-summer.txt`） |
| season-winter-empty.webp | 第一輪「冬」，無人 | scene-4 | 原畫不變，只把兩個人去掉，補回石路和樹叢（`p-r1-winter.txt`） |
| season-spring-friends.webp | 第二輪「春」，蘇軾和朋友 | scene-3 | 同上春景，兩人臉、帽、衣、姿勢、位置照原畫（`p-r2-spring.txt`） |
| season-summer-friends.webp | 第二輪「夏」，蘇軾和朋友 | scene-3 | 同上夏景，兩人照原畫（`p-r2-summer.txt`） |

共通風格句：Same delicate Chinese gongbi light-colour ink painting (水墨淡彩) on warm rice paper, fine ink lines, soft muted colours and the same paper tone as the original. No text, no seals, no signature, no frame.
