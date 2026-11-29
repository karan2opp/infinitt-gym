import { ArrowRight, Dumbbell, Flame, HeartPulse, PersonStanding, Trophy, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FeatureStrip } from '../components/FeatureStrip'
import { PlansGrid } from '../components/PlansGrid'
import { SectionTitle } from '../components/SectionTitle'
import { useSiteImages } from '../hooks/useSiteImages'
import { resized } from '../lib/imagekit'
import { IMAGE_SLOTS, type ImageSlot } from '../lib/siteImages'
import { btnGhost, btnPrimary } from '../lib/styles'

// Each background lists the photo first and a gradient second, so the page still looks
// right while a photo is loading or missing.
const photo = (src: string, fallback: string) => (src ? `url("${src}"), ${fallback}` : fallback)

const stats = [
  { icon: Dumbbell, value: '5,000+', label: 'Active Members' },
  { icon: Users, value: '10+', label: 'Expert Trainers' },
  { icon: Trophy, value: '50+', label: 'Weekly Classes' },
]

const classes: { title: string; text: string; icon: typeof Dumbbell; img: ImageSlot; pos: string }[] = [
  // `pos` is the CSS background-position, chosen so the subject stays visible in the wide card crop
  { title: 'Strength Training', text: 'Build muscle and power', icon: Dumbbell, img: 'strength', pos: 'center 62%' },
  { title: 'Yoga & Mobility', text: 'Improve flexibility & recovery', icon: PersonStanding, img: 'yoga', pos: '55% 25%' },
  { title: 'HIIT & Cardio', text: 'Burn calories, boost stamina', icon: HeartPulse, img: 'cardio', pos: 'center 20%' },
  { title: 'Boxing', text: 'Build strength, focus & discipline', icon: Flame, img: 'boxing', pos: '75% 35%' },
]

export default function Home() {
  const images = useSiteImages()

  // Admin's uploaded photo if set, else the built-in one. Empty until settings load so a custom
  // photo never flashes the default first.
  const slotSrc = (slot: ImageSlot) => {
    if (!images) return ''
    const { fallback, width } = IMAGE_SLOTS.find((s) => s.key === slot)!
    return images[slot] ? resized(images[slot], width) : fallback
  }

  return (
    <>
      {/* Hero */}
      <section data-theme="dark" className="relative isolate overflow-hidden border-b border-slate-800">
        <div
          className="absolute inset-0 -z-30 bg-cover bg-right"
          style={{
            backgroundImage: photo(
              slotSrc('hero'),
              'radial-gradient(ellipse at 75% 40%, rgba(255,90,26,0.28), transparent 55%), linear-gradient(135deg, #0b0b0c, #1a1412)',
            ),
          }}
        />
        <div className="absolute inset-0 -z-20 bg-slate-950/55 sm:bg-transparent" />
        <div className="absolute inset-0 -z-20 bg-linear-to-r from-slate-950 via-slate-950/60 to-transparent" />

        <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <p className="font-display text-sm font-bold uppercase italic tracking-widest text-brand">
            Infinity Fitness
          </p>
          <h1 className="mt-3 font-display text-6xl font-black uppercase italic leading-[0.95] tracking-tight text-white sm:text-7xl lg:text-8xl">
            Build a
            <br />
            <span className="text-brand">Stronger</span> you
          </h1>
          <p className="mt-6 max-w-md text-lg text-slate-300">
            Premium gym, expert trainers, and a community that keeps you going.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/signup" className={`${btnPrimary} px-6 py-3`}>
              Join Now <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link to="/plans" className={`${btnGhost} border-slate-300 px-6 py-3 text-white`}>
              View Plans
            </Link>
          </div>

          <dl className="mt-14 flex flex-wrap gap-x-12 gap-y-6">
            {stats.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-3">
                <Icon className="h-9 w-9 text-brand" strokeWidth={1.5} />
                <div>
                  <dt className="font-bold text-white">{value}</dt>
                  <dd className="text-xs text-slate-300">{label}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Classes */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <SectionTitle>Our Classes</SectionTitle>
          <Link to="/classes" className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-brand hover:underline">
            Explore All Classes <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {classes.map(({ title, text, icon: Icon, img, pos }) => (
            <Link
              key={title}
              to="/classes"
              data-theme="dark"
              className="group relative flex h-52 flex-col justify-end overflow-hidden rounded-2xl border border-slate-800 bg-cover p-4 transition hover:-translate-y-1 hover:border-brand/60"
              style={{
                backgroundImage: photo(slotSrc(img), 'linear-gradient(145deg, #1d1d1f, #0e0e0f)'),
                backgroundPosition: pos,
              }}
            >
              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent" />
              <div className="relative">
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand/20 text-brand ring-1 ring-brand/40">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-lg font-bold text-white">{title}</h3>
                <p className="text-sm text-slate-300">{text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Membership */}
      <section className="relative isolate overflow-hidden border-t border-slate-800 bg-slate-900/40">
        <div
          className="absolute inset-y-0 right-0 -z-20 w-2/3 bg-cover bg-right opacity-60"
          style={{ backgroundImage: photo(slotSrc('plates'), 'none') }}
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-slate-950 via-slate-950/90 to-slate-950/40" />

        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
            <SectionTitle>Membership Plans</SectionTitle>
            <p className="text-sm text-slate-300">Flexible plans for every goal. Train your way at Infinity.</p>
          </div>
          <div className="mt-10">
            <PlansGrid />
          </div>
        </div>
      </section>

      <FeatureStrip />
    </>
  )
}
