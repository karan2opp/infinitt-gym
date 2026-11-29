import { useState } from 'react'
import { createPortal } from 'react-dom'
import Cropper, { type Area } from 'react-easy-crop'
import { btnGhost, btnPrimary } from '../lib/styles'

type Props = {
  src: string // object URL of the picked file
  aspect: number // width / height
  maxWidth: number // output width cap, keeps uploads small
  onCancel: () => void
  onUseOriginal: () => void
  onDone: (blob: Blob) => void
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not read that image'))
    img.src = src
  })
}

async function cropToBlob(src: string, area: Area, maxWidth: number): Promise<Blob> {
  const img = await loadImage(src)
  const scale = Math.min(1, maxWidth / area.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(area.width * scale)
  canvas.height = Math.round(area.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Cropping is not supported in this browser')
  // JPEG has no alpha, so transparent PNG areas would turn black without a backdrop
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Cropping failed'))), 'image/jpeg', 0.9),
  )
}

// Portalled to <body> so it can sit on top of the admin edit modal (and outside its <form>).
export function ImageCropDialog({ src, aspect, maxWidth, onCancel, onUseOriginal, onDone }: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [area, setArea] = useState<Area | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function apply() {
    if (!area) return
    setBusy(true)
    setError(null)
    try {
      onDone(await cropToBlob(src, area, maxWidth))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Cropping failed')
      setBusy(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4">
      <div
        role="dialog"
        aria-label="Crop image"
        className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-5"
        data-theme="dark"
      >
        <h2 className="mb-3 text-lg font-bold text-white">Crop image</h2>
        <div className="relative h-72 overflow-hidden rounded-xl bg-black sm:h-80">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, pixels) => setArea(pixels)}
          />
        </div>
        <label className="mt-4 flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-slate-400">
          Zoom
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="h-1 flex-1 accent-brand"
          />
        </label>
        {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className={btnGhost} onClick={onUseOriginal} disabled={busy}>
            Use original
          </button>
          <button type="button" className={btnGhost} onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className={btnPrimary} onClick={apply} disabled={busy || !area}>
            {busy ? 'Cropping…' : 'Crop & upload'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
