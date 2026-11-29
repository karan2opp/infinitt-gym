import { Pagination } from '../components/Pagination'
import { SectionTitle } from '../components/SectionTitle'
import { ErrorNote, Spinner } from '../components/Spinner'
import { usePagedCollection } from '../hooks/usePagedCollection'
import { resized } from '../lib/imagekit'
import { card } from '../lib/styles'
import type { Trainer } from '../types'

// 3-column grid, so page sizes are multiples of 3
const PAGE_SIZES = [9, 18, 36]

export default function Trainers() {
  const { rows, loading, error, pagination } = usePagedCollection<Trainer>('trainers', 'name', {
    direction: 'asc',
    pageSizes: PAGE_SIZES,
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <SectionTitle>Our Trainers</SectionTitle>
      <p className="mt-2 text-slate-400">The people who will push you further.</p>

      <div className="mt-8 space-y-8">
        <ErrorNote message={error} />
        {loading && rows.length === 0 ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <p className="text-slate-500">No trainers added yet.</p>
        ) : (
          <div className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${loading ? 'opacity-60' : ''}`}>
            {rows.map((t) => (
              <article key={t.id} className={`${card} overflow-hidden`}>
                {t.photoUrl ? (
                  <img src={resized(t.photoUrl, 600)} alt={t.name} className="h-64 w-full object-cover" />
                ) : (
                  <div className="flex h-64 items-center justify-center bg-slate-800 text-5xl font-bold text-slate-600">
                    {t.name.charAt(0)}
                  </div>
                )}
                <div className="p-5">
                  <h2 className="text-lg font-bold text-white">{t.name}</h2>
                  <p className="text-sm font-medium text-brand">{t.speciality}</p>
                  <p className="mt-2 text-sm text-slate-400">{t.bio}</p>
                </div>
              </article>
            ))}
          </div>
        )}
        <Pagination {...pagination} />
      </div>
    </div>
  )
}
