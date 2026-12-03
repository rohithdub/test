import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { CINEMATIC_EASE, staggerContainerVariants, staggerItemVariants } from '../styles/motion'

interface QuizResultProps {
  visitorName: string
  percentageScore: number
  onContinue: () => void
}

function getResultMessage(percentage: number, visitorName: string): {
  headline: string
  description: string
} {
  if (percentage >= 85) {
    return {
      headline: `You know Rohith remarkably well, ${visitorName}.`,
      description: 'Thank you for taking the time to share your perspective.',
    }
  }
  if (percentage >= 60) {
    return {
      headline: `A strong impression, ${visitorName}.`,
      description: 'Thank you for sharing your honest thoughts and perspective.',
    }
  }
  if (percentage >= 35) {
    return {
      headline: `A thoughtful impression, ${visitorName}.`,
      description: 'Every perspective adds something meaningful to the picture.',
    }
  }
  return {
    headline: `Thank you for sharing your perspective, ${visitorName}.`,
    description: 'Your responses have been recorded for this session.',
  }
}

export function QuizResult({
  visitorName,
  percentageScore,
  onContinue,
}: QuizResultProps) {
  const shouldReduceMotion = useReducedMotion()
  const [animatedPercentage, setAnimatedPercentage] = useState(0)

  useEffect(() => {
    if (shouldReduceMotion) return

    let frameId = 0
    const duration = 1100
    const start = performance.now()

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setAnimatedPercentage(Math.round(eased * percentageScore))

      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [percentageScore, shouldReduceMotion])

  const displayPercentage = shouldReduceMotion ? percentageScore : animatedPercentage
  const { headline, description } = getResultMessage(percentageScore, visitorName)

  return (
    <motion.section
      aria-labelledby="quiz-result-heading"
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center justify-center px-6 py-14 text-center"
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <motion.p
        variants={staggerItemVariants}
        className="text-[11px] font-medium tracking-[0.28em] text-[#B79B70] uppercase"
      >
        Final Result
      </motion.p>

      <motion.div
        variants={staggerItemVariants}
        className="font-editorial mt-5 text-7xl font-normal tracking-tight text-[#242321] tabular-nums sm:text-9xl"
      >
        {displayPercentage}
        <span className="italic text-[#B79B70]">%</span>
      </motion.div>

      <motion.div
        variants={staggerItemVariants}
        className="my-7 h-px w-12 bg-[#B79B70]/60"
      />

      <motion.h1
        id="quiz-result-heading"
        variants={staggerItemVariants}
        className="font-editorial max-w-xl text-3xl font-normal tracking-tight text-[#242321] sm:text-5xl sm:leading-[1.1]"
      >
        {headline}
      </motion.h1>

      <motion.p
        variants={staggerItemVariants}
        className="mt-4 max-w-md text-base leading-relaxed text-[#88847D]"
      >
        {description}
      </motion.p>

      <motion.div variants={staggerItemVariants} className="mt-10">
        <motion.button
          type="button"
          onClick={onContinue}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.2, ease: CINEMATIC_EASE }}
          className="inline-flex cursor-pointer items-center gap-3 bg-[#242321] px-10 py-4 text-xs font-medium tracking-[0.22em] text-[#FCFBF8] uppercase transition-colors hover:bg-[#526FE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526FE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F0E9]"
        >
          <span>Continue</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </motion.button>
      </motion.div>
    </motion.section>
  )
}
