@echo off
cd /d %~dp0
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js install nai. nodejs.org theke LTS install kore abar try koro.
  pause
  exit /b 1
)
echo Laruin Clinic Management System chalu hocche...
echo Browser-e khulbe: http://localhost:4173
echo Ei window bondho korle server-o bondho hobe.
start "" http://localhost:4173
node server.js
pause
