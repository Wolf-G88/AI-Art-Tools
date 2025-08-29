# PowerShell script to create desktop shortcuts for AI Art Tools
param(
    [switch]$Desktop = $true,
    [switch]$StartMenu = $true
)

# Get desktop and start menu paths
$DesktopPath = [Environment]::GetFolderPath("Desktop")
$StartMenuPath = [Environment]::GetFolderPath("Programs")
$AIArtToolsPath = "C:\Users\Wolf King\AI-Art-Tools"

# Create COM object for shortcuts
$WshShell = New-Object -ComObject WScript.Shell

Write-Host "Creating shortcuts for AI Art Tools..."

# Function to create a shortcut
function Create-Shortcut {
    param(
        [string]$ShortcutPath,
        [string]$TargetPath,
        [string]$Arguments = "",
        [string]$WorkingDirectory,
        [string]$IconLocation,
        [string]$Description
    )
    
    $Shortcut = $WshShell.CreateShortcut($ShortcutPath)
    $Shortcut.TargetPath = $TargetPath
    $Shortcut.Arguments = $Arguments
    $Shortcut.WorkingDirectory = $WorkingDirectory
    $Shortcut.IconLocation = $IconLocation
    $Shortcut.Description = $Description
    $Shortcut.Save()
    
    Write-Host "Created: $ShortcutPath"
}

# Create Start Menu folder
if ($StartMenu) {
    $StartMenuFolder = "$StartMenuPath\Wolf Clan AI Art Tools"
    if (-not (Test-Path $StartMenuFolder)) {
        New-Item -ItemType Directory -Path $StartMenuFolder -Force | Out-Null
    }
}

# ComfyUI Shortcut
if ($Desktop) {
    Create-Shortcut -ShortcutPath "$DesktopPath\ComfyUI - AI Art.lnk" `
        -TargetPath "$AIArtToolsPath\ComfyUI\venv\Scripts\python.exe" `
        -Arguments "main.py --auto-launch --cpu" `
        -WorkingDirectory "$AIArtToolsPath\ComfyUI" `
        -IconLocation "$AIArtToolsPath\Installer\Icons\ComfyUI.png" `
        -Description "ComfyUI - Advanced AI Art Generation with Node-based Workflows"
}

if ($StartMenu) {
    Create-Shortcut -ShortcutPath "$StartMenuFolder\ComfyUI - AI Art.lnk" `
        -TargetPath "$AIArtToolsPath\ComfyUI\venv\Scripts\python.exe" `
        -Arguments "main.py --auto-launch --cpu" `
        -WorkingDirectory "$AIArtToolsPath\ComfyUI" `
        -IconLocation "$AIArtToolsPath\Installer\Icons\ComfyUI.png" `
        -Description "ComfyUI - Advanced AI Art Generation with Node-based Workflows"
}

# ComfyUI GPU Version Shortcut
if ($Desktop) {
    Create-Shortcut -ShortcutPath "$DesktopPath\ComfyUI - AI Art (GPU).lnk" `
        -TargetPath "$AIArtToolsPath\ComfyUI\venv\Scripts\python.exe" `
        -Arguments "main.py --auto-launch" `
        -WorkingDirectory "$AIArtToolsPath\ComfyUI" `
        -IconLocation "$AIArtToolsPath\Installer\Icons\ComfyUI.png" `
        -Description "ComfyUI - AI Art Generation (GPU Accelerated)"
}

if ($StartMenu) {
    Create-Shortcut -ShortcutPath "$StartMenuFolder\ComfyUI - AI Art (GPU).lnk" `
        -TargetPath "$AIArtToolsPath\ComfyUI\venv\Scripts\python.exe" `
        -Arguments "main.py --auto-launch" `
        -WorkingDirectory "$AIArtToolsPath\ComfyUI" `
        -IconLocation "$AIArtToolsPath\Installer\Icons\ComfyUI.png" `
        -Description "ComfyUI - AI Art Generation (GPU Accelerated)"
}

# Stable Diffusion WebUI Shortcut
if ($Desktop) {
    Create-Shortcut -ShortcutPath "$DesktopPath\Stable Diffusion WebUI.lnk" `
        -TargetPath "$AIArtToolsPath\stable-diffusion-webui\launch_fixed.bat" `
        -WorkingDirectory "$AIArtToolsPath\stable-diffusion-webui" `
        -IconLocation "$AIArtToolsPath\Installer\Icons\StableDiffusion.png" `
        -Description "Stable Diffusion WebUI - Popular AI Art Generation Interface"
}

if ($StartMenu) {
    Create-Shortcut -ShortcutPath "$StartMenuFolder\Stable Diffusion WebUI.lnk" `
        -TargetPath "$AIArtToolsPath\stable-diffusion-webui\launch_fixed.bat" `
        -WorkingDirectory "$AIArtToolsPath\stable-diffusion-webui" `
        -IconLocation "$AIArtToolsPath\Installer\Icons\StableDiffusion.png" `
        -Description "Stable Diffusion WebUI - Popular AI Art Generation Interface"
}

# AI Art Tools Folder Shortcut
if ($Desktop) {
    Create-Shortcut -ShortcutPath "$DesktopPath\AI Art Tools Folder.lnk" `
        -TargetPath "$AIArtToolsPath" `
        -IconLocation "$AIArtToolsPath\Installer\Icons\AIArtTools.png" `
        -Description "Open AI Art Tools Installation Folder"
}

if ($StartMenu) {
    Create-Shortcut -ShortcutPath "$StartMenuFolder\AI Art Tools Folder.lnk" `
        -TargetPath "$AIArtToolsPath" `
        -IconLocation "$AIArtToolsPath\Installer\Icons\AIArtTools.png" `
        -Description "Open AI Art Tools Installation Folder"
    
    # Create shortcut to setup guide
    Create-Shortcut -ShortcutPath "$StartMenuFolder\Setup Guide.lnk" `
        -TargetPath "$AIArtToolsPath\AI_ART_SETUP_GUIDE.md" `
        -IconLocation "$AIArtToolsPath\Installer\Icons\AIArtTools.png" `
        -Description "AI Art Tools Setup Guide and Documentation"
}

Write-Host ""
Write-Host "🎨 AI Art Tools shortcuts created successfully!" -ForegroundColor Green
Write-Host "📁 Desktop shortcuts: $DesktopPath" -ForegroundColor Cyan
Write-Host "📂 Start Menu: $StartMenuPath\Wolf Clan AI Art Tools" -ForegroundColor Cyan
Write-Host ""
Write-Host "🚀 To get started:" -ForegroundColor Yellow
Write-Host "   1. Double-click 'ComfyUI - AI Art' on your desktop" -ForegroundColor White
Write-Host "   2. Download models from CivitAI or Hugging Face" -ForegroundColor White
Write-Host "   3. Start creating furry art!" -ForegroundColor White
