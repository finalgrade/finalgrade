import type { Context } from '#api/library/context/index.js'
import type { FontOutput } from './dto/output.js'
import { getFonts } from './get-fonts.js'

export class FontService {
  public constructor(private ctx: Context) {
    this.ctx = ctx
  }

  public async list(): Promise<FontOutput[]> {
    const uploads = await this.ctx.store.uploads.getAll()

    const fonts = getFonts(uploads)

    return fonts
  }
}
