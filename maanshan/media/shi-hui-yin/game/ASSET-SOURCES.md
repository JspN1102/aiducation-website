# 石灰吟 game art (`media/shi-hui-yin/game/`)

Used only by `poem-games/limestone.mjs` (`mountLimestone`, 千錘煉石灰), which runs on the shared engine `poem-games/chant-trail.mjs`.
The folder holds 4 files, 476,060 bytes in total. Each file is under 120 KB, and every file is loaded by the game as a round's stage picture.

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
| quarry.webp | 1104×736 | 114082 | `249b4b3e0264a4ca` | 第1關 千錘萬擊：深山採石場的巨石、鐵錘和鑿子 |
| kiln.webp | 1104×736 | 119156 | `965c727f42c2ca29` | 第2關 烈火焚燒：燒着烈火的石灰窯 |
| powder.webp | 1200×800 | 120984 | `c6521aaaacff0216` | 第3關 粉骨碎身：雪白的石灰堆、竹篩和木鏟 |
| wall.webp | 1104×736 | 121838 | `6f3d6d12e18597f0` | 第4關 清白人間＋結局：石灰白牆、垂柳、青山 |


## 2026-10-30 重做版：`poem-games/lime-kiln.mjs`（`mountLimeKiln`，石灰的一生）

The new game uses the poem's own four scene pictures (`media/shi-hui-yin/scene-1..4`) as backgrounds. The 14 transparent overlay pictures below sit on top of them. Total: 330,160 bytes.

How they were made (licence and terms as in the section above):
- Generated with gpt-image-2 at 1536×1024 through the project account on 2026-10-30, one request at a time.
- Four 2×2 object sheets on a flat #00FF00 chroma background, with the matching scene picture as the style reference: fine gongbi line, light colour, ink wash, no text and no seals.
- The green was keyed out (green-dominance alpha, despill, 1px erode). Each object was cut out, trimmed and saved as RGBA WebP.
- `grime.webp` was not generated. It was built from `scene-4`: the light, low-saturation wall pixels inside the wall polygon were masked, then a dingy grey wash with noise and streaks was applied. The crop is x 1015–1525, y 60–748 of the 1600×900 scene, scaled ×0.75.

| File | Size (px) | Bytes | SHA-256 (first 16) | Use |
|---|---|---|---|---|
| bellows.webp | 560×135 | 20946 | `5fc6152ba6082e84` | 第2句：木風箱箱身 |
| block.webp | 380×260 | 22686 | `560c3c3b4a6925dc` | 第1句：鑿出來的方石塊，滑出深山 |
| boulder.webp | 560×321 | 43358 | `1e7e9dea78e958c6` | 第1句：深山裏待鑿的大石頭（裂紋由 SVG 疊加） |
| brush.webp | 192×520 | 17200 | `bac013bc81c5575e` | 第4句：刷牆的大刷子 |
| chisel.webp | 64×360 | 6714 | `9e9eaa70ef3ace93` | 第1句：鑿子，頂在石頭上 |
| embers.webp | 320×210 | 20592 | `5d41c3127c311d1c` | 第2句：窯口的炭火底 |
| flame.webp | 242×520 | 40512 | `8dc9fd88a1151327` | 第2句：窯火（兩簇，隨 --heat 變大） |
| grime.webp | 382×516 | 52898 | `60014dff9219186a` | 第4句：灰牆污漬層，由 scene-4 白牆區域加灰色水洗紋理合成，刷過處用 canvas 擦掉 |
| hammer.webp | 440×295 | 16578 | `813971fabf84f8ab` | 第1句：鐵錘，點擊時揮動 |
| lime-powder.webp | 340×154 | 13704 | `68d4afda7076643b` | 第3句：雪白石灰粉，越磨越多 |
| lumps.webp | 320×164 | 17544 | `d624a6b7f839ef54` | 第3句：臼裏的石灰塊，越磨越少 |
| mortar.webp | 440×372 | 41918 | `30981604c5ab094b` | 第3句：石臼 |
| pestle.webp | 82×420 | 9884 | `628e43927b78ff02` | 第3句：木杵，繞石臼畫圈 |
| rod.webp | 440×108 | 5626 | `7ff613e207e10f2b` | 第2句：風箱拉桿（拉動時左右移動） |

When the integrator switches 石灰吟 to `lime-kiln.mjs`, the four files of the old section (quarry/kiln/powder/wall.webp) are no longer used and can be deleted together with `limestone.mjs`.
