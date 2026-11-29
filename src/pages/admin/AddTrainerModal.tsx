import { Search } from 'lucide-react'
import { useState } from 'react'
import { Modal } from '../../components/Modal'
import { Pagination } from '../../components/Pagination'
import { ErrorNote, Spinner } from '../../components/Spinner'
import { useMemberSearch, type Member } from '../../hooks/useMemberSearch'
import { usePagedCollection } from '../../hooks/usePagedCollection'
import { btnPrimary, input } from '../../lib/styles'

const PAGE_SIZES = [5, 10, 25]

type Props = { onClose: () => void; onPick: (member: Member) => void }

/**
 * Step 1 of "Add trainer": find an existing member, then assign them the trainer role.
 * Neither mode loads everyone. Browsing reads one page of members at a time (cursor pagination, name order);
 * typing a name or email runs a query for just the matches (see useMemberSearch).
 */
export function AddTrainerModal({ onClose, onPick }: Props) {
  const [search, setSearch] = useState('')
  const found = useMemberSearch(search)

  // Only plain members can be promoted; admins and people who are already trainers are never listed.
  // A null filter value switches the browse query off while a search is running.
  const browse = usePagedCollection<Member>('users', 'name', {
    direction: 'asc',
    pageSizes: PAGE_SIZES,
    filter: { field: 'role', value: found.searching ? null : 'member' },
  })

  const rows = found.searching ? found.rows : browse.rows
  const loading = found.searching ? found.loading : browse.loading && browse.rows.length === 0
  const error = found.searching ? found.error : browse.error

  return (
    <Modal title="Add trainer" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-slate-400">
          Trainers are members with extra access. Find the person and assign the trainer role. They must have signed up
          first.
        </p>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            className={`${input} pl-9`}
            type="search"
            autoFocus
            autoComplete="off"
            placeholder="Search by the start of a name or email"
            aria-label="Search members"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <ErrorNote message={error} />
        {loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            {found.searching ? `No member's name or email starts with "${search.trim()}".` : 'No members to promote yet.'}
          </p>
        ) : (
          <ul
            className={`divide-y divide-slate-800 rounded-xl border border-slate-800 transition-opacity ${
              !found.searching && browse.loading ? 'opacity-60' : ''
            }`}
          >
            {rows.map((m) => (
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

        {found.searching ? (
          found.capped && <p className="text-center text-xs text-slate-500">Showing the first matches. Type more to narrow it down.</p>
        ) : (
          <Pagination {...browse.pagination} />
        )}
      </div>
    </Modal>
  )
}
