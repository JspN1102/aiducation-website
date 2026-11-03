# 長歌行 game art (`media/chang-ge-xing/game/`)

Used only by `poem-games/morning-dew.mjs` (`mountMorningDew`, 朝露待日晞), which runs on the shared engine `poem-games/chant-trail.mjs`.
The folder holds 5 files, 576,976 bytes in total. Each file is under 120 KB, and every file is loaded by the game as a round's stage picture.

## AI-generated art

Licence for every file: AI-generated project asset (gpt-image-2 via project account), prompt summary, date 2026-10-30. Provider account terms apply; no Creative Commons or public-domain licence is asserted.

How they were made:
- Each was generated with gpt-image-2 at 1536×1024 through the project account, one request at a time, on 2026-10-30.
- Style prompt: fine Chinese gongbi light colour with ink wash on off-white rice paper, soft grey-blue palette, fine line work.
- Rules in every prompt: no text, no inscriptions, no seals, no cartoon and no 3D.
- The first picture used the round-2 客至 scene as its style reference. The later pictures used the first picture of the same poem as their reference.
- Each picture was scaled to 3:2 (1024 to 1200 px wide) and saved as WebP at the highest quality that stays under 120 KB.

| File | Size (px) | Bytes | SHA-256 (first 16) | Use |
|---|---|---|---|---|
| dew.webp | 1024×682 | 114824 | `3bf82b8c35400b75` | 第1關：清晨冬葵掛滿露珠 |
| spring.webp | 1104×736 | 115216 | `f178c7bb59beb4c6` | 第2關：春天的菜園 |
| autumn.webp | 1104×736 | 121404 | `31b51af6e3dd5707` | 第3關：秋天枯黃的冬葵與落葉 |
| rivers.webp | 1200×800 | 111664 | `3703be74126abc37` | 第4關：百川東流入海 |
| youth.webp | 1104×736 | 113868 | `4b5e069153631ea4` | 第5關＋結局：少年清晨窗前讀書 |

## east-river（百川東到海，2026-10-30）

| 檔案 | 尺寸 | 來源 |
|---|---|---|
| dew-round.webp / dew-drop.webp / dew-cluster.webp | 200×188 / 134×200 / 200×139 | gpt-image-2（1536×1024 high，參考 scene-1.webp）生成 props_a.png，洋紅色鍵摳圖 + 去溢色，裁格縮至長邊 200，webp q90 |
| leaf-maple.webp / leaf-elm.webp / leaf-heart.webp | 220×206 / 220×199 / 158×220 | 同一張 props_a.png，長邊 220 |
| crown-gold.webp | 510×450 | 直接取自 scene-3.webp 樹冠區（px 520–1030 × 0–450），羽化多邊形遮罩 |
| crown-green.webp | 510×450 | 同上區塊，HSV 色相把黃葉轉綠；遊戲裏用透明度漸漸褪去，露出原本的黃樹冠 |

場景底圖沿用 ../scene-1.webp 至 ../scene-5.webp，未重畫。舊的 autumn/dew/rivers/spring/youth.webp 仍供 morning-dew.mjs 使用，未刪。


## round3g 新增（2026-11-03，image2 生成，與本詩既有畫風一致）

| 檔案 | 尺寸 | 位元組 | SHA-256 前12 | 內容 |
|---|---|---|---|---|
| rivers-dry.webp | 1280×720 | 100784 | 82c1d778a283 | 第4步：百川河道（未流水），1600 寬全景 |
| rivers-wet.webp | 1280×720 | 101016 | dfefbadb3dd3 | 第4步：同構圖河水流滿入海，按拖動進度用遮罩由西往東顯出 |
