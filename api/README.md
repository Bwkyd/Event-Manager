# 事件管理系统 - 后端API

<div align="center">

**🚀 现代化的事件管理系统后端API服务**

[![Python](https://img.shields.io/badge/Python-3.7+-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104.1-green.svg)](https://fastapi.tiangolo.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-orange.svg)](https://www.sqlite.org/)

</div>

---

## 📋 目录

- [项目概述](#项目概述)
- [功能特性](#功能特性)
- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [项目结构](#项目结构)
- [API文档](#api文档)
- [开发指南](#开发指南)
- [部署说明](#部署说明)

---

## 📖 项目概述

这是一个基于 **FastAPI** 开发的现代化事件管理系统后端API，提供完整的RESTful API接口和可选的GraphQL API接口。

该项目从命令行工具（`cli.py`）演化而来，将原有的CLI功能转换为标准的Web API服务，支持前后端分离架构。

### 核心功能

- ✅ **事件管理**: 完整的CRUD操作
- ✅ **跟进记录**: 事件跟进历史记录
- ✅ **搜索功能**: 快速搜索事件
- ✅ **紧急事件**: 紧急事件标记和查询
- ✅ **统计信息**: 数据库状态统计
- ✅ **数据备份**: 一键数据库备份
- ✅ **自动文档**: Swagger UI & ReDoc
- ✅ **双API支持**: REST + GraphQL（可选）

---

## 🎯 功能特性

### 1. RESTful API（默认）

- 标准HTTP方法（GET, POST, PUT, DELETE）
- JSON格式请求和响应
- 分页、搜索、过滤
- 自动生成API文档

### 2. GraphQL API（可选）

- 灵活的查询语言
- 精确获取所需数据
- 单请求多资源
- GraphQL Playground

### 3. 数据管理

- SQLite数据库
- 事务支持
- 数据验证（Pydantic）
- 自动时间戳

### 4. 开发友好

- 类型提示
- 自动文档生成
- 热重载（开发模式）
- 完整的错误处理

---

## 🛠 技术栈

| 组件 | 技术 | 版本 |
|------|------|------|
| **Web框架** | FastAPI | 0.104.1 |
| **ASGI服务器** | Uvicorn | 0.24.0 |
| **数据验证** | Pydantic | 2.5.0 |
| **数据库** | SQLite | 3.x |
| **GraphQL** | Strawberry | 0.214.0 (可选) |
| **Python** | Python | 3.7+ |

---

## 🚀 快速开始

### 前置要求

- Python 3.7 或更高版本
- pip (Python包管理器)

### 1. 安装依赖

```bash
# 进入api目录
cd api

# 安装REST API依赖
pip install -r requirements.txt

# 如果需要GraphQL支持（可选）
pip install -r requirements_graphql.txt
```

### 2. 初始化数据库

```bash
# 返回项目根目录
cd ..

# 初始化数据库（如果还没有）
python cli.py init
```

### 3. 启动API服务

#### 方式一：使用启动脚本（推荐）

```bash
cd api

# Windows
start.bat

# Linux/Mac
python run.py
```

#### 方式二：直接运行

```bash
cd api
python main.py
```

#### 方式三：使用uvicorn命令

```bash
cd api
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 4. 访问API

服务启动后，访问以下地址：

- **Swagger UI 文档**: http://localhost:8000/docs
- **ReDoc 文档**: http://localhost:8000/redoc
- **API 根路径**: http://localhost:8000/
- **健康检查**: http://localhost:8000/health

---

## 📁 项目结构

```
api/
├── __init__.py              # 包初始化
├── main.py                  # REST API主入口 ⭐
├── models.py                # Pydantic数据模型
├── database.py              # 数据库操作层
├── config.py                # 配置文件
├── run.py                   # 启动脚本（带参数）
├── start.bat                # Windows启动脚本
├── requirements.txt         # REST API依赖
├── test_api.py              # API自动化测试
├── .gitignore               # Git忽略文件
├── README.md                # 项目说明（本文件）
├── API_README.md            # REST API详细文档 📚
│
├── graphql_main.py          # GraphQL API主入口（可选）
├── graphql_schema.py        # GraphQL Schema定义
├── requirements_graphql.txt # GraphQL依赖
└── GRAPHQL_README.md        # GraphQL API文档
```

### 核心文件说明

#### `main.py` - REST API主入口
包含所有RESTful API端点定义，是REST API的核心文件。

#### `models.py` - 数据模型
使用Pydantic定义请求和响应的数据结构，提供自动验证。

#### `database.py` - 数据库操作层
包含三个核心类：
- `DatabaseManager`: 数据库连接管理
- `EventRepository`: 事件数据操作
- `FollowupRepository`: 跟进记录数据操作
- `BackupManager`: 备份管理

#### `config.py` - 配置文件
集中管理API配置，包括数据库路径、服务器配置、CORS设置等。

---

## 📚 API文档

### REST API

详细的REST API文档请查看：
- **在线文档**: 启动服务后访问 `/docs` 或 `/redoc`
- **离线文档**: 查看 [API_README.md](./API_README.md)

### GraphQL API

GraphQL API文档请查看：
- **GraphQL Playground**: 启动GraphQL服务后访问 `/graphql`
- **离线文档**: 查看 [GRAPHQL_README.md](./GRAPHQL_README.md)

### API端点速览

| 类别 | 端点 | 方法 | 描述 |
|------|------|------|------|
| 系统 | `/` | GET | 健康检查 |
| 系统 | `/stats` | GET | 统计信息 |
| 事件 | `/api/events` | GET | 获取事件列表 |
| 事件 | `/api/events` | POST | 创建事件 |
| 事件 | `/api/events/{id}` | GET | 获取事件详情 |
| 事件 | `/api/events/{id}` | PUT | 更新事件 |
| 事件 | `/api/events/{id}` | DELETE | 删除事件 |
| 事件 | `/api/events/search` | GET | 搜索事件 |
| 事件 | `/api/events/urgent/list` | GET | 紧急事件 |
| 跟进 | `/api/followups/{event_id}` | GET | 获取跟进记录 |
| 跟进 | `/api/followups` | POST | 创建跟进记录 |
| 跟进 | `/api/followups/{id}` | DELETE | 删除跟进记录 |
| 管理 | `/api/backup` | POST | 创建备份 |

---

## 🧪 测试

### 自动化测试

项目包含完整的API测试脚本：

```bash
# 确保API服务正在运行
cd api
python main.py

# 在另一个终端运行测试
python test_api.py
```

测试脚本会自动测试所有API端点，并生成测试报告。

### 手动测试

使用cURL进行手动测试：

```bash
# 获取统计信息
curl http://localhost:8000/stats

# 创建事件
curl -X POST http://localhost:8000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "测试事件",
    "order_number": "TEST001",
    "creator": "测试用户",
    "status": "pending"
  }'

# 搜索事件
curl "http://localhost:8000/api/events/search?keyword=测试&limit=5"
```

---

## 💻 开发指南

### 代码结构

1. **三层架构**
   - 表示层（API端点）: `main.py`
   - 业务逻辑层（数据模型）: `models.py`
   - 数据访问层（数据库操作）: `database.py`

2. **仓库模式**
   - `EventRepository`: 事件相关操作
   - `FollowupRepository`: 跟进记录操作
   - `BackupManager`: 备份管理

### 添加新功能

#### 1. 添加新的API端点

```python
# 在 main.py 中添加
@app.get("/api/your-endpoint")
async def your_function():
    # 实现逻辑
    return {"message": "success"}
```

#### 2. 添加新的数据模型

```python
# 在 models.py 中添加
class YourModel(BaseModel):
    field1: str
    field2: int
```

#### 3. 添加新的数据库操作

```python
# 在 database.py 中添加
class YourRepository:
    def __init__(self):
        self.db = DatabaseManager()
    
    def your_method(self):
        # 实现数据库操作
        pass
```

### 调试技巧

1. **查看详细日志**
```bash
uvicorn main:app --reload --log-level debug
```

2. **使用Swagger UI测试**
访问 `/docs` 可以直接在浏览器中测试API

3. **Python调试器**
```python
import pdb; pdb.set_trace()
```

---

## 🚢 部署说明

### 生产环境配置

1. **修改配置文件** (`config.py`)
```python
DEBUG = False  # 关闭调试模式
CORS_ORIGINS = ["https://your-frontend.com"]  # 设置具体域名
```

2. **使用生产级ASGI服务器**
```bash
# 安装gunicorn
pip install gunicorn

# 启动服务（多worker）
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

3. **配置反向代理（Nginx）**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    
    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

4. **配置HTTPS**
```bash
# 使用certbot获取SSL证书
sudo certbot --nginx -d api.yourdomain.com
```

### Docker部署（可选）

创建 `Dockerfile`:

```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

构建并运行：

```bash
docker build -t event-api .
docker run -p 8000:8000 -v $(pwd)/../kefu.db:/app/kefu.db event-api
```

### 安全建议

- [ ] 添加API认证（JWT、OAuth2）
- [ ] 实现访问频率限制
- [ ] 添加请求日志和监控
- [ ] 定期备份数据库
- [ ] 使用HTTPS
- [ ] 输入验证和SQL注入防护（已通过Pydantic实现）
- [ ] 配置防火墙规则

---

## 🔧 常见问题

### Q: 如何修改API端口？

A: 修改 `config.py` 中的 `PORT` 变量，或使用 `run.py --port 8080`

### Q: 如何启用CORS？

A: 在 `main.py` 中已配置CORS中间件，修改 `allow_origins` 参数

### Q: 数据库文件在哪里？

A: 默认在项目根目录的 `kefu.db` 文件

### Q: 如何备份数据？

A: 调用 `POST /api/backup` 端点，或直接复制 `kefu.db` 文件

### Q: REST API 还是 GraphQL API？

A: 
- **REST API**: 简单、标准、易于理解，推荐大多数场景使用
- **GraphQL API**: 复杂查询、移动端、需要灵活数据获取时使用

---

## 📈 性能优化

1. **数据库索引**: 在频繁查询的字段上添加索引
2. **连接池**: 使用数据库连接池
3. **缓存**: 使用Redis缓存热数据
4. **异步操作**: 使用async/await处理I/O密集操作
5. **分页**: 限制单次查询返回的数据量

---

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

---

## 📄 许可证

本项目仅供学习和内部使用。

---

## 📞 技术支持

如有问题或建议，请通过以下方式联系：

- 提交Issue
- 发送邮件
- 项目讨论区

---

## 🎓 学习资源

- [FastAPI 官方文档](https://fastapi.tiangolo.com/)
- [Pydantic 文档](https://docs.pydantic.dev/)
- [SQLite 文档](https://www.sqlite.org/docs.html)
- [RESTful API 设计指南](https://restfulapi.net/)
- [GraphQL 学习指南](https://graphql.org/learn/)

---

<div align="center">

**⭐ 如果这个项目对你有帮助，请给它一个星标！**

Made with ❤️ by Development Team

</div>

