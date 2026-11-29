import type { ReactNode } from 'react'

// "OUR CLASSES /" style heading from the design: heavy italic caps with an orange slash.
export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-display text-3xl font-extrabold uppercase italic tracking-tight text-white sm:text-4xl">
      {children}&nbsp;<span className="text-brand">/</span>
    </h2>
  )
}
