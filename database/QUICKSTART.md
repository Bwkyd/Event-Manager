# 快速开始指南

> 5分钟快速搭建事件管理系统数据库

## 🚀 一键启动（3步完成）

### 前置要求
- ✅ 已安装 PostgreSQL 15+
- ✅ 有数据库管理员权限

---

## 步骤 1: 创建数据库 (1分钟)

```bash
# Windows PowerShell
psql -U postgres
```

```sql
-- 在psql命令行中执行
CREATE DATABASE kefu_db WITH ENCODING 'UTF8';
\q
```

---

## 步骤 2: 初始化表结构 (1分钟)

```bash
cd database
psql -U postgres -d kefu_db -f schema.sql
```

**预期输出**:
```
DROP TABLE
DROP TABLE
CREATE TABLE
CREATE TABLE
CREATE INDEX
CREATE INDEX
...
✓ 建表成功
```

---

## 步骤 3: 导入测试数据 (1分钟)

```bash
psql -U postgres -d kefu_db -f seed_data.sql
```

**预期输出**:
```
TRUNCATE TABLE
TRUNCATE TABLE
INSERT 0 1
INSERT 0 1
...
✓ 成功生成 10 个测试事件
```

---

## ✅ 验证安装

### 方式1: 命令行验证 (推荐)

```bash
psql -U postgres -d kefu_db -f test_queries.sql
```

这会运行完整的测试套件，验证所有功能。

### 方式2: 手动验证

```bash
psql -U postgres -d kefu_db
```

```sql
-- 查看表
\dt

-- 查看数据
SELECT * FROM events;

-- 查看事件统计
SELECT * FROM event_summary;

-- 退出
\q
```

**预期结果**:
- 看到 `events` 和 `followups` 两个表
- events 表有 10 条记录
- followups 表有 20+ 条记录

---

## 🎉 完成！接下来做什么？

### 1. 浏览测试数据

```sql
-- 查看所有事件
SELECT id, title, status, is_urgent FROM events;

-- 查看紧急事件
SELECT * FROM urgent_events;

-- 查看某个事件的详情
SELECT * FROM events WHERE id = 'evt_001';

-- 查看跟进记录
SELECT * FROM followups WHERE event_id = 'evt_001';
```

### 2. 查阅文档

| 需求 | 文档 |
|------|------|
| 了解表结构 | [data_dictionary.md](data_dictionary.md) |
| 查看ER图 | [ER_DIAGRAM.md](ER_DIAGRAM.md) |
| 常用查询 | [README.md](README.md) |
| 完整索引 | [INDEX.md](INDEX.md) |

### 3. 开始开发

参考 PRD 文档开始编写后端 API：
- **Python**: 使用 SQLAlchemy ORM
- **Node.js**: 使用 Prisma 或 pg 库
- **直接SQL**: 使用本文档的查询示例

---

## 🔧 常见问题

### Q: 出现 "database already exists" 错误？

**方案1**: 删除旧数据库（⚠️ 会丢失数据）
```sql
DROP DATABASE kefu_db;
CREATE DATABASE kefu_db WITH ENCODING 'UTF8';
```

**方案2**: 使用不同名称
```sql
CREATE DATABASE kefu_db_new WITH ENCODING 'UTF8';
```

### Q: 出现 "permission denied" 错误？

**解决**: 使用管理员权限
```bash
# Windows: 以管理员身份运行 PowerShell
# Linux/Mac: 使用 sudo
sudo -u postgres psql
```

### Q: schema.sql 执行失败？

**检查事项**:
1. PostgreSQL 版本是否 ≥ 15？
   ```bash
   psql --version
   ```

2. 是否有权限？
   ```sql
   SELECT current_user;
   ```

3. 是否连接到正确的数据库？
   ```sql
   SELECT current_database();
   ```

### Q: 如何重置数据库？

```bash
# 重新执行建表脚本（会先删除旧表）
psql -U postgres -d kefu_db -f schema.sql

# 重新导入测试数据
psql -U postgres -d kefu_db -f seed_data.sql
```

---

## 📊 测试数据说明

导入的测试数据包含：

### 事件分布
- **总计**: 10个事件
- **待处理**: 6个（60%）
- **已完成**: 4个（40%）
- **紧急**: 4个（包含1个已超时）

### 典型场景
✅ 退错货  
✅ 商品损坏  
✅ 未收到货  
✅ 要求换货  
✅ 投诉处理  
✅ 客户咨询  

### 跟进记录
- 每个事件 1-3 条跟进
- 总计 20+ 条记录
- 涵盖完整处理流程

---

## 🎯 下一步学习

### 初学者路径 (1小时)
1. ✅ 完成快速开始（本文档）- 5分钟
2. 📖 阅读 [README.md](README.md) - 20分钟
3. 📖 浏览 [data_dictionary.md](data_dictionary.md) - events表 - 15分钟
4. 🧪 执行几个查询示例 - 20分钟

### 开发者路径 (2小时)
1. ✅ 完成快速开始 - 5分钟
2. 📊 研究 [ER_DIAGRAM.md](ER_DIAGRAM.md) - 30分钟
3. 📖 完整阅读 [data_dictionary.md](data_dictionary.md) - 45分钟
4. 💾 研究 [schema.sql](schema.sql) 索引设计 - 30分钟
5. 🔨 开始编写 API - 持续

### 架构师路径 (3小时)
1. ✅ 完成快速开始 - 5分钟
2. 📊 深入 [ER_DIAGRAM.md](ER_DIAGRAM.md) - 45分钟
3. 💾 分析 [schema.sql](schema.sql) - 60分钟
4. 📖 评估扩展性 - 60分钟
5. 🏗️ 设计改进方案 - 持续

---

## 🛠️ 实用命令速查

### psql 快捷命令

```sql
-- 查看所有表
\dt

-- 查看表结构
\d events
\d followups

-- 查看索引
\di

-- 查看视图
\dv

-- 查看表大小
\dt+

-- 执行SQL文件
\i schema.sql

-- 切换数据库
\c kefu_db

-- 退出
\q
```

### 常用查询

```sql
-- 查看所有事件（按更新时间倒序）
SELECT * FROM events ORDER BY updated_at DESC;

-- 查看待处理事件
SELECT * FROM events WHERE status = 'pending';

-- 查看紧急事件
SELECT * FROM urgent_events;

-- 搜索事件
SELECT * FROM events 
WHERE title ILIKE '%张女士%' 
   OR order_number ILIKE '%张女士%';

-- 查看事件详情（含跟进记录）
SELECT 
    e.*,
    json_agg(f.*) as followups
FROM events e
LEFT JOIN followups f ON e.id = f.event_id
WHERE e.id = 'evt_001'
GROUP BY e.id;

-- 统计每个人的工作量
SELECT creator, COUNT(*) as event_count
FROM events
GROUP BY creator;
```

---

## 📞 获取帮助

### 文档索引
📖 **[INDEX.md](INDEX.md)** - 完整文档导航

### 分类文档
- **新手入门**: [QUICKSTART.md](QUICKSTART.md)（本文档）
- **详细指南**: [README.md](README.md)
- **字段参考**: [data_dictionary.md](data_dictionary.md)
- **架构设计**: [ER_DIAGRAM.md](ER_DIAGRAM.md)
- **测试验证**: [test_queries.sql](test_queries.sql)

### 脚本文件
- **建表脚本**: [schema.sql](schema.sql)
- **测试数据**: [seed_data.sql](seed_data.sql)

---

## ✨ 提示和技巧

### 💡 提示 1: 使用视图简化查询

```sql
-- 直接使用event_summary视图，包含跟进统计
SELECT * FROM event_summary 
WHERE status = 'pending' 
ORDER BY followup_count DESC;
```

### 💡 提示 2: 利用部分索引加速紧急事件查询

```sql
-- 紧急事件查询自动使用idx_events_urgent索引
SELECT * FROM events 
WHERE is_urgent = TRUE 
ORDER BY urgent_deadline;
```

### 💡 提示 3: 使用 EXPLAIN 分析查询性能

```sql
-- 查看查询计划
EXPLAIN ANALYZE
SELECT * FROM events WHERE status = 'pending';
```

### 💡 提示 4: 定期维护数据库

```sql
-- 清理死行，优化性能
VACUUM ANALYZE events;
VACUUM ANALYZE followups;
```

---

## 🎓 学习资源

### PostgreSQL 官方文档
- 📚 https://www.postgresql.org/docs/

### 推荐工具
- **DBeaver**: 免费的数据库管理工具
- **pgAdmin**: PostgreSQL 官方GUI工具
- **DataGrip**: JetBrains 的数据库IDE

---

## ✅ 完成检查清单

安装完成后，确认以下项目：

- [ ] 数据库 `kefu_db` 已创建
- [ ] `events` 表存在且有 10 条记录
- [ ] `followups` 表存在且有 20+ 条记录
- [ ] 视图 `event_summary` 可以查询
- [ ] 视图 `urgent_events` 可以查询
- [ ] 可以执行搜索查询
- [ ] 可以执行关联查询
- [ ] 已阅读基础文档

全部完成？🎉 **恭喜！你已经准备好开始开发了！**

---

**祝你使用愉快！** 🚀

如有问题，请查阅 [INDEX.md](INDEX.md) 或相关文档。

