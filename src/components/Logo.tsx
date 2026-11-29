import { Link } from 'react-router-dom'

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="h-9 w-9 text-brand" fill="currentColor" aria-hidden>
        <rect x="2" y="12" width="3.5" height="8" rx="1.2" />
        <rect x="8" y="7" width="3.5" height="18" rx="1.2" />
        <rect x="14.25" y="3" width="3.5" height="26" rx="1.2" />
        <rect x="20.5" y="7" width="3.5" height="18" rx="1.2" />
        <rect x="26.5" y="12" width="3.5" height="8" rx="1.2" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-display text-2xl font-extrabold italic tracking-wide text-white">INFINITY</span>
        <span className="mt-0.5 text-[9px] font-semibold tracking-[0.55em] text-slate-300">FITNESS</span>
      </span>
    </Link>
  )
}
