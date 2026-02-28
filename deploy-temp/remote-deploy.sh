#!/bin/bash
set -e

REMOTE_DIR="/root/tree-info-website"
cd $REMOTE_DIR

echo "=========================================="
echo "开始部署..."
echo "=========================================="

# 安装Python3和pip
if ! command -v python3 &> /dev/null; then
    echo "安装Python3..."
    apt-get update -qq
    apt-get install -y python3 python3-pip python3-venv > /dev/null 2>&1
fi

# 创建虚拟环境（如果不存在）
if [ ! -d "venv" ]; then
    echo "创建Python虚拟环境..."
    python3 -m venv venv
fi

# 安装Python依赖
echo "安装Python依赖..."
source venv/bin/activate
cd backend
pip install -r requirements.txt --quiet
cd ..
deactivate

# 创建数据目录
mkdir -p data
chmod 755 data

# 创建日志目录
mkdir -p logs

# 停止旧服务
echo "停止旧服务..."
pkill -f "python.*server.py" || true
sleep 2

# 启动服务
echo "启动服务..."
cd backend
# 使用虚拟环境中的Python
nohup ../venv/bin/python server.py > ../logs/backend.log 2>&1 &
PID=$!
echo "服务已启动 (PID: $PID)"
cd ..

# 等待服务启动
sleep 3

# 检查服务是否运行
if ps -p $PID > /dev/null 2>&1; then
    echo ""
    echo "=========================================="
    echo "部署成功！"
    echo "服务运行在: http://0.0.0.0:5173"
    echo "外部访问: http://39.104.27.195:5173"
    echo "查看日志: tail -f $REMOTE_DIR/logs/backend.log"
    echo "=========================================="
else
    echo "服务启动失败，请查看日志: tail -f $REMOTE_DIR/logs/backend.log"
    exit 1
fi
