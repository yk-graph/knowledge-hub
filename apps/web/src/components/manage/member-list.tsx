import { RemoveDialog, ResendButton } from '@/components/manage/member-actions'
import { Row, RowList, RowText } from '@/components/shared/section'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { formatDate, formatShortDate } from '@/lib/format-date'
import { initialsOf } from '@/lib/initials'
import type { Member } from '@/server/members/members'

type Store = { name: string; timezone: string }

function LinkDetail({
  member,
  timeZone,
}: {
  member: Extract<Member, { status: 'invited' | 'expired' }>
  timeZone: string
}) {
  const date = formatDate(member.expiresAt, timeZone)
  const [long, short] =
    member.status === 'invited'
      ? [`The link works until ${date}.`, `Invited · until ${date}`]
      : [
          `The link ended on ${date}.`,
          `Expired · ended ${formatShortDate(member.expiresAt, timeZone)}`,
        ]
  return (
    <>
      <span className="max-sm:hidden">{long}</span>
      <span className="sm:hidden">{short}</span>
    </>
  )
}

export function MemberList({
  members,
  place,
  store,
  canManage,
}: {
  members: Member[]
  place: { company: string; store: string }
  store: Store
  canManage: boolean
}) {
  return (
    <RowList>
      {members.map((member) => {
        const joined = member.status === 'joined'
        const name = joined ? member.name : member.email
        return (
          <Row key={member.id}>
            <Avatar>
              <AvatarFallback>{initialsOf(name)}</AvatarFallback>
            </Avatar>
            <RowText
              title={joined && member.isYou ? `${name} (you)` : name}
              detail={
                joined ? member.email : <LinkDetail member={member} timeZone={store.timezone} />
              }
            />
            {member.status === 'invited' && <Badge className="max-sm:hidden">Invited</Badge>}
            {member.status === 'expired' && (
              <Badge variant="destructive" className="max-sm:hidden">
                Expired
              </Badge>
            )}
            {canManage && joined && (
              <RemoveDialog place={place} storeName={store.name} id={member.id} name={name} />
            )}
            {canManage && !joined && <ResendButton place={place} id={member.id} email={name} />}
          </Row>
        )
      })}
    </RowList>
  )
}
