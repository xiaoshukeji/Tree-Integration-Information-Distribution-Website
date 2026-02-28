@echo off
chcp 65001 >nul
echo ==========================================
echo 启动服务...
echo ==========================================

REM 检查后端是否已运行
netstat -ano | findstr ":5173" >nul
if %errorlevel% == 0 (
    echo 后端服务已在运行 (端口 5173)
) else (
    echo 启动后端服务...
    cd backend
    if exist "..\venv\Scripts\python.exe" (
        start "后端服务" cmd /k "..\venv\Scripts\python.exe server.py"
    ) else (
        start "后端服务" cmd /k "python server.py"
    )
    cd ..
    timeout /t 2 /nobreak >nul
)

REM 检查前端是否已运行
netstat -ano | findstr ":3000" >nul
if %errorlevel% == 0 (
    echo 前端服务已在运行 (端口 3000)
) else (
    echo 启动前端服务...
    start "前端服务" cmd /k "npm run start"
)

echo.
echo ==========================================
echo 服务启动完成！
echo.
echo 前端访问: http://localhost:3000
echo 后端API: http://localhost:5173
echo.
echo 关闭此窗口不会停止服务
echo 要停止服务，请关闭对应的服务窗口
echo ==========================================
pause
