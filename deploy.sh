#!/bin/bash
# 树融信息集散网站部署脚本
# 适用于阿里云Ubuntu服务器（2核2G）

set -e

echo "=========================================="
echo "树融信息集散网站部署脚本"
echo "=========================================="

# 检查Python版本
echo "检查Python环境..."
if ! command -v python3 &> /dev/null; then
    echo "安装Python3..."
    sudo apt-get update
    sudo apt-get install -y python3 python3-pip
fi

# 检查Node.js版本
echo "检查Node.js环境..."
if ! command -v node &> /dev/null; then
    echo "安装Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

# 安装Python依赖（使用虚拟环境）
echo "安装Python依赖..."
# 检查并安装 python3-venv
if ! python3 -m venv --help &> /dev/null; then
    echo "安装 python3-venv..."
    sudo apt-get update -qq
    sudo apt-get install -y python3-venv > /dev/null 2>&1
fi

# 创建虚拟环境（如果不存在或不完整）
if [ ! -d "venv" ] || [ ! -f "venv/bin/activate" ]; then
    if [ -d "venv" ]; then
        echo "检测到不完整的虚拟环境，删除并重新创建..."
        rm -rf venv
    fi
    echo "创建Python虚拟环境..."
    python3 -m venv venv
    if [ ! -f "venv/bin/activate" ]; then
        echo "错误：虚拟环境创建失败！"
        echo "请检查Python3和python3-venv是否正确安装"
        exit 1
    fi
    echo "虚拟环境创建成功"
fi

# 激活虚拟环境并安装依赖
echo "在虚拟环境中安装依赖..."
if [ ! -f "venv/bin/activate" ]; then
    echo "错误：虚拟环境激活脚本不存在！"
    exit 1
fi
source venv/bin/activate
cd backend
if [ -f "requirements.txt" ]; then
    pip install -r requirements.txt --quiet
else
    pip install Flask==3.0.0 flask-cors==4.0.0 user-agents==2.2.0 requests==2.31.0 --quiet
fi
cd ..
deactivate

# 安装Node.js依赖
echo "安装Node.js依赖..."
# 处理npm可选依赖bug：删除package-lock.json和node_modules后重新安装
if [ -f "package-lock.json" ]; then
    echo "检测到package-lock.json，删除以避免npm可选依赖bug..."
    rm -f package-lock.json
fi
if [ -d "node_modules" ]; then
    echo "删除旧的node_modules目录..."
    rm -rf node_modules
fi
echo "重新安装Node.js依赖..."
npm install

# 修复 node_modules/.bin 下的可执行文件权限
echo "修复Node.js可执行文件权限..."
if [ -d "node_modules/.bin" ]; then
    chmod +x node_modules/.bin/*
fi

# 构建前端
echo "构建前端..."
npm run build

# 创建数据目录
echo "创建数据目录..."
mkdir -p data

# 设置权限
echo "设置文件权限..."
chmod +x backend/server.py
chmod +x start.sh

echo "=========================================="
echo "部署完成！"
echo ""
echo "启动服务："
echo "  ./start.sh"
echo ""
echo "或者手动启动："
echo "  后端: source venv/bin/activate && cd backend && python server.py"
echo "  前端: npm run start"
echo "=========================================="
