# 快速启动指南

## Windows系统

### 方式一：使用启动脚本（推荐）

**使用批处理文件：**
```cmd
start.bat
```

**或使用PowerShell脚本：**
```powershell
.\start.ps1
```

### 方式二：手动启动

**PowerShell窗口1 - 启动后端：**
```powershell
cd backend
# 如果使用虚拟环境
..\venv\Scripts\python.exe server.py
# 或直接使用Python
python server.py
```

**PowerShell窗口2 - 启动前端：**
```powershell
npm run start
```

访问：http://localhost:3000

---

## Ubuntu/Linux系统

### 方式一：使用启动脚本（推荐）

1. **安装依赖**
```bash
chmod +x deploy.sh start.sh
./deploy.sh
```

2. **启动服务**
```bash
./start.sh
```

### 方式二：手动启动

**终端1 - 启动后端：**
```bash
cd backend
python3 server.py
```

**终端2 - 启动前端：**
```bash
npm run dev
```

访问：http://localhost:3000

---

## 生产环境部署

### 构建前端
```bash
npm run build
```

### 启动后端（自动提供前端静态文件）
```bash
cd backend
python3 server.py
```

访问：http://localhost:5173

---

## 常见问题

### 端口被占用
- 后端默认端口：5173
- 前端默认端口：3000
- 修改端口：编辑 `backend/server.py` 和 `vite.config.js`

### 依赖安装失败
- Python: 确保使用 `pip3` 或 `python -m pip`
- Node.js: 确保版本 >= 18，使用 `npm install --legacy-peer-deps` 如果遇到问题

### 数据库初始化
- 数据库文件会自动创建在 `data/info.db`
- 如需重置：删除 `data/info.db` 文件
