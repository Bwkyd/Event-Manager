-- =============================================
-- 事件管理系统 - 数据库Schema
-- 数据库: SQLite
-- 编码: UTF-8
-- =============================================

-- 删除已存在的表
DROP TABLE IF EXISTS followups;
DROP TABLE IF EXISTS events;

-- =============================================
-- 1. events 表（事件主表）
-- =============================================
CREATE TABLE events (
    -- 主键
    id TEXT PRIMARY KEY,
    
    -- 基本信息
    title TEXT NOT NULL,
    order_number TEXT NOT NULL,
    creator TEXT NOT NULL,
    description TEXT,
    
    -- 图片存储（JSON数组字符串）
    images TEXT DEFAULT '[]',
    
    -- 状态管理
    status TEXT NOT NULL DEFAULT 'pending',
    
    -- 紧急标记
    is_urgent INTEGER DEFAULT 0,
    urgent_deadline TIMESTAMP,
    
    -- 完结信息
    completion_note TEXT,
    completed_by TEXT,
    completed_at TIMESTAMP,
    
    -- 时间戳
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 约束
    CHECK (status IN ('pending', 'completed')),
    CHECK (is_urgent IN (0, 1))
);

-- =============================================
-- 2. followups 表（跟进记录表）
-- =============================================
CREATE TABLE followups (
    -- 主键
    id TEXT PRIMARY KEY,
    
    -- 外键关联
    event_id TEXT NOT NULL,
    
    -- 跟进内容
    content TEXT NOT NULL,
    follower TEXT NOT NULL,
    
    -- 时间戳
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- 外键约束
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- =============================================
-- 3. 索引优化
-- =============================================

-- events 表索引
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_created_at ON events(created_at DESC);
CREATE INDEX idx_events_updated_at ON events(updated_at DESC);
CREATE INDEX idx_events_order_number ON events(order_number);
CREATE INDEX idx_events_creator ON events(creator);

-- 紧急事件索引
CREATE INDEX idx_events_urgent ON events(is_urgent, urgent_deadline) 
WHERE is_urgent = 1;

-- followups 表索引
CREATE INDEX idx_followups_event_id ON followups(event_id);
CREATE INDEX idx_followups_created_at ON followups(created_at);
CREATE INDEX idx_followups_follower ON followups(follower);

-- =============================================
-- 4. 触发器 - 自动更新 updated_at
-- =============================================

CREATE TRIGGER update_events_updated_at 
AFTER UPDATE ON events
FOR EACH ROW
BEGIN
    UPDATE events SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- =============================================
-- 5. 视图 - 事件概览视图
-- =============================================

CREATE VIEW event_summary AS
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

-- =============================================
-- 6. 紧急事件视图
-- =============================================

CREATE VIEW urgent_events AS
SELECT 
    e.*,
    CASE 
        WHEN datetime(e.urgent_deadline) < datetime('now') THEN '已超时'
        ELSE printf('%d小时%d分钟',
            CAST((julianday(e.urgent_deadline) - julianday('now')) * 24 AS INTEGER),
            CAST(((julianday(e.urgent_deadline) - julianday('now')) * 24 * 60) % 60 AS INTEGER)
        )
    END as time_remaining
FROM events e
WHERE e.is_urgent = 1 AND e.status = 'pending'
ORDER BY e.urgent_deadline ASC;
