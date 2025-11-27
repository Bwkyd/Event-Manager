import { useEffect, useState, useRef } from 'react'
import { Button, Pagination, Spin, Alert, Empty, Modal, message } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useSearchParams } from 'react-router-dom'
import { eventApi } from '@/api'
import type { Event, EventFormData } from '@/types'
import EventCard from '@/components/EventCard'
import EventForm from '@/components/EventForm'

const EventList = () => {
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
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null)
  const [searchingForEvent, setSearchingForEvent] = useState(false)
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

  // 查找事件所在的页码
  const findEventPage = async (eventId: string): Promise<number | null> => {
    try {
      // 先获取第一页，了解总数
      const firstPageResponse = await eventApi.getEvents({ page: 1, page_size: pageSize })
      const totalEvents = firstPageResponse.total
      
      // 检查第一页
      const foundInFirstPage = firstPageResponse.items.find(e => e.id === eventId)
      if (foundInFirstPage) {
        return 1
      }

      // 计算需要搜索的最大页数（限制最多20页，避免太慢）
      const maxSearchPages = Math.min(20, Math.ceil(totalEvents / pageSize))
      
      // 从第二页开始查找
      for (let searchPage = 2; searchPage <= maxSearchPages; searchPage++) {
        const response = await eventApi.getEvents({ page: searchPage, page_size: pageSize })
        const foundEvent = response.items.find(e => e.id === eventId)
        if (foundEvent) {
          return searchPage
        }
      }
      return null
    } catch (err) {
      return null
    }
  }

  // 检查URL参数，如果有expandEventId，则展开对应事件
  useEffect(() => {
    const expandEventId = searchParams.get('expandEventId')
    if (expandEventId && events.length > 0 && !loading && !searchingForEvent) {
      // 检查事件是否在当前页面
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
        // 如果事件不在当前页，尝试查找事件所在的页码
        setSearchingForEvent(true)
        findEventPage(expandEventId).then((foundPage) => {
          setSearchingForEvent(false)
          if (foundPage) {
            // 找到事件所在的页码，跳转到该页
            setPage(foundPage)
            const newSearchParams = new URLSearchParams(searchParams)
            newSearchParams.set('page', foundPage.toString())
            setSearchParams(newSearchParams, { replace: true })
            // expandEventId参数保留，等待数据加载后展开
          } else {
            // 找不到事件，清除expandEventId参数
            searchParams.delete('expandEventId')
            setSearchParams(searchParams, { replace: true })
          }
        })
      }
    }
  }, [events, searchParams, setSearchParams, loading, searchingForEvent, pageSize])

  const loadEvents = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await eventApi.getEvents({ page, page_size: pageSize })
      setEvents(response.items)
      setTotal(response.total)
    } catch (err) {
      setError('加载事件列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (values: EventFormData) => {
    try {
      setCreating(true)
      await eventApi.createEvent(values)
      message.success('事件创建成功')
      setShowCreateModal(false)
      setPage(1)
      loadEvents()
    } catch (err) {
      // 错误已在API层处理
    } finally {
      setCreating(false)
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
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>事件列表</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowCreateModal(true)}>
          新建事件
        </Button>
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
                  defaultExpanded={expandedEventId === event.id}
                  hideId={true}
                  hideNormalPriority={true}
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
        <Empty description="暂无事件" />
      )}

      {/* 创建事件弹窗 */}
      <Modal
        title="新建事件"
        open={showCreateModal}
        onCancel={() => {
          setShowCreateModal(false)
        }}
        footer={null}
        width={600}
        destroyOnClose={true}
      >
        <EventForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
          submitting={creating}
        />
      </Modal>
    </div>
  )
}

export default EventList

