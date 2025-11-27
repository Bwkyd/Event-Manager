import { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import {
  Card,
  Descriptions,
  Button,
  Space,
  Spin,
  Alert,
  Modal,
  Form,
  Input,
  message,
  Divider,
  Typography,
} from 'antd'
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons'
import { eventApi, followupApi } from '@/api'
import type { EventDetail, EventFormData, FollowupFormData } from '@/types'
import StatusBadge from '@/components/StatusBadge'
import PriorityBadge from '@/components/PriorityBadge'
import EventForm from '@/components/EventForm'
import FollowupList from '@/components/FollowupList'
import { formatDateTime, getRemainingTime, isOverdue } from '@/utils/format'

const { TextArea } = Input
const { Title } = Typography

const EventDetail = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const [loading, setLoading] = useState(true)
  const [event, setEvent] = useState<EventDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editing, setEditing] = useState(false)
  const [showFollowupForm, setShowFollowupForm] = useState(false)
  const [followupForm] = Form.useForm()
  const [submittingFollowup, setSubmittingFollowup] = useState(false)

  useEffect(() => {
    if (id) {
      loadEvent()
    }
  }, [id])

  const loadEvent = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await eventApi.getEventDetail(id!)
      setEvent(data)
    } catch (err) {
      setError('加载事件详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async (values: EventFormData) => {
    try {
      setEditing(true)
      await eventApi.updateEvent(id!, values)
      message.success('更新成功')
      setShowEditModal(false)
      loadEvent()
    } catch (err) {
      // 错误已在API层处理
    } finally {
      setEditing(false)
    }
  }

  const handleDelete = () => {
    Modal.confirm({
      title: '确定删除这个事件吗？',
      content: '删除后无法恢复',
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await eventApi.deleteEvent(id!)
          message.success('删除成功')
          // 删除后也使用智能返回
          handleGoBack()
        } catch (err) {
          // 错误已在API层处理
        }
      },
    })
  }

  const handleAddFollowup = async () => {
    try {
      await followupForm.validateFields()
      setSubmittingFollowup(true)
      const values = followupForm.getFieldsValue()
      const data: FollowupFormData = {
        event_id: id!,
        ...values,
      }
      await followupApi.createFollowup(data)
      message.success('跟进记录添加成功')
      followupForm.resetFields()
      setShowFollowupForm(false)
      loadEvent()
    } catch (err) {
      // 错误已在API层处理或表单验证失败
    } finally {
      setSubmittingFollowup(false)
    }
  }

  const handleDeleteFollowup = async (followupId: string) => {
    Modal.confirm({
      title: '确定删除这条跟进记录吗？',
      content: '删除后无法恢复',
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await followupApi.deleteFollowup(followupId)
          message.success('删除成功')
          loadEvent()
        } catch (err) {
          // 错误已在API层处理
        }
      },
    })
  }

  const handleGoBack = () => {
    // 获取来源信息
    const from = searchParams.get('from') || location.state?.from
    const expandEventId = searchParams.get('expandEventId')
    const page = searchParams.get('page')
    const keyword = searchParams.get('keyword')

    // 根据来源信息返回
    if (from === 'events' || !from) {
      // 从事件列表进入，返回事件列表并展开对应事件
      if (expandEventId) {
        navigate(`/events?expandEventId=${expandEventId}${page ? `&page=${page}` : ''}`)
      } else {
        navigate(`/events${page ? `?page=${page}` : ''}`)
      }
    } else if (from === 'history') {
      // 从历史事件进入，返回历史事件列表并展开对应事件
      if (expandEventId) {
        navigate(`/history?expandEventId=${expandEventId}${page ? `&page=${page}` : ''}`)
      } else {
        navigate(`/history${page ? `?page=${page}` : ''}`)
      }
    } else if (from === 'search') {
      // 从搜索结果进入
      navigate(`/search${keyword ? `?keyword=${encodeURIComponent(keyword)}` : ''}`)
    } else if (from === 'dashboard') {
      // 从看板进入，返回看板并展开对应事件
      if (expandEventId) {
        navigate(`/dashboard?expandEventId=${expandEventId}`)
      } else {
        navigate('/dashboard')
      }
    } else {
      // 默认返回事件列表
      navigate('/events')
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" tip="加载中..." />
      </div>
    )
  }

  if (error || !event) {
    return <Alert message="错误" description={error || '事件不存在'} type="error" showIcon />
  }

  return (
    <div>
      {/* 页面头部 */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={handleGoBack}>
          返回
        </Button>
        <Space>
          <Button icon={<EditOutlined />} onClick={() => setShowEditModal(true)}>
            编辑
          </Button>
          <Button danger icon={<DeleteOutlined />} onClick={handleDelete}>
            删除
          </Button>
        </Space>
      </div>

      {/* 事件详情 */}
      <Card title="事件详情" style={{ marginBottom: 16 }}>
        <Descriptions column={1} bordered>
          <Descriptions.Item label="ID">{event.id}</Descriptions.Item>
          <Descriptions.Item label="标题">{event.title}</Descriptions.Item>
          <Descriptions.Item label="工单号">{event.order_number}</Descriptions.Item>
          <Descriptions.Item label="创建人">{event.creator}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <StatusBadge status={event.status} />
          </Descriptions.Item>
          <Descriptions.Item label="优先级">
            <PriorityBadge isUrgent={event.is_urgent} />
          </Descriptions.Item>
          {event.is_urgent && event.urgent_deadline && (
            <Descriptions.Item label="截止时间">
              <span style={{ color: isOverdue(event.urgent_deadline) ? '#f5222d' : undefined }}>
                {formatDateTime(event.urgent_deadline)}
                {' '}({getRemainingTime(event.urgent_deadline)})
              </span>
            </Descriptions.Item>
          )}
          <Descriptions.Item label="描述">
            {event.description || '无'}
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {formatDateTime(event.created_at)}
          </Descriptions.Item>
          <Descriptions.Item label="更新时间">
            {formatDateTime(event.updated_at)}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 跟进记录 */}
      <Card
        title={<Title level={4} style={{ margin: 0 }}>跟进记录 ({event.followups.length})</Title>}
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setShowFollowupForm(!showFollowupForm)}
          >
            添加跟进
          </Button>
        }
      >
        {showFollowupForm && (
          <>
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
              <Form.Item>
                <Space>
                  <Button type="primary" loading={submittingFollowup} onClick={handleAddFollowup}>
                    提交
                  </Button>
                  <Button onClick={() => setShowFollowupForm(false)}>取消</Button>
                </Space>
              </Form.Item>
            </Form>
            <Divider />
          </>
        )}
        <FollowupList followups={event.followups} onDelete={handleDeleteFollowup} />
      </Card>

      {/* 编辑事件弹窗 */}
      <Modal
        title="编辑事件"
        open={showEditModal}
        onCancel={() => setShowEditModal(false)}
        footer={null}
        width={600}
      >
        <EventForm
          initialValues={event}
          onSubmit={handleUpdate}
          onCancel={() => setShowEditModal(false)}
          submitting={editing}
        />
      </Modal>
    </div>
  )
}

export default EventDetail

