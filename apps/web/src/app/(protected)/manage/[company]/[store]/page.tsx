import { redirect } from 'next/navigation'
import { Suspense } from 'react'

type Params = Promise<{ company: string; store: string }>

async function OpenMembers({ params }: { params: Params }): Promise<never> {
  const { company, store } = await params
  redirect(`/manage/${company}/${store}/members`)
}

export default function StorePage({ params }: { params: Params }) {
  return (
    <Suspense>
      <OpenMembers params={params} />
    </Suspense>
  )
}
