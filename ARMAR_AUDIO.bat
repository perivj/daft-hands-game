@echo off
rem Arma la carpeta audio con los audios que ya usa el juego en esta computadora
cd /d "%~dp0"
set "PY="
if exist "..\.venv\Scripts\python.exe" set "PY=..\.venv\Scripts\python.exe"
if not defined PY if exist "%USERPROFILE%\Documents\FAH\.venv\Scripts\python.exe" set "PY=%USERPROFILE%\Documents\FAH\.venv\Scripts\python.exe"
if not defined PY set "PY=python"
"%PY%" herramientas\arma_audio.py
echo.
pause
