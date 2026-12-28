import { existsSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'

if (existsSync('.env')) process.loadEnvFile('.env')

const { createSuperAdmin } = await import('../src/server/users/create-super-admin.ts')
const { db } = await import('../src/server/lib/db.ts')

const messages = {
  name_missing: 'Enter a name.',
  email_invalid: 'This is not an email address.',
  password_length: 'Use a password of 8 to 128 characters.',
  email_taken: 'This email already has an account. Nothing was changed.',
}

let hidden = false
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk)
    done()
  },
})
const prompt = createInterface({ input: process.stdin, output, terminal: true })

const ask = (question: string) => prompt.question(question)

const askHidden = async (question: string) => {
  process.stdout.write(question)
  hidden = true
  const answer = await prompt.question('')
  hidden = false
  process.stdout.write('\n')
  return answer
}

const fail = (message: string) => {
  console.error(message)
  process.exitCode = 1
}

prompt.on('SIGINT', () => {
  process.stdout.write('\n')
  process.exit(130)
})

const name = await ask('Name: ')
const email = await ask('Email: ')
const password = await askHidden('Password: ')
const repeated = await askHidden('Password again: ')
prompt.close()

if (password !== repeated) {
  fail('The passwords are different. Nothing was changed.')
} else {
  const result = await createSuperAdmin({ name, email, password })
  if (result.ok) console.log(`${result.email} is now a super admin. Sign in at /login.`)
  else fail(messages[result.error])
}

await db.close()
