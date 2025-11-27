# 数据字典 (Data Dictionary)

## 📊 快速参考

本文档提供数据库所有字段的详细说明，便于开发人员快速查阅。

---

## 📋 表：events（事件主表）

### 基本信息
- **表名**: `events`
- **用途**: 存储客户服务事件的核心信息
- **主键**: `id`
- **记录数（测试环境）**: 10条

### 字段清单

| # | 字段名 | 数据类型 | 长度 | NULL | 默认值 | 说明 | 示例值 |
|---|--------|---------|------|------|--------|------|--------|
| 1 | `id` | VARCHAR | 50 | ✗ | - | 事件唯一标识 | evt_001 |
| 2 | `title` | VARCHAR | 200 | ✗ | - | 事件标题，格式：平台 客户名 问题 | 抖音 张女士 退错货 |
| 3 | `order_number` | VARCHAR | 100 | ✗ | - | 订单号或快递单号 | DY1234567890123 |
| 4 | `creator` | VARCHAR | 50 | ✗ | - | 创建人姓名 | 张三 |
| 5 | `description` | TEXT | - | ✓ | NULL | 事件详细描述 | 客户退回错误商品... |
| 6 | `images` | TEXT[] | - | ✓ | [] | 图片URL数组 | ['/uploads/img1.jpg'] |
| 7 | `status` | VARCHAR | 20 | ✗ | 'pending' | 事件状态 | pending / completed |
| 8 | `is_urgent` | BOOLEAN | - | ✓ | FALSE | 是否紧急事件 | true / false |
| 9 | `urgent_deadline` | TIMESTAMP | - | ✓ | NULL | 紧急截止时间 | 2025-11-15T10:00:00Z |
| 10 | `completion_note` | TEXT | - | ✓ | NULL | 完结备注 | 已重新发货，客户满意 |
| 11 | `completed_by` | VARCHAR | 50 | ✓ | NULL | 完结人姓名 | 李四 |
| 12 | `completed_at` | TIMESTAMP | - | ✓ | NULL | 完结时间 | 2025-11-15T10:00:00Z |
| 13 | `created_at` | TIMESTAMP | - | ✗ | NOW() | 创建时间（自动） | 2025-11-14T09:30:00Z |
| 14 | `updated_at` | TIMESTAMP | - | ✗ | NOW() | 更新时间（自动） | 2025-11-14T14:20:00Z |

### 字段详细说明

#### id（主键）
- **生成规则**: `evt_` + 3位数字（补零）
- **示例**: evt_001, evt_002, ..., evt_999
- **生成方式**: 应用层生成（查询最大ID后 +1）
- **注意**: 不使用自增序列，便于分布式扩展

#### title（事件标题）
- **格式约定**: `{平台} {客户名} {问题类型}`
- **平台枚举**: 抖音、淘宝、拼多多、京东、天猫等
- **示例**: 
  - "抖音 张女士 退错货"
  - "淘宝 王先生 要求退一赔三"
- **搜索**: 支持全文搜索

#### order_number（订单号）
- **用途**: 在电商平台查询订单
- **格式**: 无固定格式，由各平台决定
- **示例**:
  - 抖音: DY1234567890123
  - 淘宝: TB9876543210987
  - 京东: JD5555666677778
- **索引**: 有索引，支持快速查询

#### status（状态）
- **枚举值**:
  - `pending`: 待处理（进行中）
  - `completed`: 已完成
- **约束**: CHECK约束，只能是这两个值
- **业务规则**:
  - 新建事件自动为 `pending`
  - 完结时变更为 `completed`
  - 状态为 `completed` 时，必须填写 `completed_by` 和 `completed_at`

#### is_urgent（紧急标记）
- **用途**: 标记需要优先处理的事件
- **默认值**: FALSE（非紧急）
- **业务规则**:
  - 紧急事件在列表中置顶显示
  - 紧急事件会有红色或橙色背景
  - 可以设置倒计时提醒

#### urgent_deadline（紧急截止时间）
- **关联字段**: `is_urgent`
- **业务规则**:
  - 只有 `is_urgent = TRUE` 时才有值
  - 用于计算剩余时间
  - 超时后显示"已超时"并标红
- **计算方式**: 创建时间 + 紧急时限（如5小时）

#### images（图片数组）
- **类型**: PostgreSQL 原生数组
- **存储内容**: 图片的相对路径或URL
- **示例**: 
  ```json
  ["/uploads/evt_001_img1.jpg", "/uploads/evt_001_img2.jpg"]
  ```
- **空值处理**: 默认空数组 `[]`，不为 NULL

#### created_at / updated_at（时间戳）
- **时区**: 使用 `TIMESTAMP WITH TIME ZONE`
- **自动维护**:
  - `created_at`: INSERT时自动设置
  - `updated_at`: INSERT和UPDATE时自动更新（通过触发器）
- **格式**: ISO 8601（带时区）

### 约束条件

```sql
-- 1. 状态枚举约束
CONSTRAINT chk_status 
  CHECK (status IN ('pending', 'completed'))

-- 2. 紧急标记逻辑约束
CONSTRAINT chk_urgent_deadline 
  CHECK (
    (is_urgent = FALSE AND urgent_deadline IS NULL) OR 
    (is_urgent = TRUE)
  )

-- 3. 完结字段完整性约束
CONSTRAINT chk_completion 
  CHECK (
    (status = 'pending' AND completed_by IS NULL AND completed_at IS NULL) OR
    (status = 'completed' AND completed_by IS NOT NULL AND completed_at IS NOT NULL)
  )
```

### 索引策略

| 索引名 | 类型 | 字段 | 用途 |
|--------|------|------|------|
| `events_pkey` | PRIMARY KEY | id | 主键索引 |
| `idx_events_status` | BTREE | status | 状态筛选 |
| `idx_events_created_at` | BTREE | created_at DESC | 按创建时间排序 |
| `idx_events_updated_at` | BTREE | updated_at DESC | 按更新时间排序 |
| `idx_events_order_number` | BTREE | order_number | 订单号查询 |
| `idx_events_creator` | BTREE | creator | 创建人统计 |
| `idx_events_urgent` | BTREE (部分) | is_urgent, urgent_deadline | 紧急事件查询 |
| `idx_events_fulltext` | GIN | to_tsvector(...) | 全文搜索 |

---

## 📋 表：followups（跟进记录表）

### 基本信息
- **表名**: `followups`
- **用途**: 记录事件的处理过程和跟进历史
- **主键**: `id`
- **外键**: `event_id` → `events.id`
- **记录数（测试环境）**: 20+条

### 字段清单

| # | 字段名 | 数据类型 | 长度 | NULL | 默认值 | 说明 | 示例值 |
|---|--------|---------|------|------|--------|------|--------|
| 1 | `id` | VARCHAR | 50 | ✗ | - | 跟进记录唯一标识 | flw_001_001 |
| 2 | `event_id` | VARCHAR | 50 | ✗ | - | 关联的事件ID（外键） | evt_001 |
| 3 | `content` | TEXT | - | ✗ | - | 跟进内容 | 已联系客户... |
| 4 | `follower` | VARCHAR | 50 | ✗ | - | 跟进人姓名 | 李四 |
| 5 | `created_at` | TIMESTAMP | - | ✗ | NOW() | 跟进时间（自动） | 2025-11-14T14:20:00Z |

### 字段详细说明

#### id（主键）
- **生成规则**: `{event_id}_flw_` + 3位数字
- **示例**: 
  - evt_001_flw_001 (事件001的第1条跟进)
  - evt_001_flw_002 (事件001的第2条跟进)
- **生成方式**: 应用层生成（查询该事件最大跟进ID后 +1）
- **优势**: ID包含事件信息，便于调试和追踪

#### event_id（外键）
- **关联表**: `events.id`
- **级联规则**:
  - `ON DELETE CASCADE`: 删除事件时自动删除所有跟进记录
  - `ON UPDATE CASCADE`: 更新事件ID时自动更新跟进记录
- **索引**: 有索引，JOIN性能优化

#### content（跟进内容）
- **用途**: 记录处理动作、客户反馈、进展情况
- **格式**: 自由文本
- **示例**:
  - "已联系客户，了解详细情况"
  - "已联系仓库，安排处理"
  - "客户回复确认"
- **搜索**: 支持全文搜索

#### follower（跟进人）
- **用途**: 记录是谁进行的跟进
- **来源**: 当前操作用户（前端传入）
- **业务规则**: 
  - 可以与 `creator` 不同（支持协作）
  - 用于工作量统计

### 外键关系

```sql
CONSTRAINT fk_followup_event 
    FOREIGN KEY (event_id) 
    REFERENCES events(id) 
    ON DELETE CASCADE 
    ON UPDATE CASCADE
```

### 索引策略

| 索引名 | 类型 | 字段 | 用途 |
|--------|------|------|------|
| `followups_pkey` | PRIMARY KEY | id | 主键索引 |
| `idx_followups_event_id` | BTREE | event_id | 查询事件的所有跟进 |
| `idx_followups_created_at` | BTREE | created_at | 按时间排序 |
| `idx_followups_follower` | BTREE | follower | 跟进人统计 |
| `idx_followups_fulltext` | GIN | to_tsvector(content) | 搜索跟进内容 |

---

## 🔍 视图：event_summary（事件概览）

### 定义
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
    COUNT(f.id) as followup_count,        -- 跟进次数
    MAX(f.created_at) as last_followup_at -- 最后跟进时间
FROM events e
LEFT JOIN followups f ON e.id = f.event_id
GROUP BY e.id, e.title, e.order_number, e.creator, e.status, 
         e.is_urgent, e.urgent_deadline, e.created_at, e.updated_at;
```

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | VARCHAR(50) | 事件ID |
| `title` | VARCHAR(200) | 事件标题 |
| `order_number` | VARCHAR(100) | 订单号 |
| `creator` | VARCHAR(50) | 创建人 |
| `status` | VARCHAR(20) | 状态 |
| `is_urgent` | BOOLEAN | 是否紧急 |
| `urgent_deadline` | TIMESTAMP | 紧急截止时间 |
| `created_at` | TIMESTAMP | 创建时间 |
| `updated_at` | TIMESTAMP | 更新时间 |
| `followup_count` | BIGINT | **跟进次数（聚合）** |
| `last_followup_at` | TIMESTAMP | **最后跟进时间（聚合）** |

### 使用场景
- 仪表板统计
- 列表页展示（显示跟进次数）
- 识别长时间无跟进的事件

---

## 🔍 视图：urgent_events（紧急事件）

### 定义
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
    END as time_remaining  -- 剩余时间（计算字段）
FROM events e
WHERE e.is_urgent = TRUE AND e.status = 'pending'
ORDER BY e.urgent_deadline ASC;
```

### 字段说明

包含 `events` 表所有字段，额外增加：

| 字段 | 类型 | 说明 |
|------|------|------|
| `time_remaining` | TEXT | **剩余时间（计算）** |

### 使用场景
- 紧急事件面板
- 超时提醒功能
- 优先级排序

---

## 📊 枚举值汇总

### status（状态）
| 值 | 说明 | 显示文本 | 颜色 |
|---|------|---------|------|
| `pending` | 待处理 | 进行中 | 蓝色 |
| `completed` | 已完成 | 已完成 | 绿色 |

### is_urgent（紧急标记）
| 值 | 说明 | 显示 |
|---|------|------|
| `true` | 紧急 | 红色/橙色标记 + 倒计时 |
| `false` | 非紧急 | 普通显示 |

---

## 🔐 权限设计

### 应用用户权限
```sql
-- 创建专用用户
CREATE USER kefu_app WITH PASSWORD 'secure_password';

-- 基础权限
GRANT CONNECT ON DATABASE kefu_db TO kefu_app;
GRANT USAGE ON SCHEMA public TO kefu_app;

-- 表权限
GRANT SELECT, INSERT, UPDATE, DELETE ON events TO kefu_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON followups TO kefu_app;

-- 视图权限（只读）
GRANT SELECT ON event_summary TO kefu_app;
GRANT SELECT ON urgent_events TO kefu_app;
```

### 权限说明
- **events**: 完整CRUD权限
- **followups**: 完整CRUD权限
- **视图**: 只读权限（视图不支持写入）
- **触发器**: 自动执行，无需额外权限

---

## 📏 命名规范

### 表命名
- 小写字母
- 复数形式
- 下划线分隔
- 示例: `events`, `followups`

### 字段命名
- 小写字母
- 下划线分隔
- 语义清晰
- 示例: `order_number`, `created_at`

### 索引命名
- 格式: `idx_{表名}_{字段名}`
- 示例: `idx_events_status`

### 外键命名
- 格式: `fk_{子表}_{父表}`
- 示例: `fk_followup_event`

### 约束命名
- 格式: `chk_{约束描述}`
- 示例: `chk_status`, `chk_completion`

---

## 🔄 数据流转

### 事件生命周期

```
创建事件 (status = pending)
    │
    ├─→ 添加跟进记录 (多次)
    │
    ├─→ 标记紧急 (可选)
    │
    └─→ 完结事件 (status = completed)
            │
            └─→ 归档（仍可查询）
```

### 字段变更时机

| 字段 | 创建时 | 跟进时 | 完结时 |
|------|--------|--------|--------|
| `created_at` | ✓ 自动 | - | - |
| `updated_at` | ✓ 自动 | ✓ 自动 | ✓ 自动 |
| `status` | pending | - | completed |
| `completed_by` | NULL | - | ✓ 必填 |
| `completed_at` | NULL | - | ✓ 自动 |
| `completion_note` | NULL | - | ✓ 选填 |

---

## 🧪 测试数据特征

### 数据分布
- **总事件数**: 10个
- **待处理**: 6个（60%）
- **已完成**: 4个（40%）
- **紧急事件**: 4个（40%）
- **超时事件**: 1个（10%）

### 平台分布
- 抖音: 4个
- 淘宝: 3个
- 京东: 2个
- 拼多多: 2个
- 天猫: 1个

### 跟进记录
- 每个事件: 1-3条跟进记录
- 总计: 20+条

### 时间范围
- 创建时间: 最近30天内
- 紧急截止: 未来4小时 或 已超时

---

## 📚 相关文档

- **PRD文档**: `../PRD.md`
- **建表脚本**: `schema.sql`
- **测试数据**: `seed_data.sql`
- **使用指南**: `README.md`

