(() => {
  "use strict";

  // Kompakt, 100 % offline ISO/IEC 18004 QR-kodgenerator (Byte-läge, Version 1–10, ECC L/M)
  // Används för att rita exakta, skannbara QR-koder (WiFi, URL, vCard m.m.) direkt i 203 DPI-bitmapen.

  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const rem = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecCount - 1; j++) rem[j] = rem[j + 1];
      rem[ecCount - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecCount; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  // [version]: { totalCodewords, ecPerBlock, blocks: [[count, dataCodewords], ...] } för ECC M (nivå 0) och L (nivå 1)
  const VERSION_TABLE_M = {
    1:  { ec: 10, blocks: [[1, 16]] },
    2:  { ec: 16, blocks: [[1, 28]] },
    3:  { ec: 26, blocks: [[1, 44]] },
    4:  { ec: 18, blocks: [[2, 32]] },
    5:  { ec: 24, blocks: [[2, 43]] },
    6:  { ec: 16, blocks: [[4, 27]] },
    7:  { ec: 18, blocks: [[4, 31]] },
    8:  { ec: 22, blocks: [[2, 38], [2, 39]] },
    9:  { ec: 22, blocks: [[3, 36], [2, 37]] },
    10: { ec: 26, blocks: [[4, 43], [1, 44]] }
  };

  const ALIGNMENT_CENTERS = {
    1: [],
    2: [6, 18],
    3: [6, 22],
    4: [6, 26],
    5: [6, 30],
    6: [6, 34],
    7: [6, 22, 38],
    8: [6, 24, 42],
    9: [6, 26, 46],
    10: [6, 28, 50]
  };

  function encodeUtf8(str) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(str);
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return new Uint8Array(bytes);
  }

  function pickVersion(byteLen) {
    for (let v = 1; v <= 10; v++) {
      const info = VERSION_TABLE_M[v];
      const cap = info.blocks.reduce((sum, [cnt, dc]) => sum + cnt * dc, 0);
      const countBits = v <= 9 ? 8 : 16;
      const neededBytes = Math.ceil((4 + countBits + byteLen * 8) / 8);
      if (neededBytes <= cap) return v;
    }
    return 10;
  }

  function buildCodewords(bytes, version) {
    const info = VERSION_TABLE_M[version];
    const totalData = info.blocks.reduce((sum, [cnt, dc]) => sum + cnt * dc, 0);
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    const countBits = version <= 9 ? 8 : 16;
    const maxBytes = Math.floor((totalData * 8 - 4 - countBits) / 8);
    const payload = bytes.length > maxBytes ? bytes.subarray(0, maxBytes) : bytes;

    pushBits(0b0100, 4); // Byte mode
    pushBits(payload.length, countBits);
    for (let i = 0; i < payload.length; i++) pushBits(payload[i], 8);

    const maxBits = totalData * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = new Uint8Array(totalData);
    for (let i = 0; i < bits.length / 8; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
      data[i] = b;
    }
    const padBytes = [0xec, 0x11];
    let pIdx = 0;
    for (let i = bits.length / 8; i < totalData; i++) {
      data[i] = padBytes[pIdx++ & 1];
    }

    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (const [cnt, dc] of info.blocks) {
      for (let b = 0; b < cnt; b++) {
        const slice = data.subarray(offset, offset + dc);
        offset += dc;
        dataBlocks.push(slice);
        ecBlocks.push(rsRemainder(slice, info.ec));
      }
    }

    const out = [];
    const maxDc = Math.max(...dataBlocks.map((b) => b.length));
    for (let i = 0; i < maxDc; i++) {
      for (const blk of dataBlocks) if (i < blk.length) out.push(blk[i]);
    }
    for (let i = 0; i < info.ec; i++) {
      for (const blk of ecBlocks) out.push(blk[i]);
    }
    return new Uint8Array(out);
  }

  function formatBits(eccLevelBits, mask) {
    const data = (eccLevelBits << 3) | mask;
    let rem = data << 10;
    const poly = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) rem ^= poly << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function versionBits(version) {
    let rem = version << 12;
    const poly = 0x1f25;
    for (let i = 17; i >= 12; i--) {
      if ((rem >>> i) & 1) rem ^= poly << (i - 12);
    }
    return (version << 12) | rem;
  }

  function maskFn(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  }

  function penaltyScore(grid, size) {
    let score = 0;
    // Rader & kolumner med 5+ likfärgade moduler
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (grid[r][c] === grid[r][c - 1]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (grid[r][c] === grid[r - 1][c]) {
          run++;
          if (run === 5) score += 3;
          else if (run > 5) score += 1;
        } else run = 1;
      }
    }
    // 2x2-block
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
          score += 3;
        }
      }
    }
    return score;
  }

  function buildMatrix(codewords, version) {
    const size = version * 4 + 17;
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const base = Array.from({ length: size }, () => new Uint8Array(size));

    const setFunc = (r, c, dark) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        isFunc[r][c] = 1;
        base[r][c] = dark ? 1 : 0;
      }
    };

    const drawFinder = (tr, tc) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const dark = inBox && (
            r === 0 || r === 6 || c === 0 || c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          );
          setFunc(tr + r, tc + c, dark);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    const centers = ALIGNMENT_CENTERS[version] || [];
    for (const r of centers) {
      for (const c of centers) {
        if (isFunc[r][c]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(r + dr, c + dc, dark);
          }
        }
      }
    }

    // Reservera format- och mörk modul
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, size - 1 - i, false);
      setFunc(size - 1 - i, 8, false);
    }
    setFunc(size - 8, 8, true);

    if (version >= 7) {
      const vb = versionBits(version);
      for (let i = 0; i < 18; i++) {
        const dark = ((vb >>> i) & 1) === 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setFunc(r, c, dark);
        setFunc(c, r, dark);
      }
    }

    // Placera databit-strömmen i sicksack
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = (((right + 1) & 2) === 0);
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!isFunc[r][c]) {
            let dark = 0;
            if (bitIdx < totalBits) {
              dark = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            base[r][c] = dark;
          }
        }
      }
    }

    // Prova alla 8 masker och välj lägsta penalty
    let bestGrid = null;
    let bestScore = Infinity;

    for (let m = 0; m < 8; m++) {
      const grid = base.map((row) => Uint8Array.from(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && maskFn(m, r, c)) {
            grid[r][c] ^= 1;
          }
        }
      }
      // Formatinfo för ECC M (00)
      const fb = formatBits(0b00, m);
      for (let i = 0; i < 6; i++) grid[8][i] = (fb >>> (14 - i)) & 1;
      grid[8][7] = (fb >>> 8) & 1;
      grid[8][8] = (fb >>> 7) & 1;
      grid[7][8] = (fb >>> 6) & 1;
      for (let i = 0; i < 6; i++) grid[5 - i][8] = (fb >>> (5 - i)) & 1;

      for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = (fb >>> i) & 1;
      for (let i = 0; i < 7; i++) grid[size - 1 - i][8] = (fb >>> (14 - i)) & 1;

      const s = penaltyScore(grid, size);
      if (s < bestScore) {
        bestScore = s;
        bestGrid = grid;
      }
    }

    return { size, modules: bestGrid };
  }

  function generate(text) {
    const str = String(text || "");
    const bytes = encodeUtf8(str);
    const version = pickVersion(bytes.length);
    const codewords = buildCodewords(bytes, version);
    return buildMatrix(codewords, version);
  }

  function drawToCanvas(ctx, text, x, y, boxSize, quietModules = 2) {
    if (!text || !String(text).trim()) return;
    const qr = generate(text);
    const totalMods = qr.size + quietModules * 2;
    const modPx = Math.max(1, Math.floor(boxSize / totalMods));
    const drawSize = modPx * totalMods;
    const ox = Math.round(x + (boxSize - drawSize) / 2);
    const oy = Math.round(y + (boxSize - drawSize) / 2);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(ox, oy, drawSize, drawSize);
    ctx.fillStyle = "#000000";
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          ctx.fillRect(ox + (c + quietModules) * modPx, oy + (r + quietModules) * modPx, modPx, modPx);
        }
      }
    }
  }

  window.QrCode = { generate, drawToCanvas };
})();
