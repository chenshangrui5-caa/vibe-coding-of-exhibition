@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo [Computer Worlds] Node.js not found. Please install it first: https://nodejs.org/
  pause
  exit /b 1
)
title Computer Worlds - Live Editing Workbench
node "scripts\studio.mjs" %*
if errorlevel 1 pause
