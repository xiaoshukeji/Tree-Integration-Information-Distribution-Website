# 部署指南

## 服务器信息
- IP: 39.104.27.195
- 用户: root
- 密码: Wanghanduo200910
- 部署目录: /root/tree-info-website

## 快速部署步骤

### 方法1: 使用SSH密钥（推荐，无需输入密码）

1. **生成SSH密钥**（如果还没有）:
```bash
ssh-keygen -t rsa -b 4096
```

2. **复制公钥到服务器**:
```bash
ssh-copy-id root@39.104.27.195
```

3. **运行自动部署脚本**:
```bash
chmod +x deploy-remote.sh
./deploy-remote.sh
```

### 方法2: 手动部署

1. **构建前端**:
```bash
npm run build
```

2. **上传文件到服务器**:
```bash
# 使用SCP上传压缩包
scp deploy-package.zip root@39.104.27.195:/root/tree-info-website/

# 或者上传整个deploy-temp目录
scp -r deploy-temp/* root@39.104.27.195:/root/tree-info-website/
```

3. **SSH连接到服务器并部署**:
```bash
ssh root@39.104.27.195
cd /root/tree-info-website
unzip -o deploy-package.zip
chmod +x remote-deploy.sh
bash remote-deploy.sh
```

## 部署后访问

部署成功后，访问：
- http://39.104.27.195:5173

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
