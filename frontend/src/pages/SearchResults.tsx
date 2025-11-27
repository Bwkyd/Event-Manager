import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Typography, Spin, Alert, Empty } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { eventApi } from '@/api'
import type { Event } from '@/types'
import EventCard from '@/components/EventCard'

const { Title, Text } = Typography

const SearchResults = () => {
  const [searchParams] = useSearchParams()
  const keyword = searchParams.get('keyword') || ''
  const [loading, setLoading] = useState(true)
  const [events, setEvents] = useState<Event[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (keyword) {
      searchEvents()
    }
  }, [keyword])

  const searchEvents = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await eventApi.searchEvents(keyword, 50)
      setEvents(data)
    } catch (err) {
      setError('搜索失败')
    } finally {
      setLoading(false)
    }
  }

  if (!keyword) {
    return (
      <Empty
        description="请输入搜索关键词"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      />
    )
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" tip="搜索中..." />
      </div>
    )
  }

  if (error) {
    return <Alert message="错误" description={error} type="error" showIcon />
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Title level={2}>
          <SearchOutlined style={{ marginRight: 8 }} />
          搜索结果: "{keyword}"
        </Title>
        <Text type="secondary">找到 {events.length} 个相关事件</Text>
      </div>

      {events.length > 0 ? (
        events.map((event) => <EventCard key={event.id} event={event} onUpdate={searchEvents} />)
      ) : (
        <Empty description={`未找到与 "${keyword}" 相关的事件`} />
      )}
    </div>
  )
}

export default SearchResults

