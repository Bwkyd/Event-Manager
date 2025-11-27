#!/usr/bin/env python3
"""
API服务启动脚本
可以通过命令行参数自定义配置
"""

import sys
import os
import argparse
import uvicorn

# 添加父目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from config import HOST, PORT, DEBUG, LOG_LEVEL


def main():
    """主函数"""
    parser = argparse.ArgumentParser(description='事件管理系统 API 服务')
    parser.add_argument(
        '--host',
        default=HOST,
        help=f'服务器地址（默认: {HOST}）'
    )
    parser.add_argument(
        '--port',
        type=int,
        default=PORT,
        help=f'服务器端口（默认: {PORT}）'
    )
    parser.add_argument(
        '--reload',
        action='store_true',
        default=DEBUG,
        help='启用热重载（开发模式）'
    )
    parser.add_argument(
        '--log-level',
        default=LOG_LEVEL.lower(),
        choices=['critical', 'error', 'warning', 'info', 'debug'],
        help=f'日志级别（默认: {LOG_LEVEL.lower()}）'
    )
    
    args = parser.parse_args()
    
    # 打印启动信息
    print("=" * 60)
    print("事件管理系统 API 服务".center(60))
    print("=" * 60)
    print(f"服务地址: http://{args.host}:{args.port}")
    print(f"API文档: http://{args.host}:{args.port}/docs")
    print(f"ReDoc文档: http://{args.host}:{args.port}/redoc")
    print(f"热重载: {'启用' if args.reload else '禁用'}")
    print(f"日志级别: {args.log_level.upper()}")
    print("=" * 60)
    print("\n按 Ctrl+C 停止服务\n")
    
    # 启动服务
    uvicorn.run(
        "main:app",
        host=args.host,
        port=args.port,
        reload=args.reload,
        log_level=args.log_level
    )


if __name__ == "__main__":
    main()

