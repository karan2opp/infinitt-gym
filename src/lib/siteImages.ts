// Images on the home page that an admin can replace. Each slot falls back to a file in /public/images.
export const IMAGE_SLOTS = [
  { key: 'hero', label: 'Hero background', hint: 'Wide photo with the subject on the right', fallback: '/images/hero.jpg', width: 1920 },
  { key: 'strength', label: 'Strength Training card', hint: 'Any orientation, dark photos work best', fallback: '/images/strength.jpg', width: 800 },
  { key: 'yoga', label: 'Yoga & Mobility card', hint: 'Any orientation, dark photos work best', fallback: '/images/yoga.jpg', width: 800 },
  { key: 'cardio', label: 'HIIT & Cardio card', hint: 'Any orientation, dark photos work best', fallback: '/images/cardio.jpg', width: 800 },
  { key: 'boxing', label: 'Boxing card', hint: 'Any orientation, dark photos work best', fallback: '/images/boxing.jpg', width: 800 },
  { key: 'plates', label: 'Membership section background', hint: 'Optional, shown faded on the right', fallback: '', width: 1200 },
] as const

export type ImageSlot = (typeof IMAGE_SLOTS)[number]['key']
export type SiteImages = Partial<Record<ImageSlot, string>>
