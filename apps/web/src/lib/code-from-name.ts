const MAX_LENGTH = 16

export const codeFromName = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-/, '')
    .slice(0, MAX_LENGTH)
    .replace(/-$/, '')

export const withName = <Values extends { name: string; code: string }>(
  values: Values,
  name: string,
): Values => {
  const followsName = values.code === '' || values.code === codeFromName(values.name)
  return { ...values, name, code: followsName ? codeFromName(name) : values.code }
}
