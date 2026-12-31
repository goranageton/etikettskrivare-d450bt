# 0003 – Fri etikettredigerare, offline-tillgångar och klientbaserade AI-porträtt

- **Datum:** 2026-12-31
- **Status:** Accepterad

## Bakgrund
Initialt var utskriftsläget **Mallar** ett låst formulär med fasta textfält och ett fåtal systemtypsnitt. Användaren önskade Labelife-liknande frihet på både Windows PC (USB) och Android (Bluetooth BLE PWA): fritt flyttbara/skalbara objekt, rika krydd-, jul- och kalasmallar, 200+ ikoner/illustrationer, moderna typsnitt med Å/Ä/Ö, samt ett integrerat **Porträtt**-läge (baserat på Pocket Portrait) utan backend-server.

## Beslut
1. **Objektbaserad fri redigerare (`web/editor.js`):**
   - Alla 106 mallar i `web/templates.js` konverteras via en lättvikts-inspelare (`buildSceneFromTemplate`) till en scen av redigerbara objekt (`frame`, `rect`, `icon`, `image`, `qr`, `text`).
   - Full stöd för drag/skalning med 8 handtag, magnetisk centrering, snabbknappar (`↔`, `↕`, rotation, spegelvändning, 3D-skugga, delvis/justerbar understrykning), ångra (`Ctrl+Z`), samt helt ren 1-bits utskrift utan markeringar.
   - Mall-galleriet använder `IntersectionObserver` (lazy-rendering) så endast synliga miniatyrer ritas vid flikbyte på mobil.
2. **100 % offline grafik + cachade webbtypsnitt:**
   - 22 ramar + 185 vektorikoner (`web/artwork.js`, `web/icons-extra.js`) och 20 optimerade 320×320 svartvita illustrationer (`web/stickers/*.png`, tillgängliga både i mallar och i ikon-galleriet under *Illustrationer*) pre-cachas av `web/sw.js`.
   - 24 Google Fonts (Latin-Extended med Å/Ä/Ö) + 5 klassiker laddas i `web/index.html`, visas i en visuell typsnittsväljare och cachas cache-first i `web/sw.js`.
3. **Klientbaserat AI-porträttläge (`web/portrait.js`):**
   - Låst till **Nano Banana 2 (Flash)** (`gemini-3.1-flash-image-preview` med fallback `gemini-3.1-flash-image`) direkt från webbläsaren med användarens egen Gemini API-nyckel sparad enbart lokalt i `localStorage` (aldrig i git).
   - 15 inbyggda konststilar med strikt ansiktsbevarande prompt + stöd för egna stilar, kontraststräckning (5–95 %) och termisk gamma-kompensation (0.78) för D450BT.

## Konsekvenser
- **Fördelar:** Appen förblir 100 % statisk (Vercel + lokal `server.ps1`), kräver ingen backend-databas eller servernycklar, fungerar offline som Android PWA och ger identisk 1:1-förhandsvisning mot 203 DPI termisk utskrift.
- **Avvägningar:** Användarens egna sparade mallar, favoriter och API-nyckel lagras per enhet i `localStorage` tills en eventuell framtida JSON-export/import läggs till.
