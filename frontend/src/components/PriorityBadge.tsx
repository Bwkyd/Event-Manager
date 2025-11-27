import { Tag } from 'antd'
import { WarningOutlined } from '@ant-design/icons'
import { getPriorityLabel, getPriorityColor } from '@/utils/status'

interface PriorityBadgeProps {
  isUrgent: boolean
}

const PriorityBadge = ({ isUrgent }: PriorityBadgeProps) => {
  if (!isUrgent) {
    return <Tag color={getPriorityColor(false)}>{getPriorityLabel(false)}</Tag>
  }

  return (
    <Tag color={getPriorityColor(true)} icon={<WarningOutlined />}>
      {getPriorityLabel(true)}
    </Tag>
  )
}

export default PriorityBadge

