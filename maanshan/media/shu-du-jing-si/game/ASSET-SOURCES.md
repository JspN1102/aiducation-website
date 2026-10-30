# 熟讀精思 game art (`media/shu-du-jing-si/game/`)

Used by `poem-games/study-desk.mjs` (`mountStudyDesk`).

## study-desk.mjs（讀書三到，第三期重做）

Licence: AI-generated project asset (gpt-image-2 via project account), 2026-10-30. Provider account terms apply; no Creative Commons or public-domain licence is asserted.

How they were made:
- desk.webp: gpt-image-2 1536×1024 edit with scene-1.webp as reference, prompt "same room, same girl wiping an empty desk, books / brush / inkstone removed"; cropped to 16:9 so it lines up with scene-1 (1440×810, WebP q62).
- books / brush / inkstone: one gpt-image-2 1536×1024 picture of the three props on a flat green background; butterfly / cricket: one picture of the critters on green. Green keyed out (local keyout.py), each prop cut out, trimmed and saved as transparent WebP.
- Prompts kept in C:/tmp/r3/rm-shu-du-jing-si/p-desk.txt, p-props.txt, p-critters.txt. Rules: gongbi light colour, no text, no seals.

| File | Size (px) | Bytes | SHA-256 (first 16) | Use |
|---|---|---|---|---|
| desk.webp | 1440×810 | 98228 | `c02a5eefb3856344` | study-desk 第1步：空書桌＋小青擦桌（由 scene-1 改畫，與 scene-1 對齊） |
| books.webp | 280×195 | 16318 | `5859c741b74cf5e7` | study-desk 第1步：書冊（可拖） |
| brush.webp | 340×150 | 11508 | `e15509e847906542` | study-desk 第1步：毛筆（可拖） |
| inkstone.webp | 240×172 | 12290 | `6f18178c68b2dec5` | study-desk 第1步：硯台（可拖） |
| butterfly.webp | 200×138 | 14242 | `0f4356bcd8e45879` | study-desk 第5步：蝴蝶（兩隻，一隻鏡像換色） |
| cricket.webp | 220×131 | 10502 | `b02f7f847143ef91` | study-desk 第5步：蟋蟀 |

