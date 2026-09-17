@echo off
title CYBER-DNA | Hackathon Live Demo Launcher
color 0b
echo ====================================================================
echo      CYBER-DNA : 3D FORENSIC GRAPH INTELLIGENCE ENGINE
echo                Void Hack MVP - Hackathon Live Demo
echo ====================================================================
echo.
echo [1/3] Launching FastAPI Forensic API on http://127.0.0.1:8000 ...
start "CYBER-DNA Backend" cmd /k "cd /d %~dp0backend && python run.py"

echo [2/3] Launching React 19 + Three.js Client on http://localhost:5173 ...
start "CYBER-DNA Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo [3/3] Opening browser at http://localhost:5173 ...
timeout /t 3 /nobreak >nul
start http://localhost:5173

echo.
echo ====================================================================
echo   CYBER-DNA Demo is running!
echo   Frontend : http://localhost:5173
echo   Backend  : http://localhost:8000/docs
echo   Guide    : document\HackathonPitchAndDemo.md
echo ====================================================================
echo.
