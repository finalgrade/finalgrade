import type { StringValidator } from '@repo/utils'
import type { FC } from 'react'
import { PiCheckBold } from 'react-icons/pi'
import { tw } from '../lib/tw.js'

export const PasswordValidator: FC<{
  password: string
  passwordValidator: StringValidator
}> = ({ password, passwordValidator }) => {
  const validationResults = passwordValidator.validate(password)

  return (
    <div className="space-y-2">
      {validationResults.map(({ rule, isValid }) => (
        <div key={rule} className="flex items-center gap-4">
          <div
            className={tw(
              'flex size-5 items-center justify-center rounded-full text-xs text-white transition-colors',
              isValid ? 'bg-emerald-400' : 'bg-gray-200'
            )}
          >
            {isValid && <PiCheckBold />}
          </div>
          <div
            className={tw(
              'text-sm font-semibold transition-colors',
              isValid ? 'text-emerald-500' : 'text-gray-500'
            )}
          >
            {rule}
          </div>
        </div>
      ))}
    </div>
  )
}
