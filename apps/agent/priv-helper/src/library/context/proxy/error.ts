export class CaddyApiError extends Error {
  public constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly body: string
  ) {
    super(`Caddy API error ${status} ${statusText}: ${body}`)

    this.name = 'CaddyApiError'
  }

  public static async fromResponse(response: Response): Promise<CaddyApiError> {
    return new CaddyApiError(
      response.status,
      response.statusText,
      await response.text()
    )
  }
}
