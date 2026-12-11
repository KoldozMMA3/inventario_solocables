@echo off
title Solo Cables Forza - Sistema de Inventario (Puerto 3005)
cd /d "%~dp0"

if not exist "node_modules" (
  echo Instalando dependencias iniciales...
  call npm install
)

set PORT=3005
echo Iniciando Sistema de Gestion de Stock e Inventario - Solo Cables Forza...
echo El navegador se abrira automaticamente en http://localhost:3005
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3005"
npm start
pause