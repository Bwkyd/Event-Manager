#!/bin/bash
# 打包桌面应用脚本 (Linux/Mac)

echo "================================================"
echo "事件管理系统 - 打包桌面应用"
echo "================================================"
echo ""

# 检查 pake 是否安装
if ! command -v pake &> /dev/null; then
    echo "[错误] 未找到 pake，请先安装:"
    echo "macOS: brew install pake"
    echo "Linux: cargo install pake"
    echo "或访问: https://github.com/tw93/Pake"
    exit 1
fi

echo "[步骤 1/3] 构建前端应用..."
cd frontend
npm run build
if [ $? -ne 0 ]; then
    echo "[错误] 前端构建失败"
    exit 1
fi

echo ""
echo "[步骤 2/3] 检查构建产物..."
if [ ! -f "dist/index.html" ]; then
    echo "[错误] 构建产物不存在"
    exit 1
fi

echo ""
echo "[步骤 3/3] 使用 pake 打包桌面应用..."
echo "应用名称: EventManagement"
echo "窗口大小: 1200x800"
echo ""

# 使用 pake 打包
pake dist/index.html --name "EventManagement" --use-local-file --width 1200 --height 800

if [ $? -ne 0 ]; then
    echo "[错误] 打包失败"
    exit 1
fi

echo ""
echo "================================================"
echo "打包完成！"
echo "================================================"
echo "安装程序位置: frontend/EventManagement"
echo ""
echo "[提示] 运行生成的应用文件"
echo "[提示] 需要启动后端服务才能正常使用"
echo ""

