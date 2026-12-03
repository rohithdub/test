import { motion } from 'framer-motion'
import { CINEMATIC_EASE } from '../styles/motion'

interface QuizProgressProps {
  currentIndex: number
  totalQuestions: number
}

export function QuizProgress({ currentIndex, totalQuestions }: QuizProgressProps) {
  const currentNumber = currentIndex + 1
  const progressPercent = totalQuestions > 0 ? (currentNumber / totalQuestions) * 100 : 0

  return (
    <div className="w-full">
      <div className="mb-3.5 flex items-center justify-between text-[11px] font-medium tracking-[0.22em] uppercase">
        <span className="text-[#88847D]">
          Question <span className="text-[#242321]">{currentNumber}</span> of {totalQuestions}
        </span>
        <span className="text-[#88847D] tabular-nums">{Math.round(progressPercent)}%</span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={currentNumber}
        aria-valuemin={1}
        aria-valuemax={totalQuestions}
        aria-label={`Question ${currentNumber} of ${totalQuestions}`}
        className="h-px w-full overflow-hidden bg-[#EBE6DC]"
      >
        <motion.div
          className="h-full bg-[#526FE5]"
          initial={false}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.45, ease: CINEMATIC_EASE }}
        />
      </div>
    </div>
  )
}
