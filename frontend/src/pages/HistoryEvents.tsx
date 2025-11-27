import { useEffect, useState, useRef } from 'react'
import { Pagination, Spin, Alert, Empty } from 'antd'
import { HistoryOutlined } from '@ant-design/icons'
import { useSearchParams } from 'react-router-dom'
import { eventApi } from '@/api'
import type { Event } from '@/types'
import EventCard from '@/components/EventCard'

const HistoryEvents = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [events, setEvents] = useState<Event[]>([])
  const [error, setError] = useState<string | null>(null)
  // 从URL参数获取页码，如果没有则默认为1
  const [page, setPage] = useState(() => {
    const pageParam = searchParams.get('page')
    return pageParam ? parseInt(pageParam, 10) : 1
  })
  const [pageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null)
  const eventCardRefs = useRef<{ [key: string]: HTMLDivElement | null }>({})

  // 监听URL中的page参数变化
  useEffect(() => {
    const pageParam = searchParams.get('page')
    if (pageParam) {
      const newPage = parseInt(pageParam, 10)
      if (newPage !== page) {
        setPage(newPage)
      }
    }
  }, [searchParams])

  useEffect(() => {
    loadEvents()
  }, [page, pageSize])

  // 检查URL参数，如果有expandEventId，则展开对应事件
  useEffect(() => {
    const expandEventId = searchParams.get('expandEventId')
    if (expandEventId && events.length > 0 && !loading) {
      const event = events.find(e => e.id === expandEventId)
      if (event) {
        setExpandedEventId(expandEventId)
        // 滚动到该事件位置
        setTimeout(() => {
          const element = eventCardRefs.current[expandEventId]
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
        }, 300)
        // 清除URL参数
        searchParams.delete('expandEventId')
        setSearchParams(searchParams, { replace: true })
      } else {
        // 如果事件不在当前页，清除expandEventId参数（避免无限循环）
        // 这可能是因为事件被删除、排序变化或页码不正确
        searchParams.delete('expandEventId')
        setSearchParams(searchParams, { replace: true })
      }
    }
  }, [events, searchParams, setSearchParams, loading])

  const loadEvents = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await eventApi.getCompletedEvents({ page, page_size: pageSize })
      setEvents(response.items)
      setTotal(response.total)
    } catch (err) {
      setError('加载历史事件失败')
    } finally {
      setLoading(false)
    }
  }

  if (loading && events.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  if (error) {
    return <Alert message="错误" description={error} type="error" showIcon />
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <HistoryOutlined />
          历史事件
        </h2>
        <p style={{ marginTop: 8, color: '#666', fontSize: 14 }}>
          已完成的事件将显示在这里
        </p>
      </div>

      {events.length > 0 ? (
        <>
          <Spin spinning={loading}>
            {events.map((event) => (
              <div
                key={event.id}
                ref={(el) => {
                  eventCardRefs.current[event.id] = el
                }}
              >
                <EventCard
                  event={event}
                  onUpdate={loadEvents}
                  hideId={true}
                  hidePriority={true}
                  defaultExpanded={expandedEventId === event.id}
                />
              </div>
            ))}
          </Spin>

          {total > 0 && (
            <div style={{ marginTop: 24, textAlign: 'right' }}>
              <Pagination
                current={page}
                pageSize={pageSize}
                total={total}
                onChange={(newPage) => {
                  setPage(newPage)
                  // 更新URL参数
                  const newSearchParams = new URLSearchParams(searchParams)
                  newSearchParams.set('page', newPage.toString())
                  setSearchParams(newSearchParams, { replace: true })
                }}
                showSizeChanger={false}
                showTotal={(total) => `共 ${total} 条`}
              />
            </div>
          )}
        </>
      ) : (
        <Empty description="暂无历史事件" />
      )}
    </div>
  )
}

export default HistoryEvents

