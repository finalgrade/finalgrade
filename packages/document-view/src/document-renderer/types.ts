interface HtmlMessage {
  type: 'html'
  value: string
}

interface FontCssMessage {
  type: 'css'
  value: string
}

export type RendererMessage = { renderChannel: string } & (
  | HtmlMessage
  | FontCssMessage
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
