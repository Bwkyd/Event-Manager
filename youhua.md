# 事件管理系统前端优化文档

## 文档说明
本文档用于指导AI进行代码修改，实现以下三个核心优化目标：
1. 简化事件状态：从4个状态简化为2个（进行中、已完成）
2. 在事件卡片上直接添加操作按钮（跟进、完成、详情）
3. 点击事件卡片展开跟进记录，而非跳转详情页

---

## 一、状态简化优化

### 1.1 优化目标
- 将事件状态从 `pending`、`in_progress`、`completed`、`cancelled` 简化为 `in_progress`、`completed`
- 创建事件时默认状态为 `in_progress`（进行中），不再需要用户选择状态
- 移除所有状态选择相关的UI组件

### 1.2 需要修改的文件清单

#### 前端文件：
1. `frontend/src/types/index.ts` - 类型定义
2. `frontend/src/components/EventForm.tsx` - 事件表单组件
3. `frontend/src/utils/status.ts` - 状态工具函数
4. `frontend/src/components/StatusBadge.tsx` - 状态徽章组件
5. `frontend/src/pages/Dashboard.tsx` - 统计看板页面
6. `frontend/src/pages/EventList.tsx` - 事件列表页面
7. `frontend/src/pages/UrgentEvents.tsx` - 紧急事件页面
8. `frontend/src/pages/HistoryEvents.tsx` - 历史事件页面

#### 后端文件：
1. `api/models.py` - 数据模型定义
2. `api/database.py` - 数据库操作
3. `api/main.py` - API路由处理

### 1.3 具体修改内容

#### 1.3.1 前端类型定义修改 (`frontend/src/types/index.ts`)
```typescript
// 修改前：
export type EventStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled'

// 修改后：
export type EventStatus = 'in_progress' | 'completed'
```

#### 1.3.2 事件表单组件修改 (`frontend/src/components/EventForm.tsx`)
- **删除**：状态选择字段（`Form.Item name="status"`）
- **修改**：`initialValues` 中移除 `status: 'pending'`，改为 `status: 'in_progress'`
- **修改**：`EventFormData` 接口中 `status` 字段改为可选，或创建时自动设置为 `in_progress`

具体修改：
```typescript
// 删除整个状态选择表单项（约77-84行）
<Form.Item name="status" label="状态" rules={[{ required: true }]}>
  <Select>
    <Select.Option value="pending">待处理</Select.Option>
    <Select.Option value="in_progress">进行中</Select.Option>
    <Select.Option value="completed">已完成</Select.Option>
    <Select.Option value="cancelled">已取消</Select.Option>
  </Select>
</Form.Item>

// 修改 initialValues（约32-37行）
initialValues={{
  status: 'in_progress',  // 默认状态改为 in_progress
  is_urgent: false,
  ...initialValues,
  urgent_deadline: initialValues?.urgent_deadline ? dayjs(initialValues.urgent_deadline) : undefined,
}}
```

#### 1.3.3 状态工具函数修改 (`frontend/src/utils/status.ts`)
```typescript
// 修改前：
export const statusConfig = {
  pending: { label: '待处理', color: '#faad14' },
  in_progress: { label: '进行中', color: '#1890ff' },
  completed: { label: '已完成', color: '#52c41a' },
  cancelled: { label: '已取消', color: '#d9d9d9' },
}

// 修改后：
export const statusConfig = {
  in_progress: {
    label: '进行中',
    color: '#1890ff',
  },
  completed: {
    label: '已完成',
    color: '#52c41a',
  },
}
```

#### 1.3.4 统计看板修改 (`frontend/src/pages/Dashboard.tsx`)
- **删除**："待处理"统计卡片（约83-90行）
- **保留**："进行中"和"已完成"统计卡片
- **修改**：`Stats` 类型定义中移除 `pending_events` 字段

#### 1.3.5 后端模型修改 (`api/models.py`)
```python
# 修改前：
class EventStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

# 修改后：
class EventStatus(str, Enum):
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
```

```python
# 修改前：
status: EventStatus = Field(EventStatus.PENDING, description="事件状态")

# 修改后：
status: EventStatus = Field(EventStatus.IN_PROGRESS, description="事件状态")
```

#### 1.3.6 后端数据库统计修改 (`api/database.py`)
- **修改**：`get_stats()` 方法中移除 `pending_events` 统计
- **修改**：所有查询中 `status = 'pending'` 改为 `status = 'in_progress'`
- **修改**：所有查询中 `status != 'completed'` 改为 `status = 'in_progress'`

具体修改位置：
- 约275-278行：统计查询SQL
- 约99行：事件列表查询条件
- 约122行：事件计数查询条件
- 约266行：紧急事件查询条件

---

## 二、事件卡片操作按钮优化

### 2.1 优化目标
- 在事件卡片上直接添加三个操作按钮：
  1. **跟进**按钮：点击后弹出跟进表单，快速添加跟进记录
  2. **完成**按钮：点击后弹出完成确认表单，填写完成信息后标记为已完成
  3. **详情**按钮：跳转到事件详情页面

### 2.2 需要修改的文件清单
1. `frontend/src/components/EventCard.tsx` - 事件卡片组件（核心修改）
2. `frontend/src/pages/EventList.tsx` - 事件列表页面（添加状态管理）
3. `frontend/src/pages/UrgentEvents.tsx` - 紧急事件页面（添加状态管理）
4. `frontend/src/pages/Dashboard.tsx` - 统计看板页面（添加状态管理）
5. `frontend/src/pages/HistoryEvents.tsx` - 历史事件页面（添加状态管理）

### 2.3 具体修改内容

#### 2.3.1 事件卡片组件修改 (`frontend/src/components/EventCard.tsx`)

**修改要点：**
1. 移除整个卡片的 `onClick` 事件，不再跳转到详情页
2. 在卡片底部添加操作按钮区域
3. 添加三个按钮：跟进、完成、详情
4. 通过 props 接收回调函数

**完整修改后的组件结构：**
```typescript
interface EventCardProps {
  event: Event
  onFollowup?: (event: Event) => void  // 新增：跟进回调
  onComplete?: (event: Event) => void   // 新增：完成回调
  onViewDetail?: (event: Event) => void // 新增：查看详情回调
}

const EventCard = ({ event, onFollowup, onComplete, onViewDetail }: EventCardProps) => {
  // 移除 navigate 和 handleClick 函数
  
  return (
    <Card
      hoverable={false}  // 改为 false，因为不再点击跳转
      style={{
        marginBottom: 16,
        borderLeft: event.is_urgent ? '4px solid #f5222d' : undefined,
      }}
    >
      {/* 原有的事件信息展示保持不变 */}
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        {/* ... 原有内容 ... */}
      </Space>
      
      {/* 新增：操作按钮区域 */}
      <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        {event.status === 'in_progress' && (
          <>
            <Button 
              size="small" 
              onClick={(e) => {
                e.stopPropagation()
                onFollowup?.(event)
              }}
            >
              跟进
            </Button>
            <Button 
              type="primary" 
              size="small"
              onClick={(e) => {
                e.stopPropagation()
                onComplete?.(event)
              }}
            >
              完成
            </Button>
          </>
        )}
        <Button 
          size="small" 
          onClick={(e) => {
            e.stopPropagation()
            onViewDetail?.(event)
          }}
        >
          详情
        </Button>
      </div>
    </Card>
  )
}
```

#### 2.3.2 事件列表页面修改 (`frontend/src/pages/EventList.tsx`)

**修改要点：**
1. 添加跟进表单的 Modal 状态管理
2. 添加完成表单的 Modal 状态管理
3. 实现跟进和完成的处理函数
4. 将回调函数传递给 EventCard

**需要添加的状态：**
```typescript
const [showFollowupModal, setShowFollowupModal] = useState(false)
const [showCompleteModal, setShowCompleteModal] = useState(false)
const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
const [followupForm] = Form.useForm()
const [submittingFollowup, setSubmittingFollowup] = useState(false)
const [submittingComplete, setSubmittingComplete] = useState(false)
```

**需要添加的处理函数：**
```typescript
// 处理跟进
const handleFollowup = (event: Event) => {
  setSelectedEvent(event)
  setShowFollowupModal(true)
}

// 提交跟进记录
const handleSubmitFollowup = async () => {
  if (!selectedEvent) return
  try {
    await followupForm.validateFields()
    setSubmittingFollowup(true)
    const values = followupForm.getFieldsValue()
    await followupApi.createFollowup({
      event_id: selectedEvent.id,
      ...values,
    })
    message.success('跟进记录添加成功')
    followupForm.resetFields()
    setShowFollowupModal(false)
    setSelectedEvent(null)
    loadEvents()
  } catch (err) {
    // 错误处理
  } finally {
    setSubmittingFollowup(false)
  }
}

// 处理完成
const handleComplete = (event: Event) => {
  setSelectedEvent(event)
  setShowCompleteModal(true)
}

// 提交完成
const handleSubmitComplete = async () => {
  if (!selectedEvent) return
  try {
    await eventApi.updateEvent(selectedEvent.id, {
      status: 'completed',
    })
    message.success('事件已完成')
    setShowCompleteModal(false)
    setSelectedEvent(null)
    loadEvents()
  } catch (err) {
    // 错误处理
  }
}
```

**修改 EventCard 使用：**
```typescript
{events.map((event) => (
  <EventCard 
    key={event.id} 
    event={event}
    onFollowup={handleFollowup}
    onComplete={handleComplete}
    onViewDetail={(event) => navigate(`/events/${event.id}`)}
  />
))}
```

**添加 Modal 组件：**
```typescript
{/* 跟进表单弹窗 */}
<Modal
  title="添加跟进记录"
  open={showFollowupModal}
  onCancel={() => {
    setShowFollowupModal(false)
    setSelectedEvent(null)
    followupForm.resetFields()
  }}
  onOk={handleSubmitFollowup}
  confirmLoading={submittingFollowup}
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

{/* 完成确认弹窗 */}
<Modal
  title="完成事件"
  open={showCompleteModal}
  onCancel={() => {
    setShowCompleteModal(false)
    setSelectedEvent(null)
  }}
  onOk={handleSubmitComplete}
  confirmLoading={submittingComplete}
  okText="确认完成"
  cancelText="取消"
>
  <p>确定要将事件 <strong>[{selectedEvent?.id}] {selectedEvent?.title}</strong> 标记为已完成吗？</p>
</Modal>
```

#### 2.3.3 其他页面修改
- `UrgentEvents.tsx`、`Dashboard.tsx`、`HistoryEvents.tsx` 需要同样的修改
- 复用相同的跟进和完成处理逻辑

---

## 三、点击展开跟进记录优化

### 3.1 优化目标
- 点击事件卡片时，在卡片下方展开显示该事件的跟进记录
- 不再跳转到详情页
- 详情页通过"详情"按钮单独进入
- 支持展开/收起切换

### 3.2 需要修改的文件清单
1. `frontend/src/components/EventCard.tsx` - 事件卡片组件（核心修改）
2. `frontend/src/pages/EventList.tsx` - 事件列表页面（添加展开状态管理）
3. `frontend/src/pages/UrgentEvents.tsx` - 紧急事件页面
4. `frontend/src/pages/Dashboard.tsx` - 统计看板页面
5. `frontend/src/pages/HistoryEvents.tsx` - 历史事件页面

### 3.3 具体修改内容

#### 3.3.1 事件卡片组件修改 (`frontend/src/components/EventCard.tsx`)

**修改要点：**
1. 添加 `expanded` prop 控制是否展开
2. 添加 `onToggleExpand` 回调函数
3. 在卡片下方条件渲染跟进记录列表
4. 需要接收 `followups` 数据或通过 API 获取

**修改后的组件结构：**
```typescript
interface EventCardProps {
  event: Event
  expanded?: boolean  // 新增：是否展开
  followups?: Followup[]  // 新增：跟进记录列表
  onToggleExpand?: (event: Event) => void  // 新增：切换展开状态
  onFollowup?: (event: Event) => void
  onComplete?: (event: Event) => void
  onViewDetail?: (event: Event) => void
}

const EventCard = ({ 
  event, 
  expanded = false,
  followups = [],
  onToggleExpand,
  onFollowup, 
  onComplete, 
  onViewDetail 
}: EventCardProps) => {
  return (
    <div>
      <Card
        hoverable={true}  // 恢复 hoverable，用于展开交互
        onClick={() => onToggleExpand?.(event)}  // 点击卡片切换展开状态
        style={{
          marginBottom: 16,
          borderLeft: event.is_urgent ? '4px solid #f5222d' : undefined,
        }}
      >
        {/* 原有的事件信息展示 */}
        <Space direction="vertical" size="small" style={{ width: '100%' }}>
          {/* ... 原有内容 ... */}
        </Space>
        
        {/* 操作按钮区域 */}
        <div 
          style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end', gap: 8 }}
          onClick={(e) => e.stopPropagation()}  // 阻止事件冒泡
        >
          {/* ... 按钮 ... */}
        </div>
      </Card>
      
      {/* 展开的跟进记录区域 */}
      {expanded && (
        <Card 
          style={{ marginTop: -16, marginBottom: 16, marginLeft: 24, borderTop: 'none' }}
          bodyStyle={{ paddingTop: 8 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Typography.Text strong>跟进记录 ({followups.length})</Typography.Text>
            <Button 
              type="link" 
              size="small"
              onClick={() => onFollowup?.(event)}
            >
              添加跟进
            </Button>
          </div>
          <FollowupList followups={followups} />
        </Card>
      )}
    </div>
  )
}
```

#### 3.3.2 事件列表页面修改 (`frontend/src/pages/EventList.tsx`)

**修改要点：**
1. 添加展开状态管理（记录哪些事件已展开）
2. 添加跟进记录数据管理
3. 实现切换展开状态的函数
4. 展开时加载跟进记录

**需要添加的状态：**
```typescript
const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set())
const [followupsMap, setFollowupsMap] = useState<Record<string, Followup[]>>({})
const [loadingFollowups, setLoadingFollowups] = useState<Record<string, boolean>>({})
```

**需要添加的处理函数：**
```typescript
// 切换展开状态
const handleToggleExpand = async (event: Event) => {
  const eventId = event.id
  const isExpanded = expandedEvents.has(eventId)
  
  if (isExpanded) {
    // 收起：从展开集合中移除
    setExpandedEvents(prev => {
      const next = new Set(prev)
      next.delete(eventId)
      return next
    })
  } else {
    // 展开：添加到展开集合，并加载跟进记录
    setExpandedEvents(prev => new Set(prev).add(eventId))
    
    // 如果还没有加载过跟进记录，则加载
    if (!followupsMap[eventId]) {
      setLoadingFollowups(prev => ({ ...prev, [eventId]: true }))
      try {
        const followups = await followupApi.getFollowups(eventId)
        setFollowupsMap(prev => ({ ...prev, [eventId]: followups }))
      } catch (err) {
        // 错误处理
      } finally {
        setLoadingFollowups(prev => ({ ...prev, [eventId]: false }))
      }
    }
  }
}

// 添加跟进后刷新跟进记录
const handleFollowupSuccess = async (eventId: string) => {
  try {
    const followups = await followupApi.getFollowups(eventId)
    setFollowupsMap(prev => ({ ...prev, [eventId]: followups }))
  } catch (err) {
    // 错误处理
  }
}
```

**修改 EventCard 使用：**
```typescript
{events.map((event) => (
  <EventCard 
    key={event.id} 
    event={event}
    expanded={expandedEvents.has(event.id)}
    followups={followupsMap[event.id] || []}
    onToggleExpand={handleToggleExpand}
    onFollowup={handleFollowup}
    onComplete={handleComplete}
    onViewDetail={(event) => navigate(`/events/${event.id}`)}
  />
))}
```

**修改跟进提交成功后的处理：**
```typescript
const handleSubmitFollowup = async () => {
  // ... 原有逻辑 ...
  if (selectedEvent) {
    await handleFollowupSuccess(selectedEvent.id)  // 刷新跟进记录
  }
  // ...
}
```

---

## 四、数据迁移说明

### 4.1 数据库迁移
由于状态字段的简化，需要对现有数据进行迁移：

**迁移规则：**
- `pending` → `in_progress`
- `in_progress` → `in_progress`（保持不变）
- `completed` → `completed`（保持不变）
- `cancelled` → `in_progress`（取消的事件恢复为进行中）

**迁移SQL脚本：**
```sql
-- 将 pending 状态改为 in_progress
UPDATE events SET status = 'in_progress' WHERE status = 'pending';

-- 将 cancelled 状态改为 in_progress
UPDATE events SET status = 'in_progress' WHERE status = 'cancelled';
```

**迁移脚本位置：**
- 可以在 `api/database.py` 中添加迁移函数
- 或者在应用启动时自动执行迁移

---

## 五、API接口修改说明

### 5.1 后端接口修改
- **创建事件接口** (`POST /api/events`)：不再接收 `status` 字段，后端自动设置为 `in_progress`
- **更新事件接口** (`PUT /api/events/{id}`)：`status` 字段只接受 `in_progress` 或 `completed`
- **统计接口** (`GET /stats`)：移除 `pending_events` 字段

### 5.2 类型定义修改
- 所有涉及 `EventStatus` 的地方都需要更新
- API 响应中的状态值只可能是 `in_progress` 或 `completed`

---

## 六、测试要点

### 6.1 功能测试
1. **状态简化测试**：
   - 创建事件时，状态自动为"进行中"
   - 无法选择其他状态
   - 已完成事件显示为"已完成"

2. **操作按钮测试**：
   - 点击"跟进"按钮，弹出跟进表单
   - 点击"完成"按钮，弹出完成确认
   - 点击"详情"按钮，跳转到详情页
   - 已完成事件不显示"跟进"和"完成"按钮

3. **展开跟进记录测试**：
   - 点击事件卡片，展开/收起跟进记录
   - 展开时自动加载跟进记录
   - 添加跟进后，展开区域自动刷新

### 6.2 兼容性测试
- 确保所有使用 EventCard 的页面都正常工作
- 确保统计看板正确显示数据
- 确保搜索功能正常工作

---

## 七、实施顺序建议

1. **第一步**：修改类型定义和状态工具函数
2. **第二步**：修改后端模型和数据库操作
3. **第三步**：执行数据迁移
4. **第四步**：修改事件表单组件（移除状态选择）
5. **第五步**：修改事件卡片组件（添加按钮和展开功能）
6. **第六步**：修改各个页面组件（添加状态管理和回调函数）
7. **第七步**：测试所有功能

---

## 八、注意事项

1. **向后兼容**：如果现有数据中有 `pending` 或 `cancelled` 状态，需要先执行数据迁移
2. **状态一致性**：确保前后端状态定义完全一致
3. **用户体验**：展开/收起动画可以提升体验，但不是必须的
4. **性能考虑**：跟进记录可以按需加载，避免一次性加载所有数据
5. **错误处理**：所有 API 调用都需要适当的错误处理

---

## 九、完成标准

优化完成后，系统应该满足：
1. ✅ 创建事件时不需要选择状态，默认为"进行中"
2. ✅ 事件卡片上有"跟进"、"完成"、"详情"三个按钮
3. ✅ 点击事件卡片展开跟进记录，不跳转页面
4. ✅ 点击"详情"按钮才跳转到详情页
5. ✅ 所有页面功能正常，无报错
6. ✅ 统计数据正确显示