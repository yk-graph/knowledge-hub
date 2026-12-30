const VISITOR_LIMIT = 3
const VISITOR_WINDOW_MS = 10 * 60 * 1000
const TOTAL_LIMIT = 30
const TOTAL_WINDOW_MS = 24 * 60 * 60 * 1000

let sent: { visitor: string; at: number }[] = []

export const allowMessage = (visitor: string, now = Date.now()) => {
  sent = sent.filter(({ at }) => now - at < TOTAL_WINDOW_MS)
  if (sent.length >= TOTAL_LIMIT) return false

  const recent = sent.filter((one) => one.visitor === visitor && now - one.at < VISITOR_WINDOW_MS)
  if (recent.length >= VISITOR_LIMIT) return false

  sent.push({ visitor, at: now })
  return true
}

export const forgetMessages = () => {
  sent = []
}
