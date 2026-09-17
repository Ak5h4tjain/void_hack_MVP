# CYBER-DNA Hackathon Live Demo Launcher
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "     CYBER-DNA : 3D FORENSIC GRAPH INTELLIGENCE ENGINE             " -ForegroundColor Cyan
Write-Host "               Void Hack MVP - Hackathon Live Demo                  " -ForegroundColor Yellow
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""

$baseDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "[1/3] Launching FastAPI Backend (http://127.0.0.1:8000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$baseDir\backend'; python run.py"

Write-Host "[2/3] Launching React 19 + Three.js Client (http://localhost:5173)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$baseDir\frontend'; npm run dev"

Write-Host "[3/3] Opening browser at http://localhost:5173..." -ForegroundColor Green
Start-Sleep -Seconds 3
Start-Process "http://localhost:5173"

Write-Host "`n====================================================================" -ForegroundColor Cyan
Write-Host "  CYBER-DNA Demo is live!" -ForegroundColor Green
Write-Host "  Frontend : http://localhost:5173" -ForegroundColor White
Write-Host "  Backend  : http://localhost:8000/docs" -ForegroundColor White
Write-Host "  Pitch    : document\HackathonPitchAndDemo.md" -ForegroundColor White
Write-Host "====================================================================" -ForegroundColor Cyan
