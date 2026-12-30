(() => {
  "use strict";

  const CP850_MAP = {
    "Å": 0x8f, "å": 0x86,
    "Ä": 0x8e, "ä": 0x84,
    "Ö": 0x99, "ö": 0x94,
    "É": 0x90, "é": 0x82,
    "Ü": 0x9a, "ü": 0x81,
    "Ø": 0x9d, "ø": 0x9b,
    "Æ": 0x92, "æ": 0x91,
    "ß": 0xe1, "°": 0xf8,
    "–": 0x2d, "—": 0x2d, "×": 0x78
  };

  function encodeCP850(str) {
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const code = str.charCodeAt(i);
      if (code < 0x80) {
        out[i] = code;
      } else if (CP850_MAP[ch] !== undefined) {
        out[i] = CP850_MAP[ch];
      } else {
        out[i] = 0x3f; // '?'
      }
    }
    return out;
  }

  function formatNumber(val) {
    const rounded = Math.round(Number(val) * 10) / 10;
    if (!Number.isFinite(rounded)) return "0";
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, "");
  }

  function buildFeedPacket({ labelWidthMm = 104, labelHeightMm = 54, gapMm = 4, gapOffsetMm = 0 }) {
    const wStr = formatNumber(labelWidthMm);
    const hStr = formatNumber(labelHeightMm);
    const gStr = formatNumber(gapMm);
    const oStr = formatNumber(gapOffsetMm);
    return encodeCP850(`SIZE ${wStr} mm,${hStr} mm\r\nGAP ${gStr} mm,${oStr} mm\r\nFORMFEED\r\n`);
  }

  function buildBitmapPacket({
    monoBytes,
    widthBytes,
    height,
    offsetX = 16,
    offsetY = 16,
    labelWidthMm = 104,
    labelHeightMm = 54,
    gapMm = 4,
    gapOffsetMm = 0,
    copies = 1,
    speed = 5,
    density = 6,
    extraCommands = ""
  }) {
    const wStr = formatNumber(labelWidthMm);
    const hStr = formatNumber(labelHeightMm);
    const gStr = formatNumber(gapMm);
    const oStr = formatNumber(gapOffsetMm);

    // Matchar Phomemo D450BT:s verifierade TSPL2-format (X=0, full radbredd, mode=1).
    const fullWidthBytes = Math.max(widthBytes, Math.floor((labelWidthMm * 8.0) / 8.0));
    const leftPadBytes = Math.max(0, Math.min(fullWidthBytes - widthBytes, Math.floor(offsetX / 8.0)));

    const padded = new Uint8Array(fullWidthBytes * height);
    padded.fill(0xff);
    for (let row = 0; row < height; row++) {
      const srcOff = row * widthBytes;
      const dstOff = row * fullWidthBytes + leftPadBytes;
      padded.set(monoBytes.subarray(srcOff, srcOff + widthBytes), dstOff);
    }

    const header = encodeCP850(
      `SIZE ${wStr} mm,${hStr} mm\r\n` +
      "REFERENCE 0,0\r\n" +
      `GAP ${gStr} mm,${oStr} mm\r\n` +
      "OFFSET 0 mm\r\n" +
      "DIRECTION 0,0\r\n" +
      `DENSITY ${density}\r\n` +
      `SPEED ${speed}\r\n` +
      "SET TEAR ON\r\n" +
      "CODEPAGE 850\r\n" +
      "CLS\r\n" +
      `BITMAP 0,${offsetY},${fullWidthBytes},${height},1,`
    );

    let tailText = "\r\n";
    if (extraCommands && extraCommands.trim() !== "") {
      tailText += extraCommands.replace(/\r?\n/g, "\r\n").replace(/[\r\n]+$/, "") + "\r\n";
    }
    tailText += `PRINT ${copies},1\r\n`;
    const footer = encodeCP850(tailText);

    const packet = new Uint8Array(header.length + padded.length + footer.length);
    packet.set(header, 0);
    packet.set(padded, header.length);
    packet.set(footer, header.length + padded.length);
    return packet;
  }

  window.TsplBuilder = {
    encodeCP850,
    formatNumber,
    buildFeedPacket,
    buildBitmapPacket
  };
})();
