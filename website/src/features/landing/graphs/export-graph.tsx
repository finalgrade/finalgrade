import { ImFilePdf } from 'react-icons/im'
import { Paper } from './components.js'

const PDF = () => {
  return (
    <Paper className="flex h-40 w-30 flex-none items-center justify-center">
      <ImFilePdf className="text-2xl text-rose-500" />
    </Paper>
  )
}

export const ExportGraph = () => {
  return (
    <div className="relative flex h-48 items-center justify-center">
      <div className="absolute">
        <PDF />
      </div>
      <div className="absolute translate-3">
        <PDF />
      </div>
    </div>
  )
}
