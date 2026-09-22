import { Badge } from '@/shared/ui/badge'
import { EmptyState } from '@/shared/ui/empty-state'
import { Panel, PanelHeader } from '@/shared/ui/panel'

type CodewalkAccessDeniedProps = {
  message: string
  title: string
}

export function CodewalkAccessDenied({
  message,
  title,
}: CodewalkAccessDeniedProps) {
  return (
    <Panel className="min-h-[calc(100vh-88px)]">
      <PanelHeader
        actions={<Badge tone="warning">access locked</Badge>}
        description={message}
        title={title}
      />
      <div className="grid min-h-[calc(100vh-137px)] place-items-center p-4">
        <EmptyState
          className="w-full max-w-xl"
          description={message}
          title="Organization membership required"
        />
      </div>
    </Panel>
  )
}
