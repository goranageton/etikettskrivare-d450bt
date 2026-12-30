@echo off
setlocal
cd /d "%~dp0"

set "PORT=8765"
set "URL=http://127.0.0.1:%PORT%"
set "SERVER_SCRIPT=%~dp0server.ps1"

:: Kontrollera om servern redan körs; starta den tyst om inte
powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -Command ^
  "$ok = $false; try { $r = Invoke-WebRequest -Uri '%URL%/api/ping' -UseBasicParsing -TimeoutSec 1; if ($r.StatusCode -eq 200) { $ok = $true } } catch {};" ^
  "if (-not $ok) {" ^
  "  $arg = '-NoProfile -ExecutionPolicy Bypass -File \"' + $env:SERVER_SCRIPT + '\" -Port %PORT%';" ^
  "  Start-Process powershell.exe -WindowStyle Hidden -ArgumentList $arg;" ^
  "  for ($i = 0; $i -lt 40; $i++) { Start-Sleep -Milliseconds 150; try { $r = Invoke-WebRequest -Uri '%URL%/api/ping' -UseBasicParsing -TimeoutSec 1; if ($r.StatusCode -eq 200) { break } } catch {} }" ^
  "}"

:: Öppna i Edge eller Chrome app-läge (eget rent programfönster)
set "BROWSER="
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"

if defined BROWSER (
    start "" "%BROWSER%" --app="%URL%" --window-size=980,740
) else (
    start "" "%URL%"
)

endlocal
