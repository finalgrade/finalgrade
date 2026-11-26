export interface StringRule {
  fn: (value: string) => boolean
  message: string
}

export interface ValidationResult {
  rule: string
  isValid: boolean
}

export class StringValidator {
  private rules: StringRule[]

  public constructor({ rules }: { rules: StringRule[] }) {
    this.rules = rules
  }

  public validate(value: string): ValidationResult[] {
    return this.rules.map((rule) => ({
      isValid: rule.fn(value),
      rule: rule.message,
    }))
  }

  public isValid(value: string): boolean {
    return this.rules.every((rule) => rule.fn(value))
  }

  public ensureValid(value: string): string {
    const isValid = this.isValid(value)

    if (isValid) {
      return value
    }

    const failedRules = this.validate(value)
      .filter((r) => !r.isValid)
      .map((r) => r.rule)

    throw new Error(`String validation failed: ${failedRules.join(', ')}`)
  }
}
