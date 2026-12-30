(() => {
  "use strict";

  // Pocket Portrait-motor för Phomemo D450BT (portad från Pocket-Portrait-main):
  // - Google Gemini API bildstilisering (5 inbyggda stilar + egna sparade stilar)
  // - ContrastStretcher (5–95 % percentil-klippning)
  // - Floyd-Steinberg 1-bits rastrering + valbar termisk gammakompensation för D450BT

  const KEY_API = "d450bt_gemini_api_key_v1";
  const KEY_MODEL = "d450bt_gemini_model_v1";
  const KEY_CUSTOM_STYLES = "d450bt_portrait_styles_v1";

  const MODELS = [
    { id: "gemini-2.5-flash-image", label: "gemini-2.5-flash-image (Rekommenderad)" },
    { id: "gemini-3.1-flash-image-preview", label: "gemini-3.1-flash-image-preview" },
    { id: "gemini-3.1-flash-image", label: "gemini-3.1-flash-image (Pocket Portrait)" }
  ];

  const BUILTIN_STYLES = [
    {
      id: "retro-comic",
      name: "Retro Comic Book",
      description: "Djärva serietidningskonturer & klassiska bläckskuggor",
      prompt: "Stylize this portrait as a high-contrast retro comic book ink illustration. Use clean, bold black ink outlines and solid shadows on a pure white background. Minimal gray gradients, optimized for black-and-white printing.",
      thumb: "./thumbs/style_thumb_comic.png"
    },
    {
      id: "vintage-engraving",
      name: "Vintage Engraving",
      description: "1800-tals träsnitt & klassiskt tidningstryck",
      prompt: "Stylize this portrait as a 19th-century vintage woodcut engraving. Use clean hatching and crosshatched black lines on a solid white background to build shading and depth, mimicking old newspaper print.",
      thumb: "./thumbs/style_thumb_engraving.png"
    },
    {
      id: "pixel-art",
      name: "8-Bit Pixel Art",
      description: "Retro Game Boy 1-bits pixelgrafik",
      prompt: "Transform this portrait into a retro 1-bit Game Boy pixel art graphic. Use only black and white pixel clusters to build textures and shading. Blocky, low-resolution grid aesthetic.",
      thumb: "./thumbs/style_thumb_pixel.png"
    },
    {
      id: "cyberpunk-stencil",
      name: "Cyberpunk Stencil",
      description: "Minimalistisk gatukonst-schablon i hög kontrast",
      prompt: "Stylize this portrait as a clean, high-contrast cyberpunk vector stencil. High contrast black contours against white negative space, resembling street stencil art or a minimalist silhouette.",
      thumb: "./thumbs/style_thumb_stencil.png"
    },
    {
      id: "fine-stippling",
      name: "Fine Stippling",
      description: "Elegant prickad bläckteckning",
      prompt: "Convert this portrait into a stippled ink drawing. Shading and gradients must be composed entirely of fine black ink dots on a pure white background, resembling a stippled pen illustration.",
      thumb: "./thumbs/style_thumb_stippling.png"
    }
  ];

  function getApiKey() {
    try { return localStorage.getItem(KEY_API) || ""; } catch { return ""; }
  }

  function setApiKey(key) {
    try { localStorage.setItem(KEY_API, String(key || "").trim()); } catch {}
  }

  function getModel() {
    try { return localStorage.getItem(KEY_MODEL) || MODELS[0].id; } catch { return MODELS[0].id; }
  }

  function setModel(model) {
    try { localStorage.setItem(KEY_MODEL, String(model || MODELS[0].id).trim()); } catch {}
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

    const model = getModel() || MODELS[0].id;
    const { base64, width, height } = imageToJpegBase64(img, 1024);
    const aspect = determineAspectRatio(width, height);

    const promptToUse = isCustom
      ? `Stylize this portrait as a high-contrast monochrome line art or dithered graphic. Use only pure black and pure white. Avoid colors, smooth gradients, or gray shades. Optimize details for low-resolution 1-bit thermal print output. User style request: ${style.prompt}`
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

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      let errDetail = "";
      try {
        const errJson = await res.json();
        errDetail = errJson && errJson.error && errJson.error.message ? ` (${errJson.error.message})` : "";
      } catch {}
      if (res.status === 400) throw new Error(`Ogiltig förfrågan till Gemini${errDetail}`);
      if (res.status === 401 || res.status === 403) throw new Error(`Ogiltig Gemini API-nyckel${errDetail}`);
      if (res.status === 404) throw new Error(`Modellen '${model}' hittades inte – prova annan modell${errDetail}`);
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

  window.PocketPortrait = {
    MODELS,
    BUILTIN_STYLES,
    getApiKey,
    setApiKey,
    getModel,
    setModel,
    loadCustomStyles,
    saveCustomStyles,
    stylizeImage,
    renderPortraitToMono
  };
})();
