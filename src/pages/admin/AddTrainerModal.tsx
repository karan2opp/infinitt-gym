import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Modal } from '../../components/Modal'
import { ErrorNote, Spinner } from '../../components/Spinner'
import { useCollection } from '../../hooks/useCollection'
import { btnPrimary, input } from '../../lib/styles'
import type { AppUser } from '../../types'

type Member = AppUser & { id: string }

const MAX_RESULTS = 8

type Props = { onClose: () => void; onPick: (member: Member) => void }

/** Step 1 of "Add trainer": find an existing member by name or email, then assign them the trainer role. */
export function AddTrainerModal({ onClose, onPick }: Props) {
  // Only plain members can be promoted; admins and people who are already trainers are not listed.
  const members = useCollection<Member>('users', 'role', 'member')
  const [search, setSearch] = useState('')

  const matches = useMemo(() => {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean)
    return [...members.data]
      .filter((m) => terms.every((t) => m.name.toLowerCase().includes(t) || m.email.toLowerCase().includes(t)))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [members.data, search])

  const shown = matches.slice(0, MAX_RESULTS)

  return (
    <Modal title="Add trainer" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-slate-400">
          Trainers are members with extra access. Find the person by name or email and assign the trainer role. They
          must have signed up first.
        </p>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            className={`${input} pl-9`}
            type="search"
            autoFocus
            autoComplete="off"
            placeholder="Search members by name or email"
            aria-label="Search members"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <ErrorNote message={members.error} />
        {members.loading ? (
          <Spinner />
        ) : shown.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            {search ? `No member matches "${search}".` : 'No members to promote yet.'}
          </p>
        ) : (
          <ul className="divide-y divide-slate-800 rounded-xl border border-slate-800">
            {shown.map((m) => (
              <li key={m.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-slate-300">
                  {m.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-white">{m.name}</p>
                  <p className="truncate text-sm text-slate-500">{m.email}</p>
                </div>
                <button className={`${btnPrimary} !px-3 !py-1.5`} onClick={() => onPick(m)}>
                  Assign trainer
                </button>
              </li>
            ))}
          </ul>
        )}
        {matches.length > shown.length && (
          <p className="text-center text-xs text-slate-500">
            Showing {shown.length} of {matches.length}. Keep typing to narrow it down.
          </p>
        )}
      </div>
    </Modal>
  )
}
