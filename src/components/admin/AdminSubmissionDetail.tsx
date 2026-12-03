import { ArrowLeft, Download } from 'lucide-react'
import { QUIZ_QUESTIONS } from '../../data/quizQuestions'
import { buildCsv } from '../../utils/csv'
import { formatAdminDate, logAdminAction, type QuizSubmissionRecord } from './types'

interface AdminSubmissionDetailProps {
  adminUserId: string
  submission: QuizSubmissionRecord
  onBack: () => void
}

export function AdminSubmissionDetail({
  adminUserId,
  submission,
  onBack,
}: AdminSubmissionDetailProps) {
  const handleExportSingle = async () => {
    const headers = ['Question #', 'Question', 'Response']
    const rows = QUIZ_QUESTIONS.map((q, idx) => {
      const response =
        q.type === 'open-ended'
          ? submission.open_ended_response || 'No written response'
          : submission.answers?.[String(q.id)] !== undefined
            ? q.options[submission.answers[String(q.id)]] ?? 'Skipped'
            : 'Skipped'
      return [String(idx + 1), q.question, response]
    })

    const csv = buildCsv(headers, rows)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `submission-${submission.visitor_name.toLowerCase().replace(/\s+/g, '-')}-${submission.id.slice(0, 8)}.csv`
    link.click()
    URL.revokeObjectURL(url)

    await logAdminAction(adminUserId, 'Exported individual submission', {
      submissionId: submission.id,
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#88847D] uppercase hover:text-[#242321]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Submissions</span>
        </button>

        <button
          type="button"
          onClick={handleExportSingle}
          className="inline-flex cursor-pointer items-center gap-2 bg-[#242321] px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#FCFBF8] uppercase transition-colors hover:bg-[#526FE5]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Export Record</span>
        </button>
      </div>

      <div className="border border-[#EBE6DC] bg-[#FCFBF8] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EBE6DC] pb-6">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#B79B70] uppercase">
              Visitor Response
            </p>
            <h2 className="font-editorial mt-2 text-4xl text-[#242321]">
              {submission.visitor_name}
            </h2>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-[#88847D]">{formatAdminDate(submission.created_at)}</p>
            <p className="mt-1 font-mono text-xs text-[#88847D]">ID: {submission.id}</p>
            <span className="mt-2 inline-block border border-[#526FE5]/30 bg-[#526FE5]/10 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.14em] text-[#526FE5] uppercase">
              {submission.is_completed ? 'Completed' : 'Incomplete'}
            </span>
          </div>
        </div>

        <ol className="divide-y divide-[#EBE6DC]">
          {QUIZ_QUESTIONS.map((q, idx) => {
            const response =
              q.type === 'open-ended'
                ? submission.open_ended_response || 'No written response'
                : submission.answers?.[String(q.id)] !== undefined
                  ? q.options[submission.answers[String(q.id)]] ?? 'Skipped'
                  : 'Skipped'

            return (
              <li key={q.id} className="py-5">
                <p className="text-[11px] font-medium tracking-[0.18em] text-[#88847D] uppercase">
                  Question {idx + 1} of {QUIZ_QUESTIONS.length}
                </p>
                <p className="font-editorial mt-1 text-xl text-[#242321]">{q.question}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#526FE5]">{response}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
