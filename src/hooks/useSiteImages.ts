import { doc, onSnapshot } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from '../lib/firebase'
import type { SiteImages } from '../lib/siteImages'

/**
 * Live admin-chosen image overrides from settings/site.
 * Returns null until the first read finishes, then an object (empty if the admin set nothing).
 */
export function useSiteImages(): SiteImages | null {
  const [images, setImages] = useState<SiteImages | null>(null)

  useEffect(
    () =>
      onSnapshot(
        doc(db, 'settings', 'site'),
        (snap) => setImages((snap.data() as SiteImages | undefined) ?? {}),
        () => setImages({}), // e.g. rules not deployed yet: fall back to the built-in photos
      ),
    [],
  )

  return images
}
