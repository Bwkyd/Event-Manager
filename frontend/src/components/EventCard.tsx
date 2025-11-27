import { useState, useEffect } from 'react'
import { Card, Space, Typography, Button, Modal, Form, Input, message, Spin, Divider } from 'antd'
import { UserOutlined, CalendarOutlined, FileTextOutlined, PlusOutlined, CheckCircleOutlined, EyeOutlined } from '@ant-design/icons'
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import type { Event, Followup, FollowupFormData } from '@/types'
import StatusBadge from './StatusBadge'
import PriorityBadge from './PriorityBadge'
import FollowupList from './FollowupList'
import { formatDate } from '@/utils/format'
import { eventApi, followupApi } from '@/api'

const { Text, Paragraph } = Typography
const { TextArea } = Input

interface EventCardProps {
  event: Event
  onUpdate?: () => void
  defaultExpanded?: boolean  // 默认展开状态
  hideIdAndStatus?: boolean  // 是否隐藏ID和状态标记（用于事件列表，因为都是进行中的事件）
  hideId?: boolean  // 是否只隐藏ID（用于紧急事件页面，保留状态标记）
  hidePriority?: boolean  // 是否隐藏优先级标记（用于历史事件页面）
  hideNormalPriority?: boolean  // 是否隐藏普通优先级标记，只显示紧急标记（用于事件列表）
}

const EventCard = ({ event, onUpdate, defaultExpanded = false, hideIdAndStatus = false, hideId = false, hidePriority = false, hideNormalPriority = false }: EventCardProps) => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const [expanded, setExpanded] = useState(defaultExpanded)
  const [followups, setFollowups] = useState<Followup[]>([])
  const [loadingFollowups, setLoadingFollowups] = useState(false)
  const [showFollowupModal, setShowFollowupModal] = useState(false)
  const [showCompleteModal, setShowCompleteModal] = useState(false)
  const [followupForm] = Form.useForm()
  const [completeForm] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)

  // 当展开时加载跟进记录
  useEffect(() => {
    if (expanded) {
      loadFollowups()
    }
  }, [expanded, event.id])

  // 当defaultExpanded变化时，更新展开状态
  useEffect(() => {
    if (defaultExpanded) {
      setExpanded(true)
    }
  }, [defaultExpanded])

  const loadFollowups = async () => {
    try {
      setLoadingFollowups(true)
      const data = await followupApi.getFollowups(event.id)
      setFollowups(data)
    } catch (err) {
      message.error('加载跟进记录失败')
    } finally {
      setLoadingFollowups(false)
    }
  }

  const handleCardClick = (e: React.MouseEvent) => {
    // 如果点击的是按钮，不切换展开状态
    const target = e.target as HTMLElement
    if (target.closest('button') || target.closest('.ant-btn')) {
      return
    }
    setExpanded(!expanded)
  }

  const handleDetailClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    // 获取当前页面信息，用于返回时恢复
    const pathname = location.pathname
    const currentPage = searchParams.get('page')
    const keyword = searchParams.get('keyword')
    
    // 构建返回参数
    let returnParams = `from=`
    if (pathname === '/events') {
      returnParams += `events&expandEventId=${event.id}`
      if (currentPage) {
        returnParams += `&page=${currentPage}`
      }
    } else if (pathname === '/history') {
      returnParams += `history&expandEventId=${event.id}`
      if (currentPage) {
        returnParams += `&page=${currentPage}`
      }
    } else if (pathname === '/search') {
      returnParams += 'search'
      if (keyword) {
        returnParams += `&keyword=${encodeURIComponent(keyword)}`
      }
    } else if (pathname === '/' || pathname === '/dashboard') {
      returnParams += `dashboard&expandEventId=${event.id}`
    } else {
      returnParams += 'events'
    }
    
    navigate(`/events/${event.id}?${returnParams}`)
  }

  const handleAddFollowupClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowFollowupModal(true)
  }

  const handleCompleteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setShowCompleteModal(true)
  }

  const handleAddFollowup = async () => {
    try {
      await followupForm.validateFields()
      setSubmitting(true)
      const values = followupForm.getFieldsValue()
      const data: FollowupFormData = {
        event_id: event.id,
        ...values,
      }
      await followupApi.createFollowup(data)
      message.success('跟进记录添加成功')
      followupForm.resetFields()
      setShowFollowupModal(false)
      loadFollowups()
      onUpdate?.()
    } catch (err) {
      // 错误已在API层处理或表单验证失败
    } finally {
      setSubmitting(false)
    }
  }

  const handleComplete = async () => {
    try {
      await completeForm.validateFields()
      setSubmitting(true)
      const values = completeForm.getFieldsValue()
      
      // 创建完结跟进记录
      const followupData: FollowupFormData = {
        event_id: event.id,
        follower: values.completer,
        content: values.complete_description || '事件已完结',
      }
      await followupApi.createFollowup(followupData)
      
      // 更新事件状态为已完成
      await eventApi.updateEvent(event.id, { status: 'completed' })
      
      message.success('事件已完结')
      completeForm.resetFields()
      setShowCompleteModal(false)
      setExpanded(false)
      onUpdate?.()
    } catch (err) {
      // 错误已在API层处理或表单验证失败
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Card
        hoverable
        onClick={handleCardClick}
        style={{
          marginBottom: 16,
          // 在历史事件页面（hidePriority=true）不显示红色边框
          borderLeft: (event.is_urgent && !hidePriority) ? '4px solid #f5222d' : undefined,
          cursor: 'pointer',
        }}
      >
        <Space direction="vertical" size="small" style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Typography.Title level={5} style={{ margin: 0 }}>
              {(hideIdAndStatus || hideId) ? event.title : `[${event.id}] ${event.title}`}
            </Typography.Title>
            <Space>
              {/* 状态标记：除了hideIdAndStatus为true时隐藏，其他情况都显示 */}
              {!hideIdAndStatus && <StatusBadge status={event.status} />}
              {/* 优先级标记显示逻辑：
                  - hidePriority=true: 完全隐藏优先级标记（用于历史事件）
                  - hideIdAndStatus=true 或 hideNormalPriority=true: 只显示紧急标记，不显示普通标记（用于事件列表）
                  - 其他情况: 显示所有优先级标记 */}
              {!hidePriority && (
                (hideIdAndStatus || hideNormalPriority) ? (
                  event.is_urgent && <PriorityBadge isUrgent={event.is_urgent} />
                ) : (
                  <PriorityBadge isUrgent={event.is_urgent} />
                )
              )}
            </Space>
          </div>

          <Space size="large" wrap>
            <Text type="secondary">
              <FileTextOutlined /> {event.order_number}
            </Text>
            <Text type="secondary">
              <UserOutlined /> {event.creator}
            </Text>
            <Text type="secondary">
              <CalendarOutlined /> {formatDate(event.created_at)}
            </Text>
          </Space>

          {event.description && (
            <Paragraph
              ellipsis={{ rows: 2 }}
              type="secondary"
              style={{ margin: '8px 0 0 0' }}
            >
              {event.description}
            </Paragraph>
          )}

          {/* 展开区域 */}
          {expanded && (
            <>
              <Divider style={{ margin: '16px 0' }} />
              <div style={{ display: 'flex', gap: '16px' }}>
                {/* 跟进记录区域 */}
                <div style={{ flex: 1 }}>
                  <Typography.Title level={5} style={{ marginBottom: 16 }}>
                    跟进记录 ({followups.length})
                  </Typography.Title>
                  <Spin spinning={loadingFollowups}>
                    <FollowupList followups={followups} />
                  </Spin>
                </div>

                {/* 操作按钮区域 */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '120px' }}>
                  <Button
                    type="default"
                    icon={<EyeOutlined />}
                    onClick={handleDetailClick}
                    block
                  >
                    详情
                  </Button>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleAddFollowupClick}
                    block
                    disabled={event.status === 'completed'}
                  >
                    添加跟进
                  </Button>
                  <Button
                    type="primary"
                    danger
                    icon={<CheckCircleOutlined />}
                    onClick={handleCompleteClick}
                    block
                    disabled={event.status === 'completed'}
                  >
                    完结
                  </Button>
                </div>
              </div>
            </>
          )}
        </Space>
      </Card>

      {/* 添加跟进弹窗 */}
      <Modal
        title="添加跟进"
        open={showFollowupModal}
        onOk={handleAddFollowup}
        onCancel={() => {
          setShowFollowupModal(false)
          followupForm.resetFields()
        }}
        confirmLoading={submitting}
        okText="确认"
        cancelText="取消"
        width={600}
      >
        <Form form={followupForm} layout="vertical">
          <Form.Item
            name="follower"
            label="跟进人"
            rules={[{ required: true, message: '请输入跟进人' }]}
          >
            <Input placeholder="请输入跟进人姓名" />
          </Form.Item>
          <Form.Item
            name="content"
            label="跟进内容"
            rules={[{ required: true, message: '请输入跟进内容' }]}
          >
            <TextArea rows={4} placeholder="请输入跟进内容" showCount maxLength={500} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 完结弹窗 */}
      <Modal
        title="完结事件"
        open={showCompleteModal}
        onOk={handleComplete}
        onCancel={() => {
          setShowCompleteModal(false)
          completeForm.resetFields()
        }}
        confirmLoading={submitting}
        okText="确认完结"
        cancelText="取消"
        width={600}
      >
        <Form form={completeForm} layout="vertical">
          <Form.Item
            name="completer"
            label="完结人"
            rules={[{ required: true, message: '请输入完结人' }]}
          >
            <Input placeholder="请输入完结人姓名" />
          </Form.Item>
          <Form.Item
            name="complete_description"
            label="完结描述"
            rules={[{ required: true, message: '请输入完结描述' }]}
          >
            <TextArea rows={4} placeholder="请输入完结描述" showCount maxLength={500} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default EventCard

