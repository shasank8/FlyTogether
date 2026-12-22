@echo off
setlocal
title FlyTogether - Local website
cd /d "%~dp0" || goto failed
echo Starting FlyTogether...
set "runtime=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1215-218-0_26.1215.218.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"
if not exist "%runtime%" set "runtime=node"
if /i "%~1"=="--no-browser" goto test
"%runtime%" launch.mjs
if errorlevel 1 goto failed
echo If your browser did not open, go to http://127.0.0.1:4317/
pause
exit /b 0
:test
"%runtime%" launch.mjs --no-browser
exit /b %errorlevel%
:failed
echo FlyTogether could not start. Keep this message for troubleshooting.
echo This app requires Node.js 24 or newer.
pause
exit /b 1
