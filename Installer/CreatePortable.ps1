# Wolf Clan AI Art Tools - Portable Version Creator

$ErrorActionPreference = "Continue"
$InstallerDir = "C:\Users\Wolf King\AI-Art-Tools\Installer"
$SourceDir = "C:\Users\Wolf King\AI-Art-Tools"

Write-Host "Creating Wolf Clan AI Art Tools Portable Version..." -ForegroundColor Magenta

$portableDir = "$InstallerDir\Wolf_Clan_AI_Art_Tools_Portable"

if (Test-Path $portableDir) {
    Remove-Item $portableDir -Recurse -Force
}

New-Item -ItemType Directory -Path $portableDir -Force | Out-Null

# Copy essential files
Write-Host "Copying ComfyUI..." -ForegroundColor Yellow
Copy-Item "$SourceDir\ComfyUI" -Destination "$portableDir\ComfyUI" -Recurse -Force

Write-Host "Copying Stable Diffusion WebUI..." -ForegroundColor Yellow
Copy-Item "$SourceDir\stable-diffusion-webui" -Destination "$portableDir\stable-diffusion-webui" -Recurse -Force

Write-Host "Copying icons and documentation..." -ForegroundColor Yellow
Copy-Item "$InstallerDir\Icons" -Destination "$portableDir\Icons" -Recurse -Force
Copy-Item "$SourceDir\AI_ART_SETUP_GUIDE.md" -Destination "$portableDir\AI_ART_SETUP_GUIDE.md" -Force
Copy-Item "$InstallerDir\LICENSE.txt" -Destination "$portableDir\LICENSE.txt" -Force

# Create launcher scripts
Write-Host "Creating launcher scripts..." -ForegroundColor Yellow

$comfyLauncher = @'
@echo off
title Wolf Clan AI Art Tools - ComfyUI
cd /d "%~dp0ComfyUI"
call venv\Scripts\activate.bat
python main.py --auto-launch --cpu
pause
'@
$comfyLauncher | Out-File -FilePath "$portableDir\Launch_ComfyUI.bat" -Encoding ASCII

$comfyGpuLauncher = @'
@echo off
title Wolf Clan AI Art Tools - ComfyUI (GPU)
cd /d "%~dp0ComfyUI"
call venv\Scripts\activate.bat
python main.py --auto-launch
pause
'@
$comfyGpuLauncher | Out-File -FilePath "$portableDir\Launch_ComfyUI_GPU.bat" -Encoding ASCII

$sdLauncher = @'
@echo off
title Wolf Clan AI Art Tools - Stable Diffusion WebUI
cd /d "%~dp0stable-diffusion-webui"
call launch_fixed.bat
'@
$sdLauncher | Out-File -FilePath "$portableDir\Launch_StableDiffusion.bat" -Encoding ASCII

# Create README
$readme = @'
# Wolf Clan AI Art Tools - Portable Version

Created by Wolf King for the Wolf Clan Family

## Quick Start

1. **Launch_ComfyUI.bat** - Start ComfyUI (CPU mode, stable)
2. **Launch_ComfyUI_GPU.bat** - Start ComfyUI (GPU mode, faster)  
3. **Launch_StableDiffusion.bat** - Start Stable Diffusion WebUI

## Getting Models

Download from CivitAI.com or Hugging Face and place in:
- ComfyUI\models\checkpoints\ 
- ComfyUI\models\loras\

## Documentation

See AI_ART_SETUP_GUIDE.md for complete instructions.

Happy creating furry art! 🎨🐺
'@
$readme | Out-File -FilePath "$portableDir\README.md" -Encoding UTF8

Write-Host "Portable version created successfully!" -ForegroundColor Green
Write-Host "Location: $portableDir" -ForegroundColor Cyan

# Calculate size
$totalSize = [math]::Round((Get-ChildItem $portableDir -Recurse | Measure-Object -Property Length -Sum).Sum / 1GB, 2)
Write-Host "Total size: ${totalSize} GB" -ForegroundColor Cyan

# Open the directory
Start-Process explorer.exe -ArgumentList $portableDir
