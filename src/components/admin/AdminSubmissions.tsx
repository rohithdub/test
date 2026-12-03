import { useMemo, useState } from 'react'
import { Download, Search } from 'lucide-react'
import { QUIZ_QUESTIONS } from '../../data/quizQuestions'
import { buildCsv } from '../../utils/csv'
import { formatAdminDate, logAdminAction, type QuizSubmissionRecord } from './types'

interface AdminSubmissionsProps {
  adminUserId: string
  submissions: QuizSubmissionRecord[]
  onSelectSubmission: (submission: QuizSubmissionRecord) => void
}

const PAGE_SIZE = 10

export function AdminSubmissions({
  adminUserId,
  submissions,
  onSelectSubmission,
}: AdminSubmissionsProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'incomplete'>('all')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    const list = submissions.filter((s) => {
      if (statusFilter === 'completed' && !s.is_completed) return false
      if (statusFilter === 'incomplete' && s.is_completed) return false
      if (query && !s.visitor_name.toLowerCase().includes(query)) return false
      return true
    })

    return list.sort((a, b) => {
      const tA = new Date(a.created_at).getTime()
      const tB = new Date(b.created_at).getTime()
      return sortOrder === 'newest' ? tB - tA : tA - tB
    })
  }, [submissions, search, statusFilter, sortOrder])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const handleExportCsv = async () => {
    const headers = [
      'Submission ID',
      'Visitor Name',
      'Submitted At',
      'Status',
      ...QUIZ_QUESTIONS.map((q, idx) => `Q${idx + 1}: ${q.question}`),
    ]

    const rows = filtered.map((sub) => {
      const answersCols = QUIZ_QUESTIONS.map((q) => {
        if (q.type === 'open-ended') return sub.open_ended_response || ''
        const idx = sub.answers?.[String(q.id)]
        return idx !== undefined ? q.options[idx] ?? '' : ''
      })
      return [
        sub.id,
        sub.visitor_name,
        sub.created_at,
        sub.is_completed ? 'Completed' : 'Incomplete',
        ...answersCols,
      ].map((cell) => String(cell))
    })

    const csv = buildCsv(headers, rows)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `rohith-quiz-submissions-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)

    await logAdminAction(adminUserId, 'Exported submissions CSV', {
      count: filtered.length,
      statusFilter,
    })
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col gap-3 border border-[#EBE6DC] bg-[#FCFBF8] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#88847D]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Search by visitor name..."
            aria-label="Search by visitor name"
            className="w-full border border-[#EBE6DC] bg-[#F3F0E9]/45 py-2.5 pl-9 pr-3 text-sm text-[#242321] focus:border-[#526FE5] focus:bg-[#FCFBF8] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'all' | 'completed' | 'incomplete')
              setPage(1)
            }}
            aria-label="Filter by completion status"
            className="border border-[#EBE6DC] bg-[#FCFBF8] px-3 py-2.5 text-xs font-medium tracking-[0.12em] text-[#242321] uppercase focus:border-[#526FE5] focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="incomplete">Incomplete</option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
            aria-label="Sort by date"
            className="border border-[#EBE6DC] bg-[#FCFBF8] px-3 py-2.5 text-xs font-medium tracking-[0.12em] text-[#242321] uppercase focus:border-[#526FE5] focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex cursor-pointer items-center gap-2 bg-[#242321] px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#FCFBF8] uppercase transition-colors hover:bg-[#526FE5] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-[#EBE6DC] bg-[#FCFBF8]">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#EBE6DC] text-[11px] font-medium tracking-[0.18em] text-[#88847D] uppercase">
              <th className="px-5 py-4">Visitor</th>
              <th className="px-5 py-4">Date &amp; Time</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">ID</th>
              <th className="px-5 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBE6DC]">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-[#88847D]">
                  No matching submissions found.
                </td>
              </tr>
            ) : (
              paginated.map((sub) => (
                <tr key={sub.id} className="transition-colors hover:bg-[#F3F0E9]/45">
                  <td className="px-5 py-4 font-medium text-[#242321]">{sub.visitor_name}</td>
                  <td className="px-5 py-4 text-[#88847D]">{formatAdminDate(sub.created_at)}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-block border px-2.5 py-0.5 text-[10px] font-medium tracking-[0.14em] uppercase ${
                        sub.is_completed
                          ? 'border-[#526FE5]/30 bg-[#526FE5]/10 text-[#526FE5]'
                          : 'border-[#B79B70]/40 bg-[#B79B70]/10 text-[#B79B70]'
                      }`}
                    >
                      {sub.is_completed ? 'Completed' : 'Incomplete'}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-[#88847D]">
                    {sub.id.slice(0, 8)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectSubmission(sub)}
                      className="cursor-pointer border-b border-[#88847D]/40 pb-0.5 text-[11px] font-medium tracking-[0.14em] text-[#242321] uppercase hover:border-[#526FE5] hover:text-[#526FE5]"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#88847D]">
          <span>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer border border-[#EBE6DC] bg-[#FCFBF8] px-3 py-1.5 uppercase disabled:cursor-not-allowed disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="cursor-pointer border border-[#EBE6DC] bg-[#FCFBF8] px-3 py-1.5 uppercase disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
