@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 24 ou plus recent est necessaire pour lancer le jeu.
  pause
  exit /b 1
)
echo Elemental Tower - version 0.29
echo Fermez l ancienne version avant de lancer celle-ci.
echo Ouvrez http://127.0.0.1:4187/meta/index.html dans votre navigateur.
echo Gardez cette fenetre ouverte. Ctrl+C pour arreter.
node scripts\serve.mjs
pause
