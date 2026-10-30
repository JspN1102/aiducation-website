# 憫農（其二） game art (`media/min-nong/game/`)

`poem-games/rice-sweat.mjs` (`mountRiceSweat`, 一滴汗，一粒米) uses these files:

- `grain-v2.webp`, `grain-happy-v2.webp` and `sweat-drop.webp` from this folder.
- The existing bowls `bowl-blue.webp` and `bowl-brown.webp`.
- The stage pictures `media/min-nong/scene-1.webp` to `scene-4.webp`.

`scene-2.webp` has been replaced with a new face close-up (see below). `scene-1`, `scene-3` and `scene-4` are unchanged.

The older `grain.webp`, `grain-happy.webp` and `backdrop.webp` are used only by the old module `rice-bowls.mjs`. They were kept as they were.

## AI-generated art

Licence for every file in this section:
AI-generated project asset (gpt-image-2 via project account), prompt summary, date 2026-10-30. Provider account terms apply; no Creative Commons or public-domain licence asserted.

| File | Size | Bytes | Where it is used |
|---|---|---|---|
| `grain-v2.webp` | 95×240 | 6,782 | The eight rice babies in step 3. You sort them into the 翹舌 bowl or the 平舌 bowl. |
| `grain-happy-v2.webp` | 136×240 | 8,566 | A rice baby after it lands in the right bowl, and the spilled grains in step 4. |
| `sweat-drop.webp` | 137×220 | 14,642 | The three sweat drops on the farmer's face in step 2 (汗滴禾下土). |
| `../scene-2.webp` | 1600×900 | 223,046 | The new close-up of the farmer's face. The camera pushes in from scene-1 to this picture. |

How these were made:

- **Grains.** Made with gpt-image-2 at 1536×1024, high quality. Prompt summary:
  - Two cute rice-grain characters on a flat #00FF00 chroma background.
  - Each one is a single slender polished grain, about 2.2 times as tall as it is wide, translucent pearl white with a faint cream edge and a soft light-grey ink outline.
  - Smooth: no folds, no arms. One calm face and one happy face.
  - Each was cut out with a colour key, trimmed, and saved as WebP.
- **Sweat drop.** Made with gpt-image-2 at 1024×1024, high quality. Prompt summary:
  - One large clear water drop on a flat #FF00FF chroma background.
  - Faint blue-grey tint, a fine ink outline and a white highlight.
  - Cut out with a colour key, trimmed, and saved as WebP.
- **scene-2.webp.** Made with gpt-image-2 at 1536×1024, high quality, with `scene-1.webp` as the reference picture.
  - Prompt summary: the same farmer as scene-1, close-up at midday, in gongbi light-colour painting on cream rice paper.
  - Large glossy sweat beads on his forehead, temples and cheek that small children can see at once.
  - Upscaled to 1600×900 and saved as WebP.
