@echo off
REM SQLite版本快速测试脚本

echo ========================================
echo 事件管理系统 - SQLite版本测试
echo ========================================
echo.

echo [1/6] 检查环境...
python cli.py check
if errorlevel 1 (
    echo 环境检查失败
    pause
    exit /b 1
)
echo.

echo [2/6] 查看状态...
python cli.py status
echo.

echo [3/6] 列出事件...
python cli.py list
echo.

echo [4/6] 查看紧急事件...
python cli.py urgent
echo.

echo [5/6] 查看事件详情...
python cli.py show evt_001
echo.

echo [6/6] 备份数据库...
python cli.py backup
echo.

echo ========================================
echo 所有测试完成！
echo ========================================
echo.
echo 数据库文件: kefu.db
echo 备份文件: backup_*.db
echo.
pause

