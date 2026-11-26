export type RequireSome<T, K extends keyof T> = Partial<T> &
  Required<Pick<T, K>>
