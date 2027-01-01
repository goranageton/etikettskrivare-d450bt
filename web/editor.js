(() => {
  "use strict";

  // Fri etikett-redigerare (LabelEditor) för Mallar-fliken.
  // Stödjer flyttbara & skalbara objekt (text, ikon, bild med dithering, QR-kod, ram, ruta),
  // hörnhandtag, magnetiska mittlinjer (snap), ångra (Undo) och ren 1-bits utskrift utan markeringar.

  const imageCache = new Map();       // dataUrl -> HTMLImageElement
  const ditherCache = new Map();      // cacheKey -> offscreen Canvas

  function cloneScene(scene) {
    return JSON.parse(JSON.stringify(scene));
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function ensureImageLoaded(dataUrl, onLoad) {
    if (!dataUrl) return null;
    const cached = imageCache.get(dataUrl);
    if (cached) {
      return cached.complete && cached.naturalWidth > 0 ? cached : null;
    }
    const img = new Image();
    img.onload = () => {
      if (typeof onLoad === "function") onLoad();
    };
    img.src = dataUrl;
    imageCache.set(dataUrl, img);
    return null;
  }

  function compressImageToDataUrl(fileOrBlob, maxDim = 800) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(fileOrBlob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        // Konvertera till gråskala JPEG (liten storlek ~20-35 KB för localStorage)
        const id = ctx.getImageData(0, 0, w, h);
        const d = id.data;
        for (let i = 0; i < d.length; i += 4) {
          const g = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
          d[i] = d[i + 1] = d[i + 2] = g;
        }
        ctx.putImageData(id, 0, 0);
        resolve({ dataUrl: c.toDataURL("image/jpeg", 0.94), width: w, height: h });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Kunde inte läsa bildfilen."));
      };
      img.src = url;
    });
  }

  const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const BAYER8 = [
    [0, 32, 8, 40, 2, 34, 10, 42],
    [48, 16, 56, 24, 50, 18, 58, 26],
    [12, 44, 4, 36, 14, 46, 6, 38],
    [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41],
    [51, 19, 59, 27, 49, 17, 57, 25],
    [15, 47, 7, 39, 13, 45, 5, 37],
    [63, 31, 55, 23, 61, 29, 53, 21]
  ];

  function getDitheredImageCanvas(obj, img, forPrint = false) {
    const w = Math.max(8, Math.round(obj.w));
    const h = Math.max(8, Math.round(obj.h));
    const algo = obj.algo || "Atkinson";
    const cellSize = clamp(Math.round(Number(obj.cellSize ?? 1)), 1, 4);
    const contrast = clamp(Number(obj.contrast ?? 100), 50, 200);
    const brightness = clamp(Number(obj.brightness ?? 0), -100, 100);
    const invert = Boolean(obj.invert);
    const rot = (((Number(obj.rotation) || 0) % 360) + 360) % 360;
    const flipX = Boolean(obj.flipX);
    const isBuiltInSticker = typeof obj.dataUrl === "string" && obj.dataUrl.startsWith("./stickers/");
    const useThermal = obj.thermalComp !== undefined ? Boolean(obj.thermalComp) : !isBuiltInSticker;
    const thermalGamma = (forPrint && useThermal && algo !== "Threshold") ? 0.72 : 1.0;

    const key = `${obj.dataUrl.length}:${obj.dataUrl.slice(-32)}|${w}x${h}|c${cellSize}|${algo}|${contrast}|${brightness}|${invert ? 1 : 0}|r${rot}|f${flipX ? 1 : 0}|g${thermalGamma}`;

    if (ditherCache.has(key)) return ditherCache.get(key);
    if (ditherCache.size > 48) ditherCache.clear();

    const gridW = Math.max(4, Math.floor(w / cellSize));
    const gridH = Math.max(4, Math.floor(h / cellSize));

    const c = document.createElement("canvas");
    c.width = gridW;
    c.height = gridH;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, gridW, gridH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // Rotera & spegelvänd FÖRE dithering (exakt som i Bild-fliken) så varje 1-bits punkt är 1:1 med 203 DPI-skrivhuvudet
    const isSwapped = rot === 90 || rot === 270;
    ctx.save();
    ctx.translate(gridW / 2, gridH / 2);
    if (flipX) ctx.scale(-1, 1);
    if (rot !== 0) ctx.rotate((rot * Math.PI) / 180);
    if (isSwapped) {
      ctx.drawImage(img, -gridH / 2, -gridW / 2, gridH, gridW);
    } else {
      ctx.drawImage(img, -gridW / 2, -gridH / 2, gridW, gridH);
    }
    ctx.restore();

    const imgData = ctx.getImageData(0, 0, gridW, gridH);
    const rgba = imgData.data;
    const gray = new Float32Array(gridW * gridH);
    const cFactor = contrast / 100.0;

    for (let i = 0; i < gridW * gridH; i++) {
      const p = i << 2;
      let luma = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
      if (invert) luma = 255.0 - luma;
      let val = (luma - 128.0) * cFactor + 128.0 + brightness;
      if (val < 0) val = 0;
      else if (val > 255) val = 255;
      if (thermalGamma !== 1.0 && val > 0 && val < 255) {
        val = 255.0 * Math.pow(val / 255.0, thermalGamma);
      }
      gray[i] = val;
    }

    const isAtkinson = algo === "Atkinson";
    const isFS = algo === "Floyd-Steinberg";
    const isBayer4 = algo === "Bayer 4x4";
    const isBayer8 = algo === "Bayer 8x8";

    for (let y = 0; y < gridH; y++) {
      const row = y * gridW;
      const rev = (isAtkinson || isFS) && ((y & 1) === 1);
      const start = rev ? gridW - 1 : 0;
      const end = rev ? -1 : gridW;
      const step = rev ? -1 : 1;

      for (let x = start; x !== end; x += step) {
        const idx = row + x;
        const oldVal = gray[idx];
        let thresh = 128.0;
        if (isBayer4) thresh = (BAYER4[y & 3][x & 3] + 0.5) * 16.0;
        else if (isBayer8) thresh = (BAYER8[y & 7][x & 7] + 0.5) * 4.0;
        const white = oldVal >= thresh ? 255 : 0;
        const err = oldVal - white;
        const p = idx << 2;
        rgba[p] = rgba[p + 1] = rgba[p + 2] = white;
        rgba[p + 3] = 255;

        if (isAtkinson) {
          const e = err * 0.125;
          const x1 = x + step, x2 = x + step * 2;
          if (x1 >= 0 && x1 < gridW) gray[idx + step] += e;
          if (x2 >= 0 && x2 < gridW) gray[idx + step * 2] += e;
          if (y + 1 < gridH) {
            const r1 = idx + gridW, xm1 = x - step;
            if (xm1 >= 0 && xm1 < gridW) gray[r1 - step] += e;
            gray[r1] += e;
            if (x1 >= 0 && x1 < gridW) gray[r1 + step] += e;
          }
          if (y + 2 < gridH) gray[idx + gridW * 2] += e;
        } else if (isFS) {
          const x1 = x + step;
          if (x1 >= 0 && x1 < gridW) gray[idx + step] += err * 0.4375;
          if (y + 1 < gridH) {
            const r1 = idx + gridW, xm1 = x - step;
            if (xm1 >= 0 && xm1 < gridW) gray[r1 - step] += err * 0.1875;
            gray[r1] += err * 0.3125;
            if (x1 >= 0 && x1 < gridW) gray[r1 + step] += err * 0.0625;
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    ditherCache.set(key, c);
    return c;
  }

  function normalizeRanges(ranges, maxLen) {
    if (!Array.isArray(ranges)) return [];
    const cleaned = ranges
      .map(([a, b]) => [clamp(Math.floor(a), 0, maxLen), clamp(Math.floor(b), 0, maxLen)])
      .filter(([a, b]) => b > a)
      .sort((x, y) => x[0] - y[0]);
    const merged = [];
    for (const [a, b] of cleaned) {
      if (merged.length && a <= merged[merged.length - 1][1]) {
        merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], b);
      } else {
        merged.push([a, b]);
      }
    }
    return merged;
  }

  function toggleUnderlineRange(obj, selStart, selEnd) {
    const text = String(obj.text || "");
    const a = clamp(Math.min(selStart, selEnd), 0, text.length);
    const b = clamp(Math.max(selStart, selEnd), 0, text.length);
    if (b <= a) return false;

    // Om hela rutan var understruken, omvandla till [0, len] och ta sedan bort [a, b]
    let current = obj.underline
      ? [[0, text.length]]
      : normalizeRanges(obj.underlineRanges, text.length);

    // Kolla om hela [a, b] redan är täckt
    const fullyCovered = current.some(([rs, re]) => rs <= a && re >= b);
    let next = [];
    if (fullyCovered) {
      for (const [rs, re] of current) {
        if (re <= a || rs >= b) {
          next.push([rs, re]);
        } else {
          if (rs < a) next.push([rs, a]);
          if (re > b) next.push([b, re]);
        }
      }
    } else {
      next = normalizeRanges([...current, [a, b]], text.length);
    }

    obj.underline = false;
    obj.underlineRanges = normalizeRanges(next, text.length);
    return true;
  }

  function adjustUnderlineRangesOnEdit(obj, oldText, newText) {
    if (!Array.isArray(obj.underlineRanges) || obj.underlineRanges.length === 0) return;
    const oldStr = String(oldText || "");
    const newStr = String(newText || "");
    if (oldStr === newStr) return;

    let prefix = 0;
    const minLen = Math.min(oldStr.length, newStr.length);
    while (prefix < minLen && oldStr[prefix] === newStr[prefix]) prefix++;

    let suffix = 0;
    while (
      suffix < (minLen - prefix) &&
      oldStr[oldStr.length - 1 - suffix] === newStr[newStr.length - 1 - suffix]
    ) {
      suffix++;
    }

    const oldEnd = oldStr.length - suffix;
    const delta = newStr.length - oldStr.length;

    const mapped = obj.underlineRanges.map(([rs, re]) => {
      let ns = rs;
      let ne = re;
      if (rs >= oldEnd) ns = rs + delta;
      else if (rs > prefix) ns = prefix;
      if (re >= oldEnd) ne = re + delta;
      else if (re > prefix) ne = prefix;
      return [ns, ne];
    });
    obj.underlineRanges = normalizeRanges(mapped, newStr.length);
  }

  function wrapLinesWithOffsets(ctx, text, maxW) {
    const raw = String(text || "").replace(/\r\n/g, "\n");
    const lines = [];
    let pos = 0;

    while (pos <= raw.length) {
      let nl = raw.indexOf("\n", pos);
      if (nl === -1) nl = raw.length;
      const para = raw.slice(pos, nl);

      if (para.trim() === "") {
        lines.push({ text: "", start: pos, end: pos });
      } else {
        const wordRegex = /\S+/g;
        const tokens = [];
        let m;
        while ((m = wordRegex.exec(para)) !== null) {
          tokens.push({ word: m[0], start: pos + m.index, end: pos + m.index + m[0].length });
        }
        let lineStart = tokens[0].start;
        let lineEnd = tokens[0].end;
        for (let i = 1; i < tokens.length; i++) {
          const cand = raw.slice(lineStart, tokens[i].end);
          if (ctx.measureText(cand).width <= maxW) {
            lineEnd = tokens[i].end;
          } else {
            lines.push({ text: raw.slice(lineStart, lineEnd), start: lineStart, end: lineEnd });
            lineStart = tokens[i].start;
            lineEnd = tokens[i].end;
          }
        }
        lines.push({ text: raw.slice(lineStart, lineEnd), start: lineStart, end: lineEnd });
      }

      if (nl === raw.length) break;
      pos = nl + 1;
    }

    return lines.length > 0 ? lines : [{ text: "", start: 0, end: 0 }];
  }

  function drawObject(ctx, obj, onAsyncImageLoad, forPrint = false) {
    ctx.save();
    const A = window.LabelArtwork;

    if (obj.type === "frame") {
      if (A && obj.frameId && obj.frameId !== "none") {
        ctx.translate(obj.x, obj.y);
        A.drawFrame(ctx, obj.frameId, Math.max(20, obj.w), Math.max(20, obj.h), {
          thickness: obj.thickness ?? 1,
          margin: obj.margin ?? 0
        });
      }
    } else if (obj.type === "rect") {
      ctx.fillStyle = obj.fill || "#000000";
      if (A && obj.radius > 0) {
        A.roundRect(ctx, obj.x, obj.y, obj.w, obj.h, obj.radius);
        ctx.fill();
      } else {
        ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
      }
    } else if (obj.type === "icon") {
      if (A && obj.iconId && obj.iconId !== "none") {
        const s = Math.max(12, Math.min(obj.w, obj.h));
        const cx = obj.x + obj.w / 2;
        const cy = obj.y + obj.h / 2;
        const rot = ((Number(obj.rotation) || 0) % 360) * (Math.PI / 180);
        const flipX = obj.flipX ? -1 : 1;
        const stickerSrc = (A.STICKER_MAP && (obj.color !== "#ffffff" || String(obj.iconId).startsWith("stk_"))) ? A.STICKER_MAP.get(obj.iconId) : null;
        if (stickerSrc) {
          const img = ensureImageLoaded(stickerSrc, onAsyncImageLoad);
          if (img) {
            const dithered = getDitheredImageCanvas(
              { dataUrl: stickerSrc, w: s, h: s, algo: "Atkinson", contrast: 115, brightness: 5, invert: obj.color === "#ffffff" },
              img
            );
            ctx.save();
            ctx.translate(cx, cy);
            if (rot !== 0) ctx.rotate(rot);
            if (flipX !== 1) ctx.scale(flipX, 1);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(dithered, Math.round(-s / 2), Math.round(-s / 2), Math.round(s), Math.round(s));
            ctx.restore();
          }
        } else if (rot !== 0 || flipX !== 1) {
          ctx.save();
          ctx.translate(cx, cy);
          if (rot !== 0) ctx.rotate(rot);
          if (flipX !== 1) ctx.scale(flipX, 1);
          A.drawIcon(ctx, obj.iconId, -s / 2, -s / 2, s, obj.color || "#000000");
          ctx.restore();
        } else {
          A.drawIcon(ctx, obj.iconId, cx - s / 2, cy - s / 2, s, obj.color || "#000000");
        }
      }
    } else if (obj.type === "qr") {
      if (window.QrCode && obj.text) {
        const s = Math.max(24, Math.min(obj.w, obj.h));
        const ox = obj.x + (obj.w - s) / 2;
        const oy = obj.y + (obj.h - s) / 2;
        window.QrCode.drawToCanvas(ctx, obj.text, ox, oy, s, 2);
      }
    } else if (obj.type === "image") {
      const img = ensureImageLoaded(obj.dataUrl, onAsyncImageLoad);
      if (img) {
        const dithered = getDitheredImageCanvas(obj, img, forPrint);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(dithered, Math.round(obj.x), Math.round(obj.y), Math.round(obj.w), Math.round(obj.h));
        ctx.restore();
      }
    } else if (obj.type === "text") {
      const tRot = ((Number(obj.rotation) || 0) % 360) * (Math.PI / 180);
      if (tRot !== 0) {
        ctx.translate(obj.x + obj.w / 2, obj.y + obj.h / 2);
        ctx.rotate(tRot);
        ctx.translate(-(obj.x + obj.w / 2), -(obj.y + obj.h / 2));
      }
      const padX = obj.inverted ? 12 : 4;
      const padY = obj.inverted ? 6 : 2;
      if (obj.inverted) {
        ctx.fillStyle = "#000000";
        if (A) {
          A.roundRect(ctx, obj.x, obj.y, obj.w, obj.h, 8);
          ctx.fill();
        } else {
          ctx.fillRect(obj.x, obj.y, obj.w, obj.h);
        }
      }

      const fontSize = clamp(Number(obj.fontSize) || 32, 8, 180);
      const styleStr = `${obj.italic ? "italic " : ""}${obj.bold ? "bold " : ""}${fontSize}px "${obj.font || "Arial"}", Arial, sans-serif`;
      ctx.font = styleStr;
      ctx.fillStyle = obj.inverted ? "#ffffff" : (obj.color || "#000000");
      ctx.textBaseline = "top";
      ctx.textAlign = "left";

      const innerW = Math.max(20, obj.w - padX * 2);
      const lines = wrapLinesWithOffsets(ctx, obj.text || "", innerW);
      const lineH = Math.round(fontSize * 1.18);
      const totalH = lines.length * lineH;
      let y = obj.y + Math.max(padY, Math.round((obj.h - totalH) / 2));
      const uThickScale = clamp(Number(obj.underlineThickness ?? 1), 0.5, 3.0);
      const uWidthScale = clamp(Number(obj.underlineWidthPct ?? 100) / 100, 0.1, 1.5);
      const uAlign = obj.underlineAlign || obj.align || "left";
      const uOffsetY = clamp(Number(obj.underlineOffsetY ?? 0), -20, 30);
      const uThick = Math.max(1, Math.round(Math.max(2, fontSize * 0.075) * uThickScale));
      const uRanges = Array.isArray(obj.underlineRanges) ? obj.underlineRanges : [];
      const uRects = [];

      ctx.save();
      ctx.beginPath();
      ctx.rect(obj.x, obj.y, obj.w, obj.h);
      ctx.clip();

      for (const lineObj of lines) {
        const line = lineObj.text;
        const lw = ctx.measureText(line).width;
        let tx = obj.x + padX;
        if (obj.align === "center") tx = obj.x + Math.round((obj.w - lw) / 2);
        else if (obj.align === "right") tx = obj.x + obj.w - padX - lw;

        if (obj.shadow3d && !obj.inverted) {
          const dOff = Math.max(3, Math.round(fontSize * 0.075));
          const haloW = Math.max(2, Math.round(fontSize * 0.055));
          ctx.save();
          ctx.fillStyle = "#000000";
          ctx.fillText(line, tx + dOff, y + dOff);
          ctx.lineWidth = haloW;
          ctx.lineJoin = "round";
          ctx.strokeStyle = "#ffffff";
          ctx.strokeText(line, tx, y);
          ctx.fillStyle = obj.color || "#000000";
          ctx.fillText(line, tx, y);
          ctx.restore();
        } else {
          ctx.fillText(line, tx, y);
        }
        const uy = Math.round(y + fontSize * 1.02 + uOffsetY);

        if (obj.underline && line.trim() !== "") {
          const drawW = Math.max(4, Math.round(lw * uWidthScale));
          let ux = tx;
          if (uAlign === "center") ux = Math.round(tx + (lw - drawW) / 2);
          else if (uAlign === "right") ux = Math.round(tx + (lw - drawW));
          uRects.push([ux, uy, drawW, uThick]);
        } else if (uRanges.length > 0 && line.length > 0) {
          for (const [rs, re] of uRanges) {
            const ovStart = Math.max(rs, lineObj.start);
            const ovEnd = Math.min(re, lineObj.end);
            if (ovEnd > ovStart) {
              const localS = ovStart - lineObj.start;
              const localE = ovEnd - lineObj.start;
              const offX = ctx.measureText(line.slice(0, localS)).width;
              const segW = ctx.measureText(line.slice(localS, localE)).width;
              if (segW > 0) {
                const drawW = Math.max(4, Math.round(segW * uWidthScale));
                let ux = Math.round(tx + offX);
                if (uAlign === "center") ux = Math.round(tx + offX + (segW - drawW) / 2);
                else if (uAlign === "right") ux = Math.round(tx + offX + (segW - drawW));
                uRects.push([ux, uy, drawW, uThick]);
              }
            }
          }
        }
        y += lineH;
      }
      ctx.restore();

      for (const [ux, uy, uw, uh] of uRects) {
        ctx.fillRect(ux, uy, uw, uh);
      }
    }

    ctx.restore();
  }

  function getClampedHandles(rx, ry, rw, rh, W, H, hs) {
    const pad = hs / 2 + 2;
    const cx = (v) => clamp(v, pad, W - pad);
    const cy = (v) => clamp(v, pad, H - pad);
    return [
      { name: "nw", x: cx(rx),          y: cy(ry) },
      { name: "n",  x: cx(rx + rw / 2), y: cy(ry) },
      { name: "ne", x: cx(rx + rw),     y: cy(ry) },
      { name: "e",  x: cx(rx + rw),     y: cy(ry + rh / 2) },
      { name: "se", x: cx(rx + rw),     y: cy(ry + rh) },
      { name: "s",  x: cx(rx + rw / 2), y: cy(ry + rh) },
      { name: "sw", x: cx(rx),          y: cy(ry + rh) },
      { name: "w",  x: cx(rx),          y: cy(ry + rh / 2) }
    ];
  }

  // Exakt ytviktad (area-averaging) nedskalning för 800x400 -> displayCanvas (samma motor som Bild-fliken!)
  function presentPreviewToCanvas(srcCanvas, displayCanvas, fast = false) {
    const srcW = srcCanvas.width;
    const srcH = srcCanvas.height;
    const rect = displayCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const dstW = rect.width > 20 ? Math.round(rect.width * dpr) : srcW;
    const dstH = rect.height > 10 ? Math.round(rect.height * dpr) : srcH;

    if (displayCanvas.width !== dstW || displayCanvas.height !== dstH) {
      displayCanvas.width = dstW;
      displayCanvas.height = dstH;
    }

    const dctx = displayCanvas.getContext("2d");

    if (fast || (dstW >= srcW && dstH >= srcH)) {
      dctx.imageSmoothingEnabled = true;
      dctx.imageSmoothingQuality = "high";
      dctx.clearRect(0, 0, dstW, dstH);
      dctx.drawImage(srcCanvas, 0, 0, dstW, dstH);
      return;
    }

    const sctx = srcCanvas.getContext("2d", { willReadFrequently: true });
    const srcData = sctx.getImageData(0, 0, srcW, srcH).data;
    const dstImg = dctx.createImageData(dstW, dstH);
    const dstData = dstImg.data;

    const scaleX = srcW / dstW;
    const scaleY = srcH / dstH;

    for (let dy = 0; dy < dstH; dy++) {
      const sy0 = dy * scaleY;
      const sy1 = sy0 + scaleY;
      const iy0 = Math.floor(sy0);
      const iy1 = Math.min(srcH - 1, Math.floor(sy1));

      for (let dx = 0; dx < dstW; dx++) {
        const sx0 = dx * scaleX;
        const sx1 = sx0 + scaleX;
        const ix0 = Math.floor(sx0);
        const ix1 = Math.min(srcW - 1, Math.floor(sx1));

        let r = 0, g = 0, b = 0, totalWeight = 0;

        for (let sy = iy0; sy <= iy1; sy++) {
          const wy = Math.min(sy + 1, sy1) - Math.max(sy, sy0);
          if (wy <= 0) continue;
          const rowOff = sy * srcW * 4;

          for (let sx = ix0; sx <= ix1; sx++) {
            const wx = Math.min(sx + 1, sx1) - Math.max(sx, sx0);
            if (wx <= 0) continue;
            const w = wx * wy;
            const p = rowOff + (sx << 2);
            r += srcData[p] * w;
            g += srcData[p + 1] * w;
            b += srcData[p + 2] * w;
            totalWeight += w;
          }
        }

        const outP = (dy * dstW + dx) << 2;
        if (totalWeight > 0) {
          dstData[outP] = Math.round(r / totalWeight);
          dstData[outP + 1] = Math.round(g / totalWeight);
          dstData[outP + 2] = Math.round(b / totalWeight);
        } else {
          dstData[outP] = 255;
          dstData[outP + 1] = 255;
          dstData[outP + 2] = 255;
        }
        dstData[outP + 3] = 255;
      }
    }

    dctx.putImageData(dstImg, 0, 0);
  }

  function drawSelectionOverlay(ctx, scene, selectedId, snapX, snapY, W, H) {
    const sx = scene.baseW ? W / scene.baseW : 1;
    const sy = scene.baseH ? H / scene.baseH : 1;

    // Hjälplinjer vid centrering (visas aldrig vid utskrift!)
    if (snapX || snapY) {
      ctx.save();
      ctx.strokeStyle = "#0a84ff";
      ctx.lineWidth = Math.max(1.5, Math.min(W, H) * 0.004);
      ctx.setLineDash([8, 6]);
      if (snapX) {
        ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
      }
      if (snapY) {
        ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      }
      ctx.restore();
    }

    // Markeringsram + 8 handtag (4 hörn + 4 kanter, klampade innanför ritytan så även fullstora ramar kan greppas!)
    const sel = scene.objects.find((o) => o.id === selectedId);
    if (sel) {
      const rx = sel.x * sx;
      const ry = sel.y * sy;
      const rw = sel.w * sx;
      const rh = sel.h * sy;

      ctx.save();
      ctx.strokeStyle = "#0a84ff";
      ctx.lineWidth = Math.max(2, Math.min(3, W * 0.003));
      ctx.setLineDash([8, 5]);
      ctx.strokeRect(
        clamp(rx, 2, W - 2),
        clamp(ry, 2, H - 2),
        Math.max(4, Math.min(rw, W - 4)),
        Math.max(4, Math.min(rh, H - 4))
      );
      ctx.setLineDash([]);

      const hs = Math.max(12, Math.min(18, Math.round(Math.min(W, H) * 0.036)));
      const handles = getClampedHandles(rx, ry, rw, rh, W, H, hs);
      for (const h of handles) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(h.x - hs / 2, h.y - hs / 2, hs, hs);
        ctx.strokeStyle = "#0a84ff";
        ctx.lineWidth = Math.max(2, Math.min(3, W * 0.003));
        ctx.strokeRect(h.x - hs / 2, h.y - hs / 2, hs, hs);
      }
      ctx.restore();
    }
  }

  function renderSceneToCanvas(canvas, scene, opts = {}) {
    const { showSelection = false, selectedId = null, snapX = false, snapY = false, onAsyncImageLoad = null, forPrint = false } = opts;
    const W = canvas.width;
    const H = canvas.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    if (!scene || !Array.isArray(scene.objects)) return;

    const sx = scene.baseW ? W / scene.baseW : 1;
    const sy = scene.baseH ? H / scene.baseH : 1;
    const needScale = Math.abs(sx - 1) > 0.001 || Math.abs(sy - 1) > 0.001;

    ctx.save();
    if (needScale) ctx.scale(sx, sy);
    for (const obj of scene.objects) {
      drawObject(ctx, obj, onAsyncImageLoad, forPrint);
    }
    ctx.restore();

    if (showSelection) {
      drawSelectionOverlay(ctx, scene, selectedId, snapX, snapY, W, H);
    }
  }

  function scaleSceneToSize(scene, newW, newH) {
    if (!scene || !Array.isArray(scene.objects)) return;
    const oldW = scene.baseW || newW;
    const oldH = scene.baseH || newH;
    if (Math.abs(oldW - newW) < 0.5 && Math.abs(oldH - newH) < 0.5) {
      scene.baseW = newW;
      scene.baseH = newH;
      return;
    }
    const sx = newW / oldW;
    const sy = newH / oldH;
    const sMin = Math.min(sx, sy);
    for (const o of scene.objects) {
      o.x = Math.round(o.x * sx);
      o.y = Math.round(o.y * sy);
      o.w = Math.max(20, Math.round(o.w * sx));
      o.h = Math.max(16, Math.round(o.h * sy));
      if (o.type === "text" && o.fontSize) {
        o.fontSize = clamp(Math.round(o.fontSize * sMin), 10, 160);
      }
    }
    scene.baseW = newW;
    scene.baseH = newH;
  }

  function createEditorController(canvas, hooks) {
    let scene = { baseW: 800, baseH: 400, objects: [] };
    let selectedId = null;
    let undoStack = [];
    let drag = null;
    let snapX = false;
    let snapY = false;

    function pushUndo() {
      undoStack.push(cloneScene(scene));
      if (undoStack.length > 30) undoStack.shift();
      if (hooks.onUndoState) hooks.onUndoState(undoStack.length > 0);
    }

    function getSelected() {
      return scene.objects.find((o) => o.id === selectedId) || null;
    }

    function notifyChange() {
      render();
      if (hooks.onSelectionChange) hooks.onSelectionChange(getSelected(), scene.objects);
    }

    const labelCanvas = document.createElement("canvas");
    labelCanvas.width = 800;
    labelCanvas.height = 400;

    function render() {
      const targetW = hooks.getLabelW ? hooks.getLabelW() : 800;
      const targetH = hooks.getLabelH ? hooks.getLabelH() : 400;
      if (labelCanvas.width !== targetW || labelCanvas.height !== targetH) {
        labelCanvas.width = targetW;
        labelCanvas.height = targetH;
      }
      renderSceneToCanvas(labelCanvas, scene, {
        showSelection: false,
        onAsyncImageLoad: render,
        forPrint: false
      });
      presentPreviewToCanvas(labelCanvas, canvas, Boolean(drag));
      const dctx = canvas.getContext("2d");
      drawSelectionOverlay(dctx, scene, selectedId, snapX, snapY, canvas.width, canvas.height);
    }

    if (typeof ResizeObserver !== "undefined") {
      let lastCssW = 0;
      const ro = new ResizeObserver(() => {
        const w = Math.round(canvas.getBoundingClientRect().width);
        if (w > 20 && Math.abs(w - lastCssW) >= 2) {
          lastCssW = w;
          render();
        }
      });
      ro.observe(canvas);
    }

    function toLabelCoords(e) {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * scene.baseW;
      const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * scene.baseH;
      return { x, y };
    }

    function hitHandle(sel, px, py) {
      if (!sel) return null;
      const hs = Math.max(12, Math.min(18, Math.round(Math.min(scene.baseW, scene.baseH) * 0.036)));
      const r = Math.max(22, Math.round(Math.min(scene.baseW, scene.baseH) * 0.055));
      const pts = getClampedHandles(sel.x, sel.y, sel.w, sel.h, scene.baseW, scene.baseH, hs);
      for (const p of pts) {
        if (Math.hypot(px - p.x, py - p.y) <= r) return p.name;
      }
      return null;
    }

    function hitTestObject(px, py) {
      // 1. Träffa först alla icke-ram-objekt uppifrån och ner (z-ordning)
      for (let i = scene.objects.length - 1; i >= 0; i--) {
        const o = scene.objects[i];
        if (o.type === "frame") continue;
        if (px >= o.x - 4 && px <= o.x + o.w + 4 && py >= o.y - 4 && py <= o.y + o.h + 4) {
          return o;
        }
      }
      // 2. Träffa ram-objekt var som helst inom ramens yta (så även Sigill, Hexagon & Gourmet alltid är lätta att markera!)
      for (let i = scene.objects.length - 1; i >= 0; i--) {
        const o = scene.objects[i];
        if (o.type !== "frame") continue;
        if (px >= o.x - 8 && px <= o.x + o.w + 8 && py >= o.y - 8 && py <= o.y + o.h + 8) {
          return o;
        }
      }
      return null;
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.preventDefault();
      const { x, y } = toLabelCoords(e);
      const cur = getSelected();
      const handle = hitHandle(cur, x, y);

      if (cur && handle) {
        pushUndo();
        drag = {
          pointerId: e.pointerId,
          mode: "resize",
          handle,
          obj: cur,
          startX: x,
          startY: y,
          origX: cur.x,
          origY: cur.y,
          origW: cur.w,
          origH: cur.h,
          origFontSize: cur.fontSize || 32
        };
        canvas.setPointerCapture(e.pointerId);
        return;
      }

      const hit = hitTestObject(x, y);
      selectedId = hit ? hit.id : null;
      if (hit) {
        pushUndo();
        drag = {
          pointerId: e.pointerId,
          mode: "move",
          obj: hit,
          startX: x,
          startY: y,
          origX: hit.x,
          origY: hit.y,
          moved: false
        };
        canvas.setPointerCapture(e.pointerId);
      }
      notifyChange();
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      e.preventDefault();
      const { x, y } = toLabelCoords(e);
      const dx = x - drag.startX;
      const dy = y - drag.startY;
      const o = drag.obj;

      if (drag.mode === "move") {
        if (!drag.moved && Math.hypot(dx, dy) > 2) drag.moved = true;
        let nx = Math.round(drag.origX + dx);
        let ny = Math.round(drag.origY + dy);

        // Magnetisk centrering mot etikettens mitt (10 px tolerans)
        const cx = nx + o.w / 2;
        const cy = ny + o.h / 2;
        snapX = Math.abs(cx - scene.baseW / 2) <= 10;
        snapY = Math.abs(cy - scene.baseH / 2) <= 10;
        if (snapX) nx = Math.round(scene.baseW / 2 - o.w / 2);
        if (snapY) ny = Math.round(scene.baseH / 2 - o.h / 2);

        o.x = clamp(nx, -o.w + 20, scene.baseW - 20);
        o.y = clamp(ny, -o.h + 20, scene.baseH - 20);
        render();
      } else if (drag.mode === "resize") {
        const minW = o.type === "qr" ? 48 : 28;
        const minH = o.type === "qr" ? 48 : 22;
        let nx = drag.origX, ny = drag.origY, nw = drag.origW, nh = drag.origH;

        if (drag.handle.includes("e")) nw = Math.max(minW, Math.round(drag.origW + dx));
        if (drag.handle.includes("s")) nh = Math.max(minH, Math.round(drag.origH + dy));
        if (drag.handle.includes("w")) {
          nw = Math.max(minW, Math.round(drag.origW - dx));
          nx = drag.origX + (drag.origW - nw);
        }
        if (drag.handle.includes("n")) {
          nh = Math.max(minH, Math.round(drag.origH - dy));
          ny = drag.origY + (drag.origH - nh);
        }

        const isCorner = drag.handle.length === 2;
        if (o.type === "qr" || o.type === "icon" || (o.type === "frame" && o.frameId === "spice_seal" && isCorner)) {
          const side = Math.max(minW, Math.round((nw + nh) / 2));
          if (drag.handle.includes("w")) nx = drag.origX + (drag.origW - side);
          if (drag.handle.includes("n")) ny = drag.origY + (drag.origH - side);
          nw = side;
          nh = side;
        } else if (o.type === "image" && drag.origH > 0) {
          // Lås bildens proportioner så foton aldrig sträcks eller trycks ihop
          const aspect = drag.origW / drag.origH;
          if (isCorner) {
            const scaleW = nw / Math.max(1, drag.origW);
            const scaleH = nh / Math.max(1, drag.origH);
            const scale = Math.abs(scaleW - 1) >= Math.abs(scaleH - 1) ? scaleW : scaleH;
            nw = Math.max(minW, Math.round(drag.origW * scale));
            nh = Math.max(minH, Math.round(nw / aspect));
            if (drag.handle.includes("w")) nx = drag.origX + (drag.origW - nw);
            if (drag.handle.includes("n")) ny = drag.origY + (drag.origH - nh);
          } else if (drag.handle === "e" || drag.handle === "w") {
            nh = Math.max(minH, Math.round(nw / aspect));
            ny = drag.origY + Math.round((drag.origH - nh) / 2);
          } else if (drag.handle === "n" || drag.handle === "s") {
            nw = Math.max(minW, Math.round(nh * aspect));
            nx = drag.origX + Math.round((drag.origW - nw) / 2);
          }
        } else if (o.type === "text" && drag.origH > 0) {
          // Skala textstorleken mjukt om man drar rutan högre/lägre
          const hRatio = nh / drag.origH;
          if (Math.abs(hRatio - 1) > 0.05) {
            o.fontSize = clamp(Math.round(drag.origFontSize * hRatio), 10, 150);
          }
        }

        o.x = Math.round(nx);
        o.y = Math.round(ny);
        o.w = Math.round(nw);
        o.h = Math.round(nh);
        render();
        if (hooks.onSelectionChange) hooks.onSelectionChange(o, scene.objects);
      }
    });

    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      if (drag.mode === "move" && !drag.moved) {
        // Ingen flytt skedde – ta bort onödig undo-snapshot
        undoStack.pop();
        if (hooks.onUndoState) hooks.onUndoState(undoStack.length > 0);
      }
      drag = null;
      snapX = false;
      snapY = false;
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
      render();
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    // Dubbelklick på textruta fokuserar textinmatningen direkt
    canvas.addEventListener("dblclick", () => {
      const sel = getSelected();
      if (sel && sel.type === "text" && hooks.onFocusTextInput) {
        hooks.onFocusTextInput();
      }
    });

    return {
      loadScene(newScene, clearUndo = true) {
        scene = cloneScene(newScene);
        // Säkerställ att en mall aldrig har mer än ett ram-objekt i listan
        let seenFrame = false;
        scene.objects = (scene.objects || []).filter((o) => {
          if (o.type !== "frame") return true;
          if (seenFrame) return false;
          seenFrame = true;
          return true;
        });
        if (clearUndo) {
          undoStack = [];
          if (hooks.onUndoState) hooks.onUndoState(false);
        }
        const firstText = scene.objects.find((o) => o.type === "text");
        selectedId = firstText ? firstText.id : (scene.objects[scene.objects.length - 1]?.id || null);
        notifyChange();
      },
      findByType(type) {
        return scene.objects.find((o) => o.type === type) || null;
      },
      getScene() {
        return cloneScene(scene);
      },
      getSelected,
      selectById(id) {
        selectedId = id;
        notifyChange();
      },
      rescale(newW, newH) {
        scaleSceneToSize(scene, newW, newH);
        render();
      },
      render,
      renderClean(outCanvas, forPrint = true) {
        renderSceneToCanvas(outCanvas, scene, { showSelection: false, forPrint });
      },
      updateSelected(patch, recordUndo = false, silentInspector = false) {
        const sel = getSelected();
        if (!sel) return;
        if (recordUndo) pushUndo();
        Object.assign(sel, patch);
        if (silentInspector) {
          render();
          if (hooks.onChipsChange) hooks.onChipsChange(sel, scene.objects);
        } else {
          notifyChange();
        }
      },
      addObject(obj) {
        pushUndo();
        const id = `${obj.type}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const created = { id, ...obj };
        if (created.type === "frame") {
          scene.objects.unshift(created);
        } else {
          scene.objects.push(created);
        }
        selectedId = id;
        notifyChange();
        return created;
      },
      duplicateSelected() {
        const sel = getSelected();
        if (!sel) return;
        pushUndo();
        const copy = JSON.parse(JSON.stringify(sel));
        copy.id = `${copy.type}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        copy.x = Math.min(scene.baseW - 30, copy.x + 20);
        copy.y = Math.min(scene.baseH - 20, copy.y + 20);
        scene.objects.push(copy);
        selectedId = copy.id;
        notifyChange();
      },
      deleteSelected() {
        if (!selectedId) return;
        pushUndo();
        scene.objects = scene.objects.filter((o) => o.id !== selectedId);
        selectedId = scene.objects.length ? scene.objects[scene.objects.length - 1].id : null;
        notifyChange();
      },
      moveLayer(delta) {
        const idx = scene.objects.findIndex((o) => o.id === selectedId);
        if (idx < 0) return;
        const target = clamp(idx + delta, 0, scene.objects.length - 1);
        if (target === idx) return;
        pushUndo();
        const [item] = scene.objects.splice(idx, 1);
        scene.objects.splice(target, 0, item);
        notifyChange();
      },
      nudgeSelected(dx, dy) {
        const sel = getSelected();
        if (!sel) return;
        pushUndo();
        sel.x = clamp(sel.x + dx, -sel.w + 20, scene.baseW - 20);
        sel.y = clamp(sel.y + dy, -sel.h + 20, scene.baseH - 20);
        render();
      },
      undo() {
        if (undoStack.length === 0) return false;
        scene = undoStack.pop();
        if (!scene.objects.some((o) => o.id === selectedId)) {
          selectedId = scene.objects.length ? scene.objects[scene.objects.length - 1].id : null;
        }
        if (hooks.onUndoState) hooks.onUndoState(undoStack.length > 0);
        notifyChange();
        return true;
      }
    };
  }

  window.LabelEditor = {
    createEditorController,
    renderSceneToCanvas,
    compressImageToDataUrl,
    toggleUnderlineRange,
    adjustUnderlineRangesOnEdit
  };
})();
