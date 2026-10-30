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
