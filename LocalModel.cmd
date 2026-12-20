@echo off
setlocal DisableDelayedExpansion
set "MAX_COOKING_GGUF=%~1"
cd /d "%~dp0"
call "%~dp0OpenCode.cmd" --local
