import type { EventStatus } from '@/types'

// 状态配置
export const statusConfig = {
  in_progress: {
    label: '进行中',
    color: '#1890ff',
  },
  completed: {
    label: '已完成',
    color: '#52c41a',
  },
}

// 获取状态标签
export const getStatusLabel = (status: EventStatus): string => {
  return statusConfig[status]?.label || status
}

// 获取状态颜色
export const getStatusColor = (status: EventStatus): string => {
  return statusConfig[status]?.color || '#d9d9d9'
}

// 获取优先级标签
export const getPriorityLabel = (isUrgent: boolean): string => {
  return isUrgent ? '紧急' : '普通'
}

// 获取优先级颜色
export const getPriorityColor = (isUrgent: boolean): string => {
  return isUrgent ? '#f5222d' : '#d9d9d9'
}

