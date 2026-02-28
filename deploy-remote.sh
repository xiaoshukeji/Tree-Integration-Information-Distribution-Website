#!/bin/bash
# 树融信息集散网站远程部署脚本
# 使用方法: ./deploy-remote.sh

SERVER_IP="39.104.27.195"
SERVER_USER="root"
SERVER_PASSWORD="Wanghanduo200910"
REMOTE_DIR="/root/tree-info-website"
SSH_PORT=22

echo "=========================================="
echo "树融信息集散网站远程部署脚本"
echo "=========================================="
echo ""

# 检查sshpass是否安装
if ! command -v sshpass &> /dev/null; then
    echo "安装sshpass..."
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        sudo apt-get update
        sudo apt-get install -y sshpass
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        brew install hudochenkov/sshpass/sshpass
    else
        echo "请手动安装sshpass或使用SSH密钥认证"
        exit 1
    fi
fi

# 构建前端
echo "构建前端..."
npm run build
if [ $? -ne 0 ]; then
    echo "前端构建失败！"
    exit 1
fi

# 创建临时部署包
echo "创建部署包..."
TEMP_DIR="deploy-temp"
rm -rf $TEMP_DIR
mkdir -p $TEMP_DIR
mkdir -p $TEMP_DIR/backend
mkdir -p $TEMP_DIR/data

# 复制必要文件
cp -r backend/* $TEMP_DIR/backend/
cp -r dist $TEMP_DIR/
cp deploy.sh $TEMP_DIR/
cp start.sh $TEMP_DIR/

# 创建远程部署脚本
cat > $TEMP_DIR/remote-deploy.sh << 'REMOTE_SCRIPT'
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
    apt-get update
    apt-get install -y python3 python3-pip python3-venv
fi

# 安装Node.js (如果需要)
if ! command -v node &> /dev/null; then
    echo "安装Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt-get install -y nodejs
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
echo "服务已启动 (PID: $!)"
cd ..

echo ""
echo "=========================================="
echo "部署完成！"
echo "服务运行在: http://0.0.0.0:5173"
echo "查看日志: tail -f $REMOTE_DIR/logs/backend.log"
echo "=========================================="
REMOTE_SCRIPT

chmod +x $TEMP_DIR/remote-deploy.sh

# 上传文件到服务器
echo "上传文件到服务器..."
sshpass -p "$SERVER_PASSWORD" ssh -o StrictHostKeyChecking=no -p $SSH_PORT $SERVER_USER@$SERVER_IP "mkdir -p $REMOTE_DIR && rm -rf $REMOTE_DIR/backend $REMOTE_DIR/dist $REMOTE_DIR/deploy.sh $REMOTE_DIR/start.sh $REMOTE_DIR/remote-deploy.sh"

sshpass -p "$SERVER_PASSWORD" scp -r -o StrictHostKeyChecking=no -P $SSH_PORT $TEMP_DIR/* $SERVER_USER@$SERVER_IP:$REMOTE_DIR/

# 执行远程部署
echo "执行远程部署..."
sshpass -p "$SERVER_PASSWORD" ssh -o StrictHostKeyChecking=no -p $SSH_PORT $SERVER_USER@$SERVER_IP "cd $REMOTE_DIR && chmod +x remote-deploy.sh && bash remote-deploy.sh"

echo ""
echo "=========================================="
echo "部署完成！"
echo "服务器地址: http://$SERVER_IP:5173"
echo "=========================================="

# 清理临时文件
read -p "是否删除临时部署包? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    rm -rf $TEMP_DIR
    echo "临时文件已删除"
fi
