@echo off
REM 启动API服务 - Windows批处理脚本
echo ================================================
echo 事件管理系统 API 服务启动脚本
echo ================================================
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到Python，请先安装Python 3.7+
    pause
    exit /b 1
)

REM 检查是否在api目录
if not exist "main.py" (
    echo [错误] 请在api目录下运行此脚本
    pause
    exit /b 1
)

REM 检查数据库文件
if not exist "..\kefu.db" (
    echo [警告] 未找到数据库文件，请先运行: python ..\cli.py init
    echo.
    pause
)

echo [信息] 启动API服务...
echo [信息] API文档: http://localhost:8000/docs
echo [信息] 按 Ctrl+C 停止服务
echo.

REM 启动服务
python main.py

pause

