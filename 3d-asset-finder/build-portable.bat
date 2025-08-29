@echo off
echo Building Wolf Clan 3D Asset Finder...
echo.

REM Create build directory
if exist "build" rd /s /q "build"
mkdir "build"
mkdir "build\Wolf-Clan-3D-Asset-Finder"

REM Copy all necessary files
echo Copying application files...
xcopy "main.js" "build\Wolf-Clan-3D-Asset-Finder\" /Y
xcopy "preload.js" "build\Wolf-Clan-3D-Asset-Finder\" /Y
xcopy "package.json" "build\Wolf-Clan-3D-Asset-Finder\" /Y
xcopy "renderer" "build\Wolf-Clan-3D-Asset-Finder\renderer\" /E /I /Y
xcopy "src" "build\Wolf-Clan-3D-Asset-Finder\src\" /E /I /Y

REM Copy node_modules (this might take a while)
echo Copying dependencies (this may take a few minutes)...
xcopy "node_modules" "build\Wolf-Clan-3D-Asset-Finder\node_modules\" /E /I /Y /Q

REM Create a launcher script
echo Creating launcher...
echo @echo off > "build\Wolf-Clan-3D-Asset-Finder\start.bat"
echo cd /d "%%~dp0" >> "build\Wolf-Clan-3D-Asset-Finder\start.bat"
echo node_modules\.bin\electron . >> "build\Wolf-Clan-3D-Asset-Finder\start.bat"
echo pause >> "build\Wolf-Clan-3D-Asset-Finder\start.bat"

REM Create a README for the build
echo Creating installation instructions...
echo Wolf Clan 3D Asset Finder - Portable Build > "build\Wolf-Clan-3D-Asset-Finder\README-INSTALL.txt"
echo. >> "build\Wolf-Clan-3D-Asset-Finder\README-INSTALL.txt"
echo To run the application: >> "build\Wolf-Clan-3D-Asset-Finder\README-INSTALL.txt"
echo 1. Double-click start.bat to launch the application >> "build\Wolf-Clan-3D-Asset-Finder\README-INSTALL.txt"
echo 2. Or run: npm start (if you have npm installed) >> "build\Wolf-Clan-3D-Asset-Finder\README-INSTALL.txt"
echo. >> "build\Wolf-Clan-3D-Asset-Finder\README-INSTALL.txt"
echo Requirements: >> "build\Wolf-Clan-3D-Asset-Finder\README-INSTALL.txt"
echo - Node.js 16+ (included in portable version) >> "build\Wolf-Clan-3D-Asset-Finder\README-INSTALL.txt"
echo - Internet connection for downloading assets >> "build\Wolf-Clan-3D-Asset-Finder\README-INSTALL.txt"
echo - Optional: Blender for format conversion >> "build\Wolf-Clan-3D-Asset-Finder\README-INSTALL.txt"

REM Create ZIP package
echo Creating ZIP package...
powershell -Command "Compress-Archive -Path 'build\Wolf-Clan-3D-Asset-Finder' -DestinationPath 'Wolf-Clan-3D-Asset-Finder-v1.0.0-Windows.zip' -Force"

echo.
echo ✅ Build complete!
echo 📦 Package created: Wolf-Clan-3D-Asset-Finder-v1.0.0-Windows.zip
echo 📁 Extracted files in: build\Wolf-Clan-3D-Asset-Finder\
echo.
echo To test: cd into build\Wolf-Clan-3D-Asset-Finder and run start.bat
echo.
pause
