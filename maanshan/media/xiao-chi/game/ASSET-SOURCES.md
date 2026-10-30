# 《小池》遊戲素材來源（spring-pond）

| 檔案 | 用途 | 來源 |
|---|---|---|
| spring-dry.webp | 第 1 步：泉水流下前的乾石面，蓋住 scene-1 的細流，拖動時用遮罩逐段露出 | img2.py 生成（以 scene-1 細流區為參考，同畫風補畫乾石），gen/assets.py 裁切羽化 |
| shade.webp | 第 2 步：可拖到水面的樹陰 | 由 scene-2 樹冠區 (1060,10)-(1420,250) 裁切、邊緣羽化，gen/assets.py |
| leaf-tip.webp | 第 3 步：從漣漪中升起的小荷尖角 | 由 scenes-fix 的 xiao-chi_scene-3_final.webp 以 GrabCut 摳出，範圍 (702,645)-(748,829)；與定稿 scene-3/4 的荷尖位置重合 |
| dragonfly-fly.webp | 第 4 步：飛行中的蜻蜓（可拖動） | 由本目錄舊 dragonfly.webp 重新著色翅膀、翅膀透明度 ×0.62，gen/assets.py |

工作檔在 C:/tmp/r3/rm-xiao-chi/gen/。所有素材都在本專案內生成或由本詩場景圖裁切，無外部版權素材。
