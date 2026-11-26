import { tw } from '@repo/ui/lib/tw.js'
import type { FC, ReactElement, ReactNode } from 'react'
import { ArcherContainer, ArcherElement } from 'react-archer'

const Container: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => {
  return (
    <ArcherContainer strokeColor="" className={className}>
      {children}
    </ArcherContainer>
  )
}

const Node: FC<{
  id: string
  children: ReactNode
  targetIds?: string[]
  className?: string
}> = ({ id, children, targetIds, ...props }) => {
  return (
    <ArcherElement
      id={id}
      relations={targetIds?.map((targetId) => ({
        targetId,
        className: tw('stroke-gray-700'),
        style: {
          lineStyle: 'curve',
          strokeWidth: 1,
          endShape: {
            circle: {
              radius: 0,
            },
          },
        },
      }))}
      {...props}
    >
      {children as ReactElement<any, any>}
    </ArcherElement>
  )
}

export const Arrows = {
  Container,
  Node,
}
