import { DefinitionList } from '@repo/ui/components/definition-list.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { uploadCollection } from '@/api/db/upload.js'
import { Image } from '@/components/image.jsx'
import { useFileUploadDialog } from './hook.js'

export const UploadDetail = () => {
  const uploadId = useFileUploadDialog(
    (s) => s.props?.highlightedItemId || s.props?.selectedItemId
  )

  const { data: upload } = useLiveQuery({ query: (q) =>
      q
        .from({ g: uploadCollection })
        .where(({ g }) => eq(g.id, uploadId))
        .findOne() })

  return (
    <div className="space-y-8">
      <div className="h-72 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
        <Image.Root uploadId={uploadId || undefined} className="size-full">
          <Image.Image className="size-full object-cover" />
          <Image.Fallback>Bild konnte nicht geladen werden</Image.Fallback>
          <Image.Loading>Bild wird geladen...</Image.Loading>
        </Image.Root>
      </div>

      {upload ? (
        <DefinitionList.Root>
          <DefinitionList.Item term="Name" description={upload.displayName} />
          <DefinitionList.Item
            term="Size"
            description={`${Math.round(upload.sizeBytes / 1000)} KB`}
          />
          <DefinitionList.Item term="Type" description={upload.mimeType} />
          {upload.content.type === 'image' && (
            <>
              <DefinitionList.Item
                term="Bildweite"
                description={upload.content.width}
              />
              <DefinitionList.Item
                term="Bildhöhe"
                description={upload.content.height}
              />
            </>
          )}
          <DefinitionList.Item
            term="Created At"
            description={new Date(upload.createdAt).toLocaleString()}
          />
        </DefinitionList.Root>
      ) : (
        <p>No upload selected</p>
      )}
    </div>
  )
}
