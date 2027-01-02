# 0004. Delad Studio-motor för Lång etikett (105 × 220 mm)

## Status
Accepted

## Context
Användaren använder även stående `105 × 220 mm` termoetiketter (`840 × 1760 px` vid 203 DPI) på Phomemo D450BT för lådinnehåll, checklistor, skyltar, flyttlådor och importerade PDF-sidor. Standardprofilen i `config.json` (`104 × 54 mm`, Gap `4 mm`) och övriga utskriftslägen får inte ändras.

## Decision
1. **Delad redigeringsmotor (noll duplicering):** Fliken **Lång etikett (105×220)** (`data-mode="LongLabel"`) återanvänder samma `LabelEditor`, egenskapspanel, 270-ikoners modal, lagerpanel, bilddithering, urklipps-klistra-in (`Ctrl+V` / `📋 Klistra in`) och mobil bottom-bar/sheet som **Mallar**. `#panelTemplates` växlar kontext via `data-context="standard" | "long"` och lagrar separata scener, vyer och sparade mallar (`d450bt_long_saved_v1`, `d450bt_long_gap_v1`).
2. **Per-jobb `SIZE` och `GAP`:** Både [server.ps1](../../server.ps1) (`/api/print`, `/api/feed`) och [tspl.js](../../web/tspl.js) stödjer redan dynamiska mått per jobb. När `state.mode === "LongLabel"` skickas `labelWidthMm: 105`, `labelHeightMm: 220`, `gapMm: state.longGapMm` (standard `3 mm`), `widthBytes: 105`, `height: 1760`, `offsetX: 0`, `offsetY: 0` utan att röra `config.json`.
3. **Stående zoom & on-demand PDF-import:** Studion anpassar den stående `840 × 1760 px`-ytan till skärmhöjden (`Fit`) med `−`/`+`-zoom (`25%–150%`) och moiré-fri area-averaging. `+ PDF` laddar `pdf.js` först vid användning och öppnar en sidväljare för flersidiga PDF:er.

## Consequences
- Alla förbättringar i `editor.js` och egenskapspanelen kommer automatiskt båda flikarna till godo.
- Standardstorleken `104 × 54 mm` och `server.ps1` förblir orörda.
- `105 × 220 mm` 1-bitsdata är `184 800 bytes` (~180 KB), vilket går på under 0,2 s över USB och ca 15 s med progressindikator över Bluetooth BLE.
