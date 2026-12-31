@echo off
echo Iniciando Sistema SIGO...

echo [1/2] Iniciando Servidor Backend (API)...
cd server
start cmd /k "node server.js"

echo [2/2] Iniciando Aplicacion Frontend (React)...
cd ..
start cmd /k "npm run dev"

echo Sistema iniciado. Puedes cerrar esta ventana.
pause
