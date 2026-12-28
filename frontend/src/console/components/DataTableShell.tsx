import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Alert, Grid, theme } from 'antd'
import { TablePaginationBar, type TablePaginationBarProps } from './TablePaginationBar'

interface DataTableShellProps {
  /** 顶部工具栏（搜索、筛选、统计、刷新等，固定不随表格滚动） */
  toolbar?: ReactNode
  /** 错误提示条（固定在工具栏下方） */
  error?: string | null
  /** 表格区域渲染函数：桌面端接收 ResizeObserver 测量的表体高度用于冻结表头；移动端为 undefined（自然滚动） */
  children: (bodyHeight: number | undefined, isMobile: boolean) => ReactNode
  /** 底部固定分页栏参数（可选） */
  pagination?: TablePaginationBarProps
  /** 表头预估高度（默认 small=39px / middle=47px） */
  headerHeight?: number
}

/**
 * 响应式数据表格工作台容器：
 * - 桌面端（lg+）：全视口高利用率布局，表头冻结、表体滚动、底部页码栏锚定视口底部
 * - 移动端（< lg）：自然流式高度，避免小屏视口被固定高度挤压变形，支持卡片列表或自然滚动表格
 */
export function DataTableShell({
  toolbar,
  error,
  children,
  pagination,
  headerHeight = 40,
}: DataTableShellProps) {
  const { token } = theme.useToken()
  const screens = Grid.useBreakpoint()
  const isDesktop = Boolean(screens.lg)
  const isMobile = !screens.md
  const bodyWrapRef = useRef<HTMLDivElement | null>(null)
  const [bodyHeight, setBodyHeight] = useState(420)

  useEffect(() => {
    if (!isDesktop) return
    const el = bodyWrapRef.current
    if (!el) return

    const update = () => {
      const measuredHeader = el.querySelector<HTMLElement>('.ant-table-thead')?.offsetHeight
      const theadH = measuredHeader && measuredHeader > 0 ? measuredHeader : headerHeight
      const next = Math.max(180, Math.floor(el.clientHeight - theadH - 1))
      setBodyHeight((prev) => (prev === next ? prev : next))
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [headerHeight, isDesktop])

  return (
    <div
      className="console-table-shell"
      style={{
        flex: isDesktop ? 1 : undefined,
        minHeight: isDesktop ? 0 : undefined,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: token.borderRadiusLG,
        border: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgContainer,
        overflow: 'hidden',
      }}
    >
      {toolbar && (
        <div
          style={{
            flexShrink: 0,
            padding: isMobile ? '12px 12px' : '12px 16px',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            background: token.colorBgContainer,
          }}
        >
          {toolbar}
        </div>
      )}

      {error && (
        <div style={{ flexShrink: 0, padding: '8px 12px 0' }}>
          <Alert type="error" showIcon title={error} />
        </div>
      )}

      <div
        ref={bodyWrapRef}
        className={isDesktop ? 'console-table-body-wrap' : undefined}
        style={{
          flex: isDesktop ? 1 : undefined,
          minHeight: isDesktop ? 0 : undefined,
          overflow: isDesktop ? 'hidden' : 'visible',
          position: 'relative',
        }}
      >
        {children(isDesktop ? bodyHeight : undefined, isMobile)}
      </div>

      {pagination && (
        <div style={{ flexShrink: 0 }}>
          <TablePaginationBar {...pagination} />
        </div>
      )}
    </div>
  )
}
