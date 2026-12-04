@echo off
cd /d "%~dp0"
node test-uci.js
if errorlevel 1 echo FALHA NO TESTE
pause
