"""
数据库操作层 - Database Access Layer
提供数据库CRUD操作的核心类和方法
"""

import sqlite3
import os
from typing import List, Optional, Dict, Any
from datetime import datetime
from contextlib import contextmanager
import config as app_config


class DatabaseManager:
    """数据库管理器 - 单例模式"""
    
    _instance = None
    _db_file = app_config.DATABASE_FILE
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(DatabaseManager, cls).__new__(cls)
        return cls._instance
    
    def __init__(self):
        self.db_file = self._db_file
        # 确保路径为绝对路径
        if not os.path.isabs(self.db_file):
            self.db_file = os.path.abspath(self.db_file)
    
    @contextmanager
    def get_connection(self):
        """获取数据库连接（上下文管理器）"""
        conn = sqlite3.connect(self.db_file)
        conn.row_factory = sqlite3.Row  # 支持字典式访问
        try:
            yield conn
            conn.commit()
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            conn.close()
    
    def execute_query(self, query: str, params: tuple = None) -> List[Dict]:
        """执行查询并返回结果"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
            
            rows = cursor.fetchall()
            return [dict(row) for row in rows]
    
    def execute_update(self, query: str, params: tuple = None) -> int:
        """执行更新/插入/删除操作，返回影响的行数"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
            return cursor.rowcount
    
    def execute_insert(self, query: str, params: tuple = None) -> int:
        """执行插入操作，返回最后插入的行ID"""
        with self.get_connection() as conn:
            cursor = conn.cursor()
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
            return cursor.lastrowid


class EventRepository:
    """事件数据仓库 - 事件相关的数据库操作"""
    
    def __init__(self):
        self.db = DatabaseManager()
    
    def _normalize_status(self, status: str) -> str:
        """标准化状态值：将数据库中的'pending'转换为API层的'in_progress'
        
        这是为了保持向后兼容性，因为数据库schema中使用了'pending'，
        但API模型使用'in_progress'和'completed'
        """
        if status == 'pending':
            return 'in_progress'
        return status
    
    def _denormalize_status(self, status: str) -> str:
        """反标准化状态值：将API层的'in_progress'转换为数据库的'pending'
        
        在写入数据库时使用，因为数据库CHECK约束只允许'pending'和'completed'
        """
        if status == 'in_progress':
            return 'pending'
        return status
    
    def _parse_datetime(self, value: Any) -> Optional[datetime]:
        """解析datetime值，支持字符串和datetime对象"""
        if value is None:
            return None
        if isinstance(value, datetime):
            return value
        if isinstance(value, str):
            try:
                # 尝试解析ISO格式的datetime字符串
                return datetime.fromisoformat(value.replace('Z', '+00:00'))
            except (ValueError, AttributeError):
                # 如果解析失败，尝试其他格式
                try:
                    return datetime.strptime(value, '%Y-%m-%d %H:%M:%S')
                except ValueError:
                    return None
        return None
    
    def _normalize_event(self, event: Dict) -> Optional[Dict]:
        """标准化事件数据，转换状态值和datetime字段
        
        如果created_at或updated_at为None（数据库中的NULL值），使用当前时间作为默认值
        因为事件必须有有效的创建和更新时间
        """
        if not event:
            return None
        
        event = event.copy()  # 避免修改原始字典
        
        # 转换状态值
        if 'status' in event:
            event['status'] = self._normalize_status(event['status'])
        
        # 转换datetime字段
        # created_at 和 updated_at 是必需的，如果为None则使用当前时间
        if 'created_at' in event:
            parsed_datetime = self._parse_datetime(event['created_at'])
            if parsed_datetime is None:
                # 如果created_at是None，使用当前时间作为默认值
                parsed_datetime = datetime.now()
            event['created_at'] = parsed_datetime
        
        if 'updated_at' in event:
            parsed_datetime = self._parse_datetime(event['updated_at'])
            if parsed_datetime is None:
                # 如果updated_at是None，使用当前时间作为默认值
                parsed_datetime = datetime.now()
            event['updated_at'] = parsed_datetime
        
        # urgent_deadline 是可选的，可以为None
        if 'urgent_deadline' in event:
            event['urgent_deadline'] = self._parse_datetime(event['urgent_deadline'])
        
        return event
    
    def _normalize_events(self, events: List[Dict]) -> List[Dict]:
        """标准化事件列表，转换所有事件的状态值和datetime字段，过滤掉无效记录"""
        normalized = []
        for event in events:
            normalized_event = self._normalize_event(event)
            # 只添加有效的事件（normalize_event返回None表示无效）
            if normalized_event is not None:
                normalized.append(normalized_event)
        return normalized
    
    def get_all(self, limit: int = 10, offset: int = 0, exclude_completed: bool = False) -> List[Dict]:
        """获取所有事件（分页）
        
        Args:
            limit: 每页数量
            offset: 偏移量
            exclude_completed: 是否排除已完成的事件
        
        排序逻辑：
        - 紧急事件置顶（is_urgent DESC）
        - 然后按创建时间倒序排序（created_at DESC），从晚到早
        - 使用创建时间而不是更新时间，避免操作后改变排序
        """
        if exclude_completed:
            query = """
                SELECT 
                    id, title, order_number, creator, description,
                    status, is_urgent, urgent_deadline,
                    created_at, updated_at
                FROM events
                WHERE status != 'completed'
                ORDER BY is_urgent DESC, created_at DESC
                LIMIT ? OFFSET ?
            """
        else:
            query = """
                SELECT 
                    id, title, order_number, creator, description,
                    status, is_urgent, urgent_deadline,
                    created_at, updated_at
                FROM events
                ORDER BY is_urgent DESC, created_at DESC
                LIMIT ? OFFSET ?
            """
        results = self.db.execute_query(query, (limit, offset))
        return self._normalize_events(results)
    
    def get_count(self, exclude_completed: bool = False) -> int:
        """获取事件总数
        
        Args:
            exclude_completed: 是否排除已完成的事件
        """
        if exclude_completed:
            query = "SELECT COUNT(*) as count FROM events WHERE status != 'completed'"
        else:
            query = "SELECT COUNT(*) as count FROM events"
        result = self.db.execute_query(query)
        return result[0]['count'] if result else 0
    
    def get_completed(self, limit: int = 10, offset: int = 0) -> List[Dict]:
        """获取已完成的事件（分页）
        
        按完成时间倒序排序（刚完成的在前面）。
        当事件状态更新为completed时，updated_at字段会被更新，因此按updated_at DESC排序即可。
        """
        query = """
            SELECT 
                id, title, order_number, creator, description,
                status, is_urgent, urgent_deadline,
                created_at, updated_at
            FROM events
            WHERE status = 'completed'
            ORDER BY updated_at DESC
            LIMIT ? OFFSET ?
        """
        results = self.db.execute_query(query, (limit, offset))
        return self._normalize_events(results)
    
    def get_completed_count(self) -> int:
        """获取已完成事件总数"""
        query = "SELECT COUNT(*) as count FROM events WHERE status = 'completed'"
        result = self.db.execute_query(query)
        return result[0]['count'] if result else 0
    
    def get_by_id(self, event_id: str) -> Optional[Dict]:
        """根据ID获取事件"""
        query = """
            SELECT 
                id, title, order_number, creator, description,
                status, is_urgent, urgent_deadline,
                created_at, updated_at
            FROM events
            WHERE id = ?
        """
        results = self.db.execute_query(query, (event_id,))
        if results:
            return self._normalize_event(results[0])
        return None
    
    def create(self, event_data: Dict) -> str:
        """创建新事件"""
        query = """
            INSERT INTO events (
                id, title, order_number, creator, description,
                status, is_urgent, urgent_deadline,
                created_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """
        
        event_id = self._generate_event_id()
        now = datetime.now().isoformat()
        
        # 转换状态值：API层的'in_progress'需要转换为数据库的'pending'
        status = event_data.get('status', 'in_progress')
        db_status = self._denormalize_status(status)
        
        params = (
            event_id,
            event_data['title'],
            event_data['order_number'],
            event_data['creator'],
            event_data.get('description'),
            db_status,
            event_data.get('is_urgent', False),
            event_data.get('urgent_deadline'),
            now,
            now
        )
        
        self.db.execute_insert(query, params)
        return event_id
    
    def update(self, event_id: str, event_data: Dict) -> bool:
        """更新事件"""
        # 构建动态更新语句
        fields = []
        params = []
        
        if 'title' in event_data:
            fields.append("title = ?")
            params.append(event_data['title'])
        
        if 'description' in event_data:
            fields.append("description = ?")
            params.append(event_data['description'])
        
        if 'status' in event_data:
            fields.append("status = ?")
            # 转换状态值：API层的'in_progress'需要转换为数据库的'pending'
            db_status = self._denormalize_status(event_data['status'])
            params.append(db_status)
        
        if 'is_urgent' in event_data:
            fields.append("is_urgent = ?")
            params.append(event_data['is_urgent'])
        
        if 'urgent_deadline' in event_data:
            fields.append("urgent_deadline = ?")
            params.append(event_data['urgent_deadline'])
        
        if not fields:
            return False
        
        fields.append("updated_at = ?")
        params.append(datetime.now().isoformat())
        
        params.append(event_id)
        
        query = f"UPDATE events SET {', '.join(fields)} WHERE id = ?"
        
        rows_affected = self.db.execute_update(query, tuple(params))
        return rows_affected > 0
    
    def delete(self, event_id: str) -> bool:
        """删除事件"""
        query = "DELETE FROM events WHERE id = ?"
        rows_affected = self.db.execute_update(query, (event_id,))
        return rows_affected > 0
    
    def search(self, keyword: str, limit: int = 10) -> List[Dict]:
        """搜索事件（支持标题、工单号、创建人、描述的部分匹配）"""
        query = """
            SELECT 
                id, title, order_number, creator, description,
                status, is_urgent, urgent_deadline,
                created_at, updated_at
            FROM events
            WHERE title LIKE ? 
               OR order_number LIKE ?
               OR creator LIKE ?
               OR description LIKE ?
            ORDER BY updated_at DESC
            LIMIT ?
        """
        pattern = f'%{keyword}%'
        results = self.db.execute_query(query, (pattern, pattern, pattern, pattern, limit))
        return self._normalize_events(results)
    
    def get_urgent(self) -> List[Dict]:
        """获取所有紧急事件
        
        按更新时间倒序排序（刚更新的在前面），和历史事件的排序逻辑一致。
        """
        query = """
            SELECT 
                id, title, order_number, creator, description,
                status, is_urgent, urgent_deadline,
                created_at, updated_at,
                CASE 
                    WHEN datetime(urgent_deadline) < datetime('now') THEN 1
                    ELSE 0
                END as is_overdue
            FROM events
            WHERE is_urgent = 1 AND status != 'completed'
            ORDER BY updated_at DESC
        """
        results = self.db.execute_query(query)
        return self._normalize_events(results)
    
    def get_stats(self) -> Dict:
        """获取统计信息
        
        注意：统计查询需要同时考虑'pending'和'in_progress'状态，
        因为数据库中可能存在'pending'状态的事件
        """
        queries = {
            'total_events': "SELECT COUNT(*) as count FROM events",
            # 统计进行中事件时，需要同时包含'pending'和'in_progress'
            'in_progress_events': "SELECT COUNT(*) as count FROM events WHERE status IN ('pending', 'in_progress')",
            'completed_events': "SELECT COUNT(*) as count FROM events WHERE status = 'completed'",
            # 紧急事件统计也需要考虑'pending'状态
            'urgent_events': "SELECT COUNT(*) as count FROM events WHERE is_urgent = 1 AND status != 'completed'",
            # 今日跟进：今天创建的跟进记录数量
            'today_followups': "SELECT COUNT(*) as count FROM followups WHERE DATE(created_at) = DATE('now')",
            # 今日完成：今天完成的事件数量（status变为completed的日期）
            'today_completed': "SELECT COUNT(*) as count FROM events WHERE status = 'completed' AND DATE(updated_at) = DATE('now')",
        }
        
        stats = {}
        for key, query in queries.items():
            result = self.db.execute_query(query)
            stats[key] = result[0]['count'] if result else 0
        
        return stats
    
    def _generate_event_id(self) -> str:
        """生成事件ID"""
        # 获取当前最大序号
        query = "SELECT MAX(CAST(SUBSTR(id, 5) AS INTEGER)) as max_num FROM events WHERE id LIKE 'evt_%'"
        result = self.db.execute_query(query)
        
        if result and result[0]['max_num']:
            next_num = result[0]['max_num'] + 1
        else:
            next_num = 1
        
        return f"evt_{next_num:03d}"


class FollowupRepository:
    """跟进记录数据仓库"""
    
    def __init__(self):
        self.db = DatabaseManager()
    
    def _parse_datetime(self, value: Any) -> Optional[datetime]:
        """解析datetime值，支持字符串和datetime对象"""
        if value is None:
            return None
        if isinstance(value, datetime):
            return value
        if isinstance(value, str):
            try:
                # 尝试解析ISO格式的datetime字符串
                return datetime.fromisoformat(value.replace('Z', '+00:00'))
            except (ValueError, AttributeError):
                # 如果解析失败，尝试其他格式
                try:
                    return datetime.strptime(value, '%Y-%m-%d %H:%M:%S')
                except ValueError:
                    return None
        return None
    
    def _normalize_followup(self, followup: Dict) -> Optional[Dict]:
        """标准化跟进记录数据，转换datetime字段
        
        如果created_at为None（数据库中的NULL值），返回None表示无效记录
        """
        if not followup:
            return None
        
        followup = followup.copy()  # 避免修改原始字典
        
        # 转换datetime字段
        if 'created_at' in followup:
            parsed_datetime = self._parse_datetime(followup['created_at'])
            # 如果created_at是None（数据库中的NULL），这条记录无效，返回None
            if parsed_datetime is None:
                return None
            followup['created_at'] = parsed_datetime
        else:
            # 如果没有created_at字段，也视为无效记录
            return None
        
        return followup
    
    def _normalize_followups(self, followups: List[Dict]) -> List[Dict]:
        """标准化跟进记录列表，转换所有记录的datetime字段，过滤掉无效记录"""
        normalized = []
        for followup in followups:
            normalized_followup = self._normalize_followup(followup)
            # 只添加有效的跟进记录（created_at不为None）
            if normalized_followup is not None:
                normalized.append(normalized_followup)
        return normalized
    
    def get_by_event(self, event_id: str) -> List[Dict]:
        """获取指定事件的所有跟进记录"""
        query = """
            SELECT 
                id, event_id, follower, content, created_at
            FROM followups
            WHERE event_id = ?
            ORDER BY created_at ASC
        """
        results = self.db.execute_query(query, (event_id,))
        return self._normalize_followups(results)
    
    def get_by_id(self, followup_id: str) -> Optional[Dict]:
        """根据ID获取跟进记录"""
        query = """
            SELECT 
                id, event_id, follower, content, created_at
            FROM followups
            WHERE id = ?
        """
        results = self.db.execute_query(query, (followup_id,))
        if results:
            return self._normalize_followup(results[0])
        return None
    
    def create(self, followup_data: Dict) -> str:
        """创建跟进记录，并更新关联事件的updated_at"""
        followup_id = self._generate_followup_id(followup_data['event_id'])
        
        query = """
            INSERT INTO followups (id, event_id, follower, content, created_at)
            VALUES (?, ?, ?, ?, ?)
        """
        
        now = datetime.now().isoformat()
        params = (
            followup_id,
            followup_data['event_id'],
            followup_data['follower'],
            followup_data['content'],
            now
        )
        
        self.db.execute_insert(query, params)
        
        # 更新关联事件的updated_at
        update_event_query = "UPDATE events SET updated_at = ? WHERE id = ?"
        self.db.execute_update(update_event_query, (now, followup_data['event_id']))
        
        return followup_id
    
    def delete(self, followup_id: str) -> bool:
        """删除跟进记录，并更新关联事件的updated_at"""
        # 先获取跟进记录关联的事件ID
        followup = self.get_by_id(followup_id)
        if not followup:
            return False
        
        event_id = followup['event_id']
        
        # 删除跟进记录
        query = "DELETE FROM followups WHERE id = ?"
        rows_affected = self.db.execute_update(query, (followup_id,))
        
        if rows_affected > 0:
            # 更新关联事件的updated_at
            now = datetime.now().isoformat()
            update_event_query = "UPDATE events SET updated_at = ? WHERE id = ?"
            self.db.execute_update(update_event_query, (now, event_id))
        
        return rows_affected > 0
    
    def get_latest(self, limit: int = 10) -> List[Dict]:
        """获取最新的跟进记录，包含事件标题和状态"""
        query = """
            SELECT 
                f.id, f.event_id, f.follower, f.content, f.created_at,
                e.title as event_title, e.status as event_status
            FROM followups f
            JOIN events e ON f.event_id = e.id
            ORDER BY f.created_at DESC
            LIMIT ?
        """
        results = self.db.execute_query(query, (limit,))
        normalized = self._normalize_followups(results)
        # 标准化状态值：将数据库的'pending'转换为API层的'in_progress'
        for result in normalized:
            if result.get('event_status') == 'pending':
                result['event_status'] = 'in_progress'
        return normalized
    
    def _generate_followup_id(self, event_id: str) -> str:
        """生成跟进记录ID"""
        # 从event_id中提取序号（如 evt_002 -> 002）
        event_num = event_id.replace('evt_', '') if event_id.startswith('evt_') else event_id
        
        # 获取该事件下当前最大序号
        # ID格式: flw_{event_num}_{sequence:03d}
        # 例如: flw_002_001, flw_002_002
        query = """
            SELECT MAX(CAST(SUBSTR(id, -3) AS INTEGER)) as max_num 
            FROM followups 
            WHERE event_id = ? AND id LIKE ?
        """
        pattern = f'flw_{event_num}_%'
        result = self.db.execute_query(query, (event_id, pattern))
        
        if result and result[0]['max_num'] is not None:
            next_num = result[0]['max_num'] + 1
        else:
            next_num = 1
        
        return f"flw_{event_num}_{next_num:03d}"


class BackupManager:
    """备份管理器"""
    
    def __init__(self):
        self.db_file = app_config.DATABASE_FILE
    
    def create_backup(self) -> Dict[str, Any]:
        """创建数据库备份"""
        import shutil
        
        if not os.path.exists(self.db_file):
            raise FileNotFoundError("数据库文件不存在")
        
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        # 确保备份目录存在
        backup_dir = getattr(app_config, "BACKUP_DIR", os.path.dirname(self.db_file))
        os.makedirs(backup_dir, exist_ok=True)
        backup_file = os.path.join(backup_dir, f"backup_{timestamp}.db")
        
        shutil.copy2(self.db_file, backup_file)
        
        # 获取文件大小
        size = os.path.getsize(backup_file)
        size_mb = size / 1024 / 1024
        
        return {
            "backup_file": os.path.basename(backup_file),
            "file_size": round(size_mb, 2),
            "timestamp": timestamp
        }

