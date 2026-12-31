(() => {
  "use strict";

  // Vektorbaserad illustrations- och rammotor för Phomemo D450BT (203 DPI).
  // 14 moderna & klassiska ramar + 37 skarpa klistermärkes-/stämpelillustrationer (Jul, Fest, Present, Kök, Hem, Teknik).

  const FRAMES = [
    { id: "simple",    label: "Enkel modern" },
    { id: "bold",      label: "Tjock poster" },
    { id: "rounded",   label: "Rundad modern" },
    { id: "double",    label: "Dubbel klassisk" },
    { id: "dashed",    label: "Sydd / Streckad" },
    { id: "dotted",    label: "Pärlram / Prickad" },
    { id: "brackets",  label: "Hörnklammer (Minimal)" },
    { id: "scalloped", label: "Vågig (Labelife)" },
    { id: "ticket",    label: "Biljett / Kupong" },
    { id: "stamp",     label: "Frimärke / Tandad" },
    { id: "shadow3d",  label: "Modern 3D-skugga" },
    { id: "ornate",           label: "Dekorhörn (Lyx)" },
    { id: "holiday",          label: "Julstjärnor & snö" },
    { id: "spice_apothecary", label: "Apotekar / Kryddsköld" },
    { id: "spice_hexagon",    label: "Hexagon / Kryddburk" },
    { id: "spice_baroque",    label: "Gourmet / Barockram" },
    { id: "spice_seal",       label: "Sigill / Tandad cirkel" },
    { id: "spice_modern",     label: "Kryddetikett Modern" },
    { id: "gift_tag_h",       label: "Hänglapp (Liggande)" },
    { id: "gift_tag_v",       label: "Hänglapp (Stående)" },
    { id: "vintage_tag_h",    label: "Vintage Hänglapp (Liggande)" },
    { id: "vintage_tag_v",    label: "Vintage Hänglapp (Stående)" },
    { id: "none",             label: "Ingen ram" }
  ];

  const ICONS = [
    // Jul & Vinter
    { id: "santa",       label: "🎅 Glad Tomte",        group: "Jul & Vinter" },
    { id: "snowman",     label: "⛄ Snögubbe",           group: "Jul & Vinter" },
    { id: "reindeer",    label: "🦌 Rudolf / Ren",      group: "Jul & Vinter" },
    { id: "xmastree",    label: "🎄 Julgran",           group: "Jul & Vinter" },
    { id: "gingerbread", label: "🍪 Pepparkaksgubbe",   group: "Jul & Vinter" },
    { id: "stocking",    label: "🧦 Julstrumpa",        group: "Jul & Vinter" },
    { id: "candycane",   label: "🍬 Polkagris",         group: "Jul & Vinter" },
    { id: "wreath",      label: "🎀 Julkrans",          group: "Jul & Vinter" },
    { id: "sleigh",      label: "🛷 Julklappssäck",     group: "Jul & Vinter" },
    { id: "snowflake",     label: "❄️ Snöflinga",           group: "Jul & Högtider", tags: "jul snö snöflinga vinter" },
    { id: "folk_lantern",  label: "🏮 Nordisk Jullykta",    group: "Jul & Högtider", tags: "jul lykta ljus nordisk allmoge" },
    { id: "folk_cocoa",    label: "☕ Varm Choklad",        group: "Jul & Högtider", tags: "jul varm choklad mugg polkagris" },
    { id: "folk_mushroom", label: "🍄 Sagosvamp-stuga",     group: "Jul & Högtider", tags: "jul svamp tomtestuga skog nordisk" },
    { id: "folk_bells",    label: "🔔 Julklockor & Rosett", group: "Jul & Högtider", tags: "jul klockor bjällra rosett hjärta" },
    { id: "folk_candles",     label: "🕯️ Tre Adventsljus",     group: "Jul & Högtider", tags: "jul advent ljus rosett kvist" },
    { id: "folk_bauble",      label: "🔮 Allmoge-julkula",     group: "Jul & Högtider", tags: "jul kula allmoge nordisk pynt" },
    { id: "xmas_mrs_claus",   label: "🤶 Tomtemor",            group: "Jul & Högtider", tags: "jul tomtemor kakor bak" },
    { id: "xmas_elf",         label: "🧝 Tomtenisse",          group: "Jul & Högtider", tags: "jul nisse tomtenisse alv" },
    { id: "xmas_penguin",     label: "🐧 Julpingvin",          group: "Jul & Högtider", tags: "jul pingvin vinter djur skridskor" },
    { id: "xmas_polarbear",   label: "🐻‍❄️ Isbjörn i halsduk",  group: "Jul & Högtider", tags: "jul isbjörn björn vinter halsduk" },
    { id: "xmas_angel",       label: "👼 Julängel",            group: "Jul & Högtider", tags: "jul ängel gloria stjärna" },
    { id: "xmas_nutcracker",  label: "💂 Nötknäppare",         group: "Jul & Högtider", tags: "jul nötknäppare soldat klassisk" },
    { id: "xmas_gingerhouse", label: "🏠 Pepparkakshus",       group: "Jul & Högtider", tags: "jul pepparkakshus hus godis" },
    { id: "xmas_snowglobe",   label: "🔮 Snöglob",             group: "Jul & Högtider", tags: "jul snöglob snö gran kula" },
    { id: "xmas_holly",       label: "🌿 Järnek & Bär",        group: "Jul & Högtider", tags: "jul järnek blad bär mistel" },
    { id: "xmas_sweater",     label: "🧶 Jultröja",            group: "Jul & Högtider", tags: "jul tröja jultröja stickad" },
    { id: "xmas_santahat",    label: "🎅 Tomteluva",           group: "Jul & Högtider", tags: "jul luva tomteluva mössa" },
    { id: "xmas_teddy",       label: "🧸 Julnalle",            group: "Jul & Högtider", tags: "jul nalle björn leksak barn" },
    { id: "xmas_shootingstar",label: "🌠 Stjärnfall",          group: "Jul & Högtider", tags: "jul stjärna stjärnfall komet" },
    { id: "xmas_chimney",     label: "🧱 Skorsten med krans",  group: "Jul & Högtider", tags: "jul skorsten rök krans tomte" },
    { id: "xmas_cookies",     label: "🍪 Kakor & Mjölk",       group: "Jul & Högtider", tags: "jul kakor mjölk fika tomte" },
    { id: "xmas_lights",      label: "💡 Ljusslinga",          group: "Jul & Högtider", tags: "jul ljusslinga lampor belysning" },
    { id: "xmas_poinsettia",  label: "🌺 Julstjärna (Blomma)", group: "Jul & Högtider", tags: "jul blomma julstjärna växt" },
    { id: "xmas_gift_stack",  label: "🎁 Pakethög",            group: "Jul & Högtider", tags: "jul paket julklappar hög present" },
    // Present & Dekor
    { id: "gift",        label: "🎁 Presentpaket",      group: "Present & Dekor" },
    { id: "cake",        label: "🎂 Födelsedagstårta",  group: "Present & Dekor" },
    { id: "balloons",    label: "🎈 Ballonger & fest",  group: "Present & Dekor" },
    { id: "champagne",   label: "🥂 Skål / Champagne",  group: "Present & Dekor" },
    { id: "heart",       label: "❤️ Hjärta",            group: "Present & Dekor" },
    { id: "star",        label: "✨ Stjärnor / Gnista", group: "Present & Dekor" },
    { id: "crown",       label: "👑 Krona / VIP",       group: "Present & Dekor" },
    { id: "envelope",    label: "💌 Kärleksbrev",       group: "Present & Dekor" },
    { id: "flower",      label: "🌸 Botanisk blomma",   group: "Present & Dekor" },
    { id: "coffee",      label: "☕ Kaffekopp / Fika",  group: "Present & Dekor" },
    { id: "paw",         label: "🐾 Husdjur / Tass",    group: "Present & Dekor" },
    { id: "bone",        label: "🦴 Hundben",           group: "Present & Dekor" },
    // Hem, Kök, Frakt & Teknik
    { id: "box",         label: "📦 Låda / Kartong",    group: "Hem & Kök" },
    { id: "house",       label: "🏠 Hus / Hem",         group: "Hem & Kök" },
    { id: "wrench",      label: "🔧 Verktyg",           group: "Hem & Kök" },
    { id: "recycle",     label: "♻️ Återvinning",       group: "Hem & Kök" },
    { id: "leaf",        label: "🌿 Blad / Krydda",     group: "Hem & Kök" },
    { id: "jar",         label: "🫙 Glasburk / Sylt",   group: "Hem & Kök" },
    { id: "chef",        label: "👨‍🍳 Kockmössa",        group: "Hem & Kök" },
    { id: "fragile",     label: "🍷 Bräckligt glas",    group: "Frakt & Teknik" },
    { id: "arrows_up",   label: "⬆️ Denna sida upp",    group: "Frakt & Teknik" },
    { id: "warning",     label: "⚠️ Varning",           group: "Frakt & Teknik" },
    { id: "no_knife",    label: "🚫 Ej kniv",           group: "Frakt & Teknik" },
    { id: "wifi",        label: "📶 WiFi",              group: "Frakt & Teknik" },
    { id: "bolt",        label: "⚡ El / Laddare",       group: "Frakt & Teknik" },
    { id: "server",      label: "🖥️ Server / Nätverk",  group: "Frakt & Teknik" },
    { id: "battery",     label: "🔋 Batteri",           group: "Frakt & Teknik" },
    { id: "tag",         label: "🏷️ Prislapp",          group: "Frakt & Teknik" },
    { id: "user",        label: "👤 Person / Kontakt",  group: "Frakt & Teknik" },
    { id: "none",        label: "— Ingen bild —",       group: "Övrigt" }
  ];

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawMiniStar(ctx, cx, cy, r, color = "#000000") {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.36;
      const a = (i * Math.PI) / 4;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ===== 14 RAMAR =====
  function drawFrame(ctx, frameId, W, H, opts = {}) {
    if (!frameId || frameId === "none") return;
    ctx.save();
    ctx.strokeStyle = "#000000";
    ctx.fillStyle = "#000000";
    const u = Math.min(W, H);
    const tScale = Math.max(0.4, Math.min(3.0, Number(opts.thickness) || 1));
    const extraMargin = Math.max(0, Math.min(60, Number(opts.margin) || 0));
    const m = Math.max(5, Math.round(u * 0.028)) + extraMargin;
    const lw = (base) => Math.max(1, base * tScale);

    switch (frameId) {
      case "simple": {
        ctx.lineWidth = lw(Math.max(2, Math.round(u * 0.008)));
        ctx.strokeRect(m, m, Math.max(8, W - m * 2), Math.max(8, H - m * 2));
        break;
      }
      case "bold": {
        ctx.lineWidth = lw(Math.max(5, Math.round(u * 0.022)));
        ctx.strokeRect(m + 2, m + 2, Math.max(8, W - (m + 2) * 2), Math.max(8, H - (m + 2) * 2));
        break;
      }
      case "rounded": {
        ctx.lineWidth = lw(Math.max(3, Math.round(u * 0.012)));
        roundRect(ctx, m, m, Math.max(8, W - m * 2), Math.max(8, H - m * 2), Math.round(u * 0.09));
        ctx.stroke();
        break;
      }
      case "double": {
        const r = Math.max(8, Math.round(u * 0.055));
        ctx.lineWidth = lw(Math.max(3, Math.round(u * 0.013)));
        roundRect(ctx, m, m, Math.max(16, W - m * 2), Math.max(16, H - m * 2), r);
        ctx.stroke();
        ctx.lineWidth = lw(Math.max(2, Math.round(u * 0.006)));
        roundRect(ctx, m + 9, m + 9, Math.max(8, W - (m + 9) * 2), Math.max(8, H - (m + 9) * 2), Math.max(4, r - 6));
        ctx.stroke();
        break;
      }
      case "dashed": {
        ctx.lineWidth = lw(Math.max(3, Math.round(u * 0.01)));
        ctx.setLineDash([Math.max(10, Math.round(u * 0.038)), Math.max(6, Math.round(u * 0.022))]);
        roundRect(ctx, m + 2, m + 2, Math.max(8, W - (m + 2) * 2), Math.max(8, H - (m + 2) * 2), Math.round(u * 0.06));
        ctx.stroke();
        ctx.setLineDash([]);
        break;
      }
      case "dotted": {
        const step = Math.max(12, Math.round(u * 0.045));
        const r = Math.max(2, u * 0.011 * tScale);
        const pad = m + r + 2;
        for (let x = pad; x <= W - pad; x += step) {
          ctx.beginPath(); ctx.arc(x, pad, r, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x, H - pad, r, 0, Math.PI * 2); ctx.fill();
        }
        for (let y = pad + step; y < H - pad; y += step) {
          ctx.beginPath(); ctx.arc(pad, y, r, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(W - pad, y, r, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case "brackets": {
        const len = Math.max(22, Math.round(u * 0.16));
        ctx.lineWidth = lw(Math.max(4, Math.round(u * 0.016)));
        ctx.lineCap = "square";
        const x1 = m + 4, y1 = m + 4, x2 = W - m - 4, y2 = H - m - 4;
        ctx.beginPath();
        ctx.moveTo(x1, y1 + len); ctx.lineTo(x1, y1); ctx.lineTo(x1 + len, y1);
        ctx.moveTo(x2 - len, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + len);
        ctx.moveTo(x2, y2 - len); ctx.lineTo(x2, y2); ctx.lineTo(x2 - len, y2);
        ctx.moveTo(x1 + len, y2); ctx.lineTo(x1, y2); ctx.lineTo(x1, y2 - len);
        ctx.stroke();
        break;
      }
      case "scalloped": {
        const r = Math.max(9, Math.round(u * 0.036));
        const pad = m + r;
        ctx.lineWidth = lw(Math.max(2.5, Math.round(u * 0.009)));
        const countX = Math.max(4, Math.floor((W - pad * 2) / (r * 2)));
        const stepX = Math.max(8, (W - pad * 2) / countX);
        for (let i = 0; i < countX; i++) {
          const cx = pad + (i + 0.5) * stepX;
          ctx.beginPath(); ctx.arc(cx, pad, stepX * 0.5, Math.PI, 0); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, H - pad, stepX * 0.5, 0, Math.PI); ctx.stroke();
        }
        const countY = Math.max(2, Math.floor((H - pad * 2) / (r * 2)));
        const stepY = Math.max(8, (H - pad * 2) / countY);
        for (let i = 0; i < countY; i++) {
          const cy = pad + (i + 0.5) * stepY;
          ctx.beginPath(); ctx.arc(pad, cy, stepY * 0.5, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
          ctx.beginPath(); ctx.arc(W - pad, cy, stepY * 0.5, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
        }
        break;
      }
      case "ticket": {
        const notch = Math.max(16, Math.round(u * 0.08));
        const x1 = m + 2, y1 = m + 2, x2 = W - m - 2, y2 = H - m - 2;
        ctx.lineWidth = lw(Math.max(3, Math.round(u * 0.012)));
        ctx.beginPath();
        ctx.moveTo(x1 + notch, y1);
        ctx.lineTo(x2 - notch, y1);
        ctx.arc(x2, y1, notch, Math.PI, Math.PI * 0.5, true);
        ctx.lineTo(x2, y2 - notch);
        ctx.arc(x2, y2, notch, -Math.PI * 0.5, Math.PI, true);
        ctx.lineTo(x1 + notch, y2);
        ctx.arc(x1, y2, notch, 0, -Math.PI * 0.5, true);
        ctx.lineTo(x1, y1 + notch);
        ctx.arc(x1, y1, notch, Math.PI * 0.5, 0, true);
        ctx.closePath();
        ctx.stroke();

        ctx.lineWidth = lw(2);
        ctx.setLineDash([7, 6]);
        ctx.strokeRect(x1 + notch * 0.7, y1 + notch * 0.7, Math.max(8, (x2 - x1) - notch * 1.4), Math.max(8, (y2 - y1) - notch * 1.4));
        ctx.setLineDash([]);
        break;
      }
      case "stamp": {
        const x1 = m + 4, y1 = m + 4, x2 = W - m - 4, y2 = H - m - 4;
        ctx.fillStyle = "#000000";
        ctx.fillRect(x1, y1, Math.max(12, x2 - x1), Math.max(12, y2 - y1));
        const holeR = Math.max(4, Math.round(u * 0.022));
        const step = holeR * 3.1;
        const innerOff = holeR * (1.4 + 0.35 * tScale);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x1 + innerOff, y1 + innerOff, Math.max(4, (x2 - x1) - innerOff * 2), Math.max(4, (y2 - y1) - innerOff * 2));
        for (let x = x1 + holeR; x <= x2 - holeR; x += step) {
          ctx.beginPath(); ctx.arc(x, y1, holeR, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x, y2, holeR, 0, Math.PI * 2); ctx.fill();
        }
        for (let y = y1 + step; y < y2 - holeR; y += step) {
          ctx.beginPath(); ctx.arc(x1, y, holeR, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x2, y, holeR, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = lw(2);
        ctx.strokeRect(x1 + innerOff + 4, y1 + innerOff + 4, Math.max(4, (x2 - x1) - (innerOff + 4) * 2), Math.max(4, (y2 - y1) - (innerOff + 4) * 2));
        break;
      }
      case "shadow3d": {
        const off = Math.max(5, Math.round(u * 0.028 * tScale));
        const r = Math.max(8, Math.round(u * 0.04));
        const w = Math.max(12, W - m * 2 - off);
        const h = Math.max(12, H - m * 2 - off);
        ctx.fillStyle = "#000000";
        roundRect(ctx, m + off, m + off, w, h, r);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        roundRect(ctx, m, m, w, h, r);
        ctx.fill();
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = lw(Math.max(4, Math.round(u * 0.014)));
        roundRect(ctx, m, m, w, h, r);
        ctx.stroke();
        break;
      }
      case "ornate": {
        const pad = m + 4;
        ctx.lineWidth = lw(Math.max(3, Math.round(u * 0.01)));
        ctx.strokeRect(pad, pad, Math.max(16, W - pad * 2), Math.max(16, H - pad * 2));
        ctx.lineWidth = lw(2);
        ctx.strokeRect(pad + 8, pad + 8, Math.max(8, W - (pad + 8) * 2), Math.max(8, H - (pad + 8) * 2));
        const cr = Math.max(10, Math.round(u * 0.042));
        [[pad, pad], [W - pad, pad], [pad, H - pad], [W - pad, H - pad]].forEach(([cx, cy]) => {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#000000";
          ctx.beginPath();
          ctx.moveTo(cx, cy - cr * 0.72);
          ctx.lineTo(cx + cr * 0.72, cy);
          ctx.lineTo(cx, cy + cr * 0.72);
          ctx.lineTo(cx - cr * 0.72, cy);
          ctx.closePath();
          ctx.fill();
        });
        break;
      }
      case "holiday": {
        const pad = m + 6;
        ctx.lineWidth = lw(Math.max(3, Math.round(u * 0.01)));
        roundRect(ctx, pad, pad, Math.max(16, W - pad * 2), Math.max(16, H - pad * 2), Math.round(u * 0.06));
        ctx.stroke();
        const starR = Math.max(8, Math.round(u * 0.036));
        [[pad + 4, pad + 4], [W - pad - 4, pad + 4], [pad + 4, H - pad - 4], [W - pad - 4, H - pad - 4]].forEach(([cx, cy]) => {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(cx, cy, starR * 1.15, 0, Math.PI * 2); ctx.fill();
          drawMiniStar(ctx, cx, cy, starR, "#000000");
        });
        const step = Math.max(26, Math.round(u * 0.1));
        for (let x = pad + starR * 3; x < W - pad - starR * 2.5; x += step) {
          drawMiniStar(ctx, x, pad, starR * 0.45, "#000000");
          drawMiniStar(ctx, x, H - pad, starR * 0.45, "#000000");
        }
        break;
      }
      case "spice_apothecary": {
        // Välvd apotekarsköld med dubbel kontur och horisontella skiljelinjer (som klassisk kryddetikett)
        const drawShield = (inset) => {
          const x1 = m + inset;
          const x2 = W - m - inset;
          const y1 = m + inset;
          const y2 = H - m - inset;
          const rw = Math.max(20, x2 - x1);
          const rh = Math.max(20, y2 - y1);
          const archH = Math.round(rh * 0.13);
          const notchX = Math.round(rw * 0.14);
          const notchY = Math.round(rh * 0.22);
          ctx.beginPath();
          ctx.moveTo(x1 + notchX, y1 + archH);
          ctx.quadraticCurveTo(W / 2, y1 - archH * 0.45, x2 - notchX, y1 + archH);
          ctx.quadraticCurveTo(x2, y1 + archH, x2, y1 + notchY);
          ctx.lineTo(x2, y2 - notchY);
          ctx.quadraticCurveTo(x2, y2 - archH, x2 - notchX, y2 - archH);
          ctx.quadraticCurveTo(W / 2, y2 + archH * 0.45, x1 + notchX, y2 - archH);
          ctx.quadraticCurveTo(x1, y2 - archH, x1, y2 - notchY);
          ctx.lineTo(x1, y1 + notchY);
          ctx.quadraticCurveTo(x1, y1 + archH, x1 + notchX, y1 + archH);
          ctx.closePath();
          ctx.stroke();
        };
        ctx.lineWidth = lw(Math.max(4, Math.round(u * 0.014)));
        drawShield(2);
        const gap = Math.max(7, Math.round(u * 0.024));
        ctx.lineWidth = lw(Math.max(1.8, Math.round(u * 0.006)));
        drawShield(gap + 2);
        // Dubbla horisontella linjer runt mittbandet
        const lx1 = m + gap + 8;
        const lx2 = W - m - gap - 8;
        const lyTop = Math.round(H * 0.36);
        const lyBot = Math.round(H * 0.68);
        ctx.lineWidth = lw(Math.max(2, Math.round(u * 0.007)));
        ctx.beginPath();
        ctx.moveTo(lx1, lyTop); ctx.lineTo(lx2, lyTop);
        ctx.moveTo(lx1, lyBot); ctx.lineTo(lx2, lyBot);
        ctx.stroke();
        break;
      }
      case "spice_hexagon": {
        // Bred sexkantig kryddburksram med dubbel kontur
        const drawHex = (inset) => {
          const x1 = m + inset;
          const x2 = W - m - inset;
          const y1 = m + inset;
          const y2 = H - m - inset;
          const cutX = Math.round((x2 - x1) * 0.16);
          const cutY = Math.round((y2 - y1) * 0.24);
          ctx.beginPath();
          ctx.moveTo(W / 2, y1);
          ctx.lineTo(x2 - cutX * 0.25, y1 + cutY);
          ctx.lineTo(x2, H / 2);
          ctx.lineTo(x2 - cutX * 0.25, y2 - cutY);
          ctx.lineTo(W / 2, y2);
          ctx.lineTo(x1 + cutX * 0.25, y2 - cutY);
          ctx.lineTo(x1, H / 2);
          ctx.lineTo(x1 + cutX * 0.25, y1 + cutY);
          ctx.closePath();
          ctx.stroke();
        };
        ctx.lineWidth = lw(Math.max(4, Math.round(u * 0.014)));
        drawHex(2);
        const gap = Math.max(8, Math.round(u * 0.026));
        ctx.lineWidth = lw(Math.max(2, Math.round(u * 0.006)));
        drawHex(gap + 2);
        break;
      }
      case "spice_baroque": {
        // Fransk gourmet-/barockram med inåtsvängda hörn och dubbel linje
        const drawBaroque = (inset) => {
          const x1 = m + inset;
          const x2 = W - m - inset;
          const y1 = m + inset;
          const y2 = H - m - inset;
          const r = Math.max(12, Math.round(Math.min(x2 - x1, y2 - y1) * 0.13));
          const midArch = Math.round(r * 0.38);
          ctx.beginPath();
          ctx.moveTo(x1 + r, y1);
          ctx.quadraticCurveTo(W / 2, y1 - midArch, x2 - r, y1);
          ctx.arc(x2, y1, r, Math.PI, Math.PI * 0.5, true);
          ctx.lineTo(x2, y2 - r);
          ctx.arc(x2, y2, r, Math.PI * 1.5, Math.PI, true);
          ctx.quadraticCurveTo(W / 2, y2 + midArch, x1 + r, y2);
          ctx.arc(x1, y2, r, 0, Math.PI * 1.5, true);
          ctx.lineTo(x1, y1 + r);
          ctx.arc(x1, y1, r, Math.PI * 0.5, 0, true);
          ctx.closePath();
          ctx.stroke();
        };
        ctx.lineWidth = lw(Math.max(4.5, Math.round(u * 0.015)));
        drawBaroque(4);
        const gap = Math.max(8, Math.round(u * 0.025));
        ctx.lineWidth = lw(Math.max(1.8, Math.round(u * 0.006)));
        drawBaroque(gap + 4);
        // Litet dekorativt topp- och bottenornament
        const or = Math.max(5, Math.round(u * 0.018));
        [m + gap + 12, H - m - gap - 12].forEach((oy) => {
          ctx.beginPath();
          ctx.moveTo(W / 2 - or * 2.4, oy);
          ctx.quadraticCurveTo(W / 2 - or, oy - or * 0.9, W / 2, oy);
          ctx.quadraticCurveTo(W / 2 + or, oy + or * 0.9, W / 2 + or * 2.4, oy);
          ctx.stroke();
        });
        break;
      }
      case "spice_seal": {
        // Runt/ovalt tandat sigill – följer både bredd och höjd (1:1 kvadrat ger perfekt cirkel!)
        const cx = W / 2;
        const cy = H / 2;
        const rx = Math.max(24, W / 2 - m - 2);
        const ry = Math.max(24, H / 2 - m - 2);
        const teeth = 48;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const a = (i * Math.PI) / teeth;
          const k = i % 2 === 0 ? 1.0 : 0.92;
          const px = cx + Math.cos(a) * rx * k;
          const py = cy + Math.sin(a) * ry * k;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.lineWidth = lw(Math.max(3, Math.round(u * 0.011)));
        ctx.stroke();
        // Dubbel innerring
        ctx.lineWidth = lw(Math.max(4, Math.round(u * 0.013)));
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = lw(Math.max(1.8, Math.round(u * 0.005)));
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.78, ry * 0.78, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "spice_modern": {
        // Modern minimalistisk kryddram med kraftiga hörnmarkeringar & sidodiamanter
        const pad = m + 3;
        const rw = Math.max(20, W - pad * 2);
        const rh = Math.max(20, H - pad * 2);
        ctx.lineWidth = lw(Math.max(3.5, Math.round(u * 0.012)));
        roundRect(ctx, pad, pad, rw, rh, Math.round(u * 0.03));
        ctx.stroke();
        // Kraftig topp- och bottenlinje
        const barH = Math.max(6, Math.round(u * 0.022 * tScale));
        ctx.fillStyle = "#000000";
        ctx.fillRect(pad + Math.round(rw * 0.12), pad + 6, Math.round(rw * 0.76), barH);
        ctx.fillRect(pad + Math.round(rw * 0.12), H - pad - 6 - barH, Math.round(rw * 0.76), barH);
        // Små romber på vänster & höger sida
        const dr = Math.max(6, Math.round(u * 0.022));
        [pad + 14, W - pad - 14].forEach((dx) => {
          ctx.beginPath();
          ctx.moveTo(dx, H / 2 - dr);
          ctx.lineTo(dx + dr, H / 2);
          ctx.lineTo(dx, H / 2 + dr);
          ctx.lineTo(dx - dr, H / 2);
          ctx.closePath();
          ctx.fill();
        });
        break;
      }
      case "gift_tag_h": {
        // Retro hänglapp (liggande): avfasad svart topp med vit öljett till vänster + snedrandig kant till höger
        const pad = m + 2;
        const x1 = pad;
        const x2 = W - pad;
        const y1 = pad;
        const y2 = H - pad;
        const rw = Math.max(40, x2 - x1);
        const rh = Math.max(40, y2 - y1);
        const cut = Math.round(Math.min(rw * 0.14, rh * 0.28));
        const hdrW = Math.round(rw * 0.24);
        const stripeW = Math.max(14, Math.round(rw * 0.065));

        const traceTag = () => {
          ctx.beginPath();
          ctx.moveTo(x1 + cut, y1);
          ctx.lineTo(x2, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x1 + cut, y2);
          ctx.lineTo(x1, y2 - cut);
          ctx.lineTo(x1, y1 + cut);
          ctx.closePath();
        };

        ctx.save();
        traceTag();
        ctx.clip();

        // Fylld svart vänster-spets
        ctx.fillStyle = "#000000";
        ctx.fillRect(x1, y1, hdrW, rh);

        // Vit öljett-ring med svart hål
        const hx = x1 + Math.round(hdrW * 0.52);
        const hy = Math.round((y1 + y2) / 2);
        const outerR = Math.max(12, Math.round(Math.min(hdrW, rh) * 0.22));
        const innerR = Math.max(5, Math.round(outerR * 0.46));
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(hx, hy, outerR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.arc(hx, hy, innerR, 0, Math.PI * 2);
        ctx.fill();

        // Snedrandig bård längs högerkanten
        ctx.save();
        ctx.beginPath();
        ctx.rect(x2 - stripeW, y1, stripeW, rh);
        ctx.clip();
        ctx.fillStyle = "#000000";
        const st = Math.max(10, Math.round(stripeW * 0.55));
        for (let sy = y1 - stripeW * 2; sy < y2 + stripeW * 2; sy += st * 2) {
          ctx.beginPath();
          ctx.moveTo(x2 - stripeW, sy + stripeW);
          ctx.lineTo(x2, sy);
          ctx.lineTo(x2, sy + st);
          ctx.lineTo(x2 - stripeW, sy + stripeW + st);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        ctx.restore();

        // Skarp ytterkontur
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = lw(Math.max(3, Math.round(u * 0.011)));
        traceTag();
        ctx.stroke();
        break;
      }
      case "gift_tag_v": {
        // Retro hänglapp (stående): avfasad svart topp med öljett upptill + snedrandig kant nedtill
        const pad = m + 2;
        const x1 = pad;
        const x2 = W - pad;
        const y1 = pad;
        const y2 = H - pad;
        const rw = Math.max(40, x2 - x1);
        const rh = Math.max(40, y2 - y1);
        const cut = Math.round(Math.min(rw * 0.24, rh * 0.16));
        const hdrH = Math.round(rh * 0.27);
        const stripeH = Math.max(12, Math.round(rh * 0.085));

        const traceTag = () => {
          ctx.beginPath();
          ctx.moveTo(x1 + cut, y1);
          ctx.lineTo(x2 - cut, y1);
          ctx.lineTo(x2, y1 + cut);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x1, y2);
          ctx.lineTo(x1, y1 + cut);
          ctx.closePath();
        };

        ctx.save();
        traceTag();
        ctx.clip();

        ctx.fillStyle = "#000000";
        ctx.fillRect(x1, y1, rw, hdrH);

        const hx = Math.round((x1 + x2) / 2);
        const hy = y1 + Math.round(hdrH * 0.52);
        const outerR = Math.max(10, Math.round(Math.min(rw, hdrH) * 0.28));
        const innerR = Math.max(4, Math.round(outerR * 0.46));
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(hx, hy, outerR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.arc(hx, hy, innerR, 0, Math.PI * 2);
        ctx.fill();

        // Snedrandig bård längst ner
        ctx.save();
        ctx.beginPath();
        ctx.rect(x1, y2 - stripeH, rw, stripeH);
        ctx.clip();
        ctx.fillStyle = "#000000";
        const st = Math.max(10, Math.round(stripeH * 0.65));
        for (let sx = x1 - stripeH * 2; sx < x2 + stripeH * 2; sx += st * 2) {
          ctx.beginPath();
          ctx.moveTo(sx, y2);
          ctx.lineTo(sx + stripeH, y2 - stripeH);
          ctx.lineTo(sx + stripeH + st, y2 - stripeH);
          ctx.lineTo(sx + st, y2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        ctx.restore();

        ctx.strokeStyle = "#000000";
        ctx.lineWidth = lw(Math.max(3, Math.round(u * 0.011)));
        traceTag();
        ctx.stroke();
        break;
      }
      case "vintage_tag_h": {
        const pad = m + 3;
        const x1 = pad, x2 = W - pad, y1 = pad, y2 = H - pad;
        const rw = Math.max(40, x2 - x1), rh = Math.max(40, y2 - y1);
        const cut = Math.round(Math.min(rw * 0.12, rh * 0.24));
        const traceVintage = (inset) => {
          const ix1 = x1 + inset, ix2 = x2 - inset, iy1 = y1 + inset, iy2 = y2 - inset;
          const icut = Math.max(6, cut - Math.round(inset * 0.5));
          ctx.beginPath();
          ctx.moveTo(ix1 + icut, iy1); ctx.lineTo(ix2, iy1); ctx.lineTo(ix2, iy2);
          ctx.lineTo(ix1 + icut, iy2); ctx.lineTo(ix1, iy2 - icut); ctx.lineTo(ix1, iy1 + icut);
          ctx.closePath(); ctx.stroke();
        };
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = lw(Math.max(2.5, Math.round(u * 0.008)));
        traceVintage(0);
        ctx.lineWidth = lw(Math.max(1.2, Math.round(u * 0.004)));
        traceVintage(Math.max(6, Math.round(u * 0.018)));
        const hx = x1 + Math.round(cut * 0.62), hy = Math.round((y1 + y2) / 2);
        const rOut = Math.max(9, Math.round(rh * 0.065)), rIn = Math.max(4, Math.round(rOut * 0.5));
        ctx.lineWidth = lw(Math.max(2.5, Math.round(u * 0.009)));
        ctx.beginPath(); ctx.arc(hx, hy, rOut, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#000000";
        ctx.beginPath(); ctx.arc(hx, hy, rIn, 0, Math.PI * 2); ctx.fill();
        const sr = Math.max(5, Math.round(u * 0.022));
        drawMiniStar(ctx, x2 - sr * 3.2, y1 + sr * 3.0, sr, "#000000");
        drawMiniStar(ctx, x2 - sr * 3.2, y2 - sr * 3.0, sr * 0.8, "#000000");
        drawMiniStar(ctx, x1 + cut + sr * 1.4, y1 + sr * 2.8, sr * 0.7, "#000000");
        drawMiniStar(ctx, x1 + cut + sr * 1.4, y2 - sr * 2.8, sr * 0.7, "#000000");
        break;
      }
      case "vintage_tag_v": {
        const pad = m + 3;
        const x1 = pad, x2 = W - pad, y1 = pad, y2 = H - pad;
        const rw = Math.max(40, x2 - x1), rh = Math.max(40, y2 - y1);
        const cut = Math.round(Math.min(rw * 0.22, rh * 0.14));
        const traceVintage = (inset) => {
          const ix1 = x1 + inset, ix2 = x2 - inset, iy1 = y1 + inset, iy2 = y2 - inset;
          const icut = Math.max(6, cut - Math.round(inset * 0.5));
          ctx.beginPath();
          ctx.moveTo(ix1 + icut, iy1); ctx.lineTo(ix2 - icut, iy1); ctx.lineTo(ix2, iy1 + icut);
          ctx.lineTo(ix2, iy2); ctx.lineTo(ix1, iy2); ctx.lineTo(ix1, iy1 + icut);
          ctx.closePath(); ctx.stroke();
        };
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = lw(Math.max(2.5, Math.round(u * 0.008)));
        traceVintage(0);
        ctx.lineWidth = lw(Math.max(1.2, Math.round(u * 0.004)));
        traceVintage(Math.max(6, Math.round(u * 0.018)));
        const hx = Math.round((x1 + x2) / 2), hy = y1 + Math.round(cut * 0.65);
        const rOut = Math.max(9, Math.round(rw * 0.065)), rIn = Math.max(4, Math.round(rOut * 0.5));
        ctx.lineWidth = lw(Math.max(2.5, Math.round(u * 0.009)));
        ctx.beginPath(); ctx.arc(hx, hy, rOut, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#000000";
        ctx.beginPath(); ctx.arc(hx, hy, rIn, 0, Math.PI * 2); ctx.fill();
        const sr = Math.max(5, Math.round(u * 0.022));
        drawMiniStar(ctx, x1 + sr * 3.0, y2 - sr * 3.0, sr * 0.8, "#000000");
        drawMiniStar(ctx, x2 - sr * 3.0, y2 - sr * 3.0, sr * 0.8, "#000000");
        break;
      }
      default:
        break;
    }
    ctx.restore();
  }

  // ===== 37 SKARPA VEKTORILLUSTRATIONER (203 DPI klistermärkes-/stämpelstil) =====
  function drawIcon(ctx, name, x, y, s, color = "#000000") {
    if (!name || name === "none") return;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const inv = color === "#ffffff" ? "#000000" : "#ffffff";
    const lw = Math.max(2, s * 0.055);
    ctx.lineWidth = lw;

    switch (name) {
      // ---------- JUL & VINTER ----------
      case "santa": {
        // Tomteluva (fylld med vit kant & boll)
        ctx.beginPath();
        ctx.moveTo(s * 0.2, s * 0.38);
        ctx.quadraticCurveTo(s * 0.48, s * 0.02, s * 0.84, s * 0.22);
        ctx.quadraticCurveTo(s * 0.68, s * 0.28, s * 0.78, s * 0.38);
        ctx.closePath();
        ctx.fill();
        // Vit boll på luvan
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.85, s * 0.24, s * 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Vit luvkant
        roundRect(ctx, s * 0.16, s * 0.33, s * 0.66, s * 0.11, s * 0.055);
        ctx.fill(); ctx.stroke();
        // Ansikte
        ctx.beginPath(); ctx.arc(s * 0.49, s * 0.56, s * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Stort fluffigt skägg
        ctx.beginPath();
        ctx.moveTo(s * 0.22, s * 0.58);
        ctx.quadraticCurveTo(s * 0.18, s * 0.88, s * 0.49, s * 0.94);
        ctx.quadraticCurveTo(s * 0.80, s * 0.88, s * 0.76, s * 0.58);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Ögon & glad näsa
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.40, s * 0.52, s * 0.036, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.58, s * 0.52, s * 0.036, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.49, s * 0.59, s * 0.05, 0, Math.PI * 2); ctx.fill();
        // Mustasch
        ctx.beginPath();
        ctx.moveTo(s * 0.49, s * 0.64);
        ctx.quadraticCurveTo(s * 0.35, s * 0.62, s * 0.28, s * 0.70);
        ctx.moveTo(s * 0.49, s * 0.64);
        ctx.quadraticCurveTo(s * 0.63, s * 0.62, s * 0.70, s * 0.70);
        ctx.stroke();
        // Leende mun
        ctx.beginPath();
        ctx.arc(s * 0.49, s * 0.72, s * 0.06, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        break;
      }
      case "snowman": {
        // Kvistarmar
        ctx.beginPath();
        ctx.moveTo(s * 0.26, s * 0.60); ctx.lineTo(s * 0.08, s * 0.48);
        ctx.moveTo(s * 0.15, s * 0.53); ctx.lineTo(s * 0.13, s * 0.42);
        ctx.moveTo(s * 0.74, s * 0.60); ctx.lineTo(s * 0.92, s * 0.48);
        ctx.moveTo(s * 0.85, s * 0.53); ctx.lineTo(s * 0.87, s * 0.42);
        ctx.stroke();
        // Kropp & huvud
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.72, s * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.40, s * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Hög hatt
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.28, s * 0.22, s * 0.44, s * 0.055);
        ctx.fillRect(s * 0.35, s * 0.06, s * 0.30, s * 0.17);
        // Halsduk
        ctx.fillRect(s * 0.34, s * 0.52, s * 0.32, s * 0.065);
        ctx.fillRect(s * 0.56, s * 0.57, s * 0.09, s * 0.15);
        // Ögon, morotsnäsa & knappar
        ctx.beginPath(); ctx.arc(s * 0.44, s * 0.37, s * 0.028, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.56, s * 0.37, s * 0.028, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(s * 0.50, s * 0.41); ctx.lineTo(s * 0.68, s * 0.44); ctx.lineTo(s * 0.50, s * 0.46);
        ctx.closePath(); ctx.fill();
        [0.65, 0.74, 0.83].forEach((ky) => {
          ctx.beginPath(); ctx.arc(s * 0.5, s * ky, s * 0.028, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case "reindeer": {
        // Horn (stora grenar!)
        ctx.lineWidth = Math.max(2.5, s * 0.06);
        ctx.beginPath();
        // Vänster horn
        ctx.moveTo(s * 0.36, s * 0.40); ctx.lineTo(s * 0.20, s * 0.10);
        ctx.moveTo(s * 0.28, s * 0.25); ctx.lineTo(s * 0.14, s * 0.26);
        ctx.moveTo(s * 0.24, s * 0.18); ctx.lineTo(s * 0.34, s * 0.12);
        // Höger horn
        ctx.moveTo(s * 0.64, s * 0.40); ctx.lineTo(s * 0.80, s * 0.10);
        ctx.moveTo(s * 0.72, s * 0.25); ctx.lineTo(s * 0.86, s * 0.26);
        ctx.moveTo(s * 0.76, s * 0.18); ctx.lineTo(s * 0.66, s * 0.12);
        ctx.stroke();
        // Öron
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.ellipse(s * 0.22, s * 0.48, s * 0.11, s * 0.06, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(s * 0.78, s * 0.48, s * 0.11, s * 0.06, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Huvud
        ctx.beginPath(); ctx.ellipse(s * 0.50, s * 0.62, s * 0.26, s * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Ögon
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.40, s * 0.54, s * 0.036, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.60, s * 0.54, s * 0.036, 0, Math.PI * 2); ctx.fill();
        // Stor Rudolf-nos med vit glansprick
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.70, s * 0.10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.46, s * 0.66, s * 0.026, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "xmastree": {
        // Toppstjärna
        drawMiniStar(ctx, s * 0.5, s * 0.12, s * 0.10, color);
        // 3 granlager
        ctx.fillStyle = color;
        const tri = (topY, botY, halfW) => {
          ctx.beginPath();
          ctx.moveTo(s * 0.5, s * topY);
          ctx.lineTo(s * (0.5 + halfW), s * botY);
          ctx.lineTo(s * (0.5 - halfW), s * botY);
          ctx.closePath();
          ctx.fill();
        };
        tri(0.18, 0.44, 0.22);
        tri(0.34, 0.64, 0.30);
        tri(0.52, 0.82, 0.38);
        // Stam
        ctx.fillRect(s * 0.43, s * 0.82, s * 0.14, s * 0.12);
        // Vita julkulor
        ctx.fillStyle = inv;
        [[0.46, 0.36], [0.56, 0.52], [0.40, 0.58], [0.52, 0.72], [0.34, 0.75], [0.66, 0.74]].forEach(([bx, by]) => {
          ctx.beginPath(); ctx.arc(s * bx, s * by, s * 0.036, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case "gingerbread": {
        ctx.fillStyle = color;
        // Huvud
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.24, s * 0.16, 0, Math.PI * 2); ctx.fill();
        // Kropp
        roundRect(ctx, s * 0.34, s * 0.37, s * 0.32, s * 0.34, s * 0.10); ctx.fill();
        // Armar
        roundRect(ctx, s * 0.14, s * 0.40, s * 0.72, s * 0.12, s * 0.06); ctx.fill();
        // Ben
        roundRect(ctx, s * 0.34, s * 0.64, s * 0.13, s * 0.28, s * 0.06); ctx.fill();
        roundRect(ctx, s * 0.53, s * 0.64, s * 0.13, s * 0.28, s * 0.06); ctx.fill();
        // Vita kristyrdetaljer
        ctx.fillStyle = inv;
        ctx.strokeStyle = inv;
        ctx.lineWidth = Math.max(2, s * 0.035);
        ctx.beginPath(); ctx.arc(s * 0.44, s * 0.21, s * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.56, s * 0.21, s * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.26, s * 0.06, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        // Knappar
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.50, s * 0.032, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.61, s * 0.032, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "stocking": {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.34, s * 0.26);
        ctx.lineTo(s * 0.66, s * 0.26);
        ctx.lineTo(s * 0.66, s * 0.62);
        ctx.quadraticCurveTo(s * 0.66, s * 0.84, s * 0.46, s * 0.88);
        ctx.lineTo(s * 0.28, s * 0.88);
        ctx.arc(s * 0.28, s * 0.74, s * 0.14, Math.PI * 0.5, Math.PI * 1.5);
        ctx.lineTo(s * 0.34, s * 0.60);
        ctx.closePath();
        ctx.fill();
        // Vit fluffig mudd
        ctx.fillStyle = inv;
        roundRect(ctx, s * 0.28, s * 0.12, s * 0.44, s * 0.17, s * 0.07);
        ctx.fill(); ctx.stroke();
        // Vit hälprick
        ctx.beginPath(); ctx.arc(s * 0.56, s * 0.74, s * 0.06, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "candycane": {
        ctx.lineWidth = Math.max(4, s * 0.13);
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.arc(s * 0.46, s * 0.30, s * 0.18, Math.PI, 0);
        ctx.lineTo(s * 0.64, s * 0.86);
        ctx.stroke();
        ctx.lineWidth = Math.max(2, s * 0.06);
        ctx.strokeStyle = inv;
        ctx.setLineDash([s * 0.08, s * 0.09]);
        ctx.beginPath();
        ctx.arc(s * 0.46, s * 0.30, s * 0.18, Math.PI, 0);
        ctx.lineTo(s * 0.64, s * 0.86);
        ctx.stroke();
        ctx.setLineDash([]);
        break;
      }
      case "wreath": {
        const cx = s * 0.5, cy = s * 0.52, r = s * 0.30;
        ctx.lineWidth = Math.max(5, s * 0.12);
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        // Vita bär runt kransen
        ctx.fillStyle = inv;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s * 0.03, 0, Math.PI * 2); ctx.fill();
        }
        // Rosett upptill
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(s * 0.38, s * 0.20, s * 0.11, s * 0.07, -0.3, 0, Math.PI * 2);
        ctx.ellipse(s * 0.62, s * 0.20, s * 0.11, s * 0.07, 0.3, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "sleigh": {
        // Julklappssäck
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.34, s * 0.24);
        ctx.lineTo(s * 0.66, s * 0.24);
        ctx.quadraticCurveTo(s * 0.88, s * 0.56, s * 0.78, s * 0.86);
        ctx.quadraticCurveTo(s * 0.50, s * 0.94, s * 0.22, s * 0.86);
        ctx.quadraticCurveTo(s * 0.12, s * 0.56, s * 0.34, s * 0.24);
        ctx.closePath();
        ctx.fill();
        // Knytband & topp
        ctx.beginPath();
        ctx.moveTo(s * 0.32, s * 0.10); ctx.lineTo(s * 0.50, s * 0.24); ctx.lineTo(s * 0.68, s * 0.10);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = inv;
        ctx.fillRect(s * 0.33, s * 0.24, s * 0.34, s * 0.06);
        drawMiniStar(ctx, s * 0.50, s * 0.58, s * 0.14, inv);
        break;
      }
      case "snowflake": {
        const cx = s * 0.5, cy = s * 0.5, r = s * 0.40;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          const bx = cx + Math.cos(a) * r * 0.62;
          const by = cy + Math.sin(a) * r * 0.62;
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a + 0.7) * r * 0.28, by + Math.sin(a + 0.7) * r * 0.28);
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a - 0.7) * r * 0.28, by + Math.sin(a - 0.7) * r * 0.28);
          ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(cx, cy, s * 0.06, 0, Math.PI * 2); ctx.fill();
        break;
      }

      // ---------- PRESENT, FEST & MODERN LIVSSTIL ----------
      case "cake": {
        // Fat
        ctx.fillRect(s * 0.10, s * 0.84, s * 0.80, s * 0.06);
        // Undervåning
        ctx.fillStyle = inv;
        roundRect(ctx, s * 0.16, s * 0.56, s * 0.68, s * 0.28, s * 0.04); ctx.fill(); ctx.stroke();
        // Övervåning
        roundRect(ctx, s * 0.26, s * 0.34, s * 0.48, s * 0.22, s * 0.04); ctx.fill(); ctx.stroke();
        // Glasyr-vågor
        ctx.beginPath();
        ctx.moveTo(s * 0.26, s * 0.44);
        ctx.quadraticCurveTo(s * 0.38, s * 0.52, s * 0.50, s * 0.44);
        ctx.quadraticCurveTo(s * 0.62, s * 0.52, s * 0.74, s * 0.44);
        ctx.stroke();
        // 3 ljus + lågor
        ctx.fillStyle = color;
        [0.36, 0.50, 0.64].forEach((lx) => {
          ctx.fillRect(s * (lx - 0.025), s * 0.20, s * 0.05, s * 0.14);
          ctx.beginPath();
          ctx.ellipse(s * lx, s * 0.13, s * 0.032, s * 0.05, 0, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case "balloons": {
        // Snören
        ctx.beginPath();
        ctx.moveTo(s * 0.32, s * 0.56); ctx.quadraticCurveTo(s * 0.38, s * 0.74, s * 0.48, s * 0.92);
        ctx.moveTo(s * 0.68, s * 0.58); ctx.quadraticCurveTo(s * 0.62, s * 0.76, s * 0.52, s * 0.92);
        ctx.moveTo(s * 0.50, s * 0.48); ctx.lineTo(s * 0.50, s * 0.92);
        ctx.stroke();
        // 3 ballonger
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.ellipse(s * 0.30, s * 0.38, s * 0.16, s * 0.20, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(s * 0.70, s * 0.40, s * 0.16, s * 0.20, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.ellipse(s * 0.50, s * 0.28, s * 0.17, s * 0.21, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.44, s * 0.22, s * 0.032, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "champagne": {
        const drawGlass = (tilt, ox) => {
          ctx.save();
          ctx.translate(s * ox, s * 0.55);
          ctx.rotate(tilt);
          ctx.beginPath();
          ctx.moveTo(-s * 0.10, -s * 0.34);
          ctx.lineTo(s * 0.10, -s * 0.34);
          ctx.lineTo(s * 0.07, -s * 0.02);
          ctx.quadraticCurveTo(0, s * 0.05, -s * 0.07, -s * 0.02);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, s * 0.02); ctx.lineTo(0, s * 0.30);
          ctx.moveTo(-s * 0.10, s * 0.30); ctx.lineTo(s * 0.10, s * 0.30);
          ctx.stroke();
          ctx.restore();
        };
        drawGlass(-0.22, 0.34);
        drawGlass(0.22, 0.66);
        drawMiniStar(ctx, s * 0.50, s * 0.14, s * 0.09, color);
        break;
      }
      case "coffee": {
        // Ånga
        ctx.beginPath();
        [0.34, 0.50, 0.64].forEach((sx) => {
          ctx.moveTo(s * sx, s * 0.28);
          ctx.quadraticCurveTo(s * (sx - 0.04), s * 0.20, s * sx, s * 0.12);
        });
        ctx.stroke();
        // Kopp
        ctx.fillStyle = color;
        roundRect(ctx, s * 0.18, s * 0.36, s * 0.52, s * 0.42, s * 0.10);
        ctx.fill();
        // Handtag
        ctx.beginPath(); ctx.arc(s * 0.72, s * 0.56, s * 0.12, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
        // Fat
        ctx.fillRect(s * 0.12, s * 0.82, s * 0.66, s * 0.06);
        // Vitt hjärta på koppen
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.44, s * 0.56, s * 0.08, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "flower": {
        const cx = s * 0.5, cy = s * 0.44;
        ctx.fillStyle = inv;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.ellipse(cx + Math.cos(a) * s * 0.18, cy + Math.sin(a) * s * 0.18, s * 0.13, s * 0.09, a, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(cx, cy, s * 0.10, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx, s * 0.64); ctx.lineTo(cx, s * 0.92); ctx.stroke();
        break;
      }
      case "paw": {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(s * 0.50, s * 0.66, s * 0.24, s * 0.19, 0, 0, Math.PI * 2);
        ctx.fill();
        [[0.24, 0.44, -0.3], [0.40, 0.28, -0.1], [0.60, 0.28, 0.1], [0.76, 0.44, 0.3]].forEach(([px, py, rot]) => {
          ctx.beginPath(); ctx.ellipse(s * px, s * py, s * 0.085, s * 0.115, rot, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case "bone": {
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.22, s * 0.42, s * 0.56, s * 0.16);
        [[0.20, 0.40], [0.20, 0.60], [0.80, 0.40], [0.80, 0.60]].forEach(([bx, by]) => {
          ctx.beginPath(); ctx.arc(s * bx, s * by, s * 0.11, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case "crown": {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.14, s * 0.78);
        ctx.lineTo(s * 0.12, s * 0.32);
        ctx.lineTo(s * 0.34, s * 0.52);
        ctx.lineTo(s * 0.50, s * 0.22);
        ctx.lineTo(s * 0.66, s * 0.52);
        ctx.lineTo(s * 0.88, s * 0.32);
        ctx.lineTo(s * 0.86, s * 0.78);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = inv;
        [0.32, 0.50, 0.68].forEach((jx) => {
          ctx.beginPath(); ctx.arc(s * jx, s * 0.67, s * 0.036, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case "envelope": {
        ctx.fillStyle = inv;
        roundRect(ctx, s * 0.10, s * 0.22, s * 0.80, s * 0.56, s * 0.05); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.12, s * 0.24); ctx.lineTo(s * 0.50, s * 0.54); ctx.lineTo(s * 0.88, s * 0.24);
        ctx.stroke();
        // Litet hjärtsigill i mitten
        drawIcon(ctx, "heart", s * 0.37, s * 0.42, s * 0.26, color);
        break;
      }
      case "gift": {
        ctx.fillStyle = inv;
        ctx.strokeRect(s * 0.16, s * 0.38, s * 0.68, s * 0.50);
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.12, s * 0.26, s * 0.76, s * 0.13);
        ctx.fillRect(s * 0.45, s * 0.26, s * 0.10, s * 0.62);
        ctx.beginPath();
        ctx.ellipse(s * 0.38, s * 0.19, s * 0.12, s * 0.08, -0.3, 0, Math.PI * 2);
        ctx.ellipse(s * 0.62, s * 0.19, s * 0.12, s * 0.08, 0.3, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "heart": {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.5, s * 0.86);
        ctx.bezierCurveTo(s * 0.08, s * 0.56, s * 0.10, s * 0.18, s * 0.34, s * 0.18);
        ctx.bezierCurveTo(s * 0.44, s * 0.18, s * 0.5, s * 0.28, s * 0.5, s * 0.34);
        ctx.bezierCurveTo(s * 0.5, s * 0.28, s * 0.56, s * 0.18, s * 0.66, s * 0.18);
        ctx.bezierCurveTo(s * 0.90, s * 0.18, s * 0.92, s * 0.56, s * 0.5, s * 0.86);
        ctx.fill();
        break;
      }
      case "star": {
        drawMiniStar(ctx, s * 0.46, s * 0.48, s * 0.34, color);
        drawMiniStar(ctx, s * 0.80, s * 0.24, s * 0.14, color);
        drawMiniStar(ctx, s * 0.78, s * 0.76, s * 0.11, color);
        break;
      }

      // ---------- HEM, KÖK, FRAKT & TEKNIK ----------
      case "jar": {
        ctx.fillStyle = color;
        roundRect(ctx, s * 0.28, s * 0.12, s * 0.44, s * 0.12, s * 0.04); ctx.fill();
        ctx.fillStyle = inv;
        roundRect(ctx, s * 0.22, s * 0.24, s * 0.56, s * 0.64, s * 0.12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.30, s * 0.46, s * 0.40, s * 0.22);
        break;
      }
      case "chef": {
        ctx.fillStyle = inv;
        ctx.beginPath();
        ctx.arc(s * 0.32, s * 0.38, s * 0.16, 0, Math.PI * 2);
        ctx.arc(s * 0.50, s * 0.30, s * 0.18, 0, Math.PI * 2);
        ctx.arc(s * 0.68, s * 0.38, s * 0.16, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillRect(s * 0.24, s * 0.48, s * 0.52, s * 0.34);
        ctx.strokeRect(s * 0.24, s * 0.48, s * 0.52, s * 0.34);
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.24, s * 0.72, s * 0.52, s * 0.10);
        break;
      }
      case "box": {
        ctx.strokeRect(s * 0.12, s * 0.28, s * 0.76, s * 0.60);
        ctx.beginPath();
        ctx.moveTo(s * 0.08, s * 0.28); ctx.lineTo(s * 0.22, s * 0.12);
        ctx.lineTo(s * 0.78, s * 0.12); ctx.lineTo(s * 0.92, s * 0.28);
        ctx.moveTo(s * 0.5, s * 0.12); ctx.lineTo(s * 0.5, s * 0.45);
        ctx.stroke();
        ctx.fillRect(s * 0.38, s * 0.48, s * 0.24, s * 0.10);
        break;
      }
      case "house": {
        ctx.beginPath();
        ctx.moveTo(s * 0.10, s * 0.48); ctx.lineTo(s * 0.50, s * 0.12); ctx.lineTo(s * 0.90, s * 0.48);
        ctx.moveTo(s * 0.20, s * 0.42); ctx.lineTo(s * 0.20, s * 0.88);
        ctx.lineTo(s * 0.80, s * 0.88); ctx.lineTo(s * 0.80, s * 0.42);
        ctx.stroke();
        ctx.strokeRect(s * 0.40, s * 0.58, s * 0.20, s * 0.30);
        break;
      }
      case "wrench": {
        ctx.beginPath();
        ctx.arc(s * 0.32, s * 0.32, s * 0.18, 0.4, Math.PI * 1.75);
        ctx.lineTo(s * 0.82, s * 0.78);
        ctx.arc(s * 0.78, s * 0.82, s * 0.08, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "recycle": {
        ctx.beginPath();
        ctx.moveTo(s * 0.5, s * 0.12); ctx.lineTo(s * 0.86, s * 0.78); ctx.lineTo(s * 0.14, s * 0.78);
        ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.55, s * 0.12, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "leaf": {
        ctx.beginPath();
        ctx.moveTo(s * 0.18, s * 0.84);
        ctx.quadraticCurveTo(s * 0.16, s * 0.18, s * 0.84, s * 0.16);
        ctx.quadraticCurveTo(s * 0.82, s * 0.82, s * 0.18, s * 0.84);
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s * 0.18, s * 0.84); ctx.lineTo(s * 0.72, s * 0.28); ctx.stroke();
        break;
      }
      case "fragile": {
        ctx.beginPath();
        ctx.moveTo(s * 0.28, s * 0.12); ctx.lineTo(s * 0.72, s * 0.12);
        ctx.quadraticCurveTo(s * 0.74, s * 0.56, s * 0.50, s * 0.56);
        ctx.quadraticCurveTo(s * 0.26, s * 0.56, s * 0.28, s * 0.12);
        ctx.moveTo(s * 0.50, s * 0.56); ctx.lineTo(s * 0.50, s * 0.86);
        ctx.moveTo(s * 0.30, s * 0.86); ctx.lineTo(s * 0.70, s * 0.86);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.52, s * 0.14); ctx.lineTo(s * 0.44, s * 0.28);
        ctx.lineTo(s * 0.56, s * 0.36); ctx.lineTo(s * 0.48, s * 0.48);
        ctx.stroke();
        break;
      }
      case "arrows_up": {
        const arrow = (ax) => {
          ctx.beginPath();
          ctx.moveTo(ax, s * 0.74); ctx.lineTo(ax, s * 0.18);
          ctx.moveTo(ax - s * 0.14, s * 0.34); ctx.lineTo(ax, s * 0.16); ctx.lineTo(ax + s * 0.14, s * 0.34);
          ctx.stroke();
        };
        arrow(s * 0.30); arrow(s * 0.70);
        ctx.fillRect(s * 0.12, s * 0.82, s * 0.76, Math.max(3, s * 0.08));
        break;
      }
      case "warning": {
        ctx.beginPath();
        ctx.moveTo(s * 0.5, s * 0.12); ctx.lineTo(s * 0.9, s * 0.86); ctx.lineTo(s * 0.1, s * 0.86);
        ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.36); ctx.lineTo(s * 0.5, s * 0.62); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.74, Math.max(2, s * 0.05), 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "no_knife": {
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.5, s * 0.38, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s * 0.28, s * 0.68); ctx.lineTo(s * 0.72, s * 0.28); ctx.lineTo(s * 0.66, s * 0.44); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s * 0.22, s * 0.22); ctx.lineTo(s * 0.78, s * 0.78); ctx.stroke();
        break;
      }
      case "wifi": {
        const cx = s * 0.5, cy = s * 0.78;
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(3, s * 0.07), 0, Math.PI * 2); ctx.fill();
        [0.24, 0.42, 0.60].forEach((r) => {
          ctx.beginPath(); ctx.arc(cx, cy, s * r, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke();
        });
        break;
      }
      case "bolt": {
        ctx.beginPath();
        ctx.moveTo(s * 0.56, s * 0.08); ctx.lineTo(s * 0.22, s * 0.54);
        ctx.lineTo(s * 0.50, s * 0.54); ctx.lineTo(s * 0.42, s * 0.92);
        ctx.lineTo(s * 0.78, s * 0.44); ctx.lineTo(s * 0.50, s * 0.44);
        ctx.closePath(); ctx.fill();
        break;
      }
      case "server": {
        [0.14, 0.42, 0.70].forEach((ry) => {
          ctx.strokeRect(s * 0.14, s * ry, s * 0.72, s * 0.20);
          ctx.fillRect(s * 0.22, s * (ry + 0.07), s * 0.08, s * 0.06);
          ctx.fillRect(s * 0.36, s * (ry + 0.07), s * 0.08, s * 0.06);
        });
        break;
      }
      case "battery": {
        ctx.strokeRect(s * 0.12, s * 0.28, s * 0.68, s * 0.44);
        ctx.fillRect(s * 0.80, s * 0.40, s * 0.10, s * 0.20);
        ctx.fillRect(s * 0.20, s * 0.36, s * 0.16, s * 0.28);
        ctx.fillRect(s * 0.40, s * 0.36, s * 0.16, s * 0.28);
        ctx.fillRect(s * 0.60, s * 0.36, s * 0.12, s * 0.28);
        break;
      }
      case "tag": {
        ctx.beginPath();
        ctx.moveTo(s * 0.14, s * 0.14); ctx.lineTo(s * 0.52, s * 0.14);
        ctx.lineTo(s * 0.88, s * 0.50); ctx.lineTo(s * 0.50, s * 0.88);
        ctx.lineTo(s * 0.14, s * 0.52); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.32, s * 0.32, s * 0.06, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "user": {
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.32, s * 0.18, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.92, s * 0.34, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
        break;
      }
      // ---------- NORDISK FOLKKONST JUL (6 MOTIV) ----------
      case "folk_lantern": {
        [-1, 1].forEach((dir) => {
          ctx.beginPath();
          ctx.moveTo(s * (0.5 + dir * 0.22), s * 0.78);
          ctx.quadraticCurveTo(s * (0.5 + dir * 0.36), s * 0.66, s * (0.5 + dir * 0.44), s * 0.48);
          ctx.stroke();
          [0.54, 0.64, 0.72].forEach((ry, idx) => {
            const rx = 0.5 + dir * (0.41 - idx * 0.055);
            ctx.beginPath();
            ctx.ellipse(s * (rx + dir * 0.03), s * (ry - 0.03), s * 0.045, s * 0.022, dir * -0.7, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(s * (rx - dir * 0.02), s * (ry + 0.03), s * 0.042, s * 0.020, dir * 0.6, 0, Math.PI * 2);
            ctx.fill();
          });
        });
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.13, s * 0.055, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.21, s * 0.05, Math.PI, 0); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(s * 0.35, s * 0.22); ctx.lineTo(s * 0.65, s * 0.22);
        ctx.lineTo(s * 0.75, s * 0.36); ctx.lineTo(s * 0.25, s * 0.36);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = inv;
        ctx.beginPath();
        ctx.moveTo(s * 0.28, s * 0.36); ctx.lineTo(s * 0.72, s * 0.36);
        ctx.lineTo(s * 0.66, s * 0.80); ctx.lineTo(s * 0.34, s * 0.80);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.43, s * 0.58, s * 0.14, s * 0.21);
        ctx.beginPath();
        ctx.moveTo(s * 0.50, s * 0.42);
        ctx.quadraticCurveTo(s * 0.57, s * 0.50, s * 0.50, s * 0.56);
        ctx.quadraticCurveTo(s * 0.43, s * 0.50, s * 0.50, s * 0.42);
        ctx.fill();
        ctx.fillRect(s * 0.30, s * 0.80, s * 0.40, s * 0.06);
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.86, s * 0.11, 0, Math.PI); ctx.fill();
        break;
      }
      case "folk_cocoa": {
        ctx.lineWidth = Math.max(4, s * 0.085);
        ctx.beginPath();
        ctx.moveTo(s * 0.38, s * 0.42);
        ctx.lineTo(s * 0.30, s * 0.20);
        ctx.arc(s * 0.23, s * 0.22, s * 0.075, 0, Math.PI, true);
        ctx.stroke();
        ctx.strokeStyle = inv;
        ctx.lineWidth = Math.max(2, s * 0.03);
        ctx.setLineDash([s * 0.04, s * 0.05]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.fillStyle = inv;
        ctx.beginPath();
        ctx.moveTo(s * 0.28, s * 0.44);
        ctx.quadraticCurveTo(s * 0.24, s * 0.32, s * 0.38, s * 0.30);
        ctx.quadraticCurveTo(s * 0.46, s * 0.16, s * 0.56, s * 0.22);
        ctx.quadraticCurveTo(s * 0.68, s * 0.24, s * 0.68, s * 0.34);
        ctx.quadraticCurveTo(s * 0.78, s * 0.36, s * 0.74, s * 0.45);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = color;
        [[0.42, 0.35], [0.54, 0.31], [0.62, 0.37], [0.50, 0.39]].forEach(([px, py]) => {
          ctx.beginPath(); ctx.arc(s * px, s * py, s * 0.018, 0, Math.PI * 2); ctx.fill();
        });
        ctx.lineWidth = Math.max(4, s * 0.07);
        ctx.beginPath();
        ctx.arc(s * 0.26, s * 0.63, s * 0.13, Math.PI * 0.5, Math.PI * 1.5);
        ctx.stroke();
        ctx.lineWidth = lw;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.26, s * 0.44); ctx.lineTo(s * 0.78, s * 0.44);
        ctx.lineTo(s * 0.75, s * 0.78);
        ctx.quadraticCurveTo(s * 0.74, s * 0.88, s * 0.52, s * 0.88);
        ctx.quadraticCurveTo(s * 0.30, s * 0.88, s * 0.29, s * 0.78);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = inv;
        ctx.lineWidth = Math.max(2, s * 0.032);
        for (let a = 0; a < 3; a++) {
          const ang = (a * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(s * 0.52 - Math.cos(ang) * s * 0.13, s * 0.66 - Math.sin(ang) * s * 0.13);
          ctx.lineTo(s * 0.52 + Math.cos(ang) * s * 0.13, s * 0.66 + Math.sin(ang) * s * 0.13);
          ctx.stroke();
        }
        break;
      }
      case "folk_mushroom": {
        [-1, 1].forEach((dir) => {
          ctx.beginPath();
          ctx.moveTo(s * (0.5 + dir * 0.24), s * 0.82);
          ctx.quadraticCurveTo(s * (0.5 + dir * 0.38), s * 0.72, s * (0.5 + dir * 0.44), s * 0.54);
          ctx.stroke();
          [0.58, 0.67, 0.75].forEach((ry, idx) => {
            const rx = 0.5 + dir * (0.41 - idx * 0.05);
            ctx.beginPath();
            ctx.ellipse(s * (rx + dir * 0.03), s * (ry - 0.025), s * 0.044, s * 0.02, dir * -0.65, 0, Math.PI * 2);
            ctx.fill();
          });
        });
        ctx.fillStyle = inv;
        ctx.beginPath();
        ctx.moveTo(s * 0.36, s * 0.50);
        ctx.quadraticCurveTo(s * 0.26, s * 0.84, s * 0.34, s * 0.86);
        ctx.lineTo(s * 0.66, s * 0.86);
        ctx.quadraticCurveTo(s * 0.74, s * 0.84, s * 0.64, s * 0.50);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(s * 0.5, s * 0.75, s * 0.075, Math.PI, 0);
        ctx.lineTo(s * 0.575, s * 0.86); ctx.lineTo(s * 0.425, s * 0.86);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.535, s * 0.79, s * 0.015, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.16, s * 0.50);
        ctx.bezierCurveTo(s * 0.16, s * 0.14, s * 0.84, s * 0.14, s * 0.84, s * 0.50);
        ctx.quadraticCurveTo(s * 0.50, s * 0.60, s * 0.16, s * 0.50);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = inv;
        [[0.34, 0.34, 0.055], [0.52, 0.26, 0.05], [0.68, 0.36, 0.052], [0.45, 0.44, 0.04], [0.62, 0.46, 0.036]].forEach(([px, py, pr]) => {
          ctx.beginPath(); ctx.arc(s * px, s * py, s * pr, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case "folk_bells": {
        const drawTinyHeart = (cx, cy, r) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy + r);
          ctx.bezierCurveTo(cx - r * 1.3, cy, cx - r * 0.9, cy - r, cx, cy - r * 0.25);
          ctx.bezierCurveTo(cx + r * 0.9, cy - r, cx + r * 1.3, cy, cx, cy + r);
          ctx.fill();
        };
        drawTinyHeart(s * 0.46, s * 0.18, s * 0.065);
        drawTinyHeart(s * 0.59, s * 0.22, s * 0.038);
        [[0.14, 0.45], [0.86, 0.45], [0.50, 0.83]].forEach(([qx, qy]) => {
          ctx.beginPath(); ctx.moveTo(s * qx, s * (qy - 0.07)); ctx.lineTo(s * qx, s * (qy + 0.09)); ctx.stroke();
          [-0.04, 0.01, 0.05].forEach((dy) => {
            ctx.beginPath();
            ctx.moveTo(s * (qx - 0.045), s * (qy + dy - 0.02)); ctx.lineTo(s * qx, s * (qy + dy + 0.01));
            ctx.lineTo(s * (qx + 0.045), s * (qy + dy - 0.02)); ctx.stroke();
          });
        });
        [-1, 1].forEach((dir) => {
          ctx.save();
          ctx.translate(s * 0.5, s * 0.36);
          ctx.rotate(dir * 0.42);
          ctx.fillStyle = inv;
          ctx.beginPath();
          ctx.moveTo(s * -0.10, s * 0.04);
          ctx.quadraticCurveTo(s * -0.14, s * 0.28, s * -0.21, s * 0.38);
          ctx.lineTo(s * 0.21, s * 0.38);
          ctx.quadraticCurveTo(s * 0.14, s * 0.28, s * 0.10, s * 0.04);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(s * -0.17, s * 0.31); ctx.lineTo(s * 0.17, s * 0.31); ctx.stroke();
          ctx.fillStyle = color;
          ctx.beginPath(); ctx.arc(0, s * 0.41, s * 0.045, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.5, s * 0.35);
        ctx.bezierCurveTo(s * 0.32, s * 0.22, s * 0.24, s * 0.36, s * 0.34, s * 0.42);
        ctx.lineTo(s * 0.5, s * 0.38);
        ctx.bezierCurveTo(s * 0.68, s * 0.22, s * 0.76, s * 0.36, s * 0.66, s * 0.42);
        ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.36, s * 0.055, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "folk_candles": {
        [-1, 1].forEach((dir) => {
          ctx.beginPath();
          ctx.moveTo(s * (0.5 + dir * 0.22), s * 0.64);
          ctx.quadraticCurveTo(s * (0.5 + dir * 0.34), s * 0.52, s * (0.5 + dir * 0.39), s * 0.36);
          ctx.stroke();
          [[0.39, 0.34], [0.43, 0.42], [0.33, 0.41], [0.36, 0.50]].forEach(([bx, by]) => {
            ctx.beginPath(); ctx.arc(s * (0.5 + dir * bx), s * by, s * 0.032, 0, Math.PI * 2); ctx.fill();
          });
        });
        [[0.24, 0.44, 0.14], [0.42, 0.30, 0.16], [0.62, 0.47, 0.14]].forEach(([cx, cy, cw]) => {
          ctx.fillStyle = color;
          ctx.fillRect(s * cx, s * cy, s * cw, s * (0.86 - cy));
          const fx = cx + cw / 2;
          ctx.beginPath();
          ctx.moveTo(s * fx, s * (cy - 0.14));
          ctx.quadraticCurveTo(s * (fx + 0.05), s * (cy - 0.06), s * fx, s * (cy - 0.02));
          ctx.quadraticCurveTo(s * (fx - 0.05), s * (cy - 0.06), s * fx, s * (cy - 0.14));
          ctx.fill();
        });
        ctx.fillStyle = inv;
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(s * 0.22, s * 0.62); ctx.lineTo(s * 0.78, s * 0.62);
        ctx.lineTo(s * 0.78, s * 0.74); ctx.lineTo(s * 0.22, s * 0.74);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.68, s * 0.065, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.46, s * 0.74); ctx.lineTo(s * 0.38, s * 0.88);
        ctx.moveTo(s * 0.54, s * 0.74); ctx.lineTo(s * 0.62, s * 0.88);
        ctx.stroke();
        break;
      }
      case "folk_bauble": {
        [-1, 1].forEach((dir) => {
          ctx.beginPath();
          ctx.moveTo(s * (0.5 + dir * 0.26), s * 0.60);
          ctx.quadraticCurveTo(s * (0.5 + dir * 0.38), s * 0.48, s * (0.5 + dir * 0.43), s * 0.34);
          ctx.stroke();
          [[0.40, 0.32], [0.44, 0.40], [0.34, 0.38], [0.42, 0.50]].forEach(([bx, by]) => {
            ctx.beginPath(); ctx.arc(s * (0.5 + dir * bx), s * by, s * 0.03, 0, Math.PI * 2); ctx.fill();
          });
        });
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.16, s * 0.055, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.43, s * 0.21, s * 0.14, s * 0.08);
        ctx.beginPath(); ctx.arc(s * 0.5, s * 0.58, s * 0.29, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = inv;
        ctx.strokeStyle = inv;
        ctx.lineWidth = Math.max(2, s * 0.025);
        [0.34, 0.50, 0.66].forEach((bx) => {
          ctx.beginPath(); ctx.ellipse(s * bx, s * 0.54, s * 0.022, s * 0.065, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(s * (bx - 0.045), s * 0.56, s * 0.018, s * 0.05, -0.55, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(s * (bx + 0.045), s * 0.56, s * 0.018, s * 0.05, 0.55, 0, Math.PI * 2); ctx.fill();
        });
        ctx.beginPath();
        ctx.moveTo(s * 0.24, s * 0.67); ctx.lineTo(s * 0.76, s * 0.67);
        ctx.moveTo(s * 0.28, s * 0.75); ctx.lineTo(s * 0.72, s * 0.75);
        ctx.stroke();
        for (let px = 0.30; px <= 0.71; px += 0.08) {
          ctx.beginPath(); ctx.arc(s * px, s * 0.71, s * 0.016, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      // ---------- 18 EXTRA JULFIGURER & JULIKONER ----------
      case "xmas_mrs_claus": {
        // Hårknut upptill
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.14, s * 0.09, 0, Math.PI * 2); ctx.stroke();
        // Huvud & hår
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.33, s * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.28, s * 0.16, Math.PI, 0); ctx.stroke();
        // Glasögon & leende
        ctx.beginPath(); ctx.arc(s * 0.43, s * 0.33, s * 0.045, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.57, s * 0.33, s * 0.045, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s * 0.475, s * 0.33); ctx.lineTo(s * 0.525, s * 0.33); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.39, s * 0.045, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        // Klänning (svart med vitt förkläde)
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.34, s * 0.49); ctx.lineTo(s * 0.66, s * 0.49);
        ctx.lineTo(s * 0.78, s * 0.84); ctx.lineTo(s * 0.22, s * 0.84);
        ctx.closePath(); ctx.fill();
        // Vitt förkläde & kakplåt
        ctx.fillStyle = inv;
        ctx.fillRect(s * 0.32, s * 0.56, s * 0.36, s * 0.14);
        ctx.strokeRect(s * 0.32, s * 0.56, s * 0.36, s * 0.14);
        ctx.fillStyle = color;
        [0.40, 0.50, 0.60].forEach((cx) => {
          ctx.beginPath(); ctx.arc(s * cx, s * 0.63, s * 0.032, 0, Math.PI * 2); ctx.fill();
        });
        // Fötter
        ctx.beginPath(); ctx.arc(s * 0.40, s * 0.88, s * 0.045, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.60, s * 0.88, s * 0.045, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "xmas_elf": {
        // Spetsig nisseluva med boll
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.26, s * 0.36);
        ctx.quadraticCurveTo(s * 0.48, s * 0.06, s * 0.78, s * 0.16);
        ctx.quadraticCurveTo(s * 0.68, s * 0.26, s * 0.74, s * 0.36);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.81, s * 0.18, s * 0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Spetsiga öron
        ctx.beginPath();
        ctx.moveTo(s * 0.32, s * 0.40); ctx.lineTo(s * 0.18, s * 0.36); ctx.lineTo(s * 0.32, s * 0.48);
        ctx.moveTo(s * 0.68, s * 0.40); ctx.lineTo(s * 0.82, s * 0.36); ctx.lineTo(s * 0.68, s * 0.48);
        ctx.stroke();
        // Ansikte
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.44, s * 0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Luvbrätt
        ctx.fillRect(s * 0.26, s * 0.31, s * 0.48, s * 0.08);
        ctx.strokeRect(s * 0.26, s * 0.31, s * 0.48, s * 0.08);
        // Ögon & stort leende
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.43, s * 0.44, s * 0.028, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.57, s * 0.44, s * 0.028, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.49, s * 0.065, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
        // Taggig nissekrage & kropp
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.30, s * 0.62); ctx.lineTo(s * 0.70, s * 0.62);
        ctx.lineTo(s * 0.74, s * 0.84); ctx.lineTo(s * 0.26, s * 0.84);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = inv;
        ctx.beginPath();
        ctx.moveTo(s * 0.30, s * 0.62); ctx.lineTo(s * 0.40, s * 0.70);
        ctx.lineTo(s * 0.50, s * 0.63); ctx.lineTo(s * 0.60, s * 0.70);
        ctx.lineTo(s * 0.70, s * 0.62); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Bältesspänne
        ctx.strokeRect(s * 0.45, s * 0.74, s * 0.10, s * 0.07);
        break;
      }
      case "xmas_penguin": {
        // Tomteluva
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.32, s * 0.28);
        ctx.quadraticCurveTo(s * 0.48, s * 0.06, s * 0.72, s * 0.18);
        ctx.lineTo(s * 0.68, s * 0.28); ctx.closePath(); ctx.fill();
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.75, s * 0.20, s * 0.045, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Pingvinkropp (svart oval)
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.ellipse(s * 0.50, s * 0.56, s * 0.26, s * 0.30, 0, 0, Math.PI * 2); ctx.fill();
        // Vingar
        ctx.beginPath(); ctx.ellipse(s * 0.22, s * 0.56, s * 0.07, s * 0.16, 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(s * 0.78, s * 0.56, s * 0.07, s * 0.16, -0.35, 0, Math.PI * 2); ctx.fill();
        // Vit mage & ansikte
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.ellipse(s * 0.50, s * 0.62, s * 0.17, s * 0.21, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.43, s * 0.41, s * 0.09, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.57, s * 0.41, s * 0.09, 0, Math.PI * 2); ctx.fill();
        // Ögon & näbb
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.43, s * 0.41, s * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.57, s * 0.41, s * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(s * 0.46, s * 0.45); ctx.lineTo(s * 0.54, s * 0.45); ctx.lineTo(s * 0.50, s * 0.50); ctx.closePath(); ctx.fill();
        // Halsduk
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.28, s * 0.50, s * 0.44, s * 0.08);
        ctx.strokeStyle = inv;
        ctx.strokeRect(s * 0.28, s * 0.50, s * 0.44, s * 0.08);
        ctx.strokeStyle = color;
        ctx.fillRect(s * 0.58, s * 0.57, s * 0.10, s * 0.16);
        // Fötter
        ctx.beginPath(); ctx.ellipse(s * 0.40, s * 0.88, s * 0.07, s * 0.035, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(s * 0.60, s * 0.88, s * 0.07, s * 0.035, 0, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "xmas_polarbear": {
        // Liten toppluva
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.20, s * 0.11, Math.PI, 0); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.09, s * 0.04, 0, Math.PI * 2); ctx.fill();
        // Öron
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.31, s * 0.28, s * 0.075, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.69, s * 0.28, s * 0.075, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Kropp & huvud
        ctx.beginPath(); ctx.ellipse(s * 0.50, s * 0.72, s * 0.24, s * 0.20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.42, s * 0.21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Glada ögon & nos
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.42, s * 0.39, s * 0.03, Math.PI, 0); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.58, s * 0.39, s * 0.03, Math.PI, 0); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(s * 0.50, s * 0.46, s * 0.045, s * 0.032, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.50, s * 0.045, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        // Kraftig halsduk
        ctx.fillStyle = color;
        roundRect(ctx, s * 0.26, s * 0.58, s * 0.48, s * 0.11, s * 0.04); ctx.fill();
        ctx.fillRect(s * 0.30, s * 0.67, s * 0.12, s * 0.18);
        break;
      }
      case "xmas_angel": {
        // Gloria
        ctx.beginPath(); ctx.ellipse(s * 0.50, s * 0.13, s * 0.14, s * 0.04, 0, 0, Math.PI * 2); ctx.stroke();
        // Vingar
        ctx.fillStyle = inv;
        ctx.beginPath();
        ctx.moveTo(s * 0.40, s * 0.52);
        ctx.bezierCurveTo(s * 0.10, s * 0.36, s * 0.10, s * 0.70, s * 0.34, s * 0.68);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.60, s * 0.52);
        ctx.bezierCurveTo(s * 0.90, s * 0.36, s * 0.90, s * 0.70, s * 0.66, s * 0.68);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Hår & huvud
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.36, s * 0.18, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.38, s * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.45, s * 0.38, s * 0.022, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.55, s * 0.38, s * 0.022, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.42, s * 0.04, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        // Klänning
        ctx.fillStyle = inv;
        ctx.beginPath();
        ctx.moveTo(s * 0.40, s * 0.52); ctx.lineTo(s * 0.60, s * 0.52);
        ctx.lineTo(s * 0.72, s * 0.86); ctx.lineTo(s * 0.28, s * 0.86);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Stjärnstav till vänster
        ctx.beginPath(); ctx.moveTo(s * 0.22, s * 0.42); ctx.lineTo(s * 0.28, s * 0.68); ctx.stroke();
        drawMiniStar(ctx, s * 0.21, s * 0.38, s * 0.08, color);
        break;
      }
      case "xmas_nutcracker": {
        // Hög hatt med stjärna
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.30, s * 0.08, s * 0.40, s * 0.24);
        ctx.fillRect(s * 0.24, s * 0.29, s * 0.52, s * 0.05);
        drawMiniStar(ctx, s * 0.50, s * 0.19, s * 0.065, inv);
        // Ansikte
        ctx.fillStyle = inv;
        ctx.fillRect(s * 0.33, s * 0.34, s * 0.34, s * 0.22);
        ctx.strokeRect(s * 0.33, s * 0.34, s * 0.34, s * 0.22);
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.43, s * 0.41, s * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.57, s * 0.41, s * 0.025, 0, Math.PI * 2); ctx.fill();
        // Mustasch & pipskägg
        ctx.beginPath();
        ctx.moveTo(s * 0.50, s * 0.47);
        ctx.quadraticCurveTo(s * 0.38, s * 0.44, s * 0.32, s * 0.50);
        ctx.quadraticCurveTo(s * 0.42, s * 0.52, s * 0.50, s * 0.49);
        ctx.quadraticCurveTo(s * 0.58, s * 0.52, s * 0.68, s * 0.50);
        ctx.quadraticCurveTo(s * 0.62, s * 0.44, s * 0.50, s * 0.47);
        ctx.fill();
        // Uniformsjacka med revärer
        ctx.fillRect(s * 0.28, s * 0.56, s * 0.44, s * 0.26);
        ctx.strokeStyle = inv;
        [0.62, 0.70, 0.77].forEach((ry) => {
          ctx.beginPath(); ctx.moveTo(s * 0.36, s * ry); ctx.lineTo(s * 0.64, s * ry); ctx.stroke();
        });
        ctx.strokeStyle = color;
        // Stövlar
        ctx.fillRect(s * 0.33, s * 0.82, s * 0.13, s * 0.10);
        ctx.fillRect(s * 0.54, s * 0.82, s * 0.13, s * 0.10);
        break;
      }
      case "xmas_gingerhouse": {
        // Polkagris-skorsten
        ctx.fillRect(s * 0.64, s * 0.16, s * 0.11, s * 0.18);
        // Husväggar
        ctx.fillStyle = inv;
        ctx.beginPath();
        ctx.moveTo(s * 0.20, s * 0.48); ctx.lineTo(s * 0.50, s * 0.20); ctx.lineTo(s * 0.80, s * 0.48);
        ctx.lineTo(s * 0.80, s * 0.86); ctx.lineTo(s * 0.20, s * 0.86);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Tjockt snötak
        ctx.lineWidth = Math.max(4, s * 0.08);
        ctx.beginPath();
        ctx.moveTo(s * 0.12, s * 0.50); ctx.lineTo(s * 0.50, s * 0.16); ctx.lineTo(s * 0.88, s * 0.50);
        ctx.stroke();
        ctx.lineWidth = lw;
        // Dörr & fönster
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(s * 0.50, s * 0.68, s * 0.10, Math.PI, 0);
        ctx.lineTo(s * 0.60, s * 0.86); ctx.lineTo(s * 0.40, s * 0.86); ctx.closePath(); ctx.fill();
        ctx.strokeRect(s * 0.26, s * 0.56, s * 0.11, s * 0.11);
        ctx.strokeRect(s * 0.63, s * 0.56, s * 0.11, s * 0.11);
        // Litet hjärta under nocken
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.39, s * 0.055, 0, Math.PI * 2); ctx.stroke();
        break;
      }
      case "xmas_snowglobe": {
        // Glaskula
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.45, s * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Liten gran inuti
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.50, s * 0.22); ctx.lineTo(s * 0.66, s * 0.44); ctx.lineTo(s * 0.58, s * 0.44);
        ctx.lineTo(s * 0.69, s * 0.62); ctx.lineTo(s * 0.31, s * 0.62); ctx.lineTo(s * 0.42, s * 0.44);
        ctx.lineTo(s * 0.34, s * 0.44); ctx.closePath(); ctx.fill();
        // Snöprickar
        [[0.30, 0.32], [0.70, 0.30], [0.27, 0.48], [0.73, 0.50]].forEach(([px, py]) => {
          ctx.beginPath(); ctx.arc(s * px, s * py, s * 0.022, 0, Math.PI * 2); ctx.fill();
        });
        // Sockel
        ctx.beginPath();
        ctx.moveTo(s * 0.26, s * 0.74); ctx.lineTo(s * 0.74, s * 0.74);
        ctx.lineTo(s * 0.80, s * 0.88); ctx.lineTo(s * 0.20, s * 0.88);
        ctx.closePath(); ctx.fill();
        break;
      }
      case "xmas_holly": {
        // Tre järneksblad
        [-0.85, 0, 0.85].forEach((ang, idx) => {
          ctx.save();
          ctx.translate(s * 0.50, s * 0.56);
          ctx.rotate(ang + (idx === 1 ? -Math.PI / 2 : idx === 0 ? -Math.PI * 0.65 : -Math.PI * 0.35));
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(s * 0.14, s * -0.14, s * 0.36, 0);
          ctx.quadraticCurveTo(s * 0.14, s * 0.14, 0, 0);
          ctx.fill();
          ctx.strokeStyle = inv;
          ctx.beginPath(); ctx.moveTo(s * 0.06, 0); ctx.lineTo(s * 0.28, 0); ctx.stroke();
          ctx.restore();
        });
        // Tre bär i mitten med vit kant
        [[0.50, 0.54], [0.43, 0.64], [0.57, 0.64]].forEach(([bx, by]) => {
          ctx.fillStyle = inv;
          ctx.beginPath(); ctx.arc(s * bx, s * by, s * 0.09, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = color;
          ctx.beginPath(); ctx.arc(s * bx, s * by, s * 0.072, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case "xmas_sweater": {
        // Tröjform
        ctx.fillStyle = inv;
        ctx.beginPath();
        ctx.moveTo(s * 0.34, s * 0.16); ctx.lineTo(s * 0.66, s * 0.16);
        ctx.lineTo(s * 0.88, s * 0.36); ctx.lineTo(s * 0.78, s * 0.54); ctx.lineTo(s * 0.70, s * 0.44);
        ctx.lineTo(s * 0.70, s * 0.84); ctx.lineTo(s * 0.30, s * 0.84); ctx.lineTo(s * 0.30, s * 0.44);
        ctx.lineTo(s * 0.22, s * 0.54); ctx.lineTo(s * 0.12, s * 0.36);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Julmönster (svart band + sicksack + stjärnor)
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.30, s * 0.36, s * 0.40, s * 0.18);
        ctx.fillRect(s * 0.30, s * 0.76, s * 0.40, s * 0.08);
        [0.40, 0.50, 0.60].forEach((sx) => drawMiniStar(ctx, s * sx, s * 0.45, s * 0.045, inv));
        ctx.beginPath();
        ctx.moveTo(s * 0.32, s * 0.66); ctx.lineTo(s * 0.38, s * 0.60); ctx.lineTo(s * 0.44, s * 0.66);
        ctx.lineTo(s * 0.50, s * 0.60); ctx.lineTo(s * 0.56, s * 0.66); ctx.lineTo(s * 0.62, s * 0.60);
        ctx.lineTo(s * 0.68, s * 0.66); ctx.stroke();
        break;
      }
      case "xmas_santahat": {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(s * 0.16, s * 0.66);
        ctx.quadraticCurveTo(s * 0.36, s * 0.14, s * 0.82, s * 0.36);
        ctx.quadraticCurveTo(s * 0.68, s * 0.44, s * 0.76, s * 0.66);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = inv;
        roundRect(ctx, s * 0.12, s * 0.64, s * 0.68, s * 0.18, s * 0.09); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.84, s * 0.42, s * 0.09, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        break;
      }
      case "xmas_teddy": {
        // Tomteluva
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.moveTo(s * 0.36, s * 0.24); ctx.lineTo(s * 0.52, s * 0.08); ctx.lineTo(s * 0.68, s * 0.24); ctx.closePath(); ctx.fill();
        // Öron
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.30, s * 0.28, s * 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.70, s * 0.28, s * 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Armar & ben
        ctx.beginPath(); ctx.ellipse(s * 0.22, s * 0.58, s * 0.09, s * 0.13, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(s * 0.78, s * 0.58, s * 0.09, s * 0.13, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.34, s * 0.82, s * 0.10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.66, s * 0.82, s * 0.10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Kropp & huvud
        ctx.beginPath(); ctx.ellipse(s * 0.50, s * 0.68, s * 0.21, s * 0.18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.40, s * 0.20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.42, s * 0.37, s * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.58, s * 0.37, s * 0.025, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(s * 0.50, s * 0.44, s * 0.045, s * 0.032, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.48, s * 0.045, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        break;
      }
      case "xmas_shootingstar": {
        // Svepande stjärnsvans
        ctx.beginPath();
        ctx.moveTo(s * 0.10, s * 0.30); ctx.quadraticCurveTo(s * 0.42, s * 0.26, s * 0.64, s * 0.50);
        ctx.moveTo(s * 0.14, s * 0.42); ctx.quadraticCurveTo(s * 0.40, s * 0.40, s * 0.58, s * 0.56);
        ctx.moveTo(s * 0.22, s * 0.54); ctx.quadraticCurveTo(s * 0.40, s * 0.52, s * 0.54, s * 0.62);
        ctx.stroke();
        // Stor 5-uddig stjärna
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? s * 0.22 : s * 0.095;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const px = s * 0.72 + Math.cos(a) * rad;
          const py = s * 0.60 + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
        drawMiniStar(ctx, s * 0.50, s * 0.22, s * 0.06, color);
        drawMiniStar(ctx, s * 0.34, s * 0.68, s * 0.055, color);
        break;
      }
      case "xmas_chimney": {
        // Rök
        ctx.beginPath(); ctx.arc(s * 0.56, s * 0.20, s * 0.08, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 0.46, s * 0.26, s * 0.06, 0, Math.PI * 2); ctx.stroke();
        // Tegelskorsten
        ctx.fillStyle = inv;
        ctx.fillRect(s * 0.24, s * 0.44, s * 0.52, s * 0.44);
        ctx.strokeRect(s * 0.24, s * 0.44, s * 0.52, s * 0.44);
        roundRect(ctx, s * 0.18, s * 0.36, s * 0.64, s * 0.10, s * 0.04); ctx.fill(); ctx.stroke();
        // Tegellinjer
        [0.58, 0.72].forEach((ry) => {
          ctx.beginPath(); ctx.moveTo(s * 0.24, s * ry); ctx.lineTo(s * 0.76, s * ry); ctx.stroke();
        });
        ctx.beginPath();
        ctx.moveTo(s * 0.50, s * 0.44); ctx.lineTo(s * 0.50, s * 0.58);
        ctx.moveTo(s * 0.38, s * 0.58); ctx.lineTo(s * 0.38, s * 0.72);
        ctx.moveTo(s * 0.62, s * 0.58); ctx.lineTo(s * 0.62, s * 0.72);
        ctx.stroke();
        // Krans mitt på skorstenen
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.64, s * 0.13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.64, s * 0.06, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "xmas_cookies": {
        // Mjölkglas till höger
        ctx.fillStyle = inv;
        ctx.beginPath();
        ctx.moveTo(s * 0.58, s * 0.22); ctx.lineTo(s * 0.84, s * 0.22);
        ctx.lineTo(s * 0.80, s * 0.72); ctx.lineTo(s * 0.62, s * 0.72);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s * 0.60, s * 0.36); ctx.lineTo(s * 0.82, s * 0.36); ctx.stroke();
        // Tallrik med två kakor till vänster
        ctx.beginPath(); ctx.ellipse(s * 0.38, s * 0.78, s * 0.26, s * 0.08, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        [[0.30, 0.66], [0.46, 0.68], [0.38, 0.56]].forEach(([cx, cy]) => {
          ctx.fillStyle = inv;
          ctx.beginPath(); ctx.arc(s * cx, s * cy, s * 0.10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = color;
          [[-0.04, -0.02], [0.03, -0.03], [0.01, 0.04]].forEach(([dx, dy]) => {
            ctx.beginPath(); ctx.arc(s * (cx + dx), s * (cy + dy), s * 0.016, 0, Math.PI * 2); ctx.fill();
          });
        });
        break;
      }
      case "xmas_lights": {
        // Böjd sladd
        ctx.beginPath();
        ctx.moveTo(s * 0.06, s * 0.30);
        ctx.quadraticCurveTo(s * 0.50, s * 0.48, s * 0.94, s * 0.30);
        ctx.stroke();
        // 4 julgranslampor
        [[0.20, 0.37, 0.25], [0.40, 0.40, 0.08], [0.60, 0.40, -0.08], [0.80, 0.37, -0.25]].forEach(([lx, ly, rot], idx) => {
          ctx.save();
          ctx.translate(s * lx, s * ly);
          ctx.rotate(rot);
          ctx.fillStyle = color;
          ctx.fillRect(s * -0.04, 0, s * 0.08, s * 0.06);
          ctx.fillStyle = idx % 2 === 0 ? color : inv;
          ctx.beginPath();
          ctx.ellipse(0, s * 0.17, s * 0.075, s * 0.12, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.restore();
        });
        break;
      }
      case "xmas_poinsettia": {
        // 8 stora kronblad
        for (let i = 0; i < 8; i++) {
          ctx.save();
          ctx.translate(s * 0.50, s * 0.50);
          ctx.rotate((i * Math.PI) / 4);
          ctx.fillStyle = i % 2 === 0 ? color : inv;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(s * 0.14, s * -0.14, s * 0.38, 0);
          ctx.quadraticCurveTo(s * 0.14, s * 0.14, 0, 0);
          ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        // Mittbär
        ctx.fillStyle = inv;
        ctx.beginPath(); ctx.arc(s * 0.50, s * 0.50, s * 0.09, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = color;
        [[0.48, 0.48], [0.53, 0.49], [0.50, 0.53]].forEach(([px, py]) => {
          ctx.beginPath(); ctx.arc(s * px, s * py, s * 0.022, 0, Math.PI * 2); ctx.fill();
        });
        break;
      }
      case "xmas_gift_stack": {
        // Stort paket längst ner
        ctx.fillStyle = inv;
        ctx.fillRect(s * 0.16, s * 0.58, s * 0.68, s * 0.28);
        ctx.strokeRect(s * 0.16, s * 0.58, s * 0.68, s * 0.28);
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.45, s * 0.58, s * 0.10, s * 0.28);
        // Mellanpaket
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.24, s * 0.36, s * 0.52, s * 0.22);
        ctx.fillStyle = inv;
        ctx.fillRect(s * 0.46, s * 0.36, s * 0.08, s * 0.22);
        // Litet topp-paket + rosett
        ctx.fillStyle = inv;
        ctx.fillRect(s * 0.34, s * 0.20, s * 0.32, s * 0.16);
        ctx.strokeRect(s * 0.34, s * 0.20, s * 0.32, s * 0.16);
        ctx.fillStyle = color;
        ctx.fillRect(s * 0.47, s * 0.20, s * 0.06, s * 0.16);
        ctx.beginPath();
        ctx.ellipse(s * 0.44, s * 0.15, s * 0.07, s * 0.045, -0.3, 0, Math.PI * 2);
        ctx.ellipse(s * 0.56, s * 0.15, s * 0.07, s * 0.045, 0.3, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      default:
        break;
    }
    ctx.restore();
  }

  window.LabelArtwork = {
    FRAMES,
    ICONS,
    drawFrame,
    drawIcon,
    roundRect,
    drawMiniStar
  };
})();
