(() => {
  "use strict";

  const STORAGE_KEY = "d450bt_config_v1";
  const BLE_SERVICE_UUID = "0000ff00-0000-1000-8000-00805f9b34fb";
  const BLE_WRITE_UUID = "0000ff02-0000-1000-8000-00805f9b34fb";
  const BLE_NOTIFY_UUID = "0000ff03-0000-1000-8000-00805f9b34fb";

  const isLocalPc = location.hostname === "127.0.0.1" || location.hostname === "localhost";
  const transportMode = isLocalPc ? "usb" : "ble";

  let bleDevice = null;
  let bleWriteChar = null;
  let bleChunkSize = 180;
  let bleUseNoResp = true;
  let onConnectionChangeCb = null;

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function bytesToBase64(bytes) {
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function formatTimeNow() {
    return new Date().toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function notifyConnectionChange() {
    if (typeof onConnectionChangeCb === "function") {
      onConnectionChangeCb(getBleStatus());
    }
  }

  function getBleStatus() {
    const connected = Boolean(bleDevice && bleDevice.gatt && bleDevice.gatt.connected && bleWriteChar);
    return {
      connected,
      installed: true,
      printer: bleDevice ? (bleDevice.name || "D450BT") : "D450BT (Bluetooth)",
      host: bleDevice ? (bleDevice.name || "D450BT") : "D450BT",
      port: "Bluetooth BLE",
      driver: "Web Bluetooth",
      status: connected ? "Ansluten" : "Ej ansluten",
      error: connected ? null : "Tryck på Bluetooth-knappen för att ansluta till D450BT."
    };
  }

  async function connectBle() {
    if (!navigator.bluetooth) {
      throw new Error("Web Bluetooth stöds inte i denna webbläsare. Öppna appen i Chrome på Android.");
    }

    const device = await navigator.bluetooth.requestDevice({
      filters: [
        { namePrefix: "D450" },
        { namePrefix: "Phomemo" },
        { services: [0xff00] }
      ],
      optionalServices: [0xff00, BLE_SERVICE_UUID]
    });

    bleDevice = device;
    bleDevice.addEventListener("gattserverdisconnected", () => {
      bleWriteChar = null;
      notifyConnectionChange();
    });

    const server = await bleDevice.gatt.connect();
    const service = await server.getPrimaryService(BLE_SERVICE_UUID);
    bleWriteChar = await service.getCharacteristic(BLE_WRITE_UUID);
    bleUseNoResp = Boolean(bleWriteChar.properties.writeWithoutResponse);

    try {
      const notifyChar = await service.getCharacteristic(BLE_NOTIFY_UUID);
      await notifyChar.startNotifications();
      notifyChar.addEventListener("characteristicvaluechanged", (e) => {
        const dv = e.target.value;
        // 02 <lo> <hi> rapporterar förhandlad BLE MTU från D450BT-Z (t.ex. 02 f4 00 = 244 byte)
        if (dv.byteLength === 3 && dv.getUint8(0) === 0x02) {
          const mtu = dv.getUint8(1) | (dv.getUint8(2) << 8);
          if (mtu >= 64 && mtu <= 512) {
            bleChunkSize = Math.min(200, Math.max(120, mtu - 4));
          }
        }
      });
    } catch {
      // Notify är valfritt för utskrift
    }

    notifyConnectionChange();
    return getBleStatus();
  }

  async function ensureBleConnected() {
    if (bleDevice && bleDevice.gatt && bleDevice.gatt.connected && bleWriteChar) {
      return;
    }
    if (bleDevice && bleDevice.gatt && !bleDevice.gatt.connected) {
      try {
        const server = await bleDevice.gatt.connect();
        const service = await server.getPrimaryService(BLE_SERVICE_UUID);
        bleWriteChar = await service.getCharacteristic(BLE_WRITE_UUID);
        bleUseNoResp = Boolean(bleWriteChar.properties.writeWithoutResponse);
        notifyConnectionChange();
        return;
      } catch {
        // Fall tillbaka till ny enhetsväljare
      }
    }
    await connectBle();
  }

  async function sendBleBytes(bytes, onProgress) {
    await ensureBleConnected();
    const chunkSize = bleChunkSize;
    const delayMs = 15;
    let sent = 0;

    while (sent < bytes.length) {
      const end = Math.min(sent + chunkSize, bytes.length);
      const slice = bytes.subarray(sent, end);
      if (bleUseNoResp && bleWriteChar.writeValueWithoutResponse) {
        await bleWriteChar.writeValueWithoutResponse(slice);
      } else {
        await bleWriteChar.writeValue(slice);
      }
      sent = end;
      if (typeof onProgress === "function") {
        onProgress(Math.round((sent / bytes.length) * 100));
      }
      if (sent < bytes.length) {
        await sleep(delayMs);
      }
    }
    return bytes.length;
  }

  window.PrintTransport = {
    mode: transportMode,
    isBle: transportMode === "ble",
    isUsb: transportMode === "usb",

    onConnectionChange(cb) {
      onConnectionChangeCb = cb;
    },

    async loadConfig() {
      if (transportMode === "usb") {
        const res = await fetch("/api/config");
        if (!res.ok) throw new Error("Kunde inte läsa konfiguration från servern.");
        return await res.json();
      }
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    },

    async saveConfig(cfg) {
      if (transportMode === "usb") {
        await fetch("/api/config", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cfg)
        });
        return;
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
      } catch {
        // Ignorera lagringsfel i privat läge
      }
    },

    async loadPrintersAndProfiles(printerName) {
      if (transportMode === "usb") {
        const q = printerName ? `?printer=${encodeURIComponent(printerName)}` : "";
        const res = await fetch(`/api/printers${q}`);
        if (res.ok) return await res.json();
      }
      return {
        printers: [],
        profiles: Array.isArray(window.D450_PROFILES) ? window.D450_PROFILES : []
      };
    },

    async getStatus(printerName) {
      if (transportMode === "usb") {
        const q = printerName ? `?printer=${encodeURIComponent(printerName)}` : "";
        const res = await fetch(`/api/status${q}`);
        return await res.json();
      }
      return getBleStatus();
    },

    async connect() {
      if (transportMode === "ble") {
        return await connectBle();
      }
      return await this.getStatus();
    },

    async feed(params) {
      if (transportMode === "usb") {
        const res = await fetch("/api/feed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params)
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || "Kunde inte mata fram etikett.");
        return data;
      }

      const packet = window.TsplBuilder.buildFeedPacket(params);
      const sent = await sendBleBytes(packet);
      return { ok: true, time: formatTimeNow(), bytesSent: sent };
    },

    async print(params, onProgress) {
      if (transportMode === "usb") {
        const res = await fetch("/api/print", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            monoBase64: bytesToBase64(params.monoBytes),
            widthBytes: params.widthBytes,
            height: params.height,
            offsetX: params.offsetX,
            offsetY: params.offsetY,
            labelWidthMm: params.labelWidthMm,
            labelHeightMm: params.labelHeightMm,
            gapMm: params.gapMm,
            gapOffsetMm: params.gapOffsetMm,
            copies: params.copies,
            speed: params.speed,
            density: params.density,
            extraCommands: params.extraCommands
          })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || "Okänt fel vid utskrift.");
        return data;
      }

      const packet = window.TsplBuilder.buildBitmapPacket(params);
      const sent = await sendBleBytes(packet, onProgress);
      return { ok: true, time: formatTimeNow(), bytesSent: sent };
    }
  };
})();
