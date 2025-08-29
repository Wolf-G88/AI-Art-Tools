# Wolf Clan AI Art Tools - Uninstaller Script
# PowerShell script to completely remove Wolf Clan AI Art Tools

param(
    [switch]$Silent = $false
)

$ErrorActionPreference = "Continue"

Write-Host "🗑️  Wolf Clan AI Art Tools - Uninstaller" -ForegroundColor Red
Write-Host "===========================================" -ForegroundColor Red

if (-not $Silent) {
    $confirmation = Read-Host "Are you sure you want to completely remove Wolf Clan AI Art Tools? (y/N)"
    if ($confirmation -ne 'y' -and $confirmation -ne 'Y') {
        Write-Host "Uninstallation cancelled." -ForegroundColor Yellow
        exit
    }
}

Write-Host "Starting uninstallation..." -ForegroundColor Yellow

# Remove desktop shortcuts
$shortcuts = @(
    "$env:USERPROFILE\Desktop\ComfyUI - AI Art.lnk",
    "$env:USERPROFILE\Desktop\ComfyUI - AI Art (GPU).lnk", 
    "$env:USERPROFILE\Desktop\Stable Diffusion WebUI.lnk",
    "$env:USERPROFILE\Desktop\AI Art Tools Folder.lnk"
)

foreach ($shortcut in $shortcuts) {
    if (Test-Path $shortcut) {
        Remove-Item $shortcut -Force
        Write-Host "Removed: $shortcut" -ForegroundColor Green
    }
}

# Remove Start Menu folder
$startMenuFolder = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Wolf Clan AI Art Tools"
if (Test-Path $startMenuFolder) {
    Remove-Item $startMenuFolder -Recurse -Force
    Write-Host "Removed Start Menu folder" -ForegroundColor Green
}

# Remove registry entries
try {
    Remove-Item "HKCU:\Software\Wolf Clan AI Art Tools" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "Removed user registry entries" -ForegroundColor Green
} catch {
    Write-Host "Could not remove user registry entries (may not exist)" -ForegroundColor Yellow
}

# Remove file associations (requires admin privileges)
try {
    Remove-Item "HKCR:\.safetensors" -Force -ErrorAction SilentlyContinue
    Remove-Item "HKCR:\.ckpt" -Force -ErrorAction SilentlyContinue
    Remove-Item "HKCR:\AIArtModel" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "Removed file associations" -ForegroundColor Green
} catch {
    Write-Host "Could not remove file associations (may require administrator privileges)" -ForegroundColor Yellow
}

# Remove installation directory (if this script is not running from there)
$installDir = "C:\Users\Wolf King\AI-Art-Tools"
$currentDir = $PSScriptRoot

if ($currentDir -notlike "$installDir*") {
    if (Test-Path $installDir) {
        try {
            Remove-Item $installDir -Recurse -Force
            Write-Host "Removed installation directory: $installDir" -ForegroundColor Green
        } catch {
            Write-Host "Could not remove installation directory (files may be in use)" -ForegroundColor Yellow
            Write-Host "Please restart your computer and manually delete: $installDir" -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "Cannot remove installation directory while running from it." -ForegroundColor Yellow
    Write-Host "Please manually delete: $installDir after closing this window." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎯 Uninstallation completed!" -ForegroundColor Green
Write-Host ""
Write-Host "The following may need manual cleanup:" -ForegroundColor Cyan
Write-Host "- Any AI model files you downloaded" -ForegroundColor White
Write-Host "- Generated images in output folders" -ForegroundColor White
Write-Host "- Browser bookmarks to localhost URLs" -ForegroundColor White
Write-Host ""
Write-Host "Thank you for using Wolf Clan AI Art Tools! 🐺" -ForegroundColor Magenta

if (-not $Silent) {
    Read-Host "Press Enter to exit"
}
