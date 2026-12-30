---
status: accepted
---

# Rå TSPL2 över Windows-spooler och dynamisk 203 DPI-rityta för Phomemo D450BT

Projektet flyttades från en nätverksansluten TSC TDP-247 (rå TCP/9100) till en hemmaansluten Phomemo D450BT över USB i Windows med stöd för alla etikettstorlekar som skrivaren hanterar. Vi valde att skicka råa TSPL2-paket direkt genom Windows-spoolern (`winspool.drv` med datatyp `RAW`) och beräkna ritytan dynamiskt i 203 DPI (8 punkter/mm, bredd jämn multipel av 8) från den aktiva etikettprofilen, med `104 × 54 mm` (gap `4 mm`) som standard.

## Considered Options

- **Windows GDI / `System.Drawing.Printing`**: Kräver rendering genom drivrutinens grafiklager och stöder inte inbyggda TSPL2-kommandon som `QRCODE`, `BARCODE`, `DENSITY`, `SPEED` och exakt `FORMFEED`.
- **Låst 800×400 px-rityta med skalning**: Skulle förvränga proportioner och ge suddig eller klippt text/streckkod på andra etikettstorlekar (t.ex. stående 4×6" fraktetiketter eller små 57×32 mm-etiketter).
- **Rå `winspool.drv` (RAW) + dynamisk 8 dots/mm-rityta (valt)**: Bevarar exakt 1:1-pixelkontroll, alla befintliga TSPL2-funktioner (inkl. rastrering, QR-kod och Code 128) och låter användaren växla fritt mellan drivrutinens alla förinställda etikettstorlekar samt egen storlek.

## Consequences

- `server.ps1` har inga externa beroenden utan anropar `winspool.drv` via P/Invoke och läser skrivarens registrerade pappersstorlekar från `System.Drawing.Printing.PrinterSettings`.
- Phomemo D450BT:s TSPL2-firmware kräver samma `BITMAP`-struktur som tillverkarens egen Windows-drivrutin (`REFERENCE 0,0`, `OFFSET 0 mm`, `DIRECTION 0,0`, `BITMAP 0,Y,<fullRowBytes>,H,1,` med vitt `0xFF`-utfyllnad i kanterna samt `PRINT Copies,1`); avvikande `X`-offset eller `mode=0` ger vertikal sågtandsförvrängning.
- För att utskrifter av rastrerade bilder ska motsvara förhandsvisningen på skärm används standard-svärtning `6`, `SPEED 5` samt en valbar termisk gammakompensation (`0.72`) som motverkar fysisk punktspridning på termopapper.
- Alla fyra utskriftslägen i `web/app.js` skalar sina koordinater och förhandsvisningar efter den aktiva etikettprofilen, samtidigt som standardprofilen `104 × 54 mm` ger exakt `800 × 400 px` vid offset `16,16` (identiskt med ursprunglig utskrift).
