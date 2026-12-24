interface HtmlMessage {
  type: 'html'
  value: string
}

interface FontCssMessage {
  type: 'css'
  value: string
}

interface LayoutMessage {
  type: 'pagesPerRow'
  value: number
}

export type RendererMessage = { renderChannel: string } & (
  | HtmlMessage
  | FontCssMessage
  | LayoutMessage
)

interface ReadyMessage {
  type: 'ready'
}

interface SizeMessage {
  type: 'size'
  height: number
  width: number
}

export type IframeMessage = { renderChannel: string } & (
  | ReadyMessage
  | SizeMessage
)
