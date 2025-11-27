# 事件管理系统 - 产品需求文档 (PRD)

## 1. 项目背景

### 1.1 业务背景
售后客服团队（3-4人）在日常工作中需要处理大量客户事件（退货、换货、投诉等），目前依赖微信群聊天记录来管理这些事件，存在以下痛点：
- 信息容易遗漏，导致客户事件处理延误
- 同事间工作交接困难，无法快速了解事件处理状态
- 聊天记录混杂，难以快速查找历史事件
- 消耗大量头脑资源去记忆待处理事项

### 1.2 解决方案
开发一个本地桌面应用，作为专业的事件管理工具：
- 所有事件结构化存储，清晰展示
- 自动记录操作时间线，方便追溯
- 快速搜索和筛选功能
- 紧急事件提醒机制
- 无需登录，共用电脑即可使用

### 1.3 核心价值
- **认知卸载**：系统帮助记忆，减轻心智负担
- **高效协作**：清晰的工作交接和状态同步
- **快速响应**：3秒内找到任何历史事件
- **零学习成本**：界面简洁，操作直观

---

## 2. 典型用户用例（User Stories）

### 2.1 用例1：客服张三创建新事件
**场景**：收到一个抖音客户的退货问题

**操作流程**：
1. 点击"新建事件"按钮
2. 填写表单：
   - 标题："抖音 张女士 退错货"
   - 单号："JD1234567890123"
   - 创建人："张三"
   - 描述："客户退回错误商品，需要重新发货"
   - 上传图片：客户发来的商品照片
3. 点击"创建"按钮
4. 系统自动保存，状态标记为"待处理"

**数据库记录示例**：
```json
{
  "id": "evt_001",
  "title": "抖音 张女士 退错货",
  "order_number": "JD1234567890123",
  "creator": "张三",
  "description": "客户退回错误商品，需要重新发货",
  "images": ["/uploads/evt_001_img1.jpg"],
  "status": "pending",
  "is_urgent": false,
  "created_at": "2025-11-14T09:30:00Z",
  "updated_at": "2025-11-14T09:30:00Z"
}
```

### 2.2 用例2：客服李四跟进处理
**场景**：张三下班后，李四接手处理该事件

**操作流程**：
1. 打开应用，在"进行中"列表看到该事件
2. 点击事件卡片，查看详情和时间线
3. 点击"添加跟进"按钮
4. 填写跟进记录：
   - 跟进内容："已联系仓库，明天安排重新发货"
   - 跟进人："李四"
5. 点击"保存"

**数据库记录示例**：
```json
{
  "id": "flw_001",
  "event_id": "evt_001",
  "content": "已联系仓库，明天安排重新发货",
  "follower": "李四",
  "created_at": "2025-11-14T14:20:00Z"
}
```

### 2.3 用例3：标记紧急事件并设置倒计时
**场景**：收到一个需要紧急处理的投诉

**操作流程**：
1. 创建事件："淘宝 王先生 要求退一赔三"
2. 勾选"紧急"复选框
3. 设置倒计时：5小时
4. 系统在列表中置顶显示，标红背景，显示剩余时间

**数据库记录示例**：
```json
{
  "id": "evt_002",
  "title": "淘宝 王先生 要求退一赔三",
  "order_number": "TB9876543210987",
  "creator": "王五",
  "status": "pending",
  "is_urgent": true,
  "urgent_deadline": "2025-11-14T19:30:00Z",
  "created_at": "2025-11-14T14:30:00Z"
}
```

### 2.4 用例4：完结事件
**场景**：事件处理完毕，需要归档

**操作流程**：
1. 点击事件详情页的"完结事件"按钮
2. 填写完成结果："已重新发货，客户满意"
3. 填写完结人："李四"
4. 点击"确认完结"
5. 事件自动从"进行中"移至"已完成"

**数据库记录示例**：
```json
{
  "id": "evt_001",
  "status": "completed",
  "completion_note": "已重新发货，客户满意",
  "completed_by": "李四",
  "completed_at": "2025-11-15T10:00:00Z",
  "updated_at": "2025-11-15T10:00:00Z"
}
```

### 2.5 用例5：搜索历史事件
**场景**：客户张女士再次来电，需要查看之前的处理记录

**操作流程**：
1. 在顶部搜索框输入："张女士"
2. 系统实时过滤，显示所有包含"张女士"的事件
3. 点击进入查看完整处理时间线

**搜索逻辑**：
- 搜索范围：标题、单号、描述、跟进记录内容
- 实时过滤，无需点击搜索按钮
- 不区分大小写

---

## 3. 技术选型与架构

### 3.1 前端技术栈
- **框架**：Next.js 14 (App Router)
- **样式**：Tailwind CSS 3.x
- **状态管理**：React Hooks (useState, useContext)
- **数据获取**：SWR (用于数据缓存和自动刷新)
- **表单处理**：React Hook Form
- **日期处理**：date-fns
- **图标库**：Lucide React
- **打包**：Electron (用于桌面应用)

### 3.2 后端技术栈
- **框架**：FastAPI 0.104+
- **数据验证**：Pydantic V2
- **数据库 ORM**：SQLAlchemy 2.0
- **数据库**：PostgreSQL 15+
- **文件存储**：本地文件系统
- **跨域**：CORS middleware
- **API文档**：自动生成 Swagger UI

### 3.3 数据库选型
PostgreSQL 的优势：
- 支持 JSONB 类型，灵活存储扩展字段
- 全文搜索能力强（支持中文分词扩展）
- 事务支持完善
- 本地部署简单

### 3.4 系统架构

```
┌─────────────────────────────────────────────────┐
│              Electron Desktop App                │
│                                                  │
│  ┌───────────────────────────────────────────┐  │
│  │      Next.js Frontend (Port 3000)         │  │
│  │  ┌─────────────┐      ┌─────────────┐    │  │
│  │  │  Event List │      │ Event Detail│    │  │
│  │  │   Component │      │  Component  │    │  │
│  │  └─────────────┘      └─────────────┘    │  │
│  │          │                    │           │  │
│  │          └────────┬───────────┘           │  │
│  │                   │                       │  │
│  │           ┌───────▼────────┐              │  │
│  │           │  API Service   │              │  │
│  │           │  (Fetch/SWR)   │              │  │
│  │           └───────┬────────┘              │  │
│  └───────────────────┼───────────────────────┘  │
│                      │                           │
│                      │ HTTP API                  │
│                      │                           │
│  ┌───────────────────▼───────────────────────┐  │
│  │      FastAPI Backend (Port 8000)          │  │
│  │  ┌──────────────┐   ┌──────────────┐     │  │
│  │  │Event Routes  │   │ File Routes  │     │  │
│  │  └──────┬───────┘   └──────┬───────┘     │  │
│  │         │                  │              │  │
│  │         └────────┬─────────┘              │  │
│  │                  │                        │  │
│  │         ┌────────▼────────┐               │  │
│  │         │  Service Layer  │               │  │
│  │         └────────┬────────┘               │  │
│  │                  │                        │  │
│  │         ┌────────▼────────┐               │  │
│  │         │  SQLAlchemy ORM │               │  │
│  │         └────────┬────────┘               │  │
│  └──────────────────┼────────────────────────┘  │
└──────────────────────┼─────────────────────────-┘
                       │
              ┌────────▼────────┐
              │   PostgreSQL    │
              │   (Port 5432)   │
              └─────────────────┘
```

### 3.5 目录结构

```
kefu/
├── frontend/                 # Next.js 前端
│   ├── app/
│   │   ├── layout.tsx       # 根布局
│   │   ├── page.tsx         # 首页（事件列表）
│   │   ├── events/
│   │   │   └── [id]/
│   │   │       └── page.tsx # 事件详情页
│   │   └── api/             # (可选)前端API路由
│   ├── components/
│   │   ├── EventCard.tsx    # 事件卡片
│   │   ├── EventForm.tsx    # 事件表单
│   │   ├── FollowUpForm.tsx # 跟进表单
│   │   ├── Timeline.tsx     # 时间线组件
│   │   └── SearchBar.tsx    # 搜索栏
│   ├── lib/
│   │   ├── api.ts           # API 调用封装
│   │   └── types.ts         # TypeScript 类型定义
│   ├── public/
│   ├── package.json
│   └── tailwind.config.js
│
├── backend/                  # FastAPI 后端
│   ├── app/
│   │   ├── main.py          # FastAPI 应用入口
│   │   ├── config.py        # 配置文件
│   │   ├── database.py      # 数据库连接
│   │   ├── models/          # SQLAlchemy 模型
│   │   │   ├── event.py
│   │   │   └── followup.py
│   │   ├── schemas/         # Pydantic 模型
│   │   │   ├── event.py
│   │   │   └── followup.py
│   │   ├── routers/         # API 路由
│   │   │   ├── events.py
│   │   │   └── files.py
│   │   └── services/        # 业务逻辑层
│   │       └── event_service.py
│   ├── alembic/             # 数据库迁移
│   ├── requirements.txt
│   └── .env
│
├── electron/                 # Electron 打包配置
│   ├── main.js
│   └── package.json
│
└── README.md
```

---

## 4. 核心业务流程

### 4.1 事件创建流程

```
用户操作                  前端                    后端                    数据库
   │                       │                       │                       │
   ├─ 点击"新建事件"        │                       │                       │
   │                       │                       │                       │
   ├─ 填写表单            │                       │                       │
   │  - 标题              │                       │                       │
   │  - 单号              │                       │                       │
   │  - 创建人            │                       │                       │
   │  - 描述              │                       │                       │
   │  - 上传图片          │                       │                       │
   │                       │                       │                       │
   ├─ 点击"创建"           │                       │                       │
   │                       ├─ 验证表单数据         │                       │
   │                       ├─ 上传图片文件         │                       │
   │                       │   POST /api/files    │                       │
   │                       ├──────────────────────>│                       │
   │                       │                       ├─ 保存文件到本地       │
   │                       │                       ├─ 返回文件URL         │
   │                       │<──────────────────────┤                       │
   │                       │                       │                       │
   │                       ├─ 提交事件数据         │                       │
   │                       │   POST /api/events   │                       │
   │                       ├──────────────────────>│                       │
   │                       │                       ├─ 数据验证(Pydantic)  │
   │                       │                       ├─ 创建Event对象        │
   │                       │                       ├──────────────────────>│
   │                       │                       │                       ├─ INSERT
   │                       │                       │                       ├─ COMMIT
   │                       │                       │<──────────────────────┤
   │                       │                       ├─ 返回创建的事件       │
   │                       │<──────────────────────┤                       │
   │                       ├─ 更新界面             │                       │
   │                       ├─ 显示成功提示         │                       │
   │<──────────────────────┤                       │                       │
   └─ 看到新事件在列表顶部  │                       │                       │
```

### 4.2 事件查询流程（带搜索和筛选）

```
用户操作                  前端                    后端                    数据库
   │                       │                       │                       │
   ├─ 进入应用首页         │                       │                       │
   │                       ├─ 请求事件列表         │                       │
   │                       │   GET /api/events    │                       │
   │                       │   ?status=pending    │                       │
   │                       ├──────────────────────>│                       │
   │                       │                       ├─ 构建查询条件         │
   │                       │                       ├──────────────────────>│
   │                       │                       │                       ├─ SELECT
   │                       │                       │<──────────────────────┤
   │                       │                       ├─ 序列化返回           │
   │                       │<──────────────────────┤                       │
   │                       ├─ 渲染事件列表         │                       │
   │<──────────────────────┤                       │                       │
   │                       │                       │                       │
   ├─ 输入搜索词"张女士"    │                       │                       │
   │                       ├─ 防抖处理(300ms)      │                       │
   │                       ├─ 请求过滤结果         │                       │
   │                       │   GET /api/events    │                       │
   │                       │   ?q=张女士           │                       │
   │                       │   &status=pending    │                       │
   │                       ├──────────────────────>│                       │
   │                       │                       ├─ 全文搜索             │
   │                       │                       ├──────────────────────>│
   │                       │                       │                       ├─ SELECT
   │                       │                       │                       │   LIKE
   │                       │                       │<──────────────────────┤
   │                       │<──────────────────────┤                       │
   │                       ├─ 更新显示             │                       │
   │<──────────────────────┤                       │                       │
```

### 4.3 事件跟进流程

```
用户操作                  前端                    后端                    数据库
   │                       │                       │                       │
   ├─ 点击事件卡片         │                       │                       │
   │                       ├─ 请求事件详情         │                       │
   │                       │   GET /api/events/{id}│                      │
   │                       ├──────────────────────>│                       │
   │                       │                       ├──────────────────────>│
   │                       │                       │                       ├─ SELECT
   │                       │                       │                       │   event
   │                       │                       │                       ├─ SELECT
   │                       │                       │                       │   followups
   │                       │                       │<──────────────────────┤
   │                       │<──────────────────────┤                       │
   │<──────────────────────┤ 显示详情和时间线       │                       │
   │                       │                       │                       │
   ├─ 点击"添加跟进"        │                       │                       │
   ├─ 填写跟进内容         │                       │                       │
   ├─ 点击"保存"           │                       │                       │
   │                       ├─ POST /api/events/{id}/followups             │
   │                       ├──────────────────────>│                       │
   │                       │                       ├─ 验证数据             │
   │                       │                       ├─ 创建FollowUp对象     │
   │                       │                       ├─ 更新Event的updated_at│
   │                       │                       ├──────────────────────>│
   │                       │                       │                       ├─ INSERT
   │                       │                       │                       │   followup
   │                       │                       │                       ├─ UPDATE
   │                       │                       │                       │   event
   │                       │                       │<──────────────────────┤
   │                       │<──────────────────────┤                       │
   │                       ├─ 更新时间线显示       │                       │
   │<──────────────────────┤                       │                       │
```

### 4.4 事件完结流程

```
用户操作                  前端                    后端                    数据库
   │                       │                       │                       │
   ├─ 点击"完结事件"        │                       │                       │
   ├─ 填写完成结果         │                       │                       │
   ├─ 点击"确认完结"        │                       │                       │
   │                       ├─ PATCH /api/events/{id}                      │
   │                       │   {status: "completed",                      │
   │                       │    completion_note: "...",                   │
   │                       │    completed_by: "..."}                      │
   │                       ├──────────────────────>│                       │
   │                       │                       ├─ 验证数据             │
   │                       │                       ├─ 更新Event状态        │
   │                       │                       ├──────────────────────>│
   │                       │                       │                       ├─ UPDATE
   │                       │                       │                       │   SET
   │                       │                       │                       │   status
   │                       │                       │<──────────────────────┤
   │                       │<──────────────────────┤                       │
   │                       ├─ 跳转到列表页         │                       │
   │                       ├─ 事件从"进行中"消失    │                       │
   │<──────────────────────┤                       │                       │
   │                       │                       │                       │
   ├─ 切换到"已完成"标签    │                       │                       │
   │                       ├─ GET /api/events     │                       │
   │                       │   ?status=completed  │                       │
   │                       ├──────────────────────>│                       │
   │<──────────────────────┤ 看到完结的事件         │                       │
```

---

## 5. 数据库设计

### 5.1 表结构

#### events 表（事件主表）

```sql
CREATE TABLE events (
    id VARCHAR(50) PRIMARY KEY,                    -- 事件ID，如 evt_001
    title VARCHAR(200) NOT NULL,                   -- 事件标题
    order_number VARCHAR(100) NOT NULL,            -- 订单号/快递单号
    creator VARCHAR(50) NOT NULL,                  -- 创建人
    description TEXT,                              -- 事件描述
    images TEXT[],                                 -- 图片URL数组
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 状态：pending/completed
    is_urgent BOOLEAN DEFAULT FALSE,               -- 是否紧急
    urgent_deadline TIMESTAMP,                     -- 紧急截止时间
    completion_note TEXT,                          -- 完成备注
    completed_by VARCHAR(50),                      -- 完结人
    completed_at TIMESTAMP,                        -- 完结时间
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,-- 创建时间
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- 更新时间
);

-- 索引
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_created_at ON events(created_at DESC);
CREATE INDEX idx_events_urgent ON events(is_urgent, urgent_deadline) WHERE is_urgent = TRUE;
CREATE INDEX idx_events_order_number ON events(order_number);

-- 全文搜索索引（PostgreSQL）
CREATE INDEX idx_events_search ON events USING gin(
    to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, ''))
);
```

#### followups 表（跟进记录表）

```sql
CREATE TABLE followups (
    id VARCHAR(50) PRIMARY KEY,           -- 跟进记录ID，如 flw_001
    event_id VARCHAR(50) NOT NULL,        -- 关联的事件ID
    content TEXT NOT NULL,                -- 跟进内容
    follower VARCHAR(50) NOT NULL,        -- 跟进人
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- 索引
CREATE INDEX idx_followups_event_id ON followups(event_id);
CREATE INDEX idx_followups_created_at ON followups(created_at);
```

### 5.2 测试数据生成脚本

```python
# backend/scripts/generate_test_data.py

from datetime import datetime, timedelta
import random
from app.database import SessionLocal
from app.models.event import Event
from app.models.followup import FollowUp

def generate_test_data():
    db = SessionLocal()
    
    # 测试数据模板
    platforms = ["抖音", "淘宝", "拼多多", "京东", "天猫"]
    customer_names = ["张女士", "李先生", "王女士", "赵先生", "钱女士", "孙先生", "周女士"]
    issue_types = ["退错货", "要求退款", "商品损坏", "未收到货", "要求换货", "投诉", "咨询"]
    creators = ["张三", "李四", "王五"]
    
    # 生成20个事件
    events = []
    for i in range(1, 21):
        platform = random.choice(platforms)
        customer = random.choice(customer_names)
        issue = random.choice(issue_types)
        creator = random.choice(creators)
        
        # 随机决定事件状态
        is_completed = random.random() < 0.4  # 40%的事件已完成
        is_urgent = random.random() < 0.2 if not is_completed else False  # 20%紧急
        
        created_at = datetime.now() - timedelta(days=random.randint(0, 30))
        
        event = Event(
            id=f"evt_{i:03d}",
            title=f"{platform} {customer} {issue}",
            order_number=f"{platform[:2].upper()}{random.randint(1000000000000, 9999999999999)}",
            creator=creator,
            description=f"客户{customer}反馈{issue}，需要尽快处理。",
            status="completed" if is_completed else "pending",
            is_urgent=is_urgent,
            urgent_deadline=created_at + timedelta(hours=5) if is_urgent else None,
            completed_by=random.choice(creators) if is_completed else None,
            completed_at=created_at + timedelta(hours=random.randint(2, 48)) if is_completed else None,
            completion_note="问题已解决，客户满意" if is_completed else None,
            created_at=created_at,
            updated_at=created_at
        )
        
        db.add(event)
        events.append(event)
        
        # 为每个事件生成1-3条跟进记录
        if not is_completed or random.random() < 0.7:
            num_followups = random.randint(1, 3)
            for j in range(num_followups):
                followup = FollowUp(
                    id=f"flw_{i:03d}_{j:03d}",
                    event_id=event.id,
                    content=random.choice([
                        "已联系客户，了解详细情况",
                        "已联系仓库，安排处理",
                        "客户回复确认",
                        "等待快递上门取件",
                        "已安排重新发货"
                    ]),
                    follower=random.choice(creators),
                    created_at=created_at + timedelta(hours=random.randint(1, 24))
                )
                db.add(followup)
    
    db.commit()
    print(f"✅ 成功生成 {len(events)} 个测试事件")
    db.close()

if __name__ == "__main__":
    generate_test_data()
```

---

## 6. 关键技术实现（代码示例）

### 6.1 后端核心实现

#### 6.1.1 数据库模型 (backend/app/models/event.py)

```python
from sqlalchemy import Column, String, Text, Boolean, DateTime, ARRAY
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Event(Base):
    __tablename__ = "events"
    
    id = Column(String(50), primary_key=True)
    title = Column(String(200), nullable=False)
    order_number = Column(String(100), nullable=False)
    creator = Column(String(50), nullable=False)
    description = Column(Text)
    images = Column(ARRAY(Text))  # PostgreSQL数组类型
    status = Column(String(20), nullable=False, default="pending")
    is_urgent = Column(Boolean, default=False)
    urgent_deadline = Column(DateTime(timezone=True))
    completion_note = Column(Text)
    completed_by = Column(String(50))
    completed_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # 关系
    followups = relationship("FollowUp", back_populates="event", cascade="all, delete-orphan")
```

#### 6.1.2 数据验证模型 (backend/app/schemas/event.py)

```python
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List

class EventCreate(BaseModel):
    """创建事件请求"""
    title: str = Field(..., min_length=1, max_length=200, description="事件标题")
    order_number: str = Field(..., min_length=1, max_length=100, description="订单号")
    creator: str = Field(..., min_length=1, max_length=50, description="创建人")
    description: Optional[str] = Field(None, description="事件描述")
    images: Optional[List[str]] = Field(default=[], description="图片URL列表")
    is_urgent: bool = Field(default=False, description="是否紧急")
    urgent_hours: Optional[int] = Field(None, ge=1, le=72, description="紧急时限（小时）")

class EventUpdate(BaseModel):
    """更新事件请求"""
    title: Optional[str] = None
    description: Optional[str] = None
    is_urgent: Optional[bool] = None
    urgent_hours: Optional[int] = None
    status: Optional[str] = None
    completion_note: Optional[str] = None
    completed_by: Optional[str] = None

class EventResponse(BaseModel):
    """事件响应"""
    id: str
    title: str
    order_number: str
    creator: str
    description: Optional[str]
    images: List[str]
    status: str
    is_urgent: bool
    urgent_deadline: Optional[datetime]
    completion_note: Optional[str]
    completed_by: Optional[str]
    completed_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class EventWithFollowUps(EventResponse):
    """包含跟进记录的事件响应"""
    followups: List["FollowUpResponse"]
```

#### 6.1.3 API路由 (backend/app/routers/events.py)

```python
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, func
from typing import List, Optional
from datetime import datetime, timedelta

from app.database import get_db
from app.models.event import Event
from app.models.followup import FollowUp
from app.schemas.event import EventCreate, EventUpdate, EventResponse, EventWithFollowUps

router = APIRouter(prefix="/api/events", tags=["events"])

def generate_event_id(db: Session) -> str:
    """生成事件ID"""
    last_event = db.query(Event).order_by(Event.id.desc()).first()
    if not last_event:
        return "evt_001"
    
    last_num = int(last_event.id.split("_")[1])
    return f"evt_{last_num + 1:03d}"

@router.post("", response_model=EventResponse, status_code=201)
def create_event(event_data: EventCreate, db: Session = Depends(get_db)):
    """创建新事件"""
    
    # 生成ID
    event_id = generate_event_id(db)
    
    # 计算紧急截止时间
    urgent_deadline = None
    if event_data.is_urgent and event_data.urgent_hours:
        urgent_deadline = datetime.now() + timedelta(hours=event_data.urgent_hours)
    
    # 创建事件对象
    event = Event(
        id=event_id,
        title=event_data.title,
        order_number=event_data.order_number,
        creator=event_data.creator,
        description=event_data.description,
        images=event_data.images or [],
        status="pending",
        is_urgent=event_data.is_urgent,
        urgent_deadline=urgent_deadline
    )
    
    db.add(event)
    db.commit()
    db.refresh(event)
    
    return event

@router.get("", response_model=List[EventResponse])
def get_events(
    status: Optional[str] = Query(None, description="筛选状态：pending/completed/all"),
    q: Optional[str] = Query(None, description="搜索关键词"),
    db: Session = Depends(get_db)
):
    """获取事件列表（支持搜索和筛选）"""
    
    query = db.query(Event)
    
    # 状态筛选
    if status and status != "all":
        query = query.filter(Event.status == status)
    
    # 搜索功能：搜索标题、订单号、描述
    if q:
        search_pattern = f"%{q}%"
        query = query.filter(
            or_(
                Event.title.ilike(search_pattern),
                Event.order_number.ilike(search_pattern),
                Event.description.ilike(search_pattern)
            )
        )
    
    # 排序：紧急事件置顶，然后按更新时间倒序
    query = query.order_by(
        Event.is_urgent.desc(),
        Event.updated_at.desc()
    )
    
    events = query.all()
    return events

@router.get("/{event_id}", response_model=EventWithFollowUps)
def get_event_detail(event_id: str, db: Session = Depends(get_db)):
    """获取事件详情（包含跟进记录）"""
    
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="事件不存在")
    
    return event

@router.patch("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: str,
    event_data: EventUpdate,
    db: Session = Depends(get_db)
):
    """更新事件"""
    
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="事件不存在")
    
    # 更新字段
    update_data = event_data.model_dump(exclude_unset=True)
    
    # 处理紧急时限
    if "urgent_hours" in update_data:
        urgent_hours = update_data.pop("urgent_hours")
        if urgent_hours and event_data.is_urgent:
            event.urgent_deadline = datetime.now() + timedelta(hours=urgent_hours)
    
    # 处理状态变更为completed
    if update_data.get("status") == "completed":
        event.completed_at = datetime.now()
        if not update_data.get("completed_by"):
            raise HTTPException(status_code=400, detail="完结事件需要填写完结人")
    
    for key, value in update_data.items():
        setattr(event, key, value)
    
    event.updated_at = datetime.now()
    
    db.commit()
    db.refresh(event)
    
    return event

@router.delete("/{event_id}", status_code=204)
def delete_event(event_id: str, db: Session = Depends(get_db)):
    """删除事件"""
    
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="事件不存在")
    
    db.delete(event)
    db.commit()
    
    return None
```

#### 6.1.4 跟进记录API (backend/app/routers/events.py - 追加)

```python
from app.schemas.followup import FollowUpCreate, FollowUpResponse

def generate_followup_id(db: Session, event_id: str) -> str:
    """生成跟进记录ID"""
    last_followup = db.query(FollowUp).filter(
        FollowUp.event_id == event_id
    ).order_by(FollowUp.id.desc()).first()
    
    if not last_followup:
        return f"{event_id}_flw_001"
    
    last_num = int(last_followup.id.split("_")[-1])
    return f"{event_id}_flw_{last_num + 1:03d}"

@router.post("/{event_id}/followups", response_model=FollowUpResponse, status_code=201)
def create_followup(
    event_id: str,
    followup_data: FollowUpCreate,
    db: Session = Depends(get_db)
):
    """添加跟进记录"""
    
    # 检查事件是否存在
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="事件不存在")
    
    # 生成ID
    followup_id = generate_followup_id(db, event_id)
    
    # 创建跟进记录
    followup = FollowUp(
        id=followup_id,
        event_id=event_id,
        content=followup_data.content,
        follower=followup_data.follower
    )
    
    db.add(followup)
    
    # 更新事件的updated_at
    event.updated_at = datetime.now()
    
    db.commit()
    db.refresh(followup)
    
    return followup
```

### 6.2 前端核心实现

#### 6.2.1 API服务封装 (frontend/lib/api.ts)

```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface Event {
  id: string;
  title: string;
  order_number: string;
  creator: string;
  description?: string;
  images: string[];
  status: "pending" | "completed";
  is_urgent: boolean;
  urgent_deadline?: string;
  completion_note?: string;
  completed_by?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface EventWithFollowUps extends Event {
  followups: FollowUp[];
}

export interface FollowUp {
  id: string;
  event_id: string;
  content: string;
  follower: string;
  created_at: string;
}

export interface CreateEventData {
  title: string;
  order_number: string;
  creator: string;
  description?: string;
  images?: string[];
  is_urgent?: boolean;
  urgent_hours?: number;
}

export interface CreateFollowUpData {
  content: string;
  follower: string;
}

// 获取事件列表
export async function getEvents(status?: string, query?: string): Promise<Event[]> {
  const params = new URLSearchParams();
  if (status) params.append("status", status);
  if (query) params.append("q", query);
  
  const response = await fetch(`${API_BASE_URL}/api/events?${params}`);
  if (!response.ok) throw new Error("获取事件列表失败");
  
  return response.json();
}

// 获取事件详情
export async function getEventDetail(eventId: string): Promise<EventWithFollowUps> {
  const response = await fetch(`${API_BASE_URL}/api/events/${eventId}`);
  if (!response.ok) throw new Error("获取事件详情失败");
  
  return response.json();
}

// 创建事件
export async function createEvent(data: CreateEventData): Promise<Event> {
  const response = await fetch(`${API_BASE_URL}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) throw new Error("创建事件失败");
  
  return response.json();
}

// 更新事件
export async function updateEvent(eventId: string, data: Partial<Event>): Promise<Event> {
  const response = await fetch(`${API_BASE_URL}/api/events/${eventId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) throw new Error("更新事件失败");
  
  return response.json();
}

// 添加跟进记录
export async function createFollowUp(
  eventId: string,
  data: CreateFollowUpData
): Promise<FollowUp> {
  const response = await fetch(`${API_BASE_URL}/api/events/${eventId}/followups`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) throw new Error("添加跟进记录失败");
  
  return response.json();
}
```

#### 6.2.2 事件列表页面 (frontend/app/page.tsx)

```typescript
"use client";

import { useState, useEffect } from "react";
import { getEvents, Event } from "@/lib/api";
import EventCard from "@/components/EventCard";
import SearchBar from "@/components/SearchBar";
import EventForm from "@/components/EventForm";

export default function HomePage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<string>("pending");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showCreateForm, setShowCreateForm] = useState(false);

  // 加载事件列表
  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await getEvents(status, searchQuery);
      setEvents(data);
    } catch (error) {
      console.error("加载事件失败:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [status, searchQuery]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">事件管理系统</h1>
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              新建事件
            </button>
          </div>
          
          {/* 搜索栏 */}
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>
      </header>

      {/* 状态筛选标签 */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex space-x-2">
          {[
            { value: "pending", label: "进行中" },
            { value: "completed", label: "已完成" },
            { value: "all", label: "全部" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatus(tab.value)}
              className={`px-4 py-2 rounded-lg font-medium ${
                status === tab.value
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 事件列表 */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {loading ? (
          <div className="text-center py-12">加载中...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 text-gray-500">暂无事件</div>
        ) : (
          <div className="grid gap-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onUpdate={loadEvents} />
            ))}
          </div>
        )}
      </main>

      {/* 创建事件表单模态框 */}
      {showCreateForm && (
        <EventForm
          onClose={() => setShowCreateForm(false)}
          onSuccess={() => {
            setShowCreateForm(false);
            loadEvents();
          }}
        />
      )}
    </div>
  );
}
```

#### 6.2.3 事件卡片组件 (frontend/components/EventCard.tsx)

```typescript
"use client";

import Link from "next/link";
import { Event } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { Clock, AlertCircle } from "lucide-react";

interface EventCardProps {
  event: Event;
  onUpdate?: () => void;
}

export default function EventCard({ event }: EventCardProps) {
  const isUrgent = event.is_urgent;
  const isOverdue =
    isUrgent &&
    event.urgent_deadline &&
    new Date(event.urgent_deadline) < new Date();

  // 计算剩余时间
  const getTimeRemaining = () => {
    if (!event.urgent_deadline) return null;
    
    const now = new Date();
    const deadline = new Date(event.urgent_deadline);
    const diff = deadline.getTime() - now.getTime();
    
    if (diff < 0) return "已超时";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}小时${minutes}分钟`;
  };

  return (
    <Link href={`/events/${event.id}`}>
      <div
        className={`bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow border-l-4 ${
          isOverdue
            ? "border-red-600 bg-red-50"
            : isUrgent
            ? "border-orange-500 bg-orange-50"
            : "border-blue-500"
        }`}
      >
        {/* 标题行 */}
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            {isUrgent && (
              <AlertCircle className={`w-5 h-5 ${isOverdue ? "text-red-600" : "text-orange-500"}`} />
            )}
            {event.title}
          </h3>
          <span
            className={`px-2 py-1 text-xs font-medium rounded ${
              event.status === "completed"
                ? "bg-green-100 text-green-800"
                : "bg-blue-100 text-blue-800"
            }`}
          >
            {event.status === "completed" ? "已完成" : "进行中"}
          </span>
        </div>

        {/* 单号 */}
        <p className="text-sm text-gray-600 mb-2">
          <span className="font-medium">单号：</span>
          {event.order_number}
        </p>

        {/* 描述 */}
        {event.description && (
          <p className="text-sm text-gray-700 mb-3 line-clamp-2">
            {event.description}
          </p>
        )}

        {/* 紧急倒计时 */}
        {isUrgent && event.urgent_deadline && (
          <div
            className={`flex items-center gap-2 text-sm font-medium mb-3 ${
              isOverdue ? "text-red-600" : "text-orange-600"
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{getTimeRemaining()}</span>
          </div>
        )}

        {/* 底部信息 */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>创建人：{event.creator}</span>
          <span>
            {formatDistanceToNow(new Date(event.created_at), {
              locale: zhCN,
              addSuffix: true,
            })}
          </span>
        </div>
      </div>
    </Link>
  );
}
```

#### 6.2.4 搜索栏组件 (frontend/components/SearchBar.tsx)

```typescript
"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  const [inputValue, setInputValue] = useState(value);

  // 防抖处理
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(inputValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [inputValue, onChange]);

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="搜索客户名、单号、关键字..."
        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
}
```

---

## 7. 非功能性需求

### 7.1 性能要求
- **事件列表加载**：< 500ms
- **搜索响应时间**：< 200ms
- **事件创建**：< 1s
- **支持事件数量**：10,000+ 条记录流畅运行

### 7.2 可用性要求
- **操作简单**：创建事件 < 10秒
- **快速查找**：找到事件 < 3秒
- **界面清晰**：一眼看懂，无需培训

### 7.3 数据安全
- 本地数据库，数据不上传云端
- 定期自动备份（每天一次）
- 数据库文件加密存储

### 7.4 兼容性
- **操作系统**：Windows 10+
- **屏幕分辨率**：1366x768 及以上
- **数据库**：PostgreSQL 15+

---

## 8. 开发阶段规划

### Phase 1: 基础功能（MVP）
- ✅ 数据库设计和迁移
- ✅ 事件CRUD API
- ✅ 跟进记录API
- ✅ 事件列表页面
- ✅ 事件详情页面
- ✅ 基础搜索功能

### Phase 2: 核心功能
- ⬜ 紧急标记和倒计时
- ⬜ 图片上传功能
- ⬜ 完善搜索（全文搜索）
- ⬜ 状态筛选优化

### Phase 3: 优化和打包
- ⬜ Electron打包
- ⬜ 数据备份功能
- ⬜ 性能优化
- ⬜ 用户测试和反馈

---

## 9. API接口文档

### 9.1 事件相关接口

| 方法 | 路径 | 说明 | 请求体 | 响应 |
|------|------|------|--------|------|
| POST | `/api/events` | 创建事件 | `EventCreate` | `EventResponse` |
| GET | `/api/events` | 获取事件列表 | Query: `status`, `q` | `List[EventResponse]` |
| GET | `/api/events/{id}` | 获取事件详情 | - | `EventWithFollowUps` |
| PATCH | `/api/events/{id}` | 更新事件 | `EventUpdate` | `EventResponse` |
| DELETE | `/api/events/{id}` | 删除事件 | - | `204 No Content` |
| POST | `/api/events/{id}/followups` | 添加跟进 | `FollowUpCreate` | `FollowUpResponse` |

### 9.2 文件相关接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/files/upload` | 上传图片 |
| GET | `/api/files/{filename}` | 获取图片 |

---

## 10. 测试用例（AI生成代码参考）

### 10.1 单元测试示例

```python
# backend/tests/test_events.py

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_create_event():
    """测试创建事件"""
    response = client.post("/api/events", json={
        "title": "测试事件",
        "order_number": "TEST123456",
        "creator": "测试员",
        "description": "这是一个测试事件",
        "is_urgent": False
    })
    
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "测试事件"
    assert data["status"] == "pending"
    assert "id" in data

def test_get_events_with_filter():
    """测试获取事件列表（带筛选）"""
    response = client.get("/api/events?status=pending")
    
    assert response.status_code == 200
    events = response.json()
    assert isinstance(events, list)
    
    # 验证所有事件都是pending状态
    for event in events:
        assert event["status"] == "pending"

def test_search_events():
    """测试搜索功能"""
    response = client.get("/api/events?q=张女士")
    
    assert response.status_code == 200
    events = response.json()
    
    # 验证搜索结果包含关键词
    for event in events:
        assert "张女士" in event["title"] or "张女士" in (event["description"] or "")

def test_complete_event():
    """测试完结事件"""
    # 先创建一个事件
    create_response = client.post("/api/events", json={
        "title": "待完结事件",
        "order_number": "COMPLETE123",
        "creator": "测试员"
    })
    event_id = create_response.json()["id"]
    
    # 完结事件
    response = client.patch(f"/api/events/{event_id}", json={
        "status": "completed",
        "completion_note": "测试完结",
        "completed_by": "测试员"
    })
    
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "completed"
    assert data["completed_by"] == "测试员"
    assert data["completed_at"] is not None
```

---

## 11. 附录

### 11.1 术语表
- **事件**：需要处理的客户问题或任务
- **跟进记录**：对事件的处理更新记录
- **紧急标记**：需要优先处理的事件标识
- **时间线**：事件的完整操作历史

### 11.2 参考资料
- FastAPI文档：https://fastapi.tiangolo.com/
- Next.js文档：https://nextjs.org/docs
- PostgreSQL文档：https://www.postgresql.org/docs/
- Tailwind CSS文档：https://tailwindcss.com/docs

