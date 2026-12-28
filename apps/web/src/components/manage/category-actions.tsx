'use client'

import { Plus } from 'lucide-react'

import { addCategoryAction, deleteCategoryAction, renameCategoryAction } from '@/actions/categories'
import { ConfirmDialog } from '@/components/manage/confirm-dialog'
import { TextDialog } from '@/components/manage/text-dialog'
import { Button } from '@/components/ui/button'

type Place = { company: string; store: string }
type Category = { id: string; name: string; itemCount: number }

export function AddCategoryDialog({ place }: { place: Place }) {
  return (
    <TextDialog
      trigger={<Button size="lg" />}
      triggerLabel={
        <>
          <Plus />
          Add category
        </>
      }
      title="Add a category"
      label="Name"
      submitLabel="Add category"
      onSubmit={(name) => addCategoryAction(place, name)}
    />
  )
}

const deleteDescription = (count: number) => {
  if (count === 0) return 'It has no items. Nothing else changes.'
  if (count === 1) return 'Its 1 item moves to Uncategorized. Nothing in it is deleted.'
  return `Its ${count} items move to Uncategorized. Nothing in them is deleted.`
}

export function CategoryActions({ place, category }: { place: Place; category: Category }) {
  const { id, name, itemCount } = category

  return (
    <>
      <TextDialog
        trigger={<Button variant="secondary" size="sm" aria-label={`Rename ${name}`} />}
        triggerLabel="Rename"
        title={`Rename “${name}”`}
        description="The knowledge in it stays the same."
        label="Name"
        defaultValue={name}
        submitLabel="Save"
        onSubmit={(newName) => renameCategoryAction(place, id, newName)}
      />
      <ConfirmDialog
        label="Delete"
        triggerLabel={`Delete ${name}`}
        title={`Delete “${name}”?`}
        description={deleteDescription(itemCount)}
        onConfirm={() => deleteCategoryAction(place, id)}
      />
    </>
  )
}
