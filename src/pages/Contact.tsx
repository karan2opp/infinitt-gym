import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { SectionTitle } from '../components/SectionTitle'

// Placeholder details for the demo.
const info = [
  { icon: MapPin, title: 'Visit us', lines: ['123 Demo Street', 'Sample City 000000'] },
  { icon: Phone, title: 'Call us', lines: ['+91 00000 00000'] },
  { icon: Mail, title: 'Email', lines: ['hello@infinity.example'] },
  { icon: Clock, title: 'Opening hours', lines: ['Mon–Sat: 5:00 – 22:00', 'Sunday: 7:00 – 18:00'] },
]

export default function Contact() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <SectionTitle>Contact</SectionTitle>
      <p className="mt-2 text-slate-400">Questions about memberships or classes? Drop in or get in touch.</p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {info.map(({ icon: Icon, title, lines }) => (
          <div key={title} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <Icon className="h-7 w-7 text-brand" strokeWidth={1.6} />
            <h3 className="mt-4 font-semibold text-white">{title}</h3>
            {lines.map((l) => (
              <p key={l} className="text-sm text-slate-400">
                {l}
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
