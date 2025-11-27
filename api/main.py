"""
事件管理系统 - RESTful API
基于FastAPI框架的后端API服务
"""

from fastapi import FastAPI, HTTPException, Query, Path, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
import uvicorn

from models import (
    EventCreate, EventUpdate, EventResponse, EventListItem, EventDetailResponse,
    FollowupCreate, FollowupResponse, DatabaseStats, ApiResponse, BackupResponse,
    PaginatedResponse
)
from database import EventRepository, FollowupRepository, BackupManager

# 创建FastAPI应用实例
app = FastAPI(
    title="事件管理系统 API",
    description="客服事件跟进管理系统的RESTful API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS配置 - 允许前端跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境应该指定具体域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 初始化数据仓库
event_repo = EventRepository()
followup_repo = FollowupRepository()
backup_manager = BackupManager()


# ============================================================================
# 健康检查和状态端点
# ============================================================================

@app.get("/", tags=["系统"])
async def root():
    """API根路径 - 健康检查"""
    return {
        "service": "事件管理系统 API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/health", tags=["系统"])
async def health_check():
    """健康检查端点"""
    return {"status": "healthy"}


@app.get("/stats", response_model=DatabaseStats, tags=["系统"])
async def get_stats():
    """获取数据库统计信息"""
    try:
        stats = event_repo.get_stats()
        return DatabaseStats(**stats)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取统计信息失败: {str(e)}")


# ============================================================================
# 事件管理端点
# ============================================================================

@app.get("/api/events", response_model=PaginatedResponse, tags=["事件管理"])
async def list_events(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(10, ge=1, le=100, description="每页数量")
):
    """
    获取事件列表（分页，排除已完成事件）
    
    - **page**: 页码（从1开始）
    - **page_size**: 每页数量（1-100）
    
    返回分页信息，包括总数和总页数（不包含已完成事件）
    """
    try:
        offset = (page - 1) * page_size
        events = event_repo.get_all(limit=page_size, offset=offset, exclude_completed=True)
        total = event_repo.get_count(exclude_completed=True)
        total_pages = (total + page_size - 1) // page_size if total > 0 else 0
        
        return PaginatedResponse(
            items=events,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取事件列表失败: {str(e)}")


@app.get("/api/events/search", response_model=List[EventListItem], tags=["事件管理"])
async def search_events(
    keyword: str = Query(..., min_length=1, description="搜索关键词"),
    limit: int = Query(10, ge=1, le=100, description="返回结果数量")
):
    """
    搜索事件
    
    - **keyword**: 搜索关键词（在标题、工单号、创建人、描述中搜索，支持部分匹配）
    - **limit**: 返回结果数量限制
    """
    try:
        events = event_repo.search(keyword, limit)
        return events
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"搜索失败: {str(e)}")


@app.get("/api/events/urgent/list", response_model=List[dict], tags=["事件管理"])
async def get_urgent_events():
    """
    获取所有紧急事件
    
    返回所有标记为紧急且未完成的事件，按截止时间排序
    """
    try:
        events = event_repo.get_urgent()
        return events
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取紧急事件失败: {str(e)}")


@app.get("/api/events/completed", response_model=PaginatedResponse, tags=["事件管理"])
async def get_completed_events(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(10, ge=1, le=100, description="每页数量")
):
    """
    获取已完成事件列表（分页）
    
    - **page**: 页码（从1开始）
    - **page_size**: 每页数量（1-100）
    
    返回已完成事件的分页信息
    """
    try:
        offset = (page - 1) * page_size
        events = event_repo.get_completed(limit=page_size, offset=offset)
        total = event_repo.get_completed_count()
        total_pages = (total + page_size - 1) // page_size if total > 0 else 0
        
        return PaginatedResponse(
            items=events,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取已完成事件失败: {str(e)}")


@app.get("/api/events/{event_id}", response_model=EventDetailResponse, tags=["事件管理"])
async def get_event(
    event_id: str = Path(..., description="事件ID")
):
    """
    获取事件详情（包含跟进记录）
    
    - **event_id**: 事件ID（如: evt_001）
    """
    try:
        # 获取事件基本信息
        event = event_repo.get_by_id(event_id)
        if not event:
            raise HTTPException(status_code=404, detail=f"事件 {event_id} 不存在")
        
        # 获取跟进记录
        followups = followup_repo.get_by_event(event_id)
        event['followups'] = followups
        
        return event
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取事件详情失败: {str(e)}")


@app.post("/api/events", response_model=EventResponse, status_code=status.HTTP_201_CREATED, tags=["事件管理"])
async def create_event(event: EventCreate):
    """
    创建新事件
    
    - **title**: 事件标题（必填）
    - **order_number**: 工单号（必填）
    - **creator**: 创建人（必填）
    - **description**: 事件描述（可选）
    - **is_urgent**: 是否紧急（默认false）
    - **urgent_deadline**: 紧急截止时间（可选）
    - **status**: 事件状态（默认in_progress）
    """
    try:
        event_data = event.model_dump()
        event_id = event_repo.create(event_data)
        
        # 获取创建的事件
        created_event = event_repo.get_by_id(event_id)
        return created_event
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"创建事件失败: {str(e)}")


@app.put("/api/events/{event_id}", response_model=EventResponse, tags=["事件管理"])
async def update_event(
    event_id: str = Path(..., description="事件ID"),
    event: EventUpdate = None
):
    """
    更新事件信息
    
    - **event_id**: 事件ID
    - **title**: 事件标题（可选）
    - **description**: 事件描述（可选）
    - **status**: 事件状态（可选）
    - **is_urgent**: 是否紧急（可选）
    - **urgent_deadline**: 紧急截止时间（可选）
    """
    try:
        # 检查事件是否存在
        existing_event = event_repo.get_by_id(event_id)
        if not existing_event:
            raise HTTPException(status_code=404, detail=f"事件 {event_id} 不存在")
        
        # 更新事件
        event_data = event.model_dump(exclude_unset=True)
        if not event_data:
            raise HTTPException(status_code=400, detail="没有提供要更新的字段")
        
        success = event_repo.update(event_id, event_data)
        if not success:
            raise HTTPException(status_code=500, detail="更新失败")
        
        # 返回更新后的事件
        updated_event = event_repo.get_by_id(event_id)
        return updated_event
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"更新事件失败: {str(e)}")


@app.delete("/api/events/{event_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["事件管理"])
async def delete_event(
    event_id: str = Path(..., description="事件ID")
):
    """
    删除事件
    
    - **event_id**: 事件ID
    """
    try:
        # 检查事件是否存在
        event = event_repo.get_by_id(event_id)
        if not event:
            raise HTTPException(status_code=404, detail=f"事件 {event_id} 不存在")
        
        # 删除事件
        success = event_repo.delete(event_id)
        if not success:
            raise HTTPException(status_code=500, detail="删除失败")
        
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"删除事件失败: {str(e)}")


# ============================================================================
# 跟进记录管理端点
# ============================================================================

@app.get("/api/followups/{event_id}", response_model=List[FollowupResponse], tags=["跟进记录"])
async def get_followups(
    event_id: str = Path(..., description="事件ID")
):
    """
    获取指定事件的所有跟进记录
    
    - **event_id**: 事件ID
    """
    try:
        # 检查事件是否存在
        event = event_repo.get_by_id(event_id)
        if not event:
            raise HTTPException(status_code=404, detail=f"事件 {event_id} 不存在")
        
        followups = followup_repo.get_by_event(event_id)
        return followups
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取跟进记录失败: {str(e)}")


@app.post("/api/followups", response_model=FollowupResponse, status_code=status.HTTP_201_CREATED, tags=["跟进记录"])
async def create_followup(followup: FollowupCreate):
    """
    创建跟进记录
    
    - **event_id**: 关联的事件ID（必填）
    - **follower**: 跟进人（必填）
    - **content**: 跟进内容（必填）
    """
    try:
        # 检查事件是否存在
        event = event_repo.get_by_id(followup.event_id)
        if not event:
            raise HTTPException(status_code=404, detail=f"事件 {followup.event_id} 不存在")
        
        followup_data = followup.model_dump()
        followup_id = followup_repo.create(followup_data)
        
        # 获取创建的跟进记录
        created_followup = followup_repo.get_by_id(followup_id)
        return created_followup
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"创建跟进记录失败: {str(e)}")


@app.delete("/api/followups/{followup_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["跟进记录"])
async def delete_followup(
    followup_id: str = Path(..., description="跟进记录ID")
):
    """
    删除跟进记录
    
    - **followup_id**: 跟进记录ID
    """
    try:
        # 检查跟进记录是否存在
        followup = followup_repo.get_by_id(followup_id)
        if not followup:
            raise HTTPException(status_code=404, detail=f"跟进记录 {followup_id} 不存在")
        
        success = followup_repo.delete(followup_id)
        if not success:
            raise HTTPException(status_code=500, detail="删除失败")
        
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"删除跟进记录失败: {str(e)}")


@app.get("/api/followups/latest/list", response_model=List[dict], tags=["跟进记录"])
async def get_latest_followups(
    limit: int = Query(10, ge=1, le=50, description="返回结果数量")
):
    """
    获取最新的跟进记录
    
    - **limit**: 返回结果数量
    """
    try:
        followups = followup_repo.get_latest(limit)
        return followups
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取最新跟进记录失败: {str(e)}")


# ============================================================================
# 数据库管理端点
# ============================================================================

@app.post("/api/backup", response_model=BackupResponse, tags=["数据库管理"])
async def create_backup():
    """
    创建数据库备份
    
    生成一个带时间戳的数据库备份文件
    """
    try:
        backup_info = backup_manager.create_backup()
        return BackupResponse(**backup_info)
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"备份失败: {str(e)}")


# ============================================================================
# 异常处理
# ============================================================================

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """HTTP异常处理器"""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "message": exc.detail,
            "data": None
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """通用异常处理器"""
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": f"服务器内部错误: {str(exc)}",
            "data": None
        }
    )


# ============================================================================
# 启动服务
# ============================================================================

if __name__ == "__main__":
    print("=" * 60)
    print("事件管理系统 API 服务")
    print("=" * 60)
    print("API文档: http://localhost:8000/docs")
    print("ReDoc文档: http://localhost:8000/redoc")
    print("=" * 60)
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # 开发模式自动重载
        log_level="info"
    )

