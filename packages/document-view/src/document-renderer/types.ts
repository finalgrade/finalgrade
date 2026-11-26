interface HtmlMessage {
  type: 'html'
  value: string
}

interface FontCssMessage {
  type: 'css'
  value: string
}

export type RendererMessage =
  | ({
      renderChannel: string
    } & HtmlMessage)
  | FontCssMessage
