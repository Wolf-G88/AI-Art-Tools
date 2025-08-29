# Wolf Clan Project Template - Professional Windows Installer Creator
# Created by Wolf King for the Wolf Clan Family
# Use this template for all future projects

param(
    [Parameter(Mandatory=$true)]
    [string]$ProjectName,
    
    [Parameter(Mandatory=$true)]
    [string]$ProjectPath,
    
    [string]$Description = "Wolf Clan Software Project",
    [string]$Version = "1.0.0",
    [switch]$CreateDesktopShortcuts = $true,
    [switch]$CreateStartMenu = $true,
    [switch]$CreatePortable = $true
)

$ErrorActionPreference = "Continue"

Write-Host "🐺 Wolf Clan Project Installer Creator" -ForegroundColor Magenta
Write-Host "=======================================" -ForegroundColor Magenta
Write-Host ""
Write-Host "Project: $ProjectName" -ForegroundColor Cyan
Write-Host "Path: $ProjectPath" -ForegroundColor Cyan
Write-Host "Version: $Version" -ForegroundColor Cyan
Write-Host ""

# Create installer directory structure
$installerDir = "$ProjectPath\Installer"
$iconsDir = "$installerDir\Icons"

New-Item -ItemType Directory -Path $installerDir -Force | Out-Null
New-Item -ItemType Directory -Path $iconsDir -Force | Out-Null

Write-Host "✅ Created installer directory structure" -ForegroundColor Green

# Create custom icon generation script
$iconScript = @"
Add-Type -AssemblyName System.Drawing

function Create-WolfClanIcon {
    param([string]`$FilePath, [string]`$Text, [System.Drawing.Color]`$BackColor, [int]`$Size = 256)
    
    `$bitmap = New-Object System.Drawing.Bitmap(`$Size, `$Size)
    `$graphics = [System.Drawing.Graphics]::FromImage(`$bitmap)
    `$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    
    # Wolf Clan gradient background
    `$brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.Point(0, 0)),
        (New-Object System.Drawing.Point(`$Size, `$Size)),
        `$BackColor,
        [System.Drawing.Color]::FromArgb(255, [Math]::Max(0, `$BackColor.R - 60), [Math]::Max(0, `$BackColor.G - 60), [Math]::Max(0, `$BackColor.B - 60))
    )
    `$graphics.FillEllipse(`$brush, 10, 10, `$Size - 20, `$Size - 20)
    
    # Add Wolf Clan text/logo
    `$font = New-Object System.Drawing.Font("Segoe UI", [Math]::Floor(`$Size / 10), [System.Drawing.FontStyle]::Bold)
    `$textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    `$stringFormat = New-Object System.Drawing.StringFormat
    `$stringFormat.Alignment = [System.Drawing.StringAlignment]::Center
    `$stringFormat.LineAlignment = [System.Drawing.StringAlignment]::Center
    
    `$rectF = New-Object System.Drawing.RectangleF(0, 0, `$Size, `$Size)
    `$graphics.DrawString(`$Text, `$font, `$textBrush, `$rectF, `$stringFormat)
    
    `$bitmap.Save(`$FilePath, [System.Drawing.Imaging.ImageFormat]::Png)
    
    # Cleanup
    `$graphics.Dispose(); `$bitmap.Dispose(); `$brush.Dispose()
    `$font.Dispose(); `$textBrush.Dispose(); `$stringFormat.Dispose()
}

Create-WolfClanIcon -FilePath "$iconsDir\$ProjectName.png" -Text "$ProjectName" -BackColor ([System.Drawing.Color]::DarkSlateBlue)
Write-Host "Created icon: $ProjectName.png"
"@

$iconScript | Out-File -FilePath "$installerDir\CreateIcon.ps1" -Encoding UTF8

# Generate the icon
PowerShell -ExecutionPolicy Bypass -File "$installerDir\CreateIcon.ps1"

# Create shortcut generation script
$shortcutScript = @"
`$DesktopPath = [Environment]::GetFolderPath("Desktop")
`$StartMenuPath = [Environment]::GetFolderPath("Programs")
`$WshShell = New-Object -ComObject WScript.Shell

if ($CreateStartMenu) {
    `$StartMenuFolder = "`$StartMenuPath\Wolf Clan `$ProjectName"
    New-Item -ItemType Directory -Path `$StartMenuFolder -Force | Out-Null
}

function Create-WolfClanShortcut {
    param([string]`$ShortcutPath, [string]`$TargetPath, [string]`$WorkingDir, [string]`$IconPath, [string]`$Description)
    `$Shortcut = `$WshShell.CreateShortcut(`$ShortcutPath)
    `$Shortcut.TargetPath = `$TargetPath
    `$Shortcut.WorkingDirectory = `$WorkingDir
    `$Shortcut.IconLocation = `$IconPath
    `$Shortcut.Description = `$Description
    `$Shortcut.Save()
    Write-Host "Created: `$ShortcutPath" -ForegroundColor Green
}

# Add your specific shortcuts here based on project type
"@

$shortcutScript | Out-File -FilePath "$installerDir\CreateShortcuts.ps1" -Encoding UTF8

# Create license template
$license = @"
$ProjectName - License Agreement

Copyright (c) 2025 Wolf King, Wolf Clan Family

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

Created by Wolf King for the Wolf Clan Family.
Part of the Wolf Clan Family OS ecosystem.
"@

$license | Out-File -FilePath "$installerDir\LICENSE.txt" -Encoding UTF8

# Create NSIS template
$nsisTemplate = @"
; NSIS Installer Script for $ProjectName
; Created by Wolf King for Wolf Clan Family

!include "MUI2.nsh"

Name "$ProjectName"
OutFile "${ProjectName}_Installer.exe"
InstallDir "`$PROGRAMFILES64\Wolf Clan $ProjectName"
RequestExecutionLevel admin

!define MUI_ICON "Icons\$ProjectName.png"
!define MUI_UNICON "Icons\$ProjectName.png"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "LICENSE.txt"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_WELCOME
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"

VIAddVersionKey "ProductName" "$ProjectName"
VIAddVersionKey "CompanyName" "Wolf Clan Family"
VIAddVersionKey "LegalCopyright" "© Wolf King 2025"
VIAddVersionKey "FileDescription" "$ProjectName - $Description"
VIAddVersionKey "FileVersion" "$Version"

Section "Core Files" SecCore
  SectionIn RO
  SetOutPath `$INSTDIR
  
  ; Add your files here
  ; File /r "..\*.*"
  
  WriteRegStr HKCU "Software\Wolf Clan $ProjectName" "" `$INSTDIR
  WriteUninstaller "`$INSTDIR\Uninstall.exe"
  
  ; Add to Programs and Features
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClan$ProjectName" "DisplayName" "$ProjectName"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClan$ProjectName" "UninstallString" "`$INSTDIR\Uninstall.exe"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClan$ProjectName" "Publisher" "Wolf Clan Family"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClan$ProjectName" "DisplayVersion" "$Version"
SectionEnd

Section "Desktop Shortcuts" SecShortcuts
  ; Add your shortcuts here
SectionEnd

Section "Uninstall"
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClan$ProjectName"
  DeleteRegKey HKCU "Software\Wolf Clan $ProjectName"
  RMDir /r "`$INSTDIR"
SectionEnd
"@

$nsisTemplate | Out-File -FilePath "$installerDir\${ProjectName}.nsi" -Encoding UTF8

Write-Host ""
Write-Host "🎉 Wolf Clan project installer template created!" -ForegroundColor Green
Write-Host ""
Write-Host "📁 Installer files created:" -ForegroundColor Cyan
Write-Host "   ✅ $installerDir\CreateIcon.ps1" -ForegroundColor White
Write-Host "   ✅ $installerDir\CreateShortcuts.ps1" -ForegroundColor White  
Write-Host "   ✅ $installerDir\LICENSE.txt" -ForegroundColor White
Write-Host "   ✅ $installerDir\${ProjectName}.nsi" -ForegroundColor White
Write-Host "   ✅ $iconsDir\${ProjectName}.png" -ForegroundColor White
Write-Host ""
Write-Host "🔧 Next steps:" -ForegroundColor Yellow
Write-Host "   1. Customize the NSIS script for your project" -ForegroundColor White
Write-Host "   2. Add specific shortcuts to CreateShortcuts.ps1" -ForegroundColor White
Write-Host "   3. Run CreateShortcuts.ps1 to test" -ForegroundColor White
Write-Host "   4. Compile with NSIS: makensis ${ProjectName}.nsi" -ForegroundColor White
Write-Host ""
Write-Host "🐺 Wolf Clan Family OS Ready!" -ForegroundColor Magenta
