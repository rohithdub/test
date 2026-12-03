import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

interface WelcomeHeroProps {
  onStartQuiz: () => void
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.08,
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: { duration: 0.25, ease: 'easeInOut' as const },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
  },
}

export function WelcomeHero({ onStartQuiz }: WelcomeHeroProps) {
  return (
    <motion.section
      aria-labelledby="welcome-heading"
      className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center px-6 py-16 text-center sm:px-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Eyebrow label */}
      <motion.div variants={itemVariants} className="mb-7">
        <span className="inline-flex items-center gap-2.5 rounded-full border border-[#F4F6FA]/12 bg-[#10182A]/75 px-4 py-1.5 text-[11px] font-medium tracking-[0.24em] text-[#19D9E8] uppercase backdrop-blur-md sm:text-xs">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#19D9E8] shadow-[0_0_8px_#19D9E8]"
          />
          A LITTLE ABOUT ME
        </span>
      </motion.div>

      {/* Main headline */}
      <motion.h1
        id="welcome-heading"
        variants={itemVariants}
        className="max-w-2xl text-4xl font-semibold tracking-tight text-[#F4F6FA] sm:text-6xl sm:leading-[1.08] md:text-[4.25rem]"
      >
        How well do you{' '}
        <span className="bg-gradient-to-r from-[#F4F6FA] via-[#19D9E8] to-[#A68BFF] bg-clip-text text-transparent">
          know me?
        </span>
      </motion.h1>

      {/* Supporting copy */}
      <motion.p
        variants={itemVariants}
        className="mt-6 max-w-xl text-base leading-relaxed text-[#F4F6FA]/72 sm:text-lg md:text-xl"
      >
        You know my name. But how much do you really know about the person behind it?
      </motion.p>

      {/* Primary CTA */}
      <motion.div variants={itemVariants} className="mt-10 flex flex-col items-center gap-4">
        <motion.button
          type="button"
          onClick={onStartQuiz}
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className="group relative inline-flex cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-full bg-[#287BFF] px-8 py-4 text-base font-medium text-[#F4F6FA] shadow-[0_0_32px_rgba(40,123,255,0.45)] transition-colors duration-200 hover:bg-[#3586FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19D9E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070D] sm:px-9 sm:py-4 sm:text-lg"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
          <span className="relative">Start the Quiz</span>
          <ArrowRight
            aria-hidden="true"
            className="relative h-5 w-5 transition-transform duration-200 group-hover:translate-x-1"
          />
        </motion.button>

        {/* Secondary message */}
        <p className="text-xs font-normal tracking-wide text-[#F4F6FA]/50 sm:text-sm">
          18 questions · One honest impression
        </p>
      </motion.div>
    </motion.section>
  )
}
