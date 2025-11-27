// 事件状态
export type EventStatus = 'in_progress' | 'completed'

// 事件数据类型
export interface Event {
  id: string
  title: string
  order_number: string
  creator: string
  description?: string
  status: EventStatus
  is_urgent: boolean
  urgent_deadline?: string
  created_at: string
  updated_at: string
  is_overdue?: boolean  // 是否超时（后端计算）
}

// 跟进记录类型
export interface Followup {
  id: string
  event_id: string
  follower: string
  content: string
  created_at: string
  event_title?: string  // 事件标题（可选，某些API会返回）
  event_status?: EventStatus  // 事件状态（可选，某些API会返回）
}

// 事件详情（包含跟进记录）
export interface EventDetail extends Event {
  followups: Followup[]
}

// 统计数据类型
export interface Stats {
  total_events: number
  in_progress_events: number
  completed_events: number
  urgent_events: number
  today_followups: number
  today_completed: number
}

// 表单数据类型
export interface EventFormData {
  title: string
  order_number: string
  creator: string
  description?: string
  status?: EventStatus  // 创建时可选，默认为in_progress
  is_urgent: boolean
  urgent_deadline?: string
}

export interface FollowupFormData {
  event_id: string
  follower: string
  content: string
}

// 分页响应类型
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

