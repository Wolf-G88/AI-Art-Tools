; NSIS Installer Script for Wolf Clan AI Art Tools
; Created for Wolf King

;--------------------------------
; Include Modern UI
!include "MUI2.nsh"
!include "FileFunc.nsh"

;--------------------------------
; General

; Name and file
Name "Wolf Clan AI Art Tools"
OutFile "Wolf_Clan_AI_Art_Tools_Installer.exe"
Unicode True

; Default installation folder
InstallDir "$PROGRAMFILES64\Wolf Clan AI Art Tools"

; Get installation folder from registry if available
InstallDirRegKey HKCU "Software\Wolf Clan AI Art Tools" ""

; Request application privileges for Windows Vista/7/8/10/11
RequestExecutionLevel admin

;--------------------------------
; Interface Settings

!define MUI_ABORTWARNING
!define MUI_ICON "Icons\AIArtTools.png"
!define MUI_UNICON "Icons\AIArtTools.png"

;--------------------------------
; Pages

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "LICENSE.txt"
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_WELCOME
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH

;--------------------------------
; Languages

!insertmacro MUI_LANGUAGE "English"

;--------------------------------
; Version Information

VIAddVersionKey "ProductName" "Wolf Clan AI Art Tools"
VIAddVersionKey "Comments" "Professional AI Art Generation Suite for Furry Art"
VIAddVersionKey "CompanyName" "Wolf Clan Family"
VIAddVersionKey "LegalTrademarks" "Wolf Clan AI Art Tools"
VIAddVersionKey "LegalCopyright" "© Wolf King 2025"
VIAddVersionKey "FileDescription" "Wolf Clan AI Art Tools Installer"
VIAddVersionKey "FileVersion" "1.0.0"
VIProductVersion "1.0.0.0"

;--------------------------------
; Installer Sections

Section "Core AI Art Tools" SecCore
  SectionIn RO

  ; Set output path to the installation directory
  SetOutPath $INSTDIR

  ; Copy main files
  File /r "..\ComfyUI\*.*"
  File /r "..\stable-diffusion-webui\*.*" 
  File /r "..\Installer\*.*"
  File "..\AI_ART_SETUP_GUIDE.md"

  ; Store installation folder
  WriteRegStr HKCU "Software\Wolf Clan AI Art Tools" "" $INSTDIR

  ; Create uninstaller
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  ; Add to Add/Remove Programs
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClanAIArtTools" "DisplayName" "Wolf Clan AI Art Tools"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClanAIArtTools" "UninstallString" "$INSTDIR\Uninstall.exe"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClanAIArtTools" "DisplayIcon" "$INSTDIR\Installer\Icons\AIArtTools.png"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClanAIArtTools" "Publisher" "Wolf Clan Family"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClanAIArtTools" "DisplayVersion" "1.0.0"
  WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClanAIArtTools" "NoModify" 1
  WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClanAIArtTools" "NoRepair" 1

SectionEnd

Section "Desktop Shortcuts" SecShortcuts
  ; Create desktop shortcuts
  CreateShortCut "$DESKTOP\ComfyUI - AI Art.lnk" "$INSTDIR\ComfyUI\venv\Scripts\python.exe" "main.py --auto-launch --cpu" "$INSTDIR\ComfyUI" "$INSTDIR\Installer\Icons\ComfyUI.png"
  CreateShortCut "$DESKTOP\ComfyUI - AI Art (GPU).lnk" "$INSTDIR\ComfyUI\venv\Scripts\python.exe" "main.py --auto-launch" "$INSTDIR\ComfyUI" "$INSTDIR\Installer\Icons\ComfyUI.png"
  CreateShortCut "$DESKTOP\Stable Diffusion WebUI.lnk" "$INSTDIR\stable-diffusion-webui\launch_fixed.bat" "" "$INSTDIR\stable-diffusion-webui" "$INSTDIR\Installer\Icons\StableDiffusion.png"
  CreateShortCut "$DESKTOP\AI Art Tools Folder.lnk" "$INSTDIR" "" "" "$INSTDIR\Installer\Icons\AIArtTools.png"
SectionEnd

Section "Start Menu Shortcuts" SecStartMenu
  ; Create start menu folder
  CreateDirectory "$SMPROGRAMS\Wolf Clan AI Art Tools"
  
  ; Create start menu shortcuts
  CreateShortCut "$SMPROGRAMS\Wolf Clan AI Art Tools\ComfyUI - AI Art.lnk" "$INSTDIR\ComfyUI\venv\Scripts\python.exe" "main.py --auto-launch --cpu" "$INSTDIR\ComfyUI" "$INSTDIR\Installer\Icons\ComfyUI.png"
  CreateShortCut "$SMPROGRAMS\Wolf Clan AI Art Tools\ComfyUI - AI Art (GPU).lnk" "$INSTDIR\ComfyUI\venv\Scripts\python.exe" "main.py --auto-launch" "$INSTDIR\ComfyUI" "$INSTDIR\Installer\Icons\ComfyUI.png"
  CreateShortCut "$SMPROGRAMS\Wolf Clan AI Art Tools\Stable Diffusion WebUI.lnk" "$INSTDIR\stable-diffusion-webui\launch_fixed.bat" "" "$INSTDIR\stable-diffusion-webui" "$INSTDIR\Installer\Icons\StableDiffusion.png"
  CreateShortCut "$SMPROGRAMS\Wolf Clan AI Art Tools\AI Art Tools Folder.lnk" "$INSTDIR" "" "" "$INSTDIR\Installer\Icons\AIArtTools.png"
  CreateShortCut "$SMPROGRAMS\Wolf Clan AI Art Tools\Setup Guide.lnk" "$INSTDIR\AI_ART_SETUP_GUIDE.md" "" "" "$INSTDIR\Installer\Icons\AIArtTools.png"
  CreateShortCut "$SMPROGRAMS\Wolf Clan AI Art Tools\Uninstall.lnk" "$INSTDIR\Uninstall.exe" "" "" "$INSTDIR\Installer\Icons\AIArtTools.png"
SectionEnd

Section "File Associations" SecFileAssoc
  ; Associate .safetensors files with AI Art Tools
  WriteRegStr HKCR ".safetensors" "" "AIArtModel"
  WriteRegStr HKCR "AIArtModel" "" "AI Art Model File"
  WriteRegStr HKCR "AIArtModel\DefaultIcon" "" "$INSTDIR\Installer\Icons\AIArtTools.png"
  WriteRegStr HKCR "AIArtModel\shell\open\command" "" '"$INSTDIR\ComfyUI\venv\Scripts\python.exe" "$INSTDIR\ComfyUI\main.py"'

  ; Associate .ckpt files with AI Art Tools
  WriteRegStr HKCR ".ckpt" "" "AIArtModel"
SectionEnd

;--------------------------------
; Descriptions

; Language strings
LangString DESC_SecCore ${LANG_ENGLISH} "Core AI Art Tools including ComfyUI and Stable Diffusion WebUI"
LangString DESC_SecShortcuts ${LANG_ENGLISH} "Create desktop shortcuts for easy access"
LangString DESC_SecStartMenu ${LANG_ENGLISH} "Add shortcuts to Start Menu"
LangString DESC_SecFileAssoc ${LANG_ENGLISH} "Associate AI model files (.safetensors, .ckpt) with AI Art Tools"

; Assign language strings to sections
!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecCore} $(DESC_SecCore)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecShortcuts} $(DESC_SecShortcuts)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecStartMenu} $(DESC_SecStartMenu)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecFileAssoc} $(DESC_SecFileAssoc)
!insertmacro MUI_FUNCTION_DESCRIPTION_END

;--------------------------------
; Uninstaller

Section "Uninstall"

  ; Remove registry keys
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\WolfClanAIArtTools"
  DeleteRegKey HKCU "Software\Wolf Clan AI Art Tools"
  
  ; Remove file associations
  DeleteRegKey HKCR ".safetensors"
  DeleteRegKey HKCR ".ckpt" 
  DeleteRegKey HKCR "AIArtModel"

  ; Remove files and uninstaller
  RMDir /r "$INSTDIR"

  ; Remove shortcuts
  Delete "$DESKTOP\ComfyUI - AI Art.lnk"
  Delete "$DESKTOP\ComfyUI - AI Art (GPU).lnk" 
  Delete "$DESKTOP\Stable Diffusion WebUI.lnk"
  Delete "$DESKTOP\AI Art Tools Folder.lnk"

  ; Remove start menu folder
  RMDir /r "$SMPROGRAMS\Wolf Clan AI Art Tools"

SectionEnd

;--------------------------------
; Functions

Function .onInit
  ; Check if already installed
  ReadRegStr $R0 HKCU "Software\Wolf Clan AI Art Tools" ""
  StrCmp $R0 "" done

  MessageBox MB_OKCANCEL|MB_ICONEXCLAMATION \
  "Wolf Clan AI Art Tools is already installed. $\n$\nClick `OK` to remove the \
  previous version or `Cancel` to cancel this upgrade." \
  IDOK uninst
  Abort

  uninst:
    ClearErrors
    ExecWait '$R0\Uninstall.exe _?=$R0'
    
    IfErrors no_remove_uninstaller done
      Delete $R0\Uninstaller.exe
      RMDir $R0
    no_remove_uninstaller:
  
  done:
FunctionEnd
