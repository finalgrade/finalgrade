import { Dialog } from '@repo/ui/components/dialog/index.js'
import type { FC } from 'react'
import { Header } from '../../header.jsx'

const Root: FC<{
  children?: React.ReactNode
}> = ({ children }) => {
  return (
    <Header.Root className="mb-2">
      <Header.Row>
        {children}

        <Heading.Items>
          <Dialog.Close />
        </Heading.Items>
      </Header.Row>
    </Header.Root>
  )
}

const Title: FC<{
  children?: React.ReactNode
}> = (props) => {
  return (
    <Dialog.Title asChild>
      <Header.Title>{props.children}</Header.Title>
    </Dialog.Title>
  )
}

const Description: FC<{
  children?: React.ReactNode
}> = (props) => {
  return (
    <Header.Subline>
      <Dialog.Description>{props.children}</Dialog.Description>
    </Header.Subline>
  )
}

export const Heading = {
  Description,
  Items: Header.Items,
  Root,
  Title,
}
