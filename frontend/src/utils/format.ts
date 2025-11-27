import dayjs from 'dayjs'

// 格式化相对时间
export const formatRelativeTime = (date: string): string => {
  const now = dayjs()
  const target = dayjs(date)
  const diffHours = now.diff(target, 'hour')

  if (diffHours < 1) {
    return '刚刚'
  } else if (diffHours < 24) {
    return `${diffHours}小时前`
  } else if (diffHours < 48) {
    return '昨天'
  } else if (diffHours < 72) {
    return '前天'
  } else {
    return target.format('YYYY-MM-DD HH:mm')
  }
}

// 格式化日期时间
export const formatDateTime = (date: string): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

// 格式化日期
export const formatDate = (date: string): string => {
  return dayjs(date).format('YYYY-MM-DD')
}

// 检查是否超时
export const isOverdue = (deadline: string): boolean => {
  return dayjs().isAfter(dayjs(deadline))
}

// 获取剩余时间描述
export const getRemainingTime = (deadline: string): string => {
  const now = dayjs()
  const target = dayjs(deadline)

  if (now.isAfter(target)) {
    const diffDays = now.diff(target, 'day')
    return `超时 ${diffDays}天`
  }

  const diffHours = target.diff(now, 'hour')
  if (diffHours < 24) {
    return `剩余 ${diffHours}小时`
  }

  const diffDays = target.diff(now, 'day')
  return `剩余 ${diffDays}天`
}

