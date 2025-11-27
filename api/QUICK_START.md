# ⚡ 快速开始指南

5分钟内启动事件管理系统API！

## 🎯 最快路径

```bash
# 1. 安装依赖（30秒）
cd api
pip install -r requirements.txt

# 2. 初始化数据库（10秒）
cd ..
python cli.py init

# 3. 启动API（5秒）
cd api
python main.py
```

## 🌐 访问

打开浏览器访问: **http://localhost:8000/docs**

## 🧪 第一个API调用

### 方法1: 浏览器中测试

1. 访问 http://localhost:8000/docs
2. 找到 `GET /stats` 端点
3. 点击 "Try it out"
4. 点击 "Execute"
5. 查看结果！

### 方法2: cURL测试

```bash
# 获取统计信息
curl http://localhost:8000/stats

# 获取事件列表
curl http://localhost:8000/api/events?page=1&page_size=10

# 创建新事件
curl -X POST http://localhost:8000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "我的第一个事件",
    "order_number": "TEST001",
    "creator": "张三",
    "status": "pending"
  }'
```

### 方法3: Python测试

```python
import requests

# 获取统计
response = requests.get("http://localhost:8000/stats")
print(response.json())

# 获取事件列表
response = requests.get("http://localhost:8000/api/events")
print(response.json())
```

## 📋 API端点速查

| 端点 | 方法 | 功能 |
|------|------|------|
| `/stats` | GET | 📊 统计信息 |
| `/api/events` | GET | 📝 事件列表 |
| `/api/events` | POST | ➕ 创建事件 |
| `/api/events/{id}` | GET | 🔍 事件详情 |
| `/api/events/{id}` | PUT | ✏️ 更新事件 |
| `/api/events/{id}` | DELETE | 🗑️ 删除事件 |
| `/api/events/search` | GET | 🔎 搜索事件 |
| `/api/events/urgent/list` | GET | ⚠️ 紧急事件 |
| `/api/followups` | POST | 💬 添加跟进 |
| `/api/backup` | POST | 💾 备份数据 |

## 🔥 常用操作

### 创建一个紧急事件

```bash
curl -X POST http://localhost:8000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "title": "紧急问题",
    "order_number": "URGENT001",
    "creator": "李四",
    "is_urgent": true,
    "urgent_deadline": "2024-12-31T23:59:59",
    "status": "pending"
  }'
```

### 搜索事件

```bash
curl "http://localhost:8000/api/events/search?keyword=紧急&limit=5"
```

### 添加跟进记录

```bash
curl -X POST http://localhost:8000/api/followups \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": "evt_001",
    "follower": "王五",
    "content": "已经联系客户"
  }'
```

### 备份数据库

```bash
curl -X POST http://localhost:8000/api/backup
```

## 🎓 下一步

1. 📖 查看完整API文档: [API_README.md](./API_README.md)
2. 🧪 运行自动化测试: `python test_api.py`
3. 🔧 了解配置选项: 查看 `config.py`
4. 🚀 学习部署方法: 查看 [README.md](./README.md)

## ❓ 遇到问题？

### API启动失败

- 检查端口8000是否被占用
- 确认Python版本 >= 3.7
- 确认所有依赖已安装

### 数据库错误

- 确认 `kefu.db` 文件存在于项目根目录
- 运行 `python cli.py check` 检查数据库状态
- 如果损坏，运行 `python cli.py reset` 重置

### 连接被拒绝

- 确认API服务正在运行
- 检查防火墙设置
- 使用 `http://127.0.0.1:8000` 替代 `http://localhost:8000`

## 💡 提示

- ✅ 所有API端点都在 `/docs` 中有交互式文档
- ✅ 使用 `Ctrl+C` 停止API服务
- ✅ 开发模式下代码修改会自动重载
- ✅ API默认接受JSON格式的请求

---

**祝你使用愉快！** 🎉

