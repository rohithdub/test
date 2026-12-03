import { useCallback, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { CINEMATIC_EASE } from '../styles/motion'

interface WelcomeSequenceProps {
  onComplete: () => void
}

export function WelcomeSequence({ onComplete }: WelcomeSequenceProps) {
  const completedRef = useRef(false)

  const handleProceed = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    onComplete()
  }, [onComplete])

  useEffect(() => {
    const timer = window.setTimeout(handleProceed, 2400)
    return () => window.clearTimeout(timer)
  }, [handleProceed])

  return (
    <motion.section
      aria-labelledby="welcome-sequence-heading"
      className="relative z-10 flex min-h-dvh w-full cursor-pointer flex-col items-center justify-center px-6 text-center"
      onClick={handleProceed}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -8, transition: { duration: 0.55, ease: CINEMATIC_EASE } }}
      transition={{ duration: 0.6, ease: CINEMATIC_EASE }}
    >
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
        className="mb-6 h-px w-10 bg-[#B79B70]"
      />

      <motion.p
        initial={{ opacity: 0, y: 10, letterSpacing: '0.28em' }}
        animate={{ opacity: 1, y: 0, letterSpacing: '0.36em' }}
        transition={{ duration: 0.75, ease: CINEMATIC_EASE }}
        className="text-[11px] font-medium text-[#88847D] uppercase sm:text-xs"
      >
        WELCOME TO
      </motion.p>

      <motion.h1
        id="welcome-sequence-heading"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.16, ease: CINEMATIC_EASE }}
        className="font-editorial mt-4 text-5xl font-normal tracking-tight text-[#242321] sm:text-7xl md:text-[5.25rem]"
      >
        Rohith <span className="italic">Quiz</span>
      </motion.h1>
    </motion.section>
  )
}
