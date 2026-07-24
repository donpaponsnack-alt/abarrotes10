@echo off
title AppInc Abarrotes - TPV
cd /d "%~dp0"
echo.
echo   APPINC ABARROTES - Punto de venta
echo   ---------------------------------
echo   Abriendo en http://localhost:8000
echo   NO CIERRES ESTA VENTANA mientras vendes.
echo.
start "" http://localhost:8000
python -m http.server 8000 2>nul || py -m http.server 8000
pause
