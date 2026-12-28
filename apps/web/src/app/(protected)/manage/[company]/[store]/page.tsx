import { redirect } from 'next/navigation'

export const instant = false

export default async function StorePage({
  params,
}: {
  params: Promise<{ company: string; store: string }>
}) {
  const { company, store } = await params
  redirect(`/manage/${company}/${store}/members`)
}
