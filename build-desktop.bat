@echo off
REM 打包桌面应用脚本
echo ================================================
echo 事件管理系统 - 打包桌面应用
echo ================================================
echo.

REM 检查 pake 是否安装
pake --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 pake，请先安装:
    echo Windows: scoop install pake
    echo 或访问: https://github.com/tw93/Pake
    pause
    exit /b 1
)

echo [步骤 1/3] 构建前端应用...
cd frontend
call npm run build
if errorlevel 1 (
    echo [错误] 前端构建失败
    pause
    exit /b 1
)

echo.
echo [步骤 2/3] 检查构建产物...
if not exist "dist\index.html" (
    echo [错误] 构建产物不存在
    pause
    exit /b 1
)

echo.
echo [步骤 3/3] 使用 pake 打包桌面应用...
echo 应用名称: EventManagement
echo 窗口大小: 1200x800
echo.

REM 使用 pake 打包
pake dist/index.html --name "EventManagement" --use-local-file --width 1200 --height 800

if errorlevel 1 (
    echo [错误] 打包失败
    pause
    exit /b 1
)

echo.
echo ================================================
echo 打包完成！
echo ================================================
echo 安装程序位置: frontend\EventManagement.msi
echo.
echo [提示] 双击 MSI 文件进行安装
echo [提示] 安装后需要启动后端服务才能正常使用
echo.
pause

