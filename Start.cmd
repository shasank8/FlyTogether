@echo off
setlocal
title FlyTogether - Local website
cd /d "%~dp0" || goto failed
echo Starting FlyTogether...
set "runtime=node"
node -e "process.exit(Number(process.versions.node.split('.')[0]) < 24 ? 1 : 0)" >nul 2>&1 && goto ready
for /f "delims=" %%D in ('powershell.exe -NoProfile -Command "(Get-AppxPackage OpenAI.CodexPrimaryRuntime*).InstallLocation"') do if exist "%%D\dependencies\node\bin\node.exe" set "runtime=%%D\dependencies\node\bin\node.exe"
:ready
if not defined FT_PORT set "FT_PORT=4319"
if /i "%~1"=="--no-browser" goto test
"%runtime%" launch.mjs
if errorlevel 1 goto failed
echo If your browser did not open, go to http://127.0.0.1:%FT_PORT%/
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
