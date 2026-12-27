import { redirect } from 'next/navigation'

export const instant = false

export default async function StorePage({ params }: PageProps<'/manage/[company]/[store]'>) {
  const { company, store } = await params
  redirect(`/manage/${company}/${store}/members`)
}
