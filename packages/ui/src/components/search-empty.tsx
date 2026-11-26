import { PiMagnifyingGlass } from 'react-icons/pi'
import { Empty } from './empty.jsx'

export const SearchEmpty = () => {
  return (
    <Empty.Root>
      <Empty.Header>
        <Empty.Icon>
          <PiMagnifyingGlass />
        </Empty.Icon>
        <Empty.Title>Keine Suchergebnisse gefunden</Empty.Title>
        <Empty.Description>
          Starte eine neue Suche, um die gewünschten Ergebnisse zu finden.
        </Empty.Description>
      </Empty.Header>
    </Empty.Root>
  )
}
