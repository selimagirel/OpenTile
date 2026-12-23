# OpenTile

A browser-based pixel art tileset generator, map editor and playtest sandbox. Built by [Selim.py](https://x.com/SelimPy). No account, API key or backend required.

[Watch the 30-second demo](docs/OpenTile-showcase.mp4) · [Illustrated guide](docs/guide.md) · [MIT license](LICENSE)

![Frost platformer with an uploaded skyline](public/guide/background.png)

## Start locally

Use Node.js 22.18+ and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Run `npm test` for the generator checks and `npm run build` for TypeScript validation and the production build. Deploy the contents of `dist/` on static hosting or import the repository into Vercel as a Vite project.

## Try the generator

1. Open **Variations** and choose a template, theme and mutation mode. Compare the original and the five-pass result, or inspect a 3×3 repeat.
2. Choose **Map** to generate a platformer, dungeon, cave or town. Paint terrain, stamp props and edit collision cells.
3. Start with black or import a background. [Try the sample skyline](public/guide/dusk.png).
4. Click **Playtest** and use WASD and Space. Press Esc to edit.
5. Choose **Export → Recipe** to save an editable project. Use **Export ZIP** for PNG sheets, a snapshot, Tiled, JSON, CSV, Godot and LDtk layer data.

![Inspect a procedural material](public/guide/variations.png)

## How it works

- `variation.ts` and `art.ts` generate 16, 32, 64 and 128 px tiles using a seeded random stream. Band shifts, periodic warps, clusters, drips and constrained swaps operate on interior pixels.
- `mapping.ts`, `world.ts` and `render.ts` resolve tile roles, generate maps and draw the playable scene. Imported tile roles are estimates. Correct them in Tile rules.
- `shader.ts` handles optional WebGL2 post-processing. `export.ts` writes maps and images. The route solver approximates jump limits. LDtk layer JSON needs an importer and preview shaders are not recreated by game engines.
- Save uses a single browser storage slot. Recipes include imported images. Share only artwork you have permission to redistribute.

![BSP dungeon example](public/guide/dungeon.png)

## Credits

OpenTile's original code is MIT licensed. [Sprite Fusion Pixel Snapper](https://github.com/Hugo-Dz/spritefusion-pixel-snapper) runs in a local worker ([MIT license](snap/LICENSE)). [Inter license](public/inter-LICENSE). Private reference packs and local projects are excluded from this repository.
