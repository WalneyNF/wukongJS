@echo off
cd /d "%~dp0"
where node.exe
if errorlevel 1 (
 echo Node.js nao encontrado no PATH.
 pause
 exit /b 1
)
node --version
node "%~dp0uci.js"
pause
