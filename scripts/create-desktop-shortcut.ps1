param(
    [string]$TargetPath = $null,
    [string]$LinkName = "Mattress Sales App.lnk",
    [string]$IconPath = $null,
    [switch]$Force
)

# Determine default paths relative to this script (works when script lives in repo/scripts)
if (-not $TargetPath) {
    $scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
    $defaultExe = Join-Path $scriptRoot "..\release\win-unpacked\Mattress Sales App.exe"
    $resolved = Resolve-Path -Path $defaultExe -ErrorAction SilentlyContinue
    if ($resolved) {
        $TargetPath = $resolved.Path
    } else {
        Write-Error "Could not find default exe at: $defaultExe`nPass the target exe path as the -TargetPath argument to the script." -ErrorAction Stop
    }
}

# Validate target exists
if (-not (Test-Path -Path $TargetPath)) {
    Write-Error "Target executable not found: $TargetPath" -ErrorAction Stop
}

# Desktop path for current user
$desktop = [Environment]::GetFolderPath("Desktop")
$linkPath = Join-Path $desktop $LinkName

if ((Test-Path $linkPath) -and -not $Force) {
    Write-Host "A shortcut already exists at: $linkPath"
    $answer = Read-Host "Overwrite it? (Y/N)"
    if ($answer -notin @('Y','y')) {
        Write-Host "Aborted by user. No changes made."
        exit 0
    }
}

try {
    $wsh = New-Object -ComObject WScript.Shell
    $shortcut = $wsh.CreateShortcut($linkPath)
    $shortcut.TargetPath = $TargetPath
    $shortcut.WorkingDirectory = Split-Path -Parent $TargetPath
    $finalIcon = $null
    # If user passed an icon, prefer it
    if ($IconPath) {
        if (Test-Path $IconPath) { $finalIcon = (Resolve-Path $IconPath).Path }
        else { Write-Warning "IconPath passed but file not found: $IconPath. Falling back to repo icon or exe icon." }
    }

    # Try repo assets/icon.ico relative to repo root
    if (-not $finalIcon) {
        $repoIcon = Join-Path $scriptRoot "..\assets\icon.ico"
        $repoIconResolved = Resolve-Path -Path $repoIcon -ErrorAction SilentlyContinue
        if ($repoIconResolved) { $finalIcon = $repoIconResolved.Path }
    }

    # Fall back to exe icon (index 0)
    if (-not $finalIcon) { $shortcut.IconLocation = "$TargetPath,0" } else { $shortcut.IconLocation = $finalIcon }
    $shortcut.WindowStyle = 1
    $shortcut.Save()

    Write-Host "Shortcut created:" $linkPath
} catch {
    Write-Error "Failed to create shortcut: $_"
    exit 1
}
