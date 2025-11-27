# 事件管理系统 - Web前端

一个基于 React + TypeScript + Ant Design 开发的现代化事件管理系统前端应用。

## ✨ 特性

- 🚀 **现代技术栈**: React 18 + TypeScript + Vite
- 🎨 **UI组件库**: Ant Design 5.x
- 📱 **响应式设计**: 适配桌面和移动端
- 🔄 **路由管理**: React Router v6
- 📡 **API调用**: Axios
- 💾 **状态管理**: Zustand (按需)
- 🕐 **时间处理**: Day.js

## 📦 安装

```bash
# 安装依赖
npm install
# 或
yarn install
# 或
pnpm install
```

## 🚀 启动

### 开发环境

```bash
npm run dev
```

访问: http://localhost:3000

### 生产构建

```bash
npm run build
```

### 预览构建

```bash
npm run preview
```

## 📁 项目结构

```
frontend/
├── src/
│   ├── api/                 # API接口
│   │   └── index.ts
│   ├── components/          # 公共组件
│   │   ├── EventCard.tsx
│   │   ├── EventForm.tsx
│   │   ├── FollowupList.tsx
│   │   ├── StatCard.tsx
│   │   ├── StatusBadge.tsx
│   │   └── PriorityBadge.tsx
│   ├── layouts/             # 布局组件
│   │   └── MainLayout.tsx
│   ├── pages/               # 页面组件
│   │   ├── Dashboard.tsx
│   │   ├── EventList.tsx
│   │   ├── EventDetail.tsx
│   │   ├── UrgentEvents.tsx
│   │   └── SearchResults.tsx
│   ├── types/               # 类型定义
│   │   └── index.ts
│   ├── utils/               # 工具函数
│   │   ├── format.ts
│   │   └── status.ts
│   ├── App.tsx              # 应用主组件
│   ├── main.tsx             # 应用入口
│   └── index.css            # 全局样式
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🎯 核心功能

### 页面列表

1. **统计看板** (`/dashboard`)
   - 数据统计卡片
   - 紧急事件列表
   - 最新跟进记录

2. **事件列表** (`/events`)
   - 事件列表展示
   - 分页功能
   - 新建事件

3. **事件详情** (`/events/:id`)
   - 事件完整信息
   - 跟进记录管理
   - 编辑/删除事件

4. **紧急事件** (`/urgent`)
   - 紧急事件列表
   - 超时提醒
   - 自动刷新

5. **搜索结果** (`/search`)
   - 关键词搜索
   - 结果展示

### 组件说明

#### EventCard - 事件卡片
显示事件摘要信息，支持点击跳转到详情页。

#### EventForm - 事件表单
用于创建和编辑事件，支持表单验证。

#### FollowupList - 跟进记录列表
显示事件的跟进记录，支持删除操作。

#### StatCard - 统计卡片
显示统计数据，支持点击跳转。

#### StatusBadge - 状态标签
显示事件状态（待处理、进行中、已完成、已取消）。

#### PriorityBadge - 优先级标签
显示事件优先级（紧急、普通）。

## 🔧 配置

### API代理配置

在 `vite.config.ts` 中配置了API代理：

```typescript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
    '/stats': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
  },
}
```

### 主题配置

在 `src/main.tsx` 中可以自定义主题：

```typescript
<ConfigProvider
  locale={zhCN}
  theme={{
    token: {
      colorPrimary: '#1890ff',
      borderRadius: 8,
    },
  }}
>
```

## 📝 使用说明

### 1. 启动后端API

确保后端API服务已启动：

```bash
cd api
python main.py
```

后端API地址: http://localhost:8000

### 2. 启动前端

```bash
cd frontend
npm run dev
```

前端地址: http://localhost:3000

### 3. 基本操作

#### 查看统计数据
访问首页，查看事件统计、紧急事件和最新跟进。

#### 创建事件
1. 点击"事件列表"菜单
2. 点击"新建事件"按钮
3. 填写表单
4. 提交

#### 查看事件详情
1. 在列表页点击任一事件卡片
2. 查看完整信息和跟进记录

#### 添加跟进
1. 在事件详情页
2. 点击"添加跟进"按钮
3. 填写跟进信息
4. 提交

#### 搜索事件
1. 在顶部搜索框输入关键词
2. 按回车或点击搜索按钮
3. 查看搜索结果

## 🎨 UI/UX特性

- ✨ **现代化UI**: 基于Ant Design设计规范
- 📱 **响应式**: 自适应不同屏幕尺寸
- 🔄 **自动刷新**: 统计数据和紧急事件自动更新
- 💬 **即时反馈**: 操作成功/失败即时提示
- ⚠️ **二次确认**: 危险操作需要确认
- 🎯 **焦点管理**: 表单自动聚焦
- ⌨️ **键盘支持**: 支持快捷键操作

## 🔨 开发指南

### 添加新页面

1. 在 `src/pages/` 创建新组件
2. 在 `src/App.tsx` 添加路由
3. 在侧边菜单添加入口

### 添加新API

1. 在 `src/api/index.ts` 添加API函数
2. 在组件中调用API

### 添加新组件

1. 在 `src/components/` 创建组件
2. 导出组件供页面使用

## 🐛 调试

### 开发者工具

使用浏览器开发者工具查看：
- 网络请求
- Console日志
- React组件树

### API调试

查看API请求和响应：
1. 打开开发者工具
2. 切换到Network标签
3. 筛选XHR请求

## 📦 构建部署

### 构建生产版本

```bash
npm run build
```

生成的文件在 `dist/` 目录。

### 部署到Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /stats {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📄 许可

本项目仅供学习和内部使用。

---

**开发时间**: 2024-11-16  
**技术栈**: React 18 + TypeScript + Ant Design 5 + Vite  
**作者**: Development Team

