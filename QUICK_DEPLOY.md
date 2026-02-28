# 快速部署指南

## 部署包已准备完成！

部署包位置: `deploy-package.zip`

## 服务器信息
- IP: 39.104.27.195
- 用户: root  
- 密码: Wanghanduo200910
- 部署目录: /root/tree-info-website

## 部署方法

### 方法1: 使用SCP命令（推荐）

在Ubuntu/Linux终端中执行以下命令：

```bash
# 1. 上传部署包（需要输入密码: Wanghanduo200910）
scp deploy-package.zip root@39.104.27.195:/root/tree-info-website/

# 2. SSH连接到服务器（需要输入密码: Wanghanduo200910）
ssh root@39.104.27.195

# 3. 在服务器上执行以下命令：
cd /root/tree-info-website
unzip -o deploy-package.zip
chmod +x remote-deploy.sh
bash remote-deploy.sh
```

### 方法2: 使用自动部署脚本

```bash
chmod +x deploy-remote.sh
./deploy-remote.sh
```

## 部署后访问

部署成功后，访问: **http://39.104.27.195:5173**

## 查看日志

```bash
ssh root@39.104.27.195
tail -f /root/tree-info-website/logs/backend.log
```

## 停止服务

```bash
ssh root@39.104.27.195
pkill -f "python.*server.py"
```

## 重启服务

```bash
ssh root@39.104.27.195
cd /root/tree-info-website/backend
nohup python3 server.py > ../logs/backend.log 2>&1 &
```
