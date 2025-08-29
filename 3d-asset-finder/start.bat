@echo off
echo Starting 3D Asset AI Finder - Wolf Clan
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

REM Check if we're in the correct directory
if not exist package.json (
    echo Error: package.json not found
    echo Please run this script from the 3d-asset-finder directory
    pause
    exit /b 1
)

REM Check if dependencies are installed
if not exist node_modules (
    echo Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo Error: Failed to install dependencies
        pause
        exit /b 1
    )
)

REM Start the application
echo Launching 3D Asset AI Finder...
npm start

pause
