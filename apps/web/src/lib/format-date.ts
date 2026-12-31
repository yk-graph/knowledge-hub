const FIRST_STORES = 'America/Vancouver'

export const formatDate = (date: Date, timeZone = FIRST_STORES) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone }).format(date)

export const formatShortDate = (date: Date, timeZone = FIRST_STORES) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone }).format(date)

export const formatDateTime = (date: Date, timeZone = FIRST_STORES) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone }).format(
    date,
  )
