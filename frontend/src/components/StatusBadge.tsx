import { Tag } from 'antd'
import type { EventStatus } from '@/types'
import { getStatusLabel, getStatusColor } from '@/utils/status'

interface StatusBadgeProps {
  status: EventStatus
}

const StatusBadge = ({ status }: StatusBadgeProps) => {
  return (
    <Tag color={getStatusColor(status)}>
      {getStatusLabel(status)}
    </Tag>
  )
}

export default StatusBadge

