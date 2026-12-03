import { motion } from 'framer-motion'
import { ArrowLeft, Check } from 'lucide-react'
import type { QuizQuestion } from '../data/quizQuestions'
import { CINEMATIC_EASE, screenTransitionVariants } from '../styles/motion'

interface FinalReviewProps {
  questions: readonly QuizQuestion[]
  answers: Readonly<Record<number, number>>
  openEndedResponse: string
  isSubmitting: boolean
  submissionError: string | null
  onEditQuestion: (index: number) => void
  onBack: () => void
  onSubmit: () => void
}

export function FinalReview({
  questions,
  answers,
  openEndedResponse,
  isSubmitting,
  submissionError,
  onEditQuestion,
  onBack,
  onSubmit,
}: FinalReviewProps) {
  const handleFinalSubmit = () => {
    if (isSubmitting) return
    onSubmit()
  }
  return (
    <motion.section
      aria-labelledby="review-heading"
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-6 py-14 sm:py-16"
      variants={screenTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="mb-10 text-center">
        <p className="text-[11px] font-medium tracking-[0.26em] text-[#B79B70] uppercase">
          Final Review
        </p>
        <h1
          id="review-heading"
          className="font-editorial mt-3 text-4xl font-normal tracking-tight text-[#242321] sm:text-5xl"
        >
          Review Your <span className="italic">Answers</span>
        </h1>
        <p className="mt-3 text-sm text-[#88847D] sm:text-base">
          Take a moment to review or adjust any response before submitting.
        </p>
      </div>

      <ol className="border-t border-[#EBE6DC]">
        {questions.map((question, index) => {
          const answerText =
            question.type === 'open-ended'
              ? openEndedResponse.trim() || 'No written response'
              : answers[question.id] !== undefined
                ? question.options[answers[question.id]]
                : 'Skipped'

          const isUnanswered =
            question.type === 'open-ended'
              ? openEndedResponse.trim().length === 0
              : answers[question.id] === undefined

          return (
            <li
              key={question.id}
              className="flex items-start justify-between gap-5 border-b border-[#EBE6DC] py-5"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium tracking-[0.18em] text-[#88847D] uppercase">
                  {String(index + 1).padStart(2, '0')} / {questions.length}
                </p>
                <p className="font-editorial mt-1.5 text-lg font-normal leading-snug text-[#242321] sm:text-xl">
                  {question.question}
                </p>
                <p
                  className={`mt-2 text-sm leading-relaxed break-words ${
                    isUnanswered ? 'italic text-[#88847D]/75' : 'text-[#526FE5]'
                  }`}
                >
                  {answerText}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onEditQuestion(index)}
                aria-label={`Edit answer for question ${index + 1}`}
                className="shrink-0 cursor-pointer border-b border-[#88847D]/40 pb-0.5 text-[11px] font-medium tracking-[0.16em] text-[#88847D] uppercase transition-colors hover:border-[#242321] hover:text-[#242321] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526FE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F0E9]"
              >
                Edit
              </button>
            </li>
          )
        })}
      </ol>

      {submissionError && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-8 border border-[#526FE5]/35 bg-[#FCFBF8] px-5 py-4 text-center text-sm text-[#242321]"
        >
          {submissionError}
        </div>
      )}

      <div className="mt-10 flex flex-col-reverse items-center justify-between gap-4 pt-2 sm:flex-row">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-2 py-2.5 text-xs font-medium tracking-[0.18em] text-[#88847D] uppercase transition-colors hover:text-[#242321] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526FE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F0E9] disabled:opacity-50"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Back to Questions</span>
        </button>

        <motion.button
          type="button"
          onClick={handleFinalSubmit}
          disabled={isSubmitting}
          whileHover={isSubmitting ? undefined : { y: -1 }}
          whileTap={isSubmitting ? undefined : { scale: 0.985 }}
          transition={{ duration: 0.2, ease: CINEMATIC_EASE }}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2.5 bg-[#526FE5] px-9 py-4 text-xs font-medium tracking-[0.22em] text-[#FCFBF8] uppercase transition-colors hover:bg-[#242321] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526FE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F0E9] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <span>
            {isSubmitting ? 'Saving...' : submissionError ? 'RETRY SUBMIT' : 'FINAL SUBMIT'}
          </span>
          <Check aria-hidden="true" className="h-3.5 w-3.5" />
        </motion.button>
      </div>
    </motion.section>
  )
}
