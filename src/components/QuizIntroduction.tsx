import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { CINEMATIC_EASE, staggerContainerVariants, staggerItemVariants } from '../styles/motion'

interface QuizIntroductionProps {
  visitorName: string
  totalQuestions: number
  onStartQuiz: () => void
}

export function QuizIntroduction({
  visitorName,
  totalQuestions,
  onStartQuiz,
}: QuizIntroductionProps) {
  return (
    <motion.section
      aria-labelledby="quiz-intro-heading"
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center justify-center px-6 py-14 text-center"
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <motion.p
        variants={staggerItemVariants}
        className="text-xs font-medium tracking-[0.26em] text-[#B79B70] uppercase"
      >
        Welcome, {visitorName}.
      </motion.p>

      <motion.h1
        id="quiz-intro-heading"
        variants={staggerItemVariants}
        className="font-editorial mt-5 text-5xl font-normal tracking-tight text-[#242321] sm:text-7xl sm:leading-[1.04]"
      >
        How Well Do You Know{' '}
        <span className="italic">Rohith?</span>
      </motion.h1>

      <motion.div
        variants={staggerItemVariants}
        className="my-7 h-px w-12 bg-[#B79B70]/60"
      />

      <motion.p
        variants={staggerItemVariants}
        className="max-w-md text-base leading-relaxed text-[#88847D] sm:text-lg"
      >
        Let&apos;s find out how much you really know.
      </motion.p>

      <motion.div variants={staggerItemVariants} className="mt-10 flex flex-col items-center gap-4">
        <motion.button
          type="button"
          onClick={onStartQuiz}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.2, ease: CINEMATIC_EASE }}
          className="group inline-flex cursor-pointer items-center justify-center gap-3 bg-[#526FE5] px-10 py-4 text-xs font-medium tracking-[0.22em] text-[#FCFBF8] uppercase transition-colors duration-200 hover:bg-[#242321] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526FE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F0E9]"
        >
          <span>START THE QUIZ</span>
          <ArrowRight
            aria-hidden="true"
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
          />
        </motion.button>

        <p className="text-xs tracking-[0.14em] text-[#88847D] uppercase">
          {totalQuestions} questions · One honest impression
        </p>
      </motion.div>
    </motion.section>
  )
}
