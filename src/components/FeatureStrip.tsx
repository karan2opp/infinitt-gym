import { CalendarDays, HeartPulse, Star, Users } from 'lucide-react'

const features = [
  { icon: CalendarDays, title: 'Flexible Timings', text: 'Train at your convenience' },
  { icon: Star, title: 'Certified Trainers', text: 'Learn from experienced pros' },
  { icon: HeartPulse, title: 'Modern Equipment', text: 'Top-quality, well-maintained gear' },
  { icon: Users, title: 'Supportive Community', text: 'Stay motivated and consistent' },
]

export function FeatureStrip() {
  return (
    <section className="border-y border-slate-800 bg-slate-900/60">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-800">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4 lg:px-6 first:lg:pl-0">
            <Icon className="h-9 w-9 shrink-0 text-brand" strokeWidth={1.6} />
            <div>
              <p className="font-semibold text-white">{title}</p>
              <p className="text-sm text-slate-400">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
