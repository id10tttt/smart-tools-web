import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Alert, theme } from 'antd'
import { TablePaginationBar, type TablePaginationBarProps } from './TablePaginationBar'

interface DataTableShellProps {
  /** 顶部工具栏（搜索、筛选、统计、刷新等，固定不随表格滚动） */
  toolbar?: ReactNode
  /** 错误提示条（固定在工具栏下方） */
  error?: string | null
  /** 表格区域渲染函数：接收由 ResizeObserver 实时测量的表体可用高度 bodyHeight（用于 AntD scroll.y 冻结表头） */
  children: (bodyHeight: number) => ReactNode
  /** 底部固定分页栏参数（可选） */
  pagination?: TablePaginationBarProps
  /** 表头预估高度（默认 small=39px / middle=47px） */
  headerHeight?: number
}

/**
 * 全视口高利用率数据表格工作台容器：
 * - 顶部工具栏固定
 * - 中间表体铺满剩余全部视口高度，AntD 表头原生冻结（scroll.y），仅表体滚动
 * - 底部页码栏无论 0 条、1 条还是 80 条数据，始终锚定在视口底部
 */
export function DataTableShell({
  toolbar,
  error,
  children,
  pagination,
  headerHeight = 40,
}: DataTableShellProps) {
  const { token } = theme.useToken()
  const bodyWrapRef = useRef<HTMLDivElement | null>(null)
  const [bodyHeight, setBodyHeight] = useState(420)

  useEffect(() => {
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
  }, [headerHeight])

  return (
    <div
      className="console-table-shell"
      style={{
        flex: 1,
        minHeight: 0,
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
            padding: '12px 16px',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            background: token.colorBgContainer,
          }}
        >
          {toolbar}
        </div>
      )}

      {error && (
        <div style={{ flexShrink: 0, padding: '8px 14px 0' }}>
          <Alert type="error" showIcon title={error} />
        </div>
      )}

      <div
        ref={bodyWrapRef}
        className="console-table-body-wrap"
        style={{
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {children(bodyHeight)}
      </div>

      {pagination && (
        <div style={{ flexShrink: 0 }}>
          <TablePaginationBar {...pagination} />
        </div>
      )}
    </div>
  )
}
