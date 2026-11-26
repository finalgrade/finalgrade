import {
  createDialog as _createDialog,
  type DialogResult,
} from '@repo/ui/lib/create-dialog.js'
import { zustandHmrFix } from './zustand-hmr-fix.js'

export const createDialog = <P = undefined>(
  name: string,
  defaultProps?: P
): DialogResult<P> => {
  const hook = _createDialog(defaultProps)
  zustandHmrFix(name, hook)
  return hook
}
