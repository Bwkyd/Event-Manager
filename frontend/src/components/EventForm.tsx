import { Form, Input, Select, Checkbox, DatePicker, Button, Space } from 'antd'
import dayjs from 'dayjs'
import type { EventFormData } from '@/types'

const { TextArea } = Input

interface EventFormProps {
  initialValues?: Partial<EventFormData>
  onSubmit: (values: EventFormData) => Promise<void>
  onCancel: () => void
  submitting?: boolean
}

const EventForm = ({ initialValues, onSubmit, onCancel, submitting }: EventFormProps) => {
  const [form] = Form.useForm()
  const isUrgent = Form.useWatch('is_urgent', form)
  // 判断是否为编辑模式：如果initialValues存在且有status字段，则为编辑模式
  const isEditMode = initialValues && initialValues.status !== undefined

  const handleFinish = async (values: any) => {
    const formData: EventFormData = {
      ...values,
      status: values.status || 'in_progress',  // 如果没有提供状态，默认为进行中
      urgent_deadline: values.urgent_deadline ? values.urgent_deadline.toISOString() : undefined,
    }
    await onSubmit(formData)
    // 提交成功后重置表单
    form.resetFields()
  }

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={{
        status: 'in_progress',  // 创建新事件时默认为进行中
        is_urgent: false,
        ...initialValues,
        urgent_deadline: initialValues?.urgent_deadline ? dayjs(initialValues.urgent_deadline) : undefined,
      }}
      onValuesChange={(changedValues) => {
        // 如果取消紧急标记，清空截止时间
        if ('is_urgent' in changedValues && !changedValues.is_urgent) {
          form.setFieldsValue({ urgent_deadline: undefined })
        }
      }}
      onFinish={handleFinish}
    >
      <Form.Item
        name="title"
        label="标题"
        rules={[
          { required: true, message: '请输入标题' },
          { max: 200, message: '标题不能超过200字' },
        ]}
      >
        <Input placeholder="示例：微信 李女士 退错货" showCount maxLength={200} />
      </Form.Item>

      <Form.Item
        name="order_number"
        label="单号"
        rules={[{ required: true, message: '请输入单号' }]}
      >
        <Input placeholder="请输入订单号、快递单号或内部单号" />
      </Form.Item>

      <Form.Item
        name="creator"
        label="创建人"
        rules={[{ required: true, message: '请输入创建人' }]}
      >
        <Input placeholder="请输入创建人姓名" />
      </Form.Item>

      <Form.Item name="description" label="描述">
        <TextArea rows={4} placeholder="请输入事件描述（可选）" showCount maxLength={500} />
      </Form.Item>

      {/* 编辑模式下显示状态选择 */}
      {isEditMode && (
        <Form.Item name="status" label="状态" rules={[{ required: true }]}>
          <Select>
            <Select.Option value="in_progress">进行中</Select.Option>
            <Select.Option value="completed">已完成</Select.Option>
          </Select>
        </Form.Item>
      )}

      <Form.Item name="is_urgent" valuePropName="checked">
        <Checkbox>紧急事件</Checkbox>
      </Form.Item>

      {isUrgent && (
        <Form.Item
          name="urgent_deadline"
          label="截止时间"
          rules={[
            { required: true, message: '紧急事件必须填写截止时间' },
            {
              validator: (_, value) => {
                if (!value) {
                  return Promise.resolve()
                }
                if (dayjs(value).isBefore(dayjs(), 'minute')) {
                  return Promise.reject(new Error('截止时间不能早于当前时间'))
                }
                return Promise.resolve()
              },
            },
          ]}
        >
          <DatePicker
            showTime
            style={{ width: '100%' }}
            format="YYYY-MM-DD HH:mm:ss"
            placeholder="选择截止时间"
            disabledDate={(current) => current && current < dayjs().startOf('day')}
            disabledTime={(current) => {
              if (!current) return {}
              if (current.isSame(dayjs(), 'day')) {
                const now = dayjs()
                return {
                  disabledHours: () => Array.from({ length: now.hour() }, (_, i) => i),
                  disabledMinutes: (selectedHour: number) => {
                    if (selectedHour === now.hour()) {
                      return Array.from({ length: now.minute() + 1 }, (_, i) => i)
                    }
                    return []
                  },
                }
              }
              return {}
            }}
          />
        </Form.Item>
      )}

      <Form.Item style={{ marginBottom: 0 }}>
        <Space>
          <Button type="primary" htmlType="submit" loading={submitting}>
            提交
          </Button>
          <Button onClick={onCancel}>取消</Button>
        </Space>
      </Form.Item>
    </Form>
  )
}

export default EventForm

