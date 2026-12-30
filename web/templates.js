(() => {
  "use strict";

  // 31 Labelife-inspirerade vektorbaserade etikettmallar för Phomemo D450BT (203 DPI).
  // Alla ritas i ren svartvit vektorgrafik + äkta 1:1 QR-koder och skalar till valfri etikettstorlek.

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function escapeWifi(s) {
    return String(s || "").replace(/([\\;,:"])/g, "\\$1");
  }

  // ===== VEKTOR-IKONER (ritas i låda [x, y, s, s], ren svart/vit) =====
  function drawIcon(ctx, name, x, y, s, color = "#000000") {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const lw = Math.max(2, s * 0.08);
    ctx.lineWidth = lw;

    switch (name) {
      case "box": {
        ctx.strokeRect(s * 0.12, s * 0.28, s * 0.76, s * 0.6);
        ctx.beginPath();
        ctx.moveTo(s * 0.08, s * 0.28);
        ctx.lineTo(s * 0.22, s * 0.12);
        ctx.lineTo(s * 0.78, s * 0.12);
        ctx.lineTo(s * 0.92, s * 0.28);
        ctx.moveTo(s * 0.5, s * 0.12);
        ctx.lineTo(s * 0.5, s * 0.45);
        ctx.stroke();
        ctx.fillRect(s * 0.38, s * 0.48, s * 0.24, s * 0.1);
        break;
      }
      case "house": {
        ctx.beginPath();
        ctx.moveTo(s * 0.1, s * 0.48);
        ctx.lineTo(s * 0.5, s * 0.12);
        ctx.lineTo(s * 0.9, s * 0.48);
        ctx.moveTo(s * 0.2, s * 0.42);
        ctx.lineTo(s * 0.2, s * 0.88);
        ctx.lineTo(s * 0.8, s * 0.88);
        ctx.lineTo(s * 0.8, s * 0.42);
        ctx.stroke();
        ctx.strokeRect(s * 0.4, s * 0.58, s * 0.2, s * 0.3);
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
        ctx.moveTo(s * 0.5, s * 0.12);
        ctx.lineTo(s * 0.86, s * 0.78);
        ctx.lineTo(s * 0.14, s * 0.78);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s * 0.5, s * 0.55, s * 0.12, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "snowflake": {
        const cx = s * 0.5, cy = s * 0.5, r = s * 0.38;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          const bx = cx + Math.cos(a) * r * 0.65;
          const by = cy + Math.sin(a) * r * 0.65;
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a + 0.7) * r * 0.28, by + Math.sin(a + 0.7) * r * 0.28);
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a - 0.7) * r * 0.28, by + Math.sin(a - 0.7) * r * 0.28);
          ctx.stroke();
        }
        break;
      }
      case "leaf": {
        ctx.beginPath();
        ctx.moveTo(s * 0.18, s * 0.84);
        ctx.quadraticCurveTo(s * 0.16, s * 0.18, s * 0.84, s * 0.16);
        ctx.quadraticCurveTo(s * 0.82, s * 0.82, s * 0.18, s * 0.84);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.18, s * 0.84);
        ctx.lineTo(s * 0.72, s * 0.28);
        ctx.stroke();
        break;
      }
      case "fragile": {
        ctx.beginPath();
        ctx.moveTo(s * 0.28, s * 0.12);
        ctx.lineTo(s * 0.72, s * 0.12);
        ctx.quadraticCurveTo(s * 0.74, s * 0.56, s * 0.5, s * 0.56);
        ctx.quadraticCurveTo(s * 0.26, s * 0.56, s * 0.28, s * 0.12);
        ctx.moveTo(s * 0.5, s * 0.56);
        ctx.lineTo(s * 0.5, s * 0.86);
        ctx.moveTo(s * 0.3, s * 0.86);
        ctx.lineTo(s * 0.7, s * 0.86);
        ctx.stroke();
        // Spricka i glaset
        ctx.beginPath();
        ctx.moveTo(s * 0.52, s * 0.14);
        ctx.lineTo(s * 0.44, s * 0.28);
        ctx.lineTo(s * 0.56, s * 0.36);
        ctx.lineTo(s * 0.48, s * 0.48);
        ctx.stroke();
        break;
      }
      case "arrows_up": {
        const drawArrow = (ax) => {
          ctx.beginPath();
          ctx.moveTo(ax, s * 0.74);
          ctx.lineTo(ax, s * 0.18);
          ctx.moveTo(ax - s * 0.14, s * 0.34);
          ctx.lineTo(ax, s * 0.16);
          ctx.lineTo(ax + s * 0.14, s * 0.34);
          ctx.stroke();
        };
        drawArrow(s * 0.3);
        drawArrow(s * 0.7);
        ctx.fillRect(s * 0.12, s * 0.82, s * 0.76, Math.max(3, s * 0.08));
        break;
      }
      case "warning": {
        ctx.beginPath();
        ctx.moveTo(s * 0.5, s * 0.12);
        ctx.lineTo(s * 0.9, s * 0.86);
        ctx.lineTo(s * 0.1, s * 0.86);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.5, s * 0.36);
        ctx.lineTo(s * 0.5, s * 0.62);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s * 0.5, s * 0.74, Math.max(2, s * 0.05), 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "no_knife": {
        ctx.beginPath();
        ctx.arc(s * 0.5, s * 0.5, s * 0.38, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.28, s * 0.68);
        ctx.lineTo(s * 0.72, s * 0.28);
        ctx.lineTo(s * 0.66, s * 0.44);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * 0.22, s * 0.22);
        ctx.lineTo(s * 0.78, s * 0.78);
        ctx.stroke();
        break;
      }
      case "wifi": {
        const cx = s * 0.5, cy = s * 0.78;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(3, s * 0.07), 0, Math.PI * 2);
        ctx.fill();
        [0.24, 0.42, 0.6].forEach((r) => {
          ctx.beginPath();
          ctx.arc(cx, cy, s * r, Math.PI * 1.22, Math.PI * 1.78);
          ctx.stroke();
        });
        break;
      }
      case "bolt": {
        ctx.beginPath();
        ctx.moveTo(s * 0.56, s * 0.08);
        ctx.lineTo(s * 0.22, s * 0.54);
        ctx.lineTo(s * 0.5, s * 0.54);
        ctx.lineTo(s * 0.42, s * 0.92);
        ctx.lineTo(s * 0.78, s * 0.44);
        ctx.lineTo(s * 0.5, s * 0.44);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "server": {
        [0.14, 0.42, 0.7].forEach((ry) => {
          ctx.strokeRect(s * 0.14, s * ry, s * 0.72, s * 0.2);
          ctx.fillRect(s * 0.22, s * (ry + 0.07), s * 0.08, s * 0.06);
          ctx.fillRect(s * 0.36, s * (ry + 0.07), s * 0.08, s * 0.06);
        });
        break;
      }
      case "battery": {
        ctx.strokeRect(s * 0.12, s * 0.28, s * 0.68, s * 0.44);
        ctx.fillRect(s * 0.8, s * 0.4, s * 0.1, s * 0.2);
        ctx.fillRect(s * 0.2, s * 0.36, s * 0.16, s * 0.28);
        ctx.fillRect(s * 0.4, s * 0.36, s * 0.16, s * 0.28);
        ctx.fillRect(s * 0.6, s * 0.36, s * 0.12, s * 0.28);
        break;
      }
      case "gift": {
        ctx.strokeRect(s * 0.16, s * 0.38, s * 0.68, s * 0.5);
        ctx.strokeRect(s * 0.12, s * 0.26, s * 0.76, s * 0.14);
        ctx.beginPath();
        ctx.moveTo(s * 0.5, s * 0.26);
        ctx.lineTo(s * 0.5, s * 0.88);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(s * 0.38, s * 0.2, s * 0.12, s * 0.08, -0.3, 0, Math.PI * 2);
        ctx.ellipse(s * 0.62, s * 0.2, s * 0.12, s * 0.08, 0.3, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "heart": {
        ctx.beginPath();
        ctx.moveTo(s * 0.5, s * 0.84);
        ctx.bezierCurveTo(s * 0.1, s * 0.56, s * 0.12, s * 0.2, s * 0.34, s * 0.2);
        ctx.bezierCurveTo(s * 0.44, s * 0.2, s * 0.5, s * 0.3, s * 0.5, s * 0.34);
        ctx.bezierCurveTo(s * 0.5, s * 0.3, s * 0.56, s * 0.2, s * 0.66, s * 0.2);
        ctx.bezierCurveTo(s * 0.88, s * 0.2, s * 0.9, s * 0.56, s * 0.5, s * 0.84);
        ctx.fill();
        break;
      }
      case "star": {
        const cx = s * 0.5, cy = s * 0.5, ro = s * 0.4, ri = s * 0.17;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? ro : ri;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "tag": {
        ctx.beginPath();
        ctx.moveTo(s * 0.14, s * 0.14);
        ctx.lineTo(s * 0.52, s * 0.14);
        ctx.lineTo(s * 0.88, s * 0.5);
        ctx.lineTo(s * 0.5, s * 0.88);
        ctx.lineTo(s * 0.14, s * 0.52);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s * 0.32, s * 0.32, s * 0.06, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "user": {
        ctx.beginPath();
        ctx.arc(s * 0.5, s * 0.32, s * 0.18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s * 0.5, s * 0.92, s * 0.34, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        break;
      }
      default:
        break;
    }
    ctx.restore();
  }

  // ===== RIT-HJÄLPARE =====
  function fitText(ctx, text, maxW, maxSize, minSize, bold = true, font = "Arial") {
    const str = String(text || "").trim();
    if (!str) return minSize;
    let sz = Math.round(maxSize);
    while (sz > minSize) {
      ctx.font = `${bold ? "bold " : ""}${sz}px "${font}", Arial, sans-serif`;
      if (ctx.measureText(str).width <= maxW) return sz;
      sz -= 2;
    }
    return minSize;
  }

  function drawFittedLine(ctx, text, x, y, maxW, maxSize, minSize, opts = {}) {
    const str = String(text || "").trim();
    if (!str) return 0;
    const { bold = true, align = "left", color = "#000000", font = "Arial", baseline = "top" } = opts;
    const sz = fitText(ctx, str, maxW, maxSize, minSize, bold, font);
    ctx.font = `${bold ? "bold " : ""}${sz}px "${font}", Arial, sans-serif`;
    ctx.fillStyle = color;
    ctx.textBaseline = baseline;
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
    ctx.textAlign = "left";
    return sz;
  }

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

  function drawHazardStripes(ctx, x, y, w, h) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#000000";
    const step = Math.max(18, Math.round(h * 1.4));
    for (let sx = x - h; sx < x + w + h; sx += step * 2) {
      ctx.beginPath();
      ctx.moveTo(sx, y + h);
      ctx.lineTo(sx + h, y);
      ctx.lineTo(sx + h + step, y);
      ctx.lineTo(sx + step, y + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDoubleVintageFrame(ctx, W, H) {
    const m = Math.max(6, Math.round(Math.min(W, H) * 0.03));
    const r = Math.max(10, Math.round(Math.min(W, H) * 0.06));
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = Math.max(3, Math.round(Math.min(W, H) * 0.014));
    roundRect(ctx, m, m, W - m * 2, H - m * 2, r);
    ctx.stroke();
    ctx.lineWidth = Math.max(2, Math.round(Math.min(W, H) * 0.006));
    roundRect(ctx, m + 9, m + 9, W - (m + 9) * 2, H - (m + 9) * 2, Math.max(4, r - 6));
    ctx.stroke();
  }

  function renderHeaderBannerLayout(ctx, W, H, { icon, bannerText, mainText, sub1, sub2, border = true }) {
    const m = Math.max(4, Math.round(Math.min(W, H) * 0.02));
    const hdrH = Math.round(H * 0.30);
    if (border) {
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = Math.max(3, Math.round(Math.min(W, H) * 0.01));
      ctx.strokeRect(m, m, W - m * 2, H - m * 2);
    }
    ctx.fillStyle = "#000000";
    ctx.fillRect(m, m, W - m * 2, hdrH);

    const pad = Math.round(W * 0.035);
    const iconS = icon ? Math.round(hdrH * 0.72) : 0;
    if (icon) {
      drawIcon(ctx, icon, m + pad, m + Math.round((hdrH - iconS) / 2), iconS, "#ffffff");
    }
    const textX = m + pad + (icon ? iconS + Math.round(W * 0.025) : 0);
    drawFittedLine(ctx, bannerText, textX, m + hdrH / 2, W - textX - m - pad, hdrH * 0.6, 14, {
      color: "#ffffff", bold: true, baseline: "middle"
    });

    const bodyY = m + hdrH + Math.round(H * 0.06);
    const bodyH = H - bodyY - m - Math.round(H * 0.04);
    const innerW = W - m * 2 - pad * 2;
    const lines = [mainText, sub1, sub2].filter((t) => t && String(t).trim() !== "");
    if (lines.length === 1) {
      drawFittedLine(ctx, lines[0], W / 2, bodyY + bodyH / 2, innerW, bodyH * 0.56, 16, {
        align: "center", baseline: "middle", bold: true
      });
    } else if (lines.length === 2) {
      drawFittedLine(ctx, lines[0], m + pad, bodyY + bodyH * 0.08, innerW, bodyH * 0.42, 16, { bold: true });
      drawFittedLine(ctx, lines[1], m + pad, bodyY + bodyH * 0.56, innerW, bodyH * 0.30, 14, { bold: false });
    } else if (lines.length >= 3) {
      drawFittedLine(ctx, lines[0], m + pad, bodyY + bodyH * 0.02, innerW, bodyH * 0.34, 15, { bold: true });
      drawFittedLine(ctx, lines[1], m + pad, bodyY + bodyH * 0.42, innerW, bodyH * 0.25, 13, { bold: false });
      drawFittedLine(ctx, lines[2], m + pad, bodyY + bodyH * 0.72, innerW, bodyH * 0.23, 12, { bold: false });
    }
  }

  function renderIconLeftLayout(ctx, W, H, { icon, title, line1, line2, doubleFrame = false }) {
    if (doubleFrame) {
      drawDoubleVintageFrame(ctx, W, H);
    } else {
      const m = Math.max(4, Math.round(Math.min(W, H) * 0.02));
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = Math.max(3, Math.round(Math.min(W, H) * 0.012));
      ctx.strokeRect(m, m, W - m * 2, H - m * 2);
    }
    const pad = Math.round(Math.min(W, H) * 0.08);
    const iconBox = Math.round(Math.min(H - pad * 2, W * 0.28));
    drawIcon(ctx, icon, pad, Math.round((H - iconBox) / 2), iconBox, "#000000");

    const divX = pad + iconBox + Math.round(W * 0.025);
    ctx.fillStyle = "#000000";
    ctx.fillRect(divX, pad, 3, H - pad * 2);

    const tx = divX + Math.round(W * 0.03);
    const tw = W - tx - pad;
    const extras = [line1, line2].filter((t) => t && String(t).trim() !== "");
    if (extras.length === 0) {
      drawFittedLine(ctx, title, tx + tw / 2, H / 2, tw, H * 0.34, 16, { align: "center", baseline: "middle", bold: true });
    } else if (extras.length === 1) {
      drawFittedLine(ctx, title, tx, H * 0.22, tw, H * 0.26, 16, { bold: true });
      drawFittedLine(ctx, extras[0], tx, H * 0.56, tw, H * 0.18, 13, { bold: false });
    } else {
      drawFittedLine(ctx, title, tx, H * 0.14, tw, H * 0.24, 15, { bold: true });
      drawFittedLine(ctx, extras[0], tx, H * 0.45, tw, H * 0.17, 13, { bold: true });
      drawFittedLine(ctx, extras[1], tx, H * 0.68, tw, H * 0.15, 12, { bold: false });
    }
  }

  function renderQrLayout(ctx, W, H, { qrText, icon, badge, title, line1, line2 }) {
    const m = Math.max(4, Math.round(Math.min(W, H) * 0.02));
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = Math.max(3, Math.round(Math.min(W, H) * 0.01));
    ctx.strokeRect(m, m, W - m * 2, H - m * 2);

    const pad = Math.round(Math.min(W, H) * 0.055);
    const qrBox = Math.round(Math.min(H - pad * 2, W * 0.44));
    const qrX = W - pad - qrBox;
    const qrY = Math.round((H - qrBox) / 2);

    if (window.QrCode && qrText) {
      window.QrCode.drawToCanvas(ctx, qrText, qrX, qrY, qrBox, 2);
    }

    const tx = pad + m;
    const tw = Math.max(60, qrX - tx - pad * 0.6);
    let cy = pad + m;

    if (badge) {
      const bH = Math.round(H * 0.16);
      ctx.fillStyle = "#000000";
      roundRect(ctx, tx, cy, tw, bH, 6);
      ctx.fill();
      const icS = icon ? Math.round(bH * 0.72) : 0;
      if (icon) drawIcon(ctx, icon, tx + 10, cy + Math.round((bH - icS) / 2), icS, "#ffffff");
      drawFittedLine(ctx, badge, tx + 12 + (icS ? icS + 8 : 0), cy + bH / 2, tw - icS - 24, bH * 0.6, 12, {
        color: "#ffffff", bold: true, baseline: "middle"
      });
      cy += bH + Math.round(H * 0.06);
    }

    drawFittedLine(ctx, title, tx, cy, tw, H * 0.18, 14, { bold: true });
    cy += Math.round(H * 0.23);
    if (line1) {
      drawFittedLine(ctx, line1, tx, cy, tw, H * 0.13, 12, { bold: true });
      cy += Math.round(H * 0.18);
    }
    if (line2) {
      drawFittedLine(ctx, line2, tx, cy, tw, H * 0.11, 11, { bold: false });
    }
  }

  // ===== ALLA 31 MALLAR =====
  const CATEGORIES = [
    "Alla",
    "Favoriter",
    "Mina mallar",
    "Hem & Förvaring",
    "Kök & Frys",
    "Frakt & Varning",
    "Teknik & Hemlabb",
    "Present & Dekor",
    "Kontor & QR"
  ];

  const TEMPLATES = [
    // ---------- HEM & FÖRVARING (6) ----------
    {
      id: "storage-box",
      name: "Förvaringslåda",
      category: "Hem & Förvaring",
      desc: "Tydlig svart toppbård med ikon + innehåll",
      fields: [
        { key: "category", label: "Kategori / Rum", defaultValue: "FÖRRÅD" },
        { key: "title", label: "Huvudinnehåll", defaultValue: "Vinterkläder" },
        { key: "items", label: "Detaljer", defaultValue: "Mössa, vantar, halsdukar" }
      ],
      render(ctx, W, H, v) {
        renderHeaderBannerLayout(ctx, W, H, {
          icon: "box", bannerText: v.category, mainText: v.title, sub1: v.items
        });
      }
    },
    {
      id: "moving-box",
      name: "Flyttkartong",
      category: "Hem & Förvaring",
      desc: "Stort rumsnamn + innehåll för flytt",
      fields: [
        { key: "room", label: "Rum", defaultValue: "KÖK" },
        { key: "contents", label: "Innehåll", defaultValue: "Tallrikar & glas" },
        { key: "note", label: "Notering", defaultValue: "ÖMTÅLIGT – HANTERAS VARSAMT" }
      ],
      render(ctx, W, H, v) {
        renderHeaderBannerLayout(ctx, W, H, {
          icon: "house", bannerText: `FLYTT · ${v.room}`, mainText: v.contents, sub1: v.note
        });
      }
    },
    {
      id: "garage-tools",
      name: "Garage & Verktyg",
      category: "Hem & Förvaring",
      desc: "Verktygsikon + kategori och dimension",
      fields: [
        { key: "title", label: "Verktyg / Del", defaultValue: "SKRUV & PLUGG" },
        { key: "spec", label: "Storlek / Typ", defaultValue: "Träskruv 4×40 / 5×60 mm" },
        { key: "loc", label: "Hylla / Plats", defaultValue: "Garage – Hylla B2" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, {
          icon: "wrench", title: v.title, line1: v.spec, line2: v.loc
        });
      }
    },
    {
      id: "recycling",
      name: "Sortering / Återvinning",
      category: "Hem & Förvaring",
      desc: "Tydlig sopsorteringsetikett med symbol",
      fields: [
        { key: "type", label: "Fraktion", defaultValue: "PLASTFÖRPACKNINGAR" },
        { key: "examples", label: "Exempel", defaultValue: "Burkar, påsar, lock, folie" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, {
          icon: "recycle", title: v.type, line1: v.examples
        });
      }
    },
    {
      id: "wardrobe-shoebox",
      name: "Garderob / Skolåda",
      category: "Hem & Förvaring",
      desc: "Stilren dubbelram för kläder & skor",
      fields: [
        { key: "item", label: "Plagg / Skor", defaultValue: "Löparskor" },
        { key: "detail", label: "Storlek / Färg", defaultValue: "Stl 43 · Svart / Blå" },
        { key: "season", label: "Säsong / Ägare", defaultValue: "Vår & Sommar" }
      ],
      render(ctx, W, H, v) {
        drawDoubleVintageFrame(ctx, W, H);
        const pad = Math.round(W * 0.08);
        drawFittedLine(ctx, v.item, W / 2, H * 0.18, W - pad * 2, H * 0.28, 16, { align: "center", bold: true });
        ctx.fillStyle = "#000000";
        ctx.fillRect(W * 0.22, H * 0.52, W * 0.56, 3);
        drawFittedLine(ctx, v.detail, W / 2, H * 0.58, W - pad * 2, H * 0.15, 13, { align: "center", bold: true });
        drawFittedLine(ctx, v.season, W / 2, H * 0.76, W - pad * 2, H * 0.12, 11, { align: "center", bold: false });
      }
    },
    {
      id: "hazard-notice",
      name: "Varningsbård / Obs!",
      category: "Hem & Förvaring",
      desc: "Randig varningsbård upptill & nedtill",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "RÖR EJ!" },
        { key: "msg", label: "Meddelande", defaultValue: "Pågående projekt – fråga först" }
      ],
      render(ctx, W, H, v) {
        const barH = Math.max(22, Math.round(H * 0.16));
        drawHazardStripes(ctx, 4, 4, W - 8, barH);
        drawHazardStripes(ctx, 4, H - barH - 4, W - 8, barH);
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3;
        ctx.strokeRect(4, 4, W - 8, H - 8);
        const midY = barH + 8;
        const midH = H - (barH + 8) * 2;
        drawFittedLine(ctx, v.title, W / 2, midY + midH * 0.12, W * 0.88, midH * 0.48, 18, { align: "center", bold: true });
        drawFittedLine(ctx, v.msg, W / 2, midY + midH * 0.65, W * 0.88, midH * 0.26, 13, { align: "center", bold: false });
      }
    },

    // ---------- KÖK & FRYS (5) ----------
    {
      id: "freezer-date",
      name: "Frys-etikett (Datum)",
      category: "Kök & Frys",
      desc: "Snöflinga + innehåll, infryst & bäst före",
      fields: [
        { key: "food", label: "Innehåll", defaultValue: "Köttfärssås (4 port)" },
        { key: "frozen", label: "Infryst datum", defaultValue: todayIso() },
        { key: "bestBefore", label: "Bäst före / Notering", defaultValue: "3 månader i frys" }
      ],
      render(ctx, W, H, v) {
        renderHeaderBannerLayout(ctx, W, H, {
          icon: "snowflake", bannerText: "FRYS-ETIKETT", mainText: v.food,
          sub1: v.frozen ? `Infryst: ${v.frozen}` : "",
          sub2: v.bestBefore ? `Obs: ${v.bestBefore}` : ""
        });
      }
    },
    {
      id: "spice-jar",
      name: "Kryddburk (Klassisk)",
      category: "Kök & Frys",
      desc: "Elegant dubbelram för kryddor & skafferi",
      fields: [
        { key: "spice", label: "Krydda / Vara", defaultValue: "OREGANO" },
        { key: "sub", label: "Undertext", defaultValue: "Ekologisk · Torkad" }
      ],
      render(ctx, W, H, v) {
        drawDoubleVintageFrame(ctx, W, H);
        const pad = Math.round(W * 0.09);
        const leafS = Math.round(Math.min(W, H) * 0.16);
        drawIcon(ctx, "leaf", Math.round((W - leafS) / 2), Math.round(H * 0.12), leafS, "#000000");
        drawFittedLine(ctx, v.spice, W / 2, H * 0.36, W - pad * 2, H * 0.28, 16, { align: "center", bold: true });
        drawFittedLine(ctx, v.sub, W / 2, H * 0.70, W - pad * 2, H * 0.14, 12, { align: "center", bold: false });
      }
    },
    {
      id: "meal-prep",
      name: "Matlåda / Kylskåp",
      category: "Kök & Frys",
      desc: "Rätt, tillagningsdatum & håller till",
      fields: [
        { key: "dish", label: "Maträtt", defaultValue: "Kycklinggryta med ris" },
        { key: "cooked", label: "Tillagad", defaultValue: todayIso() },
        { key: "note", label: "Allergi / Håller till", defaultValue: "Laktosfri · Ät inom 4 dagar" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, {
          icon: "leaf", title: v.dish,
          line1: v.cooked ? `Tillagad: ${v.cooked}` : "",
          line2: v.note
        });
      }
    },
    {
      id: "homemade-jam",
      name: "Hemgjort / Sylt",
      category: "Kök & Frys",
      desc: "Dekorativ burketikett för sylt & bak",
      fields: [
        { key: "product", label: "Produkt", defaultValue: "Jordgubbssylt" },
        { key: "maker", label: "Gjord av", defaultValue: "Hemkokt med kärlek" },
        { key: "date", label: "Datum", defaultValue: todayIso() }
      ],
      render(ctx, W, H, v) {
        drawDoubleVintageFrame(ctx, W, H);
        const pad = Math.round(W * 0.1);
        drawFittedLine(ctx, "★ HEMGJORT ★", W / 2, H * 0.14, W - pad * 2, H * 0.12, 11, { align: "center", bold: true });
        drawFittedLine(ctx, v.product, W / 2, H * 0.30, W - pad * 2, H * 0.28, 16, { align: "center", bold: true });
        drawFittedLine(ctx, v.maker, W / 2, H * 0.64, W - pad * 2, H * 0.13, 11, { align: "center", bold: false });
        drawFittedLine(ctx, v.date, W / 2, H * 0.79, W - pad * 2, H * 0.11, 10, { align: "center", bold: true });
      }
    },
    {
      id: "opened-date",
      name: "Öppnad förpackning",
      category: "Kök & Frys",
      desc: "Håll koll på när burken/mjölken öppnades",
      fields: [
        { key: "item", label: "Vara", defaultValue: "Pesto / Sås" },
        { key: "opened", label: "Öppnad", defaultValue: todayIso() },
        { key: "shelf", label: "Hållbarhet", defaultValue: "Håller 5 dagar i kyl" }
      ],
      render(ctx, W, H, v) {
        renderHeaderBannerLayout(ctx, W, H, {
          icon: "warning", bannerText: "ÖPPNAD", mainText: v.item,
          sub1: v.opened ? `Datum: ${v.opened}` : "", sub2: v.shelf
        });
      }
    },

    // ---------- FRAKT & VARNING (5) ----------
    {
      id: "fragile-glass",
      name: "BRÄCKLIGT / FRAGILE",
      category: "Frakt & Varning",
      desc: "Klassisk fraktetikett med sprucket glas",
      fields: [
        { key: "title", label: "Huvudtext", defaultValue: "BRÄCKLIGT" },
        { key: "sub", label: "Undertext", defaultValue: "FRAGILE · HANTERAS VARSAMT" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, { icon: "fragile", title: v.title, line1: v.sub });
      }
    },
    {
      id: "this-side-up",
      name: "DENNA SIDA UPP",
      category: "Frakt & Varning",
      desc: "Två stora uppåtpilar + tydlig text",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "DENNA SIDA UPP" },
        { key: "sub", label: "Undertext", defaultValue: "THIS SIDE UP" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, { icon: "arrows_up", title: v.title, line1: v.sub });
      }
    },
    {
      id: "handle-care",
      name: "HANTERAS VARSAMT",
      category: "Frakt & Varning",
      desc: "Varningstriangel + tydligt budskap",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "HANTERAS VARSAMT" },
        { key: "sub", label: "Detalj", defaultValue: "Känslig elektronik inuti" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, { icon: "warning", title: v.title, line1: v.sub });
      }
    },
    {
      id: "no-knife",
      name: "ÖPPNA EJ MED KNIV",
      category: "Frakt & Varning",
      desc: "Förbudssymbol mot kniv vid uppackning",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "ÖPPNA EJ MED KNIV" },
        { key: "sub", label: "Undertext", defaultValue: "DO NOT USE BLADE TO OPEN" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, { icon: "no_knife", title: v.title, line1: v.sub });
      }
    },
    {
      id: "parcel-return",
      name: "Paket / Retur-ID (QR)",
      category: "Frakt & Varning",
      desc: "Order-/spårningsnummer med skannbar QR",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "RETURPAKET" },
        { key: "orderId", label: "Order- / Kolli-ID", defaultValue: "ORD-2026-48291" },
        { key: "sender", label: "Avsändare", defaultValue: "Göran Ageton" }
      ],
      render(ctx, W, H, v) {
        renderQrLayout(ctx, W, H, {
          qrText: v.orderId || "ORDER", icon: "box", badge: v.title,
          title: v.orderId, line1: v.sender ? `Avs: ${v.sender}` : ""
        });
      }
    },

    // ---------- TEKNIK & HEMLABB (6) ----------
    {
      id: "wifi-qr",
      name: "WiFi-nätverk (QR-kod)",
      category: "Teknik & Hemlabb",
      desc: "Skanna med mobilen för att ansluta direkt!",
      fields: [
        { key: "ssid", label: "WiFi-namn (SSID)", defaultValue: "Hemma-Gast" },
        { key: "pass", label: "Lösenord", defaultValue: "Valkommen2026" },
        { key: "sec", label: "Säkerhet", defaultValue: "WPA", type: "select", options: ["WPA", "WEP", "nopass"] }
      ],
      render(ctx, W, H, v) {
        const sec = v.sec || "WPA";
        const qr = `WIFI:T:${sec};S:${escapeWifi(v.ssid)};P:${escapeWifi(v.pass)};;`;
        renderQrLayout(ctx, W, H, {
          qrText: qr, icon: "wifi", badge: "SKANNA FÖR WIFI",
          title: v.ssid || "WiFi",
          line1: sec === "nopass" ? "Öppet nätverk" : `Lösen: ${v.pass}`,
          line2: "Peka kameran mot QR-koden"
        });
      }
    },
    {
      id: "cable-charger",
      name: "Kabel & Laddare",
      category: "Teknik & Hemlabb",
      desc: "Märk nätadaptrar så du aldrig blandar ihop dem",
      fields: [
        { key: "device", label: "Enhet", defaultValue: "Phomemo D450BT" },
        { key: "spec", label: "Spänning / Effekt", defaultValue: "24V · 2.5A (60W)" },
        { key: "note", label: "Extra info", defaultValue: "USB-C / DC-plugg" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, { icon: "bolt", title: v.device, line1: v.spec, line2: v.note });
      }
    },
    {
      id: "server-network",
      name: "Server / Hemlabb",
      category: "Teknik & Hemlabb",
      desc: "Hostname, IP-adress & roll för router/Pi/NAS",
      fields: [
        { key: "host", label: "Hostname / Enhet", defaultValue: "Pi-Hole-1" },
        { key: "ip", label: "IP-adress", defaultValue: "192.168.1.10" },
        { key: "role", label: "Roll / Port", defaultValue: "DNS · LAN Port 1" }
      ],
      render(ctx, W, H, v) {
        renderHeaderBannerLayout(ctx, W, H, {
          icon: "server", bannerText: v.host, mainText: v.ip, sub1: v.role
        });
      }
    },
    {
      id: "battery-status",
      name: "Batteri / Laddad",
      category: "Teknik & Hemlabb",
      desc: "Märk batterier med typ och ladddatum",
      fields: [
        { key: "name", label: "Batteri / Enhet", defaultValue: "18V Skruvdragare #1" },
        { key: "date", label: "Laddad datum", defaultValue: todayIso() },
        { key: "spec", label: "Kapacitet", defaultValue: "5.0 Ah · Li-Ion" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, {
          icon: "battery", title: v.name,
          line1: v.date ? `Laddad: ${v.date}` : "", line2: v.spec
        });
      }
    },
    {
      id: "smarthome-qr",
      name: "Smart Hem / Manual (QR)",
      category: "Teknik & Hemlabb",
      desc: "QR-länk till dashboard, manual eller enhet",
      fields: [
        { key: "device", label: "Enhet", defaultValue: "Värmepump / Router" },
        { key: "room", label: "Plats / Info", defaultValue: "Tvättstuga · Admin" },
        { key: "url", label: "URL / Länk", defaultValue: "http://192.168.1.1" }
      ],
      render(ctx, W, H, v) {
        renderQrLayout(ctx, W, H, {
          qrText: v.url || "http://192.168.1.1", icon: "server", badge: "SMART HEM",
          title: v.device, line1: v.room, line2: v.url
        });
      }
    },
    {
      id: "fuse-panel",
      name: "Elskåp / Säkring",
      category: "Teknik & Hemlabb",
      desc: "Tydlig märkning för gruppcentral",
      fields: [
        { key: "group", label: "Grupp / Ampere", defaultValue: "GRUPP 4 · 10A" },
        { key: "desc", label: "Förbrukare", defaultValue: "Kök – Uttag & Diskmaskin" }
      ],
      render(ctx, W, H, v) {
        renderHeaderBannerLayout(ctx, W, H, {
          icon: "bolt", bannerText: v.group, mainText: v.desc
        });
      }
    },

    // ---------- PRESENT & DEKOR (4) ----------
    {
      id: "gift-tag",
      name: "Presentetikett (Till/Från)",
      category: "Present & Dekor",
      desc: "Fin ram med paketikon för presenter",
      fields: [
        { key: "to", label: "Till", defaultValue: "Anna" },
        { key: "from", label: "Från", defaultValue: "Göran" },
        { key: "note", label: "Hälsning", defaultValue: "Hoppas du gillar den!" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, {
          icon: "gift",
          title: v.to ? `Till: ${v.to}` : "Till:",
          line1: v.from ? `Från: ${v.from}` : "",
          line2: v.note,
          doubleFrame: true
        });
      }
    },
    {
      id: "congrats",
      name: "Grattis!",
      category: "Present & Dekor",
      desc: "Festlig födelsedags- & gratulationsetikett",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GRATTIS!" },
        { key: "name", label: "Namn / Hälsning", defaultValue: "Ha en fantastisk dag!" },
        { key: "from", label: "Från", defaultValue: "Önskar vi alla" }
      ],
      render(ctx, W, H, v) {
        drawDoubleVintageFrame(ctx, W, H);
        const starS = Math.round(Math.min(W, H) * 0.16);
        drawIcon(ctx, "star", Math.round(W * 0.09), Math.round((H - starS) / 2), starS);
        drawIcon(ctx, "star", W - Math.round(W * 0.09) - starS, Math.round((H - starS) / 2), starS);
        const innerW = W - (Math.round(W * 0.11) + starS) * 2;
        drawFittedLine(ctx, v.title, W / 2, H * 0.16, innerW, H * 0.28, 16, { align: "center", bold: true });
        drawFittedLine(ctx, v.name, W / 2, H * 0.50, innerW, H * 0.16, 12, { align: "center", bold: true });
        drawFittedLine(ctx, v.from, W / 2, H * 0.72, innerW, H * 0.13, 11, { align: "center", bold: false });
      }
    },
    {
      id: "christmas",
      name: "God Jul",
      category: "Present & Dekor",
      desc: "Julklappsetikett med snöflinga & dubbelram",
      fields: [
        { key: "title", label: "Hälsning", defaultValue: "GOD JUL!" },
        { key: "to", label: "Till", defaultValue: "Familjen" },
        { key: "from", label: "Från", defaultValue: "Tomten" }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, {
          icon: "snowflake", title: v.title,
          line1: v.to ? `Till: ${v.to}` : "",
          line2: v.from ? `Från: ${v.from}` : "",
          doubleFrame: true
        });
      }
    },
    {
      id: "handmade-love",
      name: "Handgjort med kärlek",
      category: "Present & Dekor",
      desc: "Hjärta + fin ram för hantverk & bak",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "Handgjort med kärlek" },
        { key: "by", label: "Av", defaultValue: "Skapat av mig" },
        { key: "date", label: "Datum / År", defaultValue: String(new Date().getFullYear()) }
      ],
      render(ctx, W, H, v) {
        renderIconLeftLayout(ctx, W, H, {
          icon: "heart", title: v.title, line1: v.by, line2: v.date, doubleFrame: true
        });
      }
    },

    // ---------- KONTOR & QR (5) ----------
    {
      id: "binder-spine",
      name: "Pärmrygg / Arkiv",
      category: "Kontor & QR",
      desc: "Tydlig pärmetikett med årtal-badge",
      fields: [
        { key: "year", label: "Årtal / Kod", defaultValue: String(new Date().getFullYear()) },
        { key: "title", label: "Rubrik", defaultValue: "KVITTON & GARANTIER" },
        { key: "sub", label: "Undertext", defaultValue: "Elektronik, hem & bil" }
      ],
      render(ctx, W, H, v) {
        const m = Math.max(4, Math.round(Math.min(W, H) * 0.02));
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3;
        ctx.strokeRect(m, m, W - m * 2, H - m * 2);
        const sideW = Math.round(W * 0.26);
        ctx.fillStyle = "#000000";
        ctx.fillRect(m, m, sideW, H - m * 2);
        drawFittedLine(ctx, v.year, m + sideW / 2, H / 2, sideW - 16, H * 0.34, 16, {
          color: "#ffffff", align: "center", baseline: "middle", bold: true
        });
        const tx = m + sideW + Math.round(W * 0.04);
        const tw = W - tx - m - Math.round(W * 0.03);
        drawFittedLine(ctx, v.title, tx, H * 0.24, tw, H * 0.24, 16, { bold: true });
        drawFittedLine(ctx, v.sub, tx, H * 0.58, tw, H * 0.16, 12, { bold: false });
      }
    },
    {
      id: "url-qr",
      name: "Länk / Hemsida (QR)",
      category: "Kontor & QR",
      desc: "Skannbar QR-kod till valfri webbsida",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "Skanna länken" },
        { key: "url", label: "Webbadress (URL)", defaultValue: "https://etikettskrivare-d450bt.vercel.app" },
        { key: "note", label: "Beskrivning", defaultValue: "Öppnas direkt i mobilen" }
      ],
      render(ctx, W, H, v) {
        renderQrLayout(ctx, W, H, {
          qrText: v.url || "https://example.com", badge: "QR-LÄNK",
          title: v.title, line1: v.note, line2: v.url
        });
      }
    },
    {
      id: "vcard-qr",
      name: "Kontaktkort / vCard (QR)",
      category: "Kontor & QR",
      desc: "Skanna för att spara kontakt i telefonen",
      fields: [
        { key: "name", label: "Namn", defaultValue: "Göran Ageton" },
        { key: "phone", label: "Telefon", defaultValue: "+46 70 000 00 00" },
        { key: "email", label: "E-post", defaultValue: "namn@exempel.se" }
      ],
      render(ctx, W, H, v) {
        const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${v.name || ""}\nTEL:${v.phone || ""}\nEMAIL:${v.email || ""}\nEND:VCARD`;
        renderQrLayout(ctx, W, H, {
          qrText: vcard, icon: "user", badge: "KONTAKT",
          title: v.name, line1: v.phone, line2: v.email
        });
      }
    },
    {
      id: "name-badge",
      name: "Namnskylt / Besökare",
      category: "Kontor & QR",
      desc: "Klassisk 'HEJ! JAG HETER'-namnskylt",
      fields: [
        { key: "banner", label: "Topptext", defaultValue: "HEJ! JAG HETER" },
        { key: "name", label: "Namn", defaultValue: "Göran" },
        { key: "role", label: "Roll / Företag", defaultValue: "Utvecklare" }
      ],
      render(ctx, W, H, v) {
        renderHeaderBannerLayout(ctx, W, H, {
          icon: "user", bannerText: v.banner, mainText: v.name, sub1: v.role
        });
      }
    },
    {
      id: "price-tag",
      name: "Prislapp / Loppis",
      category: "Kontor & QR",
      desc: "Stor tydlig prislapp med artikel & kommentar",
      fields: [
        { key: "item", label: "Artikel", defaultValue: "Retro-lampa i mässing" },
        { key: "price", label: "Pris", defaultValue: "150 kr" },
        { key: "note", label: "Info", defaultValue: "Swish går bra · Fint skick" }
      ],
      render(ctx, W, H, v) {
        const m = Math.max(4, Math.round(Math.min(W, H) * 0.02));
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3;
        ctx.strokeRect(m, m, W - m * 2, H - m * 2);

        const priceW = Math.round(W * 0.36);
        const priceX = W - m - priceW;
        ctx.fillStyle = "#000000";
        ctx.fillRect(priceX, m, priceW, H - m * 2);
        drawFittedLine(ctx, v.price, priceX + priceW / 2, H / 2, priceW - 18, H * 0.34, 16, {
          color: "#ffffff", align: "center", baseline: "middle", bold: true
        });

        const pad = Math.round(W * 0.04);
        const tagS = Math.round(Math.min(W, H) * 0.18);
        drawIcon(ctx, "tag", m + pad, m + pad, tagS);
        const tw = priceX - m - pad * 2;
        drawFittedLine(ctx, v.item, m + pad, m + pad + tagS + Math.round(H * 0.05), tw, H * 0.22, 14, { bold: true });
        drawFittedLine(ctx, v.note, m + pad, H - m - pad - Math.round(H * 0.16), tw, H * 0.13, 11, { bold: false });
      }
    }
  ];

  window.LabelTemplates = {
    CATEGORIES,
    TEMPLATES,
    getById(id) {
      return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
    }
  };
})();
