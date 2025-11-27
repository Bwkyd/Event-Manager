import { useEffect, useState, useRef } from 'react'
import { Row, Col, Card, Typography, Spin, Alert, Button } from 'antd'
import {
  SyncOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  MessageOutlined,
  CalendarOutlined,
} from '@ant-design/icons'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { statsApi, eventApi, followupApi } from '@/api'
import type { Stats, Event, Followup } from '@/types'
import StatCard from '@/components/StatCard'
import EventCard from '@/components/EventCard'
import FollowupList from '@/components/FollowupList'

const { Title } = Typography

const Dashboard = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<Stats | null>(null)
  const [urgentEvents, setUrgentEvents] = useState<Event[]>([])
  const [latestFollowups, setLatestFollowups] = useState<Followup[]>([])
  const [error, setError] = useState<string | null>(null)
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null)
  const eventCardRefs = useRef<{ [key: string]: HTMLDivElement | null }>({})

  useEffect(() => {
    loadData()
    // 自动刷新统计数据（每30秒）
    const interval = setInterval(() => {
      statsApi.getStats().then(setStats).catch(() => {})
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  // 检查URL参数，如果有expandEventId，则展开对应事件
  useEffect(() => {
    const expandEventId = searchParams.get('expandEventId')
    if (expandEventId && urgentEvents.length > 0 && !loading) {
      const event = urgentEvents.find(e => e.id === expandEventId)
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
        // 如果事件不在当前列表，清除expandEventId参数（避免无限循环）
        // 这可能是因为事件被删除、状态变化或不在当前筛选结果中
        searchParams.delete('expandEventId')
        setSearchParams(searchParams, { replace: true })
      }
    }
  }, [urgentEvents, searchParams, setSearchParams, loading])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [statsData, urgentData, followupsData] = await Promise.allSettled([
        statsApi.getStats(),
        eventApi.getUrgentEvents(),
        followupApi.getLatestFollowups(10),
      ])
      
      // 使用 Promise.allSettled 确保即使部分请求失败，其他数据仍能显示
      if (statsData.status === 'fulfilled') {
        setStats(statsData.value)
      }
      if (urgentData.status === 'fulfilled') {
        setUrgentEvents(urgentData.value.slice(0, 5))
      }
      if (followupsData.status === 'fulfilled') {
        setLatestFollowups(followupsData.value)
      }
      
      // 如果所有请求都失败，才显示错误
      if (statsData.status === 'rejected' && urgentData.status === 'rejected' && followupsData.status === 'rejected') {
        setError('无法连接到后端服务，请确保后端 API 正在运行（http://localhost:8000）')
      }
    } catch (err) {
      console.error('Load data error:', err)
      setError('加载数据失败，请刷新重试')
    } finally {
      setLoading(false)
    }
  }

  if (loading && !stats) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  // 即使有错误，也显示界面，只是显示错误提示
  const showError = error && !stats && !urgentEvents.length && !latestFollowups.length

  return (
    <div>
      <Title level={2}>统计看板</Title>

      {/* 错误提示 */}
      {showError && (
        <Alert
          message="连接失败"
          description={error}
          type="warning"
          showIcon
          closable
          style={{ marginBottom: 24 }}
          action={
            <Button size="small" onClick={loadData}>
              重试
            </Button>
          }
        />
      )}

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="今日完成"
            value={stats?.today_completed || 0}
            icon={<CheckCircleOutlined />}
            color="#52c41a"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="今日跟进"
            value={stats?.today_followups || 0}
            icon={<CalendarOutlined />}
            color="#1890ff"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="进行中"
            value={stats?.in_progress_events || 0}
            icon={<SyncOutlined spin />}
            color="#1890ff"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="紧急事件"
            value={stats?.urgent_events || 0}
            icon={<WarningOutlined />}
            color="#f5222d"
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* 紧急事件 */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <WarningOutlined style={{ color: '#f5222d', marginRight: 8 }} />
                紧急事件
              </span>
            }
            extra={<a onClick={() => navigate('/events')}>查看全部</a>}
          >
            {urgentEvents.length > 0 ? (
              urgentEvents.map((event) => (
                <div
                  key={event.id}
                  ref={(el) => {
                    eventCardRefs.current[event.id] = el
                  }}
                >
                  <EventCard
                    event={event}
                    onUpdate={loadData}
                    defaultExpanded={expandedEventId === event.id}
                    hideId={true}
                  />
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
                暂无紧急事件
              </div>
            )}
          </Card>
        </Col>

        {/* 最新跟进 */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <MessageOutlined style={{ color: '#1890ff', marginRight: 8 }} />
                最新跟进记录
              </span>
            }
          >
            <FollowupList
              followups={latestFollowups}
              showEventTitle={true}
              showEventStatus={true}
              onItemClick={(eventId, eventStatus) => {
                // 如果事件已完成，跳转到事件详情页面
                // 如果事件进行中，跳转到事件列表并展开
                if (eventStatus === 'completed') {
                  navigate(`/events/${eventId}?from=dashboard&expandEventId=${eventId}`)
                } else {
                  navigate(`/events?expandEventId=${eventId}`)
                }
              }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard

