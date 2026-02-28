#!/bin/bash
# 启动脚本 - 同时启动前端和后端

# 检查后端是否已运行
if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null ; then
    echo "后端服务已在运行 (端口 5173)"
else
    echo "启动后端服务..."
    cd backend
    # 使用虚拟环境中的Python（如果存在）
    if [ -f "../venv/bin/python" ]; then
        nohup ../venv/bin/python server.py > ../logs/backend.log 2>&1 &
    else
        nohup python3 server.py > ../logs/backend.log 2>&1 &
    fi
    echo "后端服务已启动 (PID: $!)"
    cd ..
fi

# 等待后端启动
sleep 2

# 检查前端是否已运行
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then
    echo "前端服务已在运行 (端口 3000)"
else
    echo "启动前端服务..."
    nohup npm run start > logs/frontend.log 2>&1 &
    echo "前端服务已启动 (PID: $!)"
fi

# 创建日志目录
mkdir -p logs

echo ""
echo "=========================================="
echo "服务启动完成！"
echo ""
echo "前端访问: http://localhost:3000"
echo "后端API: http://localhost:5173"
echo ""
echo "查看日志:"
echo "  后端: tail -f logs/backend.log"
echo "  前端: tail -f logs/frontend.log"
echo "=========================================="
