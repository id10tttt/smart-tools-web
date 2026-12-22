import { Tag } from 'antd'

export function StatusCodeBadge({ code }: { code: number }) {
  const color = code >= 500 ? 'error' : code >= 400 ? 'warning' : 'success'
  return (
    <Tag color={color} variant="filled" className="font-mono">
      {code}
    </Tag>
  )
}
