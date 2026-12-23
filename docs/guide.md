# OpenTile field guide


## 01 / Make a variation
Choose **Procedural → Variations**. Set the tile size to 32 px and choose Industrial steel, Overgrown Mossy and Overgrown Drip. Use the minus button to return to Base. Step forward to see band shift, warp, clusters, drips and the final color pass. Use the 3×3 preview to check for seams. Roll in this panel to change the surface while keeping the map.

![Side-by-side steel and moss surfaces and pass controls](../public/guide/variations.png)
**Using your own sheet?** Set the matching cell size before Import PNG. The sheet must have complete cells without spacing. Use the arrows below large sheets for paging. Select a tile, open Tile rules and click a slot to correct the automatic guesses. Right-click a slot to clear it. Variations → Restore original brings back your source colors. Pixel cleanup → Snap PNG can recover enlarged grids. Review the output before applying.

## 02 / Generate a level
Open **Map**, choose Platformer and click New map. Raise Gap frequency for more jumps. Roll props keeps the terrain. To keep an area while generating, choose More → Lock region and drag over the area. Keep the dimensions unchanged. Save a recipe first because generating replaces unlocked cells.

![Platformer generation controls](../public/guide/map.png)
Switch Generator to **BSP dungeon** for a top-down layout. Try a narrow corridor width and increase loops for more routes. The same sheet can also draw caves or towns.

![Connected rooms drawn with the same frost tiles](../public/guide/dungeon.png)
## 03 / Paint and inspect
Pick a source tile and click or drag on Terrain to stamp it. Use More → Brush for connected terrain. Checkboxes show or hide layers. The cube tool selects a cell without drawing. Change its collision, or add typed attributes for all copies of a tile or one placement.

B Brush or stamp · E Erase · R Rectangle · I Pick · G Grid · H Pan. Right-drag to pan, scroll to zoom and use Fit to recenter. Undo with Ctrl or Command + Z. Add Shift to redo.

## 04 / Add a background
Black is the default. Download [the dusk skyline PNG](../public/guide/dusk.png), then click **+ Background**. PNG, JPEG and WebP images stretch once across the map with nearest-neighbor sampling. Use the map's aspect ratio to avoid distortion. The example is 704 × 304 px for a 44 × 19 grid. Hide the Background layer to compare, or click Remove to return to black.

![Uploaded dusk skyline behind a frost platformer](../public/guide/background.png)
## 05 / Test the route
Click Playtest. Use WASD or arrows, Space to jump, and Esc to edit. Test the gaps yourself. The route check approximates jump bounds. If movement is blocked unexpectedly, inspect the Collision layer.

![Playtest controls in the editor](../public/guide/play.png)
## 06 / Save and export
Save stores one project in this browser. Large images may exceed local storage. For a portable copy use **Export → Recipe**, then Open to restore it. The recipe embeds your imported artwork and background. Check those before sharing.

Terrain PNG and Emissive PNG share the same layout. Add one pixel of extrusion if your engine samples tile edges. Export ZIP includes a level snapshot, the uploaded background if present, a Tiled map, JSON, CSV and Godot and LDtk data. The Godot resource expects tiles.png in the project root. LDtk layer data needs a project-specific importer.

![Download a recipe, matching tile sheets or a ZIP](../public/guide/export.png)
