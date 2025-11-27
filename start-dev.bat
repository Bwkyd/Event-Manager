@echo off
REM 启动前后端开发服务
echo ================================================
echo 事件管理系统 - 启动开发服务
echo ================================================
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到Python，请先安装Python 3.7+
    pause
    exit /b 1
)

REM 检查Node.js是否安装
node --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到Node.js，请先安装Node.js
    pause
    exit /b 1
)

echo [信息] 正在启动后端服务 (端口 8000)...
start "后端API服务" cmd /k "cd /d %~dp0api && python run.py"

REM 等待后端启动
timeout /t 3 /nobreak >nul

echo [信息] 正在启动前端服务 (端口 3000)...
start "前端开发服务器" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ================================================
echo 服务启动信息：
echo ================================================
echo 后端 API:     http://localhost:8000
echo API 文档:     http://localhost:8000/docs
echo 前端应用:     http://localhost:3000
echo ================================================
echo.
echo [提示] 两个服务已在新的命令行窗口中启动
echo [提示] 关闭对应的窗口即可停止相应的服务
echo.
pause

