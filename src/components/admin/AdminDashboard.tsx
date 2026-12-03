import { ArrowRight } from 'lucide-react'
import { formatAdminDate, type AuditLogRecord, type QuizSubmissionRecord } from './types'

interface AdminDashboardProps {
  submissions: QuizSubmissionRecord[]
  auditLogs: AuditLogRecord[]
  onNavigateSubmissions: () => void
  onNavigateQuiz: () => void
  onSelectSubmission: (submission: QuizSubmissionRecord) => void
}

export function AdminDashboard({
  submissions,
  auditLogs,
  onNavigateSubmissions,
  onNavigateQuiz,
  onSelectSubmission,
}: AdminDashboardProps) {
  const totalCount = submissions.length
  const completedCount = submissions.filter((s) => s.is_completed).length
  const recentSubmissions = submissions.slice(0, 5)
  const recentLogs = auditLogs.slice(0, 5)

  // Compute last 7 days trend
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key = d.toISOString().slice(0, 10)
    const label = d.toLocaleDateString('en-US', { weekday: 'short' })
    const count = submissions.filter((s) => s.created_at.slice(0, 10) === key).length
    return { key, label, count }
  })
  const maxDayCount = Math.max(1, ...days.map((d) => d.count))

  return (
    <div className="space-y-10">
      {/* Top metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-[#EBE6DC] bg-[#FCFBF8] p-6">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#88847D] uppercase">
            Total Submissions
          </p>
          <p className="font-editorial mt-3 text-5xl text-[#242321] tabular-nums">{totalCount}</p>
        </div>

        <div className="border border-[#EBE6DC] bg-[#FCFBF8] p-6">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#88847D] uppercase">
            Completed
          </p>
          <p className="font-editorial mt-3 text-5xl text-[#526FE5] tabular-nums">
            {completedCount}
          </p>
        </div>

        <div className="flex flex-col justify-between border border-[#EBE6DC] bg-[#FCFBF8] p-6">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#B79B70] uppercase">
            Quick Actions
          </p>
          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onNavigateSubmissions}
              className="inline-flex cursor-pointer items-center justify-between border-b border-[#EBE6DC] pb-2 text-xs font-medium tracking-[0.16em] text-[#242321] uppercase transition-colors hover:text-[#526FE5]"
            >
              <span>Manage Responses</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onNavigateQuiz}
              className="inline-flex cursor-pointer items-center justify-between text-xs font-medium tracking-[0.16em] text-[#242321] uppercase transition-colors hover:text-[#526FE5]"
            >
              <span>Quiz Management</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 7-day trend */}
      <div className="border border-[#EBE6DC] bg-[#FCFBF8] p-6">
        <p className="text-[11px] font-medium tracking-[0.22em] text-[#88847D] uppercase">
          7-Day Submission Trend
        </p>
        <div className="mt-6 flex h-28 items-end gap-3">
          {days.map((day) => (
            <div key={day.key} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-20 w-full items-end justify-center bg-[#F3F0E9]/60">
                <div
                  className="w-full bg-[#526FE5]/85 transition-all"
                  style={{ height: `${Math.round((day.count / maxDayCount) * 100)}%` }}
                  title={`${day.label}: ${day.count}`}
                />
              </div>
              <span className="text-[10px] tracking-[0.14em] text-[#88847D] uppercase">
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Submissions & Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="border border-[#EBE6DC] bg-[#FCFBF8] p-6">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#88847D] uppercase">
              Recent Submissions
            </p>
            <button
              type="button"
              onClick={onNavigateSubmissions}
              className="cursor-pointer text-[11px] font-medium tracking-[0.16em] text-[#526FE5] uppercase hover:underline"
            >
              View All
            </button>
          </div>

          {recentSubmissions.length === 0 ? (
            <p className="mt-6 text-sm text-[#88847D]">No submissions recorded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#EBE6DC]">
              {recentSubmissions.map((sub) => (
                <li key={sub.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-[#242321]">{sub.visitor_name}</p>
                    <p className="text-xs text-[#88847D]">{formatAdminDate(sub.created_at)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectSubmission(sub)}
                    className="cursor-pointer border-b border-[#88847D]/40 pb-0.5 text-[11px] font-medium tracking-[0.14em] text-[#88847D] uppercase hover:border-[#242321] hover:text-[#242321]"
                  >
                    Open
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border border-[#EBE6DC] bg-[#FCFBF8] p-6">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#88847D] uppercase">
            Recent Admin Activity
          </p>
          {recentLogs.length === 0 ? (
            <p className="mt-6 text-sm text-[#88847D]">No recent administrative activity.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#EBE6DC]">
              {recentLogs.map((log) => (
                <li key={log.id} className="py-3">
                  <p className="text-sm text-[#242321]">{log.action}</p>
                  <p className="text-xs text-[#88847D]">{formatAdminDate(log.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
