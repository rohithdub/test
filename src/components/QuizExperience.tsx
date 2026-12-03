import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { QuizQuestion } from '../data/quizQuestions'
import { CINEMATIC_EASE, screenTransitionVariants } from '../styles/motion'
import { QuestionCard } from './QuestionCard'
import { QuizProgress } from './QuizProgress'

interface QuizExperienceProps {
  currentIndex: number
  totalQuestions: number
  currentQuestion: QuizQuestion
  selectedOption: number | undefined
  openEndedResponse: string
  isFirstQuestion: boolean
  isLastQuestion: boolean
  onSelectOption: (optionIndex: number) => void
  onChangeOpenEnded: (value: string) => void
  onPrevious: () => void
  onNext: () => void
  onReview: () => void
}

export function QuizExperience({
  currentIndex,
  totalQuestions,
  currentQuestion,
  selectedOption,
  openEndedResponse,
  isFirstQuestion,
  isLastQuestion,
  onSelectOption,
  onChangeOpenEnded,
  onPrevious,
  onNext,
  onReview,
}: QuizExperienceProps) {
  const autoAdvanceTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current !== null) {
        window.clearTimeout(autoAdvanceTimerRef.current)
      }
    }
  }, [currentQuestion.id])

  const handleSelectOption = (optionIndex: number) => {
    onSelectOption(optionIndex)

    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current)
    }

    autoAdvanceTimerRef.current = window.setTimeout(() => {
      autoAdvanceTimerRef.current = null
      if (isLastQuestion) {
        onReview()
      } else {
        onNext()
      }
    }, 280)
  }

  const handlePrimaryAction = () => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current)
      autoAdvanceTimerRef.current = null
    }
    if (isLastQuestion) {
      onReview()
    } else {
      onNext()
    }
  }

  const hasAnswer =
    currentQuestion.type === 'open-ended'
      ? openEndedResponse.trim().length > 0
      : selectedOption !== undefined

  return (
    <motion.section
      aria-label="Quiz questions"
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-between px-6 py-10 sm:py-14"
      variants={screenTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Top progress */}
      <QuizProgress currentIndex={currentIndex} totalQuestions={totalQuestions} />

      {/* Active question */}
      <div className="my-auto py-8">
        <AnimatePresence mode="wait">
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            selectedOption={selectedOption}
            openEndedResponse={openEndedResponse}
            onSelectOption={handleSelectOption}
            onChangeOpenEnded={onChangeOpenEnded}
          />
        </AnimatePresence>
      </div>

      {/* Bottom navigation */}
      <div className="flex items-center justify-between gap-4 border-t border-[#EBE6DC] pt-6">
        <button
          type="button"
          onClick={onPrevious}
          disabled={isFirstQuestion}
          className={`inline-flex items-center gap-2 py-2 text-xs font-medium tracking-[0.18em] uppercase transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526FE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F0E9] ${
            isFirstQuestion
              ? 'pointer-events-none opacity-0'
              : 'cursor-pointer text-[#88847D] hover:text-[#242321]'
          }`}
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Previous</span>
        </button>

        <motion.button
          type="button"
          onClick={handlePrimaryAction}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.18, ease: CINEMATIC_EASE }}
          className={`inline-flex cursor-pointer items-center gap-2.5 px-7 py-3 text-xs font-medium tracking-[0.2em] uppercase transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526FE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F0E9] ${
            hasAnswer || isLastQuestion
              ? 'bg-[#242321] text-[#FCFBF8] hover:bg-[#526FE5]'
              : 'border border-[#EBE6DC] bg-[#FCFBF8] text-[#88847D] hover:border-[#242321]/30 hover:text-[#242321]'
          }`}
        >
          <span>{isLastQuestion ? 'Review Answers' : hasAnswer ? 'Next' : 'Skip'}</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </motion.button>
      </div>
    </motion.section>
  )
}
