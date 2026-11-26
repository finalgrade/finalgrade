// credits:
// https://dev.to/pffigueiredo/typescript-utility-keyof-nested-object-2pa3

export type NestedKeyOf<O extends Record<string, any>> = {
  [K in Extract<keyof O, string>]: O[K] extends Array<any>
    ? K
    : O[K] extends Record<string, any>
      ? `${K}` | `${K}.${NestedKeyOf<O[K]>}`
      : K
}[Extract<keyof O, string>]

// Type to extract the value type for a given nested key
export type NestedValueOf<
  O extends Record<string, any>,
  P extends NestedKeyOf<O>,
> = P extends `${infer K}.${infer Rest}`
  ? K extends keyof O
    ? Rest extends NestedKeyOf<O[K]>
      ? NestedValueOf<O[K], Rest> // Recursively extract value type for the nested key
      : never
    : never
  : P extends keyof O
    ? O[P] // Base case: return the value type for the key
    : never
