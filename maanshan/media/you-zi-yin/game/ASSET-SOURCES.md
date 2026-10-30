# 遊子吟「穿針縫衣」遊戲素材來源

模塊：`maanshan/poem-games/needle-thread.mjs`（導出 `mountNeedleThread`、`NEEDLE_THREAD`）。

所有新圖都用內部的 img2.py（gpt-image）生成，畫風統一為工筆淡彩水墨。生成時用純綠（#00FF00）或洋紅（#FF00FF）底，再摳色、裁切，存成 RGBA webp。提示詞和生成回執放在 `C:/tmp/r3/rm-you-zi-yin/p-*.txt` 與 `gen-*.png.receipt.json`。

| 檔案 | 尺寸 | 內容 | 來源 |
|---|---|---|---|
| needle.webp | 76×720 | 古代鋼針，針眼在上 | img2.py，p-needle.txt，綠底摳圖 |
| thread-ball.webp | 220×224 | 線團（遊戲裡用 CSS 濾鏡調成米白色） | img2.py，p-needle.txt 同一張圖的右邊物件 |
| robe.webp | 900×782 | 攤平的少年長衫，交領（右衽）。遊戲裡用 CSS 調淡 | img2.py，p-robe.txt，綠底摳圖 |
| cloth-open.webp | 640×434 | 攤開的包袱布 | img2.py，p-bundle.txt 左邊物件 |
| bundle.webp | 360×381 | 包好的包袱 | img2.py，p-bundle.txt 右邊物件 |
| grass-small.webp | 224×240 | 小草芽 | img2.py，p-grass.txt 左邊物件，洋紅底摳圖 |
| grass-tall.webp | 319×440 | 長高的小草 | img2.py，p-grass.txt 右邊物件 |
| ../scene-2.webp | 16:9 | 重畫的第二幕：媽媽近景縫衣，遊子跪在門口。第二次修圖（p-scene2b.txt）把桌上右邊的藍布去掉 | img2.py 以原 scene-2 為參考，p-scene2.txt 加 p-scene2b.txt；原圖備份在 C:/tmp/r3/rm-you-zi-yin/scene-2.orig.webp |

`stage.webp` 是舊模塊 `stitch-robe.mjs` 的底圖，新遊戲不用它。舊模塊停用後才可以刪。
