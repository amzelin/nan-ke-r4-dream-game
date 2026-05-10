@echo off
setlocal
cd /d "%~dp0"
echo Opening Dream Recorder API configuration...
powershell -NoProfile -ExecutionPolicy Bypass -File ".\scripts\configure-api.ps1"
if errorlevel 1 (
  echo.
  echo API configuration window failed to open.
  pause
)
