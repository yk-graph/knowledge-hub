import { cn } from 'cn'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { OwnerBadge } from '@/components/admin/owner-badge'
import { InviteOwnerDialog, ResendInviteButton } from '@/components/admin/owner-invitation'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { buttonVariants } from '@/components/ui/button'
import { formatDate } from '@/lib/format-date'
import { requireSuperAdmin } from '@/lib/session'
import { getCompany, type Owner } from '@/server/companies/companies'

export const instant = false

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

const ownerDetail = (owner: Exclude<Owner, { status: 'not_invited' }>) => {
  switch (owner.status) {
    case 'invited':
      return `Invited ${formatDate(owner.invitedAt)}. The link works until ${formatDate(owner.expiresAt)}.`
    case 'expired':
      return `The link stopped working on ${formatDate(owner.expiresAt)}. Resend the invite to give the owner a new link.`
    case 'joined':
      return `${owner.email} · Joined ${formatDate(owner.joinedAt)}`
  }
}

const cardClassName =
  'flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center'

function OwnerCard({ owner, code }: { owner: Owner; code: string }) {
  if (owner.status === 'not_invited')
    return (
      <div className={cardClassName}>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="font-semibold">No owner yet</p>
          <p className="text-sm text-muted-foreground">
            Invite the owner to get this company started.
          </p>
        </div>
        <InviteOwnerDialog code={code} />
      </div>
    )

  const name = owner.status === 'joined' ? owner.name : owner.email

  return (
    <div className={cardClassName}>
      <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
        <Avatar>
          <AvatarFallback>{initialsOf(name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-2">
            <p className="min-w-0 font-semibold break-words">{name}</p>
            <OwnerBadge status={owner.status} />
          </div>
          <p className="text-sm break-words text-muted-foreground">{ownerDetail(owner)}</p>
        </div>
      </div>
      {owner.status !== 'joined' && (
        <ResendInviteButton code={code} expired={owner.status === 'expired'} />
      )}
    </div>
  )
}

export default async function CompanyPage({ params }: PageProps<'/admin/companies/[code]'>) {
  const user = await requireSuperAdmin()
  const company = await getCompany(user, (await params).code)
  if (!company) notFound()

  return (
    <>
      <Link
        href="/admin/companies"
        className={cn(
          buttonVariants({ variant: 'link', size: 'lg' }),
          'self-start has-[>svg]:pl-0',
        )}
      >
        <ChevronLeft />
        Companies
      </Link>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold break-words">{company.name}</h1>
        <p className="text-sm text-muted-foreground">Code: {company.code}</p>
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl/7 font-semibold">Owner</h2>
        <OwnerCard owner={company.owner} code={company.code} />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl/7 font-semibold">Stores</h2>
        {company.stores.length === 0 ? (
          <p className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">
            No stores yet. The owner adds stores after joining.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {company.stores.map((store) => (
              <li key={store.code} className="flex flex-col gap-1 rounded-lg border bg-card p-4">
                <p className="font-semibold break-words">{store.name}</p>
                <p className="text-sm text-muted-foreground">
                  Code: {store.code} · Added {formatDate(store.createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
