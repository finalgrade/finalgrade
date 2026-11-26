import type { MaybePromise } from '../types/maybe-promise.js'

export class IntervalRunner<T = unknown> {
  private timer: number | null = null

  private stopped = true

  public constructor(
    private delay: number,
    private task: () => MaybePromise<T>
  ) {
    this.task = task
    this.delay = delay
  }

  public start() {
    if (this.stopped === false) {
      return
    }

    this.stopped = false
    this.runJob()
  }

  public stop() {
    this.stopped = true
    if (this.timer) {
      clearTimeout(this.timer)
    }
    return this
  }

  public setInterval(delay: number) {
    this.delay = delay
    return this
  }

  private async runJob() {
    if (this.stopped === true) {
      return
    }

    await Promise.resolve(this.task())

    if (this.stopped) {
      return
    }

    this.timer = setTimeout(() => {
      this.runJob()
    }, this.delay) as any
  }
}
