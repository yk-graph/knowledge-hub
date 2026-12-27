const formatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'America/Vancouver',
})

export const formatDate = (date: Date) => formatter.format(date)
