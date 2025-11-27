# Pake 桌面应用打包指南

## 📦 打包完成

使用 pake 成功将事件管理系统 Web 应用打包为桌面客户端！

### 生成的文件

- **安装程序**: `frontend/EventManagement.msi` (Windows)
- **应用名称**: EventManagement
- **窗口大小**: 1200x800 像素

## 🚀 快速开始

### 方式一：使用打包脚本（推荐）

**Windows 系统：**
```bash
# 在项目根目录运行
build-desktop.bat
```

**Linux/Mac 系统：**
```bash
# 在项目根目录运行
chmod +x build-desktop.sh
./build-desktop.sh
```

打包脚本会自动：
1. 构建前端应用
2. 使用 pake 打包为桌面应用
3. 生成安装程序

### 方式二：手动打包

```bash
# 1. 进入前端目录
cd frontend

# 2. 构建前端应用
npm run build

# 3. 使用 pake 打包
pake dist/index.html --name "EventManagement" --use-local-file --width 1200 --height 800
```

## 📋 前置要求

### 1. 安装 pake

**Windows:**
```powershell
scoop install pake
```

**macOS:**
```bash
brew install pake
```

**Linux:**
```bash
cargo install pake
```

或者从 [Pake GitHub Releases](https://github.com/tw93/Pake/releases) 下载预编译版本。

### 2. 检查依赖

- ✅ Node.js 16+ 和 npm
- ✅ Python 3.7+ (用于后端服务)

## 🔧 打包选项说明

### 基本参数

- `--name "EventManagement"`: 应用名称（只能使用英文、数字、连字符和空格）
- `--use-local-file`: 使用本地文件打包（而不是 URL）
- `--width 1200`: 窗口宽度（像素）
- `--height 800`: 窗口高度（像素）

### 可选参数

- `--icon <path>`: 自定义应用图标（.ico 或 .png 格式）
- `--hide-title-bar`: 隐藏标题栏（仅 Mac）
- `--fullscreen`: 全屏启动
- `--debug`: 启用调试模式

### 示例：使用自定义图标

```bash
pake dist/index.html \
  --name "EventManagement" \
  --use-local-file \
  --width 1200 \
  --height 800 \
  --icon ./icon.ico
```

## 🎯 安装和使用

### 1. 安装桌面应用

**Windows:**
- 双击 `frontend/EventManagement.msi` 文件
- 按照安装向导完成安装
- 安装后可从开始菜单启动应用

**macOS/Linux:**
- 运行生成的应用文件即可

### 2. 启动后端服务

**重要**: 桌面应用需要后端 API 服务运行才能正常工作！

#### Windows 系统

```bash
# 方式1: 使用启动脚本
cd api
start.bat

# 方式2: 直接运行
cd api
python run.py

# 方式3: 使用 uvicorn
cd api
uvicorn main:app --host 0.0.0.0 --port 8000
```

#### Linux/Mac 系统

```bash
cd api
python3 run.py
```

后端服务默认运行在: `http://localhost:8000`

### 3. 启动桌面应用

安装完成后：
- **Windows**: 从开始菜单或桌面快捷方式启动 "EventManagement"
- **macOS**: 从应用程序文件夹启动
- **Linux**: 从应用程序菜单启动

## 🔌 API 连接配置

桌面应用已配置为自动连接到 `http://localhost:8000`。

### 配置文件位置

`frontend/src/api/index.ts`

```typescript
const getBaseURL = () => {
  // 检查是否是开发环境
  const isDev = window.location.hostname === 'localhost' && 
                (window.location.port === '3000' || window.location.port === '5173')
  
  // 开发环境使用相对路径（通过 vite proxy）
  if (isDev) {
    return ''
  }
  
  // 生产环境或桌面应用，使用后端 API 地址
  return 'http://localhost:8000'
}
```

### 修改后端地址

如果需要修改后端 API 地址：

1. 编辑 `frontend/src/api/index.ts`
2. 修改 `getBaseURL()` 函数中的 `http://localhost:8000`
3. 重新构建: `cd frontend && npm run build`
4. 重新打包: `build-desktop.bat` 或手动打包

### 使用远程服务器

如果后端部署在远程服务器：

1. 修改 `frontend/src/api/index.ts` 中的地址为服务器地址
2. 修改后端 CORS 配置，允许桌面应用访问
3. 重新构建和打包

## 🔄 更新应用

### 步骤

1. 修改前端代码
2. 重新构建: `cd frontend && npm run build`
3. 重新打包: `build-desktop.bat` 或手动打包
4. 安装新版本的安装程序（覆盖安装）

### 自动化更新

目前桌面应用不支持自动更新，需要手动重新安装新版本。

## 📦 分发应用

打包生成的安装程序可以分发给其他用户使用。

### Windows 分发

- 分发 `EventManagement.msi` 文件
- 用户双击安装即可
- 注意：用户需要安装后端服务才能使用完整功能

### 打包后端服务（可选）

如果想让应用完全独立，可以考虑：

1. 将后端打包为可执行文件（如使用 PyInstaller）
2. 创建启动脚本，自动启动后端服务
3. 或者将后端部署到服务器，修改前端配置

## ⚠️ 常见问题

### 1. 应用无法连接到后端

**问题**: 打开应用后，所有数据都无法加载。

**解决方案**:
- 确保后端服务正在运行: `cd api && python run.py`
- 检查后端服务是否在 `http://localhost:8000` 运行
- 检查防火墙设置，确保 8000 端口未被阻止
- 查看应用控制台错误信息（F12 打开开发者工具）

### 2. 打包失败

**问题**: pake 打包时出错。

**可能原因和解决方案**:
- **缺少依赖**: 确保已安装 pake 和相关构建工具
- **路径错误**: 确保在正确的目录下运行打包命令
- **构建产物不存在**: 先运行 `npm run build` 确保构建成功

### 3. 应用界面显示异常

**问题**: 界面样式错乱或资源加载失败。

**解决方案**:
- 检查前端构建是否成功: `cd frontend && npm run build`
- 确保使用 `--use-local-file` 参数
- 重新打包应用
- 清除应用缓存后重启

### 4. 端口冲突

**问题**: 后端端口 8000 已被占用。

**解决方案**:
1. 修改后端端口（在 `api/config.py` 中修改 `PORT`）
2. 同步修改前端 API 配置
3. 重新构建和打包

## 🎨 自定义配置

### 窗口大小

修改打包命令中的 `--width` 和 `--height` 参数：

```bash
pake dist/index.html \
  --name "EventManagement" \
  --use-local-file \
  --width 1400 \
  --height 900
```

### 应用图标

1. 准备图标文件（推荐尺寸：256x256 或 512x512）
   - Windows: `.ico` 格式
   - macOS: `.icns` 格式
   - Linux: `.png` 格式

2. 使用 `--icon` 参数：

```bash
pake dist/index.html \
  --name "EventManagement" \
  --use-local-file \
  --width 1200 \
  --height 800 \
  --icon ./assets/icon.ico
```

## 📊 技术架构

### 打包原理

Pake 基于 Tauri 框架，将 Web 应用打包为原生桌面应用：

1. **前端**: React + Vite 构建的静态文件
2. **运行时**: Tauri (Rust + WebView)
3. **打包**: 生成平台特定的安装程序

### 与 Web 端的差异

1. **API 连接**: 桌面应用直接连接到 `http://localhost:8000`，不通过 vite proxy
2. **文件协议**: 桌面应用运行在本地文件系统，而不是 HTTP 服务器
3. **窗口管理**: 桌面应用有独立的窗口，可以最小化、最大化等
4. **性能**: 原生应用性能更好，启动更快

功能上应该与 Web 端完全一致。

## 📚 参考资源

- [Pake GitHub](https://github.com/tw93/Pake)
- [Tauri 文档](https://tauri.app/)
- [Vite 文档](https://vitejs.dev/)

## 📝 更新日志

- **2025-01-XX**: 首次使用 pake 打包桌面应用
- **应用版本**: 1.0.0
- **打包工具**: pake-cli 3.5.3

---

**提示**: 如有问题，请检查：
1. 后端服务是否正常运行
2. 前端构建是否成功
3. pake 是否已正确安装
4. 打包命令参数是否正确

