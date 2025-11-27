# 命令行工具 (CLI) 使用指南

> 简洁高效的数据库管理工具

## 🚀 快速开始

### 前置要求
- ✅ Python 3.7+
- ✅ PostgreSQL 已安装
- ✅ psql 命令已添加到 PATH

### 一键初始化

```bash
# Linux/Mac
python cli.py init

# Windows
python cli.py init
# 或
cli.bat init
```

---

## 📋 命令清单

### 数据库管理

```bash
# 初始化数据库（创建数据库、表、导入测试数据）
python cli.py init

# 重置数据库（保留数据库，重新创建表和数据）
python cli.py reset

# 备份数据库
python cli.py backup

# 打开psql交互式终端
python cli.py psql
```

### 查询和搜索

```bash
# 查看数据库状态
python cli.py status

# 列出最近的事件（前10条）
python cli.py list

# 查看紧急事件
python cli.py urgent

# 搜索事件
python cli.py search 张女士

# 查看事件详情
python cli.py show evt_001
```

### 测试和帮助

```bash
# 运行测试验证
python cli.py test

# 显示帮助信息
python cli.py help
```

---

## 💡 使用示例

### 示例1: 初始化新数据库

```bash
$ python cli.py init

==================================================
                  初始化数据库
==================================================

→ 创建数据库...
✓ 数据库 kefu_db 创建成功
→ 创建表结构...
✓ 表结构创建成功
→ 导入测试数据...
✓ 测试数据导入成功

✓ 数据库初始化完成！
```

### 示例2: 查看数据库状态

```bash
$ python cli.py status

==================================================
                  数据库状态
==================================================

  指标   | 数值
---------+------
 事件总数 | 10
 待处理   | 6
 已完成   | 4
 紧急事件 | 4
 跟进记录 | 20
```

### 示例3: 搜索事件

```bash
$ python cli.py search 张女士

==================================================
                搜索: 张女士
==================================================

  ID    |            标题            |      单号
--------+----------------------------+-----------------
 evt_001| 抖音 张女士 退错货          | DY1234567890123
```

### 示例4: 查看事件详情

```bash
$ python cli.py show evt_001

==================================================
              事件详情: evt_001
==================================================

  ID    |     标题        |      单号      | 创建人
--------+-----------------+----------------+--------
 evt_001| 抖音 张女士 退错货| DY123456789... | 张三

→ 跟进记录:
 跟进人 |         内容         |       时间
--------+----------------------+-------------------
 张三   | 已联系客户，确认... | 2025-11-14 09:30:00
 李四   | 已联系仓库，安排... | 2025-11-14 14:20:00
```

---

## 🎯 常用工作流

### 工作流1: 开发环境搭建

```bash
# 1. 初始化数据库
python cli.py init

# 2. 验证安装
python cli.py status

# 3. 查看测试数据
python cli.py list
```

### 工作流2: 日常查询

```bash
# 查看待处理事件
python cli.py list

# 查看紧急事件
python cli.py urgent

# 搜索特定客户
python cli.py search 王先生

# 查看详情
python cli.py show evt_002
```

### 工作流3: 测试和验证

```bash
# 重置数据库
python cli.py reset

# 运行完整测试
python cli.py test

# 检查状态
python cli.py status
```

### 工作流4: 数据库维护

```bash
# 备份数据库
python cli.py backup

# 查看备份文件
ls backup_*.sql

# 如需恢复（手动执行）
psql -U postgres -d kefu_db < backup_20251115_120000.sql
```

---

## 🔧 配置

如需修改配置，编辑 `cli.py` 文件顶部：

```python
# 配置
DB_NAME = "kefu_db"      # 数据库名称
DB_USER = "postgres"     # 数据库用户
DB_DIR = "database"      # SQL脚本目录
```

---

## 🐛 常见问题

### Q: 提示 "未找到psql命令"

**解决方案**: 
1. 确认PostgreSQL已安装
2. 将 PostgreSQL bin 目录添加到 PATH

```bash
# Windows: 添加到系统环境变量
C:\Program Files\PostgreSQL\15\bin

# Linux: 添加到 ~/.bashrc
export PATH=$PATH:/usr/lib/postgresql/15/bin

# Mac (Homebrew安装)
export PATH=$PATH:/usr/local/opt/postgresql@15/bin
```

### Q: 提示 "数据库已存在"

**解决方案**: 使用 `reset` 命令而不是 `init`

```bash
python cli.py reset
```

### Q: 权限拒绝错误

**解决方案**: 
1. 检查PostgreSQL用户权限
2. 修改 `cli.py` 中的 `DB_USER`
3. 或使用环境变量 `PGUSER`

```bash
# 设置环境变量
export PGUSER=your_username
export PGPASSWORD=your_password
```

### Q: 在Windows上无法执行

**解决方案**: 使用 `cli.bat` 批处理文件

```bash
cli.bat init
cli.bat status
cli.bat list
```

---

## 🎨 命令速查表

| 命令 | 缩写建议 | 功能 |
|------|---------|------|
| `init` | - | 初始化数据库 |
| `reset` | - | 重置数据库 |
| `status` | `st` | 查看状态 |
| `list` | `ls` | 列出事件 |
| `urgent` | `ug` | 紧急事件 |
| `search <keyword>` | `s <keyword>` | 搜索 |
| `show <id>` | `sh <id>` | 查看详情 |
| `backup` | `bk` | 备份 |
| `psql` | - | 交互终端 |
| `test` | - | 运行测试 |

---

## 🚀 进阶技巧

### 技巧1: 快速查看统计

```bash
# 一行命令查看所有统计
python cli.py status && python cli.py urgent
```

### 技巧2: 批量搜索

```bash
# 搜索多个关键词（Shell脚本）
for keyword in 张女士 李先生 王先生; do
    python cli.py search $keyword
done
```

### 技巧3: 定时备份（Linux/Mac）

```bash
# 添加到 crontab
0 2 * * * cd /path/to/kefu && python cli.py backup
```

### 技巧4: 快捷别名（Linux/Mac）

```bash
# 添加到 ~/.bashrc 或 ~/.zshrc
alias kefu="python /path/to/kefu/cli.py"

# 使用
kefu status
kefu list
kefu search 张女士
```

### 技巧5: Windows 快捷方式

创建桌面快捷方式，目标为：
```
C:\Windows\System32\cmd.exe /k cd C:\code\kefu && python cli.py psql
```

---

## 📊 输出格式

所有查询结果使用 PostgreSQL 默认表格格式输出：

```
  列名1  |  列名2  |  列名3
---------+---------+---------
  值1    |  值2    |  值3
  值1    |  值2    |  值3
```

如需其他格式（CSV、JSON等），使用 `psql` 命令：

```bash
# CSV格式
python cli.py psql
\copy (SELECT * FROM events) TO 'events.csv' CSV HEADER

# JSON格式（需要jq工具）
psql -U postgres -d kefu_db -t -c "SELECT json_agg(row_to_json(events)) FROM events" | jq .
```

---

## 🔗 相关文档

- **数据库文档**: `database/README.md`
- **快速开始**: `database/QUICKSTART.md`
- **数据字典**: `database/data_dictionary.md`
- **PRD文档**: `PRD.md`

---

## 🤝 贡献

欢迎改进此CLI工具！可以添加的功能：

- [ ] 交互式模式
- [ ] 彩色输出（Windows支持）
- [ ] 配置文件支持
- [ ] 更多查询命令
- [ ] 数据导出功能
- [ ] 性能分析命令

---

## 📝 版本历史

| 版本 | 日期 | 更新内容 |
|------|------|---------|
| v1.0 | 2025-11-15 | 初始版本 |

---

**快速帮助**: `python cli.py help`

祝使用愉快！ 🎉

