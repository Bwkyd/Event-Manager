# Pake 打包说明文档

## 📦 打包完成

使用 pake 成功将事件管理系统 Web 应用打包为桌面客户端。

### 生成的文件

- **安装程序**: `frontend/EventManagement.msi`
- **应用名称**: EventManagement
- **窗口大小**: 1200x800

## 🚀 使用说明

### 1. 安装应用

双击 `EventManagement.msi` 文件进行安装，按照安装向导完成安装。

### 2. 启动后端服务

**重要**: 桌面应用需要后端 API 服务运行才能正常工作。

#### Windows 系统

```bash
# 方式1: 使用启动脚本
cd api
start.bat

# 方式2: 直接运行
cd api
python main.py

# 方式3: 使用 uvicorn
cd api
uvicorn main:app --host 0.0.0.0 --port 8000
```

后端服务默认运行在: `http://localhost:8000`

### 3. 启动桌面应用

安装完成后，从开始菜单或桌面快捷方式启动 "EventManagement" 应用。

## 🔧 配置说明

### API 连接配置

应用已配置为在生产环境中自动连接到 `http://localhost:8000`。

配置文件位置: `frontend/src/api/index.ts`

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

如果需要修改后端 API 地址，请：

1. 编辑 `frontend/src/api/index.ts`
2. 修改 `getBaseURL()` 函数中的 `http://localhost:8000`
3. 重新构建前端: `cd frontend && npm run build`
4. 重新打包: `pake dist/index.html --name "EventManagement" --use-local-file --width 1200 --height 800`

## 🧪 测试清单

### 功能测试

- [ ] 应用能够正常启动
- [ ] 能够连接到后端 API（需要后端服务运行）
- [ ] 统计看板数据正常显示
- [ ] 事件列表正常加载
- [ ] 创建事件功能正常
- [ ] 编辑事件功能正常
- [ ] 删除事件功能正常
- [ ] 事件详情页面正常显示
- [ ] 跟进记录功能正常
- [ ] 搜索功能正常
- [ ] 紧急事件列表正常显示
- [ ] 历史事件列表正常显示

### 界面测试

- [ ] 界面布局与 Web 端一致
- [ ] 样式显示正常
- [ ] 响应式布局正常
- [ ] 动画效果正常
- [ ] 错误提示正常显示

### 性能测试

- [ ] 应用启动速度正常
- [ ] 页面切换流畅
- [ ] 数据加载速度正常
- [ ] 无内存泄漏

## 🐛 常见问题

### 1. 应用无法连接到后端

**问题**: 打开应用后，所有数据都无法加载。

**解决方案**:
- 确保后端服务正在运行: `cd api && python main.py`
- 检查后端服务是否在 `http://localhost:8000` 运行
- 检查防火墙设置，确保 8000 端口未被阻止

### 2. 跨域错误

**问题**: 浏览器控制台显示 CORS 错误。

**解决方案**:
- 后端已配置允许所有来源的 CORS，如果仍有问题，检查 `api/config.py` 中的 CORS 配置
- 确保后端服务正在运行

### 3. 应用界面显示异常

**问题**: 界面样式错乱或功能异常。

**解决方案**:
- 检查前端构建是否成功: `cd frontend && npm run build`
- 重新打包应用
- 清除应用缓存后重启

### 4. 数据无法保存

**问题**: 创建或编辑事件后数据未保存。

**解决方案**:
- 检查后端服务是否正常运行
- 检查数据库文件权限: `kefu.db`
- 查看后端日志确认是否有错误

## 📝 快速打包

### 使用打包脚本（推荐）

**Windows系统:**
```bash
build-desktop.bat
```

**Linux/Mac系统:**
```bash
chmod +x build-desktop.sh
./build-desktop.sh
```

### 手动打包

如果需要手动重新打包应用：

```bash
# 1. 进入前端目录
cd frontend

# 2. 构建前端
npm run build

# 3. 使用 pake 打包
pake dist/index.html --name "EventManagement" --use-local-file --width 1200 --height 800
```

### 打包选项说明

- `--name "EventManagement"`: 应用名称（只能使用英文、数字、连字符和空格）
- `--use-local-file`: 使用本地文件打包（而不是 URL）
- `--width 1200`: 窗口宽度
- `--height 800`: 窗口高度
- `--icon <path>`: 自定义图标（可选）
- `--hide-title-bar`: 隐藏标题栏（Mac）
- `--fullscreen`: 全屏启动

## 🔄 更新应用

1. 修改前端代码
2. 重新构建: `cd frontend && npm run build`
3. 重新打包: `pake dist/index.html --name "EventManagement" --use-local-file --width 1200 --height 800`
4. 重新安装新版本的 MSI 文件

## 📦 分发应用

打包生成的 `EventManagement.msi` 文件可以分发给其他用户使用。

**注意事项**:
- 用户需要安装后端服务才能使用完整功能
- 或者将后端服务部署到服务器，修改前端 API 配置指向服务器地址
- Windows 系统可能需要安装 .NET Framework 等依赖

## 🎯 与 Web 端的差异

桌面应用与 Web 端的主要差异：

1. **API 连接**: 桌面应用直接连接到 `http://localhost:8000`，不通过 vite proxy
2. **文件协议**: 桌面应用运行在本地文件系统，而不是 HTTP 服务器
3. **窗口管理**: 桌面应用有独立的窗口，可以最小化、最大化等

功能上应该与 Web 端完全一致。

## 📞 技术支持

如有问题，请检查：
1. 后端服务是否正常运行
2. 前端构建是否成功
3. 应用日志（如果有）

---

**打包时间**: 2025-11-21  
**打包工具**: pake-cli  
**应用版本**: 1.0.0

