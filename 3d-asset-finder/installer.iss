[Setup]
AppId={{A1B2C3D4-E5F6-7890-ABCD-EF1234567890}
AppName=Wolf Clan 3D Asset Finder
AppVersion=1.0.0
AppVerName=Wolf Clan 3D Asset Finder 1.0.0
AppPublisher=Wolf Clan
AppPublisherURL=https://wolfclan.io
AppSupportURL=https://wolfclan.io/support
AppUpdatesURL=https://wolfclan.io/updates
DefaultDirName={autopf}\Wolf Clan 3D Asset Finder
DefaultGroupName=Wolf Clan 3D Asset Finder
AllowNoIcons=yes
LicenseFile=LICENSE
OutputDir=dist
OutputBaseFilename=Wolf-Clan-3D-Asset-Finder-Setup-v1.0.0
SetupIconFile=assets\icon.ico
Compression=lzma
SolidCompression=yes
WizardStyle=modern

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked
Name: "quicklaunchicon"; Description: "{cm:CreateQuickLaunchIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked; OnlyBelowVersion: 0,6.1

[Files]
Source: "dist\Wolf Clan 3D Asset Finder-win32-x64\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\Wolf Clan 3D Asset Finder"; Filename: "{app}\Wolf Clan 3D Asset Finder.exe"; IconFilename: "{app}\resources\app\assets\icon.ico"
Name: "{group}\{cm:UninstallProgram,Wolf Clan 3D Asset Finder}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\Wolf Clan 3D Asset Finder"; Filename: "{app}\Wolf Clan 3D Asset Finder.exe"; IconFilename: "{app}\resources\app\assets\icon.ico"; Tasks: desktopicon
Name: "{userappdata}\Microsoft\Internet Explorer\Quick Launch\Wolf Clan 3D Asset Finder"; Filename: "{app}\Wolf Clan 3D Asset Finder.exe"; Tasks: quicklaunchicon

[Run]
Filename: "{app}\Wolf Clan 3D Asset Finder.exe"; Description: "{cm:LaunchProgram,Wolf Clan 3D Asset Finder}"; Flags: nowait postinstall skipifsilent
