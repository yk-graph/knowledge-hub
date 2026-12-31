import { Badge } from '@/components/ui/badge'

export function InquiryBadge({ answered }: { answered: boolean }) {
  return <Badge variant={answered ? 'secondary' : 'default'}>{answered ? 'Answered' : 'New'}</Badge>
}
