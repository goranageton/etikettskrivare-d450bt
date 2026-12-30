---
status: accepted
---

# Delad `./web` som Android-PWA med Web Bluetooth (BLE) och auto-deploy via Vercel

För att kunna skriva ut till Phomemo D450BT direkt från en Android-telefon utan att PC:n är igång — samtidigt som vi behåller en enda kodbas — delade vi ut transportlagret i `./web` (`profiles.js`, `tspl.js`, `transport.js`). Appen detekterar automatiskt körmiljön: på `127.0.0.1` används Windows USB-spoolern via `server.ps1`, medan HTTPS-versionen kör direkt över Web Bluetooth (BLE GATT `0xff00` / `0xff02`) med lokal `localStorage`-konfiguration, inbyggda D450BT-profiler, Service Worker-offlinecache samt Androids kamera- och delningsmeny (`share_target`).

## Considered Options

- **LAN-brygga över WiFi mot PC:ns `server.ps1`**: Enklare men kräver att PC:n alltid är påslagen och inkopplad via USB.
- **Native/Capacitor-app**: Kräver separat byggkedja och APK-distribution, trots att Chrome på Android stöder Web Bluetooth och PWA-installation direkt.
- **PWA + Web Bluetooth publicerad från GitHub via Vercel (valt)**: En kodbas, ingen PC krävs på mobil, och `D450BT-Z` verifierades ta ren TSPL2 (`BITMAP 0,Y,<fullRowBytes>,H,1,`) direkt över `0xff02` (`writeWithoutResponse`, 180-byte-chunks, MTU 244 byte).

## Consequences

- Repot `goranageton/etikettskrivare-d450bt` hålls publikt utan personlig `config.json` (exkluderad via `.gitignore`, ersatt av `config.example.json`); varje push till `main` publicerar `./web` automatiskt till `https://etikettskrivare-d450bt.vercel.app`.
- PC-användningen via `Starta-Etikettskrivare.bat` och `server.ps1` är helt oförändrad och körs utan Service Worker.
