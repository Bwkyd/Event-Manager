"""
配置文件 - API服务配置
"""

import os
from pathlib import Path

# 项目根目录
BASE_DIR = Path(__file__).resolve().parent.parent

# 数据库配置
DATABASE_FILE = os.path.join(BASE_DIR, "kefu.db")

# API配置
API_TITLE = "事件管理系统 API"
API_DESCRIPTION = "客服事件跟进管理系统的RESTful API"
API_VERSION = "1.0.0"

# 服务器配置
HOST = "0.0.0.0"
PORT = 8000
DEBUG = True  # 生产环境应设为False

# CORS配置
CORS_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:8080",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8080",
]

# 分页配置
DEFAULT_PAGE_SIZE = 10
MAX_PAGE_SIZE = 100

# 备份目录
BACKUP_DIR = os.path.join(BASE_DIR, "backups")

# 日志配置
LOG_LEVEL = "INFO"
LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"

