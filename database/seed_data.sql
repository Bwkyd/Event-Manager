-- =============================================
-- 事件管理系统 - 测试数据 (SQLite版本)
-- =============================================

-- 清空现有数据
DELETE FROM followups;
DELETE FROM events;

-- =============================================
-- 1. 插入测试事件数据
-- =============================================

-- 事件1: 抖音 张女士 退错货（待处理，非紧急）
INSERT INTO events (
    id, title, order_number, creator, description, images, 
    status, is_urgent, created_at, updated_at
) VALUES (
    'evt_001',
    '抖音 张女士 退错货',
    'DY1234567890123',
    '张三',
    '客户退回错误商品，需要重新发货。客户表示收到的是黑色款，但订单是白色款。',
    '["/uploads/evt_001_img1.jpg", "/uploads/evt_001_img2.jpg"]',
    'pending',
    0,
    datetime('now', '-2 days'),
    datetime('now', '-1 day')
);

-- 事件2: 淘宝 王先生 要求退一赔三（待处理，紧急，3小时后超时）
INSERT INTO events (
    id, title, order_number, creator, description, 
    status, is_urgent, urgent_deadline, created_at, updated_at
) VALUES (
    'evt_002',
    '淘宝 王先生 要求退一赔三',
    'TB9876543210987',
    '王五',
    '客户收到商品有质量问题，要求退一赔三，态度强硬。需要紧急处理避免投诉升级。',
    'pending',
    1,
    datetime('now', '+3 hours'),
    datetime('now', '-30 minutes'),
    datetime('now', '-10 minutes')
);

-- 事件3: 京东 李女士 商品损坏（待处理，紧急，已超时）
INSERT INTO events (
    id, title, order_number, creator, description, 
    status, is_urgent, urgent_deadline, created_at, updated_at
) VALUES (
    'evt_003',
    '京东 李女士 商品损坏',
    'JD5555666677778',
    '李四',
    '客户收到的玻璃制品碎裂，要求换货或退款。',
    'pending',
    1,
    datetime('now', '-2 hours'),
    datetime('now', '-1 day'),
    datetime('now', '-2 hours')
);

-- 事件4: 拼多多 赵先生 未收到货（待处理）
INSERT INTO events (
    id, title, order_number, creator, description, 
    status, is_urgent, created_at, updated_at
) VALUES (
    'evt_004',
    '拼多多 赵先生 未收到货',
    'PD1111222233334',
    '张三',
    '快递显示已签收，但客户表示未收到货。需要联系快递公司核实。',
    'pending',
    0,
    datetime('now', '-5 days'),
    datetime('now', '-4 days')
);

-- 事件5: 天猫 钱女士 要求换货（已完成）
INSERT INTO events (
    id, title, order_number, creator, description, 
    status, is_urgent, completion_note, completed_by, completed_at, 
    created_at, updated_at
) VALUES (
    'evt_005',
    '天猫 钱女士 要求换货',
    'TM7777888899990',
    '李四',
    '客户收到尺码不合适，要求换大一码。',
    'completed',
    0,
    '已安排换货，客户满意。新订单已发货，旧货已退回。',
    '张三',
    datetime('now', '-1 day'),
    datetime('now', '-7 days'),
    datetime('now', '-1 day')
);

-- 事件6: 抖音 孙先生 投诉（已完成）
INSERT INTO events (
    id, title, order_number, creator, description, 
    status, is_urgent, completion_note, completed_by, completed_at,
    created_at, updated_at
) VALUES (
    'evt_006',
    '抖音 孙先生 投诉',
    'DY3333444455556',
    '王五',
    '客户投诉客服态度不好，要求道歉并给予补偿。',
    'completed',
    0,
    '已电话道歉，并赠送20元优惠券，客户接受。',
    '王五',
    datetime('now', '-3 days'),
    datetime('now', '-10 days'),
    datetime('now', '-3 days')
);

-- 事件7: 淘宝 周女士 咨询（待处理）
INSERT INTO events (
    id, title, order_number, creator, description, 
    status, is_urgent, created_at, updated_at
) VALUES (
    'evt_007',
    '淘宝 周女士 咨询',
    'TB6666777788889',
    '张三',
    '客户咨询产品使用方法，已发送说明书，等待客户反馈。',
    'pending',
    0,
    datetime('now', '-12 hours'),
    datetime('now', '-6 hours')
);

-- 事件8: 京东 张先生 要求退款（已完成）
INSERT INTO events (
    id, title, order_number, creator, description, 
    status, is_urgent, completion_note, completed_by, completed_at,
    created_at, updated_at
) VALUES (
    'evt_008',
    '京东 张先生 要求退款',
    'JD9999000011112',
    '李四',
    '客户不满意商品质量，要求退款。',
    'completed',
    0,
    '已处理退款，款项3-5个工作日到账，客户知晓。',
    '李四',
    datetime('now', '-2 days'),
    datetime('now', '-15 days'),
    datetime('now', '-2 days')
);

-- 事件9: 拼多多 陈女士 重复下单（待处理）
INSERT INTO events (
    id, title, order_number, creator, description, 
    status, is_urgent, created_at, updated_at
) VALUES (
    'evt_009',
    '拼多多 陈女士 重复下单',
    'PD2222333344445',
    '王五',
    '客户不小心重复下单，要求取消其中一个订单。',
    'pending',
    0,
    datetime('now', '-3 hours'),
    datetime('now', '-2 hours')
);

-- 事件10: 抖音 刘先生 地址错误（待处理，紧急）
INSERT INTO events (
    id, title, order_number, creator, description, 
    status, is_urgent, urgent_deadline, created_at, updated_at
) VALUES (
    'evt_010',
    '抖音 刘先生 地址错误',
    'DY4444555566667',
    '张三',
    '客户下单后发现收货地址填错，订单已发货，需要联系快递修改地址。',
    'pending',
    1,
    datetime('now', '+4 hours'),
    datetime('now', '-1 hour'),
    datetime('now', '-30 minutes')
);

-- =============================================
-- 2. 插入跟进记录数据
-- =============================================

-- 事件1的跟进记录
INSERT INTO followups (id, event_id, content, follower, created_at) VALUES
('flw_001_001', 'evt_001', '已联系客户，确认退回商品信息，客户表示明天寄出。', '张三', datetime('now', '-1 day 20 hours')),
('flw_001_002', 'evt_001', '已联系仓库，安排重新发货白色款，预计明天发出。', '李四', datetime('now', '-1 day 10 hours')),
('flw_001_003', 'evt_001', '等待客户寄回错误商品，快递单号待更新。', '李四', datetime('now', '-1 day'));

-- 事件2的跟进记录
INSERT INTO followups (id, event_id, content, follower, created_at) VALUES
('flw_002_001', 'evt_002', '已联系客户了解详情，客户发来商品照片，确实有质量问题。', '王五', datetime('now', '-20 minutes')),
('flw_002_002', 'evt_002', '正在联系质检部门确认，准备赔偿方案。', '王五', datetime('now', '-10 minutes'));

-- 事件3的跟进记录
INSERT INTO followups (id, event_id, content, follower, created_at) VALUES
('flw_003_001', 'evt_003', '客户已拍照，玻璃确实碎裂。', '李四', datetime('now', '-5 hours')),
('flw_003_002', 'evt_003', '已申请退款，等待审核通过。', '张三', datetime('now', '-2 hours'));

-- 事件4的跟进记录
INSERT INTO followups (id, event_id, content, follower, created_at) VALUES
('flw_004_001', 'evt_004', '已联系快递公司，核实签收人信息。', '张三', datetime('now', '-4 days')),
('flw_004_002', 'evt_004', '快递公司回复：签收人是小区保安，已通知客户去门卫领取。', '张三', datetime('now', '-4 days'));

-- 事件5的跟进记录
INSERT INTO followups (id, event_id, content, follower, created_at) VALUES
('flw_005_001', 'evt_005', '客户提供身高体重，建议换L码。', '李四', datetime('now', '-6 days')),
('flw_005_002', 'evt_005', '已安排仓库发L码，旧货等客户寄回。', '张三', datetime('now', '-5 days')),
('flw_005_003', 'evt_005', '新货已签收，旧货已退回仓库，事件完结。', '张三', datetime('now', '-1 day'));

-- 事件6的跟进记录
INSERT INTO followups (id, event_id, content, follower, created_at) VALUES
('flw_006_001', 'evt_006', '了解投诉详情，确实是同事语气问题。', '王五', datetime('now', '-9 days')),
('flw_006_002', 'evt_006', '已致电客户诚恳道歉，客户情绪缓和。', '王五', datetime('now', '-8 days')),
('flw_006_003', 'evt_006', '赠送20元券，客户接受并表示满意。', '王五', datetime('now', '-3 days'));

-- 事件7的跟进记录
INSERT INTO followups (id, event_id, content, follower, created_at) VALUES
('flw_007_001', 'evt_007', '已通过微信发送产品使用视频教程。', '张三', datetime('now', '-6 hours'));

-- 事件8的跟进记录
INSERT INTO followups (id, event_id, content, follower, created_at) VALUES
('flw_008_001', 'evt_008', '客户要求退款，已提交退款申请。', '李四', datetime('now', '-14 days')),
('flw_008_002', 'evt_008', '退款审核通过，已退回原支付账户。', '李四', datetime('now', '-2 days'));

-- 事件9的跟进记录
INSERT INTO followups (id, event_id, content, follower, created_at) VALUES
('flw_009_001', 'evt_009', '核实订单信息，确实重复下单，正在取消其中一个。', '王五', datetime('now', '-2 hours'));

-- 事件10的跟进记录
INSERT INTO followups (id, event_id, content, follower, created_at) VALUES
('flw_010_001', 'evt_010', '已联系快递公司修改地址，等待确认。', '张三', datetime('now', '-30 minutes'));

-- =============================================
-- 3. 验证数据插入
-- =============================================

SELECT '=== 数据统计 ===' as info;

SELECT 
    '事件总数' as metric,
    COUNT(*) as count
FROM events
UNION ALL
SELECT 
    '待处理事件',
    COUNT(*)
FROM events
WHERE status = 'pending'
UNION ALL
SELECT 
    '已完成事件',
    COUNT(*)
FROM events
WHERE status = 'completed'
UNION ALL
SELECT 
    '紧急事件',
    COUNT(*)
FROM events
WHERE is_urgent = 1
UNION ALL
SELECT 
    '跟进记录总数',
    COUNT(*)
FROM followups;
