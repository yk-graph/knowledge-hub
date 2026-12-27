import { auth } from '@/server/lib/auth'

export const post = (path: string, body: object, headers: Record<string, string>) =>
  auth.handler(
    new Request(`${process.env.APP_URL}/api/auth${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: process.env.APP_URL!,
        ...headers,
      },
      body: JSON.stringify(body),
    }),
  )

let lastAddress = 0
export const newAddress = () => ({ 'CF-Connecting-IP': `203.0.113.${++lastAddress}` })

export const signIn = (
  email: string,
  password: string,
  headers: Record<string, string> = newAddress(),
) => post('/sign-in/email', { email, password }, headers)

export const cookieOf = (response: Response) =>
  response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ')
