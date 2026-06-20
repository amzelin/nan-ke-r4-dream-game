@echo off
setlocal
cd /d "%~dp0"
echo Opening Dream Recorder API configuration...
%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -STA -File ".\scripts\configure-api.ps1"
if errorlevel 1 (
  echo.
  echo API configuration window failed to open.
)
pause
