# 数据库 ER 图（实体关系图）

## 📊 完整 ER 图

```
┌────────────────────────────────────────────────────────────────┐
│                         events (事件表)                        │
├────────────────────────────────────────────────────────────────┤
│ PK  id                    VARCHAR(50)                          │
│     title                 VARCHAR(200)         NOT NULL        │
│     order_number          VARCHAR(100)         NOT NULL        │
│     creator               VARCHAR(50)          NOT NULL        │
│     description           TEXT                                 │
│     images                TEXT[]                               │
│     status                VARCHAR(20)          NOT NULL        │
│     is_urgent             BOOLEAN              DEFAULT FALSE   │
│     urgent_deadline       TIMESTAMP WITH TZ                    │
│     completion_note       TEXT                                 │
│     completed_by          VARCHAR(50)                          │
│     completed_at          TIMESTAMP WITH TZ                    │
│     created_at            TIMESTAMP WITH TZ    NOT NULL        │
│     updated_at            TIMESTAMP WITH TZ    NOT NULL        │
└─────────────┬──────────────────────────────────────────────────┘
              │
              │ 1 (一个事件)
              │
              │ has many (拥有多个)
              │
              │ n (多条跟进记录)
              │
┌─────────────▼──────────────────────────────────────────────────┐
│                      followups (跟进记录表)                     │
├────────────────────────────────────────────────────────────────┤
│ PK  id                    VARCHAR(50)                          │
│ FK  event_id              VARCHAR(50)          NOT NULL        │
│     content               TEXT                 NOT NULL        │
│     follower              VARCHAR(50)          NOT NULL        │
│     created_at            TIMESTAMP WITH TZ    NOT NULL        │
└────────────────────────────────────────────────────────────────┘

     外键约束: FK event_id REFERENCES events(id)
               ON DELETE CASCADE
               ON UPDATE CASCADE
```

---

## 🔗 关系详解

### 一对多关系 (One-to-Many)

**events ──< followups**

- **关系类型**: 1:N (一对多)
- **父表**: `events` (一)
- **子表**: `followups` (多)
- **连接键**: `events.id` = `followups.event_id`

#### 业务含义
- 一个事件可以有**多条**跟进记录（0条、1条或多条）
- 一条跟进记录只能属于**一个**事件

#### 技术实现
```sql
-- 外键定义
ALTER TABLE followups
ADD CONSTRAINT fk_followup_event
FOREIGN KEY (event_id) REFERENCES events(id)
ON DELETE CASCADE    -- 删除事件时自动删除所有跟进记录
ON UPDATE CASCADE;   -- 更新事件ID时自动更新跟进记录
```

---

## 📐 基数标记说明

```
events (1) ──────< (N) followups

符号说明:
  (1)  = 一
  (N)  = 多
  ──── = 连接线
  <    = 多的一端（鸡爪标记）
```

### 详细解释

| 符号 | 含义 | 在本系统中的体现 |
|------|------|-----------------|
| `1` | 必须有一个 | 每条跟进记录必须关联一个事件 |
| `N` | 可以有多个 | 一个事件可以有0到多条跟进记录 |
| `<` | "多"的标记 | 表示可以有多条记录 |

---

## 🎨 实体属性图

### events（事件实体）

```
┌─────────────────────────────────────┐
│            事件 (Event)             │
├─────────────────────────────────────┤
│ 标识属性:                           │
│   • id (主键)                       │
│                                     │
│ 基本属性:                           │
│   • title (标题)                    │
│   • order_number (订单号)           │
│   • creator (创建人)                │
│   • description (描述)              │
│   • images (图片数组)               │
│                                     │
│ 状态属性:                           │
│   • status (状态)                   │
│                                     │
│ 紧急属性:                           │
│   • is_urgent (是否紧急)            │
│   • urgent_deadline (紧急截止时间)  │
│                                     │
│ 完结属性:                           │
│   • completion_note (完结备注)      │
│   • completed_by (完结人)           │
│   • completed_at (完结时间)         │
│                                     │
│ 时间戳:                             │
│   • created_at (创建时间)           │
│   • updated_at (更新时间)           │
└─────────────────────────────────────┘
```

### followups（跟进记录实体）

```
┌─────────────────────────────────────┐
│        跟进记录 (FollowUp)          │
├─────────────────────────────────────┤
│ 标识属性:                           │
│   • id (主键)                       │
│                                     │
│ 关联属性:                           │
│   • event_id (外键 → events.id)    │
│                                     │
│ 内容属性:                           │
│   • content (跟进内容)              │
│   • follower (跟进人)               │
│                                     │
│ 时间戳:                             │
│   • created_at (跟进时间)           │
└─────────────────────────────────────┘
```

---

## 🔄 数据流转图

### 创建事件流程

```
┌────────────┐
│  用户操作  │
└─────┬──────┘
      │ 填写表单
      ▼
┌────────────────────┐
│  INSERT events     │  ← 创建事件记录
│  status = pending  │
└────────────────────┘
```

### 添加跟进流程

```
┌────────────┐
│  用户操作  │
└─────┬──────┘
      │ 添加跟进
      ▼
┌─────────────────────────┐
│  INSERT followups       │  ← 创建跟进记录
│  event_id = evt_001     │
└─────────────────────────┘
      │
      ▼
┌─────────────────────────┐
│  UPDATE events          │  ← 更新事件时间
│  updated_at = NOW()     │
└─────────────────────────┘
```

### 完结事件流程

```
┌────────────┐
│  用户操作  │
└─────┬──────┘
      │ 完结事件
      ▼
┌──────────────────────────────┐
│  UPDATE events               │  ← 更新事件状态
│  status = completed          │
│  completed_by = 张三         │
│  completed_at = NOW()        │
│  updated_at = NOW()          │
└──────────────────────────────┘
```

### 删除事件流程（级联删除）

```
┌────────────┐
│  用户操作  │
└─────┬──────┘
      │ 删除事件
      ▼
┌─────────────────────────┐
│  DELETE FROM events     │  ← 删除事件
│  WHERE id = evt_001     │
└────────┬────────────────┘
         │ CASCADE (级联)
         ▼
┌─────────────────────────────┐
│  DELETE FROM followups      │  ← 自动删除跟进记录
│  WHERE event_id = evt_001   │
└─────────────────────────────┘
```

---

## 📊 查询路径图

### 查询事件详情（含跟进记录）

```sql
SELECT 
    e.*,
    json_agg(f.*) as followups
FROM events e
LEFT JOIN followups f ON e.id = f.event_id
WHERE e.id = 'evt_001'
GROUP BY e.id;
```

```
┌───────────────┐
│  events表     │  ← 主查询
│  id = evt_001 │
└───────┬───────┘
        │ LEFT JOIN
        ▼
┌─────────────────────────┐
│  followups表            │  ← 关联查询
│  event_id = evt_001     │
└─────────────────────────┘
        │ GROUP BY & JSON_AGG
        ▼
┌─────────────────────────┐
│  结果集                 │
│  {                      │
│    event: {...},        │
│    followups: [...]     │
│  }                      │
└─────────────────────────┘
```

### 查询紧急事件统计

```
┌───────────────────────┐
│  events表             │
│  WHERE is_urgent=TRUE │
│    AND status=pending │
└───────┬───────────────┘
        │ COUNT, GROUP BY
        ▼
┌───────────────────────┐
│  统计结果             │
│  • 紧急事件数: 3      │
│  • 超时事件数: 1      │
└───────────────────────┘
```

---

## 🎯 索引优化路径

### 索引覆盖查询

#### 查询1: 按状态筛选
```sql
SELECT * FROM events WHERE status = 'pending';
```
**使用索引**: `idx_events_status`

```
查询 → idx_events_status → 返回结果
       (BTREE索引快速定位)
```

#### 查询2: 全文搜索
```sql
SELECT * FROM events 
WHERE to_tsvector('simple', title || ' ' || description) 
      @@ plainto_tsquery('simple', '张女士');
```
**使用索引**: `idx_events_fulltext`

```
查询 → idx_events_fulltext → 返回结果
       (GIN索引全文搜索)
```

#### 查询3: 紧急事件
```sql
SELECT * FROM events 
WHERE is_urgent = TRUE AND status = 'pending'
ORDER BY urgent_deadline;
```
**使用索引**: `idx_events_urgent` (部分索引)

```
查询 → idx_events_urgent → 返回结果
       (只索引紧急事件，性能更好)
```

#### 查询4: 事件的跟进记录
```sql
SELECT * FROM followups WHERE event_id = 'evt_001';
```
**使用索引**: `idx_followups_event_id`

```
查询 → idx_followups_event_id → 返回结果
       (外键索引，JOIN优化)
```

---

## 🔐 约束关系图

### CHECK 约束

```
┌──────────────────────────────────────┐
│             events表                 │
├──────────────────────────────────────┤
│                                      │
│  status ──┐                          │
│           ├─→ chk_status             │
│           │   (只能是pending/completed)
│           └────────────────────────► │
│                                      │
│  is_urgent ──┐                       │
│  urgent_deadline ─┐                  │
│                   ├─→ chk_urgent_deadline
│                   │   (逻辑一致性)    │
│                   └─────────────────►│
│                                      │
│  status ──┐                          │
│  completed_by ──┐                    │
│  completed_at ──┤                    │
│                 ├─→ chk_completion   │
│                 │   (完结字段完整性) │
│                 └───────────────────►│
└──────────────────────────────────────┘
```

### FOREIGN KEY 约束

```
events.id ◄────────────┐
    (主键)             │
                       │ REFERENCES
                       │ ON DELETE CASCADE
                       │ ON UPDATE CASCADE
                       │
followups.event_id ────┘
    (外键)
```

---

## 📈 视图关系图

### event_summary 视图

```
┌─────────────────┐        ┌──────────────────┐
│   events表      │        │  followups表     │
│                 │        │                  │
│ • id            │        │ • id             │
│ • title         │ LEFT   │ • event_id       │
│ • status        │ JOIN   │ • created_at     │
│ • ...           │◄───────┤                  │
└────────┬────────┘        └──────────────────┘
         │
         │ GROUP BY & COUNT
         ▼
┌──────────────────────────┐
│  event_summary 视图      │
│                          │
│ • 所有events字段          │
│ • followup_count  (聚合) │
│ • last_followup_at(聚合) │
└──────────────────────────┘
```

### urgent_events 视图

```
┌──────────────────────────┐
│      events表            │
│                          │
│ WHERE is_urgent = TRUE   │
│   AND status = pending   │
└──────────┬───────────────┘
           │
           │ CASE WHEN (计算剩余时间)
           ▼
┌──────────────────────────┐
│  urgent_events 视图      │
│                          │
│ • 所有events字段          │
│ • time_remaining (计算)  │
└──────────────────────────┘
```

---

## 🛠️ 触发器关系图

### updated_at 自动更新触发器

```
                UPDATE events
                     │
                     ▼
        ┌────────────────────────┐
        │  TRIGGER (触发器)      │
        │  trigger_events_       │
        │  updated_at            │
        └────────┬───────────────┘
                 │ BEFORE UPDATE
                 ▼
        ┌────────────────────────┐
        │  FUNCTION (函数)       │
        │  update_updated_at_    │
        │  column()              │
        └────────┬───────────────┘
                 │
                 ▼
        NEW.updated_at = NOW()
                 │
                 ▼
            保存到数据库
```

---

## 📊 实体生命周期图

### 事件 (Event) 生命周期

```
  ┌─────────────┐
  │   CREATE    │  创建事件
  │  (pending)  │
  └──────┬──────┘
         │
         ├─────────────────────────┐
         │                         │
         ▼                         ▼
  ┌─────────────┐          ┌─────────────┐
  │  ADD        │          │  MARK       │
  │  FOLLOWUP   │          │  URGENT     │
  │  (多次)     │          │  (可选)     │
  └──────┬──────┘          └──────┬──────┘
         │                         │
         └────────┬────────────────┘
                  │
                  ▼
         ┌─────────────────┐
         │   COMPLETE      │  完结事件
         │  (completed)    │
         └────────┬────────┘
                  │
                  ▼
         ┌─────────────────┐
         │   ARCHIVED      │  归档（仍可查询）
         │  (completed)    │
         └─────────────────┘
```

### 跟进记录 (FollowUp) 生命周期

```
  ┌─────────────┐
  │   CREATE    │  创建跟进记录
  │             │
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │   STORED    │  永久存储
  │             │  (不可修改)
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │   DELETE    │  随事件删除
  │  (CASCADE)  │  或手动删除
  └─────────────┘
```

---

## 📚 相关文档

- **建表脚本**: `schema.sql`
- **数据字典**: `data_dictionary.md`
- **使用指南**: `README.md`
- **PRD文档**: `../PRD.md`

