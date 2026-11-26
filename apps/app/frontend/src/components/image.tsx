import type { Upload } from '@repo/api/library/entites/uploads/upload.js'
import { eq, useLiveQuery } from '@tanstack/react-db'
import { Slot } from 'radix-ui'
import {
  createContext,
  type FC,
  use,
  useCallback,
  useEffect,
  useState,
} from 'react'
import { uploadCollection } from '@/api/db/upload.js'
import { createUploadImageUrl } from '@/api/helper.js'

const ImageContext = createContext<{
  uploadId: Upload['id'] | undefined
  imgIsLoaded: boolean
  setImgIsLoaded: (isLoaded: boolean) => void
  imgIsLoading: boolean
  setImgIsLoading: (isLoading: boolean) => void
}>({
  imgIsLoaded: false,
  imgIsLoading: false,
  setImgIsLoaded: () => {},
  setImgIsLoading: () => {},
  uploadId: undefined,
})

const useImageContext = () => {
  const context = use(ImageContext)
  if (!context) {
    throw new Error('useImageContext must be used within an ImageProvider')
  }
  return context
}

const useUploadById = (uploadId: Upload['id'] | undefined) => {
  return useLiveQuery({ query: (q) => {
      if (!uploadId) {
        return null
      }

      return q
        .from({ g: uploadCollection })
        .where(({ g }) => eq(g.id, uploadId))
        .findOne()
    } })
}

export interface ImageRootProps {
  id?: string
  uploadId?: Upload['id']
  className?: string
  children?: React.ReactNode
}

const Root: FC<ImageRootProps> = ({ id, uploadId, className, children }) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [imgIsLoading, setImgIsLoading] = useState(true)
  return (
    <ImageContext
      value={{
        imgIsLoaded: isLoaded,
        imgIsLoading,
        setImgIsLoaded: setIsLoaded,
        setImgIsLoading,
        uploadId,
      }}
    >
      <div id={id} className={className}>
        {children}
      </div>
    </ImageContext>
  )
}

export interface ImageImageProps {
  className?: string
  children?: React.ReactNode
}

const ImageImage: FC<ImageImageProps> = ({ className, children }) => {
  const {
    uploadId,
    setImgIsLoaded: setIsLoaded,
    setImgIsLoading,
  } = useImageContext()
  const { data: upload, isLoading } = useUploadById(uploadId)

  useEffect(() => {
    setImgIsLoading(true)
    setIsLoaded(false)
  }, [uploadId, setImgIsLoading, setIsLoaded])

  const handleLoad = useCallback(() => {
    setIsLoaded(true)
    setImgIsLoading(false)
  }, [setIsLoaded, setImgIsLoading])

  const handleError = useCallback(() => {
    setIsLoaded(false)
    setImgIsLoading(false)
  }, [setIsLoaded, setImgIsLoading])

  if (isLoading === true || !upload) {
    return null
  }

  const alt = upload?.displayName || upload?.id || 'Image'

  if (upload.mimeType === 'image/svg+xml') {
    return (
      <img
        src={createUploadImageUrl(upload.id, 'original')}
        alt={alt}
        className={className}
        onLoad={handleLoad}
        onError={handleError}
      />
    )
  }

  return (
    <>
      <img
        src={createUploadImageUrl(upload.id, 'sm')}
        srcSet={[
          `${createUploadImageUrl(upload.id, 'sm')} 320w`,
          `${createUploadImageUrl(upload.id, 'md')} 640w`,
          `${createUploadImageUrl(upload.id, 'lg')} 1920w`,
        ].join(', ')}
        sizes="(max-width: 640px) 320px, (max-width: 1280px) 640px, 1920px"
        alt={alt}
        className={className}
        onLoad={handleLoad}
        onError={handleError}
      />
      {children}
    </>
  )
}

export interface OtherImageComponentProps {
  className?: string
  children?: React.ReactNode
  asChild?: boolean
}

const Fallback: FC<OtherImageComponentProps> = ({ asChild, ...props }) => {
  const Comp = asChild ? Slot.Root : 'div'
  const { imgIsLoaded, imgIsLoading, uploadId } = useImageContext()
  // show fallback if no uploadId
  if (!uploadId) {
    return <Comp {...props} />
  }
  // only show fallback if image is not loaded and not loading anymore
  if (imgIsLoaded || imgIsLoading) {
    return null
  }
  return <Comp {...props} />
}

const Loading: FC<OtherImageComponentProps> = ({ asChild, ...props }) => {
  const Comp = asChild ? Slot.Root : 'div'
  const { imgIsLoading, uploadId } = useImageContext()
  const { isLoading: entityIsLoading, data: upload } = useUploadById(uploadId)

  // show nothing if no uploadId
  if (!uploadId) {
    return null
  }
  // Show loading only if entity is loading or image is loading, but not if entity failed to load
  if ((entityIsLoading || imgIsLoading) && upload !== null) {
    return <Comp {...props} />
  }

  return null
}

const Success: FC<OtherImageComponentProps> = ({ asChild, ...props }) => {
  const Comp = asChild ? Slot.Root : 'div'

  const { imgIsLoaded, uploadId } = useImageContext()

  // show nothing if no uploadId  if (!uploadId) return null
  // Show success only if image is loaded
  if (imgIsLoaded) {
    return <Comp {...props} />
  }

  return null
}

export const Image = {
  Fallback,
  Image: ImageImage,
  Loading,
  Root,
  Success,
}
