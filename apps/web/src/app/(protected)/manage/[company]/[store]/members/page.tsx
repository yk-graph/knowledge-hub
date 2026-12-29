import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { InviteDialog } from '@/components/manage/member-actions'
import { MemberList } from '@/components/manage/member-list'
import { Section } from '@/components/shared/section'
import { RowListSkeleton } from '@/components/shared/skeletons'
import { requireStore } from '@/lib/session'
import { listMembers } from '@/server/members/members'

const emptyClassName = 'rounded-lg border bg-card p-4 text-sm text-muted-foreground'

async function Members({ params }: { params: Promise<{ company: string; store: string }> }) {
  const codes = await params
  const { user, company, store } = await requireStore(codes.company, codes.store)
  const members = await listMembers(user, company.code, store.code)
  if (!members) notFound()

  const { canManageManagers, managers, staff } = members
  const place = { company: company.code, store: store.code }

  return (
    <>
      <Section
        title="Managers"
        action={
          canManageManagers && (
            <InviteDialog
              place={place}
              storeName={store.name}
              role="manager"
              primary={managers.length === 0}
            />
          )
        }
      >
        {managers.length === 0 ? (
          <p className={emptyClassName}>
            No manager yet. The manager adds the first knowledge and invites the staff.
          </p>
        ) : (
          <MemberList
            members={managers}
            place={place}
            store={store}
            canManage={canManageManagers}
          />
        )}
      </Section>
      <Section
        title="Staff"
        action={
          <InviteDialog
            place={place}
            storeName={store.name}
            role="employee"
            primary={!canManageManagers && staff.length === 0}
          />
        }
      >
        {staff.length === 0 ? (
          <p className={emptyClassName}>No staff yet.</p>
        ) : (
          <MemberList members={staff} place={place} store={store} canManage />
        )}
      </Section>
    </>
  )
}

export default function MembersPage({
  params,
}: {
  params: Promise<{ company: string; store: string }>
}) {
  return (
    <Suspense
      fallback={
        <>
          <Section title="Managers">
            <RowListSkeleton avatar />
          </Section>
          <Section title="Staff">
            <RowListSkeleton avatar />
          </Section>
        </>
      }
    >
      <Members params={params} />
    </Suspense>
  )
}
