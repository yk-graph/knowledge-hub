'use client'

import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'

import { checkStoreAction, createStoreAction, type StoreResult } from '@/actions/stores'
import { PageDialog, PageDialogContent, PageDialogFooter } from '@/components/shared/page-dialog'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogTrigger } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from '@/components/ui/toast'
import { withName } from '@/lib/code-from-name'
import { unexpectedError } from '@/lib/error-messages'
import { timeZoneTexts } from '@/lib/time-zones'
import { STORE_TIME_ZONES } from '@/validation/store'

type Errors = Extract<StoreResult, { ok: false }>['errors'] & { form?: string }

const failed: { ok: false; errors: Errors } = {
  ok: false,
  errors: { form: unexpectedError.reload },
}

const timeZones = STORE_TIME_ZONES.map((value) => ({
  value: value as string,
  label: timeZoneTexts[value].option,
}))

const emptyStore = { name: '', code: '', timezone: STORE_TIME_ZONES[0] as string }

function AddStoreSteps({ company, onAdded }: { company: string; onAdded: () => void }) {
  const router = useRouter()
  const [store, setStore] = useState(emptyStore)
  const [confirming, setConfirming] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [pending, startTransition] = useTransition()

  const check = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    startTransition(async () => {
      const result = await checkStoreAction(company, store).catch(() => failed)
      setErrors(result.ok ? {} : result.errors)
      if (!result.ok) return
      setStore({ ...store, name: result.name, code: result.code })
      setConfirming(true)
    })
  }

  const add = () =>
    startTransition(async () => {
      const result = await createStoreAction(company, store).catch(() => failed)
      if (!result.ok) {
        setErrors(result.errors)
        setConfirming(false)
        return
      }
      toast.add({ title: `${result.name} added` })
      startTransition(() => {
        onAdded()
        router.push(`/manage/${company}/${result.code}/members`)
      })
    })

  if (confirming)
    return (
      <PageDialogContent
        title="Is this code right?"
        description="You cannot change the code later."
      >
        <div className="flex flex-col gap-1 rounded-lg border p-4">
          <p className="text-sm break-words text-muted-foreground">{store.name}</p>
          <p className="text-xl/7 font-semibold break-words">{store.code}</p>
        </div>
        <p className="text-sm break-words text-muted-foreground">
          {`It is used in page addresses and in the number of each knowledge, like ${company}_${store.code}_0001.`}
        </p>
        <PageDialogFooter pending={pending}>
          <Button
            variant="outline"
            size="lg"
            disabled={pending}
            onClick={() => setConfirming(false)}
          >
            Back
          </Button>
          <Button size="lg" loading={pending} onClick={add}>
            Add store
          </Button>
        </PageDialogFooter>
      </PageDialogContent>
    )

  return (
    <PageDialogContent title="Add a store" description="You can invite its manager next.">
      <form method="post" onSubmit={check} noValidate className="flex flex-col gap-5 sm:gap-6">
        <Field>
          <Label htmlFor="store-name">Store name</Label>
          <Input
            id="store-name"
            value={store.name}
            onChange={({ target }) => setStore(withName(store, target.value))}
            autoComplete="off"
            aria-invalid={Boolean(errors.name)}
            aria-describedby="store-name-error"
          />
          <FieldError id="store-name-error">{errors.name}</FieldError>
        </Field>
        <Field>
          <Label htmlFor="store-code">Code</Label>
          <Input
            id="store-code"
            value={store.code}
            onChange={({ target }) => setStore({ ...store, code: target.value })}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(errors.code)}
            aria-describedby="store-code-help store-code-error"
          />
          {errors.code ? (
            <FieldError id="store-code-error">{errors.code}</FieldError>
          ) : (
            <FieldDescription id="store-code-help">
              Filled in from the name. Lowercase letters, numbers, and hyphens, up to 16.
            </FieldDescription>
          )}
        </Field>
        <Field>
          <Label htmlFor="store-time-zone">Time zone</Label>
          <Select
            items={timeZones}
            value={store.timezone}
            onValueChange={(timezone) => timezone && setStore({ ...store, timezone })}
          >
            <SelectTrigger
              id="store-time-zone"
              aria-invalid={Boolean(errors.timezone)}
              aria-describedby="store-time-zone-error"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeZones.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError id="store-time-zone-error">{errors.timezone}</FieldError>
        </Field>
        <FieldError>{errors.form}</FieldError>
        <PageDialogFooter pending={pending}>
          <DialogClose disabled={pending} render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <Button type="submit" loading={pending}>
            Next
          </Button>
        </PageDialogFooter>
      </form>
    </PageDialogContent>
  )
}

export function AddStoreDialog({ company, first = false }: { company: string; first?: boolean }) {
  const [open, setOpen] = useState(false)
  const [round, setRound] = useState(0)

  const change = (next: boolean) => {
    if (next) setRound(round + 1)
    setOpen(next)
  }

  return (
    <PageDialog open={open} onOpenChange={change}>
      <DialogTrigger render={<Button size="lg" className={first ? 'w-full' : undefined} />}>
        {!first && <Plus />}
        Add a store
      </DialogTrigger>
      <AddStoreSteps key={round} company={company} onAdded={() => setOpen(false)} />
    </PageDialog>
  )
}
