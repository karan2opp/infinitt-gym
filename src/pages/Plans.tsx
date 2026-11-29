import { PlansGrid } from '../components/PlansGrid'
import { SectionTitle } from '../components/SectionTitle'

export default function Plans() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <SectionTitle>Membership Plans</SectionTitle>
      <p className="mt-2 text-slate-400">Flexible plans for every goal. Cancel any time.</p>
      <div className="mt-10">
        <PlansGrid />
      </div>
    </div>
  )
}
