import { TRPCError } from '@trpc/server'
import { z } from 'zod'
import { UploadIdSchema } from '#api/library/entites/uploads/upload.js'
import { FormDataSchema } from '#api/library/helper/schema.js'
import {
  UpdateUploadInputSchema,
  type UploadInput,
  UploadInputSchema,
} from '#api/library/services/uploads/dto/input.js'
import { UploadOutputSchema } from '#api/library/services/uploads/dto/output.js'
import { publicProcedure } from '../procedures.js'
import { t } from '../trpc.js'

export const uploadRouter = t.router({
  create: publicProcedure
    .input(FormDataSchema)
    .output(UploadIdSchema.array())
    .mutation(async (opts) => {
      const files = opts.input.getAll('file') as File[]

      if (!files || files.length === 0) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'No files provided',
        })
      }

      const input = UploadInputSchema.parse({
        files: files as UploadInput['files'],
      } satisfies UploadInput)

      return opts.ctx.lib.uploadService.create(input)
    }),

  delete: publicProcedure
    .input(UploadIdSchema.array())
    .output(UploadIdSchema.array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.uploadService.delete(input)
    }),

  list: publicProcedure
    .output(UploadOutputSchema.array())
    .query(async ({ ctx }) => {
      const { lib } = ctx

      return lib.uploadService.list()
    }),

  update: publicProcedure
    .input(UpdateUploadInputSchema.array())
    .output(z.string().array())
    .mutation(({ ctx, input }) => {
      return ctx.lib.uploadService.update(input)
    }),
})
