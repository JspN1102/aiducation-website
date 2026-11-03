# 《楓橋夜泊》遊戲素材來源（night-bell）

| 檔案 | 用途 | 來源 |
|---|---|---|
| moon-patch.webp | 第 1 步：月亮落下時蓋住 scene-1 的月亮 | 由 scene-1 修補（inpaint）後裁切 |
| crow-glide.webp | 第 1 步：飛過夜空的烏鴉 | img2.py 生成，同畫風，摳圖去背 |
| crow-caw.webp | 第 1 步：停在枝頭啼叫的烏鴉 | img2.py 生成，摳圖去背 |
| fire.webp | 第 2 步：江上漁船點亮的漁火 | img2.py 生成，摳圖去背 |
| lantern.webp | 第 3 步：提着找姑蘇城的燈籠 | img2.py 生成，摳圖去背 |
| bell.webp | 第 4 步：寒山寺的大鐘 | img2.py 生成，摳圖去背 |
| striker.webp | 第 4 步：撞鐘木 | img2.py 生成，摳圖去背 |

工作檔在 C:/tmp/r3/rm-feng-qiao-ye-bo/（gen/、cut/）。全部在本專案內生成或由本詩場景圖修補裁切，無外部版權素材。

## 2026-11-03 第 3 步改成「搖客船出姑蘇城、到寒山寺」（lantern.webp 已不用）

- 生成：gpt-image-2，地圖以 scene-3 作參考圖（提示詞 C:/tmp/r3/redo/nb-map.txt，裁成 16:9）；客船純綠底色鍵摳圖（nb-boat.txt）。

| 文件 | 尺寸 | 字節 | SHA-256 前 12 位 | 內容 |
|---|---|---|---|---|
| suzhou-map.webp | 1280×720 | 118758 | 6ec4cf58cb78 | 第3步：夜裏的蘇州地圖：姑蘇城水門、河、石橋、山上的寒山寺（1280×720 q58；橋洞上的石頭同一張圖用 clip-path 蓋在客船上） |
| boat.webp | 360×158 | 13066 | 7e1ef4795fcc | 第3步：詩人的客船（船頭掛紅燈籠，朝右），沿河拖 |
