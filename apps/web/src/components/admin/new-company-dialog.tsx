'use client'

import { Plus } from 'lucide-react'
import { useActionState, useState } from 'react'

import { createCompanyAction, type CompanyFormState } from '@/actions/companies'
import { LoadingOverlay } from '@/components/loading-overlay'
import { PageDialog, PageDialogContent, PageDialogFooter } from '@/components/page-dialog'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogTrigger } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { withName } from '@/lib/code-from-name'

const emptyForm: CompanyFormState = { values: { name: '', code: '' }, errors: {} }

function NewCompanyForm() {
  const [{ values, errors }, action, pending] = useActionState(createCompanyAction, emptyForm)
  const [company, setCompany] = useState(values)

  return (
    <form action={action} noValidate className="flex flex-col gap-5 sm:gap-6">
      <Field>
        <Label htmlFor="company-name">Company name</Label>
        <Input
          id="company-name"
          name="name"
          value={company.name}
          onChange={({ target }) => setCompany(withName(company, target.value))}
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby="company-name-error"
        />
        <FieldError id="company-name-error">{errors.name}</FieldError>
      </Field>
      <Field>
        <Label htmlFor="company-code">Code</Label>
        <Input
          id="company-code"
          name="code"
          value={company.code}
          onChange={({ target }) => setCompany({ ...company, code: target.value })}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={Boolean(errors.code)}
          aria-describedby="company-code-help company-code-error"
        />
        <FieldError id="company-code-error">{errors.code}</FieldError>
        <FieldDescription id="company-code-help">
          Filled in from the name and used in page addresses. Lowercase letters, numbers, and
          hyphens, up to 16. You cannot change it later.
        </FieldDescription>
      </Field>
      <PageDialogFooter pending={pending}>
        <DialogClose disabled={pending} render={<Button variant="outline" />}>
          Cancel
        </DialogClose>
        <Button type="submit" disabled={pending}>
          Create company
        </Button>
      </PageDialogFooter>
      {pending && <LoadingOverlay />}
    </form>
  )
}

export function NewCompanyDialog({ first = false }: { first?: boolean }) {
  return (
    <PageDialog>
      <DialogTrigger render={<Button size="lg" className={first ? 'w-full' : undefined} />}>
        {!first && <Plus />}
        New company
      </DialogTrigger>
      <PageDialogContent
        title="New company"
        description="You can invite the owner on the next page."
      >
        <NewCompanyForm />
      </PageDialogContent>
    </PageDialog>
  )
}
