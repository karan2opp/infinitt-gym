import { Check } from 'lucide-react'
import { useCollection } from '../hooks/useCollection'
import { useJoinPlan } from '../hooks/useJoinPlan'
import { durationLabel, formatPrice } from '../lib/format'
import { razorpayEnabled } from '../lib/razorpay'
import type { Plan } from '../types'
import { ErrorNote, Spinner } from './Spinner'

export function PlansGrid() {
  const plans = useCollection<Plan>('plans')
  const { join, busyId, error, blockedReason } = useJoinPlan()
  const sorted = [...plans.data].sort((a, b) => a.price - b.price)

  if (plans.loading) return <Spinner />

  return (
    <div className="space-y-4">
      <ErrorNote message={error ?? plans.error} />
      {sorted.length === 0 ? (
        <p className="text-slate-500">Plans are coming soon.</p>
      ) : (
        <div className="grid items-center gap-6 md:grid-cols-3">
          {sorted.map((p) => (
            <article
              key={p.id}
              className={`relative flex flex-col rounded-2xl border bg-slate-900/80 p-7 ${
                p.popular
                  ? 'border-brand shadow-[0_0_40px_-10px_rgba(255,90,26,0.45)] md:py-9'
                  : 'border-slate-800'
              }`}
            >
              {p.popular && (
                <span className="absolute right-4 top-4 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-semibold text-on-brand">
                  Most Popular
                </span>
              )}
              <h3 className="text-xl font-bold text-white">{p.name}</h3>
              {p.description && <p className="mt-1 min-h-10 text-sm text-slate-400">{p.description}</p>}
              <p className="mt-5 flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold text-white">{formatPrice(p.price)}</span>
                <span className="text-sm text-slate-400">/{durationLabel(p.durationDays)}</span>
              </p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-200">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-brand" strokeWidth={3} />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                disabled={blockedReason !== null || busyId !== null}
                onClick={() => join(p)}
                className={`mt-7 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  p.popular
                    ? 'bg-brand text-on-brand hover:bg-brand-dark'
                    : 'border border-slate-300 text-white hover:bg-slate-800'
                }`}
              >
                {blockedReason ?? (busyId === p.id ? 'Processing…' : 'Choose Plan')}
              </button>
            </article>
          ))}
        </div>
      )}
      {razorpayEnabled && sorted.length > 0 && (
        <p className="text-xs text-slate-500">Payments run in Razorpay test mode. No real money is charged.</p>
      )}
    </div>
  )
}
