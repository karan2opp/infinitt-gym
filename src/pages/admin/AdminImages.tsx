import { deleteField, doc, setDoc } from 'firebase/firestore'
import { useState } from 'react'
import { ImageUpload } from '../../components/ImageUpload'
import { ErrorNote } from '../../components/Spinner'
import { useSiteImages } from '../../hooks/useSiteImages'
import { db } from '../../lib/firebase'
import { IMAGE_SLOTS, type ImageSlot } from '../../lib/siteImages'
import { btnGhost, card } from '../../lib/styles'

const siteDoc = () => doc(db, 'settings', 'site')

export default function AdminImages() {
  const images = useSiteImages() ?? {}
  const [error, setError] = useState<string | null>(null)
  const [savedSlot, setSavedSlot] = useState<ImageSlot | null>(null)

  async function save(slot: ImageSlot, value: string | null) {
    setError(null)
    setSavedSlot(null)
    try {
      // merge so one slot never overwrites the others; deleteField resets a slot to its default
      await setDoc(siteDoc(), { [slot]: value ?? deleteField() }, { merge: true })
      setSavedSlot(slot)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the image')
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-400">
        Choose the photos shown on the home page. Changes go live immediately. Reset a slot to go back to the
        built-in photo.
      </p>
      <ErrorNote message={error} />

      <ul className="space-y-3">
        {IMAGE_SLOTS.map((slot) => {
          const custom = images[slot.key]
          return (
            <li key={slot.key} className={`${card} p-4`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">{slot.label}</p>
                  <p className="text-sm text-slate-500">{slot.hint}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {custom ? 'Using your uploaded photo' : slot.fallback ? 'Using the built-in photo' : 'Not set'}
                    {savedSlot === slot.key && <span className="ml-2 text-emerald-400 light:text-emerald-600">Saved</span>}
                  </p>
                </div>
                {custom && (
                  <button className={btnGhost} onClick={() => save(slot.key, null)}>
                    Reset to default
                  </button>
                )}
              </div>
              <div className="mt-3">
                <ImageUpload
                  wide
                  folder="/gym/site"
                  value={custom ?? slot.fallback}
                  onChange={(url) => save(slot.key, url)}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
