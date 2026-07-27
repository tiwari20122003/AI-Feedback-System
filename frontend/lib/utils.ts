export function clampText(input: string, maxLength: number) {
  return input.trim().replace(/\s+/g, ' ').slice(0, maxLength)
}
export function formatDate(iso: string) {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
}
