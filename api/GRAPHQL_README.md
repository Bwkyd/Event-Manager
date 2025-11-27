# GraphQL API 文档

## 📖 概述

这是事件管理系统的GraphQL API实现，作为REST API的可选替代方案。

## 🚀 快速开始

### 安装依赖

```bash
cd api
pip install -r requirements_graphql.txt
```

### 启动服务

```bash
python graphql_main.py
```

### 访问 GraphQL Playground

打开浏览器访问: http://localhost:8000/graphql

## 📝 GraphQL 查询示例

### 1. 获取统计信息

```graphql
query {
  stats {
    totalEvents
    pendingEvents
    inProgressEvents
    completedEvents
    urgentEvents
    totalFollowups
  }
}
```

### 2. 获取事件列表

```graphql
query {
  events(page: 1, pageSize: 10) {
    id
    title
    orderNumber
    creator
    status
    isUrgent
    createdAt
  }
}
```

### 3. 获取事件详情（包含跟进记录）

```graphql
query {
  event(eventId: "evt_001") {
    id
    title
    orderNumber
    creator
    description
    status
    isUrgent
    urgentDeadline
    createdAt
    updatedAt
    followups {
      id
      follower
      content
      createdAt
    }
  }
}
```

### 4. 搜索事件

```graphql
query {
  searchEvents(keyword: "客户", limit: 5) {
    id
    title
    orderNumber
    creator
    status
  }
}
```

### 5. 获取紧急事件

```graphql
query {
  urgentEvents {
    id
    title
    orderNumber
    urgentDeadline
    creator
  }
}
```

### 6. 获取跟进记录

```graphql
query {
  followups(eventId: "evt_001") {
    id
    follower
    content
    createdAt
  }
}
```

### 7. 获取最新跟进记录

```graphql
query {
  latestFollowups(limit: 10) {
    id
    eventId
    follower
    content
    createdAt
  }
}
```

## 🔧 GraphQL 变更（Mutation）示例

### 1. 创建事件

```graphql
mutation {
  createEvent(input: {
    title: "客户咨询问题"
    orderNumber: "ORD2024001"
    creator: "张三"
    description: "客户咨询产品使用方法"
    isUrgent: false
    status: "pending"
  }) {
    id
    title
    orderNumber
    creator
    status
    createdAt
  }
}
```

### 2. 更新事件

```graphql
mutation {
  updateEvent(
    eventId: "evt_001"
    input: {
      status: "in_progress"
      description: "正在处理中"
    }
  ) {
    id
    title
    status
    updatedAt
  }
}
```

### 3. 删除事件

```graphql
mutation {
  deleteEvent(eventId: "evt_001")
}
```

### 4. 创建跟进记录

```graphql
mutation {
  createFollowup(input: {
    eventId: "evt_001"
    follower: "李四"
    content: "已联系客户，确认需求"
  }) {
    id
    eventId
    follower
    content
    createdAt
  }
}
```

### 5. 删除跟进记录

```graphql
mutation {
  deleteFollowup(followupId: 1)
}
```

## 🎯 复杂查询示例

### 组合多个查询

```graphql
query {
  stats {
    totalEvents
    urgentEvents
  }
  
  urgentEvents {
    id
    title
    urgentDeadline
  }
  
  latestFollowups(limit: 5) {
    id
    follower
    content
    createdAt
  }
}
```

### 使用变量的查询

```graphql
query GetEventDetail($eventId: String!) {
  event(eventId: $eventId) {
    id
    title
    orderNumber
    creator
    description
    status
    followups {
      follower
      content
      createdAt
    }
  }
}
```

变量：
```json
{
  "eventId": "evt_001"
}
```

## 🆚 REST vs GraphQL

### REST API 优势
- 简单直观，易于理解
- 广泛的工具支持
- 更好的HTTP缓存

### GraphQL API 优势
- 精确获取所需数据，避免过度获取
- 单个请求获取多个资源
- 强类型系统
- 自动生成文档
- 更好的开发体验（Playground）

## 📚 进一步学习

- [GraphQL 官方文档](https://graphql.org/)
- [Strawberry GraphQL 文档](https://strawberry.rocks/)
- [FastAPI GraphQL 集成](https://strawberry.rocks/docs/integrations/fastapi)

## 🔧 配置

GraphQL API使用与REST API相同的数据库配置，详见 `config.py`。

## 🚀 生产部署

生产环境部署建议：

1. 禁用GraphQL Playground（设置 `graphql_debug=False`）
2. 添加查询复杂度限制
3. 实现查询深度限制
4. 添加数据加载器（DataLoader）优化N+1查询问题
5. 配置CORS为具体域名
6. 添加认证和授权中间件

---

**版本**: 1.0.0
**最后更新**: 2024-11-16

