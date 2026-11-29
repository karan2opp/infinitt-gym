// Shared Tailwind class strings so forms and buttons look the same everywhere.
export const input =
  'w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-brand'

export const btn =
  'inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50'

export const btnPrimary = `${btn} bg-brand text-on-brand hover:bg-brand-dark`
export const btnGhost = `${btn} border border-slate-700 text-slate-200 hover:bg-slate-800`
export const btnDanger = `${btn} border border-red-500/40 text-red-400 light:text-red-600 hover:bg-red-500/10`

export const card = 'rounded-2xl border border-slate-800 bg-slate-900/60'
