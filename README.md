# 树融信息集散网站

一个优雅的信息集散平台，支持发布和浏览各类信息资源（照片、文件、视频），配备完整的管理后台和用户访问追踪功能。

## ✨ 功能特性

- 📝 **信息发布**：支持发布信息标题、内容、类型（照片/文件/视频）和网盘链接
- 📋 **信息浏览**：美观的信息列表展示，点击查看详细信息
- 👥 **访问追踪**：记录发布者和查看者的IP地址、设备信息、浏览器和地理位置
- 🎨 **精美UI**：白色主题，毛玻璃效果，响应式设计，适配手机和电脑
- 🔐 **管理后台**：超级管理员可查看统计信息和访问记录

## 🛠️ 技术栈

### 前端
- React 18
- Vite
- React Router
- Tailwind CSS
- Axios

### 后端
- Python 3
- Flask
- SQLite
- User-Agent解析
- IP地理位置查询

## 📦 安装部署

### 环境要求
- Python 3.7+
- Node.js 18+
- Ubuntu/Debian系统（推荐）

### 快速部署（阿里云Ubuntu）

1. **克隆项目**
```bash
git clone <repository-url>
cd Tree-Integration-Information-Distribution-Website
```

2. **运行部署脚本**
```bash
chmod +x deploy.sh
./deploy.sh
```

3. **启动服务**
```bash
chmod +x start.sh
./start.sh
```

### 手动部署

1. **安装Python依赖**
```bash
cd backend
pip3 install -r requirements.txt
```

2. **安装Node.js依赖**
```bash
npm install
```

3. **构建前端**
```bash
npm run build
```

4. **启动后端**
```bash
cd backend
python3 server.py
```

5. **启动前端（开发模式）**
```bash
npm run dev
```

或使用预览模式（生产构建）：
```bash
npm run start
```

## 🚀 运行说明

### 开发模式

**前端开发服务器**（端口3000）：
```bash
npm run dev
```

**后端服务器**（端口5173）：
```bash
cd backend
python3 server.py
```

### 生产模式

后端会自动提供前端静态文件，只需启动后端：
```bash
cd backend
python3 server.py
```

访问：`http://localhost:5173`

## 📁 项目结构

```
.
├── backend/              # 后端代码
│   ├── server.py        # Flask服务器主文件
│   └── requirements.txt # Python依赖
├── src/                 # 前端源代码
│   ├── components/      # React组件
│   ├── pages/           # 页面组件
│   │   ├── Home.jsx     # 首页（信息列表）
│   │   ├── CreateInfo.jsx # 发布信息页
│   │   ├── InfoDetail.jsx # 信息详情页
│   │   └── Admin.jsx    # 管理后台
│   └── App.jsx          # 主应用组件
├── data/                # 数据库文件（自动创建）
├── dist/                # 前端构建输出
├── deploy.sh            # 部署脚本
├── start.sh             # 启动脚本
└── README.md            # 项目文档
```

## 🔧 配置说明

### 后端配置

后端服务器默认运行在 `0.0.0.0:5173`，可在 `backend/server.py` 中修改：

```python
app.run(host='0.0.0.0', port=5173, debug=False)
```

### 前端配置

前端开发服务器默认运行在 `localhost:3000`，可在 `vite.config.js` 中修改。

API代理配置在 `vite.config.js` 中，开发模式下会自动代理 `/api` 请求到后端。

## 📊 API接口

### 信息相关
- `GET /api/infos` - 获取所有信息列表
- `POST /api/infos` - 创建新信息
- `GET /api/infos/:id` - 获取信息详情

### 管理后台
- `GET /api/admin/stats` - 获取统计信息
- `GET /api/admin/access-logs` - 获取访问记录

## 🎨 UI设计特点

- **毛玻璃效果**：使用 `backdrop-blur` 实现现代化视觉效果
- **响应式布局**：完美适配手机、平板和电脑
- **白色主题**：简洁优雅的白色配色方案
- **渐变背景**：柔和的渐变背景增强视觉层次

## 🔒 安全说明

- IP地址记录用于统计和分析，不用于其他用途
- 地理位置信息通过第三方API获取，可能存在延迟或误差
- 建议在生产环境中添加身份验证和访问控制

## 📝 注意事项

1. **IP地理位置查询**：使用免费的 `ip-api.com` 服务，限制为45次/分钟
2. **数据库**：使用SQLite，数据文件存储在 `data/info.db`
3. **端口占用**：确保5173和3000端口未被占用
4. **防火墙**：如需要外网访问，请开放相应端口

## 🐛 故障排除

### 后端启动失败
- 检查Python版本：`python3 --version`
- 检查依赖安装：`pip3 list | grep Flask`
- 检查端口占用：`lsof -i :5173`

### 前端启动失败
- 检查Node.js版本：`node --version`
- 重新安装依赖：`rm -rf node_modules && npm install`
- 检查端口占用：`lsof -i :3000`

### 数据库问题
- 删除数据库文件重新初始化：`rm -rf data/info.db`
- 检查文件权限：`chmod 755 data/`

## 📄 许可证

MIT License

## 👥 贡献

欢迎提交Issue和Pull Request！
