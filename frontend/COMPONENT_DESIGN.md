# 组件设计规范

## 📦 组件库架构

```
components/
├── basic/              # 基础组件
│   ├── Button/
│   ├── Input/
│   ├── Select/
│   └── ...
├── business/           # 业务组件
│   ├── EventCard/
│   ├── EventForm/
│   ├── FollowupList/
│   └── ...
├── layout/             # 布局组件
│   ├── AppLayout/
│   ├── Header/
│   ├── Sidebar/
│   └── ...
└── feedback/           # 反馈组件
    ├── Toast/
    ├── Modal/
    ├── Confirm/
    └── ...
```

---

## 🧩 详细组件设计

### 1. EventCard - 事件卡片

#### 视觉设计

```
┌───────────────────────────────────────────┐
│ 🔴 [evt_001]  客户退款问题                │
│ ─────────────────────────────────────────│
│ 📦 ORD2024001  👤 张三  📅 2024-11-15    │
│ ─────────────────────────────────────────│
│ 🏷️ 进行中  ⚠️ 紧急                       │
│ ─────────────────────────────────────────│
│ 客户要求退款，订单金额1200元...           │
│ ─────────────────────────────────────────│
│        [查看详情]  [快速操作 ▼]          │
└───────────────────────────────────────────┘
```

#### TypeScript接口

```typescript
// EventCard.tsx
import React from 'react';
import { Event } from '@/types';

export interface EventCardProps {
  /** 事件数据 */
  event: Event;
  
  /** 点击卡片回调 */
  onClick?: (event: Event) => void;
  
  /** 是否显示操作按钮 */
  showActions?: boolean;
  
  /** 是否显示描述 */
  showDescription?: boolean;
  
  /** 卡片变体 */
  variant?: 'default' | 'compact' | 'detailed';
  
  /** 是否高亮 */
  highlighted?: boolean;
  
  /** 自定义className */
  className?: string;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onClick,
  showActions = true,
  showDescription = true,
  variant = 'default',
  highlighted = false,
  className
}) => {
  // 实现...
};
```

#### 状态管理

```typescript
// 内部状态
const [isHovered, setIsHovered] = useState(false);
const [showMenu, setShowMenu] = useState(false);
const [isLoading, setIsLoading] = useState(false);

// 状态类名映射
const cardClassName = classNames(
  'event-card',
  `event-card--${variant}`,
  {
    'event-card--urgent': event.isUrgent,
    'event-card--highlighted': highlighted,
    'event-card--hoverable': onClick,
    'is-hovered': isHovered
  },
  className
);
```

#### CSS样式

```scss
.event-card {
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s;
  
  &--urgent {
    border-left: 4px solid #f5222d;
  }
  
  &--hoverable {
    cursor: pointer;
    
    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
      transform: translateY(-2px);
    }
  }
  
  &__header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
  }
  
  &__title {
    font-size: 16px;
    font-weight: 500;
    color: #262626;
    flex: 1;
    
    &:hover {
      color: #1890ff;
    }
  }
  
  &__meta {
    display: flex;
    gap: 16px;
    font-size: 12px;
    color: #8c8c8c;
    margin-bottom: 8px;
  }
  
  &__badges {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }
  
  &__description {
    font-size: 14px;
    color: #595959;
    line-height: 1.5;
    max-height: 3em;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  
  &__actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #f0f0f0;
  }
}
```

#### 使用示例

```tsx
// 基础使用
<EventCard 
  event={event} 
  onClick={(e) => navigate(`/events/${e.id}`)} 
/>

// 紧凑模式（列表）
<EventCard 
  event={event}
  variant="compact"
  showDescription={false}
/>

// 详细模式（搜索结果）
<EventCard 
  event={event}
  variant="detailed"
  highlighted={true}
/>
```

---

### 2. EventForm - 事件表单

#### 表单结构

```
┌─────────────────────────────────────────┐
│  📝 新建事件                             │
├─────────────────────────────────────────┤
│  标题 *                                  │
│  [________________________]             │
│                                          │
│  工单号 *                                │
│  [________________________]             │
│                                          │
│  创建人 *                                │
│  [________________________]             │
│                                          │
│  描述                                    │
│  [________________________]             │
│  [________________________]             │
│  [________________________]             │
│                                          │
│  状态 *                                  │
│  [待处理 ▼]                             │
│                                          │
│  ☐ 紧急事件                             │
│                                          │
│  截止时间                                │
│  [选择日期时间...]                      │
│                                          │
├─────────────────────────────────────────┤
│            [取消]  [提交]               │
└─────────────────────────────────────────┘
```

#### TypeScript接口

```typescript
// EventForm.tsx
import React from 'react';
import { useForm } from 'react-hook-form';

export interface EventFormData {
  title: string;
  orderNumber: string;
  creator: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  isUrgent: boolean;
  urgentDeadline?: string;
}

export interface EventFormProps {
  /** 表单模式 */
  mode: 'create' | 'edit';
  
  /** 初始值（编辑模式） */
  initialData?: Partial<EventFormData>;
  
  /** 提交回调 */
  onSubmit: (data: EventFormData) => Promise<void>;
  
  /** 取消回调 */
  onCancel: () => void;
  
  /** 提交中状态 */
  isSubmitting?: boolean;
}

export const EventForm: React.FC<EventFormProps> = ({
  mode,
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false
}) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<EventFormData>({
    defaultValues: initialData
  });
  
  const isUrgent = watch('isUrgent');
  
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* 表单字段 */}
    </form>
  );
};
```

#### 验证规则

```typescript
// validation.ts
import { z } from 'zod';

export const eventFormSchema = z.object({
  title: z.string()
    .min(1, '标题不能为空')
    .max(200, '标题不能超过200字'),
  
  orderNumber: z.string()
    .min(1, '工单号不能为空')
    .regex(/^[A-Z]{3}\d{7}$/, '工单号格式不正确'),
  
  creator: z.string()
    .min(1, '创建人不能为空'),
  
  description: z.string().optional(),
  
  status: z.enum(['pending', 'in_progress', 'completed', 'cancelled']),
  
  isUrgent: z.boolean(),
  
  urgentDeadline: z.string().optional()
}).refine(
  (data) => {
    // 如果是紧急事件，必须填写截止时间
    if (data.isUrgent && !data.urgentDeadline) {
      return false;
    }
    return true;
  },
  {
    message: '紧急事件必须填写截止时间',
    path: ['urgentDeadline']
  }
);
```

#### 表单字段组件

```tsx
// FormField.tsx
export const FormField: React.FC<{
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}> = ({ label, required, error, children }) => (
  <div className="form-field">
    <label className="form-field__label">
      {label}
      {required && <span className="required">*</span>}
    </label>
    <div className="form-field__input">
      {children}
    </div>
    {error && (
      <span className="form-field__error">{error}</span>
    )}
  </div>
);

// 使用
<FormField 
  label="标题" 
  required 
  error={errors.title?.message}
>
  <Input 
    {...register('title')}
    placeholder="请输入事件标题"
  />
</FormField>
```

---

### 3. FollowupList - 跟进记录列表

#### 视觉设计

```
┌─────────────────────────────────────────┐
│  💬 跟进记录 (5条)        [+ 添加跟进]  │
├─────────────────────────────────────────┤
│  ┌───────────────────────────────────┐  │
│  │ 👤 李四  ·  2小时前       [删除]  │  │
│  │ ───────────────────────────────── │  │
│  │ 已联系客户，确认退款金额和原因。   │  │
│  │ 客户同意退款到原支付方式。         │  │
│  └───────────────────────────────────┘  │
│                                          │
│  ┌───────────────────────────────────┐  │
│  │ 👤 张三  ·  1天前         [删除]  │  │
│  │ ───────────────────────────────── │  │
│  │ 已提交退款申请，等待财务审批。     │  │
│  └───────────────────────────────────┘  │
│                                          │
│  [加载更多...]                           │
└─────────────────────────────────────────┘
```

#### TypeScript接口

```typescript
// FollowupList.tsx
import React from 'react';
import { Followup } from '@/types';

export interface FollowupListProps {
  /** 跟进记录列表 */
  followups: Followup[];
  
  /** 是否可编辑 */
  editable?: boolean;
  
  /** 删除回调 */
  onDelete?: (id: number) => Promise<void>;
  
  /** 是否加载中 */
  loading?: boolean;
  
  /** 是否显示添加按钮 */
  showAddButton?: boolean;
  
  /** 添加按钮回调 */
  onAdd?: () => void;
}

export const FollowupList: React.FC<FollowupListProps> = ({
  followups,
  editable = true,
  onDelete,
  loading = false,
  showAddButton = true,
  onAdd
}) => {
  // 实现...
};
```

#### 时间显示工具

```typescript
// utils/time.ts
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

export const formatRelativeTime = (date: string): string => {
  const now = dayjs();
  const target = dayjs(date);
  const diffHours = now.diff(target, 'hour');
  
  if (diffHours < 1) {
    return '刚刚';
  } else if (diffHours < 24) {
    return `${diffHours}小时前`;
  } else if (diffHours < 48) {
    return '昨天';
  } else if (diffHours < 72) {
    return '前天';
  } else {
    return target.format('YYYY-MM-DD HH:mm');
  }
};
```

---

### 4. StatCard - 统计卡片

#### 视觉设计

```
┌─────────────────────┐
│  📊                 │
│  事件总数            │
│                     │
│     25             │
│                     │
│  ↗ +3 (12%)        │
└─────────────────────┘
```

#### TypeScript接口

```typescript
// StatCard.tsx
import React from 'react';

export interface StatCardProps {
  /** 标题 */
  title: string;
  
  /** 数值 */
  value: number;
  
  /** 图标 */
  icon?: React.ReactNode;
  
  /** 颜色主题 */
  color?: 'blue' | 'green' | 'orange' | 'red' | 'purple';
  
  /** 趋势 */
  trend?: {
    value: number;
    direction: 'up' | 'down';
    label?: string;
  };
  
  /** 点击回调 */
  onClick?: () => void;
  
  /** 是否加载中 */
  loading?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color = 'blue',
  trend,
  onClick,
  loading = false
}) => {
  return (
    <div 
      className={`stat-card stat-card--${color} ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
    >
      {loading ? (
        <Skeleton active />
      ) : (
        <>
          <div className="stat-card__header">
            {icon && <div className="stat-card__icon">{icon}</div>}
            <div className="stat-card__title">{title}</div>
          </div>
          
          <div className="stat-card__value">
            {value.toLocaleString()}
          </div>
          
          {trend && (
            <div className={`stat-card__trend stat-card__trend--${trend.direction}`}>
              <TrendIcon direction={trend.direction} />
              <span>{Math.abs(trend.value)}</span>
              {trend.label && <span className="label">{trend.label}</span>}
            </div>
          )}
        </>
      )}
    </div>
  );
};
```

#### CSS样式

```scss
.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
  
  &.clickable {
    cursor: pointer;
    
    &:hover {
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
      transform: translateY(-4px);
    }
  }
  
  &__header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;
  }
  
  &__icon {
    font-size: 24px;
    line-height: 1;
  }
  
  &__title {
    font-size: 14px;
    color: #8c8c8c;
  }
  
  &__value {
    font-size: 32px;
    font-weight: 600;
    line-height: 1.2;
    margin-bottom: 12px;
  }
  
  &__trend {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    
    &--up {
      color: #52c41a;
    }
    
    &--down {
      color: #f5222d;
    }
    
    .label {
      color: #8c8c8c;
      margin-left: 4px;
    }
  }
  
  // 颜色主题
  &--blue {
    .stat-card__icon { color: #1890ff; }
    .stat-card__value { color: #1890ff; }
  }
  
  &--green {
    .stat-card__icon { color: #52c41a; }
    .stat-card__value { color: #52c41a; }
  }
  
  &--orange {
    .stat-card__icon { color: #faad14; }
    .stat-card__value { color: #faad14; }
  }
  
  &--red {
    .stat-card__icon { color: #f5222d; }
    .stat-card__value { color: #f5222d; }
  }
}
```

---

### 5. SearchBar - 搜索栏

#### 视觉设计

```
┌────────────────────────────────┐
│ 🔍 [搜索事件、工单号...]  [✕] │
└────────────────────────────────┘
```

#### TypeScript接口

```typescript
// SearchBar.tsx
import React, { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks';

export interface SearchBarProps {
  /** 占位符文本 */
  placeholder?: string;
  
  /** 搜索回调 */
  onSearch: (keyword: string) => void;
  
  /** 默认值 */
  defaultValue?: string;
  
  /** 防抖延迟(ms) */
  debounceDelay?: number;
  
  /** 是否自动聚焦 */
  autoFocus?: boolean;
  
  /** 是否加载中 */
  loading?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = '搜索...',
  onSearch,
  defaultValue = '',
  debounceDelay = 300,
  autoFocus = false,
  loading = false
}) => {
  const [value, setValue] = useState(defaultValue);
  const debouncedValue = useDebounce(value, debounceDelay);
  
  useEffect(() => {
    onSearch(debouncedValue);
  }, [debouncedValue]);
  
  const handleClear = () => {
    setValue('');
    onSearch('');
  };
  
  return (
    <div className="search-bar">
      <SearchIcon className="search-bar__icon" />
      <input
        type="text"
        className="search-bar__input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoFocus={autoFocus}
      />
      {loading && <LoadingSpinner size="small" />}
      {value && !loading && (
        <CloseIcon 
          className="search-bar__clear" 
          onClick={handleClear}
        />
      )}
    </div>
  );
};
```

#### 防抖Hook

```typescript
// hooks/useDebounce.ts
import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  
  return debouncedValue;
}
```

---

### 6. StatusBadge & PriorityBadge - 状态/优先级标签

#### TypeScript接口

```typescript
// StatusBadge.tsx
import React from 'react';

export type EventStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface StatusBadgeProps {
  status: EventStatus;
  size?: 'small' | 'medium' | 'large';
}

const statusConfig = {
  pending: {
    label: '待处理',
    color: '#faad14',
    icon: '⏳'
  },
  in_progress: {
    label: '进行中',
    color: '#1890ff',
    icon: '⚙️'
  },
  completed: {
    label: '已完成',
    color: '#52c41a',
    icon: '✅'
  },
  cancelled: {
    label: '已取消',
    color: '#d9d9d9',
    icon: '❌'
  }
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ 
  status, 
  size = 'medium' 
}) => {
  const config = statusConfig[status];
  
  return (
    <span 
      className={`status-badge status-badge--${size}`}
      style={{ backgroundColor: config.color }}
    >
      <span className="status-badge__icon">{config.icon}</span>
      <span className="status-badge__label">{config.label}</span>
    </span>
  );
};

// PriorityBadge.tsx
export interface PriorityBadgeProps {
  isUrgent: boolean;
  size?: 'small' | 'medium' | 'large';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ 
  isUrgent, 
  size = 'medium' 
}) => {
  return isUrgent ? (
    <span className={`priority-badge priority-badge--urgent priority-badge--${size}`}>
      ⚠️ 紧急
    </span>
  ) : (
    <span className={`priority-badge priority-badge--normal priority-badge--${size}`}>
      普通
    </span>
  );
};
```

---

### 7. Toast - 消息提示

#### TypeScript接口

```typescript
// Toast.tsx
import React from 'react';
import { createRoot } from 'react-dom/client';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  type: ToastType;
  message: string;
  duration?: number;
}

export const toast = {
  success: (message: string, duration = 3000) => {
    showToast({ type: 'success', message, duration });
  },
  
  error: (message: string, duration = 3000) => {
    showToast({ type: 'error', message, duration });
  },
  
  warning: (message: string, duration = 3000) => {
    showToast({ type: 'warning', message, duration });
  },
  
  info: (message: string, duration = 3000) => {
    showToast({ type: 'info', message, duration });
  }
};

function showToast({ type, message, duration = 3000 }: ToastProps) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  
  const root = createRoot(container);
  
  const close = () => {
    root.unmount();
    document.body.removeChild(container);
  };
  
  root.render(
    <ToastComponent 
      type={type} 
      message={message} 
      onClose={close}
    />
  );
  
  setTimeout(close, duration);
}
```

---

## 📱 响应式组件

### 断点管理

```typescript
// hooks/useBreakpoint.ts
import { useState, useEffect } from 'react';

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const breakpoints = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200
};

export function useBreakpoint(): Breakpoint {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>('lg');
  
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      
      if (width < breakpoints.sm) {
        setBreakpoint('xs');
      } else if (width < breakpoints.md) {
        setBreakpoint('sm');
      } else if (width < breakpoints.lg) {
        setBreakpoint('md');
      } else if (width < breakpoints.xl) {
        setBreakpoint('lg');
      } else {
        setBreakpoint('xl');
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  return breakpoint;
}

// 使用
const breakpoint = useBreakpoint();
const isMobile = breakpoint === 'xs' || breakpoint === 'sm';
```

---

## 🎯 性能优化

### 虚拟滚动

```typescript
// VirtualList.tsx
import React from 'react';
import { FixedSizeList as List } from 'react-window';

export interface VirtualListProps<T> {
  items: T[];
  itemHeight: number;
  height: number;
  renderItem: (item: T, index: number) => React.ReactNode;
}

export function VirtualList<T>({ 
  items, 
  itemHeight, 
  height, 
  renderItem 
}: VirtualListProps<T>) {
  return (
    <List
      height={height}
      itemCount={items.length}
      itemSize={itemHeight}
      width="100%"
    >
      {({ index, style }) => (
        <div style={style}>
          {renderItem(items[index], index)}
        </div>
      )}
    </List>
  );
}
```

### 懒加载图片

```typescript
// LazyImage.tsx
import React, { useState, useEffect, useRef } from 'react';

export interface LazyImageProps {
  src: string;
  alt: string;
  placeholder?: string;
  className?: string;
}

export const LazyImage: React.FC<LazyImageProps> = ({
  src,
  alt,
  placeholder = '/placeholder.png',
  className
}) => {
  const [imageSrc, setImageSrc] = useState(placeholder);
  const [imageRef, setImageRef] = useState<HTMLImageElement | null>(null);
  
  useEffect(() => {
    if (!imageRef) return;
    
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setImageSrc(src);
        observer.disconnect();
      }
    });
    
    observer.observe(imageRef);
    
    return () => observer.disconnect();
  }, [imageRef, src]);
  
  return (
    <img
      ref={setImageRef}
      src={imageSrc}
      alt={alt}
      className={className}
    />
  );
};
```

---

## 📚 组件文档模板

```typescript
/**
 * EventCard - 事件卡片组件
 * 
 * @description
 * 用于展示事件摘要信息的卡片组件，支持多种显示模式和交互。
 * 
 * @example
 * ```tsx
 * <EventCard 
 *   event={event}
 *   onClick={(e) => navigate(`/events/${e.id}`)}
 *   showActions
 * />
 * ```
 * 
 * @see {@link EventCardProps} 完整的Props定义
 * @see {@link Event} 事件数据类型
 */
export const EventCard: React.FC<EventCardProps> = (props) => {
  // ...
};
```

---

## ✅ 组件检查清单

### 开发前

- [ ] 定义TypeScript接口
- [ ] 确定Props和State
- [ ] 设计组件API
- [ ] 考虑可复用性

### 开发中

- [ ] 实现核心功能
- [ ] 添加类型检查
- [ ] 处理边界情况
- [ ] 添加错误处理

### 开发后

- [ ] 编写单元测试
- [ ] 添加Storybook故事
- [ ] 编写使用文档
- [ ] 性能优化
- [ ] 无障碍支持

---

**版本**: v1.0.0  
**最后更新**: 2024-11-16

