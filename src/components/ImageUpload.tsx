import { useEffect, useState } from 'react'
import { resized, uploadImage } from '../lib/imagekit'
import { btnGhost } from '../lib/styles'
import { ImageCropDialog } from './ImageCropDialog'
import { ErrorNote } from './Spinner'

type Props = {
  value: string
  onChange: (url: string) => void
  folder?: string // ImageKit folder
  wide?: boolean // landscape preview, for hero-style images
}

export function ImageUpload({ value, onChange, folder = '/gym/trainers', wide = false }: Props) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // file waiting in the crop dialog, with an object URL for previewing it
  const [pending, setPending] = useState<{ file: File; url: string } | null>(null)

  const pendingUrl = pending?.url
  useEffect(() => () => (pendingUrl ? URL.revokeObjectURL(pendingUrl) : undefined), [pendingUrl])

  function pick(file: File | undefined) {
    if (!file) return
    setError(null)
    setPending({ file, url: URL.createObjectURL(file) })
  }

  async function upload(file: File) {
    setPending(null)
    setUploading(true)
    setError(null)
    try {
      onChange(await uploadImage(file, folder))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  function uploadCropped(blob: Blob) {
    const name = (pending?.file.name ?? 'image').replace(/\.[^.]+$/, '') + '.jpg'
    return upload(new File([blob], name, { type: 'image/jpeg' }))
  }

  const box = wide ? 'h-20 w-36' : 'h-20 w-20'

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4">
        {value ? (
          <img src={resized(value, wide ? 320 : 160)} alt="" className={`${box} rounded-xl object-cover`} />
        ) : (
          <div
            className={`${box} flex items-center justify-center rounded-xl border border-dashed border-slate-700 text-xs text-slate-500`}
          >
            No photo
          </div>
        )}
        <label className={`${btnGhost} cursor-pointer`}>
          {uploading ? 'Uploading…' : value ? 'Replace photo' : 'Upload photo'}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              pick(e.target.files?.[0])
              e.target.value = '' // lets the same file be picked again after cancelling
            }}
          />
        </label>
      </div>
      <ErrorNote message={error} />
      {pending && (
        <ImageCropDialog
          src={pending.url}
          aspect={wide ? 16 / 9 : 1}
          maxWidth={wide ? 1920 : 1000}
          onCancel={() => setPending(null)}
          onUseOriginal={() => upload(pending.file)}
          onDone={uploadCropped}
        />
      )}
    </div>
  )
}
