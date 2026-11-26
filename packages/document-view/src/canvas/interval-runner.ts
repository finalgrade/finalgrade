// Helper class for interval-based operations
export class IntervalRunner<T = void> {
  private intervalId: number | null = null
  private callback: (data: T) => void
  private currentData: T
  private intervalTime: number

  public constructor(options: {
    time: number
    initialData: T
    callback: (data: T) => void
  }) {
    this.intervalTime = options.time
    this.callback = options.callback
    this.currentData = options.initialData
  }

  public start() {
    if (this.intervalId !== null) {
      return
    }
    this.intervalId = window.setInterval(() => {
      this.callback(this.currentData)
    }, this.intervalTime)
  }

  public stop() {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  public isRunning() {
    return this.intervalId !== null
  }

  public passData(data: T) {
    this.currentData = data
  }
}
