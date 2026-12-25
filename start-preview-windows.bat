@echo off
cd /d "%~dp0"
echo Starting APDC Mission website preview at http://localhost:8000
start http://localhost:8000
py -m http.server 8000
pause
