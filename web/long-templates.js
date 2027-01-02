(() => {
  "use strict";

  // Startmallar för utskriftsläget "Lång etikett (105×220)"
  // Fast målupplösning: 840 × 1760 px (105 × 220 mm vid 203 DPI)
  const LONG_W = 840;
  const LONG_H = 1760;

  const LONG_CATEGORIES = [
    "Alla",
    "Mina mallar",
    "Organisering",
    "Checklistor",
    "Skyltar",
    "Hem & Kök"
  ];

  function uid(prefix, idx) {
    return `${prefix}_${idx}_${Math.floor(Math.random() * 10000)}`;
  }

  function txt(x, y, w, h, text, opts = {}) {
    return {
      id: uid("txt", Math.round(y)),
      type: "text",
      x: Math.round(x),
      y: Math.round(y),
      w: Math.round(w),
      h: Math.round(h),
      text,
      font: opts.font || "Montserrat",
      fontSize: opts.fontSize || 48,
      bold: opts.bold !== undefined ? opts.bold : true,
      italic: Boolean(opts.italic),
      underline: Boolean(opts.underline),
      align: opts.align || "center",
      inverted: Boolean(opts.inverted),
      color: opts.color || "#000000"
    };
  }

  function frame(frameId, opts = {}) {
    return {
      id: uid("frm", 0),
      type: "frame",
      x: opts.x ?? 0,
      y: opts.y ?? 0,
      w: opts.w ?? LONG_W,
      h: opts.h ?? LONG_H,
      frameId,
      thickness: opts.thickness ?? 1.2,
      margin: opts.margin ?? 16
    };
  }

  function rect(x, y, w, h, opts = {}) {
    return {
      id: uid("rct", Math.round(y)),
      type: "rect",
      x: Math.round(x),
      y: Math.round(y),
      w: Math.round(w),
      h: Math.round(h),
      fill: opts.fill || "#000000",
      radius: opts.radius || 0
    };
  }

  function icon(iconId, x, y, size, opts = {}) {
    return {
      id: uid("icn", Math.round(y)),
      type: "icon",
      x: Math.round(x),
      y: Math.round(y),
      w: Math.round(size),
      h: Math.round(size),
      iconId,
      color: opts.color || "#000000"
    };
  }

  function qr(text, x, y, size) {
    return {
      id: uid("qr", Math.round(y)),
      type: "qr",
      x: Math.round(x),
      y: Math.round(y),
      w: Math.round(size),
      h: Math.round(size),
      text
    };
  }

  const LONG_TEMPLATES = [
    {
      id: "long-blank",
      name: "Tom etikett",
      desc: "Helt vit yta (105 × 220 mm) – börja från noll",
      category: "Organisering",
      buildScene() {
        return { baseW: LONG_W, baseH: LONG_H, objects: [] };
      }
    },
    {
      id: "long-box-contents",
      name: "Låda / Innehållslista",
      desc: "Stor rubrik, punktlista och QR-kod längst ner",
      category: "Organisering",
      buildScene() {
        return {
          baseW: LONG_W,
          baseH: LONG_H,
          objects: [
            frame("rounded", { thickness: 1.4, margin: 18 }),
            txt(64, 70, 712, 110, "FÖRVARINGSLÅDA #01", { font: "Oswald", fontSize: 64, inverted: true }),
            txt(64, 210, 712, 120, "JULSAKER &\nDEKORATION", { font: "Montserrat", fontSize: 58, bold: true }),
            rect(80, 360, 680, 6, { radius: 3 }),
            txt(76, 405, 688, 860,
              "• Adventsljusstakar & stjärnor\n\n• Julgranskulor & glitter\n\n• Ljusslingor (utomhus + inne)\n\n• Tomtar & juldukar\n\n• Presentpapper & snören\n\n• Extra batterier (AA / AAA)",
              { font: "Arial", fontSize: 38, bold: false, align: "left" }
            ),
            rect(80, 1295, 680, 4, { radius: 2 }),
            qr("LADA-01: Julsaker & dekoration", 280, 1340, 280),
            txt(80, 1635, 680, 60, "Skanna för innehåll · Plats: Förråd", { font: "Arial", fontSize: 28, bold: false })
          ]
        };
      }
    },
    {
      id: "long-checklist",
      name: "Checklista",
      desc: "Rubrik och tydliga rader med kryssrutor",
      category: "Checklistor",
      buildScene() {
        return {
          baseW: LONG_W,
          baseH: LONG_H,
          objects: [
            frame("double", { thickness: 1.3, margin: 18 }),
            icon("check_circle", 345, 70, 150),
            txt(64, 235, 712, 100, "CHECKLISTA", { font: "Bebas Neue", fontSize: 92, bold: true }),
            txt(64, 340, 712, 60, "INNAN AVFÄRD / KONTROLL", { font: "Montserrat", fontSize: 32, bold: true }),
            rect(80, 420, 680, 6, { radius: 3 }),
            txt(76, 465, 688, 1090,
              "☐  Kontrollera fönster & dörrar\n\n☐  Stäng av kaffebryggare & spis\n\n☐  Släck belysning\n\n☐  Lås garage & förråd\n\n☐  Ta med nycklar & laddare\n\n☐  Vattna blommor\n\n☐  Töm sopor\n\n☐  Aktivera larm",
              { font: "Arial", fontSize: 38, bold: false, align: "left" }
            ),
            rect(80, 1580, 680, 4),
            txt(80, 1610, 680, 70, "Datum: ______________   Sign: ________", { font: "Arial", fontSize: 28, bold: false })
          ]
        };
      }
    },
    {
      id: "long-vertical-sign",
      name: "Stående skylt / Instruktion",
      desc: "Stor rubrik, underrubrik, ikon och ram",
      category: "Skyltar",
      buildScene() {
        return {
          baseW: LONG_W,
          baseH: LONG_H,
          objects: [
            frame("thick", { thickness: 1.5, margin: 20 }),
            icon("warning", 295, 110, 250),
            txt(64, 410, 712, 170, "VIKTIG\nINSTRUKTION", { font: "Oswald", fontSize: 82, bold: true }),
            txt(80, 615, 680, 86, "LÄS FÖRE ANVÄNDNING", { font: "Montserrat", fontSize: 38, inverted: true }),
            rect(90, 745, 660, 5),
            txt(80, 795, 680, 620,
              "1. Kontrollera att strömmen är avslagen innan underhåll.\n\n2. Använd alltid godkända tillbehör och etiketter.\n\n3. Ställ tillbaka utrustningen på sin plats efter användning.",
              { font: "Arial", fontSize: 38, bold: false, align: "left" }
            ),
            rect(90, 1465, 660, 4),
            txt(80, 1510, 680, 120, "Vid frågor kontakta:\nGoran", { font: "Montserrat", fontSize: 34, bold: true })
          ]
        };
      }
    },
    {
      id: "long-moving-box",
      name: "Flyttlåda (Rum + Innehåll)",
      desc: "Tydlig rumsbanderoll, innehåll och varsam-symbol",
      category: "Organisering",
      buildScene() {
        return {
          baseW: LONG_W,
          baseH: LONG_H,
          objects: [
            frame("dashed", { thickness: 1.4, margin: 18 }),
            txt(60, 70, 720, 140, "KÖK", { font: "Bebas Neue", fontSize: 120, inverted: true }),
            txt(64, 240, 712, 70, "VÅNING 1 · LÅDA NR: ____", { font: "Montserrat", fontSize: 36, bold: true }),
            rect(70, 330, 700, 6),
            txt(76, 375, 688, 760,
              "INNEHÅLL:\n\n• Tallrikar & skålar\n\n• Vinglas (inslagna i papper)\n\n• Kastruller & stekpannor\n\n• Köksredskap & bestick",
              { font: "Arial", fontSize: 40, bold: false, align: "left" }
            ),
            rect(70, 1185, 700, 6),
            icon("fragile", 160, 1245, 220),
            icon("arrows_up", 460, 1245, 220),
            txt(64, 1520, 712, 130, "BRÄCKLIGT!\nHANTERAS VARSAMT", { font: "Oswald", fontSize: 54, bold: true })
          ]
        };
      }
    },
    {
      id: "long-freezer-list",
      name: "Frys & Skafferi-lista",
      desc: "Översikt för frysbox, hylla eller matlådor",
      category: "Hem & Kök",
      buildScene() {
        return {
          baseW: LONG_W,
          baseH: LONG_H,
          objects: [
            frame("rounded", { thickness: 1.3, margin: 18 }),
            icon("snowflake", 345, 65, 150),
            txt(64, 230, 712, 110, "FRYSLÅDA", { font: "Playfair Display", fontSize: 82, bold: true }),
            txt(64, 345, 712, 60, "INNEHÅLL & INFYSNINGSDATUM", { font: "Montserrat", fontSize: 30, bold: true }),
            rect(76, 425, 688, 5),
            txt(76, 470, 688, 1080,
              "• Köttfärssås (4 port) ........ 2026-01\n\n• Kycklingfilé 1 kg ............ 2026-01\n\n• Kanelbullar .................. 2025-12\n\n• Blåbär (egenplockade) ........ 2025-09\n\n• Bröd / Frallor ............... 2026-01\n\n• Grönsaksbuljong .............. 2025-11\n\n• ___________________________",
              { font: "Consolas", fontSize: 30, bold: false, align: "left" }
            ),
            rect(76, 1575, 688, 4),
            txt(76, 1605, 688, 65, "Hållbarhet i frys (-18 °C): 3–12 månader", { font: "Arial", fontSize: 26, italic: true, bold: false })
          ]
        };
      }
    },
    {
      id: "long-wifi-guest",
      name: "WiFi & Gästinfo",
      desc: "Nätverksnamn, lösenord och stor QR-kod",
      category: "Skyltar",
      buildScene() {
        return {
          baseW: LONG_W,
          baseH: LONG_H,
          objects: [
            frame("double", { thickness: 1.3, margin: 20 }),
            icon("wifi", 320, 90, 200),
            txt(64, 320, 712, 110, "VÄLKOMMEN!", { font: "Montserrat", fontSize: 72, bold: true }),
            txt(64, 435, 712, 60, "ANSLUT TILL VÅRT WIFI", { font: "Montserrat", fontSize: 34, bold: false }),
            rect(90, 525, 660, 5),
            txt(80, 575, 680, 120, "NÄTVERK (SSID)\nHemma-WiFi", { font: "Montserrat", fontSize: 44, bold: true }),
            txt(80, 745, 680, 120, "LÖSENORD\nSommar2026!", { font: "JetBrains Mono", fontSize: 42, bold: true }),
            rect(90, 915, 660, 4),
            qr("WIFI:T:WPA;S:Hemma-WiFi;P:Sommar2026!;;", 210, 980, 420),
            txt(80, 1440, 680, 150, "Rikta mobilkameran mot\nQR-koden för att ansluta direkt", { font: "Arial", fontSize: 34, bold: false })
          ]
        };
      }
    },
    {
      id: "long-workshop-shelf",
      name: "Verktyg / Hyll-etikett",
      desc: "Tydlig kategori, platskod och inventarielista",
      category: "Organisering",
      buildScene() {
        return {
          baseW: LONG_W,
          baseH: LONG_H,
          objects: [
            frame("thick", { thickness: 1.5, margin: 16 }),
            icon("wrench", 335, 70, 170),
            txt(64, 260, 712, 110, "VERKTYG &\nFÄSTELEMENT", { font: "Oswald", fontSize: 66, bold: true }),
            txt(120, 430, 600, 96, "HYLLA A-04", { font: "JetBrains Mono", fontSize: 54, inverted: true }),
            rect(76, 565, 688, 6),
            txt(76, 610, 688, 920,
              "• Träskruv 4×40 / 5×60 mm\n\n• Plugg & gipsankare\n\n• Bits-satser (Torx / PH / PZ)\n\n• Borrsats trä & metall\n\n• Måttband & vattenpass\n\n• Eltejp & buntband",
              { font: "Arial", fontSize: 38, bold: false, align: "left" }
            ),
            rect(76, 1565, 688, 4),
            txt(76, 1595, 688, 70, "GARAGE / VERKSTAD", { font: "Montserrat", fontSize: 32, bold: true })
          ]
        };
      }
    }
  ];

  function getById(id) {
    return LONG_TEMPLATES.find((t) => t.id === id) || LONG_TEMPLATES[0];
  }

  window.LongLabelTemplates = {
    WIDTH: LONG_W,
    HEIGHT: LONG_H,
    WIDTH_MM: 105,
    HEIGHT_MM: 220,
    DEFAULT_GAP_MM: 3,
    CATEGORIES: LONG_CATEGORIES,
    LIST: LONG_TEMPLATES,
    getById
  };
})();
