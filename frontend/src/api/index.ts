import axios from 'axios'
import { message } from 'antd'
import type { Event, EventDetail, EventFormData, Followup, FollowupFormData, Stats, PaginatedResponse } from '@/types'

// 检测运行环境，确定 API baseURL
// 在桌面应用（pake打包）中，使用 localhost:8000
// 在开发环境中，使用相对路径（通过 vite proxy）
const getBaseURL = () => {
  // 检查是否是开发环境（通过检查 hostname 和端口）
  const isDev = window.location.hostname === 'localhost' && 
                (window.location.port === '3000' || window.location.port === '5173')
  
  // 如果是开发环境，使用相对路径（通过 vite proxy 转发）
  if (isDev) {
    return ''
  }
  
  // 生产环境或桌面应用，使用后端 API 地址
  return 'http://localhost:8000'
}

// 创建axios实例
const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 10000,
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    // 在 Tauri 环境中，网络错误可能更常见，不要每次都显示错误消息
    // 只在控制台记录，让组件自己决定如何处理
    console.error('API Error:', error)
    
    // 如果是网络错误（后端未运行），不显示错误消息
    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
      console.warn('Backend API may not be running. Some features may not work.')
      return Promise.reject(error)
    }
    
    // 其他错误才显示消息
    const errorMessage = error.response?.data?.message || error.message || '请求失败'
    message.error(errorMessage)
    return Promise.reject(error)
  }
)

// 统计API
export const statsApi = {
  getStats: () => api.get<any, Stats>('/stats'),
}

// 事件API
export const eventApi = {
  // 获取事件列表
  getEvents: (params?: { page?: number; page_size?: number }) =>
    api.get<any, PaginatedResponse<Event>>('/api/events', { params }),

  // 获取事件详情
  getEventDetail: (id: string) => api.get<any, EventDetail>(`/api/events/${id}`),

  // 创建事件
  createEvent: (data: EventFormData) => api.post<any, Event>('/api/events', data),

  // 更新事件
  updateEvent: (id: string, data: Partial<EventFormData>) =>
    api.put<any, Event>(`/api/events/${id}`, data),

  // 删除事件
  deleteEvent: (id: string) => api.delete(`/api/events/${id}`),

  // 搜索事件
  searchEvents: (keyword: string, limit = 10) =>
    api.get<any, Event[]>('/api/events/search', { params: { keyword, limit } }),

  // 获取紧急事件
  getUrgentEvents: () => api.get<any, Event[]>('/api/events/urgent/list'),

  // 获取已完成事件（历史事件）
  getCompletedEvents: (params?: { page?: number; page_size?: number }) =>
    api.get<any, PaginatedResponse<Event>>('/api/events/completed', { params }),
}

// 跟进记录API
export const followupApi = {
  // 获取事件的跟进记录
  getFollowups: (eventId: string) => api.get<any, Followup[]>(`/api/followups/${eventId}`),

  // 创建跟进记录
  createFollowup: (data: FollowupFormData) => api.post<any, Followup>('/api/followups', data),

  // 删除跟进记录
  deleteFollowup: (id: string) => api.delete(`/api/followups/${id}`),

  // 获取最新跟进记录
  getLatestFollowups: (limit = 10) =>
    api.get<any, Followup[]>('/api/followups/latest/list', { params: { limit } }),
}

// 备份API
export const backupApi = {
  createBackup: () => api.post('/api/backup'),
}

export default api

