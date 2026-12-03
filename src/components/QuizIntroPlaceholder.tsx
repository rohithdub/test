import { motion } from 'framer-motion'
import { ArrowLeft, Sparkles } from 'lucide-react'

interface QuizIntroPlaceholderProps {
  onBack: () => void
}

export function QuizIntroPlaceholder({ onBack }: QuizIntroPlaceholderProps) {
  return (
    <motion.section
      aria-labelledby="quiz-intro-heading"
      className="relative z-10 mx-auto w-full max-w-xl px-6 py-12 sm:px-8"
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.98 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="rounded-3xl border border-[#F4F6FA]/12 bg-[#10182A]/75 p-8 text-center shadow-[0_24px_80px_rgba(5,7,13,0.75)] backdrop-blur-xl sm:p-10">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#287BFF]/30 bg-[#287BFF]/15 text-[#19D9E8]">
          <Sparkles aria-hidden="true" className="h-5 w-5" />
        </div>

        <p className="text-xs font-medium tracking-[0.22em] text-[#A68BFF] uppercase">
          Quiz Introduction
        </p>

        <h2
          id="quiz-intro-heading"
          className="mt-3 text-2xl font-semibold tracking-tight text-[#F4F6FA] sm:text-3xl"
        >
          Ready when you are
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-[#F4F6FA]/70 sm:text-base">
          This is the temporary quiz introduction view. The 18-question experience will live here next.
        </p>

        <div className="mt-8 flex justify-center">
          <motion.button
            type="button"
            onClick={onBack}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#F4F6FA]/15 bg-[#05070D]/60 px-6 py-3 text-sm font-medium text-[#F4F6FA] transition-colors hover:border-[#287BFF]/50 hover:bg-[#10182A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19D9E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10182A]"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to Welcome
          </motion.button>
        </div>
      </div>
    </motion.section>
  )
}
