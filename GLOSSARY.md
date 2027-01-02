# Etikettskrivare

En lokal webbapplikation och utskriftsbrygga för att utforma och skriva ut termiska etiketter på en lokalt ansluten Phomemo D450BT-skrivare över USB i Windows.

## Language

**Skrivare**:
Den anslutna Phomemo D450BT-skrivaren som tar emot färdiga utskriftsjobb — antingen lokalt installerad över USB i Windows (`D450 Printer`) eller direkt ansluten över Bluetooth BLE från mobilen (`D450BT-Z`).
_Avoid_: Skrivarvärd, TCP-skrivare, nätverksskrivare

**Etikettprofil**:
En namngiven kombination av etikettens fysiska bredd, höjd och etikettgap i millimeter (t.ex. `Standard (104 × 54 mm)` eller en storlek från skrivardrivrutinen).
_Avoid_: Pappersformat, mallstorlek, sidformat

**Etikettgap**:
Det fysiska mellanrummet mellan två etiketter på rullen samt eventuell vertikal förskjutning, uttryckt i millimeter.
_Avoid_: Marginal, radavstånd, avstånd

**Rityta**:
Den utskriftsbara pixelarean på etiketten vid 203 DPI (8 punkter per millimeter), beräknad ur vald etikettprofil minus säkerhetsmarginal.
_Avoid_: Canvas, duk, bildruta

**Utskriftsläge**:
En av applikationens sex etikettvyer: **Adress**, **Fritext**, **Bild**, **Mallar**, **Lång etikett (105×220)** eller **Porträtt**.
_Avoid_: Flik, modul, vy

**Lång etikett**:
Utskriftsläge låst till stående `105 × 220 mm` termoetiketter (`840 × 1760 px` vid 203 DPI) som delar **Fri etikettredigerare** med **Mallar**, har eget etikettgap (standard 3 mm), zoombar stående förhandsvisning, PDF-sidimport och separata sparade mallar utan att påverka standardprofilen (`104 × 54 mm`).
_Avoid_: Stor etikett, A5-etikett, separat editor

**AI-porträtt**:
Ett foto som stiliseras till svartvit högkontrastgrafik via Google Gemini API (Pocket Portrait-flödet) och förbereds med kontraststräckning och rastrering för termisk etikettutskrift.
_Avoid_: Filterbild, fotoredigerare

**Etikettmall**:
En fördesignad startlayout (106 inbyggda mallar över 8 kategorier) som laddas in som lösa, flyttbara objekt i **Fri etikettredigerare** och kan stjärnmarkeras eller sparas som egen mall i *Mina mallar*.
_Avoid_: Template, färdig bild, klistermärke

**Fri etikettredigerare**:
Objektbaserad redigerare i utskriftsläget **Mallar** där text, ikoner, illustrationer, ramar, QR-koder och egna bilder kan flyttas, skalas, roteras, centreras, ångras och skrivas ut 1:1 utan markeringsramar.
_Avoid_: Canvas-editor, ritprogram

**Illustration / Motiv**:
En av applikationens 270 inbyggda svartvita grafiksymboler (174 högupplösta 203 DPI-gravyrer + skarpa vektorer för rena symboler som pilar, WiFi, Bluetooth och varning) som väljs via det visuella ikon-galleriet.
_Avoid_: Clipart, emoji, bildfil

**Etikettram**:
Ett flyttbart och skalbart ramobjekt (22 inbyggda ramar, bl.a. apotekarsköld, hexagon, barock, tandat sigill och hänglappar) med ställbar bredd, höjd, tjocklek och marginal.
_Avoid_: Kantlinje, border

**Adressetikett**:
En frakt- eller mottagaretikett med valfri avsändarrad och upp till fyra mottagarrader.
_Avoid_: Fraktsedel, postetikett

**Svärtning**:
Termisk utskriftsintensitet på skalan 1–15 som styr hur mörk utskriften blir.
_Avoid_: Kontrast, bläckstyrka, värme

**Frammatning**:
Kommandot som matar fram exakt en etikett till rivkanten utan att skriva ut något innehåll.
_Avoid_: Pappersmatning, ny sida

**Råutskrift**:
Direkt överföring av TSPL2-kommandon och 1-bits bilddata till skrivaren utan omformatering i drivrutinen.
_Avoid_: Drivrutinsutskrift, GDI-utskrift
