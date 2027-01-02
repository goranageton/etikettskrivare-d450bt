(() => {
  "use strict";

  let LABEL_W = 800;
  let LABEL_H = 400;
  let WIDTH_BYTES = LABEL_W / 8; // 100
  let OFFSET_X = 16;
  let OFFSET_Y = 16;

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

  const state = {
    mode: "Address",
    config: {
      PrinterName: "D450 Printer",
      LabelPreset: "Standard (104 × 54 mm)",
      LabelWidthMm: 104,
      LabelHeightMm: 54,
      GapMm: 4,
      GapOffsetMm: 0,
      Density: 6,
      DefaultSender: "",
      AddressFont: "Arial",
      AddressFontSize: 42,
      AddressBold: true,
      AddressAutoFit: true,
      AddressShowAvsPrefix: true,
      FreetextFont: "Arial",
      FreetextFontSize: 56,
      FreetextBold: true,
      FreetextAutoFit: true,
      FreetextAlign: "center",
      FreetextCenterVertical: true,
      FreetextBorder: false,
      Theme: "dark"
    },
    printers: [],
    profiles: [
      { id: "standard-104x54", name: "Standard (104 × 54 mm)", widthMm: 104, heightMm: 54, gapMm: 4, gapOffsetMm: 0, isDefault: true }
    ],
    originalImage: null,
    cachedMonoBytes: null,
    suppressImageUpdate: false,
    isPrinting: false,
    imgRotation: 0,
    imgFit: "contain",
    imgZoom: 100,
    imgOffsetX: 0,
    imgOffsetY: 0,
    sourceCanvases: {},
    tplCategory: "Alla",
    tplSearch: "",
    tplActiveId: "xmas-santa",
    tplValuesById: {},
    tplFavorites: [],
    tplSaved: [],
    longCategory: "Alla",
    longSearch: "",
    longActiveId: "long-box-contents",
    longSaved: [],
    longGapMm: 3,
    longZoom: "fit",
    portraitSourceImg: null,
    portraitStylizedImg: null,
    portraitMonoBytes: null,
    portraitStyleId: "retro-comic",
    portraitCustomStyles: [],
    portraitRotation: 0,
    portraitFit: "contain",
    portraitBusy: false
  };

  function getSourceCanvas(key) {
    if (!state.sourceCanvases[key]) {
      const c = document.createElement("canvas");
      c.width = LABEL_W;
      c.height = LABEL_H;
      state.sourceCanvases[key] = c;
    } else if (state.sourceCanvases[key].width !== LABEL_W || state.sourceCanvases[key].height !== LABEL_H) {
      state.sourceCanvases[key].width = LABEL_W;
      state.sourceCanvases[key].height = LABEL_H;
    }
    return state.sourceCanvases[key];
  }

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  const el = {
    dropOverlay: $("dropOverlay"),
    brandSub: $("brandSub"),
    btnConnStatus: $("btnConnStatus"),
    connStatusText: $("connStatusText"),
    btnTheme: $("btnTheme"),
    iconSun: $("iconSun"),
    iconMoon: $("iconMoon"),
    btnSettings: $("btnSettings"),

    cmbLabelSize: $("cmbLabelSize"),
    numLabelWidth: $("numLabelWidth"),
    numLabelHeight: $("numLabelHeight"),
    numLabelGap: $("numLabelGap"),
    previewSizeLabels: Array.from(document.querySelectorAll(".preview-size-label")),
    previewResLabels: Array.from(document.querySelectorAll(".preview-res")),

    tabButtons: Array.from(document.querySelectorAll(".tab-btn")),
    panelAddress: $("panelAddress"),
    panelFreetext: $("panelFreetext"),
    panelImage: $("panelImage"),
    panelTemplates: $("panelTemplates"),
    panelPortrait: $("panelPortrait"),

    // Address
    txtAddrName: $("txtAddrName"),
    txtAddrCo: $("txtAddrCo"),
    txtAddrStreet: $("txtAddrStreet"),
    txtAddrCity: $("txtAddrCity"),
    txtSender: $("txtSender"),
    chkAddrShowAvs: $("chkAddrShowAvs"),
    cmbAddrFont: $("cmbAddrFont"),
    numAddrSize: $("numAddrSize"),
    chkAddrBold: $("chkAddrBold"),
    chkAddrAutoFit: $("chkAddrAutoFit"),
    canvasAddress: $("canvasAddress"),
    lblAddrHint: $("lblAddrHint"),

    // Freetext
    txtFreetext: $("txtFreetext"),
    alignButtons: Array.from(document.querySelectorAll(".align-btn")),
    chkFreetextCenterV: $("chkFreetextCenterV"),
    chkFreetextBorder: $("chkFreetextBorder"),
    cmbFreetextFont: $("cmbFreetextFont"),
    numFreetextSize: $("numFreetextSize"),
    chkFreetextBold: $("chkFreetextBold"),
    chkFreetextAutoFit: $("chkFreetextAutoFit"),
    canvasFreetext: $("canvasFreetext"),
    lblFreetextHint: $("lblFreetextHint"),

    // Image
    btnCameraImg: $("btnCameraImg"),
    btnBrowseImg: $("btnBrowseImg"),
    btnPasteImg: $("btnPasteImg"),
    fileCameraInput: $("fileCameraInput"),
    fileImgInput: $("fileImgInput"),
    imgPreviewFrame: $("imgPreviewFrame"),
    canvasImage: $("canvasImage"),
    imgPlaceholder: $("imgPlaceholder"),
    chkInvert: $("chkInvert"),
    chkThermalComp: $("chkThermalComp"),
    btnRotLeft: $("btnRotLeft"),
    btnRotRight: $("btnRotRight"),
    btnResetPan: $("btnResetPan"),
    valRotation: $("valRotation"),
    lblImgHint: $("lblImgHint"),
    fitButtons: Array.from(document.querySelectorAll(".fit-btn")),
    trkZoom: $("trkZoom"),
    valZoom: $("valZoom"),
    cmbAlgo: $("cmbAlgo"),
    trkCell: $("trkCell"),
    valCell: $("valCell"),
    trkContrast: $("trkContrast"),
    valContrast: $("valContrast"),
    trkBright: $("trkBright"),
    valBright: $("valBright"),

    // Templates
    txtTplSearch: $("txtTplSearch"),
    tplCategoryPills: $("tplCategoryPills"),
    tplGallery: $("tplGallery"),
    tplActiveName: $("tplActiveName"),
    tplActiveDesc: $("tplActiveDesc"),
    btnTplSaveMine: $("btnTplSaveMine"),
    btnEdAddText: $("btnEdAddText"),
    btnEdAddImg: $("btnEdAddImg"),
    btnEdPasteImg: $("btnEdPasteImg"),
    btnEdAddPdf: $("btnEdAddPdf"),
    btnEdAddIcon: $("btnEdAddIcon"),
    fileTplPdf: $("fileTplPdf"),
    longGapWrap: $("longGapWrap"),
    numLongGap: $("numLongGap"),
    studioZoomBar: $("studioZoomBar"),
    btnStudioZoomFit: $("btnStudioZoomFit"),
    btnStudioZoomOut: $("btnStudioZoomOut"),
    btnStudioZoomIn: $("btnStudioZoomIn"),
    lblStudioZoomPct: $("lblStudioZoomPct"),
    studioPreviewSizeLabel: $("studioPreviewSizeLabel"),
    studioPreviewResLabel: $("studioPreviewResLabel"),
    btnEdAddQr: $("btnEdAddQr"),
    btnEdAddFrame: $("btnEdAddFrame"),
    btnEdUndo: $("btnEdUndo"),
    fileTplImage: $("fileTplImage"),
    btnTplZoom: $("btnTplZoom"),
    tplLayerChips: $("tplLayerChips"),
    tplInspector: $("tplInspector"),
    canvasTemplate: $("canvasTemplate"),

    // Portrait (Pocket Portrait)
    txtGeminiKey: $("txtGeminiKey"),
    btnToggleKey: $("btnToggleKey"),
    btnPortraitCamera: $("btnPortraitCamera"),
    btnPortraitFile: $("btnPortraitFile"),
    filePortraitCamera: $("filePortraitCamera"),
    filePortraitFile: $("filePortraitFile"),
    btnAddPortraitStyle: $("btnAddPortraitStyle"),
    portraitStyleGrid: $("portraitStyleGrid"),
    btnStylizePortrait: $("btnStylizePortrait"),
    lblPortraitStatus: $("lblPortraitStatus"),
    portraitPreviewFrame: $("portraitPreviewFrame"),
    canvasPortrait: $("canvasPortrait"),
    portraitPlaceholder: $("portraitPlaceholder"),
    portraitFitButtons: Array.from(document.querySelectorAll(".portrait-fit-btn")),
    btnPortraitRotL: $("btnPortraitRotL"),
    btnPortraitRotR: $("btnPortraitRotR"),
    valPortraitRot: $("valPortraitRot"),
    chkPortraitStretch: $("chkPortraitStretch"),
    chkPortraitThermal: $("chkPortraitThermal"),

    // Bottom bar
    numCopies: $("numCopies"),
    numDensity: $("numDensity"),
    btnPrint: $("btnPrint"),
    btnFeed: $("btnFeed"),
    btnClear: $("btnClear"),
    statusBar: $("statusBar"),

    // Settings modal
    settingsModal: $("settingsModal"),
    btnCloseSettings: $("btnCloseSettings"),
    btnCancelSettings: $("btnCancelSettings"),
    btnSaveSettings: $("btnSaveSettings"),
    btnTestConn: $("btnTestConn"),
    cmbSettingPrinter: $("cmbSettingPrinter"),
    settingsPrinterMeta: $("settingsPrinterMeta"),
    settingsTestResult: $("settingsTestResult"),

    // Zoom modal
    zoomModal: $("zoomModal"),
    zoomTitle: $("zoomTitle"),
    zoomSub: $("zoomSub"),
    btnCloseZoom: $("btnCloseZoom"),
    canvasZoom: $("canvasZoom")
  };

  // =========================================================================
  // UTILITIES
  // =========================================================================
  function debounce(fn, ms) {
    let timer = null;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), ms);
    };
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function setStatus(msg, level = "") {
    el.statusBar.textContent = msg;
    el.statusBar.className = "status-bar" + (level ? ` ${level}` : "");
  }

  function getTodayString() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function escapeTspl(text) {
    if (!text) return "";
    return text.replace(/[\r\n]+/g, " ").trim().replace(/"/g, '\\["]');
  }

  function bytesToBase64(bytes) {
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function buildFontSpec(fontName, sizePx, isBold) {
    return `${isBold ? "bold " : ""}${sizePx}px "${fontName}", Arial, sans-serif`;
  }

  function lineHeightFor(sizePx) {
    return Math.round(sizePx * 1.18);
  }

  function wrapTextByWidth(ctx, text, maxWidth, maxLines = 3) {
    const cleaned = (text || "").replace(/[\r\n]+/g, " ").trim();
    if (!cleaned) return [];
    const words = cleaned.split(/\s+/);
    const lines = [];
    let current = "";

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
          if (lines.length >= maxLines) return lines;
        }
        current = word;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    return lines;
  }

  // Exakt ytviktad (area-averaging) nedskalning för 800x400 -> displayCanvas
  // Ger mjuk, helt moiré-fri förhandsvisning av både 1-bits rastrering och text
  function presentPreview(srcCanvas, displayCanvas) {
    const rect = displayCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const dstW = rect.width > 20 ? Math.round(rect.width * dpr) : LABEL_W;
    const dstH = rect.height > 10 ? Math.round(rect.height * dpr) : LABEL_H;

    if (displayCanvas.width !== dstW || displayCanvas.height !== dstH) {
      displayCanvas.width = dstW;
      displayCanvas.height = dstH;
    }

    const dctx = displayCanvas.getContext("2d");

    if (dstW >= LABEL_W && dstH >= LABEL_H) {
      dctx.imageSmoothingEnabled = true;
      dctx.imageSmoothingQuality = "high";
      dctx.clearRect(0, 0, dstW, dstH);
      dctx.drawImage(srcCanvas, 0, 0, dstW, dstH);
      return;
    }

    // Area-averaging box filter (summerar exakt alla källpixlar i varje målpixel)
    const sctx = srcCanvas.getContext("2d", { willReadFrequently: true });
    const srcData = sctx.getImageData(0, 0, LABEL_W, LABEL_H).data;
    const dstImg = dctx.createImageData(dstW, dstH);
    const dstData = dstImg.data;

    const scaleX = LABEL_W / dstW;
    const scaleY = LABEL_H / dstH;

    for (let dy = 0; dy < dstH; dy++) {
      const sy0 = dy * scaleY;
      const sy1 = sy0 + scaleY;
      const iy0 = Math.floor(sy0);
      const iy1 = Math.min(LABEL_H - 1, Math.floor(sy1));

      for (let dx = 0; dx < dstW; dx++) {
        const sx0 = dx * scaleX;
        const sx1 = sx0 + scaleX;
        const ix0 = Math.floor(sx0);
        const ix1 = Math.min(LABEL_W - 1, Math.floor(sx1));

        let r = 0, g = 0, b = 0, totalWeight = 0;

        for (let sy = iy0; sy <= iy1; sy++) {
          const wy = Math.min(sy + 1, sy1) - Math.max(sy, sy0);
          if (wy <= 0) continue;
          const rowOff = sy * LABEL_W * 4;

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

  function formatMm(val) {
    const n = Math.round(Number(val) * 10) / 10;
    return Number.isInteger(n) ? String(n) : String(n).replace(".", ",");
  }

  function computeLabelGeometry(widthMm, heightMm) {
    const wMm = clamp(Math.round(Number(widthMm) * 10) / 10 || 104, 15, 108);
    const hMm = clamp(Math.round(Number(heightMm) * 10) / 10 || 54, 10, 381);

    if (Math.abs(wMm - 104) < 0.05 && Math.abs(hMm - 54) < 0.05) {
      return { wMm: 104, hMm: 54, labelW: 800, labelH: 400, widthBytes: 100, offsetX: 16, offsetY: 16 };
    }

    const totalW = Math.round(wMm * 8);
    const totalH = Math.round(hMm * 8);
    const marginX = Math.min(16, Math.max(4, Math.floor(totalW * 0.04)));
    const marginY = Math.min(16, Math.max(4, Math.floor(totalH * 0.06)));
    const labelW = Math.max(32, Math.floor((totalW - marginX * 2) / 8) * 8);
    const labelH = Math.max(32, totalH - marginY * 2);
    const offsetX = Math.max(0, Math.floor((totalW - labelW) / 2));
    const offsetY = Math.max(0, Math.floor((totalH - labelH) / 2));
    return { wMm, hMm, labelW, labelH, widthBytes: labelW / 8, offsetX, offsetY };
  }

  function applyLabelDimensions(widthMm, heightMm, gapMm) {
    const geom = computeLabelGeometry(widthMm, heightMm);
    const gMm = clamp(Math.round(Number(gapMm) * 10) / 10, 0, 20);
    const safeGap = Number.isFinite(gMm) ? gMm : 4;

    LABEL_W = geom.labelW;
    LABEL_H = geom.labelH;
    WIDTH_BYTES = geom.widthBytes;
    OFFSET_X = geom.offsetX;
    OFFSET_Y = geom.offsetY;

    state.config.LabelWidthMm = geom.wMm;
    state.config.LabelHeightMm = geom.hMm;
    state.config.GapMm = safeGap;
    state.cachedMonoBytes = null;
    if (tplEditor && state.mode !== "LongLabel") {
      tplEditor.rescale(LABEL_W, LABEL_H);
    }

    const aspectNum = LABEL_W / LABEL_H;
    document.documentElement.style.setProperty("--label-aspect", `${LABEL_W} / ${LABEL_H}`);
    document.documentElement.style.setProperty("--label-aspect-num", String(aspectNum));

    const sizeText = `${formatMm(geom.wMm)} × ${formatMm(geom.hMm)} mm`;
    const resText = `${LABEL_W} × ${LABEL_H} px`;

    if (el.brandSub) {
      const connLabel = window.PrintTransport && window.PrintTransport.isBle ? "Bluetooth BLE" : "USB TSPL2";
      el.brandSub.textContent = `${sizeText} · Gap ${formatMm(safeGap)} mm · 203 DPI · ${connLabel}`;
    }
    el.previewSizeLabels.forEach((n) => {
      n.textContent = `Förhandsvisning (${sizeText})`;
    });
    el.previewResLabels.forEach((n) => {
      n.textContent = resText;
    });
    if (el.zoomSub) {
      el.zoomSub.textContent = `${sizeText} vid 203 DPI · Exakt utskriftsstorlek`;
    }
  }

  function updateActivePreview() {
    if (state.mode === "Address") updateAddressPreview();
    else if (state.mode === "Freetext") updateFreetextPreview();
    else if (state.mode === "Image") updateImagePreview();
    else if (state.mode === "Templates") updateTemplatePreview();
    else if (state.mode === "Portrait") updatePortraitPreview();
  }

  function openZoomModal(modeKey, titleText, customCanvas = null, customSizeText = null) {
    if (modeKey === "Image" && !state.originalImage) return;
    const src = customCanvas || getSourceCanvas(modeKey);
    const w = src.width || LABEL_W;
    const h = src.height || LABEL_H;
    el.zoomTitle.textContent = `${titleText} – 1:1 (${w} × ${h} px)`;
    if (el.zoomSub && customSizeText) {
      el.zoomSub.textContent = `${customSizeText} vid 203 DPI · Exakt utskriftsstorlek`;
    }
    el.canvasZoom.width = w;
    el.canvasZoom.height = h;
    el.canvasZoom.style.aspectRatio = `${w} / ${h}`;
    el.canvasZoom.style.maxWidth = `${Math.min(w, 840)}px`;
    const zctx = el.canvasZoom.getContext("2d");
    zctx.imageSmoothingEnabled = false;
    zctx.clearRect(0, 0, w, h);
    zctx.drawImage(src, 0, 0, w, h);
    el.zoomModal.classList.remove("hidden");
  }

  function closeZoomModal() {
    el.zoomModal.classList.add("hidden");
  }

  // Packar en canvas till TSPL 1-bitsdata (1 = vit, 0 = svart, MSB först)
  function packBlackWhite(canvas, targetW = LABEL_W, targetH = LABEL_H) {
    const w = canvas.width || targetW;
    const h = canvas.height || targetH;
    const widthBytes = Math.ceil(w / 8);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const imgData = ctx.getImageData(0, 0, w, h).data;
    const mono = new Uint8Array(widthBytes * h);

    let outIdx = 0;
    for (let y = 0; y < h; y++) {
      const rowOffset = y * w * 4;
      for (let bx = 0; bx < widthBytes; bx++) {
        let packed = 0;
        const baseX = bx << 3;
        for (let bit = 0; bit < 8; bit++) {
          const x = baseX + bit;
          if (x < w) {
            const p = rowOffset + (x << 2);
            if (imgData[p + 1] >= 128) {
              packed |= (1 << (7 - bit));
            }
          } else {
            packed |= (1 << (7 - bit));
          }
        }
        mono[outIdx++] = packed;
      }
    }
    return mono;
  }

  // =========================================================================
  // ADDRESS RENDERING
  // =========================================================================
  function renderAddressToCanvas(canvas) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, LABEL_W, LABEL_H);

    const fontName = el.cmbAddrFont.value || "Arial";
    let fontSize = clamp(parseInt(el.numAddrSize.value, 10) || 42, 18, 72);
    const isBold = el.chkAddrBold.checked;

    ctx.fillStyle = "#000000";
    ctx.strokeStyle = "#000000";
    ctx.textBaseline = "top";

    let startY = 25;
    const senderText = el.txtSender.value.trim();
    if (senderText) {
      const headerText = el.chkAddrShowAvs.checked ? `Avs: ${senderText}` : senderText;
      let senderSize = 20;
      const maxSenderW = LABEL_W - 40;
      while (senderSize > 13) {
        ctx.font = buildFontSpec(fontName, senderSize, false);
        if (ctx.measureText(headerText).width <= maxSenderW) break;
        senderSize -= 1;
      }
      ctx.font = buildFontSpec(fontName, senderSize, false);
      const senderY = Math.round(12 + (20 - senderSize) / 2);
      ctx.fillText(headerText, 20, senderY);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 44);
      ctx.lineTo(Math.max(40, LABEL_W - 20), 44);
      ctx.stroke();
      startY = 60;
    }

    const lines = [
      el.txtAddrName.value.trim(),
      el.txtAddrCo.value.trim(),
      el.txtAddrStreet.value.trim(),
      el.txtAddrCity.value.trim()
    ].filter(Boolean);

    const maxWidth = LABEL_W - 44;
    const maxHeight = LABEL_H - startY - 12;

    if (el.chkAddrAutoFit.checked && lines.length > 0) {
      while (fontSize > 16) {
        ctx.font = buildFontSpec(fontName, fontSize, isBold);
        let fitsWidth = true;
        for (const line of lines) {
          if (ctx.measureText(line).width > maxWidth) {
            fitsWidth = false;
            break;
          }
        }
        const totalH = (lineHeightFor(fontSize) + 6) * lines.length;
        if (fitsWidth && totalH <= maxHeight) {
          break;
        }
        fontSize -= 2;
      }
    }

    ctx.font = buildFontSpec(fontName, fontSize, isBold);
    const lineStep = lineHeightFor(fontSize) + 6;
    let y = startY;
    for (const line of lines) {
      ctx.fillText(line, 22, y);
      y += lineStep;
    }

    return { effectiveFontSize: fontSize };
  }

  function updateAddressPreview() {
    const requested = clamp(parseInt(el.numAddrSize.value, 10) || 42, 18, 72);
    const src = getSourceCanvas("Address");
    const { effectiveFontSize } = renderAddressToCanvas(src);
    presentPreview(src, el.canvasAddress);
    if (el.chkAddrAutoFit.checked && effectiveFontSize < requested) {
      el.lblAddrHint.textContent = `Auto-fit anpassade textstorleken till ${effectiveFontSize} px.`;
      el.lblAddrHint.className = "preview-hint hint-active";
    } else {
      el.lblAddrHint.textContent = "Auto-fit förhindrar att långa rader klipps.";
      el.lblAddrHint.className = "preview-hint";
    }
  }

  // =========================================================================
  // FREETEXT RENDERING
  // =========================================================================
  function wrapFreetextParagraphs(ctx, rawText, maxWidth) {
    const paragraphs = rawText.replace(/\r\n/g, "\n").split("\n");
    const lines = [];
    let anyWordTooWide = false;

    for (const para of paragraphs) {
      const trimmedEnd = para.replace(/\s+$/, "");
      if (trimmedEnd.trim() === "") {
        lines.push("");
        continue;
      }
      const words = trimmedEnd.trim().split(/\s+/);
      let current = "";
      for (const word of words) {
        if (ctx.measureText(word).width > maxWidth) {
          anyWordTooWide = true;
        }
        const candidate = current ? `${current} ${word}` : word;
        if (ctx.measureText(candidate).width <= maxWidth) {
          current = candidate;
        } else {
          if (current) lines.push(current);
          current = word;
        }
      }
      if (current) lines.push(current);
    }

    return { lines, anyWordTooWide };
  }

  function renderFreetextToCanvas(canvas) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, LABEL_W, LABEL_H);

    const hasBorder = el.chkFreetextBorder.checked;
    if (hasBorder) {
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, LABEL_W - 5, LABEL_H - 5);
    }

    const rawText = el.txtFreetext.value;
    const requestedSize = clamp(parseInt(el.numFreetextSize.value, 10) || 56, 18, 120);
    if (!rawText || rawText.trim() === "") {
      return { effectiveFontSize: requestedSize };
    }

    const fontName = el.cmbFreetextFont.value || "Arial";
    let fontSize = requestedSize;
    const isBold = el.chkFreetextBold.checked;
    const align = state.config.FreetextAlign || "center";
    const centerV = el.chkFreetextCenterV.checked;

    const padX = hasBorder ? 26 : 22;
    const padY = hasBorder ? 22 : 18;
    const maxWidth = LABEL_W - padX * 2;
    const maxHeight = LABEL_H - padY * 2;

    let wrapped = null;

    if (el.chkFreetextAutoFit.checked) {
      while (fontSize > 16) {
        ctx.font = buildFontSpec(fontName, fontSize, isBold);
        const res = wrapFreetextParagraphs(ctx, rawText, maxWidth);
        const lineStep = lineHeightFor(fontSize) + 4;
        const totalH = res.lines.length * lineStep - 4;
        if (!res.anyWordTooWide && totalH <= maxHeight) {
          wrapped = res;
          break;
        }
        fontSize -= 2;
      }
    }

    ctx.font = buildFontSpec(fontName, fontSize, isBold);
    if (!wrapped) {
      wrapped = wrapFreetextParagraphs(ctx, rawText, maxWidth);
    }

    const lineStep = lineHeightFor(fontSize) + 4;
    const totalH = wrapped.lines.length * lineStep - 4;
    let y = centerV ? Math.max(padY, Math.round((LABEL_H - totalH) / 2)) : padY;

    ctx.fillStyle = "#000000";
    ctx.textBaseline = "top";

    for (const line of wrapped.lines) {
      if (line !== "") {
        const w = ctx.measureText(line).width;
        let x = padX;
        if (align === "center") {
          x = Math.round((LABEL_W - w) / 2);
        } else if (align === "right") {
          x = Math.round(LABEL_W - padX - w);
        }
        ctx.fillText(line, x, y);
      }
      y += lineStep;
    }

    return { effectiveFontSize: fontSize };
  }

  function updateFreetextPreview() {
    const requested = clamp(parseInt(el.numFreetextSize.value, 10) || 56, 18, 120);
    const src = getSourceCanvas("Freetext");
    const { effectiveFontSize } = renderFreetextToCanvas(src);
    presentPreview(src, el.canvasFreetext);
    if (el.chkFreetextAutoFit.checked && effectiveFontSize < requested) {
      el.lblFreetextHint.textContent = `Auto-fit anpassade textstorleken till ${effectiveFontSize} px.`;
      el.lblFreetextHint.className = "preview-hint hint-active";
    } else {
      el.lblFreetextHint.textContent = "Auto-fit skalar ner texten så att alla rader ryms.";
      el.lblFreetextHint.className = "preview-hint";
    }
  }

  function setFreetextAlign(align) {
    const normalized = (align === "left" || align === "right") ? align : "center";
    state.config.FreetextAlign = normalized;
    el.alignButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.align === normalized);
    });
  }

  // =========================================================================
  // IMAGE DITHERING ENGINE (Exakt port av ThermalLabelEngine.RenderMono)
  // =========================================================================
  function getCoverZoomPercent(img) {
    if (!img) return 100;
    const rot = ((state.imgRotation % 360) + 360) % 360;
    const isSwapped = rot === 90 || rot === 270;
    const rotW = isSwapped ? img.naturalHeight : img.naturalWidth;
    const rotH = isSwapped ? img.naturalWidth : img.naturalHeight;
    const containRatio = Math.min(LABEL_W / rotW, LABEL_H / rotH);
    const coverRatio = Math.max(LABEL_W / rotW, LABEL_H / rotH);
    return Math.round((coverRatio / containRatio) * 100);
  }

  function getImageLayout(img, targetW, targetH) {
    const rot = ((state.imgRotation % 360) + 360) % 360;
    const isSwapped = rot === 90 || rot === 270;
    const rotW = isSwapped ? img.naturalHeight : img.naturalWidth;
    const rotH = isSwapped ? img.naturalWidth : img.naturalHeight;

    let drawW, drawH, posX, posY;

    if (state.imgFit === "stretch") {
      drawW = targetW;
      drawH = targetH;
      posX = 0;
      posY = 0;
    } else {
      const containRatio = Math.min(targetW / rotW, targetH / rotH);
      const scale = containRatio * (state.imgZoom / 100);
      drawW = Math.round(rotW * scale);
      drawH = Math.round(rotH * scale);
      const scaleFromLabel = targetW / LABEL_W;
      posX = Math.round((targetW - drawW) / 2 + state.imgOffsetX * scaleFromLabel);
      posY = Math.round((targetH - drawH) / 2 + state.imgOffsetY * scaleFromLabel);
    }

    return { rot, isSwapped, drawW, drawH, posX, posY };
  }

  function syncImageUiState() {
    el.valRotation.textContent = `${state.imgRotation}°`;
    el.trkZoom.max = String(Math.max(250, getCoverZoomPercent(state.originalImage)));
    el.trkZoom.value = String(state.imgZoom);
    el.trkZoom.disabled = state.imgFit === "stretch";
    el.valZoom.textContent = state.imgFit === "stretch" ? "Sträckt" : `${state.imgZoom}%`;

    el.fitButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.fit === state.imgFit);
    });

    const canPan = Boolean(state.originalImage && state.imgFit !== "stretch");
    el.imgPreviewFrame.classList.toggle("is-pannable", canPan);
    if (canPan) {
      el.lblImgHint.textContent = "Dra bilden i förhandsvisningen för att flytta · Mushjul för att zooma.";
    } else {
      el.lblImgHint.textContent = "Tips: Dra och släpp en bildfil var som helst i fönstret.";
    }
  }

  function ditherImageToMono(img, cellSize, contrast, brightness, algorithm, invert, thermalGamma) {
    const gridW = Math.floor(LABEL_W / cellSize);
    const gridH = Math.floor(LABEL_H / cellSize);

    const gridCanvas = document.createElement("canvas");
    gridCanvas.width = gridW;
    gridCanvas.height = gridH;
    const gctx = gridCanvas.getContext("2d", { willReadFrequently: true });
    gctx.fillStyle = "#ffffff";
    gctx.fillRect(0, 0, gridW, gridH);
    gctx.imageSmoothingEnabled = true;
    gctx.imageSmoothingQuality = "high";

    const layout = getImageLayout(img, gridW, gridH);
    gctx.save();
    gctx.translate(layout.posX + layout.drawW / 2, layout.posY + layout.drawH / 2);
    gctx.rotate((layout.rot * Math.PI) / 180);
    if (layout.isSwapped) {
      gctx.drawImage(img, -layout.drawH / 2, -layout.drawW / 2, layout.drawH, layout.drawW);
    } else {
      gctx.drawImage(img, -layout.drawW / 2, -layout.drawH / 2, layout.drawW, layout.drawH);
    }
    gctx.restore();

    const rgba = gctx.getImageData(0, 0, gridW, gridH).data;
    const gray = new Float32Array(gridW * gridH);
    const cFactor = contrast / 100.0;

    for (let y = 0; y < gridH; y++) {
      const gRow = y * gridW;
      const pRow = gRow * 4;
      for (let x = 0; x < gridW; x++) {
        const p = pRow + x * 4;
        let luma = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
        if (invert) luma = 255.0 - luma;
        let val = (luma - 128.0) * cFactor + 128.0 + brightness;
        if (val < 0) val = 0;
        else if (val > 255) val = 255;
        if (thermalGamma && thermalGamma !== 1.0 && val > 0 && val < 255) {
          val = 255.0 * Math.pow(val / 255.0, thermalGamma);
        }
        gray[gRow + x] = val;
      }
    }

    const isWhite = new Uint8Array(gridW * gridH);
    const isAtkinson = algorithm === "Atkinson";
    const isFS = algorithm === "Floyd-Steinberg";
    const isBayer4 = algorithm === "Bayer 4x4";
    const isBayer8 = algorithm === "Bayer 8x8";

    for (let y = 0; y < gridH; y++) {
      const gRow = y * gridW;
      const reverse = (isAtkinson || isFS) && ((y & 1) === 1);
      const start = reverse ? gridW - 1 : 0;
      const end = reverse ? -1 : gridW;
      const step = reverse ? -1 : 1;

      for (let x = start; x !== end; x += step) {
        const idx = gRow + x;
        const oldVal = gray[idx];

        let thresh = 128.0;
        if (isBayer4) thresh = (BAYER4[y & 3][x & 3] + 0.5) * 16.0;
        else if (isBayer8) thresh = (BAYER8[y & 7][x & 7] + 0.5) * 4.0;

        const w = oldVal >= thresh ? 1 : 0;
        isWhite[idx] = w;
        const err = oldVal - (w ? 255.0 : 0.0);

        if (isAtkinson) {
          const e = err * 0.125;
          const x1 = x + step;
          const x2 = x + step * 2;
          if (x1 >= 0 && x1 < gridW) gray[idx + step] += e;
          if (x2 >= 0 && x2 < gridW) gray[idx + step * 2] += e;
          if (y + 1 < gridH) {
            const r1 = idx + gridW;
            const xm1 = x - step;
            if (xm1 >= 0 && xm1 < gridW) gray[r1 - step] += e;
            gray[r1] += e;
            if (x1 >= 0 && x1 < gridW) gray[r1 + step] += e;
          }
          if (y + 2 < gridH) {
            gray[idx + gridW * 2] += e;
          }
        } else if (isFS) {
          const x1 = x + step;
          if (x1 >= 0 && x1 < gridW) gray[idx + step] += err * 0.4375;
          if (y + 1 < gridH) {
            const r1 = idx + gridW;
            const xm1 = x - step;
            if (xm1 >= 0 && xm1 < gridW) gray[r1 - step] += err * 0.1875;
            gray[r1] += err * 0.3125;
            if (x1 >= 0 && x1 < gridW) gray[r1 + step] += err * 0.0625;
          }
        }
      }
    }

    return { isWhite, gridW, gridH };
  }

  function packDitherGrid(isWhite, gridW, gridH, cellSize, outData) {
    const mono = new Uint8Array(WIDTH_BYTES * LABEL_H);
    let outIdx = 0;
    for (let y = 0; y < LABEL_H; y++) {
      let gy = Math.floor(y / cellSize);
      if (gy >= gridH) gy = gridH - 1;
      const gRow = gy * gridW;
      const pRow = y * LABEL_W * 4;

      for (let bx = 0; bx < WIDTH_BYTES; bx++) {
        let packed = 0;
        const baseX = bx << 3;
        for (let bit = 0; bit < 8; bit++) {
          const x = baseX + bit;
          let gx = Math.floor(x / cellSize);
          if (gx >= gridW) gx = gridW - 1;

          const w = isWhite[gRow + gx];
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
    return mono;
  }

  function renderMonoImage() {
    const cellSize = clamp(parseInt(el.trkCell.value, 10) || 1, 1, 4);
    const contrast = clamp(parseInt(el.trkContrast.value, 10) || 100, 50, 200);
    const brightness = clamp(parseInt(el.trkBright.value, 10) || 0, -100, 100);
    const algorithm = el.cmbAlgo.value;
    const invert = el.chkInvert.checked;
    const useThermalComp = Boolean(el.chkThermalComp && el.chkThermalComp.checked);

    el.valCell.textContent = String(cellSize);
    el.valContrast.textContent = `${contrast}%`;
    el.valBright.textContent = String(brightness);
    syncImageUiState();

    if (!state.originalImage) {
      state.cachedMonoBytes = null;
      el.imgPlaceholder.classList.remove("hidden");
      const ctx = el.canvasImage.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, el.canvasImage.width, el.canvasImage.height);
      return;
    }

    el.imgPlaceholder.classList.add("hidden");

    const img = state.originalImage;
    const previewRes = ditherImageToMono(img, cellSize, contrast, brightness, algorithm, invert, 1.0);
    const srcCanvas = getSourceCanvas("Image");
    const outCtx = srcCanvas.getContext("2d", { willReadFrequently: true });
    const outImg = outCtx.createImageData(LABEL_W, LABEL_H);
    const previewMono = packDitherGrid(previewRes.isWhite, previewRes.gridW, previewRes.gridH, cellSize, outImg.data);

    outCtx.putImageData(outImg, 0, 0);
    presentPreview(srcCanvas, el.canvasImage);

    if (useThermalComp && algorithm !== "Ingen (Skarp text)") {
      // Kompensera termisk punktspridning på Phomemo D450BT (lyfter skuggor/mellantoner)
      const printRes = ditherImageToMono(img, cellSize, contrast, brightness, algorithm, invert, 0.72);
      state.cachedMonoBytes = packDitherGrid(printRes.isWhite, printRes.gridW, printRes.gridH, cellSize, null);
    } else {
      state.cachedMonoBytes = previewMono;
    }
  }

  function updateImagePreview() {
    if (state.suppressImageUpdate) return;
    renderMonoImage();
  }

  function loadImageFromBlob(blob, sourceLabel) {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      state.suppressImageUpdate = true;
      try {
        state.originalImage = img;
        state.imgRotation = img.naturalHeight > img.naturalWidth ? 90 : 0;
        state.imgFit = "contain";
        state.imgZoom = 100;
        state.imgOffsetX = 0;
        state.imgOffsetY = 0;
      } finally {
        state.suppressImageUpdate = false;
      }
      updateImagePreview();
      setStatus(`${sourceLabel} (${img.naturalWidth}×${img.naturalHeight} px).`);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setStatus("Kunde inte läsa bilden. Kontrollera att det är en giltig bildfil.", "error");
    };
    img.src = url;
  }

  // =========================================================================
  // TEMPLATES / FRI ETIKETT-REDIGERARE (MALLAR)
  // =========================================================================
  const TPL_FAV_KEY = "d450bt_fav_templates_v1";
  const TPL_SAVED_KEY = "d450bt_saved_templates_v1";
  const FONT_GROUPS = [
    {
      label: "Fristil",
      fullLabel: "Fristil & Handskrivet",
      fonts: [
        { name: "Pacifico",           fallback: "cursive" },
        { name: "Dancing Script",     fallback: "cursive" },
        { name: "Caveat",             fallback: "cursive" },
        { name: "Permanent Marker",   fallback: "cursive" },
        { name: "Kalam",              fallback: "cursive" },
        { name: "Shadows Into Light", fallback: "cursive" }
      ]
    },
    {
      label: "Tufft",
      fullLabel: "Tufft & Poster",
      fonts: [
        { name: "Bebas Neue",    fallback: "sans-serif" },
        { name: "Anton",         fallback: "sans-serif" },
        { name: "Oswald",        fallback: "sans-serif" },
        { name: "Bangers",       fallback: "cursive" },
        { name: "Black Ops One", fallback: "sans-serif" },
        { name: "Bungee",        fallback: "sans-serif" }
      ]
    },
    {
      label: "Modernt",
      fullLabel: "Modernt & Stilrent",
      fonts: [
        { name: "Montserrat",    fallback: "sans-serif" },
        { name: "Poppins",       fallback: "sans-serif" },
        { name: "Space Grotesk", fallback: "sans-serif" },
        { name: "Outfit",        fallback: "sans-serif" },
        { name: "Comfortaa",     fallback: "sans-serif" }
      ]
    },
    {
      label: "Lyx",
      fullLabel: "Lyx & Present",
      fonts: [
        { name: "Playfair Display", fallback: "serif" },
        { name: "Lobster",          fallback: "cursive" },
        { name: "Cinzel",           fallback: "serif" },
        { name: "Abril Fatface",    fallback: "serif" }
      ]
    },
    {
      label: "Teknik",
      fullLabel: "Teknik & Retro",
      fonts: [
        { name: "Orbitron",       fallback: "sans-serif" },
        { name: "JetBrains Mono", fallback: "monospace" },
        { name: "Press Start 2P", fallback: "monospace" }
      ]
    },
    {
      label: "Klassiska",
      fullLabel: "Klassiska",
      fonts: [
        { name: "Arial",           fallback: "sans-serif" },
        { name: "Georgia",         fallback: "serif" },
        { name: "Impact",          fallback: "sans-serif" },
        { name: "Consolas",        fallback: "monospace" },
        { name: "Times New Roman", fallback: "serif" }
      ]
    }
  ];

  const ALL_FONTS = FONT_GROUPS.flatMap((g) => g.fonts.map((f) => ({ ...f, group: g.label, fullLabel: g.fullLabel })));
  const EDITOR_FONTS = ALL_FONTS.map((f) => f.name);

  function ensureFontLoaded(fontName, onLoaded) {
    if (!fontName || !document.fonts || typeof document.fonts.load !== "function") return;
    const spec = `700 32px "${fontName}"`;
    const specReg = `400 32px "${fontName}"`;
    Promise.all([
      document.fonts.load(spec).catch(() => {}),
      document.fonts.load(specReg).catch(() => {})
    ]).then(() => {
      if (typeof onLoaded === "function") onLoaded();
    });
  }

  function populateFontSelect(selectEl) {
    if (!selectEl) return;
    const cur = selectEl.value || "Arial";
    selectEl.innerHTML = "";
    for (const grp of FONT_GROUPS) {
      const og = document.createElement("optgroup");
      og.label = grp.fullLabel;
      for (const f of grp.fonts) {
        const o = document.createElement("option");
        o.value = f.name;
        o.textContent = f.name;
        o.style.fontFamily = `"${f.name}", ${f.fallback}`;
        og.appendChild(o);
      }
      selectEl.appendChild(og);
    }
    if (EDITOR_FONTS.includes(cur)) selectEl.value = cur;
    else selectEl.value = "Arial";
  }

  const TPL_LONG_SAVED_KEY = "d450bt_long_saved_v1";
  const TPL_LONG_GAP_KEY = "d450bt_long_gap_v1";

  let tplEditor = null;
  let tplEditorInitialized = false;
  let longEditorInitialized = false;
  let savedStandardScene = null;
  let savedLongScene = null;
  let standardStudioView = "gallery";
  let longStudioView = "gallery";
  let standardActiveTitle = "God Jul – Glad Tomte";
  let longActiveTitle = "Låda / Innehållslista";

  function isLongStudio() {
    return state.mode === "LongLabel";
  }

  function getStudioW() {
    if (isLongStudio() && window.LongLabelTemplates) return window.LongLabelTemplates.WIDTH;
    return LABEL_W;
  }

  function getStudioH() {
    if (isLongStudio() && window.LongLabelTemplates) return window.LongLabelTemplates.HEIGHT;
    return LABEL_H;
  }

  function applyLongZoom() {
    if (!el.panelTemplates) return;
    const isLong = isLongStudio();
    if (!isLong) {
      el.panelTemplates.style.removeProperty("--long-zoom-w");
      return;
    }
    const isMob = window.innerWidth <= 780;
    const availH = isMob ? Math.max(200, Math.round(window.innerHeight * 0.39)) : Math.max(360, Math.round(window.innerHeight * 0.62));
    const fitW = Math.max(150, Math.min(540, Math.round(availH * (840 / 1760))));

    let pxW = fitW;
    if (state.longZoom === "fit") {
      pxW = fitW;
    } else {
      const pct = clamp(Number(state.longZoom) || 50, 20, 150);
      pxW = Math.max(140, Math.round(840 * (pct / 100)));
    }
    el.panelTemplates.style.setProperty("--long-zoom-w", `${pxW}px`);

    if (el.btnStudioZoomFit) el.btnStudioZoomFit.classList.toggle("active", state.longZoom === "fit");
    if (el.lblStudioZoomPct) {
      el.lblStudioZoomPct.textContent = state.longZoom === "fit" ? "Fit" : `${state.longZoom}%`;
    }
    requestAnimationFrame(() => {
      if (tplEditor && isLongStudio()) tplEditor.render();
    });
  }

  function syncStudioChrome() {
    if (!el.panelTemplates) return;
    const isLong = isLongStudio();
    el.panelTemplates.dataset.context = isLong ? "long" : "standard";
    document.body.classList.toggle("long-mode", isLong);

    if (el.longGapWrap) el.longGapWrap.classList.toggle("hidden", !isLong);
    if (el.studioZoomBar) el.studioZoomBar.classList.toggle("hidden", !isLong);
    if (el.numLongGap && isLong) el.numLongGap.value = String(state.longGapMm);

    const btnBack = document.getElementById("btnTplBackToGallery");
    if (btnBack) btnBack.textContent = isLong ? "← Byt layout" : "← Byt mall";

    if (el.txtTplSearch) {
      el.txtTplSearch.value = isLong ? state.longSearch : state.tplSearch;
      el.txtTplSearch.placeholder = isLong
        ? "Sök bland 105 × 220 mm-layouter (t.ex. låda, checklista, skylt, wifi)..."
        : "Sök bland 106 mallar (t.ex. nordisk, kalas, skandi, krydda, jul, tack)...";
    }

    if (el.studioPreviewSizeLabel) {
      el.studioPreviewSizeLabel.textContent = isLong
        ? "Förhandsvisning (105 × 220 mm · Stående)"
        : `Förhandsvisning (${formatMm(state.config.LabelWidthMm || 104)} × ${formatMm(state.config.LabelHeightMm || 54)} mm)`;
    }
    if (el.studioPreviewResLabel) {
      el.studioPreviewResLabel.textContent = isLong ? "840 × 1760 px" : `${LABEL_W} × ${LABEL_H} px`;
    }

    if (isLong) applyLongZoom();
    else el.panelTemplates.style.removeProperty("--long-zoom-w");
  }

  function loadTemplateMeta() {
    try {
      const favs = JSON.parse(localStorage.getItem(TPL_FAV_KEY) || "[]");
      if (Array.isArray(favs)) state.tplFavorites = favs;
    } catch {}
    try {
      const saved = JSON.parse(localStorage.getItem(TPL_SAVED_KEY) || "[]");
      if (Array.isArray(saved)) state.tplSaved = saved;
    } catch {}
    try {
      const longSaved = JSON.parse(localStorage.getItem(TPL_LONG_SAVED_KEY) || "[]");
      if (Array.isArray(longSaved)) state.longSaved = longSaved;
    } catch {}
    try {
      const g = parseFloat(localStorage.getItem(TPL_LONG_GAP_KEY));
      if (Number.isFinite(g) && g >= 0 && g <= 20) state.longGapMm = g;
    } catch {}
  }

  function saveTemplateMeta() {
    try {
      localStorage.setItem(TPL_FAV_KEY, JSON.stringify(state.tplFavorites));
      localStorage.setItem(TPL_SAVED_KEY, JSON.stringify(state.tplSaved));
      localStorage.setItem(TPL_LONG_SAVED_KEY, JSON.stringify(state.longSaved));
      localStorage.setItem(TPL_LONG_GAP_KEY, String(state.longGapMm));
    } catch (err) {
      setStatus("Kunde inte spara i webbläsaren (fullt lagringsutrymme?).", "error");
    }
  }

  function ensureTemplateEditor() {
    if (tplEditor || !window.LabelEditor || !el.canvasTemplate) return tplEditor;
    tplEditor = window.LabelEditor.createEditorController(el.canvasTemplate, {
      getLabelW: () => getStudioW(),
      getLabelH: () => getStudioH(),
      onSelectionChange: (sel, allObjs) => {
        renderLayerChips(allObjs, sel ? sel.id : null);
        renderInspector(sel);
      },
      onChipsChange: (sel, allObjs) => {
        renderLayerChips(allObjs, sel ? sel.id : null);
      },
      onUndoState: (canUndo) => {
        if (el.btnEdUndo) el.btnEdUndo.disabled = !canUndo;
      },
      onFocusTextInput: () => {
        const inp = document.getElementById("edTextVal");
        if (inp) { inp.focus(); inp.select(); }
      }
    });
    return tplEditor;
  }

  function getActiveTemplateDef() {
    if (isLongStudio()) {
      const lib = window.LongLabelTemplates;
      if (!lib) return null;
      if (state.longActiveId && state.longActiveId.startsWith("longsaved:")) {
        const saved = state.longSaved.find((s) => s.savedId === state.longActiveId);
        if (saved) {
          const base = lib.getById(saved.templateId);
          return { ...base, savedEntry: saved };
        }
      }
      return lib.getById(state.longActiveId);
    }
    const lib = window.LabelTemplates;
    if (!lib) return null;
    if (state.tplActiveId && state.tplActiveId.startsWith("saved:")) {
      const saved = state.tplSaved.find((s) => s.savedId === state.tplActiveId);
      if (saved) {
        const base = lib.getById(saved.templateId);
        return { ...base, savedEntry: saved };
      }
    }
    return lib.getById(state.tplActiveId);
  }

  function loadActiveTemplateIntoEditor() {
    const ed = ensureTemplateEditor();
    const def = getActiveTemplateDef();
    if (!ed || !def) return;

    const title = def.savedEntry ? `${def.savedEntry.customName} (Sparad)` : def.name;
    el.tplActiveName.textContent = title;
    if (isLongStudio()) longActiveTitle = title;
    else standardActiveTitle = title;
    el.tplActiveDesc.textContent = "Klicka & dra objekt på etiketten · Dra i hörnen för att ändra storlek.";

    if (isLongStudio()) {
      let scene;
      if (def.savedEntry && def.savedEntry.scene && Array.isArray(def.savedEntry.scene.objects)) {
        scene = JSON.parse(JSON.stringify(def.savedEntry.scene));
      } else {
        scene = def.buildScene();
      }
      ed.loadScene(scene, true);
      savedLongScene = ed.getScene();
      longEditorInitialized = true;
      applyLongZoom();
      return;
    }

    let scene;
    if (def.savedEntry && def.savedEntry.scene && Array.isArray(def.savedEntry.scene.objects)) {
      scene = JSON.parse(JSON.stringify(def.savedEntry.scene));
      if (scene.baseW !== LABEL_W || scene.baseH !== LABEL_H) {
        // Skala sparad mall proportionellt till aktuell etikettstorlek
        ed.loadScene(scene, true);
        ed.rescale(LABEL_W, LABEL_H);
        savedStandardScene = ed.getScene();
        tplEditorInitialized = true;
        return;
      }
    } else {
      const legacyVals = def.savedEntry && def.savedEntry.values ? def.savedEntry.values : null;
      scene = window.LabelTemplates.buildSceneFromTemplate(def, LABEL_W, LABEL_H, legacyVals);
    }

    ed.loadScene(scene, true);
    savedStandardScene = ed.getScene();
    tplEditorInitialized = true;
  }

  function updateTemplatePreview() {
    const ed = ensureTemplateEditor();
    if (!ed) return;
    if (!tplEditorInitialized) {
      loadActiveTemplateIntoEditor();
    } else {
      ed.render();
    }
  }

  function objChipLabel(o) {
    if (o.type === "text") return `T: ${(o.text || "Text").slice(0, 14)}`;
    if (o.type === "icon") return `★ Ikon`;
    if (o.type === "image") return `🖼 Bild`;
    if (o.type === "qr") return `▦ QR`;
    if (o.type === "frame") return `▢ Ram`;
    if (o.type === "rect") return `■ Ruta`;
    return o.type;
  }

  function renderLayerChips(objects, selectedId) {
    if (!el.tplLayerChips || !tplEditor) return;
    const countEl = document.getElementById("studioLayersCount");
    if (countEl) countEl.textContent = String(objects.length);
    el.tplLayerChips.innerHTML = "";
    for (const o of objects) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "tpl-layer-chip" + (o.id === selectedId ? " active" : "");
      chip.textContent = objChipLabel(o);
      chip.addEventListener("click", () => {
        tplEditor.selectById(o.id);
        if (window.innerWidth <= 780) openMobileSheet("style");
      });
      el.tplLayerChips.appendChild(chip);
    }
  }

  function renderInspector(sel) {
    if (!el.tplInspector || !tplEditor) return;
    el.tplInspector.innerHTML = "";

    if (!sel) {
      const p = document.createElement("div");
      p.className = "preview-hint";
      p.textContent = "Klicka på ett objekt på etiketten (eller välj en bricka ovan) för att redigera text, typsnitt, ram, ikon eller bild.";
      el.tplInspector.appendChild(p);
      return;
    }

    const typeNames = { text: "Textruta", icon: "Ikon / Motiv", image: "Egen bild", qr: "QR-kod", frame: "Ram", rect: "Bakgrundsruta" };
    const head = document.createElement("div");
    head.className = "ed-head-row";
    const badge = document.createElement("span");
    badge.className = "ed-badge";
    badge.textContent = typeNames[sel.type] || sel.type;
    head.appendChild(badge);

    const actions = document.createElement("div");
    actions.className = "ed-actions";
    const mkAct = (label, title, fn, cls = "") => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `btn btn-sm btn-secondary ${cls}`.trim();
      b.textContent = label;
      b.title = title;
      b.addEventListener("click", fn);
      return b;
    };
    actions.appendChild(mkAct("↔", "Centrera horisontellt", () => {
      tplEditor.updateSelected({ x: Math.round((getStudioW() - sel.w) / 2) }, true);
    }));
    actions.appendChild(mkAct("↕", "Centrera vertikalt", () => {
      tplEditor.updateSelected({ y: Math.round((getStudioH() - sel.h) / 2) }, true);
    }));
    actions.appendChild(mkAct("↓", "Flytta bakåt", () => tplEditor.moveLayer(-1)));
    actions.appendChild(mkAct("↑", "Flytta framåt", () => tplEditor.moveLayer(1)));
    actions.appendChild(mkAct("⧉ Duplicera", "Duplicera objekt (Ctrl+D)", () => tplEditor.duplicateSelected()));
    actions.appendChild(mkAct("🗑 Ta bort", "Ta bort objekt (Delete)", () => tplEditor.deleteSelected(), "ed-danger"));
    head.appendChild(actions);
    el.tplInspector.appendChild(head);

    if (sel.type === "text") {
      // Textfält
      const tf = document.createElement("div");
      tf.className = "field";
      const ta = document.createElement("textarea");
      ta.id = "edTextVal";
      ta.rows = 2;
      ta.value = sel.text || "";
      ta.placeholder = "Skriv text här...";
      ta.addEventListener("input", () => {
        const oldVal = sel.text || "";
        window.LabelEditor.adjustUnderlineRangesOnEdit(sel, oldVal, ta.value);
        tplEditor.updateSelected({ text: ta.value }, false, true);
      });
      tf.appendChild(ta);
      el.tplInspector.appendChild(tf);

      // Font + Storlek (visuell typsnittsväljare med förhandsvisning i varje typsnitts stil)
      const fontRow = document.createElement("div");
      fontRow.className = "tpl-style-row";
      const curFont = sel.font || "Arial";
      const curFontObj = ALL_FONTS.find((f) => f.name === curFont);

      const fTrigger = document.createElement("button");
      fTrigger.type = "button";
      fTrigger.className = "font-picker-trigger";
      fTrigger.title = "Klicka för att välja typsnitt med förhandsvisning";
      const fNameSpan = document.createElement("span");
      fNameSpan.textContent = curFont;
      fNameSpan.style.fontFamily = `"${curFont}", ${curFontObj ? curFontObj.fallback : "sans-serif"}`;
      const fCaret = document.createElement("span");
      fCaret.className = "font-picker-caret";
      fCaret.textContent = window.__fontPickerOpen ? "▲ Dölj" : "▼ Byt font";
      fTrigger.appendChild(fNameSpan);
      fTrigger.appendChild(fCaret);

      const szInp = document.createElement("input");
      szInp.type = "number";
      szInp.min = "10"; szInp.max = "160";
      szInp.value = String(sel.fontSize || 32);
      szInp.title = "Textstorlek (px)";
      szInp.addEventListener("change", () => tplEditor.updateSelected({ fontSize: clamp(parseInt(szInp.value, 10) || 32, 10, 160) }, true));

      fontRow.appendChild(fTrigger);
      fontRow.appendChild(szInp);
      el.tplInspector.appendChild(fontRow);

      const fontPanel = document.createElement("div");
      fontPanel.className = "font-picker-panel";
      fontPanel.style.display = window.__fontPickerOpen ? "flex" : "none";

      const fCatWrap = document.createElement("div");
      fCatWrap.className = "icon-cat-pills";
      const fCats = ["Alla", ...FONT_GROUPS.map((g) => g.label)];
      if (!window.__fontPickerCat || !fCats.includes(window.__fontPickerCat)) {
        window.__fontPickerCat = "Alla";
      }
      fontPanel.appendChild(fCatWrap);

      const fGrid = document.createElement("div");
      fGrid.className = "font-grid";
      fontPanel.appendChild(fGrid);

      const renderFontGrid = () => {
        fCatWrap.innerHTML = "";
        for (const cat of fCats) {
          const p = document.createElement("button");
          p.type = "button";
          p.className = `icon-cat-pill${window.__fontPickerCat === cat ? " active" : ""}`;
          p.textContent = cat;
          p.addEventListener("click", () => {
            window.__fontPickerCat = cat;
            renderFontGrid();
          });
          fCatWrap.appendChild(p);
        }

        fGrid.innerHTML = "";
        const list = window.__fontPickerCat === "Alla"
          ? ALL_FONTS
          : ALL_FONTS.filter((f) => f.group === window.__fontPickerCat);

        for (const f of list) {
          const cell = document.createElement("button");
          cell.type = "button";
          cell.className = `font-cell${curFont === f.name ? " active" : ""}`;
          cell.title = `${f.name} (${f.fullLabel})`;
          const sample = document.createElement("span");
          sample.className = "font-cell-sample";
          sample.textContent = f.name;
          sample.style.fontFamily = `"${f.name}", ${f.fallback}`;
          if (f.name === "Press Start 2P") sample.style.fontSize = "11px";
          const meta = document.createElement("span");
          meta.className = "font-cell-meta";
          meta.textContent = `${f.group} · ÅÄÖ`;
          cell.appendChild(sample);
          cell.appendChild(meta);
          cell.addEventListener("click", () => {
            tplEditor.updateSelected({ font: f.name }, true);
            ensureFontLoaded(f.name, () => tplEditor && tplEditor.render());
          });
          fGrid.appendChild(cell);
        }
      };

      fTrigger.addEventListener("click", () => {
        window.__fontPickerOpen = !window.__fontPickerOpen;
        fontPanel.style.display = window.__fontPickerOpen ? "flex" : "none";
        fCaret.textContent = window.__fontPickerOpen ? "▲ Dölj" : "▼ Byt font";
        if (window.__fontPickerOpen) renderFontGrid();
      });

      if (window.__fontPickerOpen) renderFontGrid();
      el.tplInspector.appendChild(fontPanel);

      // B / I / U (stöder både markerade ord och hela rutan!) / Justering / Vit på svart
      const fmtRow = document.createElement("div");
      fmtRow.className = "ed-fmt-row";
      const mkTog = (label, active, title, onClick, keepFocus = false) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ed-toggle-btn" + (active ? " active" : "");
        b.textContent = label;
        b.title = title;
        if (keepFocus) {
          b.addEventListener("mousedown", (e) => e.preventDefault());
        }
        b.addEventListener("click", onClick);
        return b;
      };
      const hasPartialU = Array.isArray(sel.underlineRanges) && sel.underlineRanges.length > 0;
      fmtRow.appendChild(mkTog("B", sel.bold, "Fetstil", () => tplEditor.updateSelected({ bold: !sel.bold }, true)));
      fmtRow.appendChild(mkTog("I", sel.italic, "Kursiv", () => tplEditor.updateSelected({ italic: !sel.italic }, true)));
      fmtRow.appendChild(mkTog(
        "U",
        Boolean(sel.underline || hasPartialU),
        "Understrykning – markera ord i textrutan för att stryka under bara dem, eller klicka utan markering för hela texten",
        () => {
          const sStart = ta.selectionStart || 0;
          const sEnd = ta.selectionEnd || 0;
          if (sEnd > sStart) {
            window.LabelEditor.toggleUnderlineRange(sel, sStart, sEnd);
            tplEditor.updateSelected({ underline: sel.underline, underlineRanges: sel.underlineRanges }, true);
            const refreshedTa = document.getElementById("edTextVal");
            if (refreshedTa) {
              refreshedTa.focus();
              refreshedTa.setSelectionRange(sStart, sEnd);
            }
          } else {
            const nextU = !(sel.underline || hasPartialU);
            tplEditor.updateSelected({ underline: nextU, underlineRanges: [] }, true);
          }
        },
        true
      ));
      fmtRow.appendChild(mkTog("V", sel.align === "left", "Vänsterjustera", () => tplEditor.updateSelected({ align: "left" }, true)));
      fmtRow.appendChild(mkTog("C", sel.align === "center", "Centrera", () => tplEditor.updateSelected({ align: "center" }, true)));
      fmtRow.appendChild(mkTog("H", sel.align === "right", "Högerjustera", () => tplEditor.updateSelected({ align: "right" }, true)));
      fmtRow.appendChild(mkTog("3D", Boolean(sel.shadow3d), "Retro 3D-skugga på texten", () => tplEditor.updateSelected({ shadow3d: !sel.shadow3d }, true)));
      fmtRow.appendChild(mkTog("Vit/Svart", Boolean(sel.inverted), "Vit text på svart bakgrund", () => tplEditor.updateSelected({ inverted: !sel.inverted }, true)));
      const curTextRot = ((Number(sel.rotation) || 0) % 360 + 360) % 360;
      fmtRow.appendChild(mkTog("↺", false, "Rotera text 90° moturs", () => tplEditor.updateSelected({ rotation: (curTextRot + 270) % 360 }, true)));
      fmtRow.appendChild(mkTog("↻", false, "Rotera text 90° medurs", () => tplEditor.updateSelected({ rotation: (curTextRot + 90) % 360 }, true)));
      el.tplInspector.appendChild(fmtRow);

      const uHint = document.createElement("div");
      uHint.className = "preview-hint";
      uHint.textContent = (sel.underline || hasPartialU)
        ? "Klicka på orden nedan för att välja exakt vilka ord som ska vara understrukna (eller dra i reglagen)."
        : "Tips: Tryck U för understrykning, eller markera enskilda ord i textrutan och tryck U.";
      el.tplInspector.appendChild(uHint);

      // När understrykning är aktiv: visa klickbara ord-knappar + längd- & tjockleksreglage
      if (sel.underline || hasPartialU) {
        const words = [];
        const rawT = String(sel.text || "");
        const wr = /\S+/g;
        let wm;
        while ((wm = wr.exec(rawT)) !== null) {
          words.push({ word: wm[0], start: wm.index, end: wm.index + wm[0].length });
        }

        if (words.length > 0) {
          const wordBar = document.createElement("div");
          wordBar.className = "tpl-layer-chips";
          for (const w of words) {
            const isWordU = Boolean(
              sel.underline ||
              (Array.isArray(sel.underlineRanges) && sel.underlineRanges.some(([rs, re]) => rs <= w.start && re >= w.end))
            );
            const wb = document.createElement("button");
            wb.type = "button";
            wb.className = "tpl-layer-chip" + (isWordU ? " active" : "");
            wb.textContent = w.word;
            wb.title = isWordU ? `Ta bort understrykning på "${w.word}"` : `Stryk under "${w.word}"`;
            wb.addEventListener("click", () => {
              window.LabelEditor.toggleUnderlineRange(sel, w.start, w.end);
              tplEditor.updateSelected({ underline: sel.underline, underlineRanges: sel.underlineRanges }, true);
            });
            wordBar.appendChild(wb);
          }
          el.tplInspector.appendChild(wordBar);
        }

        const mkUSlider = (label, min, max, step, val, fmt, key) => {
          const wrap = document.createElement("div");
          wrap.className = "slider-field";
          const h = document.createElement("div");
          h.className = "slider-header";
          const l = document.createElement("label"); l.textContent = label;
          const v = document.createElement("span"); v.className = "slider-val"; v.textContent = fmt(val);
          h.appendChild(l); h.appendChild(v);
          const r = document.createElement("input");
          r.type = "range"; r.min = String(min); r.max = String(max); r.step = String(step); r.value = String(val);
          r.addEventListener("input", () => {
            const num = parseFloat(r.value);
            v.textContent = fmt(num);
            tplEditor.updateSelected({ [key]: num }, false, true);
          });
          wrap.appendChild(h); wrap.appendChild(r);
          return wrap;
        };
        el.tplInspector.appendChild(mkUSlider("Understrykningens längd", 10, 150, 5, sel.underlineWidthPct ?? 100, (n) => `${Math.round(n)}%`, "underlineWidthPct"));

        const uAlignRow = document.createElement("div");
        uAlignRow.className = "ed-fmt-row";
        uAlignRow.style.marginTop = "2px";
        const uAlignLbl = document.createElement("span");
        uAlignLbl.textContent = "Placering:";
        uAlignLbl.style.fontSize = "12px";
        uAlignLbl.style.color = "var(--text-muted)";
        uAlignLbl.style.marginRight = "2px";
        uAlignRow.appendChild(uAlignLbl);
        const curUAlign = sel.underlineAlign || sel.align || "left";
        for (const [lbl, val] of [["Vänster", "left"], ["Centrerad", "center"], ["Höger", "right"]]) {
          const ab = document.createElement("button");
          ab.type = "button";
          ab.className = `ed-toggle-btn${curUAlign === val ? " active" : ""}`;
          ab.textContent = lbl;
          ab.title = `Placera understrykningen: ${lbl.toLowerCase()}`;
          ab.addEventListener("click", () => tplEditor.updateSelected({ underlineAlign: val }, true));
          uAlignRow.appendChild(ab);
        }
        el.tplInspector.appendChild(uAlignRow);

        el.tplInspector.appendChild(mkUSlider("Understrykningens tjocklek", 0.5, 3.0, 0.1, sel.underlineThickness ?? 1.0, (n) => `${n.toFixed(1)}×`, "underlineThickness"));
        el.tplInspector.appendChild(mkUSlider("Understrykningens höjd", -20, 30, 1, sel.underlineOffsetY ?? 0, (n) => `${n > 0 ? "+" : ""}${Math.round(n)} px`, "underlineOffsetY"));
      }
    } else if (sel.type === "icon" && window.LabelArtwork) {
      const A = window.LabelArtwork;
      const curIc = A.ICONS.find((i) => i.id === sel.iconId) || { id: sel.iconId || "star", label: "Ikon", group: "" };
      const cleanName = curIc.label.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "").trim() || curIc.label;

      const card = document.createElement("div");
      card.className = "icon-selected-card";
      const thumbImg = document.createElement("img");
      thumbImg.src = getIconThumbUrl(curIc);
      thumbImg.alt = cleanName;
      const meta = document.createElement("div");
      meta.className = "icon-selected-meta";
      const nm = document.createElement("div");
      nm.className = "icon-selected-name";
      nm.textContent = cleanName;
      const sub = document.createElement("div");
      sub.className = "icon-selected-sub";
      sub.textContent = curIc.group || "Ikon / Illustration";
      meta.appendChild(nm);
      meta.appendChild(sub);
      const chBtn = document.createElement("button");
      chBtn.type = "button";
      chBtn.className = "btn btn-sm btn-primary";
      chBtn.textContent = "Byt ikon";
      chBtn.addEventListener("click", () => openIconPicker("replace"));
      card.appendChild(thumbImg);
      card.appendChild(meta);
      card.appendChild(chBtn);
      el.tplInspector.appendChild(card);

      const ctrlRow = document.createElement("div");
      ctrlRow.className = "ed-fmt-row";

      const colSel = document.createElement("select");
      colSel.style.flex = "1 1 120px";
      colSel.innerHTML = '<option value="#000000">Svart ikon</option><option value="#ffffff">Vit ikon (på svart)</option>';
      colSel.value = sel.color || "#000000";
      colSel.addEventListener("change", () => tplEditor.updateSelected({ color: colSel.value }, true));
      ctrlRow.appendChild(colSel);

      const mkIconAct = (lbl, title, active, fn) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `ed-toggle-btn${active ? " active" : ""}`;
        b.textContent = lbl;
        b.title = title;
        b.addEventListener("click", fn);
        return b;
      };
      const curRot = ((Number(sel.rotation) || 0) % 360 + 360) % 360;
      ctrlRow.appendChild(mkIconAct("↺ -90°", "Rotera 90° moturs", false, () => {
        tplEditor.updateSelected({ rotation: (curRot + 270) % 360 }, true);
      }));
      ctrlRow.appendChild(mkIconAct("↻ +90°", "Rotera 90° medurs", false, () => {
        tplEditor.updateSelected({ rotation: (curRot + 90) % 360 }, true);
      }));
      ctrlRow.appendChild(mkIconAct("⇄ Spegelvänd", "Spegelvänd ikonen horisontellt", !!sel.flipX, () => {
        tplEditor.updateSelected({ flipX: !sel.flipX }, true);
      }));
      el.tplInspector.appendChild(ctrlRow);
    } else if (sel.type === "frame" && window.LabelArtwork) {
      const A = window.LabelArtwork;
      if (!window.__frameThumbCache) window.__frameThumbCache = new Map();
      const fThumbCache = window.__frameThumbCache;
      const getFrameThumb = (frameId) => {
        if (fThumbCache.has(frameId)) return fThumbCache.get(frameId);
        const c = document.createElement("canvas");
        c.width = 160; c.height = 80;
        const fctx = c.getContext("2d");
        fctx.fillStyle = "#ffffff";
        fctx.fillRect(0, 0, 160, 80);
        if (frameId === "spice_seal") {
          fctx.save();
          fctx.translate(40, 0);
          A.drawFrame(fctx, frameId, 80, 80, { thickness: 1.2, margin: 0 });
          fctx.restore();
        } else if (frameId !== "none") {
          A.drawFrame(fctx, frameId, 160, 80, { thickness: 1.2, margin: 0 });
        }
        const url = c.toDataURL("image/png");
        fThumbCache.set(frameId, url);
        return url;
      };

      const frameGrid = document.createElement("div");
      frameGrid.className = "frame-grid";
      for (const fr of A.FRAMES) {
        if (fr.id === "none") continue;
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = `frame-cell${(sel.frameId || "simple") === fr.id ? " active" : ""}`;
        cell.title = fr.label;
        const img = document.createElement("img");
        img.src = getFrameThumb(fr.id);
        img.alt = fr.label;
        const sp = document.createElement("span");
        sp.textContent = fr.label;
        cell.appendChild(img);
        cell.appendChild(sp);
        cell.addEventListener("click", () => {
          const patch = { frameId: fr.id };
          if (fr.id === "spice_seal" && Math.abs(sel.w - sel.h) > 40) {
            const side = Math.min(getStudioW(), getStudioH());
            patch.x = Math.round((getStudioW() - side) / 2);
            patch.y = Math.round((getStudioH() - side) / 2);
            patch.w = side;
            patch.h = side;
          }
          tplEditor.updateSelected(patch, true);
        });
        frameGrid.appendChild(cell);
      }
      el.tplInspector.appendChild(frameGrid);

      const mkFrameSlider = (label, min, max, step, val, fmt, onChange) => {
        const wrap = document.createElement("div");
        wrap.className = "slider-field";
        const h = document.createElement("div");
        h.className = "slider-header";
        const l = document.createElement("label"); l.textContent = label;
        const v = document.createElement("span"); v.className = "slider-val"; v.textContent = fmt(val);
        h.appendChild(l); h.appendChild(v);
        const r = document.createElement("input");
        r.type = "range"; r.min = String(min); r.max = String(max); r.step = String(step); r.value = String(val);
        r.addEventListener("input", () => {
          const num = parseFloat(r.value);
          v.textContent = fmt(num);
          onChange(num);
        });
        wrap.appendChild(h); wrap.appendChild(r);
        return wrap;
      };
      const sw = getStudioW();
      const sh = getStudioH();
      el.tplInspector.appendChild(mkFrameSlider("Ramens bredd", 80, sw, 4, clamp(Math.round(sel.w), 80, sw), (n) => `${Math.round(n)} px`, (nw) => {
        const cx = sel.x + sel.w / 2;
        tplEditor.updateSelected({ w: nw, x: Math.round(clamp(cx - nw / 2, 0, Math.max(0, sw - nw))) }, false, true);
      }));
      el.tplInspector.appendChild(mkFrameSlider("Ramens höjd", 60, sh, 4, clamp(Math.round(sel.h), 60, sh), (n) => `${Math.round(n)} px`, (nh) => {
        const cy = sel.y + sel.h / 2;
        tplEditor.updateSelected({ h: nh, y: Math.round(clamp(cy - nh / 2, 0, Math.max(0, sh - nh))) }, false, true);
      }));
      el.tplInspector.appendChild(mkFrameSlider("Ramens tjocklek", 0.4, 2.5, 0.1, sel.thickness ?? 1, (n) => `${n.toFixed(1)}×`, (num) => {
        tplEditor.updateSelected({ thickness: num }, false, true);
      }));
      el.tplInspector.appendChild(mkFrameSlider("Avstånd / Marginal", 0, 40, 1, sel.margin ?? 0, (n) => `${Math.round(n)} px`, (num) => {
        tplEditor.updateSelected({ margin: num }, false, true);
      }));

      const fBtnRow = document.createElement("div");
      fBtnRow.className = "ed-fmt-row";
      const fitBtn = document.createElement("button");
      fitBtn.type = "button";
      fitBtn.className = "btn btn-sm btn-secondary";
      fitBtn.textContent = "⤢ Anpassa till hela etiketten";
      fitBtn.addEventListener("click", () => {
        if (sel.frameId === "spice_seal") {
          const side = Math.min(getStudioW(), getStudioH());
          tplEditor.updateSelected({ x: Math.round((getStudioW() - side) / 2), y: Math.round((getStudioH() - side) / 2), w: side, h: side, margin: 0 }, true);
        } else {
          tplEditor.updateSelected({ x: 0, y: 0, w: getStudioW(), h: getStudioH(), margin: 0 }, true);
        }
      });
      const delFrameBtn = document.createElement("button");
      delFrameBtn.type = "button";
      delFrameBtn.className = "btn btn-sm btn-secondary ed-danger";
      delFrameBtn.textContent = "🗑 Ta bort ram";
      delFrameBtn.addEventListener("click", () => tplEditor.deleteSelected());
      fBtnRow.appendChild(fitBtn);
      fBtnRow.appendChild(delFrameBtn);
      el.tplInspector.appendChild(fBtnRow);
    } else if (sel.type === "qr") {
      const inp = document.createElement("input");
      inp.type = "text";
      inp.value = sel.text || "";
      inp.placeholder = "URL, text eller WIFI:T:WPA;S:Namn;P:Losen;;";
      inp.addEventListener("input", () => tplEditor.updateSelected({ text: inp.value }, false, true));
      el.tplInspector.appendChild(inp);
    } else if (sel.type === "image") {
      const algoSel = document.createElement("select");
      algoSel.innerHTML =
        '<option value="Atkinson">Atkinson (Dithering)</option>' +
        '<option value="Floyd-Steinberg">Floyd-Steinberg</option>' +
        '<option value="Bayer 4x4">Bayer 4×4 (Raster)</option>' +
        '<option value="Bayer 8x8">Bayer 8×8 (Fint raster)</option>' +
        '<option value="Threshold">Ingen (Skarp text/logga)</option>';
      algoSel.value = sel.algo || "Atkinson";
      algoSel.addEventListener("change", () => tplEditor.updateSelected({ algo: algoSel.value }, true));
      el.tplInspector.appendChild(algoSel);

      const rotRow = document.createElement("div");
      rotRow.className = "ed-fmt-row";
      const curImgRot = ((Number(sel.rotation) || 0) % 360 + 360) % 360;
      const mkImgAct = (lbl, title, active, fn) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = `ed-toggle-btn${active ? " active" : ""}`;
        b.textContent = lbl;
        b.title = title;
        b.addEventListener("click", fn);
        return b;
      };
      const rotateImg90 = (deltaDeg) => {
        const nextRot = (curImgRot + deltaDeg) % 360;
        const cx = sel.x + sel.w / 2;
        const cy = sel.y + sel.h / 2;
        const sw = getStudioW();
        const sh = getStudioH();
        let nw = sel.h;
        let nh = sel.w;
        const maxW = Math.max(40, sw - 16);
        const maxH = Math.max(40, sh - 16);
        const fit = Math.min(1, maxW / Math.max(1, nw), maxH / Math.max(1, nh));
        nw = Math.max(28, Math.round(nw * fit));
        nh = Math.max(22, Math.round(nh * fit));
        const nx = Math.round(clamp(cx - nw / 2, 0, Math.max(0, sw - nw)));
        const ny = Math.round(clamp(cy - nh / 2, 0, Math.max(0, sh - nh)));
        tplEditor.updateSelected({ rotation: nextRot, x: nx, y: ny, w: nw, h: nh }, true);
      };
      rotRow.appendChild(mkImgAct("↺ -90°", "Rotera bild 90° moturs", false, () => rotateImg90(270)));
      rotRow.appendChild(mkImgAct("↻ +90°", "Rotera bild 90° medurs", false, () => rotateImg90(90)));
      rotRow.appendChild(mkImgAct("⇄ Spegelvänd", "Spegelvänd bilden horisontellt", !!sel.flipX, () => {
        tplEditor.updateSelected({ flipX: !sel.flipX }, true);
      }));
      el.tplInspector.appendChild(rotRow);

      const mkSlider = (label, min, max, val, suffix, key) => {
        const wrap = document.createElement("div");
        wrap.className = "slider-field";
        const h = document.createElement("div");
        h.className = "slider-header";
        const l = document.createElement("label"); l.textContent = label;
        const v = document.createElement("span"); v.className = "slider-val"; v.textContent = `${val}${suffix}`;
        h.appendChild(l); h.appendChild(v);
        const r = document.createElement("input");
        r.type = "range"; r.min = String(min); r.max = String(max); r.value = String(val);
        r.addEventListener("input", () => {
          const num = parseInt(r.value, 10);
          v.textContent = `${num}${suffix}`;
          tplEditor.updateSelected({ [key]: num }, false, true);
        });
        wrap.appendChild(h); wrap.appendChild(r);
        return wrap;
      };
      el.tplInspector.appendChild(mkSlider("Punktstorlek", 1, 4, sel.cellSize ?? 1, " px", "cellSize"));
      el.tplInspector.appendChild(mkSlider("Kontrast", 50, 200, sel.contrast ?? 100, "%", "contrast"));
      el.tplInspector.appendChild(mkSlider("Ljusstyrka", -100, 100, sel.brightness ?? 0, "", "brightness"));

      const isBuiltInSticker = typeof sel.dataUrl === "string" && sel.dataUrl.startsWith("./stickers/");
      const thermVal = sel.thermalComp !== undefined ? Boolean(sel.thermalComp) : !isBuiltInSticker;
      const thermLbl = document.createElement("label");
      thermLbl.className = "checkbox-row";
      const thermChk = document.createElement("input");
      thermChk.type = "checkbox";
      thermChk.checked = thermVal;
      thermChk.addEventListener("change", () => tplEditor.updateSelected({ thermalComp: thermChk.checked }, true));
      const thermSp = document.createElement("span"); thermSp.textContent = "Kompensera termisk mörkning (D450BT)";
      thermLbl.appendChild(thermChk); thermLbl.appendChild(thermSp);
      el.tplInspector.appendChild(thermLbl);

      const invLbl = document.createElement("label");
      invLbl.className = "checkbox-row";
      const invChk = document.createElement("input");
      invChk.type = "checkbox";
      invChk.checked = Boolean(sel.invert);
      invChk.addEventListener("change", () => tplEditor.updateSelected({ invert: invChk.checked }, true));
      const invSp = document.createElement("span"); invSp.textContent = "Invertera bild";
      invLbl.appendChild(invChk); invLbl.appendChild(invSp);
      el.tplInspector.appendChild(invLbl);
    } else if (sel.type === "rect") {
      const row = document.createElement("div");
      row.className = "tpl-style-row";
      const cSel = document.createElement("select");
      cSel.innerHTML = '<option value="#000000">Svart fyllning</option><option value="#ffffff">Vit fyllning</option>';
      cSel.value = sel.fill || "#000000";
      cSel.addEventListener("change", () => tplEditor.updateSelected({ fill: cSel.value }, true));

      const rInp = document.createElement("input");
      rInp.type = "number"; rInp.min = "0"; rInp.max = "40";
      rInp.value = String(sel.radius || 0);
      rInp.title = "Hörnradie (px)";
      rInp.addEventListener("change", () => tplEditor.updateSelected({ radius: clamp(parseInt(rInp.value, 10) || 0, 0, 40) }, true));
      row.appendChild(cSel); row.appendChild(rInp);
      el.tplInspector.appendChild(row);
    }
  }

  function renderTemplateCategoryPills() {
    if (!el.tplCategoryPills) return;
    if (isLongStudio()) {
      const lib = window.LongLabelTemplates;
      if (!lib) return;
      el.tplCategoryPills.innerHTML = "";
      for (const cat of lib.CATEGORIES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tpl-cat-pill" + (state.longCategory === cat ? " active" : "");
        btn.textContent = cat === "Mina mallar" ? `💾 Mina mallar (${state.longSaved.length})` : cat;
        btn.addEventListener("click", () => {
          state.longCategory = cat;
          renderTemplateCategoryPills();
          renderTemplateGallery();
        });
        el.tplCategoryPills.appendChild(btn);
      }
      return;
    }
    if (!window.LabelTemplates) return;
    el.tplCategoryPills.innerHTML = "";
    for (const cat of window.LabelTemplates.CATEGORIES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tpl-cat-pill" + (state.tplCategory === cat ? " active" : "");
      if (cat === "Favoriter") btn.textContent = `★ Favoriter (${state.tplFavorites.length})`;
      else if (cat === "Mina mallar") btn.textContent = `💾 Mina mallar (${state.tplSaved.length})`;
      else btn.textContent = cat;
      btn.addEventListener("click", () => {
        state.tplCategory = cat;
        renderTemplateCategoryPills();
        renderTemplateGallery();
      });
      el.tplCategoryPills.appendChild(btn);
    }
  }

  function renderLongTemplateGallery() {
    const lib = window.LongLabelTemplates;
    if (!lib || !el.tplGallery) return;
    const q = (state.longSearch || "").trim().toLowerCase();
    const items = [];

    if (state.longCategory === "Mina mallar") {
      for (const s of state.longSaved) {
        if (q && !`${s.customName}`.toLowerCase().includes(q)) continue;
        items.push({ key: s.savedId, title: s.customName, savedEntry: s, isSaved: true });
      }
    } else {
      const list = lib.LIST.filter((t) => {
        if (state.longCategory !== "Alla" && t.category !== state.longCategory) return false;
        if (q && !`${t.name} ${t.category} ${t.desc}`.toLowerCase().includes(q)) return false;
        return true;
      });
      for (const t of list) {
        items.push({ key: t.id, title: t.name, def: t, isSaved: false });
      }
    }

    el.tplGallery.innerHTML = "";
    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "tpl-empty";
      empty.textContent = state.longCategory === "Mina mallar"
        ? "Inga sparade 105 × 220 mm-mallar ännu. Redigera en layout och klicka '💾 Spara'."
        : "Inga layouter matchade sökningen.";
      el.tplGallery.appendChild(empty);
      return;
    }

    for (const item of items) {
      const card = document.createElement("div");
      card.className = "tpl-card" + (state.longActiveId === item.key ? " active" : "");

      const thumb = document.createElement("canvas");
      thumb.className = "tpl-thumb";
      thumb.width = 168;
      thumb.height = 352;

      const scene = item.isSaved && item.savedEntry && item.savedEntry.scene
        ? item.savedEntry.scene
        : item.def.buildScene();
      if (window.LabelEditor) {
        const renderThumb = () => window.LabelEditor.renderSceneToCanvas(thumb, scene, {
          showSelection: false,
          onAsyncImageLoad: renderThumb
        });
        renderThumb();
      }
      card.appendChild(thumb);

      const foot = document.createElement("div");
      foot.className = "tpl-card-foot";
      const titleSpan = document.createElement("span");
      titleSpan.className = "tpl-card-title";
      titleSpan.textContent = item.title;
      titleSpan.title = item.title;
      foot.appendChild(titleSpan);

      if (item.isSaved) {
        const actions = document.createElement("div");
        actions.className = "tpl-card-actions";
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "tpl-mini-btn";
        delBtn.title = "Ta bort sparad mall";
        delBtn.textContent = "✕";
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          state.longSaved = state.longSaved.filter((s) => s.savedId !== item.key);
          saveTemplateMeta();
          if (state.longActiveId === item.key) state.longActiveId = "long-box-contents";
          renderTemplateCategoryPills();
          renderTemplateGallery();
        });
        actions.appendChild(delBtn);
        foot.appendChild(actions);
      }

      card.appendChild(foot);
      card.addEventListener("click", () => {
        state.longActiveId = item.key;
        renderTemplateGallery();
        loadActiveTemplateIntoEditor();
        setTemplatesView("studio");
      });
      el.tplGallery.appendChild(card);
    }
  }

  function renderTemplateGallery() {
    if (isLongStudio()) {
      renderLongTemplateGallery();
      return;
    }
    if (!window.LabelTemplates || !el.tplGallery) return;
    const lib = window.LabelTemplates;
    const q = (state.tplSearch || "").trim().toLowerCase();
    const items = [];

    if (state.tplCategory === "Mina mallar") {
      for (const s of state.tplSaved) {
        const base = lib.getById(s.templateId);
        if (q && !`${s.customName} ${base ? base.name : ""}`.toLowerCase().includes(q)) continue;
        items.push({ key: s.savedId, title: s.customName, def: base, savedEntry: s, isSaved: true });
      }
    } else {
      const list = lib.TEMPLATES.filter((t) => {
        if (state.tplCategory === "Favoriter" && !state.tplFavorites.includes(t.id)) return false;
        if (state.tplCategory !== "Alla" && state.tplCategory !== "Favoriter" && t.category !== state.tplCategory) return false;
        if (q && !`${t.name} ${t.category} ${t.desc}`.toLowerCase().includes(q)) return false;
        return true;
      });
      if (state.tplCategory === "Alla") {
        list.sort((a, b) => (state.tplFavorites.includes(b.id) ? 1 : 0) - (state.tplFavorites.includes(a.id) ? 1 : 0));
      }
      for (const t of list) {
        const defaults = { _frame: t.defaultFrame || "simple", _icon: t.defaultIcon || "none" };
        for (const f of t.fields) defaults[f.key] = f.defaultValue || "";
        items.push({ key: t.id, title: t.name, def: t, values: defaults, isSaved: false });
      }
    }

    if (window.__tplThumbObserver) {
      window.__tplThumbObserver.disconnect();
      window.__tplThumbObserver = null;
    }

    el.tplGallery.innerHTML = "";
    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "tpl-empty";
      empty.textContent = state.tplCategory === "Mina mallar"
        ? "Inga sparade mallar ännu. Redigera valfri etikett och klicka på '💾 Spara mall'."
        : state.tplCategory === "Favoriter"
          ? "Inga favoriter ännu. Klicka på ☆ på en mall för att stjärnmarkera den."
          : "Inga mallar matchade sökningen.";
      el.tplGallery.appendChild(empty);
      return;
    }

    const lazyDrawMap = new WeakMap();
    const useLazy = typeof IntersectionObserver !== "undefined" && items.length > 12;
    const observer = useLazy
      ? new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const fn = lazyDrawMap.get(entry.target);
              if (fn) {
                lazyDrawMap.delete(entry.target);
                observer.unobserve(entry.target);
                fn();
              }
            }
          }
        }, { root: el.tplGallery, rootMargin: "240px 0px" })
      : null;
    window.__tplThumbObserver = observer;

    items.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "tpl-card" + (state.tplActiveId === item.key ? " active" : "");

      const thumb = document.createElement("canvas");
      thumb.className = "tpl-thumb";
      thumb.width = 240;
      thumb.height = 120;

      const renderThumbNow = () => {
        if (item.isSaved && item.savedEntry && item.savedEntry.scene && window.LabelEditor) {
          window.LabelEditor.renderSceneToCanvas(thumb, item.savedEntry.scene, {
            showSelection: false,
            onAsyncImageLoad: () => window.LabelEditor.renderSceneToCanvas(thumb, item.savedEntry.scene, { showSelection: false })
          });
        } else if (item.def) {
          const drawThumb = () => {
            const ctx = thumb.getContext("2d", { willReadFrequently: true });
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, thumb.width, thumb.height);
            ctx._onAsyncLoad = drawThumb;
            ctx.save();
            item.def.render(ctx, thumb.width, thumb.height, item.values || (item.savedEntry && item.savedEntry.values) || {});
            ctx.restore();
          };
          drawThumb();
        }
      };

      if (!observer || idx < 10) {
        renderThumbNow();
      } else {
        lazyDrawMap.set(thumb, renderThumbNow);
        observer.observe(thumb);
      }
      card.appendChild(thumb);

      const foot = document.createElement("div");
      foot.className = "tpl-card-foot";
      const titleSpan = document.createElement("span");
      titleSpan.className = "tpl-card-title";
      titleSpan.textContent = item.title;
      titleSpan.title = item.title;
      foot.appendChild(titleSpan);

      const actions = document.createElement("div");
      actions.className = "tpl-card-actions";

      if (item.isSaved) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "tpl-mini-btn";
        delBtn.title = "Ta bort sparad mall";
        delBtn.textContent = "✕";
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          state.tplSaved = state.tplSaved.filter((s) => s.savedId !== item.key);
          saveTemplateMeta();
          if (state.tplActiveId === item.key) state.tplActiveId = "xmas-santa";
          renderTemplateCategoryPills();
          renderTemplateGallery();
          loadActiveTemplateIntoEditor();
        });
        actions.appendChild(delBtn);
      } else {
        const isFav = state.tplFavorites.includes(item.def.id);
        const favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className = "tpl-mini-btn" + (isFav ? " is-fav" : "");
        favBtn.title = isFav ? "Ta bort favorit" : "Lägg till favorit";
        favBtn.textContent = isFav ? "★" : "☆";
        favBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (state.tplFavorites.includes(item.def.id)) {
            state.tplFavorites = state.tplFavorites.filter((id) => id !== item.def.id);
          } else {
            state.tplFavorites.push(item.def.id);
          }
          saveTemplateMeta();
          renderTemplateCategoryPills();
          renderTemplateGallery();
        });
        actions.appendChild(favBtn);
      }

      foot.appendChild(actions);
      card.appendChild(foot);

      card.addEventListener("click", () => {
        state.tplActiveId = item.key;
        renderTemplateGallery();
        loadActiveTemplateIntoEditor();
        setTemplatesView("studio");
      });

      el.tplGallery.appendChild(card);
    });
  }

  function handleSaveCustomTemplate() {
    const ed = ensureTemplateEditor();
    const def = getActiveTemplateDef();
    if (!ed) return;
    const defaultName = (def && def.savedEntry) ? def.savedEntry.customName : `${def ? def.name : "Min etikett"} (Min)`;
    const chosen = window.prompt("Namn på din sparade mall:", defaultName);
    if (!chosen || !chosen.trim()) return;
    const scene = ed.getScene();

    if (isLongStudio()) {
      const savedId = `longsaved:${Date.now()}`;
      state.longSaved.unshift({
        savedId,
        customName: chosen.trim(),
        templateId: def ? def.id : "long-blank",
        scene
      });
      saveTemplateMeta();
      state.longActiveId = savedId;
      longActiveTitle = `${chosen.trim()} (Sparad)`;
      el.tplActiveName.textContent = longActiveTitle;
      renderTemplateCategoryPills();
      renderTemplateGallery();
      setStatus(`Sparade 105 × 220 mm-layouten "${chosen.trim()}" i Mina mallar.`, "ok");
      return;
    }

    const savedId = `saved:${Date.now()}`;
    state.tplSaved.unshift({
      savedId,
      customName: chosen.trim(),
      templateId: def ? def.id : "storage-box",
      scene
    });
    saveTemplateMeta();
    state.tplActiveId = savedId;
    standardActiveTitle = `${chosen.trim()} (Sparad)`;
    renderTemplateCategoryPills();
    renderTemplateGallery();
    el.tplActiveName.textContent = standardActiveTitle;
    setStatus(`Sparade hela layouten "${chosen.trim()}" i Mina mallar.`, "ok");
  }

  // =========================================================================
  // POCKET PORTRAIT (GEMINI AI)
  // =========================================================================
  function initPortraitUi() {
    const pp = window.PocketPortrait;
    if (!pp || !el.txtGeminiKey) return;

    state.portraitCustomStyles = pp.loadCustomStyles();
    el.txtGeminiKey.value = pp.getApiKey();
    renderPortraitStyleGrid();
  }

  function getAllPortraitStyles() {
    const pp = window.PocketPortrait;
    if (!pp) return [];
    return [...pp.BUILTIN_STYLES, ...state.portraitCustomStyles];
  }

  function renderPortraitStyleGrid() {
    if (!el.portraitStyleGrid) return;
    const styles = getAllPortraitStyles();
    el.portraitStyleGrid.innerHTML = "";

    for (const st of styles) {
      const isCustom = state.portraitCustomStyles.some((c) => c.id === st.id);
      const card = document.createElement("div");
      card.className = "portrait-style-card" + (state.portraitStyleId === st.id ? " active" : "");
      card.title = st.description || st.prompt;

      const img = document.createElement("img");
      img.className = "portrait-style-thumb";
      let thumbSrc = st.thumb;
      if (isCustom && (!thumbSrc || thumbSrc === "./thumbs/style_thumb_stippling.png")) {
        thumbSrc = st.name && st.name.toLowerCase().includes("manga")
          ? "./thumbs/style_thumb_manga.png"
          : window.PocketPortrait.makeCustomThumbPlaceholder(st.name);
      }
      img.src = thumbSrc || window.PocketPortrait.makeCustomThumbPlaceholder(st.name);
      img.alt = st.name;
      card.appendChild(img);

      const name = document.createElement("div");
      name.className = "portrait-style-name";
      name.textContent = st.name;
      card.appendChild(name);

      if (isCustom) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "portrait-style-del";
        del.title = "Ta bort egen stil";
        del.textContent = "✕";
        del.addEventListener("click", (e) => {
          e.stopPropagation();
          state.portraitCustomStyles = state.portraitCustomStyles.filter((c) => c.id !== st.id);
          window.PocketPortrait.saveCustomStyles(state.portraitCustomStyles);
          if (state.portraitStyleId === st.id) state.portraitStyleId = "retro-comic";
          renderPortraitStyleGrid();
        });
        card.appendChild(del);
      }

      card.addEventListener("click", () => {
        state.portraitStyleId = st.id;
        renderPortraitStyleGrid();
      });

      el.portraitStyleGrid.appendChild(card);
    }
  }

  function loadPortraitSourceBlob(blob, label) {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      state.portraitSourceImg = img;
      state.portraitStylizedImg = null;
      state.portraitMonoBytes = null;
      // Auto-rotera stående porträtt på liggande 104x54-etikett (användaren kan fritt rotera med knapparna)
      state.portraitRotation = (img.naturalHeight > img.naturalWidth && LABEL_W > LABEL_H) ? 90 : 0;
      el.lblPortraitStatus.textContent = `${label} inläst (${img.naturalWidth}×${img.naturalHeight} px). Välj stil och tryck "Skapa AI-porträtt".`;
      el.lblPortraitStatus.className = "preview-hint hint-active";
      updatePortraitPreview();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      el.lblPortraitStatus.textContent = "Kunde inte läsa bilden.";
      el.lblPortraitStatus.className = "preview-hint";
    };
    img.src = url;
  }

  function updatePortraitPreview() {
    if (!el.canvasPortrait || !window.PocketPortrait) return;
    el.valPortraitRot.textContent = `${state.portraitRotation}°`;
    el.portraitFitButtons.forEach((b) => b.classList.toggle("active", b.dataset.pfit === state.portraitFit));

    const activeImg = state.portraitStylizedImg || state.portraitSourceImg;
    if (!activeImg) {
      state.portraitMonoBytes = null;
      el.portraitPlaceholder.classList.remove("hidden");
      const ctx = el.canvasPortrait.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, el.canvasPortrait.width, el.canvasPortrait.height);
      return;
    }

    el.portraitPlaceholder.classList.add("hidden");
    const src = getSourceCanvas("Portrait");
    const useStretch = Boolean(el.chkPortraitStretch && el.chkPortraitStretch.checked);
    const useThermal = Boolean(el.chkPortraitThermal && el.chkPortraitThermal.checked);

    // Förhandsvisning (gamma 1.0)
    const previewMono = window.PocketPortrait.renderPortraitToMono(activeImg, LABEL_W, LABEL_H, {
      rotation: state.portraitRotation,
      fit: state.portraitFit,
      useStretch,
      thermalGamma: 1.0,
      outCanvas: src
    });
    presentPreview(src, el.canvasPortrait);

    // Utskriftsdata (med valfri termisk gammakompensation för D450BT)
    if (state.portraitStylizedImg) {
      state.portraitMonoBytes = useThermal
        ? window.PocketPortrait.renderPortraitToMono(activeImg, LABEL_W, LABEL_H, {
            rotation: state.portraitRotation,
            fit: state.portraitFit,
            useStretch,
            thermalGamma: 0.78,
            outCanvas: null
          })
        : previewMono;
    } else {
      state.portraitMonoBytes = null;
    }
  }

  async function handleStylizePortrait() {
    if (state.portraitBusy) return;
    if (!state.portraitSourceImg) {
      setStatus("Välj eller ta ett foto först innan du skapar ett AI-porträtt.", "error");
      return;
    }
    const styles = getAllPortraitStyles();
    const style = styles.find((s) => s.id === state.portraitStyleId) || styles[0];
    const isCustom = state.portraitCustomStyles.some((c) => c.id === style.id);

    state.portraitBusy = true;
    el.btnStylizePortrait.disabled = true;
    el.btnStylizePortrait.textContent = "⏳ Skapar AI-porträtt...";
    el.lblPortraitStatus.textContent = `Stiliserar med Gemini (${style.name})...`;
    el.lblPortraitStatus.className = "preview-hint hint-active";

    try {
      const stylized = await window.PocketPortrait.stylizeImage(state.portraitSourceImg, style, isCustom);
      state.portraitStylizedImg = stylized;
      updatePortraitPreview();
      el.lblPortraitStatus.textContent = `✓ Klart! (${style.name}) – justera rotation/passning och tryck Skriv ut.`;
      setStatus(`AI-porträtt klart (${style.name})!`, "ok");
    } catch (err) {
      el.lblPortraitStatus.textContent = `Fel: ${err.message}`;
      setStatus(`Porträtt-fel: ${err.message}`, "error");
    } finally {
      state.portraitBusy = false;
      el.btnStylizePortrait.disabled = false;
      el.btnStylizePortrait.textContent = "✨ Skapa AI-porträtt";
    }
  }

  async function handleAddCustomPortraitStyle() {
    const name = window.prompt("Namn på din egen AI-stil (t.ex. Kolteckning, Pop Art):");
    if (!name || !name.trim()) return;
    const prompt = window.prompt("Beskriv stilen för Nano Banana 2 (gärna på engelska, t.ex. 'Bold charcoal portrait sketch on white paper'):");
    if (!prompt || !prompt.trim()) return;

    const newStyle = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      description: prompt.trim(),
      prompt: prompt.trim(),
      thumb: window.PocketPortrait.makeCustomThumbPlaceholder(name.trim())
    };
    state.portraitCustomStyles.push(newStyle);
    window.PocketPortrait.saveCustomStyles(state.portraitCustomStyles);
    state.portraitStyleId = newStyle.id;
    renderPortraitStyleGrid();
    setStatus(`Sparade egen porträttstil "${newStyle.name}".`, "ok");

    // Generera unik förhandsvisningsminiatyr i bakgrunden om API-nyckel finns
    if (window.PocketPortrait.getApiKey()) {
      el.lblPortraitStatus.textContent = `Genererar förhandsvisning för "${newStyle.name}"...`;
      try {
        const thumbUrl = await window.PocketPortrait.generateStyleThumbnail(newStyle);
        newStyle.thumb = thumbUrl;
        window.PocketPortrait.saveCustomStyles(state.portraitCustomStyles);
        renderPortraitStyleGrid();
        el.lblPortraitStatus.textContent = `✓ Förhandsvisning klar för "${newStyle.name}"!`;
      } catch {
        el.lblPortraitStatus.textContent = `Stilen "${newStyle.name}" är sparad (behåller standardikon).`;
      }
    }
  }

  // =========================================================================
  // CONFIG & SERVER API
  // =========================================================================
  function applyTheme(theme) {
    const isLight = theme === "light";
    document.documentElement.setAttribute("data-theme", isLight ? "light" : "dark");
    el.iconSun.classList.toggle("hidden", !isLight);
    el.iconMoon.classList.toggle("hidden", isLight);
    state.config.Theme = isLight ? "light" : "dark";
  }

  function applyConfigToUi(cfg) {
    state.config = { ...state.config, ...cfg };
    el.numDensity.value = clamp(parseInt(state.config.Density, 10) || 6, 1, 15);
    el.txtSender.value = state.config.DefaultSender || "";

    el.cmbAddrFont.value = state.config.AddressFont || "Arial";
    el.numAddrSize.value = clamp(parseInt(state.config.AddressFontSize, 10) || 42, 18, 72);
    el.chkAddrBold.checked = Boolean(state.config.AddressBold);
    el.chkAddrAutoFit.checked = Boolean(state.config.AddressAutoFit);
    el.chkAddrShowAvs.checked = state.config.AddressShowAvsPrefix !== false;

    el.cmbFreetextFont.value = state.config.FreetextFont || "Arial";
    el.numFreetextSize.value = clamp(parseInt(state.config.FreetextFontSize, 10) || 56, 18, 120);
    el.chkFreetextBold.checked = Boolean(state.config.FreetextBold);
    el.chkFreetextAutoFit.checked = Boolean(state.config.FreetextAutoFit);
    setFreetextAlign(state.config.FreetextAlign || "center");
    el.chkFreetextCenterV.checked = Boolean(state.config.FreetextCenterVertical);
    el.chkFreetextBorder.checked = Boolean(state.config.FreetextBorder);

    applyTheme(state.config.Theme || "dark");

    el.numLabelWidth.value = String(state.config.LabelWidthMm || 104);
    el.numLabelHeight.value = String(state.config.LabelHeightMm || 54);
    el.numLabelGap.value = String(state.config.GapMm ?? 4);
    applyLabelDimensions(state.config.LabelWidthMm || 104, state.config.LabelHeightMm || 54, state.config.GapMm ?? 4);
    syncLabelSizeDropdown();

    const pName = state.config.PrinterName || "D450 Printer";
    document.title = `Etikettskrivare – Phomemo D450BT (${pName})`;
    setStatus(`Redo att skriva ut till ${pName}.`);
  }

  function collectConfigFromUi() {
    return {
      PrinterName: state.config.PrinterName || "D450 Printer",
      LabelPreset: state.config.LabelPreset || "Standard (104 × 54 mm)",
      LabelWidthMm: clamp(Math.round(parseFloat(el.numLabelWidth.value) * 10) / 10 || 104, 15, 108),
      LabelHeightMm: clamp(Math.round(parseFloat(el.numLabelHeight.value) * 10) / 10 || 54, 10, 381),
      GapMm: clamp(Math.round(parseFloat(el.numLabelGap.value) * 10) / 10, 0, 20),
      GapOffsetMm: state.config.GapOffsetMm || 0,
      Density: clamp(parseInt(el.numDensity.value, 10) || 6, 1, 15),
      DefaultSender: el.txtSender.value.trim(),
      AddressFont: el.cmbAddrFont.value,
      AddressFontSize: clamp(parseInt(el.numAddrSize.value, 10) || 42, 18, 72),
      AddressBold: el.chkAddrBold.checked,
      AddressAutoFit: el.chkAddrAutoFit.checked,
      AddressShowAvsPrefix: el.chkAddrShowAvs.checked,
      FreetextFont: el.cmbFreetextFont.value,
      FreetextFontSize: clamp(parseInt(el.numFreetextSize.value, 10) || 56, 18, 120),
      FreetextBold: el.chkFreetextBold.checked,
      FreetextAutoFit: el.chkFreetextAutoFit.checked,
      FreetextAlign: state.config.FreetextAlign || "center",
      FreetextCenterVertical: el.chkFreetextCenterV.checked,
      FreetextBorder: el.chkFreetextBorder.checked,
      Theme: state.config.Theme || "dark"
    };
  }

  function syncLabelSizeDropdown() {
    if (!el.cmbLabelSize) return;
    const w = Number(state.config.LabelWidthMm || 104);
    const h = Number(state.config.LabelHeightMm || 54);
    const presetName = state.config.LabelPreset || "";

    let matched = state.profiles.find((p) => p.name === presetName && Math.abs(p.widthMm - w) < 0.15 && Math.abs(p.heightMm - h) < 0.15);
    if (!matched) {
      matched = state.profiles.find((p) => Math.abs(p.widthMm - w) < 0.15 && Math.abs(p.heightMm - h) < 0.15);
    }
    el.cmbLabelSize.value = matched ? matched.id : "custom";
  }

  function populateLabelProfiles(profiles) {
    if (Array.isArray(profiles) && profiles.length > 0) {
      state.profiles = profiles;
    }
    el.cmbLabelSize.innerHTML = "";
    for (const p of state.profiles) {
      const opt = document.createElement("option");
      opt.value = p.id;
      const dimLabel = `${formatMm(p.widthMm)} × ${formatMm(p.heightMm)} mm`;
      opt.textContent = p.isDefault ? p.name : `${p.name} — ${dimLabel}`;
      el.cmbLabelSize.appendChild(opt);
    }
    const customOpt = document.createElement("option");
    customOpt.value = "custom";
    customOpt.textContent = "Egen storlek...";
    el.cmbLabelSize.appendChild(customOpt);
    syncLabelSizeDropdown();
  }

  async function saveConfigNow() {
    const payload = collectConfigFromUi();
    state.config = payload;
    try {
      await window.PrintTransport.saveConfig(payload);
    } catch {
      // Tyst fel vid autosparning
    }
  }

  async function loadPrintersAndProfiles(printerName) {
    try {
      const data = await window.PrintTransport.loadPrintersAndProfiles(printerName);
      if (Array.isArray(data.printers)) {
        state.printers = data.printers;
      }
      if (Array.isArray(data.profiles) && data.profiles.length > 0) {
        populateLabelProfiles(data.profiles);
      }
    } catch {
      // Behåll standardprofilen om anropet misslyckas
    }
  }

  const saveConfigDebounced = debounce(saveConfigNow, 400);

  function renderConnectionStatus(data) {
    const isBle = Boolean(window.PrintTransport && window.PrintTransport.isBle);
    if (isBle) {
      if (data && data.connected) {
        el.btnConnStatus.className = "status-pill status-online";
        el.connStatusText.textContent = `Bluetooth: ${data.printer}`;
      } else {
        el.btnConnStatus.className = "status-pill status-offline";
        el.connStatusText.textContent = "Anslut Bluetooth (D450BT)";
      }
      return;
    }

    const pName = state.config.PrinterName || "D450 Printer";
    const labelName = (data && (data.printer || data.host)) || pName;
    if (data && data.connected) {
      el.btnConnStatus.className = "status-pill status-online";
      const portSuffix = data.port ? ` · ${data.port}` : "";
      el.connStatusText.textContent = `Redo (${labelName}${portSuffix})`;
    } else {
      el.btnConnStatus.className = "status-pill status-offline";
      el.connStatusText.textContent = `Ej redo (${labelName}) – klicka för test`;
    }
  }

  async function checkPrinterStatus() {
    if (window.PrintTransport && window.PrintTransport.isBle) {
      const data = await window.PrintTransport.getStatus();
      renderConnectionStatus(data);
      return;
    }
    const pName = state.config.PrinterName || "D450 Printer";
    el.btnConnStatus.className = "status-pill status-checking";
    el.connStatusText.textContent = `Kontrollerar ${pName}...`;
    try {
      const data = await window.PrintTransport.getStatus();
      renderConnectionStatus(data);
    } catch {
      el.btnConnStatus.className = "status-pill status-offline";
      el.connStatusText.textContent = "Servern svarar inte";
    }
  }

  async function handleStatusPillClick() {
    if (window.PrintTransport && window.PrintTransport.isBle) {
      el.btnConnStatus.className = "status-pill status-checking";
      el.connStatusText.textContent = "Ansluter Bluetooth...";
      try {
        const data = await window.PrintTransport.connect();
        renderConnectionStatus(data);
        setStatus(`Ansluten till ${data.printer} via Bluetooth.`, "ok");
      } catch (err) {
        const data = await window.PrintTransport.getStatus();
        renderConnectionStatus(data);
        setStatus(`Bluetooth: ${err.message}`, "error");
      }
      return;
    }
    await checkPrinterStatus();
  }

  // =========================================================================
  // PRINT, FEED, CLEAR & MODE SWITCH
  // =========================================================================
  function switchMode(mode) {
    const prevMode = state.mode;
    if (prevMode === "Templates" && tplEditor && tplEditorInitialized) {
      savedStandardScene = tplEditor.getScene();
      standardStudioView = el.panelTemplates ? (el.panelTemplates.dataset.view || "gallery") : "gallery";
    } else if (prevMode === "LongLabel" && tplEditor && longEditorInitialized) {
      savedLongScene = tplEditor.getScene();
      longStudioView = el.panelTemplates ? (el.panelTemplates.dataset.view || "gallery") : "gallery";
    }

    state.mode = mode;
    el.tabButtons.forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const isStudioTab = mode === "Templates" || mode === "LongLabel";
    el.panelAddress.classList.toggle("active", mode === "Address");
    el.panelFreetext.classList.toggle("active", mode === "Freetext");
    el.panelImage.classList.toggle("active", mode === "Image");
    if (el.panelTemplates) el.panelTemplates.classList.toggle("active", isStudioTab);
    if (el.panelPortrait) el.panelPortrait.classList.toggle("active", mode === "Portrait");
    syncStudioChrome();
    syncStudioBodyClass();

    if (mode === "Address") {
      updateAddressPreview();
      el.txtAddrName.focus();
    } else if (mode === "Freetext") {
      updateFreetextPreview();
      el.txtFreetext.focus();
    } else if (mode === "Templates") {
      if (el.panelTemplates) el.panelTemplates.dataset.view = standardStudioView;
      syncStudioBodyClass();
      renderTemplateCategoryPills();
      renderTemplateGallery();
      const ed = ensureTemplateEditor();
      if (ed) {
        if (savedStandardScene) {
          ed.loadScene(savedStandardScene, false);
          if (savedStandardScene.baseW !== LABEL_W || savedStandardScene.baseH !== LABEL_H) {
            ed.rescale(LABEL_W, LABEL_H);
          }
          if (el.tplActiveName) el.tplActiveName.textContent = standardActiveTitle;
        } else {
          loadActiveTemplateIntoEditor();
        }
      }
    } else if (mode === "LongLabel") {
      if (el.panelTemplates) el.panelTemplates.dataset.view = longStudioView;
      syncStudioBodyClass();
      renderTemplateCategoryPills();
      renderTemplateGallery();
      const ed = ensureTemplateEditor();
      if (ed) {
        if (savedLongScene) {
          ed.loadScene(savedLongScene, false);
          if (el.tplActiveName) el.tplActiveName.textContent = longActiveTitle;
          applyLongZoom();
        } else {
          loadActiveTemplateIntoEditor();
        }
      }
    } else if (mode === "Portrait") {
      updatePortraitPreview();
    } else {
      updateImagePreview();
    }
  }

  async function handlePrint() {
    if (state.isPrinting) return;
    state.isPrinting = true;
    el.btnPrint.disabled = true;

    try {
      setStatus(`Skickar till ${state.config.PrinterName || "D450 Printer"}...`, "warn");

      const copies = clamp(parseInt(el.numCopies.value, 10) || 1, 1, 50);
      const density = clamp(parseInt(el.numDensity.value, 10) || 9, 1, 15);
      let monoBytes = null;
      let speed = 3;
      let extraCommands = "";

      if (state.mode === "Address") {
        const hasRecipient =
          el.txtAddrName.value.trim() !== "" ||
          el.txtAddrCo.value.trim() !== "" ||
          el.txtAddrStreet.value.trim() !== "" ||
          el.txtAddrCity.value.trim() !== "";
        if (!hasRecipient) {
          throw new Error("Fyll i minst ett mottagarfält innan du skriver ut adressetiketten.");
        }

        const off = document.createElement("canvas");
        off.width = LABEL_W;
        off.height = LABEL_H;
        renderAddressToCanvas(off);
        monoBytes = packBlackWhite(off);
        speed = 3;
      } else if (state.mode === "Freetext") {
        if (el.txtFreetext.value.trim() === "") {
          throw new Error("Skriv in text innan du skriver ut fritext-etiketten.");
        }

        const off = document.createElement("canvas");
        off.width = LABEL_W;
        off.height = LABEL_H;
        renderFreetextToCanvas(off);
        monoBytes = packBlackWhite(off);
        speed = 3;
      } else if (state.mode === "Templates" || state.mode === "LongLabel") {
        const ed = ensureTemplateEditor();
        if (!ed) throw new Error("Redigeraren är inte redo.");
        const sw = getStudioW();
        const sh = getStudioH();
        const off = document.createElement("canvas");
        off.width = sw;
        off.height = sh;
        ed.renderClean(off, true);
        monoBytes = packBlackWhite(off, sw, sh);
        speed = 4;
      } else if (state.mode === "Portrait") {
        if (!state.portraitStylizedImg) {
          throw new Error("Skapa ett AI-porträtt med knappen 'Skapa AI-porträtt' innan du skriver ut.");
        }
        if (!state.portraitMonoBytes) {
          updatePortraitPreview();
        }
        monoBytes = state.portraitMonoBytes;
        speed = 5;
      } else {
        if (!state.originalImage) {
          throw new Error("Ingen bild vald. Välj en bildfil, släpp en fil eller klistra in först.");
        }
        if (!state.cachedMonoBytes) {
          updateImagePreview();
        }
        monoBytes = state.cachedMonoBytes;
        speed = 5;
      }

      const isLong = state.mode === "LongLabel";
      const jobWidthMm = isLong ? 105 : state.config.LabelWidthMm;
      const jobHeightMm = isLong ? 220 : state.config.LabelHeightMm;
      const jobGapMm = isLong ? state.longGapMm : state.config.GapMm;
      const jobWidthBytes = isLong ? 105 : WIDTH_BYTES;
      const jobHeight = isLong ? 1760 : LABEL_H;
      const jobOffsetX = isLong ? 0 : OFFSET_X;
      const jobOffsetY = isLong ? 0 : OFFSET_Y;

      const isBle = Boolean(window.PrintTransport && window.PrintTransport.isBle);
      const data = await window.PrintTransport.print(
        {
          monoBytes,
          widthBytes: jobWidthBytes,
          height: jobHeight,
          offsetX: jobOffsetX,
          offsetY: jobOffsetY,
          labelWidthMm: jobWidthMm,
          labelHeightMm: jobHeightMm,
          gapMm: jobGapMm,
          gapOffsetMm: isLong ? 0 : (state.config.GapOffsetMm || 0),
          copies,
          speed,
          density,
          extraCommands
        },
        isBle ? (pct) => setStatus(`Skickar via Bluetooth... ${pct}%`, "warn") : null
      );

      setStatus(`Utskrift klar! (${data.time})`, "ok");
      renderConnectionStatus(await window.PrintTransport.getStatus());
    } catch (err) {
      setStatus(`Fel: ${err.message}`, "error");
    } finally {
      state.isPrinting = false;
      el.btnPrint.disabled = false;
    }
  }

  async function handleFeed() {
    el.btnFeed.disabled = true;
    try {
      const isLong = state.mode === "LongLabel";
      const data = await window.PrintTransport.feed({
        labelWidthMm: isLong ? 105 : state.config.LabelWidthMm,
        labelHeightMm: isLong ? 220 : state.config.LabelHeightMm,
        gapMm: isLong ? state.longGapMm : state.config.GapMm,
        gapOffsetMm: isLong ? 0 : (state.config.GapOffsetMm || 0)
      });
      setStatus(`Matade fram en etikett (${data.time}).`, "ok");
    } catch (err) {
      setStatus(`Fel vid frammatning: ${err.message}`, "error");
    } finally {
      el.btnFeed.disabled = false;
    }
  }

  function handleClear() {
    el.numCopies.value = "1";
    if (state.mode === "Address") {
      el.txtAddrName.value = "";
      el.txtAddrCo.value = "";
      el.txtAddrStreet.value = "";
      el.txtAddrCity.value = "";
      updateAddressPreview();
      el.txtAddrName.focus();
    } else if (state.mode === "Freetext") {
      el.txtFreetext.value = "";
      updateFreetextPreview();
      el.txtFreetext.focus();
    } else if (state.mode === "Templates" || state.mode === "LongLabel") {
      loadActiveTemplateIntoEditor();
    } else if (state.mode === "Portrait") {
      state.portraitSourceImg = null;
      state.portraitStylizedImg = null;
      state.portraitMonoBytes = null;
      state.portraitRotation = 0;
      state.portraitFit = "contain";
      if (el.filePortraitCamera) el.filePortraitCamera.value = "";
      if (el.filePortraitFile) el.filePortraitFile.value = "";
      el.lblPortraitStatus.textContent = "1. Välj/ta ett foto · 2. Välj stil · 3. Tryck Skapa AI-porträtt.";
      el.lblPortraitStatus.className = "preview-hint";
      updatePortraitPreview();
    } else {
      state.suppressImageUpdate = true;
      try {
        el.trkCell.value = "1";
        el.trkContrast.value = "100";
        el.trkBright.value = "0";
        el.cmbAlgo.value = "Atkinson";
        el.chkInvert.checked = false;
        if (el.chkThermalComp) el.chkThermalComp.checked = true;
        state.imgRotation = 0;
        state.imgFit = "contain";
        state.imgZoom = 100;
        state.imgOffsetX = 0;
        state.imgOffsetY = 0;
        state.originalImage = null;
        state.cachedMonoBytes = null;
        el.fileImgInput.value = "";
      } finally {
        state.suppressImageUpdate = false;
      }
      updateImagePreview();
    }
  }

  // =========================================================================
  // SETTINGS MODAL
  // =========================================================================
  function updateSettingsPrinterMeta() {
    const selected = el.cmbSettingPrinter.value;
    const match = state.printers.find((p) => p.name === selected);
    if (match) {
      el.settingsPrinterMeta.textContent = `Port: ${match.port || "–"} · Drivrutin: ${match.driver || "–"} · Status: ${match.status || "–"}`;
    } else {
      el.settingsPrinterMeta.textContent = "Vald skrivare hittades inte i Windows-listan.";
    }
  }

  async function openSettingsModal() {
    await loadPrintersAndProfiles(state.config.PrinterName);
    el.cmbSettingPrinter.innerHTML = "";
    const current = state.config.PrinterName || "D450 Printer";
    let hasCurrent = false;
    for (const p of state.printers) {
      const opt = document.createElement("option");
      opt.value = p.name;
      opt.textContent = p.port ? `${p.name} (${p.port})` : p.name;
      if (p.name === current) hasCurrent = true;
      el.cmbSettingPrinter.appendChild(opt);
    }
    if (!hasCurrent) {
      const opt = document.createElement("option");
      opt.value = current;
      opt.textContent = `${current} (ej installerad)`;
      el.cmbSettingPrinter.insertBefore(opt, el.cmbSettingPrinter.firstChild);
    }
    el.cmbSettingPrinter.value = current;
    updateSettingsPrinterMeta();
    el.settingsTestResult.textContent = "";
    el.settingsTestResult.className = "settings-test-result";
    el.settingsModal.classList.remove("hidden");
    el.cmbSettingPrinter.focus();
  }

  function closeSettingsModal() {
    el.settingsModal.classList.add("hidden");
  }

  async function testSettingsConnection() {
    const printer = el.cmbSettingPrinter.value.trim();
    if (!printer) {
      el.settingsTestResult.textContent = "Välj en skrivare först.";
      el.settingsTestResult.className = "settings-test-result error";
      return;
    }
    el.settingsTestResult.textContent = `Kontrollerar ${printer}...`;
    el.settingsTestResult.className = "settings-test-result";
    el.btnTestConn.disabled = true;
    try {
      const res = await fetch(`/api/status?printer=${encodeURIComponent(printer)}`);
      const data = await res.json();
      if (data.connected) {
        const portInfo = data.port ? ` på ${data.port}` : "";
        el.settingsTestResult.textContent = `✓ ${data.printer} är installerad och redo${portInfo} (${data.status})`;
        el.settingsTestResult.className = "settings-test-result ok";
      } else {
        el.settingsTestResult.textContent = `✕ Ej redo: ${data.error || "Skrivaren hittades inte"}`;
        el.settingsTestResult.className = "settings-test-result error";
      }
    } catch (err) {
      el.settingsTestResult.textContent = `✕ Fel: ${err.message}`;
      el.settingsTestResult.className = "settings-test-result error";
    } finally {
      el.btnTestConn.disabled = false;
    }
  }

  async function saveSettingsModal() {
    const printer = el.cmbSettingPrinter.value.trim();
    if (!printer) {
      el.settingsTestResult.textContent = "Skrivarnamn kan inte vara tomt.";
      el.settingsTestResult.className = "settings-test-result error";
      return;
    }
    state.config.PrinterName = printer;
    await saveConfigNow();
    await loadPrintersAndProfiles(printer);
    document.title = `Etikettskrivare – Phomemo D450BT (${printer})`;
    setStatus(`Inställningar sparade (${printer}).`, "ok");
    closeSettingsModal();
    checkPrinterStatus();
  }

  // =========================================================================
  // EVENT WIRING
  // =========================================================================
  // =========================================================================
  // STUDIO VIEW SWITCHER, ICON PICKER MODAL & MOBILE BOTTOM SHEET
  // =========================================================================
  let activeMobileSheet = null;
  let iconPickerMode = "add";

  function getIconThumbUrl(iconObj) {
    if (!iconObj) return "";
    if (iconObj.stickerSrc) return iconObj.stickerSrc;
    const A = window.LabelArtwork;
    if (!window.__iconThumbCache) window.__iconThumbCache = new Map();
    const cache = window.__iconThumbCache;
    if (cache.has(iconObj.id)) return cache.get(iconObj.id);
    const c = document.createElement("canvas");
    c.width = 120; c.height = 120;
    const cctx = c.getContext("2d");
    cctx.fillStyle = "#ffffff";
    cctx.fillRect(0, 0, 120, 120);
    if (A) A.drawIcon(cctx, iconObj.id, 10, 10, 100, "#000000");
    const url = c.toDataURL("image/png");
    cache.set(iconObj.id, url);
    return url;
  }

  function syncStudioBodyClass() {
    const inStudio = (state.mode === "Templates" || state.mode === "LongLabel") && el.panelTemplates && el.panelTemplates.dataset.view === "studio";
    document.body.classList.toggle("studio-active", Boolean(inStudio));
  }

  function closeMobileSheet() {
    activeMobileSheet = null;
    const sheet = document.getElementById("studioSheet");
    const backdrop = document.getElementById("studioSheetBackdrop");
    const body = document.getElementById("studioSheetBody");
    const pane = document.getElementById("studioInspectorPane");
    const drawer = document.getElementById("tplLayersDrawer");
    if (el.tplInspector && pane && el.tplInspector.parentElement !== pane) {
      pane.appendChild(el.tplInspector);
    }
    if (el.tplLayerChips && drawer && el.tplLayerChips.parentElement !== drawer) {
      drawer.appendChild(el.tplLayerChips);
    }
    if (body) body.innerHTML = "";
    if (sheet) sheet.classList.add("hidden");
    if (backdrop) backdrop.classList.add("hidden");
    ["btnMobAdd", "btnMobStyle", "btnMobLayers"].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.classList.remove("active");
    });
  }

  function openMobileSheet(kind) {
    if (activeMobileSheet === kind) {
      closeMobileSheet();
      return;
    }
    closeMobileSheet();
    const sheet = document.getElementById("studioSheet");
    const backdrop = document.getElementById("studioSheetBackdrop");
    const titleEl = document.getElementById("studioSheetTitle");
    const body = document.getElementById("studioSheetBody");
    if (!sheet || !body) return;

    activeMobileSheet = kind;
    body.innerHTML = "";
    if (kind === "style") {
      if (titleEl) titleEl.textContent = "Stil & egenskaper";
      if (el.tplInspector) body.appendChild(el.tplInspector);
      const b = document.getElementById("btnMobStyle");
      if (b) b.classList.add("active");
    } else if (kind === "layers") {
      if (titleEl) titleEl.textContent = "Objekt på etiketten (Lager)";
      if (el.tplLayerChips) body.appendChild(el.tplLayerChips);
      const b = document.getElementById("btnMobLayers");
      if (b) b.classList.add("active");
    } else if (kind === "add") {
      if (titleEl) titleEl.textContent = "Lägg till objekt";
      const grid = document.createElement("div");
      grid.className = "mob-add-grid";
      const tiles = [
        ["T", "Text", () => { closeMobileSheet(); el.btnEdAddText && el.btnEdAddText.click(); openMobileSheet("style"); }],
        ["★", "Ikon", () => { closeMobileSheet(); openIconPicker("add"); }],
        ["🖼", "Bild", () => { closeMobileSheet(); el.btnEdAddImg && el.btnEdAddImg.click(); }],
        ["📋", "Klistra in", () => { closeMobileSheet(); el.btnEdPasteImg && el.btnEdPasteImg.click(); }],
        ...(isLongStudio() ? [["📄", "PDF", () => { closeMobileSheet(); el.btnEdAddPdf && el.btnEdAddPdf.click(); }]] : []),
        ["▦", "QR-kod", () => { closeMobileSheet(); el.btnEdAddQr && el.btnEdAddQr.click(); openMobileSheet("style"); }],
        ["▢", "Ram", () => { closeMobileSheet(); el.btnEdAddFrame && el.btnEdAddFrame.click(); openMobileSheet("style"); }]
      ];
      for (const [ic, lbl, fn] of tiles) {
        const t = document.createElement("button");
        t.type = "button";
        t.className = "mob-add-tile";
        t.innerHTML = `<span>${ic}</span><span>${lbl}</span>`;
        t.addEventListener("click", fn);
        grid.appendChild(t);
      }
      body.appendChild(grid);
      const b = document.getElementById("btnMobAdd");
      if (b) b.classList.add("active");
    }
    sheet.classList.remove("hidden");
    if (backdrop) backdrop.classList.remove("hidden");
  }

  function setTemplatesView(view) {
    if (!el.panelTemplates) return;
    el.panelTemplates.dataset.view = view;
    if (isLongStudio()) longStudioView = view;
    else standardStudioView = view;
    closeMobileSheet();
    syncStudioBodyClass();
    if (view === "studio") {
      if (isLongStudio()) applyLongZoom();
      const ed = ensureTemplateEditor();
      if (ed) requestAnimationFrame(() => ed.render());
      if (window.innerWidth <= 780) window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      renderTemplateGallery();
    }
  }

  function closeIconPicker() {
    const modal = document.getElementById("iconPickerModal");
    if (modal) modal.classList.add("hidden");
  }

  function openIconPicker(mode = "add") {
    const A = window.LabelArtwork;
    const modal = document.getElementById("iconPickerModal");
    const searchInp = document.getElementById("iconPickerSearch");
    const catWrap = document.getElementById("iconPickerCats");
    const grid = document.getElementById("iconPickerGrid");
    const titleEl = document.getElementById("iconPickerTitle");
    if (!A || !modal || !grid) return;

    iconPickerMode = mode;
    const allIcons = A.ICONS.filter((ic) => ic.id !== "none");
    if (titleEl) {
      titleEl.textContent = mode === "replace"
        ? `Byt ikon eller illustration (${allIcons.length})`
        : `Lägg till ikon eller illustration (${allIcons.length})`;
    }

    const cats = ["Alla", ...(A.ICON_CATEGORIES || Array.from(new Set(allIcons.map((i) => i.group))))];
    if (!window.__iconPickerCat || !cats.includes(window.__iconPickerCat)) {
      window.__iconPickerCat = "Illustrationer";
    }
    if (searchInp) searchInp.value = window.__iconPickerQuery || "";

    const curSel = tplEditor ? tplEditor.getSelected() : null;
    const activeIconId = (mode === "replace" && curSel && curSel.type === "icon") ? curSel.iconId : null;

    const renderGrid = () => {
      if (catWrap) {
        catWrap.innerHTML = "";
        for (const cat of cats) {
          const p = document.createElement("button");
          p.type = "button";
          p.className = `icon-cat-pill${window.__iconPickerCat === cat ? " active" : ""}`;
          p.textContent = cat;
          p.addEventListener("click", () => {
            window.__iconPickerCat = cat;
            renderGrid();
          });
          catWrap.appendChild(p);
        }
      }
      const q = (window.__iconPickerQuery || "").trim().toLowerCase();
      const filtered = allIcons.filter((ic) => {
        if (window.__iconPickerCat !== "Alla" && ic.group !== window.__iconPickerCat && ic.extraGroup !== window.__iconPickerCat) return false;
        if (!q) return true;
        const hay = `${ic.label} ${ic.group} ${ic.extraGroup || ""} ${ic.tags || ""} ${ic.id}`.toLowerCase();
        return hay.includes(q);
      });
      grid.innerHTML = "";
      if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.style.gridColumn = "1 / -1";
        empty.style.padding = "16px";
        empty.style.textAlign = "center";
        empty.style.fontSize = "13px";
        empty.style.color = "var(--text-muted)";
        empty.textContent = "Inga ikoner matchade sökningen.";
        grid.appendChild(empty);
        return;
      }
      for (const ic of filtered) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = `icon-cell${activeIconId === ic.id ? " active" : ""}`;
        const cleanName = ic.label.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "").trim() || ic.label;
        cell.title = `${cleanName} (${ic.extraGroup || ic.group})`;
        const img = document.createElement("img");
        img.src = getIconThumbUrl(ic);
        img.loading = "lazy";
        img.alt = cleanName;
        const sp = document.createElement("span");
        sp.textContent = cleanName;
        cell.appendChild(img);
        cell.appendChild(sp);
        cell.addEventListener("click", () => {
          const ed = ensureTemplateEditor();
          if (ed) {
            if (iconPickerMode === "replace" && ed.getSelected() && ed.getSelected().type === "icon") {
              ed.updateSelected({ iconId: ic.id }, true);
            } else {
              const sw = getStudioW();
              const sh = getStudioH();
              const s = Math.round(Math.min(sw, sh) * 0.34);
              ed.addObject({
                type: "icon",
                x: Math.round((sw - s) / 2),
                y: Math.round((sh - s) / 2),
                w: s,
                h: s,
                iconId: ic.id,
                color: "#000000"
              });
            }
          }
          closeIconPicker();
        });
        grid.appendChild(cell);
      }
    };

    if (searchInp) {
      searchInp.oninput = () => {
        window.__iconPickerQuery = searchInp.value;
        if (searchInp.value.trim()) window.__iconPickerCat = "Alla";
        renderGrid();
      };
    }

    renderGrid();
    modal.classList.remove("hidden");
    if (searchInp && window.innerWidth > 780) searchInp.focus();
  }

  function openBlankLabelInStudio() {
    const ed = ensureTemplateEditor();
    if (!ed) return;
    if (isLongStudio()) {
      const sw = getStudioW();
      const sh = getStudioH();
      longActiveTitle = "Tom etikett (105 × 220 mm)";
      if (el.tplActiveName) el.tplActiveName.textContent = longActiveTitle;
      ed.loadScene({ baseW: sw, baseH: sh, objects: [] }, true);
      savedLongScene = ed.getScene();
      longEditorInitialized = true;
      setTemplatesView("studio");
      return;
    }
    standardActiveTitle = "Tom etikett";
    if (el.tplActiveName) el.tplActiveName.textContent = standardActiveTitle;
    ed.loadScene({
      baseW: LABEL_W,
      baseH: LABEL_H,
      objects: [
        {
          id: `text_${Date.now()}`,
          type: "text",
          x: Math.round(LABEL_W * 0.15),
          y: Math.round(LABEL_H * 0.34),
          w: Math.round(LABEL_W * 0.70),
          h: Math.round(LABEL_H * 0.32),
          text: "Ny etikett",
          font: "Montserrat",
          fontSize: Math.max(28, Math.round(LABEL_H * 0.15)),
          bold: true,
          italic: false,
          underline: false,
          align: "center",
          inverted: false,
          color: "#000000"
        }
      ]
    }, true);
    savedStandardScene = ed.getScene();
    tplEditorInitialized = true;
    setTemplatesView("studio");
  }

  function wireEvents() {
    const reqAddr = debounce(updateAddressPreview, 45);
    const reqFreetext = debounce(updateFreetextPreview, 40);
    const reqImg = debounce(updateImagePreview, 25);

    // Tabs
    el.tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => switchMode(btn.dataset.mode));
    });

    // Header actions
    el.btnConnStatus.addEventListener("click", handleStatusPillClick);
    el.btnTheme.addEventListener("click", () => {
      applyTheme(state.config.Theme === "dark" ? "light" : "dark");
      saveConfigDebounced();
    });
    el.btnSettings.addEventListener("click", openSettingsModal);
    el.cmbSettingPrinter.addEventListener("change", updateSettingsPrinterMeta);
    el.btnCloseSettings.addEventListener("click", closeSettingsModal);
    el.btnCancelSettings.addEventListener("click", closeSettingsModal);
    el.btnTestConn.addEventListener("click", testSettingsConnection);
    el.btnSaveSettings.addEventListener("click", saveSettingsModal);

    // Label size bar
    // Mobil-toggle för Mått + Studio-navigering (Byt mall, Tom etikett, Skriv ut, Lager, Ikon-popup, Mobile Sheet)
    const btnToggleDims = document.getElementById("btnToggleDims");
    const sizeBar = document.getElementById("labelSizeBar");
    if (btnToggleDims && sizeBar) {
      btnToggleDims.addEventListener("click", () => {
        const open = sizeBar.classList.toggle("dims-open");
        btnToggleDims.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
    const btnTplBlank = document.getElementById("btnTplBlank");
    if (btnTplBlank) btnTplBlank.addEventListener("click", openBlankLabelInStudio);
    const btnTplBack = document.getElementById("btnTplBackToGallery");
    if (btnTplBack) btnTplBack.addEventListener("click", () => setTemplatesView("gallery"));
    const btnStudioPrint = document.getElementById("btnStudioPrint");
    if (btnStudioPrint) btnStudioPrint.addEventListener("click", handlePrint);

    const btnStudioLayers = document.getElementById("btnStudioLayers");
    const layersDrawer = document.getElementById("tplLayersDrawer");
    const btnCloseLayers = document.getElementById("btnCloseLayersDrawer");
    if (btnStudioLayers && layersDrawer) {
      btnStudioLayers.addEventListener("click", () => {
        const open = !layersDrawer.classList.toggle("hidden");
        btnStudioLayers.classList.toggle("active", open);
      });
    }
    if (btnCloseLayers && layersDrawer) {
      btnCloseLayers.addEventListener("click", () => {
        layersDrawer.classList.add("hidden");
        if (btnStudioLayers) btnStudioLayers.classList.remove("active");
      });
    }

    const iconModal = document.getElementById("iconPickerModal");
    const btnCloseIconModal = document.getElementById("btnCloseIconPicker");
    if (btnCloseIconModal) btnCloseIconModal.addEventListener("click", closeIconPicker);
    if (iconModal) {
      iconModal.addEventListener("click", (e) => { if (e.target === iconModal) closeIconPicker(); });
    }

    const btnMobAdd = document.getElementById("btnMobAdd");
    const btnMobStyle = document.getElementById("btnMobStyle");
    const btnMobLayers = document.getElementById("btnMobLayers");
    const btnMobDelete = document.getElementById("btnMobDelete");
    const btnCloseSheet = document.getElementById("btnCloseStudioSheet");
    const sheetBackdrop = document.getElementById("studioSheetBackdrop");
    if (btnMobAdd) btnMobAdd.addEventListener("click", () => openMobileSheet("add"));
    if (btnMobStyle) btnMobStyle.addEventListener("click", () => openMobileSheet("style"));
    if (btnMobLayers) btnMobLayers.addEventListener("click", () => openMobileSheet("layers"));
    if (btnMobDelete) btnMobDelete.addEventListener("click", () => { if (tplEditor) tplEditor.deleteSelected(); });
    if (btnCloseSheet) btnCloseSheet.addEventListener("click", closeMobileSheet);
    if (sheetBackdrop) sheetBackdrop.addEventListener("click", closeMobileSheet);
    window.addEventListener("resize", () => {
      if (window.innerWidth > 780 && activeMobileSheet) closeMobileSheet();
      if (isLongStudio() && state.longZoom === "fit") applyLongZoom();
    });

    if (el.numLongGap) {
      el.numLongGap.addEventListener("change", () => {
        const g = clamp(Math.round(parseFloat(el.numLongGap.value) * 10) / 10, 0, 20);
        state.longGapMm = Number.isFinite(g) ? g : 3;
        el.numLongGap.value = String(state.longGapMm);
        saveTemplateMeta();
      });
    }
    if (el.btnStudioZoomFit) {
      el.btnStudioZoomFit.addEventListener("click", () => {
        state.longZoom = "fit";
        applyLongZoom();
      });
    }
    if (el.btnStudioZoomIn) {
      el.btnStudioZoomIn.addEventListener("click", () => {
        const cur = state.longZoom === "fit" ? 35 : Number(state.longZoom);
        const steps = [25, 40, 55, 75, 100, 125, 150];
        const next = steps.find((s) => s > cur) || 150;
        state.longZoom = next;
        applyLongZoom();
      });
    }
    if (el.btnStudioZoomOut) {
      el.btnStudioZoomOut.addEventListener("click", () => {
        const cur = state.longZoom === "fit" ? 40 : Number(state.longZoom);
        const steps = [150, 125, 100, 75, 55, 40, 25];
        const next = steps.find((s) => s < cur) || 25;
        state.longZoom = next;
        applyLongZoom();
      });
    }

    el.cmbLabelSize.addEventListener("change", () => {
      const id = el.cmbLabelSize.value;
      if (id === "custom") {
        state.config.LabelPreset = "Egen storlek";
        el.numLabelWidth.focus();
        el.numLabelWidth.select();
        saveConfigDebounced();
        return;
      }
      const profile = state.profiles.find((p) => p.id === id);
      if (profile) {
        state.config.LabelPreset = profile.name;
        el.numLabelWidth.value = String(profile.widthMm);
        el.numLabelHeight.value = String(profile.heightMm);
        el.numLabelGap.value = String(profile.gapMm);
        applyLabelDimensions(profile.widthMm, profile.heightMm, profile.gapMm);
        updateActivePreview();
        saveConfigDebounced();
      }
    });

    const onCustomDimChange = () => {
      const w = clamp(Math.round(parseFloat(el.numLabelWidth.value) * 10) / 10 || 104, 15, 108);
      const h = clamp(Math.round(parseFloat(el.numLabelHeight.value) * 10) / 10 || 54, 10, 381);
      const g = clamp(Math.round(parseFloat(el.numLabelGap.value) * 10) / 10, 0, 20);
      const safeG = Number.isFinite(g) ? g : 4;
      state.config.LabelPreset = "Egen storlek";
      applyLabelDimensions(w, h, safeG);
      syncLabelSizeDropdown();
      updateActivePreview();
      saveConfigDebounced();
    };
    [el.numLabelWidth, el.numLabelHeight, el.numLabelGap].forEach((inp) => {
      inp.addEventListener("change", onCustomDimChange);
    });
    el.settingsModal.addEventListener("click", (e) => {
      if (e.target === el.settingsModal) closeSettingsModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!el.settingsModal.classList.contains("hidden")) closeSettingsModal();
        if (!el.zoomModal.classList.contains("hidden")) closeZoomModal();
      }
    });

    // Klick-förstoring på förhandsvisningarna
    let suppressNextImgZoom = false;
    el.canvasAddress.parentElement.addEventListener("click", () => openZoomModal("Address", "Adressetikett"));
    el.canvasFreetext.parentElement.addEventListener("click", () => openZoomModal("Freetext", "Fritext"));
    if (el.btnTplZoom) {
      el.btnTplZoom.addEventListener("click", () => {
        const ed = ensureTemplateEditor();
        if (!ed) return;
        const sw = getStudioW();
        const sh = getStudioH();
        const off = document.createElement("canvas");
        off.width = sw;
        off.height = sh;
        ed.renderClean(off, false);
        const sizeTxt = isLongStudio()
          ? "105 × 220 mm"
          : `${formatMm(state.config.LabelWidthMm || 104)} × ${formatMm(state.config.LabelHeightMm || 54)} mm`;
        openZoomModal("Templates", isLongStudio() ? "Lång etikett (utan markeringar)" : "Mall (utan markeringar)", off, sizeTxt);
      });
    }
    if (el.txtTplSearch) {
      el.txtTplSearch.addEventListener("input", () => {
        if (isLongStudio()) state.longSearch = el.txtTplSearch.value;
        else state.tplSearch = el.txtTplSearch.value;
        renderTemplateGallery();
      });
    }
    if (el.btnTplSaveMine) {
      el.btnTplSaveMine.addEventListener("click", handleSaveCustomTemplate);
    }

    // Fria redigerarknappar (+ Text, + Bild, + Ikon, + QR, + Ram, Ångra)
    if (el.btnEdAddText) {
      el.btnEdAddText.addEventListener("click", () => {
        const ed = ensureTemplateEditor();
        if (!ed) return;
        const sw = getStudioW();
        const sh = getStudioH();
        const fs = isLongStudio() ? 56 : Math.max(24, Math.round(sh * 0.12));
        const th = isLongStudio() ? 140 : Math.round(sh * 0.24);
        ed.addObject({
          type: "text",
          x: Math.round(sw * 0.12),
          y: Math.round((sh - th) / 2),
          w: Math.round(sw * 0.76),
          h: th,
          text: "Ny text",
          font: "Arial",
          fontSize: fs,
          bold: true,
          italic: false,
          underline: false,
          align: "center",
          inverted: false,
          color: "#000000"
        });
      });
    }
    if (el.btnEdAddIcon) {
      el.btnEdAddIcon.addEventListener("click", () => openIconPicker("add"));
    }
    if (el.btnEdAddQr) {
      el.btnEdAddQr.addEventListener("click", () => {
        const ed = ensureTemplateEditor();
        if (!ed) return;
        const sw = getStudioW();
        const sh = getStudioH();
        const s = Math.round(Math.min(sw, sh) * 0.42);
        ed.addObject({
          type: "qr",
          x: Math.round((sw - s) / 2),
          y: Math.round((sh - s) / 2),
          w: s,
          h: s,
          text: "https://etikettskrivare-d450bt.vercel.app"
        });
      });
    }
    if (el.btnEdAddFrame) {
      el.btnEdAddFrame.addEventListener("click", () => {
        const ed = ensureTemplateEditor();
        if (!ed) return;
        const existing = ed.findByType("frame");
        if (existing) {
          ed.selectById(existing.id);
          return;
        }
        ed.addObject({
          type: "frame",
          x: 0,
          y: 0,
          w: getStudioW(),
          h: getStudioH(),
          frameId: "rounded",
          thickness: isLongStudio() ? 1.3 : 1,
          margin: isLongStudio() ? 16 : 0
        });
      });
    }
    const isTemplateStudioActive = () =>
      (state.mode === "Templates" || state.mode === "LongLabel") &&
      el.panelTemplates &&
      el.panelTemplates.dataset.view === "studio";

    const insertImageIntoTemplate = async (blobOrFile, sourceLabel = "Urklipp", opts = {}) => {
      if (!blobOrFile || !window.LabelEditor) return;
      try {
        const maxDim = opts.maxDim || (isLongStudio() ? 1800 : 1000);
        const { dataUrl, width, height } = await window.LabelEditor.compressImageToDataUrl(blobOrFile, maxDim);
        const ed = ensureTemplateEditor();
        if (!ed) return;
        const sw = getStudioW();
        const sh = getStudioH();
        if (opts.replaceWholeLabel) {
          const cleanName = String(sourceLabel || "PDF-etikett").replace(/\.pdf$/i, "");
          if (isLongStudio()) longActiveTitle = cleanName;
          else standardActiveTitle = cleanName;
          if (el.tplActiveName) el.tplActiveName.textContent = cleanName;
          ed.loadScene({ baseW: sw, baseH: sh, objects: [] }, true);
          if (isLongStudio()) longEditorInitialized = true;
          else tplEditorInitialized = true;
          setTemplatesView("studio");
        }
        const sel = (opts.forceNew || opts.replaceWholeLabel) ? null : ed.getSelected();
        if (sel && (sel.type === "image" || sel.type === "icon")) {
          const boxW = Math.max(48, sel.w);
          const boxH = Math.max(48, sel.h);
          const ratio = Math.min(boxW / width, boxH / height);
          const dw = Math.max(36, Math.round(width * ratio));
          const dh = Math.max(36, Math.round(height * ratio));
          const cx = sel.x + sel.w / 2;
          const cy = sel.y + sel.h / 2;
          const nx = Math.round(clamp(cx - dw / 2, 0, Math.max(0, sw - dw)));
          const ny = Math.round(clamp(cy - dh / 2, 0, Math.max(0, sh - dh)));
          if (sel.type === "image") {
            ed.updateSelected({ dataUrl, x: nx, y: ny, w: dw, h: dh, rotation: 0, flipX: false }, true);
          } else {
            ed.updateSelected({
              type: "image",
              iconId: undefined,
              color: undefined,
              dataUrl,
              x: nx,
              y: ny,
              w: dw,
              h: dh,
              algo: opts.algo || "Atkinson",
              cellSize: 1,
              contrast: 100,
              brightness: 0,
              invert: false,
              thermalComp: true,
              rotation: 0,
              flipX: false
            }, true);
          }
          setStatus(`Ersatte markerat objekt med bild (${sourceLabel}).`, "ok");
        } else {
          const fillW = opts.fillFactor ? sw * opts.fillFactor : (isLongStudio() ? sw * 0.86 : sw * 0.45);
          const fillH = opts.fillFactor ? sh * opts.fillFactor : (isLongStudio() ? sh * 0.78 : sh * 0.70);
          const ratio = Math.min(fillW / width, fillH / height);
          const dw = Math.max(48, Math.round(width * ratio));
          const dh = Math.max(48, Math.round(height * ratio));
          ed.addObject({
            type: "image",
            x: Math.round((sw - dw) / 2),
            y: Math.round((sh - dh) / 2),
            w: dw,
            h: dh,
            dataUrl,
            algo: opts.algo || "Atkinson",
            cellSize: 1,
            contrast: 100,
            brightness: 0,
            invert: false,
            thermalComp: true,
            rotation: 0,
            flipX: false
          });
          setStatus(`Lade till bild (${sourceLabel}) på etiketten.`, "ok");
        }
      } catch (err) {
        setStatus(`Bildfel: ${err.message}`, "error");
      }
    };

    // Lazy-laddad PDF-import (pdf.js) med sidväljare för flersidiga PDF:er
    let pdfJsPromise = null;
    const ensurePdfJs = () => {
      if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
      if (pdfJsPromise) return pdfJsPromise;
      pdfJsPromise = new Promise((resolve, reject) => {
        const sc = document.createElement("script");
        sc.src = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js";
        sc.onload = () => {
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
              "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
            resolve(window.pdfjsLib);
          } else {
            reject(new Error("pdf.js laddades inte korrekt."));
          }
        };
        sc.onerror = () => {
          pdfJsPromise = null;
          reject(new Error("Kunde inte ladda PDF-motorn (kräver internetanslutning)."));
        };
        document.head.appendChild(sc);
      });
      return pdfJsPromise;
    };

    const renderPdfPageToCanvas = async (pdfDoc, pageNum, targetCanvas, maxDim = 1600) => {
      const page = await pdfDoc.getPage(pageNum);
      const vp1 = page.getViewport({ scale: 1 });
      const scale = Math.min(3.5, maxDim / Math.max(vp1.width, vp1.height));
      const vp = page.getViewport({ scale });
      targetCanvas.width = Math.max(1, Math.round(vp.width));
      targetCanvas.height = Math.max(1, Math.round(vp.height));
      const ctx = targetCanvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
    };

    const autoTrimCanvas = (srcCanvas) => {
      const w = srcCanvas.width;
      const h = srcCanvas.height;
      const ctx = srcCanvas.getContext("2d", { willReadFrequently: true });
      const data = ctx.getImageData(0, 0, w, h).data;
      let minX = w, minY = h, maxX = -1, maxY = -1;
      for (let y = 0; y < h; y++) {
        const rowOff = y * w * 4;
        for (let x = 0; x < w; x++) {
          const p = rowOff + (x << 2);
          const luma = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
          if (luma < 245) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX <= minX || maxY <= minY) return srcCanvas;
      const cw = maxX - minX + 1;
      const ch = maxY - minY + 1;
      const pad = Math.max(8, Math.round(Math.max(cw, ch) * 0.015));
      const sx = Math.max(0, minX - pad);
      const sy = Math.max(0, minY - pad);
      const ex = Math.min(w, maxX + 1 + pad);
      const ey = Math.min(h, maxY + 1 + pad);
      const tw = Math.max(1, ex - sx);
      const th = Math.max(1, ey - sy);
      const out = document.createElement("canvas");
      out.width = tw;
      out.height = th;
      const octx = out.getContext("2d");
      octx.fillStyle = "#ffffff";
      octx.fillRect(0, 0, tw, th);
      octx.drawImage(srcCanvas, sx, sy, tw, th, 0, 0, tw, th);
      return out;
    };

    const rotateCanvas90CW = (srcCanvas) => {
      const out = document.createElement("canvas");
      out.width = srcCanvas.height;
      out.height = srcCanvas.width;
      const ctx = out.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.translate(out.width / 2, out.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(srcCanvas, -srcCanvas.width / 2, -srcCanvas.height / 2);
      return out;
    };

    const preparePdfCanvasForLabel = (rawCanvas, { autoTrim = true, autoRotate = true } = {}) => {
      let c = autoTrim ? autoTrimCanvas(rawCanvas) : rawCanvas;
      let rotated = false;
      if (autoRotate) {
        const sw = getStudioW();
        const sh = getStudioH();
        const scale0 = Math.min(sw / Math.max(1, c.width), sh / Math.max(1, c.height));
        const scale90 = Math.min(sw / Math.max(1, c.height), sh / Math.max(1, c.width));
        if (scale90 > scale0 * 1.05) {
          c = rotateCanvas90CW(c);
          rotated = true;
        }
      }
      return { canvas: c, rotated };
    };

    let activePdfDoc = null;
    let activePdfName = "";
    let activePdfPage = 1;
    let pdfReplaceWholeLabel = false;
    const pdfModal = document.getElementById("pdfPickerModal");
    const pdfPreviewCanvas = document.getElementById("canvasPdfPreview");
    const lblPdfPageInfo = document.getElementById("lblPdfPageInfo");
    const btnPdfPrev = document.getElementById("btnPdfPrev");
    const btnPdfNext = document.getElementById("btnPdfNext");
    const btnClosePdfPicker = document.getElementById("btnClosePdfPicker");
    const btnCancelPdfPicker = document.getElementById("btnCancelPdfPicker");
    const btnConfirmPdfImport = document.getElementById("btnConfirmPdfImport");
    const chkPdfAutoTrim = document.getElementById("chkPdfAutoTrim");
    const chkPdfAutoRotate = document.getElementById("chkPdfAutoRotate");

    const closePdfModal = () => {
      if (pdfModal) pdfModal.classList.add("hidden");
      activePdfDoc = null;
    };

    const updatePdfModalPreview = async () => {
      if (!activePdfDoc || !pdfPreviewCanvas) return;
      if (lblPdfPageInfo) lblPdfPageInfo.textContent = `Sida ${activePdfPage} av ${activePdfDoc.numPages}`;
      if (btnPdfPrev) btnPdfPrev.disabled = activePdfPage <= 1;
      if (btnPdfNext) btnPdfNext.disabled = activePdfPage >= activePdfDoc.numPages;
      const raw = document.createElement("canvas");
      await renderPdfPageToCanvas(activePdfDoc, activePdfPage, raw, 720);
      const { canvas: fitted } = preparePdfCanvasForLabel(raw, {
        autoTrim: chkPdfAutoTrim ? chkPdfAutoTrim.checked : true,
        autoRotate: chkPdfAutoRotate ? chkPdfAutoRotate.checked : true
      });
      pdfPreviewCanvas.width = fitted.width;
      pdfPreviewCanvas.height = fitted.height;
      const pctx = pdfPreviewCanvas.getContext("2d");
      pctx.fillStyle = "#ffffff";
      pctx.fillRect(0, 0, fitted.width, fitted.height);
      pctx.drawImage(fitted, 0, 0);
    };

    const importPdfPage = async (pdfDoc, pageNum, fileName, replaceWhole = false) => {
      setStatus(`Anpassar PDF-sida ${pageNum} till etiketten...`, "warn");
      const raw = document.createElement("canvas");
      // Hög grundupplösning (2200 px) så även en liten fraktsedel på A4 blir knivskarp efter auto-beskärning
      await renderPdfPageToCanvas(pdfDoc, pageNum, raw, 2200);
      const autoTrim = chkPdfAutoTrim ? chkPdfAutoTrim.checked : true;
      const autoRotate = chkPdfAutoRotate ? chkPdfAutoRotate.checked : true;
      const { canvas: fitted, rotated } = preparePdfCanvasForLabel(raw, { autoTrim, autoRotate });
      const blob = await new Promise((res) => fitted.toBlob(res, "image/png"));
      if (!blob) throw new Error("Kunde inte konvertera PDF-sidan till bild.");
      await insertImageIntoTemplate(blob, `${fileName} (sida ${pageNum})`, {
        forceNew: true,
        replaceWholeLabel: replaceWhole,
        fillFactor: 0.98,
        maxDim: 1800,
        algo: "Threshold"
      });
      const notes = [];
      if (autoTrim) notes.push("beskuren");
      if (rotated) notes.push("roterad 90°");
      setStatus(`PDF-sida ${pageNum} importerad (${notes.length ? notes.join(", ") + ", " : ""}anpassad till 105 × 220 mm).`, "ok");
    };

    if (chkPdfAutoTrim) chkPdfAutoTrim.addEventListener("change", () => updatePdfModalPreview());
    if (chkPdfAutoRotate) chkPdfAutoRotate.addEventListener("change", () => updatePdfModalPreview());
    if (btnClosePdfPicker) btnClosePdfPicker.addEventListener("click", closePdfModal);
    if (btnCancelPdfPicker) btnCancelPdfPicker.addEventListener("click", closePdfModal);
    if (pdfModal) pdfModal.addEventListener("click", (e) => { if (e.target === pdfModal) closePdfModal(); });
    if (btnPdfPrev) {
      btnPdfPrev.addEventListener("click", () => {
        if (activePdfDoc && activePdfPage > 1) { activePdfPage--; updatePdfModalPreview(); }
      });
    }
    if (btnPdfNext) {
      btnPdfNext.addEventListener("click", () => {
        if (activePdfDoc && activePdfPage < activePdfDoc.numPages) { activePdfPage++; updatePdfModalPreview(); }
      });
    }
    if (btnConfirmPdfImport) {
      btnConfirmPdfImport.addEventListener("click", async () => {
        if (!activePdfDoc) return;
        const doc = activePdfDoc;
        const pg = activePdfPage;
        const name = activePdfName;
        const replaceWhole = pdfReplaceWholeLabel;
        closePdfModal();
        try {
          await importPdfPage(doc, pg, name, replaceWhole);
        } catch (err) {
          setStatus(`PDF-fel: ${err.message}`, "error");
        }
      });
    }

    const btnTplImportPdf = document.getElementById("btnTplImportPdf");
    if (btnTplImportPdf && el.fileTplPdf) {
      btnTplImportPdf.addEventListener("click", () => {
        pdfReplaceWholeLabel = true;
        el.fileTplPdf.click();
      });
    }
    if (el.btnEdAddPdf && el.fileTplPdf) {
      el.btnEdAddPdf.addEventListener("click", () => {
        pdfReplaceWholeLabel = false;
        el.fileTplPdf.click();
      });
      el.fileTplPdf.addEventListener("change", async () => {
        const file = el.fileTplPdf.files && el.fileTplPdf.files[0];
        el.fileTplPdf.value = "";
        if (!file) return;
        try {
          setStatus("Laddar PDF-motor...", "warn");
          const pdfjsLib = await ensurePdfJs();
          const buf = await file.arrayBuffer();
          const pdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
          if (pdfDoc.numPages <= 1) {
            await importPdfPage(pdfDoc, 1, file.name, pdfReplaceWholeLabel);
          } else {
            activePdfDoc = pdfDoc;
            activePdfName = file.name;
            activePdfPage = 1;
            if (pdfModal) pdfModal.classList.remove("hidden");
            await updatePdfModalPreview();
            setStatus(`Välj sida ur "${file.name}" (${pdfDoc.numPages} sidor).`, "ok");
          }
        } catch (err) {
          setStatus(`PDF-fel: ${err.message}`, "error");
        }
      });
    }

    if (el.btnEdAddImg && el.fileTplImage) {
      el.btnEdAddImg.addEventListener("click", () => el.fileTplImage.click());
      el.fileTplImage.addEventListener("change", async () => {
        const file = el.fileTplImage.files && el.fileTplImage.files[0];
        el.fileTplImage.value = "";
        if (!file) return;
        await insertImageIntoTemplate(file, file.name);
      });
    }
    if (el.btnEdPasteImg) {
      el.btnEdPasteImg.addEventListener("click", async () => {
        if (!navigator.clipboard || !navigator.clipboard.read) {
          setStatus("Använd Ctrl+V för att klistra in en bild från urklipp.", "warn");
          return;
        }
        try {
          const items = await navigator.clipboard.read();
          for (const item of items) {
            const imgType = item.types.find((t) => t.startsWith("image/"));
            if (imgType) {
              const blob = await item.getType(imgType);
              await insertImageIntoTemplate(blob, "Urklipp");
              return;
            }
          }
          setStatus("Det finns ingen bild i urklipp.", "error");
        } catch {
          setStatus("Kunde inte läsa urklipp via knapp — tryck Ctrl+V direkt i fönstret.", "warn");
        }
      });
    }
    if (el.btnEdUndo) {
      el.btnEdUndo.addEventListener("click", () => {
        if (tplEditor) tplEditor.undo();
      });
    }

    // Tangentbordsgenvägar i Mallar- & Lång etikett-redigeraren (Ctrl+Z, Ctrl+D, Delete, piltangenter)
    document.addEventListener("keydown", (e) => {
      if ((state.mode !== "Templates" && state.mode !== "LongLabel") || !tplEditor) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        tplEditor.undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        tplEditor.duplicateSelected();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        tplEditor.deleteSelected();
      } else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        tplEditor.nudgeSelected(dx, dy);
      }
    });

    // Portrait controls
    if (el.txtGeminiKey) {
      el.txtGeminiKey.addEventListener("input", () => window.PocketPortrait.setApiKey(el.txtGeminiKey.value));
      el.txtGeminiKey.addEventListener("change", () => window.PocketPortrait.setApiKey(el.txtGeminiKey.value));
    }
    if (el.btnToggleKey && el.txtGeminiKey) {
      el.btnToggleKey.addEventListener("click", () => {
        el.txtGeminiKey.type = el.txtGeminiKey.type === "password" ? "text" : "password";
      });
    }
    if (el.btnPortraitCamera && el.filePortraitCamera) {
      el.btnPortraitCamera.addEventListener("click", () => el.filePortraitCamera.click());
      el.filePortraitCamera.addEventListener("change", () => {
        const f = el.filePortraitCamera.files && el.filePortraitCamera.files[0];
        if (f) loadPortraitSourceBlob(f, "Kamera");
      });
    }
    if (el.btnPortraitFile && el.filePortraitFile) {
      el.btnPortraitFile.addEventListener("click", () => el.filePortraitFile.click());
      el.filePortraitFile.addEventListener("change", () => {
        const f = el.filePortraitFile.files && el.filePortraitFile.files[0];
        if (f) loadPortraitSourceBlob(f, f.name);
      });
    }
    if (el.btnAddPortraitStyle) {
      el.btnAddPortraitStyle.addEventListener("click", handleAddCustomPortraitStyle);
    }
    if (el.btnStylizePortrait) {
      el.btnStylizePortrait.addEventListener("click", handleStylizePortrait);
    }
    if (el.portraitPreviewFrame) {
      el.portraitPreviewFrame.addEventListener("click", () => {
        if (state.portraitStylizedImg || state.portraitSourceImg) openZoomModal("Portrait", "Porträtt");
      });
    }
    el.portraitFitButtons.forEach((b) => {
      b.addEventListener("click", () => {
        state.portraitFit = b.dataset.pfit;
        updatePortraitPreview();
      });
    });
    if (el.btnPortraitRotL) {
      el.btnPortraitRotL.addEventListener("click", () => {
        state.portraitRotation = (state.portraitRotation + 270) % 360;
        updatePortraitPreview();
      });
    }
    if (el.btnPortraitRotR) {
      el.btnPortraitRotR.addEventListener("click", () => {
        state.portraitRotation = (state.portraitRotation + 90) % 360;
        updatePortraitPreview();
      });
    }
    [el.chkPortraitStretch, el.chkPortraitThermal].forEach((c) => {
      if (c) c.addEventListener("change", updatePortraitPreview);
    });
    el.imgPreviewFrame.addEventListener("click", () => {
      if (suppressNextImgZoom) {
        suppressNextImgZoom = false;
        return;
      }
      openZoomModal("Image", "Bild");
    });

    // Dra bilden fritt i förhandsvisningen + zooma med mushjulet
    let panDrag = null;
    let panRaf = 0;
    el.imgPreviewFrame.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !state.originalImage || state.imgFit === "stretch") return;

      const rect = el.imgPreviewFrame.getBoundingClientRect();
      panDrag = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startOffsetX: state.imgOffsetX,
        startOffsetY: state.imgOffsetY,
        scaleToLabel: LABEL_W / Math.max(1, rect.width),
        moved: false
      };
      el.imgPreviewFrame.setPointerCapture(e.pointerId);
      el.imgPreviewFrame.classList.add("is-dragging");
    });

    el.imgPreviewFrame.addEventListener("pointermove", (e) => {
      if (!panDrag || e.pointerId !== panDrag.pointerId) return;
      const dx = e.clientX - panDrag.startX;
      const dy = e.clientY - panDrag.startY;
      if (!panDrag.moved && Math.hypot(dx, dy) > 4) {
        panDrag.moved = true;
      }
      if (!panDrag.moved) return;

      state.imgOffsetX = Math.round(clamp(panDrag.startOffsetX + dx * panDrag.scaleToLabel, -LABEL_W, LABEL_W));
      state.imgOffsetY = Math.round(clamp(panDrag.startOffsetY + dy * panDrag.scaleToLabel, -LABEL_H, LABEL_H));

      if (!panRaf) {
        panRaf = requestAnimationFrame(() => {
          panRaf = 0;
          updateImagePreview();
        });
      }
    });

    const endPanDrag = (e) => {
      if (!panDrag || e.pointerId !== panDrag.pointerId) return;
      if (panDrag.moved) {
        suppressNextImgZoom = true;
      }
      panDrag = null;
      el.imgPreviewFrame.classList.remove("is-dragging");
      try { el.imgPreviewFrame.releasePointerCapture(e.pointerId); } catch {}
    };
    el.imgPreviewFrame.addEventListener("pointerup", endPanDrag);
    el.imgPreviewFrame.addEventListener("pointercancel", endPanDrag);

    el.imgPreviewFrame.addEventListener("wheel", (e) => {
      if (!state.originalImage) return;
      e.preventDefault();
      const maxZ = Math.max(250, getCoverZoomPercent(state.originalImage));
      const step = e.deltaY < 0 ? 5 : -5;
      state.imgFit = "custom";
      state.imgZoom = clamp(state.imgZoom + step, 50, maxZ);
      el.valZoom.textContent = `${state.imgZoom}%`;
      el.trkZoom.value = String(state.imgZoom);
      reqImg();
    }, { passive: false });

    el.btnCloseZoom.addEventListener("click", closeZoomModal);
    el.zoomModal.addEventListener("click", (e) => {
      if (e.target === el.zoomModal) closeZoomModal();
    });

    window.addEventListener("resize", debounce(() => {
      updateActivePreview();
    }, 100));

    // Address inputs (Enter hoppar till nästa fält)
    const addrInputs = [el.txtAddrName, el.txtAddrCo, el.txtAddrStreet, el.txtAddrCity, el.txtSender];
    addrInputs.forEach((inp, idx) => {
      inp.addEventListener("input", () => {
        reqAddr();
        if (inp === el.txtSender) saveConfigDebounced();
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addrInputs[(idx + 1) % addrInputs.length].focus();
        }
      });
    });

    populateFontSelect(el.cmbAddrFont);
    populateFontSelect(el.cmbFreetextFont);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        updateAddressPreview();
        updateFreetextPreview();
        if (tplEditor) tplEditor.render();
      });
    }

    [el.cmbAddrFont, el.numAddrSize, el.chkAddrBold, el.chkAddrAutoFit, el.chkAddrShowAvs].forEach((c) => {
      c.addEventListener("change", () => {
        updateAddressPreview();
        if (c === el.cmbAddrFont) ensureFontLoaded(el.cmbAddrFont.value, updateAddressPreview);
        saveConfigDebounced();
      });
    });

    // Freetext inputs
    el.txtFreetext.addEventListener("input", reqFreetext);
    el.txtFreetext.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.ctrlKey) {
        e.preventDefault();
        handlePrint();
      }
    });

    el.alignButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setFreetextAlign(btn.dataset.align);
        updateFreetextPreview();
        saveConfigDebounced();
      });
    });

    [el.cmbFreetextFont, el.numFreetextSize, el.chkFreetextBold, el.chkFreetextAutoFit, el.chkFreetextCenterV, el.chkFreetextBorder].forEach((c) => {
      c.addEventListener("change", () => {
        updateFreetextPreview();
        if (c === el.cmbFreetextFont) ensureFontLoaded(el.cmbFreetextFont.value, updateFreetextPreview);
        saveConfigDebounced();
      });
    });

    // Image controls
    if (el.btnCameraImg && el.fileCameraInput) {
      el.btnCameraImg.addEventListener("click", () => el.fileCameraInput.click());
      el.fileCameraInput.addEventListener("change", () => {
        const file = el.fileCameraInput.files && el.fileCameraInput.files[0];
        if (file) {
          loadImageFromBlob(file, `Kamera: ${file.name || "Foto"}`);
        }
      });
    }
    el.btnBrowseImg.addEventListener("click", () => el.fileImgInput.click());
    el.fileImgInput.addEventListener("change", () => {
      const file = el.fileImgInput.files && el.fileImgInput.files[0];
      if (file) {
        loadImageFromBlob(file, `Fil: ${file.name}`);
      }
    });

    el.btnPasteImg.addEventListener("click", async () => {
      if (!navigator.clipboard || !navigator.clipboard.read) {
        setStatus("Använd Ctrl+V för att klistra in en bild från urklipp.", "warn");
        return;
      }
      try {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imgType = item.types.find((t) => t.startsWith("image/"));
          if (imgType) {
            const blob = await item.getType(imgType);
            loadImageFromBlob(blob, "Urklipp inläst");
            return;
          }
        }
        setStatus("Det finns ingen bild i urklipp.", "error");
      } catch {
        setStatus("Kunde inte läsa urklipp via knapp — tryck Ctrl+V direkt i fönstret.", "warn");
      }
    });

    // Global Ctrl+V paste för bilder (klistrar in i Mallar Studio om man redigerar en mall, annars i Bild-fliken)
    window.addEventListener("paste", (e) => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const item of items) {
        if (item.type && item.type.startsWith("image/")) {
          const blob = item.getAsFile();
          if (blob) {
            e.preventDefault();
            if (isTemplateStudioActive()) {
              insertImageIntoTemplate(blob, "Urklipp");
            } else {
              if (state.mode !== "Image") switchMode("Image");
              loadImageFromBlob(blob, "Urklipp inläst");
            }
            return;
          }
        }
      }
    });

    // Full-window Drag & Drop (släpper direkt i Mallar Studio om man redigerar en mall, annars i Bild-fliken)
    let dragDepth = 0;
    window.addEventListener("dragenter", (e) => {
      e.preventDefault();
      dragDepth++;
      el.dropOverlay.classList.remove("hidden");
    });
    window.addEventListener("dragover", (e) => {
      e.preventDefault();
    });
    window.addEventListener("dragleave", (e) => {
      e.preventDefault();
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) el.dropOverlay.classList.add("hidden");
    });
    window.addEventListener("drop", (e) => {
      e.preventDefault();
      dragDepth = 0;
      el.dropOverlay.classList.add("hidden");
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) {
        if (isTemplateStudioActive()) {
          insertImageIntoTemplate(file, file.name);
        } else {
          switchMode("Image");
          loadImageFromBlob(file, `Släppt fil: ${file.name}`);
        }
      }
    });

    [el.cmbAlgo, el.chkInvert, el.chkThermalComp].forEach((c) => {
      if (c) c.addEventListener("change", updateImagePreview);
    });

    el.btnRotLeft.addEventListener("click", () => {
      state.imgRotation = (state.imgRotation + 270) % 360;
      state.imgOffsetX = 0;
      state.imgOffsetY = 0;
      if (state.imgFit === "cover" && state.originalImage) {
        state.imgZoom = getCoverZoomPercent(state.originalImage);
      }
      updateImagePreview();
    });

    el.btnRotRight.addEventListener("click", () => {
      state.imgRotation = (state.imgRotation + 90) % 360;
      state.imgOffsetX = 0;
      state.imgOffsetY = 0;
      if (state.imgFit === "cover" && state.originalImage) {
        state.imgZoom = getCoverZoomPercent(state.originalImage);
      }
      updateImagePreview();
    });

    el.btnResetPan.addEventListener("click", () => {
      state.imgOffsetX = 0;
      state.imgOffsetY = 0;
      updateImagePreview();
    });

    el.fitButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.fit;
        state.imgFit = mode;
        state.imgOffsetX = 0;
        state.imgOffsetY = 0;
        if (mode === "contain") {
          state.imgZoom = 100;
        } else if (mode === "cover") {
          state.imgZoom = getCoverZoomPercent(state.originalImage);
        }
        updateImagePreview();
      });
    });

    el.trkZoom.addEventListener("input", () => {
      state.imgFit = "custom";
      state.imgZoom = parseInt(el.trkZoom.value, 10) || 100;
      el.valZoom.textContent = `${state.imgZoom}%`;
      el.fitButtons.forEach((btn) => btn.classList.remove("active"));
      reqImg();
    });
    [el.trkCell, el.trkContrast, el.trkBright].forEach((s) => {
      s.addEventListener("input", () => {
        el.valCell.textContent = el.trkCell.value;
        el.valContrast.textContent = `${el.trkContrast.value}%`;
        el.valBright.textContent = el.trkBright.value;
        reqImg();
      });
    });

    // Common footer
    el.numDensity.addEventListener("change", saveConfigDebounced);
    el.btnPrint.addEventListener("click", handlePrint);
    el.btnFeed.addEventListener("click", handleFeed);
    el.btnClear.addEventListener("click", handleClear);

    // Snygg automatisk nedstängning av PowerShell-servern när fönstret stängs (endast PC USB-läge)
    if (window.PrintTransport && window.PrintTransport.isUsb) {
      window.addEventListener("pagehide", () => {
        if (navigator.sendBeacon) {
          navigator.sendBeacon("/api/closing", "");
        }
      });
    }
  }

  async function loadSharedImageIfPresent() {
    if (!location.search.includes("shared=1") || !("caches" in window)) return;
    try {
      const cache = await caches.open("d450bt-share-v1");
      const res = await cache.match("./shared-image");
      if (res) {
        const blob = await res.blob();
        const rawName = res.headers.get("X-Shared-Name");
        const name = rawName ? decodeURIComponent(rawName) : "Delad bild";
        await cache.delete("./shared-image");
        switchMode("Image");
        loadImageFromBlob(blob, `Delad: ${name}`);
      }
      history.replaceState(null, "", "./");
    } catch {
      // Ignorera om cache saknas
    }
  }

  // =========================================================================
  // INIT
  // =========================================================================
  async function init() {
    const isBle = Boolean(window.PrintTransport && window.PrintTransport.isBle);
    if (isBle) {
      document.body.classList.add("is-ble");
      window.PrintTransport.onConnectionChange(renderConnectionStatus);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      }
    }

    loadTemplateMeta();
    initPortraitUi();
    wireEvents();
    try {
      const cfg = await window.PrintTransport.loadConfig();
      applyConfigToUi(cfg);
    } catch {
      applyConfigToUi({});
      if (!isBle) {
        setStatus("Kunde inte läsa konfiguration från servern.", "error");
      }
    }
    await loadPrintersAndProfiles(state.config.PrinterName);
    syncLabelSizeDropdown();
    updateAddressPreview();
    checkPrinterStatus();
    await loadSharedImageIfPresent();
    if (!isBle) {
      el.txtAddrName.focus();
    }
  }

  init();
})();
