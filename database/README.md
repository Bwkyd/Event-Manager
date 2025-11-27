# 数据库 Schema 文档

## 📊 概述

本目录包含事件管理系统的完整数据库设计，包括表结构、索引、触发器、视图和测试数据。

## 📁 文件说明

| 文件 | 说明 |
|------|------|
| `schema.sql` | 数据库结构定义（建表语句、索引、触发器等） |
| `seed_data.sql` | 测试数据（10个事件 + 跟进记录） |
| `README.md` | 本文档 |

---

## 🗄️ 数据库信息

- **数据库类型**: PostgreSQL 15+
- **字符编码**: UTF-8
- **时区**: 使用 `TIMESTAMP WITH TIME ZONE`
- **数组支持**: 使用 PostgreSQL 原生 `TEXT[]` 类型

---

## 📋 表结构

### 1. events 表（事件主表）

存储客户服务事件的核心信息。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| `id` | VARCHAR(50) | PRIMARY KEY | 事件唯一标识，格式：evt_001 |
| `title` | VARCHAR(200) | NOT NULL | 事件标题 |
| `order_number` | VARCHAR(100) | NOT NULL | 订单号/快递单号 |
| `creator` | VARCHAR(50) | NOT NULL | 创建人姓名 |
| `description` | TEXT | NULL | 事件详细描述 |
| `images` | TEXT[] | DEFAULT [] | 图片URL数组 |
| `status` | VARCHAR(20) | NOT NULL, DEFAULT 'pending' | 状态：pending/completed |
| `is_urgent` | BOOLEAN | DEFAULT FALSE | 是否紧急 |
| `urgent_deadline` | TIMESTAMP WITH TIME ZONE | NULL | 紧急截止时间 |
| `completion_note` | TEXT | NULL | 完结备注 |
| `completed_by` | VARCHAR(50) | NULL | 完结人 |
| `completed_at` | TIMESTAMP WITH TIME ZONE | NULL | 完结时间 |
| `created_at` | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | 创建时间 |
| `updated_at` | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | 更新时间 |

#### 约束条件

```sql
-- 状态只能是 pending 或 completed
CONSTRAINT chk_status CHECK (status IN ('pending', 'completed'))

-- 紧急标记逻辑验证
CONSTRAINT chk_urgent_deadline CHECK (
    (is_urgent = FALSE AND urgent_deadline IS NULL) OR 
    (is_urgent = TRUE)
)

-- 完结字段完整性验证
CONSTRAINT chk_completion CHECK (
    (status = 'pending' AND completed_by IS NULL AND completed_at IS NULL) OR
    (status = 'completed' AND completed_by IS NOT NULL AND completed_at IS NOT NULL)
)
```

#### 索引

```sql
-- 基础索引
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_created_at ON events(created_at DESC);
CREATE INDEX idx_events_updated_at ON events(updated_at DESC);
CREATE INDEX idx_events_order_number ON events(order_number);
CREATE INDEX idx_events_creator ON events(creator);

-- 紧急事件部分索引（只索引紧急事件）
CREATE INDEX idx_events_urgent ON events(is_urgent, urgent_deadline) 
WHERE is_urgent = TRUE;

-- 全文搜索索引（GIN索引）
CREATE INDEX idx_events_fulltext ON events 
USING gin(to_tsvector('simple', 
    coalesce(title, '') || ' ' || 
    coalesce(order_number, '') || ' ' || 
    coalesce(description, '')
));
```

---

### 2. followups 表（跟进记录表）

记录事件的跟进处理过程。

| 字段名 | 类型 | 约束 | 说明 |
|--------|------|------|------|
| `id` | VARCHAR(50) | PRIMARY KEY | 跟进记录ID |
| `event_id` | VARCHAR(50) | NOT NULL, FK | 关联的事件ID |
| `content` | TEXT | NOT NULL | 跟进内容 |
| `follower` | VARCHAR(50) | NOT NULL | 跟进人姓名 |
| `created_at` | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | 跟进时间 |

#### 外键关系

```sql
CONSTRAINT fk_followup_event 
    FOREIGN KEY (event_id) 
    REFERENCES events(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
```

- **级联删除**: 删除事件时自动删除所有关联的跟进记录
- **级联更新**: 更新事件ID时自动更新跟进记录

#### 索引

```sql
CREATE INDEX idx_followups_event_id ON followups(event_id);
CREATE INDEX idx_followups_created_at ON followups(created_at);
CREATE INDEX idx_followups_follower ON followups(follower);

-- 全文搜索索引
CREATE INDEX idx_followups_fulltext ON followups 
USING gin(to_tsvector('simple', content));
```

---

## 🔄 表关系图

```
┌─────────────────────────────────────┐
│            events                   │
│  (事件主表)                         │
├─────────────────────────────────────┤
│ • id (PK)                           │
│ • title                             │
│ • order_number                      │
│ • creator                           │
│ • description                       │
│ • images[]                          │
│ • status                            │
│ • is_urgent                         │
│ • urgent_deadline                   │
│ • completion_note                   │
│ • completed_by                      │
│ • completed_at                      │
│ • created_at                        │
│ • updated_at                        │
└──────────────┬──────────────────────┘
               │ 1
               │
               │ has many
               │
               │ n
┌──────────────▼──────────────────────┐
│           followups                 │
│  (跟进记录表)                       │
├─────────────────────────────────────┤
│ • id (PK)                           │
│ • event_id (FK) ───────────┐       │
│ • content                  │       │
│ • follower                 │       │
│ • created_at               │       │
└────────────────────────────┼───────┘
                             │
                ON DELETE CASCADE
                ON UPDATE CASCADE
```

---

## ⚡ 触发器

### 自动更新 updated_at

```sql
-- 触发器函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 绑定到 events 表
CREATE TRIGGER trigger_events_updated_at
    BEFORE UPDATE ON events
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

**作用**: 每次更新事件记录时，自动更新 `updated_at` 字段为当前时间。

---

## 👁️ 视图

### 1. event_summary（事件概览视图）

汇总事件及其跟进记录数量。

```sql
CREATE OR REPLACE VIEW event_summary AS
SELECT 
    e.id,
    e.title,
    e.order_number,
    e.creator,
    e.status,
    e.is_urgent,
    e.urgent_deadline,
    e.created_at,
    e.updated_at,
    COUNT(f.id) as followup_count,
    MAX(f.created_at) as last_followup_at
FROM events e
LEFT JOIN followups f ON e.id = f.event_id
GROUP BY e.id, e.title, e.order_number, e.creator, e.status, 
         e.is_urgent, e.urgent_deadline, e.created_at, e.updated_at;
```

**用途**: 
- 快速查看每个事件的跟进次数
- 显示最后跟进时间
- 用于仪表板统计

### 2. urgent_events（紧急事件视图）

显示所有紧急未完成事件及剩余时间。

```sql
CREATE OR REPLACE VIEW urgent_events AS
SELECT 
    e.*,
    CASE 
        WHEN e.urgent_deadline < CURRENT_TIMESTAMP THEN '已超时'
        ELSE CONCAT(
            EXTRACT(HOUR FROM (e.urgent_deadline - CURRENT_TIMESTAMP))::TEXT, '小时',
            EXTRACT(MINUTE FROM (e.urgent_deadline - CURRENT_TIMESTAMP))::TEXT, '分钟'
        )
    END as time_remaining
FROM events e
WHERE e.is_urgent = TRUE AND e.status = 'pending'
ORDER BY e.urgent_deadline ASC;
```

**用途**:
- 紧急事件面板
- 超时提醒
- 优先级排序

---

## 🔍 常用查询示例

### 获取待处理事件列表

```sql
SELECT * FROM events 
WHERE status = 'pending' 
ORDER BY is_urgent DESC, updated_at DESC;
```

### 搜索事件（全文搜索）

```sql
SELECT * FROM events 
WHERE to_tsvector('simple', 
    coalesce(title, '') || ' ' || 
    coalesce(order_number, '') || ' ' || 
    coalesce(description, '')
) @@ plainto_tsquery('simple', '张女士');
```

### 获取事件详情（含跟进记录）

```sql
SELECT 
    e.*,
    json_agg(
        json_build_object(
            'id', f.id,
            'content', f.content,
            'follower', f.follower,
            'created_at', f.created_at
        ) ORDER BY f.created_at
    ) as followups
FROM events e
LEFT JOIN followups f ON e.id = f.event_id
WHERE e.id = 'evt_001'
GROUP BY e.id;
```

### 获取超时的紧急事件

```sql
SELECT * FROM events
WHERE is_urgent = TRUE 
  AND status = 'pending'
  AND urgent_deadline < CURRENT_TIMESTAMP
ORDER BY urgent_deadline;
```

### 统计每个人的工作量

```sql
-- 创建的事件数
SELECT creator, COUNT(*) as created_count
FROM events
GROUP BY creator;

-- 跟进的次数
SELECT follower, COUNT(*) as followup_count
FROM followups
GROUP BY follower;

-- 完结的事件数
SELECT completed_by, COUNT(*) as completed_count
FROM events
WHERE status = 'completed'
GROUP BY completed_by;
```

---

## 📦 安装步骤

### 1. 创建数据库

```bash
# 登录 PostgreSQL
psql -U postgres

# 创建数据库
CREATE DATABASE kefu_db WITH ENCODING 'UTF8';

# 连接到数据库
\c kefu_db
```

### 2. 执行建表脚本

```bash
psql -U postgres -d kefu_db -f schema.sql
```

### 3. 插入测试数据

```bash
psql -U postgres -d kefu_db -f seed_data.sql
```

### 4. 验证安装

```sql
-- 查看表
\dt

-- 查看索引
\di

-- 查看视图
\dv

-- 查看数据
SELECT * FROM event_summary;
```

---

## 🧪 测试数据说明

`seed_data.sql` 包含 **10个测试事件** 和 **20+条跟进记录**：

### 事件分布

| 状态 | 数量 | 说明 |
|------|------|------|
| 待处理 | 6个 | 包含3个紧急事件（1个已超时） |
| 已完成 | 4个 | 完整的处理记录 |

### 平台分布

- 抖音：4个
- 淘宝：3个
- 京东：2个
- 拼多多：2个
- 天猫：1个

### 典型场景覆盖

✅ 退错货  
✅ 要求退款  
✅ 商品损坏  
✅ 未收到货  
✅ 要求换货  
✅ 投诉处理  
✅ 客户咨询  
✅ 紧急事件（含超时场景）

---

## 🔒 安全建议

### 1. 创建专用用户

```sql
-- 创建应用用户
CREATE USER kefu_app WITH PASSWORD 'your_secure_password_here';

-- 授予必要权限
GRANT CONNECT ON DATABASE kefu_db TO kefu_app;
GRANT USAGE ON SCHEMA public TO kefu_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON events, followups TO kefu_app;
GRANT SELECT ON event_summary, urgent_events TO kefu_app;
```

### 2. 备份策略

```bash
# 每日备份
pg_dump -U postgres kefu_db > backup_$(date +%Y%m%d).sql

# 压缩备份
pg_dump -U postgres kefu_db | gzip > backup_$(date +%Y%m%d).sql.gz
```

### 3. 索引维护

```sql
-- 定期重建索引
REINDEX TABLE events;
REINDEX TABLE followups;

-- 更新统计信息
ANALYZE events;
ANALYZE followups;
```

---

## 📈 性能优化建议

1. **定期VACUUM**: 保持表性能
   ```sql
   VACUUM ANALYZE events;
   VACUUM ANALYZE followups;
   ```

2. **监控慢查询**: 启用日志
   ```sql
   ALTER DATABASE kefu_db SET log_min_duration_statement = 1000;
   ```

3. **连接池**: 使用 pgBouncer 或 应用层连接池

4. **分区（未来优化）**: 如果数据量超过10万条，考虑按时间分区

---

## 🔄 迁移管理

推荐使用 Alembic (Python) 管理数据库迁移：

```bash
# 初始化
alembic init alembic

# 创建迁移
alembic revision -m "initial schema"

# 执行迁移
alembic upgrade head
```

---

## 📞 支持

如有问题，请参考：
- PostgreSQL 官方文档: https://www.postgresql.org/docs/
- PRD 文档: `../PRD.md`

