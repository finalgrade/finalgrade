import type { FC, ReactNode } from 'react'

export const createScope = <T>(defaultValue?: T) => {
  let current = defaultValue ?? (null as T | null)

  // biome-ignore lint/correctness/noComponentHookFactories: its a factory function that returns a component and a hook
  const Root: FC<{ value: T; children?: ReactNode }> = ({
    value,
    children,
  }) => {
    current = value
    return children
  }

  // biome-ignore lint/correctness/noComponentHookFactories: its a factory function that returns a component and a hook
  const useValue = (): T => {
    if (current === null) {
      throw new Error('useValue must be used within a Root component')
    }

    return current
  }

  return [Root, useValue] as const
}
