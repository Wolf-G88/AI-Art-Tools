# Wolf Clan AI Art Tools - Master Installer Creator
# This script builds the complete Windows installer

param(
    [switch]$BuildNSIS = $true,
    [switch]$CreatePortable = $true
)

$ErrorActionPreference = "Continue"
$InstallerDir = "C:\Users\Wolf King\AI-Art-Tools\Installer"
$SourceDir = "C:\Users\Wolf King\AI-Art-Tools"

Write-Host "🎨 Wolf Clan AI Art Tools - Installer Creator" -ForegroundColor Magenta
Write-Host "===============================================" -ForegroundColor Magenta
Write-Host ""

# Check if NSIS is available
$nsisPath = Get-Command "makensis.exe" -ErrorAction SilentlyContinue
if (-not $nsisPath) {
    $nsisPath = Get-ChildItem -Path "${env:ProgramFiles}\NSIS", "${env:ProgramFiles(x86)}\NSIS" -Name "makensis.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($nsisPath) {
        $nsisPath = $nsisPath.FullName
    }
}

if ($BuildNSIS) {
    if (-not $nsisPath) {
        Write-Host "❌ NSIS not found. Installing NSIS..." -ForegroundColor Red
        winget install -e --id NSIS.NSIS
        
        # Try to find NSIS again
        $nsisPath = Get-ChildItem -Path "${env:ProgramFiles}\NSIS", "${env:ProgramFiles(x86)}\NSIS" -Name "makensis.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($nsisPath) {
            $nsisPath = $nsisPath.FullName
        }
    }

    if ($nsisPath) {
        Write-Host "✅ Found NSIS at: $nsisPath" -ForegroundColor Green
        
        # Build the installer
        Write-Host ""
        Write-Host "🔨 Building NSIS installer..." -ForegroundColor Yellow
        Set-Location $InstallerDir
        
        $process = Start-Process -FilePath $nsisPath -ArgumentList "WolfClanAIArtTools.nsi" -Wait -NoNewWindow -PassThru
        
        if ($process.ExitCode -eq 0) {
            Write-Host "✅ NSIS installer created successfully!" -ForegroundColor Green
            
            if (Test-Path "$InstallerDir\Wolf_Clan_AI_Art_Tools_Installer.exe") {
                $installerSize = [math]::Round((Get-Item "$InstallerDir\Wolf_Clan_AI_Art_Tools_Installer.exe").Length / 1MB, 2)
                Write-Host "📦 Installer size: ${installerSize} MB" -ForegroundColor Cyan
            }
        } else {
            Write-Host "❌ NSIS compilation failed with exit code: $($process.ExitCode)" -ForegroundColor Red
        }
    } else {
        Write-Host "❌ Could not find or install NSIS" -ForegroundColor Red
    }
}

if ($CreatePortable) {
    Write-Host ""
    Write-Host "📁 Creating portable version..." -ForegroundColor Yellow
    
    $portableDir = "$InstallerDir\Wolf_Clan_AI_Art_Tools_Portable"
    
    if (Test-Path $portableDir) {
        Remove-Item $portableDir -Recurse -Force
    }
    
    New-Item -ItemType Directory -Path $portableDir -Force | Out-Null
    
    # Copy essential files
    Copy-Item "$SourceDir\ComfyUI" -Destination "$portableDir\ComfyUI" -Recurse -Force
    Copy-Item "$SourceDir\stable-diffusion-webui" -Destination "$portableDir\stable-diffusion-webui" -Recurse -Force
    Copy-Item "$InstallerDir\Icons" -Destination "$portableDir\Icons" -Recurse -Force
    Copy-Item "$SourceDir\AI_ART_SETUP_GUIDE.md" -Destination "$portableDir\AI_ART_SETUP_GUIDE.md" -Force
    Copy-Item "$InstallerDir\LICENSE.txt" -Destination "$portableDir\LICENSE.txt" -Force
    Copy-Item "$InstallerDir\Uninstall.ps1" -Destination "$portableDir\Uninstall.ps1" -Force
    
    # Create portable launcher scripts
    $comfyScript = @'
@echo off
title Wolf Clan AI Art Tools - ComfyUI
cd /d "%~dp0ComfyUI"
call venv\Scripts\activate.bat
python main.py --auto-launch --cpu
pause
'@
    $comfyScript | Out-File -FilePath "$portableDir\Launch_ComfyUI.bat" -Encoding ASCII
    
    $comfyGpuScript = @'
@echo off
title Wolf Clan AI Art Tools - ComfyUI (GPU)
cd /d "%~dp0ComfyUI"
call venv\Scripts\activate.bat
python main.py --auto-launch
pause
'@
    $comfyGpuScript | Out-File -FilePath "$portableDir\Launch_ComfyUI_GPU.bat" -Encoding ASCII
    
    $sdScript = @'
@echo off
title Wolf Clan AI Art Tools - Stable Diffusion WebUI
cd /d "%~dp0stable-diffusion-webui"
call launch_fixed.bat
'@
    $sdScript | Out-File -FilePath "$portableDir\Launch_StableDiffusion.bat" -Encoding ASCII
    
    # Create README
    $readmeContent = @'
# Wolf Clan AI Art Tools - Portable Version

This is the portable version of Wolf Clan AI Art Tools.
No installation required - just run the launcher scripts!

## Quick Start

1. **Launch_ComfyUI.bat** - Start ComfyUI (CPU mode, compatible)
2. **Launch_ComfyUI_GPU.bat** - Start ComfyUI (GPU mode, faster if CUDA available)  
3. **Launch_StableDiffusion.bat** - Start Stable Diffusion WebUI
4. **AI_ART_SETUP_GUIDE.md** - Complete setup guide and documentation

## Requirements

- Windows 10/11
- Python 3.11+ (for GPU features, install CUDA-enabled PyTorch)
- At least 8GB RAM (16GB+ recommended)
- GPU with 4GB+ VRAM for best performance (optional)

## Getting Models

Download AI models from:
- CivitAI.com (best for furry/anthropomorphic models)
- Hugging Face (official models)

Place models in:
- ComfyUI\models\checkpoints\ (for .safetensors/.ckpt files)
- ComfyUI\models\loras\ (for LoRA files)

## Support

Created by Wolf King for the Wolf Clan Family.
Check AI_ART_SETUP_GUIDE.md for detailed instructions.

Happy creating! 🎨🐺
'@
    $readmeContent | Out-File -FilePath "$portableDir\README.md" -Encoding UTF8
    
    Write-Host "✅ Portable version created!" -ForegroundColor Green
    Write-Host "📁 Location: $portableDir" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "🎉 Installation package creation completed!" -ForegroundColor Green
Write-Host ""
Write-Host "📦 Available packages:" -ForegroundColor Cyan
if (Test-Path "$InstallerDir\Wolf_Clan_AI_Art_Tools_Installer.exe") {
    Write-Host "   ✅ NSIS Installer: Wolf_Clan_AI_Art_Tools_Installer.exe" -ForegroundColor White
}
if (Test-Path "$InstallerDir\Wolf_Clan_AI_Art_Tools_Portable") {
    Write-Host "   ✅ Portable Version: Wolf_Clan_AI_Art_Tools_Portable\" -ForegroundColor White
}
Write-Host ""
Write-Host "🚀 Ready for distribution!" -ForegroundColor Yellow

# Open installer directory
Start-Process explorer.exe -ArgumentList $InstallerDir
