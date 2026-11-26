import { StringValidator } from '@repo/utils'

export const passwordValidator = new StringValidator({
  rules: [
    {
      fn: (value) => value.length >= 8,
      message: 'mindestens 8 Zeichen lang sein',
    },
    {
      fn: (value) => /[A-Z]/.test(value),
      message: 'mindestens einen Großbuchstaben enthalten',
    },
    {
      fn: (value) => /[a-z]/.test(value),
      message: 'mindestens einen Kleinbuchstaben enthalten',
    },
    {
      fn: (value) => /[0-9]/.test(value),
      message: 'mindestens eine Zahl enthalten',
    },
    {
      fn: (value) => /[^A-Za-z0-9]/.test(value),
      message: 'mindestens ein Sonderzeichen enthalten (z.B. !@#$%^&*)',
    },
  ],
})
