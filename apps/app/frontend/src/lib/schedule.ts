export const runInIdleTime = <T>(fn: () => T): Promise<T> =>
  new Promise((resolve) => {
    // Using requestIdleCallback when available, otherwise yielding via setTimeout.
    // This defers heavy work to keep the UI responsive.
    const ric =
      globalThis.requestIdleCallback ||
      ((cb: (...args: any[]) => void) => setTimeout(cb, 0))
    ric(() => resolve(fn()))
  })
