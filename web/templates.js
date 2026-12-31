(() => {
  "use strict";

  // 56 moderna, Labelife-inspirerade etikettmallar för Phomemo D450BT (203 DPI).
  // Alla mallar stödjer valbar ram (14 ramar) och valbart motiv/bild (37+ vektorillustrationer) från window.LabelArtwork.

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function escapeWifi(s) {
    return String(s || "").replace(/([\\;,:"])/g, "\\$1");
  }

  function fitText(ctx, text, maxW, maxSize, minSize, bold = true, font = "Arial", canvasH = 400) {
    const str = String(text || "").trim();
    if (!str) return Math.max(6, Math.round(minSize * Math.min(1, canvasH / 400)));
    const effMin = Math.max(6, Math.round(minSize * Math.min(1, canvasH / 400)));
    let sz = Math.max(effMin, Math.round(maxSize));
    while (sz > effMin) {
      ctx.font = `${bold ? "bold " : ""}${sz}px "${font}", Arial, sans-serif`;
      if (ctx.measureText(str).width <= maxW) return sz;
      sz -= 1;
    }
    return effMin;
  }

  function drawFittedLine(ctx, text, x, y, maxW, maxSize, minSize, opts = {}) {
    const str = String(text || "").trim();
    if (!str) return 0;
    const { bold = true, align = "left", color = "#000000", font = "Arial", baseline = "top", canvasH = 400, shadow3d = false } = opts;
    const sz = fitText(ctx, str, maxW, maxSize, minSize, bold, font, canvasH);
    ctx.font = `${bold ? "bold " : ""}${sz}px "${font}", Arial, sans-serif`;
    ctx.fillStyle = color;
    ctx.textBaseline = baseline;
    ctx.textAlign = align;
    if (shadow3d && ctx._isRecorder) {
      ctx._nextShadow3d = true;
      ctx.fillText(str, x, y);
      ctx._nextShadow3d = false;
    } else if (shadow3d) {
      const dOff = Math.max(2, Math.round(sz * 0.075));
      const haloW = Math.max(2, Math.round(sz * 0.055));
      ctx.save();
      ctx.fillStyle = "#000000";
      ctx.fillText(str, x + dOff, y + dOff);
      ctx.lineWidth = haloW;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#ffffff";
      ctx.strokeText(str, x, y);
      ctx.fillStyle = color;
      ctx.fillText(str, x, y);
      ctx.restore();
    } else {
      ctx.fillText(str, x, y);
    }
    ctx.textAlign = "left";
    return sz;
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

  // ===== 6 MODERNA LAYOUTMOTORER (använder LabelArtwork.drawFrame + drawIcon) =====

  function layoutBanner(ctx, W, H, { frame, icon, bannerText, mainText, sub1, sub2 }) {
    const A = window.LabelArtwork;
    const padX = Math.round(W * 0.055);
    const padY = Math.round(H * 0.08);
    const hdrH = Math.round(H * 0.25);

    A.drawFrame(ctx, frame, W, H);
    ctx.fillStyle = "#000000";
    A.roundRect(ctx, padX, padY, W - padX * 2, hdrH, 8);
    ctx.fill();

    const iconS = (icon && icon !== "none") ? Math.round(hdrH * 0.72) : 0;
    if (iconS) {
      A.drawIcon(ctx, icon, padX + 12, padY + Math.round((hdrH - iconS) / 2), iconS, "#ffffff");
    }
    const tx = padX + 14 + (iconS ? iconS + 10 : 0);
    drawFittedLine(ctx, bannerText, tx, padY + hdrH / 2, W - tx - padX - 10, hdrH * 0.62, 13, {
      color: "#ffffff", bold: true, baseline: "middle", canvasH: H
    });

    const bodyY = padY + hdrH + Math.round(H * 0.05);
    const bodyH = H - bodyY - padY;
    const innerW = W - padX * 2 - 8;
    const lines = [mainText, sub1, sub2].filter((t) => t && String(t).trim() !== "");
    if (lines.length === 1) {
      drawFittedLine(ctx, lines[0], W / 2, bodyY + bodyH / 2, innerW, bodyH * 0.54, 16, { align: "center", baseline: "middle", bold: true, canvasH: H });
    } else if (lines.length === 2) {
      drawFittedLine(ctx, lines[0], padX + 4, bodyY + bodyH * 0.06, innerW, bodyH * 0.42, 15, { bold: true, canvasH: H });
      drawFittedLine(ctx, lines[1], padX + 4, bodyY + bodyH * 0.55, innerW, bodyH * 0.30, 13, { bold: false, canvasH: H });
    } else if (lines.length >= 3) {
      drawFittedLine(ctx, lines[0], padX + 4, bodyY + bodyH * 0.02, innerW, bodyH * 0.34, 14, { bold: true, canvasH: H });
      drawFittedLine(ctx, lines[1], padX + 4, bodyY + bodyH * 0.42, innerW, bodyH * 0.24, 12, { bold: false, canvasH: H });
      drawFittedLine(ctx, lines[2], padX + 4, bodyY + bodyH * 0.72, innerW, bodyH * 0.22, 11, { bold: false, canvasH: H });
    }
  }

  function layoutStickerLeft(ctx, W, H, { frame, icon, eyebrow, title, line1, line2, divider = true }) {
    const A = window.LabelArtwork;
    A.drawFrame(ctx, frame, W, H);

    const padX = Math.round(W * 0.07);
    const padY = Math.round(H * 0.11);
    const hasIcon = icon && icon !== "none";
    const iconBox = hasIcon ? Math.round(Math.min(H - padY * 2, W * 0.30)) : 0;

    if (hasIcon) {
      A.drawIcon(ctx, icon, padX, Math.round((H - iconBox) / 2), iconBox, "#000000");
    }

    let tx = padX;
    if (hasIcon) {
      if (divider) {
        const divX = padX + iconBox + Math.round(W * 0.025);
        ctx.fillStyle = "#000000";
        ctx.fillRect(divX, padY + 6, 3, H - (padY + 6) * 2);
        tx = divX + Math.round(W * 0.03);
      } else {
        tx = padX + iconBox + Math.round(W * 0.04);
      }
    }
    const tw = Math.max(60, W - tx - padX);

    let cy = padY + 2;
    if (eyebrow && String(eyebrow).trim()) {
      const pillH = Math.round(H * 0.13);
      ctx.fillStyle = "#000000";
      A.roundRect(ctx, tx, cy, Math.min(tw, Math.round(tw * 0.75)), pillH, 6);
      ctx.fill();
      drawFittedLine(ctx, eyebrow, tx + 10, cy + pillH / 2, Math.round(tw * 0.75) - 20, pillH * 0.62, 10, {
        color: "#ffffff", bold: true, baseline: "middle", canvasH: H
      });
      cy += pillH + Math.round(H * 0.04);
    }

    const extras = [line1, line2].filter((t) => t && String(t).trim() !== "");
    const remH = H - cy - padY;
    if (extras.length === 0) {
      drawFittedLine(ctx, title, tx + (hasIcon ? 0 : tw / 2), cy + remH / 2, tw, remH * 0.48, 16, {
        align: hasIcon ? "left" : "center", baseline: "middle", bold: true, canvasH: H
      });
    } else if (extras.length === 1) {
      drawFittedLine(ctx, title, tx, cy + remH * 0.06, tw, remH * 0.42, 15, { bold: true, canvasH: H });
      drawFittedLine(ctx, extras[0], tx, cy + remH * 0.56, tw, remH * 0.28, 12, { bold: false, canvasH: H });
    } else {
      drawFittedLine(ctx, title, tx, cy + remH * 0.02, tw, remH * 0.34, 14, { bold: true, canvasH: H });
      drawFittedLine(ctx, extras[0], tx, cy + remH * 0.42, tw, remH * 0.24, 12, { bold: true, canvasH: H });
      drawFittedLine(ctx, extras[1], tx, cy + remH * 0.72, tw, remH * 0.21, 11, { bold: false, canvasH: H });
    }
  }

  function layoutCenteredCard(ctx, W, H, { frame, icon, eyebrow, title, sub1, sub2, sideStars = false }) {
    const A = window.LabelArtwork;
    A.drawFrame(ctx, frame, W, H);

    const padX = Math.round(W * 0.09);
    const padY = Math.round(H * 0.10);
    const hasIcon = icon && icon !== "none";
    const innerW = W - padX * 2;
    let cy = padY;

    if (sideStars) {
      const st = Math.round(Math.min(W, H) * 0.07);
      A.drawMiniStar(ctx, padX * 0.9, H * 0.5, st, "#000000");
      A.drawMiniStar(ctx, W - padX * 0.9, H * 0.5, st, "#000000");
    }

    if (hasIcon) {
      const icS = Math.round(Math.min(W, H) * 0.24);
      A.drawIcon(ctx, icon, Math.round((W - icS) / 2), cy, icS, "#000000");
      cy += icS + Math.round(H * 0.02);
    } else if (eyebrow) {
      drawFittedLine(ctx, eyebrow, W / 2, cy, innerW, H * 0.11, 10, { align: "center", bold: true, canvasH: H });
      cy += Math.round(H * 0.14);
    }

    const remH = H - cy - padY;
    const subs = [sub1, sub2].filter((t) => t && String(t).trim() !== "");
    if (subs.length === 0) {
      drawFittedLine(ctx, title, W / 2, cy + remH / 2, innerW, remH * 0.58, 16, { align: "center", baseline: "middle", bold: true, canvasH: H });
    } else if (subs.length === 1) {
      drawFittedLine(ctx, title, W / 2, cy + remH * 0.06, innerW, remH * 0.48, 15, { align: "center", bold: true, canvasH: H });
      drawFittedLine(ctx, subs[0], W / 2, cy + remH * 0.62, innerW, remH * 0.28, 11, { align: "center", bold: false, canvasH: H });
    } else {
      drawFittedLine(ctx, title, W / 2, cy + remH * 0.02, innerW, remH * 0.38, 14, { align: "center", bold: true, canvasH: H });
      drawFittedLine(ctx, subs[0], W / 2, cy + remH * 0.48, innerW, remH * 0.24, 11, { align: "center", bold: true, canvasH: H });
      drawFittedLine(ctx, subs[1], W / 2, cy + remH * 0.76, innerW, remH * 0.20, 10, { align: "center", bold: false, canvasH: H });
    }
  }

  function layoutSplitSide(ctx, W, H, { frame, icon, sideText, title, sub1, sub2, sideRight = false }) {
    const A = window.LabelArtwork;
    A.drawFrame(ctx, frame, W, H);

    const padX = Math.round(W * 0.055);
    const padY = Math.round(H * 0.085);
    const sideW = Math.round(W * 0.30);
    const sideX = sideRight ? W - padX - sideW : padX;

    ctx.fillStyle = "#000000";
    A.roundRect(ctx, sideX, padY, sideW, H - padY * 2, 8);
    ctx.fill();

    const hasIcon = icon && icon !== "none";
    if (hasIcon && sideText) {
      const icS = Math.round(Math.min(sideW * 0.56, (H - padY * 2) * 0.48));
      A.drawIcon(ctx, icon, sideX + Math.round((sideW - icS) / 2), padY + Math.round((H - padY * 2) * 0.10), icS, "#ffffff");
      drawFittedLine(ctx, sideText, sideX + sideW / 2, H - padY - Math.round((H - padY * 2) * 0.20), sideW - 18, H * 0.16, 11, {
        color: "#ffffff", align: "center", baseline: "middle", bold: true, canvasH: H
      });
    } else if (hasIcon) {
      const icS = Math.round(Math.min(sideW * 0.72, (H - padY * 2) * 0.72));
      A.drawIcon(ctx, icon, sideX + Math.round((sideW - icS) / 2), Math.round((H - icS) / 2), icS, "#ffffff");
    } else {
      drawFittedLine(ctx, sideText, sideX + sideW / 2, H / 2, sideW - 18, H * 0.30, 14, {
        color: "#ffffff", align: "center", baseline: "middle", bold: true, canvasH: H
      });
    }

    const tx = sideRight ? padX + 8 : sideX + sideW + Math.round(W * 0.035);
    const tw = W - padX * 2 - sideW - Math.round(W * 0.045);
    const extras = [sub1, sub2].filter((t) => t && String(t).trim() !== "");
    if (extras.length === 0) {
      drawFittedLine(ctx, title, tx, H / 2, tw, H * 0.28, 15, { baseline: "middle", bold: true, canvasH: H });
    } else if (extras.length === 1) {
      drawFittedLine(ctx, title, tx, padY + (H - padY * 2) * 0.12, tw, H * 0.25, 14, { bold: true, canvasH: H });
      drawFittedLine(ctx, extras[0], tx, padY + (H - padY * 2) * 0.56, tw, H * 0.16, 12, { bold: false, canvasH: H });
    } else {
      drawFittedLine(ctx, title, tx, padY + (H - padY * 2) * 0.06, tw, H * 0.23, 14, { bold: true, canvasH: H });
      drawFittedLine(ctx, extras[0], tx, padY + (H - padY * 2) * 0.44, tw, H * 0.16, 12, { bold: true, canvasH: H });
      drawFittedLine(ctx, extras[1], tx, padY + (H - padY * 2) * 0.72, tw, H * 0.14, 11, { bold: false, canvasH: H });
    }
  }

  function layoutQrCard(ctx, W, H, { frame, icon, qrText, badge, title, line1, line2 }) {
    const A = window.LabelArtwork;
    A.drawFrame(ctx, frame, W, H);

    const pad = Math.round(Math.min(W, H) * 0.09);
    const qrBox = Math.round(Math.min(H - pad * 2, W * 0.42));
    const qrX = W - pad - qrBox;
    const qrY = Math.round((H - qrBox) / 2);

    if (window.QrCode && qrText) {
      window.QrCode.drawToCanvas(ctx, qrText, qrX, qrY, qrBox, 2);
    }

    const tx = pad;
    const tw = Math.max(60, qrX - tx - Math.round(W * 0.025));
    let cy = pad;

    if (badge) {
      const bH = Math.round(H * 0.15);
      ctx.fillStyle = "#000000";
      A.roundRect(ctx, tx, cy, tw, bH, 6);
      ctx.fill();
      const icS = (icon && icon !== "none") ? Math.round(bH * 0.70) : 0;
      if (icS) A.drawIcon(ctx, icon, tx + 8, cy + Math.round((bH - icS) / 2), icS, "#ffffff");
      drawFittedLine(ctx, badge, tx + 10 + (icS ? icS + 8 : 0), cy + bH / 2, tw - icS - 20, bH * 0.58, 11, {
        color: "#ffffff", bold: true, baseline: "middle", canvasH: H
      });
      cy += bH + Math.round(H * 0.05);
    }

    drawFittedLine(ctx, title, tx, cy, tw, H * 0.18, 13, { bold: true, canvasH: H });
    cy += Math.round(H * 0.22);
    if (line1) {
      drawFittedLine(ctx, line1, tx, cy, tw, H * 0.13, 11, { bold: true, canvasH: H });
      cy += Math.round(H * 0.17);
    }
    if (line2) {
      drawFittedLine(ctx, line2, tx, cy, tw, H * 0.105, 10, { bold: false, canvasH: H });
    }
  }

  // ===== 5 KRYDD-LAYOUTMOTORER (Apotekar, Hexagon, Gourmet Barock, Sigill, Modern) =====

  function layoutSpiceApothecary(ctx, W, H, { frame, icon, topText, title, bestBefore, font = "Cinzel" }) {
    const A = window.LabelArtwork;
    A.drawFrame(ctx, frame || "spice_apothecary", W, H);
    // Svart liten topp-badge med vit ört-ikon
    const bw = Math.round(Math.min(W, H) * 0.16);
    const bh = Math.round(H * 0.17);
    const bx = Math.round((W - bw) / 2);
    const by = Math.round(H * 0.055);
    ctx.fillStyle = "#000000";
    A.roundRect(ctx, bx, by, bw, bh, Math.round(bw * 0.45));
    ctx.fill();
    if (icon && icon !== "none") {
      const icS = Math.round(Math.min(bw, bh) * 0.68);
      A.drawIcon(ctx, icon, Math.round(W / 2 - icS / 2), Math.round(by + (bh - icS) / 2), icS, "#ffffff");
    }
    if (topText) {
      drawFittedLine(ctx, topText, W / 2, Math.round(H * 0.29), W * 0.68, H * 0.068, 9, {
        align: "center", baseline: "middle", bold: false, font: "Montserrat", canvasH: H
      });
    }
    drawFittedLine(ctx, title, W / 2, Math.round(H * 0.525), W * 0.78, H * 0.21, 14, {
      align: "center", baseline: "middle", bold: true, font, canvasH: H
    });
    if (bestBefore) {
      drawFittedLine(ctx, "BÄST FÖRE", W / 2, Math.round(H * 0.755), W * 0.60, H * 0.062, 8, {
        align: "center", baseline: "middle", bold: false, font: "Montserrat", canvasH: H
      });
      drawFittedLine(ctx, bestBefore, W / 2, Math.round(H * 0.845), W * 0.60, H * 0.088, 10, {
        align: "center", baseline: "middle", bold: true, font: "Montserrat", canvasH: H
      });
    }
  }

  function layoutSpiceHexagon(ctx, W, H, { frame, icon, scriptTop, title, sub, font = "Montserrat" }) {
    const A = window.LabelArtwork;
    A.drawFrame(ctx, frame || "spice_hexagon", W, H);
    if (scriptTop) {
      drawFittedLine(ctx, scriptTop, W / 2, Math.round(H * 0.23), W * 0.54, H * 0.135, 11, {
        align: "center", baseline: "middle", bold: true, font: "Dancing Script", canvasH: H
      });
    }
    drawFittedLine(ctx, title, W / 2, Math.round(H * 0.49), W * 0.74, H * 0.195, 14, {
      align: "center", baseline: "middle", bold: true, font, canvasH: H
    });
    if (sub) {
      drawFittedLine(ctx, sub, W / 2, Math.round(H * 0.67), W * 0.64, H * 0.088, 9, {
        align: "center", baseline: "middle", bold: false, font: "Montserrat", canvasH: H
      });
    }
    if (icon && icon !== "none") {
      const icS = Math.round(H * 0.13);
      A.drawIcon(ctx, icon, Math.round(W / 2 - icS / 2), Math.round(H * 0.755), icS, "#000000");
    }
  }

  function layoutSpiceGourmet(ctx, W, H, { frame, topLabel, title, bottomLabel, font = "Dancing Script" }) {
    const A = window.LabelArtwork;
    A.drawFrame(ctx, frame || "spice_baroque", W, H);
    if (topLabel) {
      drawFittedLine(ctx, topLabel, W / 2, Math.round(H * 0.25), W * 0.70, H * 0.082, 9, {
        align: "center", baseline: "middle", bold: true, font: "Cinzel", canvasH: H
      });
    }
    drawFittedLine(ctx, title, W / 2, Math.round(H * 0.52), W * 0.76, H * 0.26, 15, {
      align: "center", baseline: "middle", bold: true, font, canvasH: H
    });
    if (bottomLabel) {
      drawFittedLine(ctx, bottomLabel, W / 2, Math.round(H * 0.77), W * 0.70, H * 0.075, 9, {
        align: "center", baseline: "middle", bold: false, font: "Cinzel", canvasH: H
      });
    }
  }

  function layoutSpiceSeal(ctx, W, H, { frame, icon, topLabel, title, sub }) {
    const A = window.LabelArtwork;
    const d = Math.min(W, H);
    const fId = frame || "spice_seal";
    if (fId === "spice_seal") {
      ctx.save();
      ctx.translate(Math.round((W - d) / 2), Math.round((H - d) / 2));
      A.drawFrame(ctx, fId, d, d);
      ctx.restore();
    } else {
      A.drawFrame(ctx, fId, W, H);
    }
    if (icon && icon !== "none") {
      const icS = Math.round(d * 0.24);
      A.drawIcon(ctx, icon, Math.round(W / 2 - icS / 2), Math.round(H / 2 - d * 0.30), icS, "#000000");
    }
    if (topLabel) {
      drawFittedLine(ctx, topLabel, W / 2, Math.round(H / 2 - d * 0.01), d * 0.62, d * 0.075, 8, {
        align: "center", baseline: "middle", bold: false, font: "Montserrat", canvasH: H
      });
    }
    drawFittedLine(ctx, title, W / 2, Math.round(H / 2 + d * 0.11), d * 0.64, d * 0.135, 11, {
      align: "center", baseline: "middle", bold: true, font: "Playfair Display", canvasH: H
    });
    if (sub) {
      drawFittedLine(ctx, sub, W / 2, Math.round(H / 2 + d * 0.24), d * 0.52, d * 0.068, 8, {
        align: "center", baseline: "middle", bold: false, font: "Montserrat", canvasH: H
      });
    }
  }

  function layoutSpiceModern(ctx, W, H, { frame, icon, eyebrow, title, sub, font = "Bebas Neue" }) {
    const A = window.LabelArtwork;
    A.drawFrame(ctx, frame || "spice_modern", W, H);
    if (icon && icon !== "none") {
      const icS = Math.round(H * 0.16);
      A.drawIcon(ctx, icon, Math.round(W / 2 - icS / 2), Math.round(H * 0.13), icS, "#000000");
    } else if (eyebrow) {
      drawFittedLine(ctx, eyebrow, W / 2, Math.round(H * 0.20), W * 0.72, H * 0.085, 9, {
        align: "center", baseline: "middle", bold: true, font: "Montserrat", canvasH: H
      });
    }
    drawFittedLine(ctx, title, W / 2, Math.round(H * 0.52), W * 0.78, H * 0.29, 16, {
      align: "center", baseline: "middle", bold: true, font, canvasH: H
    });
    if (sub) {
      drawFittedLine(ctx, sub, W / 2, Math.round(H * 0.78), W * 0.72, H * 0.095, 10, {
        align: "center", baseline: "middle", bold: false, font: "Montserrat", canvasH: H
      });
    }
  }

  const stickerImgCache = new Map();

  function drawSticker(ctx, src, x, y, w, h) {
    if (!src) return;
    if (ctx._isRecorder && Array.isArray(ctx._objects)) {
      ctx._objects.push({
        id: ctx._mkId("img"),
        type: "image",
        x: Math.round(x),
        y: Math.round(y),
        w: Math.round(w),
        h: Math.round(h),
        dataUrl: src,
        algo: "Atkinson",
        contrast: 115,
        brightness: 5,
        invert: false
      });
      return;
    }
    if (typeof Image === "undefined") return;
    let entry = stickerImgCache.get(src);
    if (!entry) {
      const img = new Image();
      entry = { img, listeners: [] };
      img.onload = () => {
        const list = entry.listeners.splice(0);
        for (const fn of list) { try { fn(); } catch {} }
      };
      img.src = src;
      stickerImgCache.set(src, entry);
    }
    if (entry.img.complete && entry.img.naturalWidth > 0) {
      ctx.drawImage(entry.img, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    } else if (typeof ctx._onAsyncLoad === "function") {
      entry.listeners.push(ctx._onAsyncLoad);
    }
  }

  function layoutVintageXmasTag(ctx, W, H, { frame = "none", sticker, eyebrow, title, from }) {
    const A = window.LabelArtwork;
    if (frame && frame !== "none") {
      A.drawFrame(ctx, frame, W, H);
    }
    // Vintage gravyr-illustration till vänster – utnyttjar hela bredden utan ram/öljett
    const imgS = Math.round(Math.min(H * 0.88, W * 0.40));
    const imgX = Math.round(W * 0.04);
    const imgY = Math.round((H - imgS) / 2);
    drawSticker(ctx, `./stickers/${sticker}.png`, imgX, imgY, imgS, imgS);

    // Elegant kalligrafi & seriff-typografi till höger
    const txLeft = imgX + imgS + Math.round(W * 0.02);
    const txRight = Math.round(W * 0.97);
    const tw = Math.max(80, txRight - txLeft);
    const cx = Math.round(txLeft + tw / 2);

    if (eyebrow) {
      drawFittedLine(ctx, eyebrow, cx, Math.round(H * 0.20), tw, H * 0.08, 8, {
        align: "center", baseline: "middle", bold: true, font: "Cinzel", canvasH: H
      });
    }
    drawFittedLine(ctx, title || "God Jul", cx, Math.round(H * 0.43), tw, H * 0.29, 15, {
      align: "center", baseline: "middle", bold: true, font: "Dancing Script", canvasH: H
    });
    drawFittedLine(ctx, "— ♥ —", cx, Math.round(H * 0.62), tw, H * 0.075, 8, {
      align: "center", baseline: "middle", bold: false, font: "Georgia", canvasH: H
    });
    if (from) {
      drawFittedLine(ctx, "FRÅN", cx, Math.round(H * 0.73), tw, H * 0.065, 8, {
        align: "center", baseline: "middle", bold: true, font: "Cinzel", canvasH: H
      });
      drawFittedLine(ctx, from, cx, Math.round(H * 0.86), tw, H * 0.15, 11, {
        align: "center", baseline: "middle", bold: true, font: "Dancing Script", canvasH: H
      });
    }
  }

  function layoutScandiXmasCard(ctx, W, H, { frame = "none", sticker, title, sub, from }) {
    const A = window.LabelArtwork;
    if (frame && frame !== "none") {
      A.drawFrame(ctx, frame, W, H);
    }
    const imgS = Math.round(Math.min(H * 0.88, W * 0.40));
    const imgX = Math.round(W * 0.04);
    const imgY = Math.round((H - imgS) / 2);
    drawSticker(ctx, `./stickers/${sticker}.png`, imgX, imgY, imgS, imgS);

    const txLeft = imgX + imgS + Math.round(W * 0.025);
    const txRight = Math.round(W * 0.965);
    const tw = Math.max(80, txRight - txLeft);
    const cx = Math.round(txLeft + tw / 2);

    drawFittedLine(ctx, title || "GOD JUL!", cx, Math.round(H * 0.32), tw, H * 0.22, 14, {
      align: "center", baseline: "middle", bold: false, font: "Permanent Marker", canvasH: H
    });
    if (sub) {
      drawFittedLine(ctx, sub, cx, Math.round(H * 0.58), tw, H * 0.13, 10, {
        align: "center", baseline: "middle", bold: false, font: "Dancing Script", canvasH: H
      });
    }
    if (from) {
      drawFittedLine(ctx, from, cx, Math.round(H * 0.77), tw, H * 0.145, 11, {
        align: "center", baseline: "middle", bold: true, font: "Playfair Display", canvasH: H
      });
    }
  }

  function layoutBirthdayRibbon(ctx, W, H, { frame = "none", sticker, eyebrow, ribbonText, scriptTitle, fromLabel, fromName }) {
    const A = window.LabelArtwork;
    if (frame && frame !== "none") {
      A.drawFrame(ctx, frame, W, H);
    }
    const imgS = Math.round(Math.min(H * 0.86, W * 0.39));
    const imgX = Math.round(W * 0.04);
    const imgY = Math.round((H - imgS) / 2);
    drawSticker(ctx, `./stickers/${sticker}.png`, imgX, imgY, imgS, imgS);

    const txLeft = imgX + imgS + Math.round(W * 0.03);
    const txRight = Math.round(W * 0.96);
    const tw = Math.max(80, txRight - txLeft);
    const cx = Math.round(txLeft + tw / 2);

    let yRib = Math.round(H * 0.24);
    if (eyebrow) {
      drawFittedLine(ctx, eyebrow, cx, Math.round(H * 0.15), tw, H * 0.09, 9, {
        align: "center", baseline: "middle", bold: true, font: "Oswald", canvasH: H
      });
      yRib = Math.round(H * 0.27);
    }

    // Svart festbanderoll med vit text
    const ribW = Math.round(tw * 0.92);
    const ribH = Math.round(H * 0.165);
    const ribX = Math.round(cx - ribW / 2);
    ctx.fillStyle = "#000000";
    A.roundRect(ctx, ribX, yRib, ribW, ribH, 6);
    ctx.fill();
    drawFittedLine(ctx, ribbonText || "GRATTIS!", cx, yRib + Math.round(ribH / 2), ribW - 18, ribH * 0.62, 10, {
      align: "center", baseline: "middle", bold: true, color: "#ffffff", font: "Oswald", canvasH: H
    });

    let curY = yRib + ribH + Math.round(H * 0.12);
    if (scriptTitle) {
      drawFittedLine(ctx, scriptTitle, cx, curY, tw, H * 0.22, 13, {
        align: "center", baseline: "middle", bold: true, font: "Dancing Script", canvasH: H
      });
      curY += Math.round(H * 0.15);
    } else {
      curY += Math.round(H * 0.03);
    }

    if (fromLabel) {
      drawFittedLine(ctx, fromLabel, cx, curY, tw, H * 0.075, 9, {
        align: "center", baseline: "middle", bold: false, font: "Montserrat", canvasH: H
      });
      curY += Math.round(H * 0.105);
    }
    if (fromName) {
      drawFittedLine(ctx, fromName, cx, curY, tw, H * 0.115, 10, {
        align: "center", baseline: "middle", bold: true, font: "Montserrat", canvasH: H
      });
    }
  }

  function layoutNordicFolkXmas(ctx, W, H, { frame = "none", icon, title, sub, fromVal, toVal }) {
    const A = window.LabelArtwork;
    if (frame && frame !== "none") {
      A.drawFrame(ctx, frame, W, H);
    }
    const icS = Math.round(Math.min(H * 0.84, W * 0.38));
    const icX = Math.round(W * 0.045);
    const icY = Math.round((H - icS) / 2);
    if (icon && icon !== "none") {
      A.drawIcon(ctx, icon, icX, icY, icS, "#000000");
    }

    const txLeft = icX + icS + Math.round(W * 0.03);
    const txRight = Math.round(W * 0.955);
    const tw = Math.max(80, txRight - txLeft);
    const cx = Math.round(txLeft + tw / 2);

    drawFittedLine(ctx, title || "God Jul", cx, Math.round(H * 0.25), tw, H * 0.24, 15, {
      align: "center", baseline: "middle", bold: true, font: "Playfair Display", canvasH: H
    });
    if (sub) {
      drawFittedLine(ctx, sub, cx, Math.round(H * 0.43), tw, H * 0.072, 8, {
        align: "center", baseline: "middle", bold: true, font: "Cinzel", canvasH: H
      });
    }
    const fromLine = fromVal ? `FRÅN: ${fromVal}` : "FRÅN: ___________________";
    const toLine = toVal ? `TILL: ${toVal}` : "TILL: ___________________";
    drawFittedLine(ctx, fromLine, txLeft, Math.round(H * 0.65), tw, H * 0.095, 9, {
      align: "left", baseline: "middle", bold: false, font: "Montserrat", canvasH: H
    });
    drawFittedLine(ctx, toLine, txLeft, Math.round(H * 0.80), tw, H * 0.095, 9, {
      align: "left", baseline: "middle", bold: false, font: "Montserrat", canvasH: H
    });
  }

  function layoutRetroTag(ctx, W, H, { frame = "gift_tag_h", line1, line2, sub, font = "Bungee" }) {
    const A = window.LabelArtwork;
    A.drawFrame(ctx, frame, W, H);
    // Hänglappens fria textyta ligger mellan vänstra svarta toppen (24%) och högra randiga kanten (7%)
    const areaX = Math.round(W * 0.27);
    const areaW = Math.round(W * 0.63);
    const cx = Math.round(areaX + areaW / 2);

    if (line1 && line2 && sub) {
      drawFittedLine(ctx, line1, cx, Math.round(H * 0.27), areaW, H * 0.24, 14, {
        align: "center", baseline: "middle", bold: true, font, canvasH: H, shadow3d: true
      });
      drawFittedLine(ctx, line2, cx, Math.round(H * 0.56), areaW, H * 0.26, 14, {
        align: "center", baseline: "middle", bold: true, font, canvasH: H, shadow3d: true
      });
      drawFittedLine(ctx, sub, cx, Math.round(H * 0.81), areaW, H * 0.10, 10, {
        align: "center", baseline: "middle", bold: true, font: "Montserrat", canvasH: H
      });
    } else if (line1 && line2) {
      drawFittedLine(ctx, line1, cx, Math.round(H * 0.34), areaW, H * 0.28, 15, {
        align: "center", baseline: "middle", bold: true, font, canvasH: H, shadow3d: true
      });
      drawFittedLine(ctx, line2, cx, Math.round(H * 0.67), areaW, H * 0.30, 15, {
        align: "center", baseline: "middle", bold: true, font, canvasH: H, shadow3d: true
      });
    } else if (line1) {
      drawFittedLine(ctx, line1, cx, Math.round(H * 0.50), areaW, H * 0.34, 16, {
        align: "center", baseline: "middle", bold: true, font, canvasH: H, shadow3d: true
      });
    }
  }

  // ===== KATEGORIER =====
  const CATEGORIES = [
    "Alla",
    "Favoriter",
    "Mina mallar",
    "Jul & Vinter",
    "Present & Dekor",
    "Hem & Förvaring",
    "Kryddor",
    "Kök & Frys",
    "Frakt & Varning",
    "Teknik & Hemlabb",
    "Kontor & QR"
  ];

  // ===== 56 MALLAR =====
  const TEMPLATES = [
    // ================== JUL & VINTER (31) ==================
    {
      id: "xmas-folk-lantern",
      name: "Nordisk Jul – Jullykta",
      category: "Jul & Vinter",
      desc: "Allmoge-jullykta med bärkvistar & FRÅN/TILL-linjer",
      defaultFrame: "none", defaultIcon: "folk_lantern",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "God Jul" },
        { key: "sub", label: "Undertext", defaultValue: "OCH GOTT NYTT ÅR" },
        { key: "from", label: "Från (lämna tomt för skrivlinje)", defaultValue: "" },
        { key: "to", label: "Till (lämna tomt för skrivlinje)", defaultValue: "" }
      ],
      render(ctx, W, H, v) {
        layoutNordicFolkXmas(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, sub: v.sub, fromVal: v.from, toVal: v.to });
      }
    },
    {
      id: "xmas-folk-cocoa",
      name: "Nordisk Jul – Varm Choklad",
      category: "Jul & Vinter",
      desc: "Mysig chokladmugg med grädde, snöflinga & polkagris",
      defaultFrame: "none", defaultIcon: "folk_cocoa",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "God Jul" },
        { key: "sub", label: "Undertext", defaultValue: "OCH GOTT NYTT ÅR" },
        { key: "from", label: "Från", defaultValue: "" },
        { key: "to", label: "Till", defaultValue: "" }
      ],
      render(ctx, W, H, v) {
        layoutNordicFolkXmas(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, sub: v.sub, fromVal: v.from, toVal: v.to });
      }
    },
    {
      id: "xmas-folk-mushroom",
      name: "Nordisk Jul – Sagosvamp",
      category: "Jul & Vinter",
      desc: "Prickig sagosvamp-stuga med dörr & kvistar",
      defaultFrame: "none", defaultIcon: "folk_mushroom",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "God Jul" },
        { key: "sub", label: "Undertext", defaultValue: "OCH GOTT NYTT ÅR" },
        { key: "from", label: "Från", defaultValue: "" },
        { key: "to", label: "Till", defaultValue: "" }
      ],
      render(ctx, W, H, v) {
        layoutNordicFolkXmas(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, sub: v.sub, fromVal: v.from, toVal: v.to });
      }
    },
    {
      id: "xmas-folk-bells",
      name: "Nordisk Jul – Julklockor",
      category: "Jul & Vinter",
      desc: "Två julklockor med rosett, hjärtan & grankvistar",
      defaultFrame: "none", defaultIcon: "folk_bells",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "God Jul" },
        { key: "sub", label: "Undertext", defaultValue: "OCH GOTT NYTT ÅR" },
        { key: "from", label: "Från", defaultValue: "" },
        { key: "to", label: "Till", defaultValue: "" }
      ],
      render(ctx, W, H, v) {
        layoutNordicFolkXmas(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, sub: v.sub, fromVal: v.from, toVal: v.to });
      }
    },
    {
      id: "xmas-folk-candles",
      name: "Nordisk Jul – Tre Adventsljus",
      category: "Jul & Vinter",
      desc: "Tre adventsljus med rosett & bärkvistar",
      defaultFrame: "none", defaultIcon: "folk_candles",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "God Jul" },
        { key: "sub", label: "Undertext", defaultValue: "OCH GOTT NYTT ÅR" },
        { key: "from", label: "Från", defaultValue: "" },
        { key: "to", label: "Till", defaultValue: "" }
      ],
      render(ctx, W, H, v) {
        layoutNordicFolkXmas(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, sub: v.sub, fromVal: v.from, toVal: v.to });
      }
    },
    {
      id: "xmas-folk-bauble",
      name: "Nordisk Jul – Allmoge-julkula",
      category: "Jul & Vinter",
      desc: "Mönstrad allmoge-julkula med bärkvistar",
      defaultFrame: "none", defaultIcon: "folk_bauble",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "God Jul" },
        { key: "sub", label: "Undertext", defaultValue: "OCH GOTT NYTT ÅR" },
        { key: "from", label: "Från", defaultValue: "" },
        { key: "to", label: "Till", defaultValue: "" }
      ],
      render(ctx, W, H, v) {
        layoutNordicFolkXmas(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, sub: v.sub, fromVal: v.from, toVal: v.to });
      }
    },
    {
      id: "xmas-scandi-tree",
      name: "Skandi Jul – Keramikgran",
      category: "Jul & Vinter",
      desc: "Modern skandinavisk gran med handskriven rubrik",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GOD JUL!" },
        { key: "sub", label: "Hälsning", defaultValue: "med kärlek," },
        { key: "from", label: "Namn", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutScandiXmasCard(ctx, W, H, { frame: v._frame, sticker: "xmas_mod_tree", title: v.title, sub: v.sub, from: v.from });
      }
    },
    {
      id: "xmas-scandi-bowwreath",
      name: "Skandi Jul – Rosettkrans",
      category: "Jul & Vinter",
      desc: "Lekfull julkrans med rosetter & band",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GOD JUL!" },
        { key: "sub", label: "Hälsning", defaultValue: "med kärlek," },
        { key: "from", label: "Namn", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutScandiXmasCard(ctx, W, H, { frame: v._frame, sticker: "xmas_mod_bowwreath", title: v.title, sub: v.sub, from: v.from });
      }
    },
    {
      id: "xmas-scandi-stocking",
      name: "Skandi Jul – Stickad Strumpa",
      category: "Jul & Vinter",
      desc: "Stickad skandinavisk julstrumpa med tofs",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GOD JUL!" },
        { key: "sub", label: "Hälsning", defaultValue: "med kärlek," },
        { key: "from", label: "Namn", defaultValue: "Mamma & Pappa" }
      ],
      render(ctx, W, H, v) {
        layoutScandiXmasCard(ctx, W, H, { frame: v._frame, sticker: "xmas_mod_stocking", title: v.title, sub: v.sub, from: v.from });
      }
    },
    {
      id: "xmas-scandi-starball",
      name: "Skandi Jul – Stjärnjulkula",
      category: "Jul & Vinter",
      desc: "Retro-modern stjärnmönstrad julkula",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GOD HELG!" },
        { key: "sub", label: "Hälsning", defaultValue: "med kärlek," },
        { key: "from", label: "Namn", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutScandiXmasCard(ctx, W, H, { frame: v._frame, sticker: "xmas_mod_starball", title: v.title, sub: v.sub, from: v.from });
      }
    },
    {
      id: "xmas-scandi-giftbox",
      name: "Skandi Jul – Rutigt Paket",
      category: "Jul & Vinter",
      desc: "Handmålat rutigt paket med rosett",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GOD JUL!" },
        { key: "sub", label: "Hälsning", defaultValue: "med kärlek," },
        { key: "from", label: "Namn", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutScandiXmasCard(ctx, W, H, { frame: v._frame, sticker: "xmas_mod_giftbox", title: v.title, sub: v.sub, from: v.from });
      }
    },
    {
      id: "xmas-scandi-wreath",
      name: "Skandi Jul – Granriskrans",
      category: "Jul & Vinter",
      desc: "Klassisk granriskrans med stor rosett",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GOD JUL!" },
        { key: "sub", label: "Hälsning", defaultValue: "med kärlek," },
        { key: "from", label: "Namn", defaultValue: "Familjen" }
      ],
      render(ctx, W, H, v) {
        layoutScandiXmasCard(ctx, W, H, { frame: v._frame, sticker: "xmas_mod_wreath", title: v.title, sub: v.sub, from: v.from });
      }
    },
    {
      id: "xmas-vtag-bauble",
      name: "Vintage Tag – Julkula",
      category: "Jul & Vinter",
      desc: "Vintage gravyr-julkula med rosett & kalligrafi",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "eyebrow", label: "Övertext", defaultValue: "MED KÄRLEK" },
        { key: "title", label: "Hälsning", defaultValue: "God Jul" },
        { key: "from", label: "Från", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutVintageXmasTag(ctx, W, H, { frame: v._frame, sticker: "xmas_bauble", eyebrow: v.eyebrow, title: v.title, from: v.from });
      }
    },
    {
      id: "xmas-vtag-tree",
      name: "Vintage Tag – Julgran",
      category: "Jul & Vinter",
      desc: "Vintage graverad julgran i korg med skrivstil",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "eyebrow", label: "Övertext", defaultValue: "EN RIKTIGT" },
        { key: "title", label: "Hälsning", defaultValue: "God Jul" },
        { key: "from", label: "Från", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutVintageXmasTag(ctx, W, H, { frame: v._frame, sticker: "xmas_tree", eyebrow: v.eyebrow, title: v.title, from: v.from });
      }
    },
    {
      id: "xmas-vtag-mistletoe",
      name: "Vintage Tag – Mistel",
      category: "Jul & Vinter",
      desc: "Klassisk mistelbukett med rosett & kalligrafi",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "eyebrow", label: "Övertext", defaultValue: "VARMA ÖNSKNINGAR" },
        { key: "title", label: "Hälsning", defaultValue: "God Jul" },
        { key: "from", label: "Från", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutVintageXmasTag(ctx, W, H, { frame: v._frame, sticker: "xmas_mistletoe", eyebrow: v.eyebrow, title: v.title, from: v.from });
      }
    },
    {
      id: "xmas-vtag-reindeer",
      name: "Vintage Tag – Ren med rosett",
      category: "Jul & Vinter",
      desc: "Detaljerad vintage-ren med julrosett",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "eyebrow", label: "Övertext", defaultValue: "VARMA JULHÄLSNINGAR" },
        { key: "title", label: "Hälsning", defaultValue: "God Jul" },
        { key: "from", label: "Från", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutVintageXmasTag(ctx, W, H, { frame: v._frame, sticker: "xmas_reindeer", eyebrow: v.eyebrow, title: v.title, from: v.from });
      }
    },
    {
      id: "xmas-vtag-star",
      name: "Vintage Tag – Betlehemsstjärna",
      category: "Jul & Vinter",
      desc: "Graverad julstjärna med granris & rosett",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "eyebrow", label: "Övertext", defaultValue: "FRIDFULL JUL" },
        { key: "title", label: "Hälsning", defaultValue: "God Jul" },
        { key: "from", label: "Från", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutVintageXmasTag(ctx, W, H, { frame: v._frame, sticker: "xmas_star", eyebrow: v.eyebrow, title: v.title, from: v.from });
      }
    },
    {
      id: "xmas-vtag-santa",
      name: "Vintage Tag – Klassisk Tomte",
      category: "Jul & Vinter",
      desc: "Gammaldags gravyr-jultomte med paket",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "eyebrow", label: "Övertext", defaultValue: "JULHÄLSNING" },
        { key: "title", label: "Hälsning", defaultValue: "God Jul" },
        { key: "from", label: "Från", defaultValue: "Tomten" }
      ],
      render(ctx, W, H, v) {
        layoutVintageXmasTag(ctx, W, H, { frame: v._frame, sticker: "xmas_santa", eyebrow: v.eyebrow, title: v.title, from: v.from });
      }
    },
    {
      id: "xmas-vtag-cottage",
      name: "Vintage Tag – Vinterstuga",
      category: "Jul & Vinter",
      desc: "Snötäckt julstuga med rök ur skorstenen",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "eyebrow", label: "Övertext", defaultValue: "ÖNSKAR DIG EN" },
        { key: "title", label: "Hälsning", defaultValue: "God Jul" },
        { key: "from", label: "Från", defaultValue: "Familjen" }
      ],
      render(ctx, W, H, v) {
        layoutVintageXmasTag(ctx, W, H, { frame: v._frame, sticker: "xmas_cottage", eyebrow: v.eyebrow, title: v.title, from: v.from });
      }
    },
    {
      id: "xmas-vtag-gingerbread",
      name: "Vintage Tag – Pepparkaksgubbe",
      category: "Jul & Vinter",
      desc: "Klassisk graverad pepparkaksgubbe med rosett",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "eyebrow", label: "Övertext", defaultValue: "SÖTA JULHÄLSNINGAR" },
        { key: "title", label: "Hälsning", defaultValue: "God Jul" },
        { key: "from", label: "Från", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutVintageXmasTag(ctx, W, H, { frame: v._frame, sticker: "xmas_gingerbread", eyebrow: v.eyebrow, title: v.title, from: v.from });
      }
    },
    {
      id: "xmas-santa",
      name: "God Jul – Glad Tomte",
      category: "Jul & Vinter",
      desc: "Glad jultomte med julstjärneram",
      defaultFrame: "holiday", defaultIcon: "santa",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GOD JUL!" },
        { key: "to", label: "Till", defaultValue: "Familjen" },
        { key: "from", label: "Från", defaultValue: "Tomten" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, eyebrow: "HO HO HO!",
          title: v.title, line1: v.to ? `Till: ${v.to}` : "", line2: v.from ? `Från: ${v.from}` : "", divider: false
        });
      }
    },
    {
      id: "xmas-snowman",
      name: "Snögubbe – Vinterhälsning",
      category: "Jul & Vinter",
      desc: "Rolig snögubbe med hatt & vågig Labelife-ram",
      defaultFrame: "scalloped", defaultIcon: "snowman",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "VINTERKRAM!" },
        { key: "to", label: "Till", defaultValue: "Dig" },
        { key: "from", label: "Från", defaultValue: "Snögubben" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon,
          title: v.title, line1: v.to ? `Till: ${v.to}` : "", line2: v.from ? `Från: ${v.from}` : "", divider: false
        });
      }
    },
    {
      id: "xmas-reindeer",
      name: "Rudolf – Rolig Julklapp",
      category: "Jul & Vinter",
      desc: "Rudolf med stora horn i frimärksram",
      defaultFrame: "stamp", defaultIcon: "reindeer",
      fields: [
        { key: "badge", label: "Stämpel", defaultValue: "EXPRESS FRÅN NORDPOLEN" },
        { key: "to", label: "Till", defaultValue: "Snälla barn" },
        { key: "from", label: "Från", defaultValue: "Rudolf & Tomten" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, eyebrow: v.badge,
          title: v.to ? `Till: ${v.to}` : "", line1: v.from ? `Från: ${v.from}` : "", divider: false
        });
      }
    },
    {
      id: "xmas-tree",
      name: "God Jul – Julgran",
      category: "Jul & Vinter",
      desc: "Stilren julgran med kulor och dubbelram",
      defaultFrame: "double", defaultIcon: "xmastree",
      fields: [
        { key: "title", label: "Hälsning", defaultValue: "GOD JUL" },
        { key: "to", label: "Till", defaultValue: "Anna & Erik" },
        { key: "from", label: "Från", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title,
          line1: v.to ? `Till: ${v.to}` : "", line2: v.from ? `Från: ${v.from}` : ""
        });
      }
    },
    {
      id: "xmas-gingerbread",
      name: "Pepparkaksgubbe",
      category: "Jul & Vinter",
      desc: "Söt pepparkaksgubbe med sydd ram – perfekt för julbak!",
      defaultFrame: "dashed", defaultIcon: "gingerbread",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "HEMBAKT JULGODIS" },
        { key: "sub", label: "Innehåll", defaultValue: "Pepparkakor & lussebullar" },
        { key: "from", label: "Av", defaultValue: "Bakat med julkänsla" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, line1: v.sub, line2: v.from, divider: false
        });
      }
    },
    {
      id: "xmas-no-peek",
      name: "Öppna ej före 24 dec!",
      category: "Jul & Vinter",
      desc: "Rolig biljett-etikett till nyfikna julklappsskakare",
      defaultFrame: "ticket", defaultIcon: "sleigh",
      fields: [
        { key: "title", label: "Varning", defaultValue: "ÖPPNA EJ FÖRE 24 DEC!" },
        { key: "sub", label: "Undertext", defaultValue: "INGET KÄNNANDE ELLER SKAKANDE" },
        { key: "to", label: "Till", defaultValue: "Till: Nyfiken i en strut" }
      ],
      render(ctx, W, H, v) {
        layoutSplitSide(ctx, W, H, {
          frame: v._frame, icon: v._icon, sideText: "24 DEC",
          title: v.title, sub1: v.sub, sub2: v.to
        });
      }
    },
    {
      id: "xmas-stocking",
      name: "Julstrumpa – Från Tomten",
      category: "Jul & Vinter",
      desc: "Julstrumpa med pärlram för små klappar",
      defaultFrame: "dotted", defaultIcon: "stocking",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GOD JUL!" },
        { key: "to", label: "Till", defaultValue: "Till: Leo" },
        { key: "from", label: "Från", defaultValue: "Från: Tomten" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, line1: v.to, line2: v.from, divider: false
        });
      }
    },
    {
      id: "xmas-candycane",
      name: "Polkagris – Julgodis",
      category: "Jul & Vinter",
      desc: "Randig polkagris för godispåsar & burkar",
      defaultFrame: "scalloped", defaultIcon: "candycane",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "JULGODIS" },
        { key: "sub", label: "Innehåll", defaultValue: "Knäck, kola & polkagrisar" }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, sub1: v.sub, sideStars: true
        });
      }
    },
    {
      id: "xmas-wreath",
      name: "Julkrans – Lyxig Till/Från",
      category: "Jul & Vinter",
      desc: "Klassisk julkrans med lyxiga dekorhörn",
      defaultFrame: "ornate", defaultIcon: "wreath",
      fields: [
        { key: "title", label: "Hälsning", defaultValue: "God Jul" },
        { key: "to", label: "Till", defaultValue: "Mamma & Pappa" },
        { key: "from", label: "Från", defaultValue: "Med värme från oss" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title,
          line1: v.to ? `Till: ${v.to}` : "", line2: v.from ? `Från: ${v.from}` : "", divider: false
        });
      }
    },
    {
      id: "xmas-newyear",
      name: "God Jul & Gott Nytt År",
      category: "Jul & Vinter",
      desc: "Modern 3D-skugga med snöflinga",
      defaultFrame: "shadow3d", defaultIcon: "snowflake",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GOD JUL & GOTT NYTT ÅR" },
        { key: "year", label: "År / Hälsning", defaultValue: `Önskar familjen · ${new Date().getFullYear() + 1}` }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, sub1: v.year, sideStars: true
        });
      }
    },
    {
      id: "xmas-workshop",
      name: "Från Tomteverkstaden",
      category: "Jul & Vinter",
      desc: "Officiell frimärks-stämpel från Nordpolen",
      defaultFrame: "stamp", defaultIcon: "santa",
      fields: [
        { key: "top", label: "Stämpelrad", defaultValue: "TOMTEVERKSTADEN · NORDPOLEN" },
        { key: "title", label: "Mottagare", defaultValue: "GODKÄND SNÄLL-LISTA" },
        { key: "sub", label: "Notering", defaultValue: "Levereras 24 december" }
      ],
      render(ctx, W, H, v) {
        layoutBanner(ctx, W, H, {
          frame: v._frame, icon: v._icon, bannerText: v.top, mainText: v.title, sub1: v.sub
        });
      }
    },

    // ================== PRESENT & DEKOR (26 MODERNA) ==================
    {
      id: "bday-ribbon-cupcake",
      name: "Kalas – Grattis Cupcake",
      category: "Present & Dekor",
      desc: "Handritad cupcake med strålar & festbanderoll",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "eyebrow", label: "Övertext", defaultValue: "GRATTIS! DET ÄR DIN" },
        { key: "ribbon", label: "Banderoll", defaultValue: "FÖDELSEDAG!" },
        { key: "fromLbl", label: "Hälsning", defaultValue: "Med kärlek från" },
        { key: "from", label: "Namn", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutBirthdayRibbon(ctx, W, H, { frame: v._frame, sticker: "bday_cupcake", eyebrow: v.eyebrow, ribbonText: v.ribbon, fromLabel: v.fromLbl, fromName: v.from });
      }
    },
    {
      id: "bday-ribbon-balloons",
      name: "Kalas – Ballong & Partyhattar",
      category: "Present & Dekor",
      desc: "Randig ballong & partyhattar med skrivstil",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "ribbon", label: "Banderoll", defaultValue: "STORT GRATTIS" },
        { key: "script", label: "Skrivstil", defaultValue: "Födelsedag!" },
        { key: "fromLbl", label: "Hälsning", defaultValue: "Från" },
        { key: "from", label: "Namn", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutBirthdayRibbon(ctx, W, H, { frame: v._frame, sticker: "bday_balloons", ribbonText: v.ribbon, scriptTitle: v.script, fromLabel: v.fromLbl, fromName: v.from });
      }
    },
    {
      id: "bday-ribbon-twotier",
      name: "Kalas – Tvåvåningstårta",
      category: "Present & Dekor",
      desc: "Festlig tvåvåningstårta med ljus & banderoll",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "ribbon", label: "Banderoll", defaultValue: "GRATTIS PÅ DAGEN!" },
        { key: "fromLbl", label: "Hälsning", defaultValue: "Med kärlek från" },
        { key: "from", label: "Namn", defaultValue: "Familjen" }
      ],
      render(ctx, W, H, v) {
        layoutBirthdayRibbon(ctx, W, H, { frame: v._frame, sticker: "bday_twotier", ribbonText: v.ribbon, fromLabel: v.fromLbl, fromName: v.from });
      }
    },
    {
      id: "bday-ribbon-cakeballoon",
      name: "Kalas – Tårta & Ballong",
      category: "Present & Dekor",
      desc: "Födelsedagstårta med ballong, strålar & banderoll",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "ribbon", label: "Banderoll", defaultValue: "HIPP HIPP HURRA!" },
        { key: "script", label: "Skrivstil", defaultValue: "Grattis!" },
        { key: "fromLbl", label: "Hälsning", defaultValue: "Med kärlek från" },
        { key: "from", label: "Namn", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutBirthdayRibbon(ctx, W, H, { frame: v._frame, sticker: "bday_cake_balloon", ribbonText: v.ribbon, scriptTitle: v.script, fromLabel: v.fromLbl, fromName: v.from });
      }
    },
    {
      id: "bday-ribbon-cakehat",
      name: "Kalas – Tårta & Partyhatt",
      category: "Present & Dekor",
      desc: "Födelsedagstårta med partyhatt & festbanderoll",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "ribbon", label: "Banderoll", defaultValue: "ÖNSKAR DIG EN" },
        { key: "script", label: "Skrivstil", defaultValue: "Härlig dag!" },
        { key: "fromLbl", label: "Hälsning", defaultValue: "Med kärlek från" },
        { key: "from", label: "Namn", defaultValue: "Familjen" }
      ],
      render(ctx, W, H, v) {
        layoutBirthdayRibbon(ctx, W, H, { frame: v._frame, sticker: "bday_cake_hat", ribbonText: v.ribbon, scriptTitle: v.script, fromLabel: v.fromLbl, fromName: v.from });
      }
    },
    {
      id: "bday-ribbon-candle",
      name: "Kalas – Cupcake med Ljus",
      category: "Present & Dekor",
      desc: "Festlig cupcake med ljus, konfetti & skrivstil",
      defaultFrame: "none", defaultIcon: "none",
      fields: [
        { key: "ribbon", label: "Banderoll", defaultValue: "GRATTIS!" },
        { key: "script", label: "Skrivstil", defaultValue: "Födelsedag!" },
        { key: "fromLbl", label: "Hälsning", defaultValue: "Med kärlek från" },
        { key: "from", label: "Namn", defaultValue: "Goran" }
      ],
      render(ctx, W, H, v) {
        layoutBirthdayRibbon(ctx, W, H, { frame: v._frame, sticker: "bday_cupcake_candle", ribbonText: v.ribbon, scriptTitle: v.script, fromLabel: v.fromLbl, fromName: v.from });
      }
    },
    {
      id: "decor-cake",
      name: "Födelsedagstårta – Grattis!",
      category: "Present & Dekor",
      desc: "Tårta med ljus i modern vågig ram",
      defaultFrame: "scalloped", defaultIcon: "cake",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "GRATTIS PÅ DAGEN!" },
        { key: "to", label: "Till", defaultValue: "Hipp hipp hurra!" },
        { key: "from", label: "Från", defaultValue: "Önskar vi alla" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, line1: v.to, line2: v.from, divider: false
        });
      }
    },
    {
      id: "decor-balloons",
      name: "Fest & Ballonger (3D)",
      category: "Present & Dekor",
      desc: "Modern 3D-skugga med festballonger",
      defaultFrame: "shadow3d", defaultIcon: "balloons",
      fields: [
        { key: "eyebrow", label: "Badge", defaultValue: "FIRANDE" },
        { key: "title", label: "Rubrik", defaultValue: "GRATTIS!" },
        { key: "sub", label: "Hälsning", defaultValue: "Hoppas dagen blir magisk!" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, eyebrow: v.eyebrow, title: v.title, line1: v.sub, divider: false
        });
      }
    },
    {
      id: "decor-champagne",
      name: "Skål! Fest & Bröllop",
      category: "Present & Dekor",
      desc: "Skålande champagneglas med lyxiga dekorhörn",
      defaultFrame: "ornate", defaultIcon: "champagne",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "SKÅL!" },
        { key: "sub", label: "Text", defaultValue: "Tack för att du firar med oss" },
        { key: "date", label: "Datum", defaultValue: todayIso() }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, line1: v.sub, line2: v.date, divider: false
        });
      }
    },
    {
      id: "decor-ticket-gift",
      name: "Modern Biljett – Present",
      category: "Present & Dekor",
      desc: "Trendig kupong-/biljett-ram för presenter",
      defaultFrame: "ticket", defaultIcon: "gift",
      fields: [
        { key: "side", label: "Sidomärke", defaultValue: "GÅVA" },
        { key: "to", label: "Till", defaultValue: "Till: Anna" },
        { key: "from", label: "Från", defaultValue: "Från: Goran" },
        { key: "note", label: "Hälsning", defaultValue: "Bara för att du är bäst" }
      ],
      render(ctx, W, H, v) {
        layoutSplitSide(ctx, W, H, {
          frame: v._frame, icon: v._icon, sideText: v.side, title: v.to, sub1: v.from, sub2: v.note
        });
      }
    },
    {
      id: "decor-love-stamp",
      name: "Frimärke – Kärleksbrev",
      category: "Present & Dekor",
      desc: "Tandad frimärksram med kuvert & hjärtsigill",
      defaultFrame: "stamp", defaultIcon: "envelope",
      fields: [
        { key: "eyebrow", label: "Stämpel", defaultValue: "SPECIALPOST" },
        { key: "title", label: "Till", defaultValue: "Till någon speciell" },
        { key: "from", label: "Från", defaultValue: "Med kärlek" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, eyebrow: v.eyebrow, title: v.title, line1: v.from, divider: false
        });
      }
    },
    {
      id: "decor-modern-3d",
      name: "3D-kort – Modern Minimal",
      category: "Present & Dekor",
      desc: "Trendig neo-brutalistisk 3D-skugga + gnistor",
      defaultFrame: "shadow3d", defaultIcon: "star",
      fields: [
        { key: "title", label: "Huvudtext", defaultValue: "TACK!" },
        { key: "sub", label: "Undertext", defaultValue: "Du gjorde min dag" }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, sub1: v.sub
        });
      }
    },
    {
      id: "decor-handmade",
      name: "Handgjort – Sydd etikett",
      category: "Present & Dekor",
      desc: "Streckad sydd ram med hjärta för hantverk",
      defaultFrame: "dashed", defaultIcon: "heart",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "Handgjort med kärlek" },
        { key: "by", label: "Skapad av", defaultValue: "Av mig till dig" },
        { key: "date", label: "År / Datum", defaultValue: String(new Date().getFullYear()) }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, sub1: v.by, sub2: v.date
        });
      }
    },
    {
      id: "decor-botanical",
      name: "Botanisk / Växtetikett",
      category: "Present & Dekor",
      desc: "Modern minimalistisk hörnklammer med blomma",
      defaultFrame: "brackets", defaultIcon: "flower",
      fields: [
        { key: "plant", label: "Växt / Blomma", defaultValue: "Monstera Deliciosa" },
        { key: "care", label: "Skötsel", defaultValue: "Vattna 1 ggr/vecka · Ljust" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.plant, line1: v.care, divider: false
        });
      }
    },
    {
      id: "decor-fika",
      name: "Fika & Kaffe",
      category: "Present & Dekor",
      desc: "Charmig kaffekopp för kaffeburk eller fikapåse",
      defaultFrame: "double", defaultIcon: "coffee",
      fields: [
        { key: "title", label: "Sort", defaultValue: "MÖRKROSTAT KAFFE" },
        { key: "sub", label: "Detalj", defaultValue: "Hela bönor · Fikadags!" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, line1: v.sub, divider: false
        });
      }
    },
    {
      id: "decor-pet-paw",
      name: "Husdjur – Tass",
      category: "Present & Dekor",
      desc: "Söt tass för kattmat, burkar eller tillbehör",
      defaultFrame: "rounded", defaultIcon: "paw",
      fields: [
        { key: "pet", label: "Husdjurets namn", defaultValue: "SImba / Luna" },
        { key: "item", label: "Innehåll", defaultValue: "Godis & leksaker" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.pet, line1: v.item, divider: false
        });
      }
    },
    {
      id: "decor-dog-bone",
      name: "Hundgodis / Hundsaker",
      category: "Present & Dekor",
      desc: "Hundben med sydd ram för hundens låda/burk",
      defaultFrame: "dashed", defaultIcon: "bone",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "HUNDGODIS" },
        { key: "sub", label: "Notering", defaultValue: "Bara för duktiga vovvar!" }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, sub1: v.sub
        });
      }
    },
    {
      id: "decor-vip-crown",
      name: "VIP / Krona – Lyxgåva",
      category: "Present & Dekor",
      desc: "Krona i lyxram för extra speciella gåvor",
      defaultFrame: "ornate", defaultIcon: "crown",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "SPECIAL EDITION" },
        { key: "sub", label: "Till / Text", defaultValue: "Till en riktig stjärna" }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, sub1: v.sub, sideStars: true
        });
      }
    },

    // ================== RETRO HÄNGLAPPAR (8) ==================
    {
      id: "tag-best",
      name: "Hänglapp – Du är bäst!",
      category: "Present & Dekor",
      desc: "Retro present-tag med öljett, ränder & 3D-text",
      defaultFrame: "gift_tag_h", defaultIcon: "none",
      fields: [
        { key: "l1", label: "Rad 1", defaultValue: "DU ÄR" },
        { key: "l2", label: "Rad 2", defaultValue: "BÄST!" },
        { key: "sub", label: "Undertext (valfri)", defaultValue: "" }
      ],
      render(ctx, W, H, v) {
        layoutRetroTag(ctx, W, H, { frame: v._frame, line1: v.l1, line2: v.l2, sub: v.sub, font: "Bungee" });
      }
    },
    {
      id: "tag-hurra",
      name: "Hänglapp – Hipp Hipp Hurra!",
      category: "Present & Dekor",
      desc: "Glad fest-tag med retro 3D-bokstäver",
      defaultFrame: "gift_tag_h", defaultIcon: "none",
      fields: [
        { key: "l1", label: "Rad 1", defaultValue: "HIPP HIPP" },
        { key: "l2", label: "Rad 2", defaultValue: "HURRA!" },
        { key: "sub", label: "Undertext (valfri)", defaultValue: "GRATTIS PÅ FÖDELSEDAGEN" }
      ],
      render(ctx, W, H, v) {
        layoutRetroTag(ctx, W, H, { frame: v._frame, line1: v.l1, line2: v.l2, sub: v.sub, font: "Bungee" });
      }
    },
    {
      id: "tag-love",
      name: "Hänglapp – Älskar dig!",
      category: "Present & Dekor",
      desc: "Lekfull retro hänglapp med kärlekshälsning",
      defaultFrame: "gift_tag_h", defaultIcon: "none",
      fields: [
        { key: "l1", label: "Rad 1", defaultValue: "ÄLSKAR" },
        { key: "l2", label: "Rad 2", defaultValue: "DIG!" },
        { key: "sub", label: "Undertext (valfri)", defaultValue: "FRÅN MIG TILL DIG" }
      ],
      render(ctx, W, H, v) {
        layoutRetroTag(ctx, W, H, { frame: v._frame, line1: v.l1, line2: v.l2, sub: v.sub, font: "Bangers" });
      }
    },
    {
      id: "tag-getwell",
      name: "Hänglapp – Krya på dig!",
      category: "Present & Dekor",
      desc: "Omtänksam retro-tag till blomma eller present",
      defaultFrame: "gift_tag_h", defaultIcon: "none",
      fields: [
        { key: "l1", label: "Rad 1", defaultValue: "KRYA PÅ" },
        { key: "l2", label: "Rad 2", defaultValue: "DIG!" },
        { key: "sub", label: "Undertext (valfri)", defaultValue: "SKICKAR VARMA KRAMAR" }
      ],
      render(ctx, W, H, v) {
        layoutRetroTag(ctx, W, H, { frame: v._frame, line1: v.l1, line2: v.l2, sub: v.sub, font: "Bungee" });
      }
    },
    {
      id: "tag-grattis",
      name: "Hänglapp – Stort Grattis!",
      category: "Present & Dekor",
      desc: "Tuff grattis-tag i retro-stil med 3D-skugga",
      defaultFrame: "gift_tag_h", defaultIcon: "none",
      fields: [
        { key: "l1", label: "Rad 1", defaultValue: "STORT" },
        { key: "l2", label: "Rad 2", defaultValue: "GRATTIS!" },
        { key: "sub", label: "Undertext (valfri)", defaultValue: "" }
      ],
      render(ctx, W, H, v) {
        layoutRetroTag(ctx, W, H, { frame: v._frame, line1: v.l1, line2: v.l2, sub: v.sub, font: "Bangers" });
      }
    },
    {
      id: "tag-thanks",
      name: "Hänglapp – Tack så mycket!",
      category: "Present & Dekor",
      desc: "Modern present-tag för att säga tack",
      defaultFrame: "gift_tag_h", defaultIcon: "none",
      fields: [
        { key: "l1", label: "Rad 1", defaultValue: "TACK SÅ" },
        { key: "l2", label: "Rad 2", defaultValue: "MYCKET!" },
        { key: "sub", label: "Undertext (valfri)", defaultValue: "DU GJORDE MIN DAG" }
      ],
      render(ctx, W, H, v) {
        layoutRetroTag(ctx, W, H, { frame: v._frame, line1: v.l1, line2: v.l2, sub: v.sub, font: "Bungee" });
      }
    },
    {
      id: "tag-foryou",
      name: "Hänglapp – En liten present",
      category: "Present & Dekor",
      desc: "Allround retro present-tag för paket & påsar",
      defaultFrame: "gift_tag_h", defaultIcon: "none",
      fields: [
        { key: "l1", label: "Rad 1", defaultValue: "EN LITEN" },
        { key: "l2", label: "Rad 2", defaultValue: "PRESENT" },
        { key: "sub", label: "Undertext (valfri)", defaultValue: "TILL DIG · FRÅN GORAN" }
      ],
      render(ctx, W, H, v) {
        layoutRetroTag(ctx, W, H, { frame: v._frame, line1: v.l1, line2: v.l2, sub: v.sub, font: "Anton" });
      }
    },
    {
      id: "tag-xmas",
      name: "Hänglapp – God Jul!",
      category: "Present & Dekor",
      desc: "Retro julklapps-tag med öljett & snedränder",
      defaultFrame: "gift_tag_h", defaultIcon: "none",
      fields: [
        { key: "l1", label: "Rad 1", defaultValue: "GOD JUL!" },
        { key: "l2", label: "Rad 2", defaultValue: "HO HO HO" },
        { key: "sub", label: "Undertext (valfri)", defaultValue: "TILL: FAMILJEN · FRÅN: TOMTEN" }
      ],
      render(ctx, W, H, v) {
        layoutRetroTag(ctx, W, H, { frame: v._frame, line1: v.l1, line2: v.l2, sub: v.sub, font: "Bungee" });
      }
    },

    // ================== HEM & FÖRVARING (8) ==================
    {
      id: "storage-box",
      name: "Förvaringslåda",
      category: "Hem & Förvaring",
      desc: "Tydlig svart toppbård med ikon + innehåll",
      defaultFrame: "rounded", defaultIcon: "box",
      fields: [
        { key: "category", label: "Kategori / Rum", defaultValue: "FÖRRÅD" },
        { key: "title", label: "Huvudinnehåll", defaultValue: "Vinterkläder" },
        { key: "items", label: "Detaljer", defaultValue: "Mössa, vantar, halsdukar" }
      ],
      render(ctx, W, H, v) {
        layoutBanner(ctx, W, H, {
          frame: v._frame, icon: v._icon, bannerText: v.category, mainText: v.title, sub1: v.items
        });
      }
    },
    {
      id: "moving-box",
      name: "Flyttkartong",
      category: "Hem & Förvaring",
      desc: "Stort rumsnamn + innehåll för flytt",
      defaultFrame: "bold", defaultIcon: "house",
      fields: [
        { key: "room", label: "Rum", defaultValue: "KÖK" },
        { key: "contents", label: "Innehåll", defaultValue: "Tallrikar & glas" },
        { key: "note", label: "Notering", defaultValue: "ÖMTÅLIGT – HANTERAS VARSAMT" }
      ],
      render(ctx, W, H, v) {
        layoutBanner(ctx, W, H, {
          frame: v._frame, icon: v._icon, bannerText: `FLYTT · ${v.room}`, mainText: v.contents, sub1: v.note
        });
      }
    },
    {
      id: "garage-tools",
      name: "Garage & Verktyg",
      category: "Hem & Förvaring",
      desc: "Verktygsikon + kategori och dimension",
      defaultFrame: "simple", defaultIcon: "wrench",
      fields: [
        { key: "title", label: "Verktyg / Del", defaultValue: "SKRUV & PLUGG" },
        { key: "spec", label: "Storlek / Typ", defaultValue: "Träskruv 4×40 / 5×60 mm" },
        { key: "loc", label: "Hylla / Plats", defaultValue: "Garage – Hylla B2" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, line1: v.spec, line2: v.loc
        });
      }
    },
    {
      id: "recycling",
      name: "Sortering / Återvinning",
      category: "Hem & Förvaring",
      desc: "Tydlig sopsorteringsetikett med symbol",
      defaultFrame: "rounded", defaultIcon: "recycle",
      fields: [
        { key: "type", label: "Fraktion", defaultValue: "PLASTFÖRPACKNINGAR" },
        { key: "examples", label: "Exempel", defaultValue: "Burkar, påsar, lock, folie" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.type, line1: v.examples
        });
      }
    },
    {
      id: "wardrobe-shoebox",
      name: "Garderob / Skolåda",
      category: "Hem & Förvaring",
      desc: "Modern minimalistisk ram för kläder & skor",
      defaultFrame: "brackets", defaultIcon: "none",
      fields: [
        { key: "item", label: "Plagg / Skor", defaultValue: "Löparskor" },
        { key: "detail", label: "Storlek / Färg", defaultValue: "Stl 43 · Svart / Blå" },
        { key: "season", label: "Säsong / Ägare", defaultValue: "Vår & Sommar" }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, eyebrow: "GARDEROB", title: v.item, sub1: v.detail, sub2: v.season
        });
      }
    },
    {
      id: "kids-toybox",
      name: "Leksakslåda",
      category: "Hem & Förvaring",
      desc: "Lekfull 3D-kortetikett för barnrummet",
      defaultFrame: "shadow3d", defaultIcon: "star",
      fields: [
        { key: "title", label: "Leksaker", defaultValue: "LEGO & KLOSSAR" },
        { key: "sub", label: "Rum / Namn", defaultValue: "Barnrummet" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, line1: v.sub, divider: false
        });
      }
    },
    {
      id: "linen-closet",
      name: "Linneskåp / Tvätt",
      category: "Hem & Förvaring",
      desc: "Ren etikett för lakan, handdukar & korgar",
      defaultFrame: "dashed", defaultIcon: "house",
      fields: [
        { key: "title", label: "Innehåll", defaultValue: "BADLAKAN & HANDDUKAR" },
        { key: "sub", label: "Storlek / Info", defaultValue: "Tvättas i 60°C" }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, sub1: v.sub
        });
      }
    },
    {
      id: "hazard-notice",
      name: "Varningsbård / Obs!",
      category: "Hem & Förvaring",
      desc: "Randig varningsbård upptill & nedtill",
      defaultFrame: "none", defaultIcon: "warning",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "RÖR EJ!" },
        { key: "msg", label: "Meddelande", defaultValue: "Pågående projekt – fråga först" }
      ],
      render(ctx, W, H, v) {
        const barH = Math.max(20, Math.round(H * 0.16));
        drawHazardStripes(ctx, 4, 4, W - 8, barH);
        drawHazardStripes(ctx, 4, H - barH - 4, W - 8, barH);
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3;
        ctx.strokeRect(4, 4, W - 8, H - 8);
        const midY = barH + 8;
        const midH = H - (barH + 8) * 2;
        drawFittedLine(ctx, v.title, W / 2, midY + midH * 0.10, W * 0.88, midH * 0.50, 18, { align: "center", bold: true });
        drawFittedLine(ctx, v.msg, W / 2, midY + midH * 0.66, W * 0.88, midH * 0.25, 12, { align: "center", bold: false });
      }
    },

    // ================== KÖK & FRYS (7) ==================
    {
      id: "freezer-date",
      name: "Frys-etikett (Datum)",
      category: "Kök & Frys",
      desc: "Snöflinga + innehåll, infryst & bäst före",
      defaultFrame: "rounded", defaultIcon: "snowflake",
      fields: [
        { key: "food", label: "Innehåll", defaultValue: "Köttfärssås (4 port)" },
        { key: "frozen", label: "Infryst datum", defaultValue: todayIso() },
        { key: "bestBefore", label: "Bäst före / Notering", defaultValue: "3 månader i frys" }
      ],
      render(ctx, W, H, v) {
        layoutBanner(ctx, W, H, {
          frame: v._frame, icon: v._icon, bannerText: "FRYS-ETIKETT", mainText: v.food,
          sub1: v.frozen ? `Infryst: ${v.frozen}` : "",
          sub2: v.bestBefore ? `Obs: ${v.bestBefore}` : ""
        });
      }
    },
    {
      id: "spice-jar",
      name: "Kryddburk (Klassisk)",
      category: "Kök & Frys",
      desc: "Elegant ram för kryddor & skafferi",
      defaultFrame: "double", defaultIcon: "leaf",
      fields: [
        { key: "spice", label: "Krydda / Vara", defaultValue: "OREGANO" },
        { key: "sub", label: "Undertext", defaultValue: "Ekologisk · Torkad" }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.spice, sub1: v.sub
        });
      }
    },
    {
      id: "meal-prep",
      name: "Matlåda / Kylskåp",
      category: "Kök & Frys",
      desc: "Rätt, tillagningsdatum & håller till",
      defaultFrame: "rounded", defaultIcon: "chef",
      fields: [
        { key: "dish", label: "Maträtt", defaultValue: "Kycklinggryta med ris" },
        { key: "cooked", label: "Tillagad", defaultValue: todayIso() },
        { key: "note", label: "Allergi / Håller till", defaultValue: "Laktosfri · Ät inom 4 dagar" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.dish,
          line1: v.cooked ? `Tillagad: ${v.cooked}` : "", line2: v.note
        });
      }
    },
    {
      id: "homemade-jam",
      name: "Hemgjort / Syltburk",
      category: "Kök & Frys",
      desc: "Burk-illustration + vågig Labelife-ram",
      defaultFrame: "scalloped", defaultIcon: "jar",
      fields: [
        { key: "product", label: "Produkt", defaultValue: "Jordgubbssylt" },
        { key: "maker", label: "Gjord av", defaultValue: "Hemkokt med kärlek" },
        { key: "date", label: "Datum", defaultValue: todayIso() }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, eyebrow: "HEMGJORT",
          title: v.product, line1: v.maker, line2: v.date, divider: false
        });
      }
    },
    {
      id: "opened-date",
      name: "Öppnad förpackning",
      category: "Kök & Frys",
      desc: "Håll koll på när burken/mjölken öppnades",
      defaultFrame: "simple", defaultIcon: "warning",
      fields: [
        { key: "item", label: "Vara", defaultValue: "Pesto / Sås" },
        { key: "opened", label: "Öppnad", defaultValue: todayIso() },
        { key: "shelf", label: "Hållbarhet", defaultValue: "Håller 5 dagar i kyl" }
      ],
      render(ctx, W, H, v) {
        layoutBanner(ctx, W, H, {
          frame: v._frame, icon: v._icon, bannerText: "ÖPPNAD", mainText: v.item,
          sub1: v.opened ? `Datum: ${v.opened}` : "", sub2: v.shelf
        });
      }
    },
    {
      id: "pantry-dry",
      name: "Skafferi / Torrvaror",
      category: "Kök & Frys",
      desc: "Minimalistisk etikett för pasta, mjöl & gryn",
      defaultFrame: "brackets", defaultIcon: "jar",
      fields: [
        { key: "title", label: "Vara", defaultValue: "HAVREGRYN" },
        { key: "sub", label: "Info / Koktid", defaultValue: "Ekologiska · Koktid 3 min" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, line1: v.sub, divider: false
        });
      }
    },
    {
      id: "tea-coffee-jar",
      name: "Te- & Kaffeburk",
      category: "Kök & Frys",
      desc: "Stilren burketikett med kopp & dekorram",
      defaultFrame: "ornate", defaultIcon: "coffee",
      fields: [
        { key: "title", label: "Sort", defaultValue: "EARL GREY" },
        { key: "sub", label: "Bryggtid / Temp", defaultValue: "95°C · 3–4 minuter" }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, sub1: v.sub
        });
      }
    },

    // ================== KRYDDOR (16) ==================
    {
      id: "spice-apoth-basil",
      name: "Apotekar – Basilika",
      category: "Kryddor",
      desc: "Klassisk apotekarsköld med ört-badge & Bäst före",
      defaultFrame: "spice_apothecary", defaultIcon: "leaf",
      fields: [
        { key: "top", label: "Övertext", defaultValue: "EKOLOGISK KRYDDA" },
        { key: "title", label: "Krydda", defaultValue: "BASILIKA" },
        { key: "date", label: "Bäst före", defaultValue: "2027-12-31" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceApothecary(ctx, W, H, { frame: v._frame, icon: v._icon, topText: v.top, title: v.title, bestBefore: v.date });
      }
    },
    {
      id: "spice-apoth-oregano",
      name: "Apotekar – Oregano",
      category: "Kryddor",
      desc: "Välvd apotekarsköld för torkad oregano",
      defaultFrame: "spice_apothecary", defaultIcon: "leaf",
      fields: [
        { key: "top", label: "Övertext", defaultValue: "MEDELHAVSÖRT" },
        { key: "title", label: "Krydda", defaultValue: "OREGANO" },
        { key: "date", label: "Bäst före", defaultValue: "2027-12-31" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceApothecary(ctx, W, H, { frame: v._frame, icon: v._icon, topText: v.top, title: v.title, bestBefore: v.date });
      }
    },
    {
      id: "spice-apoth-pepper",
      name: "Apotekar – Svartpeppar",
      category: "Kryddor",
      desc: "Stilren sköldetikett för hel eller grovmalen peppar",
      defaultFrame: "spice_apothecary", defaultIcon: "leaf",
      fields: [
        { key: "top", label: "Övertext", defaultValue: "GROVMALEN" },
        { key: "title", label: "Krydda", defaultValue: "SVARTPEPPAR" },
        { key: "date", label: "Bäst före", defaultValue: "2027-12-31" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceApothecary(ctx, W, H, { frame: v._frame, icon: v._icon, topText: v.top, title: v.title, bestBefore: v.date });
      }
    },
    {
      id: "spice-apoth-salt",
      name: "Apotekar – Flingsalt",
      category: "Kryddor",
      desc: "Klassisk apotekaretikett för havs- & flingsalt",
      defaultFrame: "spice_apothecary", defaultIcon: "star",
      fields: [
        { key: "top", label: "Övertext", defaultValue: "NATURLIGT HAVSSALT" },
        { key: "title", label: "Krydda", defaultValue: "FLINGSALT" },
        { key: "date", label: "Bäst före", defaultValue: "2029-12-31" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceApothecary(ctx, W, H, { frame: v._frame, icon: v._icon, topText: v.top, title: v.title, bestBefore: v.date });
      }
    },
    {
      id: "spice-hex-himalaya",
      name: "Hexagon – Himalayasalt",
      category: "Kryddor",
      desc: "Dubbel sexkantig kryddburksram med skrivstil",
      defaultFrame: "spice_hexagon", defaultIcon: "star",
      fields: [
        { key: "top", label: "Kök / Skrivstil", defaultValue: "Gorans Kök" },
        { key: "title", label: "Krydda", defaultValue: "HIMALAYASALT" },
        { key: "sub", label: "Detalj", defaultValue: "— ROSA FINT SALT —" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceHexagon(ctx, W, H, { frame: v._frame, icon: v._icon, scriptTop: v.top, title: v.title, sub: v.sub });
      }
    },
    {
      id: "spice-hex-taco",
      name: "Hexagon – Tacokrydda",
      category: "Kryddor",
      desc: "Sexkantig burketikett för hemgjord tacokrydda",
      defaultFrame: "spice_hexagon", defaultIcon: "x_chili",
      fields: [
        { key: "top", label: "Kök / Skrivstil", defaultValue: "Gorans Kök" },
        { key: "title", label: "Krydda", defaultValue: "TACOKRYDDA" },
        { key: "sub", label: "Detalj", defaultValue: "— HEMBLANDAD · SOCKERFRI —" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceHexagon(ctx, W, H, { frame: v._frame, icon: v._icon, scriptTop: v.top, title: v.title, sub: v.sub });
      }
    },
    {
      id: "spice-hex-cardamom",
      name: "Hexagon – Kardemumma",
      category: "Kryddor",
      desc: "Hexagon-ram för nystött kardemumma & bakning",
      defaultFrame: "spice_hexagon", defaultIcon: "leaf",
      fields: [
        { key: "top", label: "Kök / Skrivstil", defaultValue: "Bageri & Kök" },
        { key: "title", label: "Krydda", defaultValue: "KARDEMUMMA" },
        { key: "sub", label: "Detalj", defaultValue: "— NYSTÖTT —" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceHexagon(ctx, W, H, { frame: v._frame, icon: v._icon, scriptTop: v.top, title: v.title, sub: v.sub });
      }
    },
    {
      id: "spice-hex-bbq",
      name: "Hexagon – BBQ Rub",
      category: "Kryddor",
      desc: "Tuff hexagon-etikett för egen grill- & BBQ-rub",
      defaultFrame: "spice_hexagon", defaultIcon: "x_fire",
      fields: [
        { key: "top", label: "Kök / Skrivstil", defaultValue: "Gorans Grill" },
        { key: "title", label: "Krydda", defaultValue: "BBQ RUB" },
        { key: "sub", label: "Detalj", defaultValue: "— RÖKT PAPRIKA & CHILI —" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceHexagon(ctx, W, H, { frame: v._frame, icon: v._icon, scriptTop: v.top, title: v.title, sub: v.sub, font: "Bebas Neue" });
      }
    },
    {
      id: "spice-gourmet-saffron",
      name: "Gourmet – Saffran",
      category: "Kryddor",
      desc: "Fransk barockram med kalligrafi i mitten",
      defaultFrame: "spice_baroque", defaultIcon: "none",
      fields: [
        { key: "top", label: "Övertext", defaultValue: "G O U R M E T" },
        { key: "title", label: "Krydda", defaultValue: "Saffran" },
        { key: "bot", label: "Undertext", defaultValue: "K R Y D D S K Å P" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceGourmet(ctx, W, H, { frame: v._frame, topLabel: v.top, title: v.title, bottomLabel: v.bot });
      }
    },
    {
      id: "spice-gourmet-cinnamon",
      name: "Gourmet – Kanelstång",
      category: "Kryddor",
      desc: "Lyxig gourmet-ram för kanel, vanilj & bakkryddor",
      defaultFrame: "spice_baroque", defaultIcon: "none",
      fields: [
        { key: "top", label: "Övertext", defaultValue: "G O U R M E T" },
        { key: "title", label: "Krydda", defaultValue: "Kanelstång" },
        { key: "bot", label: "Undertext", defaultValue: "S K A F F E R I" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceGourmet(ctx, W, H, { frame: v._frame, topLabel: v.top, title: v.title, bottomLabel: v.bot });
      }
    },
    {
      id: "spice-gourmet-curry",
      name: "Gourmet – Curry",
      category: "Kryddor",
      desc: "Barockram med elegant skrivstil för curry & gurkmeja",
      defaultFrame: "spice_baroque", defaultIcon: "none",
      fields: [
        { key: "top", label: "Övertext", defaultValue: "G O U R M E T" },
        { key: "title", label: "Krydda", defaultValue: "Curry" },
        { key: "bot", label: "Undertext", defaultValue: "K R Y D D B L A N D N I N G" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceGourmet(ctx, W, H, { frame: v._frame, topLabel: v.top, title: v.title, bottomLabel: v.bot });
      }
    },
    {
      id: "spice-seal-chili",
      name: "Sigill – Chiliflakes",
      category: "Kryddor",
      desc: "Tandat runt sigill med chili (snyggt även på lock!)",
      defaultFrame: "spice_seal", defaultIcon: "x_chili",
      fields: [
        { key: "top", label: "Övertext", defaultValue: "EXTRA HET" },
        { key: "title", label: "Krydda", defaultValue: "Chiliflakes" },
        { key: "sub", label: "Undertext", defaultValue: "100 % EKOLOGISK" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceSeal(ctx, W, H, { frame: v._frame, icon: v._icon, topLabel: v.top, title: v.title, sub: v.sub });
      }
    },
    {
      id: "spice-seal-eco",
      name: "Sigill – Ekologisk Ört",
      category: "Kryddor",
      desc: "Runt tandat kvalitetssigill för örter & kryddor",
      defaultFrame: "spice_seal", defaultIcon: "leaf",
      fields: [
        { key: "top", label: "Övertext", defaultValue: "EKOLOGISK" },
        { key: "title", label: "Krydda", defaultValue: "Timjan" },
        { key: "sub", label: "Undertext", defaultValue: "GORANS KÖK" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceSeal(ctx, W, H, { frame: v._frame, icon: v._icon, topLabel: v.top, title: v.title, sub: v.sub });
      }
    },
    {
      id: "spice-seal-garlic",
      name: "Sigill – Vitlökspulver",
      category: "Kryddor",
      desc: "Runt kryddsigill för burklock eller front",
      defaultFrame: "spice_seal", defaultIcon: "jar",
      fields: [
        { key: "top", label: "Övertext", defaultValue: "KVALITETSKRYDDA" },
        { key: "title", label: "Krydda", defaultValue: "Vitlök" },
        { key: "sub", label: "Undertext", defaultValue: "GRANULERAD" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceSeal(ctx, W, H, { frame: v._frame, icon: v._icon, topLabel: v.top, title: v.title, sub: v.sub });
      }
    },
    {
      id: "spice-mod-paprika",
      name: "Modern – Paprikapulver",
      category: "Kryddor",
      desc: "Tuff, tydlig kryddetikett med modern ram",
      defaultFrame: "spice_modern", defaultIcon: "x_chili",
      fields: [
        { key: "title", label: "Krydda", defaultValue: "RÖKT PAPRIKA" },
        { key: "sub", label: "Detalj", defaultValue: "SPANSK · MEDELSTARK" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceModern(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, sub: v.sub });
      }
    },
    {
      id: "spice-mod-grill",
      name: "Modern – Gorans Grillkrydda",
      category: "Kryddor",
      desc: "Tuff poster-stil för din egen signaturkrydda",
      defaultFrame: "spice_modern", defaultIcon: "x_fire",
      fields: [
        { key: "title", label: "Krydda", defaultValue: "GORANS GRILLKRYDDA" },
        { key: "sub", label: "Detalj", defaultValue: "HEMLIG BLANDNING · 2026" }
      ],
      render(ctx, W, H, v) {
        layoutSpiceModern(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, sub: v.sub, font: "Oswald" });
      }
    },

    // ================== FRAKT & VARNING (6) ==================
    {
      id: "fragile-glass",
      name: "BRÄCKLIGT / FRAGILE",
      category: "Frakt & Varning",
      desc: "Klassisk fraktetikett med sprucket glas",
      defaultFrame: "bold", defaultIcon: "fragile",
      fields: [
        { key: "title", label: "Huvudtext", defaultValue: "BRÄCKLIGT" },
        { key: "sub", label: "Undertext", defaultValue: "FRAGILE · HANTERAS VARSAMT" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, line1: v.sub });
      }
    },
    {
      id: "this-side-up",
      name: "DENNA SIDA UPP",
      category: "Frakt & Varning",
      desc: "Två stora uppåtpilar + tydlig text",
      defaultFrame: "bold", defaultIcon: "arrows_up",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "DENNA SIDA UPP" },
        { key: "sub", label: "Undertext", defaultValue: "THIS SIDE UP" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, line1: v.sub });
      }
    },
    {
      id: "handle-care",
      name: "HANTERAS VARSAMT",
      category: "Frakt & Varning",
      desc: "Varningstriangel + tydligt budskap",
      defaultFrame: "bold", defaultIcon: "warning",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "HANTERAS VARSAMT" },
        { key: "sub", label: "Detalj", defaultValue: "Känslig elektronik inuti" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, line1: v.sub });
      }
    },
    {
      id: "no-knife",
      name: "ÖPPNA EJ MED KNIV",
      category: "Frakt & Varning",
      desc: "Förbudssymbol mot kniv vid uppackning",
      defaultFrame: "bold", defaultIcon: "no_knife",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "ÖPPNA EJ MED KNIV" },
        { key: "sub", label: "Undertext", defaultValue: "DO NOT USE BLADE TO OPEN" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.title, line1: v.sub });
      }
    },
    {
      id: "parcel-return",
      name: "Paket / Retur-ID (QR)",
      category: "Frakt & Varning",
      desc: "Order-/spårningsnummer med skannbar QR",
      defaultFrame: "simple", defaultIcon: "box",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "RETURPAKET" },
        { key: "orderId", label: "Order- / Kolli-ID", defaultValue: "ORD-2026-48291" },
        { key: "sender", label: "Avsändare", defaultValue: "Goran Ageton" }
      ],
      render(ctx, W, H, v) {
        layoutQrCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, qrText: v.orderId || "ORDER", badge: v.title,
          title: v.orderId, line1: v.sender ? `Avs: ${v.sender}` : ""
        });
      }
    },
    {
      id: "thank-you-order",
      name: "Tack för din beställning",
      category: "Frakt & Varning",
      desc: "Modern paket-hälsning för Tradera/Blocket-paket",
      defaultFrame: "stamp", defaultIcon: "heart",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "TACK FÖR DITT KÖP!" },
        { key: "sub", label: "Hälsning", defaultValue: "Hoppas paketet kommer väl till pass" }
      ],
      render(ctx, W, H, v) {
        layoutCenteredCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.title, sub1: v.sub
        });
      }
    },

    // ================== TEKNIK & HEMLABB (6) ==================
    {
      id: "wifi-qr",
      name: "WiFi-nätverk (QR-kod)",
      category: "Teknik & Hemlabb",
      desc: "Skanna med mobilen för att ansluta direkt!",
      defaultFrame: "rounded", defaultIcon: "wifi",
      fields: [
        { key: "ssid", label: "WiFi-namn (SSID)", defaultValue: "Hemma-Gast" },
        { key: "pass", label: "Lösenord", defaultValue: "Valkommen2026" },
        { key: "sec", label: "Säkerhet", defaultValue: "WPA", type: "select", options: ["WPA", "WEP", "nopass"] }
      ],
      render(ctx, W, H, v) {
        const sec = v.sec || "WPA";
        const qr = `WIFI:T:${sec};S:${escapeWifi(v.ssid)};P:${escapeWifi(v.pass)};;`;
        layoutQrCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, qrText: qr, badge: "SKANNA FÖR WIFI",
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
      defaultFrame: "simple", defaultIcon: "bolt",
      fields: [
        { key: "device", label: "Enhet", defaultValue: "Phomemo D450BT" },
        { key: "spec", label: "Spänning / Effekt", defaultValue: "24V · 2.5A (60W)" },
        { key: "note", label: "Extra info", defaultValue: "USB-C / DC-plugg" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, { frame: v._frame, icon: v._icon, title: v.device, line1: v.spec, line2: v.note });
      }
    },
    {
      id: "server-network",
      name: "Server / Hemlabb",
      category: "Teknik & Hemlabb",
      desc: "Hostname, IP-adress & roll för router/Pi/NAS",
      defaultFrame: "simple", defaultIcon: "server",
      fields: [
        { key: "host", label: "Hostname / Enhet", defaultValue: "Pi-Hole-1" },
        { key: "ip", label: "IP-adress", defaultValue: "192.168.1.10" },
        { key: "role", label: "Roll / Port", defaultValue: "DNS · LAN Port 1" }
      ],
      render(ctx, W, H, v) {
        layoutBanner(ctx, W, H, {
          frame: v._frame, icon: v._icon, bannerText: v.host, mainText: v.ip, sub1: v.role
        });
      }
    },
    {
      id: "battery-status",
      name: "Batteri / Laddad",
      category: "Teknik & Hemlabb",
      desc: "Märk batterier med typ och ladddatum",
      defaultFrame: "rounded", defaultIcon: "battery",
      fields: [
        { key: "name", label: "Batteri / Enhet", defaultValue: "18V Skruvdragare #1" },
        { key: "date", label: "Laddad datum", defaultValue: todayIso() },
        { key: "spec", label: "Kapacitet", defaultValue: "5.0 Ah · Li-Ion" }
      ],
      render(ctx, W, H, v) {
        layoutStickerLeft(ctx, W, H, {
          frame: v._frame, icon: v._icon, title: v.name,
          line1: v.date ? `Laddad: ${v.date}` : "", line2: v.spec
        });
      }
    },
    {
      id: "smarthome-qr",
      name: "Smart Hem / Manual (QR)",
      category: "Teknik & Hemlabb",
      desc: "QR-länk till dashboard, manual eller enhet",
      defaultFrame: "rounded", defaultIcon: "server",
      fields: [
        { key: "device", label: "Enhet", defaultValue: "Värmepump / Router" },
        { key: "room", label: "Plats / Info", defaultValue: "Tvättstuga · Admin" },
        { key: "url", label: "URL / Länk", defaultValue: "http://192.168.1.1" }
      ],
      render(ctx, W, H, v) {
        layoutQrCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, qrText: v.url || "http://192.168.1.1", badge: "SMART HEM",
          title: v.device, line1: v.room, line2: v.url
        });
      }
    },
    {
      id: "fuse-panel",
      name: "Elskåp / Säkring",
      category: "Teknik & Hemlabb",
      desc: "Tydlig märkning för gruppcentral",
      defaultFrame: "bold", defaultIcon: "bolt",
      fields: [
        { key: "group", label: "Grupp / Ampere", defaultValue: "GRUPP 4 · 10A" },
        { key: "desc", label: "Förbrukare", defaultValue: "Kök – Uttag & Diskmaskin" }
      ],
      render(ctx, W, H, v) {
        layoutBanner(ctx, W, H, { frame: v._frame, icon: v._icon, bannerText: v.group, mainText: v.desc });
      }
    },

    // ================== KONTOR & QR (6) ==================
    {
      id: "binder-spine",
      name: "Pärmrygg / Arkiv",
      category: "Kontor & QR",
      desc: "Tydlig pärmetikett med årtal-badge",
      defaultFrame: "simple", defaultIcon: "none",
      fields: [
        { key: "year", label: "Årtal / Kod", defaultValue: String(new Date().getFullYear()) },
        { key: "title", label: "Rubrik", defaultValue: "KVITTON & GARANTIER" },
        { key: "sub", label: "Undertext", defaultValue: "Elektronik, hem & bil" }
      ],
      render(ctx, W, H, v) {
        layoutSplitSide(ctx, W, H, {
          frame: v._frame, icon: v._icon, sideText: v.year, title: v.title, sub1: v.sub
        });
      }
    },
    {
      id: "url-qr",
      name: "Länk / Hemsida (QR)",
      category: "Kontor & QR",
      desc: "Skannbar QR-kod till valfri webbsida",
      defaultFrame: "rounded", defaultIcon: "star",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "Skanna länken" },
        { key: "url", label: "Webbadress (URL)", defaultValue: "https://etikettskrivare-d450bt.vercel.app" },
        { key: "note", label: "Beskrivning", defaultValue: "Öppnas direkt i mobilen" }
      ],
      render(ctx, W, H, v) {
        layoutQrCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, qrText: v.url || "https://example.com", badge: "QR-LÄNK",
          title: v.title, line1: v.note, line2: v.url
        });
      }
    },
    {
      id: "vcard-qr",
      name: "Kontaktkort / vCard (QR)",
      category: "Kontor & QR",
      desc: "Skanna för att spara kontakt i telefonen",
      defaultFrame: "shadow3d", defaultIcon: "user",
      fields: [
        { key: "name", label: "Namn", defaultValue: "Goran Ageton" },
        { key: "phone", label: "Telefon", defaultValue: "+46 70 000 00 00" },
        { key: "email", label: "E-post", defaultValue: "namn@exempel.se" }
      ],
      render(ctx, W, H, v) {
        const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${v.name || ""}\nTEL:${v.phone || ""}\nEMAIL:${v.email || ""}\nEND:VCARD`;
        layoutQrCard(ctx, W, H, {
          frame: v._frame, icon: v._icon, qrText: vcard, badge: "KONTAKT",
          title: v.name, line1: v.phone, line2: v.email
        });
      }
    },
    {
      id: "name-badge",
      name: "Namnskylt / Besökare",
      category: "Kontor & QR",
      desc: "Klassisk 'HEJ! JAG HETER'-namnskylt",
      defaultFrame: "rounded", defaultIcon: "user",
      fields: [
        { key: "banner", label: "Topptext", defaultValue: "HEJ! JAG HETER" },
        { key: "name", label: "Namn", defaultValue: "Goran" },
        { key: "role", label: "Roll / Företag", defaultValue: "Utvecklare" }
      ],
      render(ctx, W, H, v) {
        layoutBanner(ctx, W, H, {
          frame: v._frame, icon: v._icon, bannerText: v.banner, mainText: v.name, sub1: v.role
        });
      }
    },
    {
      id: "price-tag",
      name: "Prislapp / Loppis",
      category: "Kontor & QR",
      desc: "Stor tydlig prislapp med artikel & kommentar",
      defaultFrame: "ticket", defaultIcon: "tag",
      fields: [
        { key: "item", label: "Artikel", defaultValue: "Retro-lampa i mässing" },
        { key: "price", label: "Pris", defaultValue: "150 kr" },
        { key: "note", label: "Info", defaultValue: "Swish går bra · Fint skick" }
      ],
      render(ctx, W, H, v) {
        layoutSplitSide(ctx, W, H, {
          frame: v._frame, icon: v._icon, sideText: v.price,
          title: v.item, sub1: v.note, sideRight: true
        });
      }
    },
    {
      id: "todo-checklist",
      name: "Checklista / Att göra",
      category: "Kontor & QR",
      desc: "Modern att-göra-lapp med kryssrutor",
      defaultFrame: "shadow3d", defaultIcon: "none",
      fields: [
        { key: "title", label: "Rubrik", defaultValue: "ATT GÖRA" },
        { key: "i1", label: "Punkt 1", defaultValue: "Handla mat" },
        { key: "i2", label: "Punkt 2", defaultValue: "Hämta paket" },
        { key: "i3", label: "Punkt 3", defaultValue: "Ringa verkstad" }
      ],
      render(ctx, W, H, v) {
        const A = window.LabelArtwork;
        A.drawFrame(ctx, v._frame, W, H);
        const padX = Math.round(W * 0.07);
        const padY = Math.round(H * 0.10);
        drawFittedLine(ctx, v.title, padX, padY, W - padX * 2, H * 0.16, 14, { bold: true });
        ctx.fillStyle = "#000000";
        ctx.fillRect(padX, padY + Math.round(H * 0.19), W - padX * 2, 3);
        const items = [v.i1, v.i2, v.i3].filter((s) => s && s.trim());
        const startY = padY + Math.round(H * 0.25);
        const step = Math.round((H - startY - padY) / Math.max(1, items.length));
        const box = Math.round(Math.min(26, step * 0.55));
        items.forEach((txt, idx) => {
          const y = startY + idx * step;
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 3;
          ctx.strokeRect(padX, y + 4, box, box);
          drawFittedLine(ctx, txt, padX + box + 14, y + 4 + box / 2, W - padX * 2 - box - 14, box * 0.95, 12, {
            bold: false, baseline: "middle"
          });
        });
      }
    }
  ];

  // ===== KONVERTERA VALFRI MALL TILL FRI OBJEKTSCEN (FÖR DEN FRIA REDIGERAREN) =====
  // Kör mallens egen render() med en lättvikts-inspelare så alla 56 mallar automatiskt
  // laddas som flyttbara/skalbara objekt (ram, rutor, ikoner, QR-koder, textrutor)!
  function buildSceneFromTemplate(def, W, H, customValues) {
    const v = { _frame: def.defaultFrame || "simple", _icon: def.defaultIcon || "none" };
    for (const f of def.fields) {
      v[f.key] = (customValues && customValues[f.key] !== undefined) ? customValues[f.key] : (f.defaultValue || "");
    }
    if (customValues && customValues._frame !== undefined) v._frame = customValues._frame;
    if (customValues && customValues._icon !== undefined) v._icon = customValues._icon;

    let nextId = 1;
    const mkId = (prefix) => `${prefix}_${nextId++}`;
    const objects = [];

    // Temporär mät-canvas för exakt textbredd
    const measureCanvas = typeof document !== "undefined" ? document.createElement("canvas") : null;
    const mctx = measureCanvas ? measureCanvas.getContext("2d") : null;

    // Fånga anrop till LabelArtwork.drawFrame, LabelArtwork.drawIcon och QrCode.drawToCanvas
    const origDrawFrame = window.LabelArtwork.drawFrame;
    const origDrawIcon = window.LabelArtwork.drawIcon;
    const origQrDraw = window.QrCode ? window.QrCode.drawToCanvas : null;

    let frameAdded = false;
    window.LabelArtwork.drawFrame = (_ctx, frameId, fw, fh) => {
      if (!frameAdded && frameId && frameId !== "none") {
        frameAdded = true;
        if (frameId === "spice_seal") {
          const side = Math.min(W, H);
          objects.push({
            id: mkId("frame"),
            type: "frame",
            x: Math.round((W - side) / 2),
            y: Math.round((H - side) / 2),
            w: side,
            h: side,
            frameId,
            thickness: 1,
            margin: 0
          });
        } else {
          objects.push({ id: mkId("frame"), type: "frame", x: 0, y: 0, w: fw, h: fh, frameId, thickness: 1, margin: 0 });
        }
      }
    };
    window.LabelArtwork.drawIcon = (_ctx, iconId, ix, iy, is, color) => {
      if (iconId && iconId !== "none") {
        objects.push({ id: mkId("icon"), type: "icon", x: Math.round(ix), y: Math.round(iy), w: Math.round(is), h: Math.round(is), iconId, color: color || "#000000" });
      }
    };
    if (window.QrCode) {
      window.QrCode.drawToCanvas = (_ctx, qrText, qx, qy, qBox) => {
        if (qrText) {
          objects.push({ id: mkId("qr"), type: "qr", x: Math.round(qx), y: Math.round(qy), w: Math.round(qBox), h: Math.round(qBox), text: String(qrText) });
        }
      };
    }

    // Lättvikts-inspelare för textrutor och svarta bakgrundsband
    const recState = {
      font: 'bold 36px "Arial", Arial, sans-serif',
      fillStyle: "#000000",
      strokeStyle: "#000000",
      lineWidth: 2,
      textAlign: "left",
      textBaseline: "top",
      lastRect: null
    };
    const noop = () => {};
    const recCtx = {
      _isRecorder: true,
      _nextShadow3d: false,
      _objects: objects,
      _mkId: mkId,
      save: noop, restore: noop, translate: noop, rotate: noop, clip: noop,
      beginPath: () => { recState.lastRect = null; },
      closePath: noop, moveTo: noop, lineTo: noop, arc: noop, arcTo: noop, ellipse: noop,
      quadraticCurveTo: noop, bezierCurveTo: noop, setLineDash: noop,
      rect: (x, y, w, h) => { recState.lastRect = { x, y, w, h, radius: 0 }; },
      stroke: noop,
      strokeRect: noop,
      fill: () => {
        if (recState.lastRect && recState.fillStyle === "#000000" && recState.lastRect.w > 30 && recState.lastRect.h > 18) {
          const r = recState.lastRect;
          objects.push({ id: mkId("rect"), type: "rect", x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.w), h: Math.round(r.h), fill: "#000000", radius: r.radius || 8 });
          recState.lastRect = null;
        }
      },
      fillRect: (x, y, w, h) => {
        if (recState.fillStyle === "#000000" && w >= 2 && h >= 2 && !(x === 0 && y === 0 && w === W && h === H)) {
          objects.push({ id: mkId("rect"), type: "rect", x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), fill: "#000000", radius: 0 });
        }
      },
      measureText: (txt) => {
        if (mctx) {
          mctx.font = recState.font;
          return mctx.measureText(txt);
        }
        const szMatch = /(\d+)px/.exec(recState.font);
        const sz = szMatch ? parseInt(szMatch[1], 10) : 28;
        return { width: String(txt).length * sz * 0.56 };
      },
      fillText: (txt, x, y) => {
        const str = String(txt || "").trim();
        if (!str) return;
        const szMatch = /(\d+)px/.exec(recState.font);
        const fontSize = szMatch ? parseInt(szMatch[1], 10) : 32;
        const fontMatch = /px\s+"([^"]+)"/.exec(recState.font);
        const fontFamily = fontMatch ? fontMatch[1] : "Arial";
        const bold = /\bbold\b/i.test(recState.font);
        const italic = /\bitalic\b/i.test(recState.font);
        const measured = recCtx.measureText(str).width;
        const boxW = Math.min(W - 24, Math.max(80, Math.round(measured + 24)));
        const boxH = Math.max(28, Math.round(fontSize * 1.3));
        let bx = x;
        if (recState.textAlign === "center") bx = x - boxW / 2;
        else if (recState.textAlign === "right") bx = x - boxW;
        let by = y;
        if (recState.textBaseline === "middle") by = y - boxH / 2;
        const isWhiteText = recState.fillStyle === "#ffffff";
        // Om vit text ligger ovanpå en svart bakgrunds-rect, behåll den som vit-på-svart eller egen text
        objects.push({
          id: mkId("text"),
          type: "text",
          x: Math.max(4, Math.round(bx)),
          y: Math.max(4, Math.round(by)),
          w: boxW,
          h: boxH,
          text: str,
          font: fontFamily,
          fontSize,
          bold,
          italic,
          underline: false,
          shadow3d: Boolean(recCtx._nextShadow3d),
          align: recState.textAlign || "left",
          inverted: false,
          color: isWhiteText ? "#ffffff" : "#000000"
        });
      },
      get font() { return recState.font; }, set font(val) { recState.font = val; },
      get fillStyle() { return recState.fillStyle; }, set fillStyle(val) { recState.fillStyle = val; },
      get strokeStyle() { return recState.strokeStyle; }, set strokeStyle(val) { recState.strokeStyle = val; },
      get lineWidth() { return recState.lineWidth; }, set lineWidth(val) { recState.lineWidth = val; },
      get textAlign() { return recState.textAlign; }, set textAlign(val) { recState.textAlign = val; },
      get textBaseline() { return recState.textBaseline; }, set textBaseline(val) { recState.textBaseline = val; }
    };

    const origRoundRect = window.LabelArtwork.roundRect;
    window.LabelArtwork.roundRect = (_ctx, rx, ry, rw, rh, rr) => {
      recState.lastRect = { x: rx, y: ry, w: rw, h: rh, radius: rr || 8 };
    };

    try {
      def.render(recCtx, W, H, v);
    } finally {
      window.LabelArtwork.drawFrame = origDrawFrame;
      window.LabelArtwork.drawIcon = origDrawIcon;
      window.LabelArtwork.roundRect = origRoundRect;
      if (window.QrCode && origQrDraw) window.QrCode.drawToCanvas = origQrDraw;
    }

    return { baseW: W, baseH: H, objects };
  }

  window.LabelTemplates = {
    CATEGORIES,
    TEMPLATES,
    buildSceneFromTemplate,
    getById(id) {
      return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
    }
  };
})();
