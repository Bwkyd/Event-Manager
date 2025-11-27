"""
GraphQL API 入口
可选的GraphQL实现（替代REST API）
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from strawberry.fastapi import GraphQLRouter
import uvicorn

from graphql_schema import schema


# 创建FastAPI应用
app = FastAPI(
    title="事件管理系统 GraphQL API",
    description="基于GraphQL的事件管理API",
    version="1.0.0"
)

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 添加GraphQL路由
graphql_app = GraphQLRouter(schema)
app.include_router(graphql_app, prefix="/graphql")


@app.get("/")
async def root():
    """根路径"""
    return {
        "service": "事件管理系统 GraphQL API",
        "version": "1.0.0",
        "graphql_endpoint": "/graphql",
        "graphql_playground": "/graphql (支持 GraphQL Playground)"
    }


@app.get("/health")
async def health_check():
    """健康检查"""
    return {"status": "healthy"}


if __name__ == "__main__":
    print("=" * 60)
    print("事件管理系统 GraphQL API 服务")
    print("=" * 60)
    print("GraphQL端点: http://localhost:8000/graphql")
    print("GraphQL Playground: http://localhost:8000/graphql")
    print("=" * 60)
    
    uvicorn.run(
        "graphql_main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )

