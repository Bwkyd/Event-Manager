"""
数据模型 - Pydantic Models
定义API请求和响应的数据结构
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class EventStatus(str, Enum):
    """事件状态枚举"""
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"


class EventBase(BaseModel):
    """事件基础模型"""
    title: str = Field(..., min_length=1, max_length=200, description="事件标题")
    order_number: str = Field(..., description="工单号")
    creator: str = Field(..., description="创建人")
    description: Optional[str] = Field(None, description="事件描述")
    is_urgent: bool = Field(False, description="是否紧急")
    urgent_deadline: Optional[datetime] = Field(None, description="紧急截止时间")
    status: EventStatus = Field(EventStatus.IN_PROGRESS, description="事件状态")


class EventCreate(EventBase):
    """创建事件请求模型"""
    pass


class EventUpdate(BaseModel):
    """更新事件请求模型"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    status: Optional[EventStatus] = None
    is_urgent: Optional[bool] = None
    urgent_deadline: Optional[datetime] = None


class EventResponse(EventBase):
    """事件响应模型"""
    id: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class EventListItem(BaseModel):
    """事件列表项模型"""
    id: str
    title: str
    order_number: str
    status: str
    is_urgent: bool
    created_at: datetime
    creator: str
    description: Optional[str] = None


class FollowupBase(BaseModel):
    """跟进记录基础模型"""
    follower: str = Field(..., description="跟进人")
    content: str = Field(..., min_length=1, description="跟进内容")


class FollowupCreate(FollowupBase):
    """创建跟进记录请求模型"""
    event_id: str = Field(..., description="关联的事件ID")


class FollowupResponse(FollowupBase):
    """跟进记录响应模型"""
    id: str
    event_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class EventDetailResponse(EventResponse):
    """事件详情响应模型（包含跟进记录）"""
    followups: List[FollowupResponse] = []


class DatabaseStats(BaseModel):
    """数据库统计信息模型"""
    total_events: int = Field(..., description="事件总数")
    in_progress_events: int = Field(..., description="进行中事件数")
    completed_events: int = Field(..., description="已完成事件数")
    urgent_events: int = Field(..., description="紧急事件数")
    today_followups: int = Field(..., description="今日跟进数")
    today_completed: int = Field(..., description="今日完成数")


class SearchQuery(BaseModel):
    """搜索查询模型"""
    keyword: str = Field(..., min_length=1, description="搜索关键词")
    limit: int = Field(10, ge=1, le=100, description="返回结果数量限制")


class PaginationParams(BaseModel):
    """分页参数模型"""
    page: int = Field(1, ge=1, description="页码")
    page_size: int = Field(10, ge=1, le=100, description="每页数量")


class PaginatedResponse(BaseModel):
    """分页响应模型"""
    items: List[EventListItem] = Field(..., description="事件列表")
    total: int = Field(..., description="总记录数")
    page: int = Field(..., description="当前页码")
    page_size: int = Field(..., description="每页数量")
    total_pages: int = Field(..., description="总页数")


class ApiResponse(BaseModel):
    """通用API响应模型"""
    success: bool = Field(..., description="请求是否成功")
    message: str = Field(..., description="响应消息")
    data: Optional[dict] = Field(None, description="响应数据")


class BackupResponse(BaseModel):
    """备份响应模型"""
    backup_file: str = Field(..., description="备份文件名")
    file_size: float = Field(..., description="文件大小(MB)")
    timestamp: str = Field(..., description="备份时间戳")

