@echo off
cd /d "%~dp0"
node server\serve.js --lan --open
if errorlevel 1 pause
