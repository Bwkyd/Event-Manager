# 数据库文档索引

## 📚 文档总览

本目录包含事件管理系统数据库的完整设计文档和脚本，所有文档基于 [PRD.md](../PRD.md) 生成。

---

## 📁 文件清单

| 文件 | 类型 | 用途 | 适用人群 |
|------|------|------|---------|
| **INDEX.md** | 📖 导航 | 文档索引（本文件） | 所有人 |
| **README.md** | 📖 指南 | 使用指南和快速上手 | 开发者、DBA |
| **schema.sql** | 💾 SQL脚本 | 数据库建表语句 | DBA |
| **seed_data.sql** | 💾 SQL脚本 | 测试数据（10个事件） | 开发者、测试 |
| **data_dictionary.md** | 📖 参考 | 数据字典（所有字段详解） | 开发者 |
| **ER_DIAGRAM.md** | 📊 图表 | ER图和关系说明 | 架构师、开发者 |

---

## 🚀 快速开始

### 1️⃣ 第一步：阅读使用指南
👉 **[README.md](README.md)**
- 了解系统架构
- 安装步骤
- 基本使用方法

### 2️⃣ 第二步：创建数据库
👉 **[schema.sql](schema.sql)**
```bash
psql -U postgres -d kefu_db -f schema.sql
```

### 3️⃣ 第三步：导入测试数据
👉 **[seed_data.sql](seed_data.sql)**
```bash
psql -U postgres -d kefu_db -f seed_data.sql
```

### 4️⃣ 第四步：开发时参考
👉 **[data_dictionary.md](data_dictionary.md)** - 查询字段定义  
👉 **[ER_DIAGRAM.md](ER_DIAGRAM.md)** - 理解表关系

---

## 📖 文档详解

### 1. README.md - 使用指南 ⭐ 推荐首读

**内容**:
- 📊 数据库概述
- 🗄️ 表结构汇总
- 📋 字段清单
- 🔍 常用查询示例
- 📦 安装步骤
- 🔒 安全建议
- 📈 性能优化

**适用场景**:
- 第一次使用数据库
- 需要快速上手
- 查找常用SQL示例

**快速跳转**:
```markdown
→ 表结构          (第2节)
→ 安装步骤        (第6节)
→ 常用查询        (第5节)
```

---

### 2. schema.sql - 建表脚本 💾

**内容**:
```sql
-- 1. 删除旧表
DROP TABLE IF EXISTS ...

-- 2. 创建表
CREATE TABLE events ...
CREATE TABLE followups ...

-- 3. 创建索引
CREATE INDEX idx_events_status ...

-- 4. 创建触发器
CREATE TRIGGER trigger_events_updated_at ...

-- 5. 创建视图
CREATE VIEW event_summary ...

-- 6. 添加注释
COMMENT ON TABLE events IS '事件主表' ...
```

**特性**:
- ✅ 完整的DDL语句
- ✅ 8个优化索引
- ✅ 自动更新触发器
- ✅ 2个统计视图
- ✅ 完整的约束检查
- ✅ 中文注释

**执行方式**:
```bash
# 方式1: 命令行执行
psql -U postgres -d kefu_db -f schema.sql

# 方式2: 交互式执行
psql -U postgres -d kefu_db
\i schema.sql
```

---

### 3. seed_data.sql - 测试数据 💾

**内容**:
- 10个真实场景的事件记录
- 20+条跟进记录
- 覆盖所有状态和场景

**数据分布**:
| 类型 | 数量 | 说明 |
|------|------|------|
| 待处理事件 | 6个 | 包含3个紧急事件 |
| 已完成事件 | 4个 | 完整处理流程 |
| 超时事件 | 1个 | 测试超时场景 |
| 跟进记录 | 20+条 | 每事件1-3条 |

**平台覆盖**:
- 抖音 (4个)
- 淘宝 (3个)
- 京东 (2个)
- 拼多多 (2个)
- 天猫 (1个)

**执行方式**:
```bash
psql -U postgres -d kefu_db -f seed_data.sql
```

**验证数据**:
```sql
-- 查看统计
SELECT * FROM event_summary;

-- 查看紧急事件
SELECT * FROM urgent_events;
```

---

### 4. data_dictionary.md - 数据字典 📖

**内容**:
- 📋 所有表的字段清单
- 📝 每个字段的详细说明
- 📊 枚举值定义
- 🔗 关系说明
- 📏 命名规范
- 🧪 测试数据特征

**核心章节**:

#### 4.1 events 表字段详解
```markdown
→ id           (主键，生成规则)
→ title        (格式约定)
→ status       (枚举值)
→ is_urgent    (业务规则)
...
```

#### 4.2 followups 表字段详解
```markdown
→ id           (主键，生成规则)
→ event_id     (外键，关联)
→ content      (跟进内容)
...
```

#### 4.3 视图字段说明
```markdown
→ event_summary   (聚合视图)
→ urgent_events   (计算视图)
```

**使用场景**:
- ✍️ 编写代码时查询字段类型
- 🔍 查找字段的业务含义
- 📐 了解约束规则
- 🎯 参考命名规范

**快速查找**:
```markdown
Ctrl+F 搜索字段名
例如: "order_number"
```

---

### 5. ER_DIAGRAM.md - ER图文档 📊

**内容**:
- 🎨 完整ER图（ASCII艺术）
- 🔗 关系详解
- 🔄 数据流转图
- 📊 查询路径图
- 🎯 索引优化路径
- 📈 实体生命周期

**核心章节**:

#### 5.1 完整ER图
```
events (1) ──────< (N) followups
  ↑                      ↑
  │                      │
  主表                   从表
```

#### 5.2 关系类型
- **1:N** (一对多)
- **CASCADE** (级联删除)
- **外键约束**

#### 5.3 数据流转
```
创建事件 → 添加跟进 → 完结事件
```

#### 5.4 查询优化
```
查询 → 索引 → 结果
```

**适用场景**:
- 🏗️ 架构设计讨论
- 📚 新人培训
- 🔍 理解表关系
- ⚡ 查询优化

**可视化工具**:
如需图形化ER图，可使用工具导入 `schema.sql`:
- DBeaver
- pgAdmin
- dbdiagram.io

---

## 🎯 使用场景指南

### 场景1: 我是新加入的开发者
**阅读顺序**:
1. 📖 README.md - 了解整体架构
2. 📊 ER_DIAGRAM.md - 理解表关系
3. 📖 data_dictionary.md - 熟悉字段定义
4. 💾 执行 schema.sql + seed_data.sql

### 场景2: 我要编写后端API
**参考文档**:
1. 📖 data_dictionary.md - 查字段类型
2. 📊 ER_DIAGRAM.md - 确认关系
3. 📖 README.md - 找查询示例

### 场景3: 我要优化数据库性能
**参考文档**:
1. 📖 README.md - 性能优化章节
2. 💾 schema.sql - 查看索引定义
3. 📊 ER_DIAGRAM.md - 索引优化路径

### 场景4: 我要部署到生产环境
**操作步骤**:
1. 📖 README.md - 安全建议
2. 💾 执行 schema.sql
3. 📖 README.md - 备份策略
4. 🔒 创建专用用户

### 场景5: 我要生成测试数据
**操作步骤**:
1. 💾 执行 seed_data.sql - 基础数据
2. 📖 data_dictionary.md - 了解数据特征
3. 📖 README.md - 验证数据

---

## 📊 数据库统计

### 表统计
| 表名 | 字段数 | 索引数 | 约束数 | 触发器 |
|------|--------|--------|--------|--------|
| events | 14 | 8 | 4 | 1 |
| followups | 5 | 4 | 1 | 0 |
| **合计** | **19** | **12** | **5** | **1** |

### 视图统计
| 视图名 | 类型 | 用途 |
|--------|------|------|
| event_summary | 聚合视图 | 事件统计 |
| urgent_events | 计算视图 | 紧急事件 |

### 索引优化
- ✅ BTREE索引: 10个（快速查询）
- ✅ GIN索引: 2个（全文搜索）
- ✅ 部分索引: 1个（紧急事件）

---

## 🔗 关联文档

### 项目文档
- 📋 **PRD文档**: `../PRD.md` - 产品需求文档
- 📖 **README**: `../README.md` - 项目总体说明

### 代码实现
- 🐍 **后端代码**: `../backend/` - FastAPI实现
- ⚛️ **前端代码**: `../frontend/` - Next.js实现

### API文档
- 📡 **API文档**: 参考PRD第9章
- 🔄 **业务流程**: 参考PRD第4章

---

## 🛠️ 常用命令速查

### PostgreSQL 命令

```bash
# 连接数据库
psql -U postgres -d kefu_db

# 执行SQL文件
psql -U postgres -d kefu_db -f schema.sql

# 备份数据库
pg_dump -U postgres kefu_db > backup.sql

# 恢复数据库
psql -U postgres -d kefu_db < backup.sql
```

### psql 交互命令

```sql
-- 查看表
\dt

-- 查看表结构
\d events

-- 查看索引
\di

-- 查看视图
\dv

-- 查看触发器
\dft

-- 退出
\q
```

### 常用查询

```sql
-- 查看所有事件
SELECT * FROM events ORDER BY updated_at DESC;

-- 查看事件统计
SELECT * FROM event_summary;

-- 查看紧急事件
SELECT * FROM urgent_events;

-- 查看某事件的跟进记录
SELECT * FROM followups WHERE event_id = 'evt_001';
```

---

## 📞 技术支持

### 问题排查

| 问题 | 解决方案 | 参考文档 |
|------|---------|---------|
| 建表失败 | 检查PostgreSQL版本 | README.md |
| 数据导入错误 | 确保先执行schema.sql | README.md |
| 查询慢 | 查看索引使用情况 | ER_DIAGRAM.md |
| 字段含义不清 | 查数据字典 | data_dictionary.md |

### 联系方式
- 📖 查看PRD文档
- 📧 提交Issue（如有代码仓库）
- 💬 团队内部讨论

---

## 📈 版本历史

| 版本 | 日期 | 更新内容 |
|------|------|---------|
| v1.0 | 2025-11-15 | 初始版本，包含完整Schema |

---

## 📝 注意事项

### ⚠️ 重要提示

1. **删除操作**
   - `DROP TABLE` 会永久删除数据
   - 生产环境请谨慎使用

2. **级联删除**
   - 删除事件会自动删除所有跟进记录
   - 确保理解业务影响

3. **时区处理**
   - 使用 `TIMESTAMP WITH TIME ZONE`
   - 确保服务器时区设置正确

4. **数组字段**
   - `images TEXT[]` 是PostgreSQL特有
   - 迁移到其他数据库需要调整

5. **全文搜索**
   - GIN索引占用较多空间
   - 定期VACUUM维护

---

## ✅ 检查清单

在使用数据库前，请确认：

- [ ] 已安装PostgreSQL 15+
- [ ] 已创建数据库 `kefu_db`
- [ ] 已执行 `schema.sql`
- [ ] 已执行 `seed_data.sql`（可选）
- [ ] 已创建专用用户（生产环境）
- [ ] 已配置备份策略（生产环境）
- [ ] 已测试数据库连接
- [ ] 已阅读安全建议

---

## 🎓 学习路径

### 初学者
1. 📖 README.md (10分钟)
2. 💾 动手创建数据库 (5分钟)
3. 📖 data_dictionary.md - events表 (15分钟)
4. 🧪 执行几个查询示例 (10分钟)

### 进阶开发者
1. 📊 ER_DIAGRAM.md - 理解关系 (20分钟)
2. 📖 data_dictionary.md - 完整阅读 (30分钟)
3. 💾 研究 schema.sql - 索引设计 (20分钟)
4. ⚡ 性能优化实践 (持续)

### 架构师
1. 📊 ER_DIAGRAM.md - 完整阅读 (30分钟)
2. 💾 schema.sql - 深入研究 (30分钟)
3. 📖 README.md - 扩展性分析 (20分钟)
4. 🏗️ 评估改进方案 (持续)

---

## 🚀 下一步

完成数据库学习后：

1. **后端开发**
   - 参考 `../backend/` 目录
   - 使用SQLAlchemy ORM
   - 实现API接口

2. **前端开发**
   - 参考 `../frontend/` 目录
   - 调用后端API
   - 构建用户界面

3. **测试**
   - 编写单元测试
   - 集成测试
   - 性能测试

4. **部署**
   - 生产环境配置
   - 数据库优化
   - 监控告警

---

**祝你使用愉快！** 🎉

如有问题，请参考对应文档或联系团队成员。

