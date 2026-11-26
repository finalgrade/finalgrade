export const toPosix = (p: string): string => {
  return p.replaceAll('\\', '/')
}
