import { Badge } from '@/components/ui/badge'

const badges = {
  not_invited: { label: 'Not invited', variant: 'outline' },
  invited: { label: 'Invited', variant: 'default' },
  expired: { label: 'Expired', variant: 'destructive' },
  joined: { label: 'Joined', variant: 'secondary' },
} as const

export function InvitationBadge({ status }: { status: keyof typeof badges }) {
  const { label, variant } = badges[status]
  return <Badge variant={variant}>{label}</Badge>
}
