(() => {
  "use strict";

  // Pocket Portrait-motor för Phomemo D450BT (portad från Pocket-Portrait-main):
  // - Google Gemini API bildstilisering (5 inbyggda stilar + egna sparade stilar)
  // - ContrastStretcher (5–95 % percentil-klippning)
  // - Floyd-Steinberg 1-bits rastrering + valbar termisk gammakompensation för D450BT

  const KEY_API = "d450bt_gemini_api_key_v1";
  const KEY_CUSTOM_STYLES = "d450bt_portrait_styles_v1";

  // Låst till Nano Banana 2 (Flash): testar preview först och faller automatiskt över till GA-namnet vid 404
  const MODEL_ID = "gemini-3.1-flash-image-preview";
  const MODEL_FALLBACK = "gemini-3.1-flash-image";
  const MODEL_LABEL = "Nano Banana 2 (Flash)";

  const IDENTITY_PREFIX = "Keep the exact facial structure, recognizable features, eyes, smile, and hairstyle of the person in the photo.";
  const IDENTITY_SUFFIX = "Do not change, exaggerate, or genericize facial proportions, expression, or identity. High contrast black and white only, pure white background, optimized for label printing.";

  const BUILTIN_STYLES = [
    {
      id: "retro-comic",
      name: "Retro Comic Book",
      description: "Djärva serietidningskonturer & klassiska bläckskuggor",
      prompt: `${IDENTITY_PREFIX} Convert into a high-contrast retro comic book ink portrait with clean, bold black ink outlines and solid ink shadows. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_comic.png"
    },
    {
      id: "vintage-engraving",
      name: "Vintage Engraving",
      description: "1800-tals träsnitt & klassiskt tidningstryck",
      prompt: `${IDENTITY_PREFIX} Convert into a 19th-century vintage woodcut engraving portrait with clean hatching and crosshatched black lines mimicking classic newspaper print. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_engraving.png"
    },
    {
      id: "cyberpunk-stencil",
      name: "Cyberpunk Stencil",
      description: "Minimalistisk gatukonst-schablon i hög kontrast",
      prompt: `${IDENTITY_PREFIX} Convert into a clean, high-contrast cyberpunk vector stencil portrait with bold black contours against white negative space. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_stencil.png"
    },
    {
      id: "fine-stippling",
      name: "Fine Stippling",
      description: "Elegant prickad bläckteckning",
      prompt: `${IDENTITY_PREFIX} Convert into a fine stippled ink portrait where all shading and depth are composed entirely of crisp black ink dots. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_stippling.png"
    },
    {
      id: "manga",
      name: "Manga",
      description: "Japansk manga-bläckteckning med rastertoner",
      prompt: `${IDENTITY_PREFIX} Convert into a bold Japanese manga ink portrait with crisp black lines, solid black shadows, and screentone hatching. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_manga.png"
    },
    {
      id: "charcoal-sketch",
      name: "Charcoal Sketch",
      description: "Expressiv kol- och blyertsskiss på vitt papper",
      prompt: `${IDENTITY_PREFIX} Convert into an expressive black-and-white charcoal and graphite pencil sketch portrait with textured hand-drawn strokes and deep black shadow accents. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_charcoal.png"
    },
    {
      id: "pop-art-halftone",
      name: "Pop Art Halftone",
      description: "Roy Lichtenstein-stil med halvtonspunkter & feta konturer",
      prompt: `${IDENTITY_PREFIX} Convert into a bold black-and-white Roy Lichtenstein Pop Art portrait with thick comic ink outlines and crisp Ben-Day halftone dot shading. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_popart.png"
    },
    {
      id: "linocut-print",
      name: "Linocut Print",
      description: "Djärvt handskuret linoleum- & träsnitt",
      prompt: `${IDENTITY_PREFIX} Convert into a bold high-contrast black-and-white linocut relief block print portrait with expressive white gouge carving marks emerging from solid black ink. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_linocut.png"
    },
    {
      id: "caricature",
      name: "Caricature",
      description: "Lekfull gatuporträtt-karikatyr i skarp tusch",
      prompt: `${IDENTITY_PREFIX} Convert into a playful black-and-white street artist ink caricature with crisp bold pen outlines and light crosshatching. Keep the person immediately recognizable with their exact identity, hairstyle, glasses, and expression — only add very subtle, flattering cartoon charm without genericizing their face. High contrast black and white only, pure white background, optimized for label printing.`,
      thumb: "./thumbs/style_thumb_caricature.png"
    },
    {
      id: "film-noir",
      name: "Film Noir",
      description: "Dramatisk 1940-tals chiaroscuro & stark kontrast",
      prompt: `${IDENTITY_PREFIX} Convert into a dramatic 1940s Film Noir graphic novel portrait (Sin City chiaroscuro) with stark solid black shadows and razor-sharp white highlights. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_noir.png"
    },
    {
      id: "one-line",
      name: "One-Line Minimal",
      description: "Modern minimalistisk enlinjesteckning i bläck",
      prompt: `${IDENTITY_PREFIX} Convert into a modern minimalist continuous one-line black ink portrait drawing using clean, flowing, expressive linework with no gray wash. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_oneline.png"
    },
    {
      id: "art-nouveau",
      name: "Art Nouveau",
      description: "Elegant jugendstil med blommiga dekorlinjer",
      prompt: `${IDENTITY_PREFIX} Convert into a classic black-and-white Art Nouveau ink portrait inspired by Alphonse Mucha, framed with flowing ornamental botanical linework and crisp ink contours. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_nouveau.png"
    },
    {
      id: "chibi-cartoon",
      name: "Chibi Cartoon",
      description: "Supersöt chibi-figur med rena tuschlinjer",
      prompt: `${IDENTITY_PREFIX} Convert into a cute black-and-white Japanese chibi ink illustration with bold clean black outlines and minimal shading, keeping the person's exact hairstyle, glasses, clothing cues, and recognizable facial likeness so it clearly looks like the exact person in the photo. Do not genericize their identity. High contrast black and white only, pure white background, optimized for label printing.`,
      thumb: "./thumbs/style_thumb_chibi.png"
    },
    {
      id: "sumi-e",
      name: "Sumi-e Brush",
      description: "Japansk tusch- & penselmålning på vitt papper",
      prompt: `${IDENTITY_PREFIX} Convert into a traditional Japanese Sumi-e black ink brush painting portrait with bold, dynamic calligraphic brushstrokes and expressive dry-brush texture. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_sumie.png"
    },
    {
      id: "vintage-stamp",
      name: "Vintage Stamp",
      description: "Klassiskt graverat frimärke med tandad kant",
      prompt: `${IDENTITY_PREFIX} Convert into a classic vintage engraved black-and-white postage stamp portrait framed inside a crisp perforated postage stamp border with fine intaglio engraving lines and no text. ${IDENTITY_SUFFIX}`,
      thumb: "./thumbs/style_thumb_stamp.png"
    }
  ];

  function getApiKey() {
    try { return localStorage.getItem(KEY_API) || ""; } catch { return ""; }
  }

  function setApiKey(key) {
    try { localStorage.setItem(KEY_API, String(key || "").trim()); } catch {}
  }

  function getModel() {
    return MODEL_ID;
  }

  function loadCustomStyles() {
    try {
      const list = JSON.parse(localStorage.getItem(KEY_CUSTOM_STYLES) || "[]");
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function saveCustomStyles(list) {
    try { localStorage.setItem(KEY_CUSTOM_STYLES, JSON.stringify(list)); } catch {}
  }

  function determineAspectRatio(width, height) {
    if (width === height) return "1:1";
    const ratio = height > width ? height / width : width / height;
    if (height > width) return ratio >= 1.6 ? "9:16" : "3:4";
    return ratio >= 1.6 ? "16:9" : "4:3";
  }

  function imageToJpegBase64(img, maxDim = 1024) {
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
    const w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
    const h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = c.toDataURL("image/jpeg", 0.85);
    return {
      base64: dataUrl.split(",")[1],
      width: w,
      height: h
    };
  }

  function loadImageFromDataUrl(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Kunde inte avkoda genererad bild från Gemini."));
      img.src = dataUrl;
    });
  }

  async function stylizeImage(img, style, isCustom) {
    const apiKey = getApiKey();
    if (!apiKey) {
      throw new Error("Ange din Gemini API-nyckel först (sparas endast lokalt på din enhet).");
    }

    const { base64, width, height } = imageToJpegBase64(img, 1024);
    const aspect = determineAspectRatio(width, height);

    const promptToUse = isCustom
      ? `${IDENTITY_PREFIX} ${style.prompt} ${IDENTITY_SUFFIX}`
      : style.prompt;

    const payload = {
      contents: [
        {
          parts: [
            { text: promptToUse },
            { inlineData: { mimeType: "image/jpeg", data: base64 } }
          ]
        }
      ],
      generationConfig: {
        responseModalities: ["IMAGE"],
        imageConfig: {
          imageSize: "1K",
          aspectRatio: aspect
        }
      }
    };

    const candidateModels = [MODEL_ID, MODEL_FALLBACK];
    let res = null;
    let usedModel = MODEL_ID;
    for (const model of candidateModels) {
      usedModel = model;
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify(payload)
      });
      if (res.status !== 404) break;
    }

    if (!res.ok) {
      let errDetail = "";
      try {
        const errJson = await res.json();
        errDetail = errJson && errJson.error && errJson.error.message ? ` (${errJson.error.message})` : "";
      } catch {}
      if (res.status === 400) throw new Error(`Ogiltig förfrågan till Gemini${errDetail}`);
      if (res.status === 401 || res.status === 403) throw new Error(`Ogiltig Gemini API-nyckel${errDetail}`);
      if (res.status === 404) throw new Error(`Modellen '${usedModel}' hittades inte${errDetail}`);
      if (res.status === 429) throw new Error(`Kvotgräns uppnådd hos Gemini (429). Vänta en stund${errDetail}`);
      throw new Error(`Gemini API-fel ${res.status}${errDetail}`);
    }

    const data = await res.json();
    const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
    if (!Array.isArray(parts)) {
      throw new Error("Gemini returnerade ingen bild. Kontrollera nyckel och modell.");
    }

    let imgBase64 = null;
    let mime = "image/png";
    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        imgBase64 = part.inlineData.data;
        mime = part.inlineData.mimeType || "image/png";
        break;
      }
    }
    if (!imgBase64) {
      throw new Error("Ingen bilddata hittades i svaret från Gemini.");
    }

    return await loadImageFromDataUrl(`data:${mime};base64,${imgBase64}`);
  }

  // Exact port of Pocket Portrait's ContrastStretcher (5%–95% percentile clip)
  function contrastStretch(rgba, width, height) {
    const total = width * height;
    const gray = new Float32Array(total);
    const hist = new Int32Array(256);

    for (let i = 0; i < total; i++) {
      const p = i << 2;
      const g = Math.max(0, Math.min(255, Math.floor(0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2])));
      gray[i] = g;
      hist[g]++;
    }

    const lowLimit = Math.floor(total * 0.05);
    const highLimit = Math.floor(total * 0.95);

    let lowT = 0, sum = 0;
    for (let i = 0; i <= 255; i++) {
      sum += hist[i];
      if (sum >= lowLimit) { lowT = i; break; }
    }
    let highT = 255;
    sum = 0;
    for (let i = 255; i >= 0; i--) {
      sum += hist[i];
      if (sum >= total - highLimit) { highT = i; break; }
    }
    if (highT <= lowT) highT = Math.min(255, lowT + 1);

    const range = highT - lowT;
    const out = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const v = gray[i];
      if (v <= lowT) out[i] = 0;
      else if (v >= highT) out[i] = 255;
      else out[i] = ((v - lowT) * 255.0) / range;
    }
    return out;
  }

  // Floyd-Steinberg dithering -> 1 = vit, 0 = svart (TSPL BITMAP MSB-först)
  function ditherFloydSteinberg(grayIn, width, height, thermalGamma) {
    const pixels = new Float32Array(grayIn.length);
    for (let i = 0; i < grayIn.length; i++) {
      let v = grayIn[i];
      if (thermalGamma && thermalGamma !== 1.0 && v > 0 && v < 255) {
        v = 255.0 * Math.pow(v / 255.0, thermalGamma);
      }
      pixels[i] = v;
    }

    const isWhite = new Uint8Array(width * height);
    for (let y = 0; y < height; y++) {
      const row = y * width;
      for (let x = 0; x < width; x++) {
        const idx = row + x;
        const oldVal = pixels[idx];
        const w = oldVal >= 128 ? 1 : 0;
        isWhite[idx] = w;
        const err = oldVal - (w ? 255.0 : 0.0);

        if (x + 1 < width) pixels[idx + 1] += err * (7 / 16);
        if (y + 1 < height) {
          const nextRow = idx + width;
          if (x - 1 >= 0) pixels[nextRow - 1] += err * (3 / 16);
          pixels[nextRow] += err * (5 / 16);
          if (x + 1 < width) pixels[nextRow + 1] += err * (1 / 16);
        }
      }
    }
    return isWhite;
  }

  function renderPortraitToMono(img, labelW, labelH, opts = {}) {
    const { rotation = 0, fit = "contain", useStretch = true, thermalGamma = 1.0, outCanvas = null } = opts;
    const widthBytes = labelW / 8;

    const work = document.createElement("canvas");
    work.width = labelW;
    work.height = labelH;
    const ctx = work.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, labelW, labelH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const rot = ((rotation % 360) + 360) % 360;
    const swapped = rot === 90 || rot === 270;
    const srcW = swapped ? img.naturalHeight : img.naturalWidth;
    const srcH = swapped ? img.naturalWidth : img.naturalHeight;
    const ratio = fit === "cover"
      ? Math.max(labelW / srcW, labelH / srcH)
      : Math.min(labelW / srcW, labelH / srcH);
    const drawW = Math.round(srcW * ratio);
    const drawH = Math.round(srcH * ratio);

    ctx.save();
    ctx.translate(labelW / 2, labelH / 2);
    ctx.rotate((rot * Math.PI) / 180);
    if (swapped) {
      ctx.drawImage(img, -drawH / 2, -drawW / 2, drawH, drawW);
    } else {
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    }
    ctx.restore();

    const rgba = ctx.getImageData(0, 0, labelW, labelH).data;
    let gray;
    if (useStretch) {
      gray = contrastStretch(rgba, labelW, labelH);
    } else {
      gray = new Float32Array(labelW * labelH);
      for (let i = 0; i < gray.length; i++) {
        const p = i << 2;
        gray[i] = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
      }
    }

    const isWhite = ditherFloydSteinberg(gray, labelW, labelH, thermalGamma);
    const mono = new Uint8Array(widthBytes * labelH);

    let outImg = null, outData = null;
    if (outCanvas) {
      outCanvas.width = labelW;
      outCanvas.height = labelH;
      outImg = outCanvas.getContext("2d", { willReadFrequently: true }).createImageData(labelW, labelH);
      outData = outImg.data;
    }

    let outIdx = 0;
    for (let y = 0; y < labelH; y++) {
      const rowOff = y * labelW;
      const pRow = rowOff * 4;
      for (let bx = 0; bx < widthBytes; bx++) {
        let packed = 0;
        const baseX = bx << 3;
        for (let bit = 0; bit < 8; bit++) {
          const x = baseX + bit;
          const w = isWhite[rowOff + x];
          if (w) packed |= (1 << (7 - bit));
          if (outData) {
            const c = w ? 255 : 0;
            const po = pRow + (x << 2);
            outData[po] = c;
            outData[po + 1] = c;
            outData[po + 2] = c;
            outData[po + 3] = 255;
          }
        }
        mono[outIdx++] = packed;
      }
    }

    if (outCanvas && outImg) {
      outCanvas.getContext("2d", { willReadFrequently: true }).putImageData(outImg, 0, 0);
    }

    return mono;
  }

  function makeCustomThumbPlaceholder(name) {
    const initials = String(name || "AI").trim().slice(0, 2).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" fill="#ffffff"/><rect x="10" y="10" width="220" height="220" rx="16" fill="none" stroke="#111111" stroke-width="6" stroke-dasharray="10 8"/><text x="120" y="112" text-anchor="middle" font-family="Arial,sans-serif" font-size="68" font-weight="bold" fill="#111111">${initials.replace(/[<>&"']/g, "")}</text><text x="120" y="168" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="bold" fill="#555555">EGEN STIL</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  async function generateStyleThumbnail(style) {
    const tplImg = await loadImageFromDataUrl("./thumbs/default_portrait_template.jpg");
    const generated = await stylizeImage(tplImg, style, true);
    const c = document.createElement("canvas");
    c.width = 200;
    c.height = 200;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 200, 200);
    const ratio = Math.max(200 / generated.naturalWidth, 200 / generated.naturalHeight);
    const dw = Math.round(generated.naturalWidth * ratio);
    const dh = Math.round(generated.naturalHeight * ratio);
    ctx.drawImage(generated, Math.round((200 - dw) / 2), Math.round((200 - dh) / 2), dw, dh);
    return c.toDataURL("image/jpeg", 0.75);
  }

  window.PocketPortrait = {
    MODEL_ID,
    MODEL_LABEL,
    BUILTIN_STYLES,
    getApiKey,
    setApiKey,
    getModel,
    loadCustomStyles,
    saveCustomStyles,
    makeCustomThumbPlaceholder,
    generateStyleThumbnail,
    stylizeImage,
    renderPortraitToMono
  };
})();
