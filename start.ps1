# PowerShell启动脚本 - 同时启动前端和后端
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "启动服务..." -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# 检查后端是否已运行
$backendRunning = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue
if ($backendRunning) {
    Write-Host "后端服务已在运行 (端口 5173)" -ForegroundColor Yellow
} else {
    Write-Host "启动后端服务..." -ForegroundColor Green
    Set-Location backend
    if (Test-Path "..\venv\Scripts\python.exe") {
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; ..\venv\Scripts\python.exe server.py" -WindowStyle Normal
    } else {
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; python server.py" -WindowStyle Normal
    }
    Set-Location ..
    Start-Sleep -Seconds 2
}

# 检查前端是否已运行
$frontendRunning = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($frontendRunning) {
    Write-Host "前端服务已在运行 (端口 3000)" -ForegroundColor Yellow
} else {
    Write-Host "启动前端服务..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run start" -WindowStyle Normal
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "服务启动完成！" -ForegroundColor Green
Write-Host ""
Write-Host "前端访问: http://localhost:3000" -ForegroundColor White
Write-Host "后端API: http://localhost:5173" -ForegroundColor White
Write-Host ""
Write-Host "查看日志: 查看对应的服务窗口" -ForegroundColor Gray
Write-Host "==========================================" -ForegroundColor Cyan
