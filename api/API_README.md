# 事件管理系统 - RESTful API 文档

## 📋 目录

- [项目概述](#项目概述)
- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [API端点](#api端点)
- [数据模型](#数据模型)
- [错误处理](#错误处理)
- [示例代码](#示例代码)

---

## 📖 项目概述

事件管理系统后端API是一个基于FastAPI框架开发的RESTful API服务，提供完整的事件管理和跟进记录功能。

### 主要功能

- ✅ 事件的增删改查（CRUD操作）
- ✅ 事件搜索和筛选
- ✅ 紧急事件管理
- ✅ 跟进记录管理
- ✅ 数据库统计信息
- ✅ 数据库备份功能
- ✅ 自动生成的API文档（Swagger UI & ReDoc）

---

## 🛠 技术栈

- **Python**: 3.7+
- **Web框架**: FastAPI 0.104.1
- **ASGI服务器**: Uvicorn 0.24.0
- **数据验证**: Pydantic 2.5.0
- **数据库**: SQLite 3
- **API文档**: Swagger UI / ReDoc (自动生成)

---

## 🚀 快速开始

### 1. 安装依赖

```bash
# 进入api目录
cd api

# 创建虚拟环境（推荐）
python -m venv venv

# 激活虚拟环境
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt
```

### 2. 初始化数据库

确保项目根目录有 `kefu.db` 数据库文件：

```bash
# 返回项目根目录
cd ..

# 初始化数据库
python cli.py init
```

### 3. 启动API服务

```bash
# 方式一：直接运行
cd api
python main.py

# 方式二：使用uvicorn命令
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 4. 访问API文档

服务启动后，在浏览器中访问：

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **API根路径**: http://localhost:8000/

---

## 📡 API端点

### 系统相关

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/` | API根路径，健康检查 |
| GET | `/health` | 健康检查端点 |
| GET | `/stats` | 获取数据库统计信息 |

### 事件管理

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/api/events` | 获取事件列表（分页） |
| GET | `/api/events/{event_id}` | 获取事件详情 |
| POST | `/api/events` | 创建新事件 |
| PUT | `/api/events/{event_id}` | 更新事件 |
| DELETE | `/api/events/{event_id}` | 删除事件 |
| GET | `/api/events/search` | 搜索事件 |
| GET | `/api/events/urgent/list` | 获取紧急事件列表 |

### 跟进记录管理

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/api/followups/{event_id}` | 获取指定事件的跟进记录 |
| POST | `/api/followups` | 创建跟进记录 |
| DELETE | `/api/followups/{followup_id}` | 删除跟进记录 |
| GET | `/api/followups/latest/list` | 获取最新的跟进记录 |

### 数据库管理

| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/api/backup` | 创建数据库备份 |

---

## 📦 数据模型

### Event（事件）

```json
{
  "id": "evt_001",
  "title": "客户退款问题",
  "order_number": "ORD2024001",
  "creator": "张三",
  "description": "客户要求退款",
  "status": "pending",
  "is_urgent": false,
  "urgent_deadline": null,
  "created_at": "2024-01-15T10:30:00",
  "updated_at": "2024-01-15T10:30:00"
}
```

**字段说明：**

- `id`: 事件唯一标识（自动生成）
- `title`: 事件标题（必填）
- `order_number`: 工单号（必填）
- `creator`: 创建人（必填）
- `description`: 事件描述（可选）
- `status`: 状态（pending/in_progress/completed/cancelled）
- `is_urgent`: 是否紧急（布尔值）
- `urgent_deadline`: 紧急截止时间（ISO 8601格式）
- `created_at`: 创建时间（自动生成）
- `updated_at`: 更新时间（自动更新）

### Followup（跟进记录）

```json
{
  "id": 1,
  "event_id": "evt_001",
  "follower": "李四",
  "content": "已联系客户，确认退款金额",
  "created_at": "2024-01-15T11:00:00"
}
```

**字段说明：**

- `id`: 跟进记录ID（自动生成）
- `event_id`: 关联的事件ID（必填）
- `follower`: 跟进人（必填）
- `content`: 跟进内容（必填）
- `created_at`: 创建时间（自动生成）

### DatabaseStats（统计信息）

```json
{
  "total_events": 25,
  "pending_events": 8,
  "in_progress_events": 5,
  "completed_events": 12,
  "urgent_events": 3,
  "total_followups": 47
}
```

---

## ⚠️ 错误处理

API使用标准HTTP状态码和统一的错误响应格式。

### 错误响应格式

```json
{
  "success": false,
  "message": "错误描述信息",
  "data": null
}
```

### 常见状态码

- `200 OK`: 请求成功
- `201 Created`: 资源创建成功
- `204 No Content`: 删除成功
- `400 Bad Request`: 请求参数错误
- `404 Not Found`: 资源不存在
- `500 Internal Server Error`: 服务器内部错误

---

## 💻 示例代码

### Python + requests

```python
import requests

BASE_URL = "http://localhost:8000"

# 1. 获取统计信息
response = requests.get(f"{BASE_URL}/stats")
print(response.json())

# 2. 获取事件列表
response = requests.get(f"{BASE_URL}/api/events", params={
    "page": 1,
    "page_size": 10
})
events = response.json()
print(f"获取到 {len(events)} 个事件")

# 3. 创建新事件
new_event = {
    "title": "客户咨询发货问题",
    "order_number": "ORD2024100",
    "creator": "王五",
    "description": "客户询问订单发货进度",
    "is_urgent": False,
    "status": "pending"
}
response = requests.post(f"{BASE_URL}/api/events", json=new_event)
created_event = response.json()
print(f"创建成功，事件ID: {created_event['id']}")

# 4. 获取事件详情
event_id = created_event['id']
response = requests.get(f"{BASE_URL}/api/events/{event_id}")
event_detail = response.json()
print(event_detail)

# 5. 添加跟进记录
followup = {
    "event_id": event_id,
    "follower": "赵六",
    "content": "已联系客户，告知预计3天内发货"
}
response = requests.post(f"{BASE_URL}/api/followups", json=followup)
print("跟进记录创建成功")

# 6. 更新事件状态
update_data = {
    "status": "in_progress"
}
response = requests.put(f"{BASE_URL}/api/events/{event_id}", json=update_data)
print("事件状态已更新")

# 7. 搜索事件
response = requests.get(f"{BASE_URL}/api/events/search", params={
    "keyword": "发货",
    "limit": 5
})
search_results = response.json()
print(f"搜索到 {len(search_results)} 个结果")

# 8. 获取紧急事件
response = requests.get(f"{BASE_URL}/api/events/urgent/list")
urgent_events = response.json()
print(f"当前有 {len(urgent_events)} 个紧急事件")

# 9. 创建数据库备份
response = requests.post(f"{BASE_URL}/api/backup")
backup_info = response.json()
print(f"备份成功: {backup_info['backup_file']}")
```

### JavaScript + fetch

```javascript
const BASE_URL = "http://localhost:8000";

// 获取事件列表
async function getEvents(page = 1, pageSize = 10) {
  const response = await fetch(
    `${BASE_URL}/api/events?page=${page}&page_size=${pageSize}`
  );
  const events = await response.json();
  console.log(events);
  return events;
}

// 创建新事件
async function createEvent(eventData) {
  const response = await fetch(`${BASE_URL}/api/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(eventData)
  });
  const newEvent = await response.json();
  console.log('事件创建成功:', newEvent);
  return newEvent;
}

// 添加跟进记录
async function addFollowup(eventId, follower, content) {
  const response = await fetch(`${BASE_URL}/api/followups`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      event_id: eventId,
      follower: follower,
      content: content
    })
  });
  const followup = await response.json();
  console.log('跟进记录创建成功:', followup);
  return followup;
}

// 搜索事件
async function searchEvents(keyword) {
  const response = await fetch(
    `${BASE_URL}/api/events/search?keyword=${encodeURIComponent(keyword)}&limit=10`
  );
  const results = await response.json();
  console.log(`搜索到 ${results.length} 个结果`);
  return results;
}

// 使用示例
(async () => {
  // 获取事件列表
  const events = await getEvents(1, 10);
  
  // 创建新事件
  const newEvent = await createEvent({
    title: "客户投诉处理",
    order_number: "ORD2024200",
    creator: "张三",
    description: "客户对产品质量不满意",
    is_urgent: true,
    status: "pending"
  });
  
  // 添加跟进
  await addFollowup(newEvent.id, "李四", "已安排质检部门处理");
  
  // 搜索
  const searchResults = await searchEvents("投诉");
})();
```

### cURL 示例

```bash
# 获取统计信息
curl http://localhost:8000/stats

# 获取事件列表
curl "http://localhost:8000/api/events?page=1&page_size=10"

# 创建新事件
curl -X POST http://localhost:8000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "客户咨询问题",
    "order_number": "ORD2024300",
    "creator": "张三",
    "description": "客户咨询产品使用方法",
    "is_urgent": false,
    "status": "pending"
  }'

# 更新事件
curl -X PUT http://localhost:8000/api/events/evt_001 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completed"
  }'

# 搜索事件
curl "http://localhost:8000/api/events/search?keyword=客户&limit=5"

# 创建备份
curl -X POST http://localhost:8000/api/backup
```

---

## 🏗 项目结构

```
api/
├── __init__.py          # 包初始化文件
├── main.py              # API主入口，包含所有端点
├── models.py            # Pydantic数据模型
├── database.py          # 数据库操作层
├── requirements.txt     # Python依赖
└── API_README.md        # API文档（本文件）
```

---

## 🔧 开发建议

### 生产环境部署

1. **关闭调试模式**：将 `main.py` 中的 `reload=True` 改为 `False`
2. **配置CORS**：修改 `allow_origins` 为具体的前端域名
3. **添加认证**：建议添加JWT或OAuth2认证
4. **使用HTTPS**：配置SSL证书
5. **数据库连接池**：考虑使用连接池提高性能
6. **日志系统**：添加完善的日志记录
7. **监控告警**：集成APM工具（如Sentry）

### 扩展功能建议

- [ ] 用户认证和权限管理
- [ ] 分页响应的元数据（总数、总页数等）
- [ ] 批量操作API
- [ ] WebSocket实时通知
- [ ] 文件上传功能
- [ ] 数据导出（Excel/CSV）
- [ ] API访问频率限制

---

## 📄 许可证

本项目仅供学习和内部使用。

---

## 📞 联系方式

如有问题或建议，请联系开发团队。

---

**最后更新**: 2024-11-16
**API版本**: 1.0.0

