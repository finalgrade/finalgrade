import {
  ActionButtons,
  ActionItemButton,
  ActionItemSelect,
} from './components/actions.js'
import { BulkActionBarButton } from './components/button.js'
import { BulkActionBarDelete } from './components/delete.js'
import { BulkActionBarRoot } from './components/root.js'

export const BulkActionBar = {
  ActionItemButton,
  ActionItemSelect,
  Actions: ActionButtons,
  Button: BulkActionBarButton,
  Delete: BulkActionBarDelete,
  Root: BulkActionBarRoot,
}
