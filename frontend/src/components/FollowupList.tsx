import { List, Typography, Space, Button, Popconfirm, Empty } from 'antd'
import { UserOutlined, DeleteOutlined } from '@ant-design/icons'
import type { Followup, EventStatus } from '@/types'
import { formatRelativeTime } from '@/utils/format'
import StatusBadge from './StatusBadge'

const { Text, Paragraph } = Typography

interface FollowupListProps {
  followups: Followup[]
  onDelete?: (id: string) => Promise<void>
  loading?: boolean
  onItemClick?: (eventId: string, eventStatus?: EventStatus) => void  // 点击跟进记录时的回调，包含事件状态
  showEventTitle?: boolean  // 是否显示事件标题
  showEventStatus?: boolean  // 是否显示事件状态
}

const FollowupList = ({ followups, onDelete, loading, onItemClick, showEventTitle = false, showEventStatus = false }: FollowupListProps) => {
  if (!followups || followups.length === 0) {
    return <Empty description="暂无跟进记录" />
  }

  const handleItemClick = (item: Followup) => {
    if (onItemClick && item.event_id) {
      onItemClick(item.event_id, item.event_status)
    }
  }

  return (
    <List
      loading={loading}
      dataSource={followups}
      renderItem={(item) => (
        <List.Item
          style={{
            cursor: onItemClick ? 'pointer' : 'default',
            padding: '12px 16px',
          }}
          onClick={() => handleItemClick(item)}
          actions={
            onDelete
              ? [
                  <Popconfirm
                    title="确定删除这条跟进记录吗？"
                    onConfirm={(e) => {
                      e?.stopPropagation()
                      onDelete(item.id)
                    }}
                    okText="确定"
                    cancelText="取消"
                  >
                    <Button 
                      type="text" 
                      danger 
                      icon={<DeleteOutlined />} 
                      size="small"
                      onClick={(e) => e.stopPropagation()}
                    >
                      删除
                    </Button>
                  </Popconfirm>,
                ]
              : undefined
          }
        >
          <List.Item.Meta
            avatar={<UserOutlined style={{ fontSize: 24, color: '#1890ff' }} />}
            title={
              <Space direction="vertical" size={4} style={{ width: '100%' }}>
                {showEventTitle && item.event_title && (
                  <Space>
                    <Text strong style={{ fontSize: 14, color: '#1890ff' }}>
                      {item.event_title}
                    </Text>
                    {showEventStatus && item.event_status && (
                      <StatusBadge status={item.event_status} />
                    )}
                  </Space>
                )}
                <Space>
                  <Text strong>{item.follower}</Text>
                  <Text type="secondary">·</Text>
                  <Text type="secondary">{formatRelativeTime(item.created_at)}</Text>
                </Space>
              </Space>
            }
            description={<Paragraph style={{ marginBottom: 0 }}>{item.content}</Paragraph>}
          />
        </List.Item>
      )}
    />
  )
}

export default FollowupList

