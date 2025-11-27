import { Card, Statistic } from 'antd'
import type { ReactNode } from 'react'

interface StatCardProps {
  title: string
  value: number
  icon?: ReactNode
  color?: string
  onClick?: () => void
}

const StatCard = ({ title, value, icon, color = '#1890ff', onClick }: StatCardProps) => {
  return (
    <Card
      hoverable={!!onClick}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      <Statistic
        title={title}
        value={value}
        prefix={icon}
        valueStyle={{ color }}
      />
    </Card>
  )
}

export default StatCard

