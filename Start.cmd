@echo off
cd /d "%~dp0"
if not exist "node_modules\pg\package.json" (
  call npm ci --ignore-scripts
  if errorlevel 1 goto finish
)
node server.mjs
:finish
pause
