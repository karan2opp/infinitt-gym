import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { input } from '../lib/styles'

type Props = {
  value: string
  onChange: (value: string) => void
  autoComplete: 'current-password' | 'new-password'
  autoFocus?: boolean
}

// A password field with a show/hide button. Each instance keeps its own visibility.
export function PasswordInput({ value, onChange, autoComplete, autoFocus }: Props) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input
        className={`${input} pr-11`}
        type={visible ? 'text' : 'password'}
        required
        minLength={6}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-400 hover:text-white"
      >
        {visible ? <EyeOff className="h-5 w-5" strokeWidth={1.8} /> : <Eye className="h-5 w-5" strokeWidth={1.8} />}
      </button>
    </div>
  )
}
