#!/bin/bash
# 启动前后端开发服务 (Linux/Mac)

echo "================================================"
echo "事件管理系统 - 启动开发服务"
echo "================================================"
echo ""

# 检查Python是否安装
if ! command -v python3 &> /dev/null; then
    echo "[错误] 未找到Python3，请先安装Python 3.7+"
    exit 1
fi

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "[错误] 未找到Node.js，请先安装Node.js"
    exit 1
fi

# 获取脚本所在目录
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "[信息] 正在启动后端服务 (端口 8000)..."
cd "$SCRIPT_DIR/api"
python3 run.py &
BACKEND_PID=$!
echo "后端服务 PID: $BACKEND_PID"

# 等待后端启动
sleep 3

echo "[信息] 正在启动前端服务 (端口 3000)..."
cd "$SCRIPT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!
echo "前端服务 PID: $FRONTEND_PID"

echo ""
echo "================================================"
echo "服务启动信息："
echo "================================================"
echo "后端 API:     http://localhost:8000"
echo "API 文档:     http://localhost:8000/docs"
echo "前端应用:     http://localhost:3000"
echo "================================================"
echo ""
echo "[提示] 后端服务 PID: $BACKEND_PID"
echo "[提示] 前端服务 PID: $FRONTEND_PID"
echo "[提示] 使用 kill $BACKEND_PID $FRONTEND_PID 可停止服务"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待中断信号
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM

# 保持脚本运行
wait

