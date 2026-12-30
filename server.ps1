<#
.SYNOPSIS
    Lokal webbserver och USB/TSPL2-brygga för Etikettskrivare (Phomemo D450BT).
.DESCRIPTION
    Startar en lokal HTTP-server (127.0.0.1) utan externa beroenden.
    Serverar webbappen från mappen ./web och exponerar lokalt API för
    config.json, Windows-skrivare/etikettprofiler, skrivarstatus, frammatning
    och rå TSPL2-utskrift via winspool.drv (RAW).
#>

param(
    [int]$Port = 8765,
    [switch]$NoAutoShutdown
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

# Stöd för Codepage 850 i både Windows PowerShell 5.1 och PowerShell 7+
try {
    [System.Text.Encoding]::RegisterProvider([System.Text.CodePagesEncodingProvider]::Instance)
} catch { }

if (-not ("RawPrinterHelper" -as [type])) {
    Add-Type -TypeDefinition @'
using System;
using System.ComponentModel;
using System.Runtime.InteropServices;

public static class RawPrinterHelper {
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public class DOCINFOW {
        [MarshalAs(UnmanagedType.LPWStr)] public string pDocName;
        [MarshalAs(UnmanagedType.LPWStr)] public string pOutputFile;
        [MarshalAs(UnmanagedType.LPWStr)] public string pDataType;
    }

    [DllImport("winspool.drv", EntryPoint = "OpenPrinterW", SetLastError = true, CharSet = CharSet.Unicode, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    private static extern bool OpenPrinter(string szPrinter, out IntPtr hPrinter, IntPtr pd);

    [DllImport("winspool.drv", EntryPoint = "ClosePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    private static extern bool ClosePrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", EntryPoint = "StartDocPrinterW", SetLastError = true, CharSet = CharSet.Unicode, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    private static extern bool StartDocPrinter(IntPtr hPrinter, int level, [In, MarshalAs(UnmanagedType.LPStruct)] DOCINFOW di);

    [DllImport("winspool.drv", EntryPoint = "EndDocPrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    private static extern bool EndDocPrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", EntryPoint = "StartPagePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    private static extern bool StartPagePrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", EntryPoint = "EndPagePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    private static extern bool EndPagePrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", EntryPoint = "WritePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    private static extern bool WritePrinter(IntPtr hPrinter, IntPtr pBytes, int dwCount, out int dwWritten);

    public static int SendBytes(string printerName, byte[] bytes, string docName = "Etikettskrivare TSPL2") {
        if (string.IsNullOrWhiteSpace(printerName)) {
            throw new ArgumentException("Skrivarnamn kan inte vara tomt.", "printerName");
        }
        if (bytes == null || bytes.Length == 0) {
            return 0;
        }

        IntPtr hPrinter = IntPtr.Zero;
        DOCINFOW di = new DOCINFOW {
            pDocName = docName,
            pOutputFile = null,
            pDataType = "RAW"
        };

        if (!OpenPrinter(printerName, out hPrinter, IntPtr.Zero)) {
            int err = Marshal.GetLastWin32Error();
            throw new Win32Exception(err, string.Format("Kunde inte öppna skrivaren '{0}' (Win32-fel {1}).", printerName, err));
        }

        try {
            if (!StartDocPrinter(hPrinter, 1, di)) {
                int err = Marshal.GetLastWin32Error();
                throw new Win32Exception(err, string.Format("StartDocPrinter misslyckades för '{0}' (Win32-fel {1}).", printerName, err));
            }
            try {
                if (!StartPagePrinter(hPrinter)) {
                    int err = Marshal.GetLastWin32Error();
                    throw new Win32Exception(err, string.Format("StartPagePrinter misslyckades för '{0}' (Win32-fel {1}).", printerName, err));
                }
                try {
                    IntPtr pUnmanagedBytes = Marshal.AllocCoTaskMem(bytes.Length);
                    try {
                        Marshal.Copy(bytes, 0, pUnmanagedBytes, bytes.Length);
                        int written;
                        if (!WritePrinter(hPrinter, pUnmanagedBytes, bytes.Length, out written)) {
                            int err = Marshal.GetLastWin32Error();
                            throw new Win32Exception(err, string.Format("WritePrinter misslyckades för '{0}' (Win32-fel {1}).", printerName, err));
                        }
                        return written;
                    }
                    finally {
                        Marshal.FreeCoTaskMem(pUnmanagedBytes);
                    }
                }
                finally {
                    EndPagePrinter(hPrinter);
                }
            }
            finally {
                EndDocPrinter(hPrinter);
            }
        }
        finally {
            ClosePrinter(hPrinter);
        }
    }
}
'@
}

$script:BaseDir    = if ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
$script:WebDir     = Join-Path $script:BaseDir "web"
$script:ConfigPath = Join-Path $script:BaseDir "config.json"

$script:DefaultConfig = [ordered]@{
    PrinterName            = "D450 Printer"
    LabelPreset            = "Standard (104 × 54 mm)"
    LabelWidthMm           = 104
    LabelHeightMm          = 54
    GapMm                  = 4
    GapOffsetMm            = 0
    Density                = 6
    DefaultSender          = ""
    RekondFont             = "Arial"
    RekondFontSize         = 36
    RekondBold             = $true
    RekondAutoFit          = $true
    RekondCodeType         = "QR-kod"
    RekondAutoPrintOnEnter = $true
    AddressFont            = "Arial"
    AddressFontSize        = 42
    AddressBold            = $true
    AddressAutoFit         = $true
    AddressShowAvsPrefix   = $true
    FreetextFont           = "Arial"
    FreetextFontSize       = 56
    FreetextBold           = $true
    FreetextAutoFit        = $true
    FreetextAlign          = "center"
    FreetextCenterVertical = $true
    FreetextBorder         = $false
    Theme                  = "dark"
}

function Format-TsplNumber {
    param([double]$Value)
    $rounded = [Math]::Round($Value, 1)
    if ([Math]::Abs($rounded - [Math]::Round($rounded)) -lt 0.0001) {
        return ([int][Math]::Round($rounded)).ToString([System.Globalization.CultureInfo]::InvariantCulture)
    }
    return $rounded.ToString("0.#", [System.Globalization.CultureInfo]::InvariantCulture)
}

function Load-Config {
    $cfg = [ordered]@{}
    foreach ($k in $script:DefaultConfig.Keys) {
        $cfg[$k] = $script:DefaultConfig[$k]
    }
    if (Test-Path -LiteralPath $script:ConfigPath) {
        try {
            $loaded = Get-Content -LiteralPath $script:ConfigPath -Raw -Encoding UTF8 | ConvertFrom-Json
            foreach ($k in $script:DefaultConfig.Keys) {
                if ($null -ne $loaded.PSObject.Properties[$k]) {
                    $cfg[$k] = $loaded.$k
                }
            }
        } catch {
            # Använd standardvärden om config.json inte kan tolkas
        }
    }
    return $cfg
}

function Save-Config {
    param([System.Collections.IDictionary]$Config)
    $json = $Config | ConvertTo-Json -Depth 4
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($script:ConfigPath, $json, $utf8NoBom)
}

function Get-Win32PrinterStatusText {
    param([object]$Printer)
    $workOffline = [bool]$Printer.WorkOffline
    if ($workOffline) { return "Offline" }
    switch ([int]$Printer.PrinterStatus) {
        3 { return "Normal" }
        4 { return "Skriver ut" }
        5 { return "Uppvärmning" }
        6 { return "Stoppad" }
        7 { return "Offline" }
        default { return "Okänd ($($Printer.PrinterStatus))" }
    }
}

function Test-PrinterConnection {
    param(
        [string]$PrinterName
    )
    if ([string]::IsNullOrWhiteSpace($PrinterName)) {
        return @{
            connected   = $false
            installed   = $false
            printer     = ""
            host        = ""
            port        = $null
            driver      = $null
            status      = "Invalid"
            workOffline = $false
            error       = "Inget skrivarnamn angivet."
        }
    }

    try {
        $all = @(Get-CimInstance -ClassName Win32_Printer -ErrorAction Stop)
        $printer = $all | Where-Object { $_.Name -ieq $PrinterName } | Select-Object -First 1
        if ($null -eq $printer) {
            return @{
                connected   = $false
                installed   = $false
                printer     = $PrinterName
                host        = $PrinterName
                port        = $null
                driver      = $null
                status      = "NotFound"
                workOffline = $false
                error       = "Skrivaren '$PrinterName' är inte installerad i Windows."
            }
        }

        $workOffline = [bool]$printer.WorkOffline
        $statusCode  = [int]$printer.PrinterStatus
        $statusStr   = Get-Win32PrinterStatusText -Printer $printer
        $isOffline   = $workOffline -or ($statusCode -eq 7) -or ($statusCode -eq 6)

        return @{
            connected   = (-not $isOffline)
            installed   = $true
            printer     = [string]$printer.Name
            host        = [string]$printer.Name
            port        = [string]$printer.PortName
            driver      = [string]$printer.DriverName
            status      = $statusStr
            workOffline = $workOffline
            error       = $(if ($isOffline) { "Skrivaren '$($printer.Name)' är offline eller stoppad ($statusStr)." } else { $null })
        }
    }
    catch {
        return @{
            connected   = $false
            installed   = $false
            printer     = $PrinterName
            host        = $PrinterName
            port        = $null
            driver      = $null
            status      = "Error"
            workOffline = $false
            error       = $_.Exception.Message
        }
    }
}

function Get-InstalledPrintersInfo {
    param(
        [string]$SelectedPrinterName
    )

    $printers = @()
    try {
        $list = @(Get-CimInstance -ClassName Win32_Printer -ErrorAction Stop | Sort-Object Name)
        foreach ($p in $list) {
            $printers += [ordered]@{
                name        = [string]$p.Name
                port        = [string]$p.PortName
                driver      = [string]$p.DriverName
                status      = (Get-Win32PrinterStatusText -Printer $p)
                workOffline = [bool]$p.WorkOffline
            }
        }
    } catch { }

    $profiles = New-Object System.Collections.ArrayList
    [void]$profiles.Add([ordered]@{
        id          = "standard-104x54"
        name        = "Standard (104 × 54 mm)"
        widthMm     = 104.0
        heightMm    = 54.0
        gapMm       = 4.0
        gapOffsetMm = 0.0
        isDefault   = $true
    })

    if (-not [string]::IsNullOrWhiteSpace($SelectedPrinterName)) {
        try {
            $ps = New-Object System.Drawing.Printing.PrinterSettings
            $ps.PrinterName = $SelectedPrinterName
            if ($ps.IsValid) {
                $seen = New-Object 'System.Collections.Generic.HashSet[string]'
                foreach ($sz in $ps.PaperSizes) {
                    $paperName = [string]$sz.PaperName
                    if ($paperName -eq "MIN") { continue }
                    $wMm = [Math]::Round($sz.Width * 0.254, 1)
                    $hMm = [Math]::Round($sz.Height * 0.254, 1)
                    if ($wMm -lt 15 -or $wMm -gt 108.5 -or $hMm -lt 10 -or $hMm -gt 385) { continue }
                    $dedupKey = "$paperName|$wMm|$hMm"
                    if ($seen.Add($dedupKey)) {
                        [void]$profiles.Add([ordered]@{
                            id          = "drv-" + ($profiles.Count)
                            name        = $paperName
                            widthMm     = $wMm
                            heightMm    = $hMm
                            gapMm       = 3.0
                            gapOffsetMm = 0.0
                            isDefault   = $false
                        })
                    }
                }
            }
        } catch { }
    }

    return [ordered]@{
        printers = @($printers)
        profiles = @($profiles.ToArray())
    }
}

function Send-RawBytes {
    param(
        [byte[]]$Data,
        [string]$PrinterName,
        [string]$DocName = "Etikettskrivare TSPL2"
    )
    return [RawPrinterHelper]::SendBytes($PrinterName, $Data, $DocName)
}

function Build-BitmapTsplPacket {
    param(
        [byte[]]$MonoBytes,
        [int]$WidthBytes,
        [int]$Height,
        [int]$OffsetX,
        [int]$OffsetY,
        [double]$LabelWidthMm,
        [double]$LabelHeightMm,
        [double]$GapMm,
        [double]$GapOffsetMm,
        [int]$Copies,
        [int]$Speed,
        [int]$Density,
        [string]$ExtraCommands = ""
    )

    $wStr = Format-TsplNumber -Value $LabelWidthMm
    $hStr = Format-TsplNumber -Value $LabelHeightMm
    $gStr = Format-TsplNumber -Value $GapMm
    $oStr = Format-TsplNumber -Value $GapOffsetMm

    # Phomemo D450BT:s officiella Windows-drivrutin skickar alltid full radbredd från X=0 med mode=1.
    # Pad:a vänster- och högerkant med vitt (0xFF) så att radbredden matchar etikettens fulla bytebredd.
    $fullWidthBytes = [Math]::Max($WidthBytes, [int][Math]::Floor(($LabelWidthMm * 8.0) / 8.0))
    $leftPadBytes   = [Math]::Max(0, [Math]::Min($fullWidthBytes - $WidthBytes, [int][Math]::Floor($OffsetX / 8.0)))
    $rightPadBytes  = [Math]::Max(0, $fullWidthBytes - $WidthBytes - $leftPadBytes)

    $bitmapPayload = $MonoBytes
    $bitmapX       = $OffsetX
    $bitmapWidth   = $WidthBytes

    if ($fullWidthBytes -ge $WidthBytes) {
        $padded = New-Object byte[] ($fullWidthBytes * $Height)
        for ($i = 0; $i -lt $padded.Length; $i++) { $padded[$i] = 0xFF }
        for ($row = 0; $row -lt $Height; $row++) {
            $srcOff = $row * $WidthBytes
            $dstOff = ($row * $fullWidthBytes) + $leftPadBytes
            [System.Buffer]::BlockCopy($MonoBytes, $srcOff, $padded, $dstOff, $WidthBytes)
        }
        $bitmapPayload = $padded
        $bitmapX       = 0
        $bitmapWidth   = $fullWidthBytes
    }

    $enc = [System.Text.Encoding]::GetEncoding(850)
    $header = $enc.GetBytes(
        "SIZE $wStr mm,$hStr mm`r`n" +
        "REFERENCE 0,0`r`n" +
        "GAP $gStr mm,$oStr mm`r`n" +
        "OFFSET 0 mm`r`n" +
        "DIRECTION 0,0`r`n" +
        "DENSITY $Density`r`n" +
        "SPEED $Speed`r`n" +
        "SET TEAR ON`r`n" +
        "CODEPAGE 850`r`n" +
        "CLS`r`n" +
        "BITMAP $bitmapX,$OffsetY,$bitmapWidth,$Height,1,"
    )

    $tailText = "`r`n"
    if (-not [string]::IsNullOrWhiteSpace($ExtraCommands)) {
        $normalized = ($ExtraCommands -replace "`r?`n", "`r`n").TrimEnd("`r", "`n")
        $tailText += $normalized + "`r`n"
    }
    $tailText += "PRINT $Copies,1`r`n"
    $footer = $enc.GetBytes($tailText)

    $ms = New-Object System.IO.MemoryStream
    try {
        $ms.Write($header, 0, $header.Length)
        $ms.Write($bitmapPayload, 0, $bitmapPayload.Length)
        $ms.Write($footer, 0, $footer.Length)
        return $ms.ToArray()
    }
    finally {
        $ms.Dispose()
    }
}

function Write-JsonResponse {
    param(
        [System.Net.HttpListenerResponse]$Response,
        [object]$Data,
        [int]$StatusCode = 200
    )
    $json  = $Data | ConvertTo-Json -Depth 6 -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $Response.StatusCode      = $StatusCode
    $Response.ContentType     = "application/json; charset=utf-8"
    $Response.Headers["Cache-Control"] = "no-store"
    $Response.ContentLength64 = $bytes.Length
    $Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $Response.OutputStream.Close()
}

function Read-JsonBody {
    param([System.Net.HttpListenerRequest]$Request)
    $reader = New-Object System.IO.StreamReader($Request.InputStream, [System.Text.Encoding]::UTF8)
    try {
        $raw = $reader.ReadToEnd()
        if ([string]::IsNullOrWhiteSpace($raw)) { return $null }
        return ($raw | ConvertFrom-Json)
    }
    finally {
        $reader.Dispose()
    }
}

function Get-MimeType {
    param([string]$Extension)
    switch ($Extension.ToLowerInvariant()) {
        ".html" { return "text/html; charset=utf-8" }
        ".css"  { return "text/css; charset=utf-8" }
        ".js"   { return "application/javascript; charset=utf-8" }
        ".json" { return "application/json; charset=utf-8" }
        ".svg"  { return "image/svg+xml" }
        ".png"  { return "image/png" }
        ".ico"  { return "image/x-icon" }
        default { return "application/octet-stream" }
    }
}

$script:Config = Load-Config
$script:ClosingRequestedAt = $null
$script:StopServer = $false

$prefix   = "http://127.0.0.1:$Port/"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
}
catch {
    Write-Error "Kunde inte starta HTTP-server på $prefix : $($_.Exception.Message)"
    exit 1
}

Write-Host "Etikettskrivare webbserver körs på $prefix (Skrivare: $($script:Config.PrinterName))"

try {
    $asyncContext = $listener.BeginGetContext($null, $null)

    while ($listener.IsListening -and -not $script:StopServer) {
        if (-not $asyncContext.AsyncWaitHandle.WaitOne(400)) {
            if (-not $NoAutoShutdown -and $null -ne $script:ClosingRequestedAt) {
                if (((Get-Date) - $script:ClosingRequestedAt).TotalSeconds -ge 4) {
                    $script:StopServer = $true
                    break
                }
            }
            continue
        }

        $ctx = $null
        try {
            $ctx = $listener.EndGetContext($asyncContext)
        }
        catch {
            break
        }

        $asyncContext = $listener.BeginGetContext($null, $null)
        $req  = $ctx.Request
        $res  = $ctx.Response
        $path = $req.Url.AbsolutePath

        # Avbryt eventuell väntande nedstängning vid ny aktivitet (t.ex. sidladdning/F5)
        if ($path -ne "/api/closing" -and $path -ne "/api/shutdown") {
            $script:ClosingRequestedAt = $null
        }

        try {
            if ($path -eq "/api/ping" -and $req.HttpMethod -eq "GET") {
                Write-JsonResponse -Response $res -Data @{ ok = $true }
            }
            elseif ($path -eq "/api/closing" -and $req.HttpMethod -eq "POST") {
                $script:ClosingRequestedAt = Get-Date
                Write-JsonResponse -Response $res -Data @{ ok = $true }
            }
            elseif ($path -eq "/api/shutdown" -and $req.HttpMethod -eq "POST") {
                $script:StopServer = $true
                Write-JsonResponse -Response $res -Data @{ ok = $true }
            }
            elseif ($path -eq "/api/printers" -and $req.HttpMethod -eq "GET") {
                $qPrinter = $req.QueryString["printer"]
                $targetPrinter = if (-not [string]::IsNullOrWhiteSpace($qPrinter)) { $qPrinter.Trim() } else { [string]$script:Config.PrinterName }
                $info = Get-InstalledPrintersInfo -SelectedPrinterName $targetPrinter
                Write-JsonResponse -Response $res -Data $info
            }
            elseif ($path -eq "/api/config" -and $req.HttpMethod -eq "GET") {
                $script:Config = Load-Config
                Write-JsonResponse -Response $res -Data $script:Config
            }
            elseif ($path -eq "/api/config" -and $req.HttpMethod -eq "POST") {
                $body = Read-JsonBody -Request $req
                if ($null -ne $body) {
                    foreach ($k in $script:DefaultConfig.Keys) {
                        if ($null -ne $body.PSObject.Properties[$k]) {
                            $val = $body.$k
                            if ($k -eq "PrinterName") {
                                $pn = [string]$val
                                if ([string]::IsNullOrWhiteSpace($pn)) { throw "Skrivarnamn kan inte vara tomt." }
                                $script:Config[$k] = $pn.Trim()
                            }
                            elseif ($k -eq "LabelWidthMm") {
                                $w = [Math]::Round([double]$val, 1)
                                $script:Config[$k] = [Math]::Max(15.0, [Math]::Min(108.0, $w))
                            }
                            elseif ($k -eq "LabelHeightMm") {
                                $h = [Math]::Round([double]$val, 1)
                                $script:Config[$k] = [Math]::Max(10.0, [Math]::Min(381.0, $h))
                            }
                            elseif ($k -eq "GapMm") {
                                $g = [Math]::Round([double]$val, 1)
                                $script:Config[$k] = [Math]::Max(0.0, [Math]::Min(20.0, $g))
                            }
                            elseif ($k -eq "GapOffsetMm") {
                                $o = [Math]::Round([double]$val, 1)
                                $script:Config[$k] = [Math]::Max(0.0, [Math]::Min(20.0, $o))
                            }
                            elseif ($k -eq "Density") {
                                $script:Config[$k] = [Math]::Max(1, [Math]::Min(15, [int]$val))
                            }
                            elseif ($k -eq "RekondFontSize" -or $k -eq "AddressFontSize") {
                                $script:Config[$k] = [Math]::Max(18, [Math]::Min(72, [int]$val))
                            }
                            elseif ($k -eq "FreetextFontSize") {
                                $script:Config[$k] = [Math]::Max(18, [Math]::Min(120, [int]$val))
                            }
                            else {
                                $script:Config[$k] = $val
                            }
                        }
                    }
                    Save-Config -Config $script:Config
                }
                Write-JsonResponse -Response $res -Data $script:Config
            }
            elseif ($path -eq "/api/status" -and $req.HttpMethod -eq "GET") {
                $qPrinter = $req.QueryString["printer"]
                if ([string]::IsNullOrWhiteSpace($qPrinter)) {
                    $qPrinter = $req.QueryString["host"]
                }
                $testPrinter = if (-not [string]::IsNullOrWhiteSpace($qPrinter)) { $qPrinter.Trim() } else { [string]$script:Config.PrinterName }
                $status = Test-PrinterConnection -PrinterName $testPrinter
                Write-JsonResponse -Response $res -Data $status
            }
            elseif ($path -eq "/api/feed" -and $req.HttpMethod -eq "POST") {
                $body = Read-JsonBody -Request $req
                $wMm = if ($null -ne $body -and $null -ne $body.PSObject.Properties["labelWidthMm"])  { [double]$body.labelWidthMm }  else { [double]$script:Config.LabelWidthMm }
                $hMm = if ($null -ne $body -and $null -ne $body.PSObject.Properties["labelHeightMm"]) { [double]$body.labelHeightMm } else { [double]$script:Config.LabelHeightMm }
                $gMm = if ($null -ne $body -and $null -ne $body.PSObject.Properties["gapMm"])         { [double]$body.gapMm }         else { [double]$script:Config.GapMm }
                $oMm = if ($null -ne $body -and $null -ne $body.PSObject.Properties["gapOffsetMm"])   { [double]$body.gapOffsetMm }   else { [double]$script:Config.GapOffsetMm }

                $wStr = Format-TsplNumber -Value $wMm
                $hStr = Format-TsplNumber -Value $hMm
                $gStr = Format-TsplNumber -Value $gMm
                $oStr = Format-TsplNumber -Value $oMm

                $enc = [System.Text.Encoding]::GetEncoding(850)
                $feedBytes = $enc.GetBytes("SIZE $wStr mm, $hStr mm`r`nGAP $gStr mm, $oStr mm`r`nFORMFEED`r`n")
                $written = Send-RawBytes -Data $feedBytes -PrinterName ([string]$script:Config.PrinterName) -DocName "Etikettskrivare FORMFEED"
                Write-JsonResponse -Response $res -Data @{
                    ok        = $true
                    time      = (Get-Date).ToString("HH:mm:ss")
                    bytesSent = $written
                }
            }
            elseif ($path -eq "/api/print" -and $req.HttpMethod -eq "POST") {
                $body = Read-JsonBody -Request $req
                if ($null -eq $body -or [string]::IsNullOrWhiteSpace($body.monoBase64)) {
                    throw "Saknar utskriftsdata (monoBase64)."
                }

                $monoBytes  = [Convert]::FromBase64String([string]$body.monoBase64)
                $widthBytes = if ($null -ne $body.PSObject.Properties["widthBytes"]) { [int]$body.widthBytes } else { 100 }
                $height     = if ($null -ne $body.PSObject.Properties["height"])     { [int]$body.height }     else { 400 }
                $offsetX    = if ($null -ne $body.PSObject.Properties["offsetX"])    { [Math]::Max(0, [int]$body.offsetX) } else { 16 }
                $offsetY    = if ($null -ne $body.PSObject.Properties["offsetY"])    { [Math]::Max(0, [int]$body.offsetY) } else { 16 }
                $copies     = if ($null -ne $body.PSObject.Properties["copies"])     { [Math]::Max(1, [Math]::Min(50, [int]$body.copies)) } else { 1 }
                $speed      = if ($null -ne $body.PSObject.Properties["speed"])      { [Math]::Max(1, [Math]::Min(5, [int]$body.speed)) } else { 3 }
                $density    = if ($null -ne $body.PSObject.Properties["density"])    { [Math]::Max(1, [Math]::Min(15, [int]$body.density)) } else { [int]$script:Config.Density }
                $extraCmd   = if ($null -ne $body.PSObject.Properties["extraCommands"]) { [string]$body.extraCommands } else { "" }

                $wMm = if ($null -ne $body.PSObject.Properties["labelWidthMm"])  { [double]$body.labelWidthMm }  else { [double]$script:Config.LabelWidthMm }
                $hMm = if ($null -ne $body.PSObject.Properties["labelHeightMm"]) { [double]$body.labelHeightMm } else { [double]$script:Config.LabelHeightMm }
                $gMm = if ($null -ne $body.PSObject.Properties["gapMm"])         { [double]$body.gapMm }         else { [double]$script:Config.GapMm }
                $oMm = if ($null -ne $body.PSObject.Properties["gapOffsetMm"])   { [double]$body.gapOffsetMm }   else { [double]$script:Config.GapOffsetMm }

                $expectedLen = $widthBytes * $height
                if ($monoBytes.Length -ne $expectedLen) {
                    throw "Ogiltig bitmap-storlek: fick $($monoBytes.Length) byte, förväntade $expectedLen byte."
                }

                $packet = Build-BitmapTsplPacket `
                    -MonoBytes $monoBytes `
                    -WidthBytes $widthBytes `
                    -Height $height `
                    -OffsetX $offsetX `
                    -OffsetY $offsetY `
                    -LabelWidthMm $wMm `
                    -LabelHeightMm $hMm `
                    -GapMm $gMm `
                    -GapOffsetMm $oMm `
                    -Copies $copies `
                    -Speed $speed `
                    -Density $density `
                    -ExtraCommands $extraCmd

                $written = Send-RawBytes -Data $packet -PrinterName ([string]$script:Config.PrinterName) -DocName "Etikettskrivare Etikett"

                Write-JsonResponse -Response $res -Data @{
                    ok        = $true
                    time      = (Get-Date).ToString("HH:mm:ss")
                    bytesSent = $written
                }
            }
            else {
                # Statiska filer ur ./web
                $relPath = if ($path -eq "/") { "index.html" } else { $path.TrimStart("/") }
                $relPath = $relPath.Replace("/", [System.IO.Path]::DirectorySeparatorChar)
                $fullWebDir = [System.IO.Path]::GetFullPath($script:WebDir)
                $targetPath = [System.IO.Path]::GetFullPath((Join-Path $fullWebDir $relPath))

                if (-not $targetPath.StartsWith($fullWebDir, [System.StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $targetPath -PathType Leaf)) {
                    $res.StatusCode = 404
                    $notFound = [System.Text.Encoding]::UTF8.GetBytes("404 - Filen hittades inte")
                    $res.ContentType = "text/plain; charset=utf-8"
                    $res.ContentLength64 = $notFound.Length
                    $res.OutputStream.Write($notFound, 0, $notFound.Length)
                    $res.OutputStream.Close()
                }
                else {
                    $fileBytes = [System.IO.File]::ReadAllBytes($targetPath)
                    $ext = [System.IO.Path]::GetExtension($targetPath)
                    $res.StatusCode = 200
                    $res.ContentType = Get-MimeType -Extension $ext
                    $res.Headers["Cache-Control"] = "no-cache"
                    $res.ContentLength64 = $fileBytes.Length
                    $res.OutputStream.Write($fileBytes, 0, $fileBytes.Length)
                    $res.OutputStream.Close()
                }
            }
        }
        catch {
            try {
                Write-JsonResponse -Response $res -StatusCode 500 -Data @{
                    ok    = $false
                    error = $_.Exception.Message
                }
            } catch { }
        }
    }
}
finally {
    try { $listener.Stop() } catch { }
    try { $listener.Close() } catch { }
}
