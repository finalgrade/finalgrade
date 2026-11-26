import { tryCatch } from './try-catch.js'

interface Step<R = any> {
  name: string
  apply: () => Promise<R>
  compensate: (payload: R) => Promise<void>
}

interface CompensationError {
  step: string
  error: unknown
}

class SagaError extends Error {
  public readonly step: Step

  public readonly compensationErrors: CompensationError[] = []

  public constructor(
    message: string,
    config: {
      step: Step
      cause: unknown
      compensationErrors: CompensationError[]
    }
  ) {
    super(message)
    this.step = config.step
    this.compensationErrors = config.compensationErrors
    this.cause = config.cause
  }
}

export class Saga {
  private readonly steps: Step[] = []

  public addStep<R>(name: string, step: Omit<Step<R>, 'name'>) {
    this.steps.push({ ...step, name } as Step)
  }

  public async execute() {
    const completed: Array<{
      step: Step
      result: any
    }> = []

    const compensationErrors: Array<{ step: string; error: unknown }> = []

    for (const step of this.steps) {
      try {
        const result = await step.apply()
        completed.push({
          result,
          step,
        })
      } catch (error) {
        // undo in reverse order, best-effort — a failing compensation must not stop the others
        for (const done of completed.toReversed()) {
          const result = await tryCatch(() => done.step.compensate(done.result))
          if (result.error) {
            compensationErrors.push({
              error: result.error,
              step: done.step.name,
            })
          }
        }

        throw new SagaError('Saga failed', {
          cause: error,
          compensationErrors,
          step,
        })
      }
    }
  }
}
