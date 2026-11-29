import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 lg:flex-row">
        <Logo />
        <nav className="flex gap-5">
          <Link to="/classes" className="hover:text-white">
            Classes
          </Link>
          <Link to="/trainers" className="hover:text-white">
            Trainers
          </Link>
          <Link to="/plans" className="hover:text-white">
            Membership
          </Link>
          <Link to="/contact" className="hover:text-white">
            Contact
          </Link>
        </nav>
        <p>© {new Date().getFullYear()} Infinity Fitness. Demo project.</p>
      </div>
    </footer>
  )
}
