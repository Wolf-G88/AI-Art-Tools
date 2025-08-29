@echo off
title Wolf Clan AI Art Tools - ComfyUI (GPU)
cd /d "%~dp0ComfyUI"
call venv\Scripts\activate.bat
python main.py --auto-launch
pause
