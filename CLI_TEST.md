# CLI 工具测试指南

## 🔧 改进内容

### 新增功能
1. ✅ **环境检测** - 自动查找PostgreSQL路径
2. ✅ **check命令** - 完整的环境检查
3. ✅ **version命令** - 显示版本信息
4. ✅ **更好的错误处理** - 详细的错误提示和解决方案
5. ✅ **密码支持** - 支持PGPASSWORD环境变量
6. ✅ **跨平台路径检测** - 自动查找Windows/Linux/Mac常见路径

### 改进的错误处理
- 数据库不存在时给出明确提示
- 密码认证失败时提供解决方案
- 文件不存在时给出具体路径
- psql未找到时提供安装指引

---

## 🧪 测试步骤

### 步骤1: 环境检查（新功能）

```bash
python cli.py check
```

**预期输出**:
- ✓ 显示Python版本
- ✓ 检测PostgreSQL安装
- ✓ 显示psql路径
- ✓ 检查SQL脚本文件
- ✓ 测试数据库连接
- ✓ 显示当前配置

**如果PostgreSQL未安装**，将显示详细的安装指引：
```
✗ PostgreSQL 未安装或未添加到PATH

⚠ 解决方案:
  1. 下载安装 PostgreSQL: https://www.postgresql.org/download/
  2. 将 PostgreSQL bin 目录添加到系统PATH

  Windows 示例:
    C:\Program Files\PostgreSQL\15\bin

  或设置临时PATH:
    set PATH=%PATH%;C:\Program Files\PostgreSQL\15\bin
```

### 步骤2: 设置PostgreSQL PATH（如需要）

#### Windows:
```powershell
# 临时设置（当前会话有效）
$env:PATH += ";C:\Program Files\PostgreSQL\15\bin"

# 或永久设置（系统环境变量）
# 1. 右键"此电脑" -> 属性 -> 高级系统设置
# 2. 环境变量 -> Path -> 新建
# 3. 添加: C:\Program Files\PostgreSQL\15\bin
```

#### Linux/Mac:
```bash
# 临时设置
export PATH=$PATH:/usr/lib/postgresql/15/bin

# 永久设置（添加到 ~/.bashrc 或 ~/.zshrc）
echo 'export PATH=$PATH:/usr/lib/postgresql/15/bin' >> ~/.bashrc
source ~/.bashrc
```

### 步骤3: 设置密码（如需要）

```bash
# Windows
set PGPASSWORD=your_password

# Linux/Mac
export PGPASSWORD=your_password
```

### 步骤4: 再次检查环境

```bash
python cli.py check
```

现在应该看到所有检查项都通过 ✓

### 步骤5: 初始化数据库

```bash
python cli.py init
```

**预期输出**:
```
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

### 步骤6: 验证安装

```bash
python cli.py status
```

**预期输出**:
```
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

### 步骤7: 测试查询功能

```bash
# 列出事件
python cli.py list

# 查看紧急事件
python cli.py urgent

# 搜索
python cli.py search 张女士

# 查看详情
python cli.py show evt_001
```

### 步骤8: 测试其他命令

```bash
# 查看版本
python cli.py version

# 运行完整测试
python cli.py test

# 备份数据库
python cli.py backup

# 查看帮助
python cli.py help
```

---

## ✅ 功能测试清单

### 核心功能
- [ ] `check` - 环境检查（新增）
- [ ] `init` - 初始化数据库
- [ ] `reset` - 重置数据库
- [ ] `status` - 查看状态
- [ ] `list` - 列出事件
- [ ] `urgent` - 紧急事件
- [ ] `search` - 搜索功能
- [ ] `show` - 查看详情
- [ ] `backup` - 备份数据库
- [ ] `psql` - 交互终端
- [ ] `version` - 版本信息（新增）
- [ ] `help` - 帮助信息

### 错误处理
- [ ] psql未找到 - 显示详细解决方案
- [ ] 数据库不存在 - 提示运行init
- [ ] 密码错误 - 提示设置PGPASSWORD
- [ ] 文件不存在 - 显示具体路径
- [ ] SQL执行失败 - 显示错误信息

### 环境检测
- [ ] 自动查找psql路径
- [ ] 支持Windows常见路径
- [ ] 支持Linux常见路径
- [ ] 支持Mac常见路径
- [ ] 读取PGPASSWORD环境变量

---

## 🐛 常见问题排查

### 问题1: 提示"未找到psql命令"

**解决方案**:
```bash
# 1. 运行检查命令
python cli.py check

# 2. 按照提示设置PATH
# Windows:
set PATH=%PATH%;C:\Program Files\PostgreSQL\15\bin

# 3. 验证
psql --version
```

### 问题2: 密码认证失败

**解决方案**:
```bash
# 设置环境变量
set PGPASSWORD=your_password

# 或修改 cli.py 中的配置
DB_PASSWORD = "your_password"
```

### 问题3: 数据库已存在

**解决方案**:
```bash
# 使用reset而不是init
python cli.py reset
```

### 问题4: 找不到SQL文件

**解决方案**:
```bash
# 检查database目录
python cli.py check

# 确保目录结构正确
kefu/
  ├── cli.py
  └── database/
      ├── schema.sql
      ├── seed_data.sql
      └── test_queries.sql
```

---

## 📊 改进对比

### 之前的问题
- ❌ psql未找到时只显示简单错误
- ❌ 没有环境检查功能
- ❌ 不支持密码设置
- ❌ 无法自动查找PostgreSQL路径
- ❌ 错误信息不够详细

### 现在的改进
- ✅ 详细的错误提示和解决方案
- ✅ 完整的环境检查命令
- ✅ 支持PGPASSWORD环境变量
- ✅ 自动查找常见PostgreSQL路径
- ✅ 针对性的错误处理

---

## 🚀 后续API扩展

CLI工具已经为后续扩展做好准备：

### 1. 添加新命令

在 `cli.py` 中添加新函数：

```python
def cmd_export():
    """导出数据为JSON"""
    print_header("导出数据")
    # 实现导出逻辑
    ...

# 在main()中注册
commands = {
    ...
    "export": cmd_export,
}
```

### 2. 集成REST API

可以添加API服务器命令：

```python
def cmd_serve():
    """启动API服务器"""
    print_header("启动API服务器")
    # 使用FastAPI
    os.system("uvicorn backend.app.main:app --reload")
```

### 3. 添加数据导入

```python
def cmd_import(filepath):
    """导入CSV数据"""
    print_header(f"导入数据: {filepath}")
    # 实现导入逻辑
    ...
```

### 4. 添加统计报表

```python
def cmd_report():
    """生成统计报表"""
    print_header("统计报表")
    # 查询统计数据
    # 生成可视化报表
    ...
```

---

## 📝 测试检查表

### 初次安装测试
- [ ] 无PostgreSQL时显示正确提示
- [ ] 设置PATH后能够检测到
- [ ] init命令成功创建数据库
- [ ] status显示正确数据

### 日常使用测试
- [ ] list命令正常工作
- [ ] search能够搜索到数据
- [ ] show显示完整详情
- [ ] urgent显示紧急事件

### 错误场景测试
- [ ] 数据库不存在时的提示
- [ ] 密码错误时的提示
- [ ] 文件不存在时的提示
- [ ] 命令参数缺失时的提示

### 跨平台测试
- [ ] Windows 10/11
- [ ] Linux (Ubuntu/Debian)
- [ ] macOS

---

## 🎯 质量保证

### 代码改进
- ✅ 添加了 `find_psql()` 函数 - 自动查找psql
- ✅ 添加了 `check_postgresql()` 函数 - 验证安装
- ✅ 改进了 `run_psql()` - 更好的错误处理
- ✅ 改进了 `run_psql_file()` - 文件检查
- ✅ 添加了 `cmd_check()` - 完整环境检查
- ✅ 添加了 `cmd_version()` - 版本信息

### 新增常量
- ✅ `COMMON_PG_PATHS` - PostgreSQL常见路径
- ✅ `DB_PASSWORD` - 密码配置
- ✅ `CYAN` - 新颜色（警告）

### 改进帮助文档
- ✅ 添加推荐流程
- ✅ 添加配置说明
- ✅ 更详细的示例

---

## ✨ 使用建议

### 推荐工作流

```bash
# 1. 首次运行 - 检查环境
python cli.py check

# 2. 如果需要，设置PATH和密码
set PATH=%PATH%;C:\Program Files\PostgreSQL\15\bin
set PGPASSWORD=your_password

# 3. 初始化数据库
python cli.py init

# 4. 验证安装
python cli.py status

# 5. 开始使用
python cli.py list
```

### 日常使用

```bash
# 快速查看
python cli.py status
python cli.py urgent

# 搜索和查询
python cli.py search 关键词
python cli.py show evt_001

# 维护操作
python cli.py backup
python cli.py test
```

---

**测试完成后，CLI工具已就绪，可以安全地用于后续API开发！** ✅

