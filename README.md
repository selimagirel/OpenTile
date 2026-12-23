

https://github.com/user-attachments/assets/2722daa5-ce90-40ea-9bce-1d920659ae17

<div align="center">

# OpenTile

**Generate a tileset. Build a level. Play it in your browser.**

[Watch the 30-second demo](https://raw.githubusercontent.com/selimagirel/OpenTile/main/docs/OpenTile-showcase.mp4) · [Illustrated guide](docs/guide.md) · [Quick start](#quick-start) · [Export formats](#export-formats)

[![OpenTile editor showing a frost platformer against a pixel skyline](public/guide/background.png)](docs/OpenTile-showcase.mp4)

*Built by [Selim.py](https://x.com/SelimPy) · MIT licensed · Runs locally without an account or API key*

</div>

OpenTile turns a seed or a PNG sheet into editable platformer and top-down maps. Try a new surface without redrawing the level, lock an area before regenerating, or paint the whole map by hand. The editor supports **16, 32, 64 and 128 px** tiles.

## Quick start

With Node.js 22.18 or newer and npm installed, run

```sh
git clone https://github.com/selimagirel/OpenTile.git
cd OpenTile
npm ci
npm run dev
```

Open the address printed by Vite. To deploy on **Vercel**, import the repository as a Vite project. Use `npm run build` and the `dist` output directory. No environment variables are required.

## Your first level

| 1 · Explore variations | 2 · Generate terrain |
| --- | --- |
| [![Material comparison](public/guide/variations.png)](public/guide/variations.png) | [![Procedural platformer](public/guide/map.png)](public/guide/map.png) |
| Open **Variations**, select a theme and step through all five passes. Compare the source tile with the result or check its 3×3 repeat. | Open **Map → Platformer → New map**. Adjust jump height and gaps. Use **Roll props** to change decorations while keeping terrain. |
| **3 · Try a dungeon** | **4 · Playtest and export** |
| [![Top-down rooms](public/guide/dungeon.png)](public/guide/dungeon.png) | [![Export panel](public/guide/export.png)](public/guide/export.png) |
| Switch to **BSP dungeon** to build connected rooms with the same tiles. Explore caves, random walks and town grids. | Choose **Playtest**, move with WASD and jump with Space. Press Esc to edit. Choose **Export → Recipe** to save your work. |

**Bring your own art.** Set the matching tile size before importing a PNG with no gutters. Check inferred corners and edges in **Tile rules**. The background starts black. Try the [sample dusk skyline](public/guide/dusk.png) with **+ Background** on a 44 × 19 map.

**Keep a portable copy.** Save uses one browser storage slot. Recipes embed imported images, including the background. Check the contents before sharing. The [field guide](docs/guide.md) covers painting, shortcuts, collision editing and custom attributes.

## Export formats

| Destination | Files | Notes |
| --- | --- | --- |
| Artwork | `tiles.png`, `props.png`, `emissive.png`, `normal.png` | Optional 1 px edge extrusion |
| Level preview | `level.png`, optional `background.png` and `baked.png` | Baking lighting requires WebGL2 |
| Tiled | `level.tmj` | Keep the referenced atlas beside the map |
| Godot 4 | `tiles.tres`, `godot-terrain.json` | Place `tiles.png` at the project root |
| LDtk | `ldtk-level.json` | Layer data for a custom importer |
| Custom engines | `level.json`, layer CSVs | Collision values are 0 empty, 1 solid, 2 hazard and 3 one-way |
| OpenTile | `opentile.recipe.json` | Reopen with **Open** |

The route check approximates jump limits. Playtest before shipping. Engine exports do not reproduce every preview shader or biome transition.

## Development

Run `npm test` for deterministic generation, connectivity and pixel-role checks. Run `npm run build` for TypeScript validation and a production build.

- [Variation engine](variation.ts) and [atlas renderer](art.ts) handle band shifts, periodic warps, clusters, weathering and constrained swaps.
- [Tile mapping](mapping.ts), [level generation](world.ts) and [rendering](render.ts) handle placement, collision and playtesting.
- [Shaders](shader.ts) and [exporters](export.ts) handle preview effects and engine data.

For bug reports, include the seed, tile size, generator, browser and reproduction steps. Remove private artwork from shared recipes.

## License and credits

Original code is released under the [MIT license](LICENSE). [Sprite Fusion Pixel Snapper](https://github.com/Hugo-Dz/spritefusion-pixel-snapper) runs locally in a worker under its [own MIT license](snap/LICENSE). The [Inter font license](public/inter-LICENSE) is included. Local reference packs are excluded from the release.
