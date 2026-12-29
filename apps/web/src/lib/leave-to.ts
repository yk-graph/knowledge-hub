export const leaveTo = (href: string) => {
  window.location.replace(href)
  return new Promise<never>(() => {})
}
