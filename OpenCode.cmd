@echo off
setlocal
cd /d "%~dp0"
set "NODE_BIN="
for /f "delims=" %%N in ('where.exe node.exe 2^>nul') do if not defined NODE_BIN set "NODE_BIN=%%N"
if not defined NODE_BIN for /f "delims=" %%N in ('powershell.exe -NoProfile -Command "Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe' }"') do if exist "%%N" set "NODE_BIN=%%N"
if not defined NODE_BIN (
  echo Install Node.js 20+ or open index.html to run offline.
  pause
  exit /b 1
)
if /i "%~1"=="--check" (
  "%NODE_BIN%" --check server.cjs
  exit /b
)
if /i "%~1"=="--local" (
  "%NODE_BIN%" local.cjs --open
) else (
  "%NODE_BIN%" server.cjs --open
)
if errorlevel 1 pause
