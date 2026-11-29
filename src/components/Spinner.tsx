import type { ReactNode } from 'react'

export function Spinner() {
  return (
    <div className="flex justify-center py-20">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-brand" />
    </div>
  )
}

export function SuccessNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300 light:text-emerald-700">
      {children}
    </p>
  )
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm wrap-break-word text-red-300 light:text-red-700">
      {message}
    </p>
  )
}
