import { notFound } from 'next/navigation'

import { AddCategoryDialog, CategoryActions } from '@/components/manage/category-actions'
import { Row, RowList, RowText, Section } from '@/components/manage/section'
import { requireStore } from '@/lib/session'
import { listCategories } from '@/server/categories/categories'

export const instant = false

export default async function CategoriesPage({
  params,
}: {
  params: Promise<{ company: string; store: string }>
}) {
  const codes = await params
  const { user, company, store } = await requireStore(codes.company, codes.store)
  const categories = await listCategories(user, company.code, store.code)
  if (!categories) notFound()

  const place = { company: company.code, store: store.code }

  return (
    <Section title="Categories" action={<AddCategoryDialog place={place} />}>
      <RowList>
        {categories.map(({ id, name, isDefault, itemCount }) => (
          <Row key={id}>
            <RowText title={name} detail={itemCount === 1 ? '1 item' : `${itemCount} items`} />
            {!isDefault && <CategoryActions place={place} category={{ id, name, itemCount }} />}
          </Row>
        ))}
      </RowList>
    </Section>
  )
}
