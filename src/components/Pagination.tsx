import { ChevronLeft, ChevronRight } from 'lucide-react'
import { btnGhost, input } from '../lib/styles'

type Props = {
  page: number
  pageSize: number
  sizes: readonly number[]
  count: number // rows on this page
  total: number | null
  hasPrev: boolean
  hasNext: boolean
  loading: boolean
  onPrev: () => void
  onNext: () => void
  onPageSize: (size: number) => void
}

export function Pagination({
  page,
  pageSize,
  sizes,
  count,
  total,
  hasPrev,
  hasNext,
  loading,
  onPrev,
  onNext,
  onPageSize,
}: Props) {
  // Everything fits on one smallest-size page: nothing to paginate, so stay out of the way.
  if (page === 1 && !hasNext && !loading && total !== null && total <= sizes[0]) return null

  const from = count === 0 ? 0 : (page - 1) * pageSize + 1
  const to = (page - 1) * pageSize + count

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-slate-400">
      <p>
        {count === 0 ? 'No results' : `Showing ${from}–${to}`}
        {total !== null && count > 0 && ` of ${total}`}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2">
          Rows
          <select
            className={`${input} !w-auto !py-1.5`}
            value={pageSize}
            onChange={(e) => onPageSize(Number(e.target.value))}
          >
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <button className={`${btnGhost} !px-2.5`} onClick={onPrev} disabled={!hasPrev || loading} aria-label="Previous page">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-14 text-center text-slate-300">Page {page}</span>
          <button className={`${btnGhost} !px-2.5`} onClick={onNext} disabled={!hasNext || loading} aria-label="Next page">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
