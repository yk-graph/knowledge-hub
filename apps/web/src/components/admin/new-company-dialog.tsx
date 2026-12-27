'use client'

import { Plus } from 'lucide-react'
import { useActionState } from 'react'

import {
  createCompanyAction,
  type CompanyFormState,
} from '@/app/(protected)/admin/companies/actions'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const emptyForm: CompanyFormState = { values: { name: '', code: '' }, errors: {} }

function NewCompanyForm() {
  const [{ values, errors }, action, pending] = useActionState(createCompanyAction, emptyForm)

  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      <Field>
        <Label htmlFor="company-name">Company name</Label>
        <Input
          id="company-name"
          name="name"
          defaultValue={values.name}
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
          defaultValue={values.code}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={Boolean(errors.code)}
          aria-describedby="company-code-help company-code-error"
        />
        <FieldError id="company-code-error">{errors.code}</FieldError>
        <FieldDescription id="company-code-help">
          Used in page addresses. Lowercase letters, numbers, and hyphens, up to 16. You cannot
          change it later.
        </FieldDescription>
      </Field>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={pending}>
          Create company
        </Button>
      </DialogFooter>
    </form>
  )
}

export function NewCompanyDialog({ first = false }: { first?: boolean }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button className={first ? 'w-full' : undefined} />}>
        {!first && <Plus />}
        New company
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New company</DialogTitle>
          <DialogDescription>You can invite the owner on the next page.</DialogDescription>
        </DialogHeader>
        <NewCompanyForm />
      </DialogContent>
    </Dialog>
  )
}
