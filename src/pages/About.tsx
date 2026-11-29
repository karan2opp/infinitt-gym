import { FeatureStrip } from '../components/FeatureStrip'
import { SectionTitle } from '../components/SectionTitle'

const stats = [
  { value: '5,000+', label: 'Active Members' },
  { value: '10+', label: 'Expert Trainers' },
  { value: '50+', label: 'Weekly Classes' },
]

export default function About() {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-14">
        <SectionTitle>About Us</SectionTitle>
        <p className="mt-6 max-w-2xl text-lg text-slate-300">
          Infinity Fitness is a premium neighbourhood gym built around three things: expert coaching, quality
          equipment and a community that keeps you showing up. Whether you're lifting for the first time or training
          for your next personal best, there's a plan and a trainer for you.
        </p>
        <dl className="mt-10 grid gap-6 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
              <dt className="font-display text-4xl font-black italic text-brand">{s.value}</dt>
              <dd className="mt-1 text-sm text-slate-400">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
      <FeatureStrip />
    </>
  )
}
