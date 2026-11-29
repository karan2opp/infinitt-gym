import { ArrowRight, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { btnGhost, btnPrimary } from '../lib/styles'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/classes', label: 'Classes' },
  { to: '/trainers', label: 'Trainers' },
  { to: '/plans', label: 'Membership' },
  { to: '/contact', label: 'Contact' },
]

export function Navbar() {
  const { firebaseUser, profile, isAdmin, isTrainer, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative py-5 text-sm font-medium transition hover:text-white ${
      isActive
        ? "text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-brand after:content-['']"
        : 'text-slate-200'
    }`

  const authButtons = firebaseUser ? (
    <>
      <Link to="/dashboard" onClick={close} className="text-sm font-medium text-slate-200 hover:text-white">
        {profile?.name ?? 'My account'}
      </Link>
      <button
        className={btnGhost}
        onClick={async () => {
          close()
          await logout()
          navigate('/')
        }}
      >
        Log out
      </button>
    </>
  ) : (
    <>
      <Link to="/login" onClick={close} className={`${btnGhost} border-slate-200 text-white`}>
        Member Login
      </Link>
      <Link to="/signup" onClick={close} className={btnPrimary}>
        Join Now <ArrowRight className="ml-1.5 h-4 w-4" />
      </Link>
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4">
        <div className="py-3">
          <Logo />
        </div>

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
          {isTrainer && (
            <NavLink to="/trainer" className={linkClass}>
              My classes
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          {authButtons}
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          <ThemeToggle />
          <button className="text-white" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <div className="space-y-1 border-t border-slate-800 px-4 pb-5 pt-3 lg:hidden">
          {[
            ...links,
            ...(isAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
            ...(isTrainer ? [{ to: '/trainer', label: 'My classes' }] : []),
          ].map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              onClick={close}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-slate-900 text-brand' : 'text-slate-200'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <div className="flex items-center gap-3 pt-3">{authButtons}</div>
        </div>
      )}
    </header>
  )
}
