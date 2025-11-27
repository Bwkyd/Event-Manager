-- =============================================
-- 事件管理系统 - 测试查询和验证脚本
-- =============================================
-- 用途：验证数据库功能和性能测试
-- 执行方式：psql -U postgres -d kefu_db -f test_queries.sql
-- =============================================

\echo '==========================================';
\echo '  事件管理系统 - 数据库测试';
\echo '==========================================';
\echo '';

-- =============================================
-- 1. 基础验证 - 数据完整性检查
-- =============================================

\echo '1. 基础验证 - 检查数据完整性';
\echo '-------------------------------------------';

-- 检查表是否存在
\echo '检查表是否存在...';
SELECT 
    table_name,
    CASE 
        WHEN table_name IN ('events', 'followups') THEN '✓ 存在'
        ELSE '✗ 缺失'
    END as status
FROM information_schema.tables
WHERE table_schema = 'public' 
  AND table_name IN ('events', 'followups')
ORDER BY table_name;

\echo '';

-- 检查视图是否存在
\echo '检查视图是否存在...';
SELECT 
    table_name,
    '✓ 存在' as status
FROM information_schema.views
WHERE table_schema = 'public' 
  AND table_name IN ('event_summary', 'urgent_events')
ORDER BY table_name;

\echo '';

-- 数据统计
\echo '数据统计概览...';
SELECT 
    '事件总数' as metric,
    COUNT(*)::TEXT as count
FROM events
UNION ALL
SELECT 
    '待处理事件',
    COUNT(*)::TEXT
FROM events
WHERE status = 'pending'
UNION ALL
SELECT 
    '已完成事件',
    COUNT(*)::TEXT
FROM events
WHERE status = 'completed'
UNION ALL
SELECT 
    '紧急事件',
    COUNT(*)::TEXT
FROM events
WHERE is_urgent = TRUE
UNION ALL
SELECT 
    '超时事件',
    COUNT(*)::TEXT
FROM events
WHERE is_urgent = TRUE 
  AND urgent_deadline < CURRENT_TIMESTAMP
UNION ALL
SELECT 
    '跟进记录总数',
    COUNT(*)::TEXT
FROM followups;

\echo '';
\echo '✓ 基础验证完成';
\echo '';

-- =============================================
-- 2. 功能测试 - 常用查询
-- =============================================

\echo '2. 功能测试 - 常用查询';
\echo '-------------------------------------------';

-- 测试1: 获取待处理事件列表（按紧急程度排序）
\echo '测试1: 获取待处理事件列表（按紧急程度排序）';
SELECT 
    id,
    title,
    CASE 
        WHEN is_urgent THEN '🔴 紧急'
        ELSE '🔵 普通'
    END as priority,
    created_at::DATE as created_date
FROM events
WHERE status = 'pending'
ORDER BY is_urgent DESC, updated_at DESC
LIMIT 5;

\echo '';

-- 测试2: 全文搜索功能
\echo '测试2: 全文搜索 - 搜索"张女士"';
SELECT 
    id,
    title,
    order_number
FROM events
WHERE to_tsvector('simple', 
    coalesce(title, '') || ' ' || 
    coalesce(order_number, '') || ' ' || 
    coalesce(description, '')
) @@ plainto_tsquery('simple', '张女士')
LIMIT 5;

\echo '';

-- 测试3: 获取紧急事件及剩余时间
\echo '测试3: 获取紧急事件及剩余时间';
SELECT 
    id,
    title,
    CASE 
        WHEN urgent_deadline < CURRENT_TIMESTAMP THEN '⏰ 已超时'
        ELSE CONCAT(
            '⏱️  ',
            EXTRACT(HOUR FROM (urgent_deadline - CURRENT_TIMESTAMP))::TEXT, '小时',
            EXTRACT(MINUTE FROM (urgent_deadline - CURRENT_TIMESTAMP))::TEXT, '分钟'
        )
    END as time_remaining,
    urgent_deadline::TIMESTAMP(0) as deadline
FROM events
WHERE is_urgent = TRUE AND status = 'pending'
ORDER BY urgent_deadline;

\echo '';

-- 测试4: 获取事件详情（含跟进记录）
\echo '测试4: 获取事件详情（evt_001）含跟进记录';
SELECT 
    e.id as event_id,
    e.title,
    e.status,
    COUNT(f.id) as followup_count,
    json_agg(
        json_build_object(
            'follower', f.follower,
            'content', f.content,
            'time', f.created_at::TIMESTAMP(0)
        ) ORDER BY f.created_at
    ) FILTER (WHERE f.id IS NOT NULL) as followups
FROM events e
LEFT JOIN followups f ON e.id = f.event_id
WHERE e.id = 'evt_001'
GROUP BY e.id, e.title, e.status;

\echo '';

-- 测试5: 使用事件概览视图
\echo '测试5: 使用事件概览视图';
SELECT 
    id,
    title,
    status,
    followup_count,
    last_followup_at::TIMESTAMP(0) as last_followup
FROM event_summary
ORDER BY updated_at DESC
LIMIT 5;

\echo '';

-- 测试6: 使用紧急事件视图
\echo '测试6: 使用紧急事件视图';
SELECT 
    id,
    title,
    time_remaining
FROM urgent_events
LIMIT 5;

\echo '';
\echo '✓ 功能测试完成';
\echo '';

-- =============================================
-- 3. 性能测试 - 索引使用情况
-- =============================================

\echo '3. 性能测试 - 索引使用情况';
\echo '-------------------------------------------';

-- 查看events表的所有索引
\echo '查看events表的索引...';
SELECT 
    indexname as index_name,
    indexdef as definition
FROM pg_indexes
WHERE tablename = 'events'
ORDER BY indexname;

\echo '';

-- 查看followups表的所有索引
\echo '查看followups表的索引...';
SELECT 
    indexname as index_name,
    indexdef as definition
FROM pg_indexes
WHERE tablename = 'followups'
ORDER BY indexname;

\echo '';

-- 分析查询计划（状态筛选）
\echo '分析查询计划 - 状态筛选（应使用idx_events_status）';
EXPLAIN (COSTS OFF, FORMAT TEXT)
SELECT * FROM events WHERE status = 'pending';

\echo '';

-- 分析查询计划（全文搜索）
\echo '分析查询计划 - 全文搜索（应使用idx_events_fulltext）';
EXPLAIN (COSTS OFF, FORMAT TEXT)
SELECT * FROM events 
WHERE to_tsvector('simple', 
    coalesce(title, '') || ' ' || coalesce(description, '')
) @@ plainto_tsquery('simple', '张女士');

\echo '';

-- 分析查询计划（紧急事件）
\echo '分析查询计划 - 紧急事件（应使用idx_events_urgent）';
EXPLAIN (COSTS OFF, FORMAT TEXT)
SELECT * FROM events 
WHERE is_urgent = TRUE AND status = 'pending'
ORDER BY urgent_deadline;

\echo '';
\echo '✓ 性能测试完成';
\echo '';

-- =============================================
-- 4. 关系测试 - 外键和级联
-- =============================================

\echo '4. 关系测试 - 外键和级联';
\echo '-------------------------------------------';

-- 查看外键约束
\echo '查看外键约束...';
SELECT
    tc.table_name as child_table,
    kcu.column_name as child_column,
    ccu.table_name AS parent_table,
    ccu.column_name AS parent_column,
    rc.update_rule,
    rc.delete_rule
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
JOIN information_schema.referential_constraints AS rc
    ON rc.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public';

\echo '';

-- 测试关联查询
\echo '测试关联查询 - 每个事件的跟进数量...';
SELECT 
    e.id,
    e.title,
    COUNT(f.id) as followup_count
FROM events e
LEFT JOIN followups f ON e.id = f.event_id
GROUP BY e.id, e.title
ORDER BY followup_count DESC
LIMIT 5;

\echo '';
\echo '✓ 关系测试完成';
\echo '';

-- =============================================
-- 5. 约束测试 - CHECK约束
-- =============================================

\echo '5. 约束测试 - CHECK约束';
\echo '-------------------------------------------';

-- 查看所有约束
\echo '查看events表的约束...';
SELECT
    con.conname as constraint_name,
    con.contype as constraint_type,
    CASE con.contype
        WHEN 'c' THEN 'CHECK'
        WHEN 'f' THEN 'FOREIGN KEY'
        WHEN 'p' THEN 'PRIMARY KEY'
        WHEN 'u' THEN 'UNIQUE'
    END as type_description,
    pg_get_constraintdef(con.oid) as definition
FROM pg_constraint con
JOIN pg_class rel ON rel.oid = con.conrelid
WHERE rel.relname = 'events'
ORDER BY con.contype, con.conname;

\echo '';
\echo '✓ 约束测试完成';
\echo '';

-- =============================================
-- 6. 触发器测试
-- =============================================

\echo '6. 触发器测试 - updated_at自动更新';
\echo '-------------------------------------------';

-- 查看触发器
\echo '查看触发器...';
SELECT 
    trigger_name,
    event_manipulation,
    action_timing,
    action_statement
FROM information_schema.triggers
WHERE event_object_table = 'events'
  AND trigger_schema = 'public';

\echo '';

-- 测试updated_at触发器（查看当前值）
\echo '查看evt_001的updated_at（测试前）...';
SELECT 
    id,
    title,
    updated_at::TIMESTAMP(0) as updated_at_before
FROM events
WHERE id = 'evt_001';

\echo '';
\echo '说明: 如需测试触发器，执行以下SQL:';
\echo 'UPDATE events SET description = description || '' (测试更新)'' WHERE id = ''evt_001'';';
\echo 'SELECT id, updated_at FROM events WHERE id = ''evt_001'';';
\echo '';
\echo '✓ 触发器测试完成';
\echo '';

-- =============================================
-- 7. 统计分析
-- =============================================

\echo '7. 统计分析';
\echo '-------------------------------------------';

-- 按创建人统计
\echo '按创建人统计事件数量...';
SELECT 
    creator,
    COUNT(*) as total_events,
    COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
    COUNT(*) FILTER (WHERE status = 'completed') as completed_count
FROM events
GROUP BY creator
ORDER BY total_events DESC;

\echo '';

-- 按跟进人统计
\echo '按跟进人统计跟进次数...';
SELECT 
    follower,
    COUNT(*) as followup_count
FROM followups
GROUP BY follower
ORDER BY followup_count DESC;

\echo '';

-- 平台分布统计
\echo '按平台统计事件数量...';
SELECT 
    SPLIT_PART(title, ' ', 1) as platform,
    COUNT(*) as event_count
FROM events
GROUP BY SPLIT_PART(title, ' ', 1)
ORDER BY event_count DESC;

\echo '';

-- 事件处理时长统计（已完成事件）
\echo '事件处理时长统计（已完成事件）...';
SELECT 
    id,
    title,
    EXTRACT(DAY FROM (completed_at - created_at))::TEXT || '天' || 
    EXTRACT(HOUR FROM (completed_at - created_at))::TEXT || '小时' as processing_time
FROM events
WHERE status = 'completed'
ORDER BY (completed_at - created_at) DESC;

\echo '';
\echo '✓ 统计分析完成';
\echo '';

-- =============================================
-- 8. 数据库健康检查
-- =============================================

\echo '8. 数据库健康检查';
\echo '-------------------------------------------';

-- 表大小
\echo '表大小统计...';
SELECT 
    table_name,
    pg_size_pretty(pg_total_relation_size(quote_ident(table_name)::regclass)) as total_size,
    pg_size_pretty(pg_relation_size(quote_ident(table_name)::regclass)) as table_size,
    pg_size_pretty(pg_total_relation_size(quote_ident(table_name)::regclass) - 
                   pg_relation_size(quote_ident(table_name)::regclass)) as indexes_size
FROM information_schema.tables
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY pg_total_relation_size(quote_ident(table_name)::regclass) DESC;

\echo '';

-- 索引大小
\echo '索引大小统计...';
SELECT 
    indexname,
    tablename,
    pg_size_pretty(pg_relation_size(quote_ident(indexname)::regclass)) as index_size
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY pg_relation_size(quote_ident(indexname)::regclass) DESC;

\echo '';

-- 死行统计（需要VACUUM的信号）
\echo '表膨胀检查...';
SELECT 
    schemaname,
    relname as table_name,
    n_live_tup as live_rows,
    n_dead_tup as dead_rows,
    CASE 
        WHEN n_live_tup > 0 
        THEN ROUND((n_dead_tup::NUMERIC / n_live_tup::NUMERIC) * 100, 2)
        ELSE 0 
    END as dead_row_percentage
FROM pg_stat_user_tables
WHERE schemaname = 'public'
ORDER BY n_dead_tup DESC;

\echo '';
\echo '✓ 健康检查完成';
\echo '';

-- =============================================
-- 9. 综合报告
-- =============================================

\echo '9. 综合报告';
\echo '-------------------------------------------';

\echo '数据库版本信息:';
SELECT version();

\echo '';

\echo '数据库连接信息:';
SELECT 
    current_database() as database_name,
    current_user as connected_user,
    inet_server_addr() as server_address,
    inet_server_port() as server_port;

\echo '';

\echo '数据库大小:';
SELECT 
    pg_database.datname as database_name,
    pg_size_pretty(pg_database_size(pg_database.datname)) as size
FROM pg_database
WHERE datname = current_database();

\echo '';

-- 最终总结
\echo '==========================================';
\echo '  测试完成总结';
\echo '==========================================';
\echo '';
\echo '✓ 所有测试已完成';
\echo '';
\echo '建议:';
\echo '1. 如果有查询性能问题，检查EXPLAIN输出';
\echo '2. 定期执行VACUUM和ANALYZE维护表';
\echo '3. 监控表大小和死行百分比';
\echo '4. 定期备份数据库';
\echo '';
\echo '更多信息请参考: database/README.md';
\echo '==========================================';

