@echo off
setlocal
cd /d "%~dp0"
echo Starting Dream Recorder file demo...
echo Project: %CD%
npm exec --yes pnpm@10.33.2 -- demo:file:web
pause
