"""
GraphQL Schema 定义
可选的GraphQL API实现（使用Strawberry）
"""

from typing import List, Optional
from datetime import datetime
import strawberry
from database import EventRepository, FollowupRepository


# ============================================================================
# GraphQL 类型定义
# ============================================================================

@strawberry.type
class Event:
    """事件类型"""
    id: str
    title: str
    order_number: str
    creator: str
    description: Optional[str]
    status: str
    is_urgent: bool
    urgent_deadline: Optional[datetime]
    created_at: datetime
    updated_at: datetime


@strawberry.type
class Followup:
    """跟进记录类型"""
    id: str
    event_id: str
    follower: str
    content: str
    created_at: datetime


@strawberry.type
class EventDetail:
    """事件详情类型（包含跟进记录）"""
    id: str
    title: str
    order_number: str
    creator: str
    description: Optional[str]
    status: str
    is_urgent: bool
    urgent_deadline: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    followups: List[Followup]


@strawberry.type
class Stats:
    """统计信息类型"""
    total_events: int
    pending_events: int
    in_progress_events: int
    completed_events: int
    urgent_events: int
    total_followups: int


# ============================================================================
# GraphQL 输入类型
# ============================================================================

@strawberry.input
class CreateEventInput:
    """创建事件输入"""
    title: str
    order_number: str
    creator: str
    description: Optional[str] = None
    is_urgent: bool = False
    urgent_deadline: Optional[datetime] = None
    status: str = "pending"


@strawberry.input
class UpdateEventInput:
    """更新事件输入"""
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    is_urgent: Optional[bool] = None
    urgent_deadline: Optional[datetime] = None


@strawberry.input
class CreateFollowupInput:
    """创建跟进记录输入"""
    event_id: str
    follower: str
    content: str


# ============================================================================
# GraphQL 查询
# ============================================================================

@strawberry.type
class Query:
    """GraphQL 查询"""
    
    @strawberry.field
    def stats(self) -> Stats:
        """获取统计信息"""
        repo = EventRepository()
        stats_data = repo.get_stats()
        return Stats(**stats_data)
    
    @strawberry.field
    def events(
        self,
        page: int = 1,
        page_size: int = 10
    ) -> List[Event]:
        """获取事件列表"""
        repo = EventRepository()
        offset = (page - 1) * page_size
        events_data = repo.get_all(limit=page_size, offset=offset)
        return [Event(**event) for event in events_data]
    
    @strawberry.field
    def event(self, event_id: str) -> Optional[EventDetail]:
        """获取事件详情"""
        event_repo = EventRepository()
        followup_repo = FollowupRepository()
        
        event_data = event_repo.get_by_id(event_id)
        if not event_data:
            return None
        
        followups_data = followup_repo.get_by_event(event_id)
        followups = [Followup(**f) for f in followups_data]
        
        return EventDetail(
            **event_data,
            followups=followups
        )
    
    @strawberry.field
    def search_events(
        self,
        keyword: str,
        limit: int = 10
    ) -> List[Event]:
        """搜索事件"""
        repo = EventRepository()
        events_data = repo.search(keyword, limit)
        return [Event(**event) for event in events_data]
    
    @strawberry.field
    def urgent_events(self) -> List[Event]:
        """获取紧急事件"""
        repo = EventRepository()
        events_data = repo.get_urgent()
        return [Event(**event) for event in events_data]
    
    @strawberry.field
    def followups(self, event_id: str) -> List[Followup]:
        """获取事件的跟进记录"""
        repo = FollowupRepository()
        followups_data = repo.get_by_event(event_id)
        return [Followup(**f) for f in followups_data]
    
    @strawberry.field
    def latest_followups(self, limit: int = 10) -> List[Followup]:
        """获取最新的跟进记录"""
        repo = FollowupRepository()
        followups_data = repo.get_latest(limit)
        return [Followup(**f) for f in followups_data]


# ============================================================================
# GraphQL 变更
# ============================================================================

@strawberry.type
class Mutation:
    """GraphQL 变更"""
    
    @strawberry.mutation
    def create_event(self, input: CreateEventInput) -> Event:
        """创建事件"""
        repo = EventRepository()
        event_data = {
            'title': input.title,
            'order_number': input.order_number,
            'creator': input.creator,
            'description': input.description,
            'is_urgent': input.is_urgent,
            'urgent_deadline': input.urgent_deadline,
            'status': input.status
        }
        event_id = repo.create(event_data)
        created_event = repo.get_by_id(event_id)
        return Event(**created_event)
    
    @strawberry.mutation
    def update_event(
        self,
        event_id: str,
        input: UpdateEventInput
    ) -> Optional[Event]:
        """更新事件"""
        repo = EventRepository()
        
        # 检查事件是否存在
        existing_event = repo.get_by_id(event_id)
        if not existing_event:
            return None
        
        # 构建更新数据
        update_data = {}
        if input.title is not None:
            update_data['title'] = input.title
        if input.description is not None:
            update_data['description'] = input.description
        if input.status is not None:
            update_data['status'] = input.status
        if input.is_urgent is not None:
            update_data['is_urgent'] = input.is_urgent
        if input.urgent_deadline is not None:
            update_data['urgent_deadline'] = input.urgent_deadline
        
        success = repo.update(event_id, update_data)
        if not success:
            return None
        
        updated_event = repo.get_by_id(event_id)
        return Event(**updated_event)
    
    @strawberry.mutation
    def delete_event(self, event_id: str) -> bool:
        """删除事件"""
        repo = EventRepository()
        return repo.delete(event_id)
    
    @strawberry.mutation
    def create_followup(self, input: CreateFollowupInput) -> Optional[Followup]:
        """创建跟进记录"""
        event_repo = EventRepository()
        followup_repo = FollowupRepository()
        
        # 检查事件是否存在
        event = event_repo.get_by_id(input.event_id)
        if not event:
            return None
        
        followup_data = {
            'event_id': input.event_id,
            'follower': input.follower,
            'content': input.content
        }
        followup_id = followup_repo.create(followup_data)
        created_followup = followup_repo.get_by_id(followup_id)
        return Followup(**created_followup)
    
    @strawberry.mutation
    def delete_followup(self, followup_id: str) -> bool:
        """删除跟进记录"""
        repo = FollowupRepository()
        return repo.delete(followup_id)


# ============================================================================
# Schema 定义
# ============================================================================

schema = strawberry.Schema(query=Query, mutation=Mutation)

