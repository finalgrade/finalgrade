export class SimpleCache {
  private cache: Map<any, { value: any; timestampe: number }> = new Map()

  public constructor(
    private options: {
      staleTimeMs: number
    }
  ) {
    this.options = options
  }

  public async get<T>(key: any, fn: () => T): Promise<Awaited<T>> {
    const cachedValue = this.cache.get(key)

    if (cachedValue) {
      if (Date.now() - cachedValue.timestampe < this.options.staleTimeMs) {
        return cachedValue.value
      }
    }

    const value = await fn()
    this.cache.set(key, { value, timestampe: Date.now() })

    return value
  }

  public invalidate(key: string) {
    this.cache.delete(key)
  }

  public invalidateAll() {
    this.cache.clear()
  }
}
