// Credits: https://www.youtube.com/watch?v=aP6w2OzidYM

declare const BRAND: unique symbol

export type Brand<T, B extends string> = T & { [BRAND]: B }
