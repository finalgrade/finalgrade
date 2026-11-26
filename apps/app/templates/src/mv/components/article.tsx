import type { FC } from 'react'

const Root: FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <article className="h-full overflow-hidden rounded-sm border border-gray-300 p-2">
      {children}
    </article>
  )
}

const Header: FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return <h3 className="mb-2 font-semibold">{children}</h3>
}

const Content: FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return <div className="text-pretty whitespace-pre-line">{children}</div>
}

export const Article = {
  Content,
  Header,
  Root,
}
