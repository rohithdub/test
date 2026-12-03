import { motion, useReducedMotion, type TargetAndTransition } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { CINEMATIC_EASE } from '../styles/motion'

interface ThankYouOutroProps {
  onRestart: () => void
}

const strokeInitial: TargetAndTransition = {
  pathLength: 0,
  opacity: 0,
}

const strokeAnimate: TargetAndTransition = {
  pathLength: 1,
  opacity: 1,
}

export function ThankYouOutro({ onRestart }: ThankYouOutroProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.section
      aria-labelledby="thank-you-heading"
      className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center bg-[#F3F0E9] px-6 py-16 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5, ease: CINEMATIC_EASE } }}
      transition={{ duration: 0.8, ease: CINEMATIC_EASE }}
    >
      <div className="flex max-w-2xl flex-col items-center">
        {shouldReduceMotion ? (
          <h1
            id="thank-you-heading"
            className="font-editorial text-6xl font-normal tracking-tight text-[#242321] sm:text-8xl"
          >
            Thank You
          </h1>
        ) : (
          <>
            <h1 id="thank-you-heading" className="sr-only">
              Thank You
            </h1>
            <motion.svg
              className="h-16 w-auto text-[#242321] sm:h-24"
              viewBox="0 0 640 150"
              fill="none"
              stroke="currentColor"
              strokeWidth="7.5"
              aria-hidden="true"
            >
              {/* T */}
              <motion.path
                d="M28 42 C68 35, 118 33, 152 36"
                style={{ strokeLinecap: 'round' }}
                initial={strokeInitial}
                animate={strokeAnimate}
                transition={{ duration: 0.55, ease: 'easeInOut', delay: 0.15 }}
              />
              <motion.path
                d="M90 36 C86 68, 81 102, 75 124"
                style={{ strokeLinecap: 'round' }}
                initial={strokeInitial}
                animate={strokeAnimate}
                transition={{ duration: 0.5, ease: 'easeInOut', delay: 0.45 }}
              />

              {/* hank */}
              <motion.path
                d="M132 28 C126 68, 120 100, 116 124 C121 92, 134 74, 150 74 C164 74, 168 88, 164 106 C161 118, 166 124, 176 124 C188 124, 198 110, 204 94 C208 82, 218 74, 230 74 C242 74, 248 84, 246 98 C243 114, 228 124, 214 124 C202 124, 197 112, 200 96 C204 79, 218 73, 232 76 C244 79, 244 108, 244 118 C245 124, 254 124, 262 114 C269 102, 273 84, 276 74 C274 92, 271 110, 269 124 C274 96, 286 74, 302 74 C315 74, 319 86, 316 104 C313 118, 319 124, 330 124 C342 124, 353 108, 360 88 C366 64, 370 42, 373 26 C367 62, 361 96, 356 124 M360 102 C372 88, 386 77, 396 73 M368 96 C378 110, 386 124, 400 124"
                style={{ strokeLinecap: 'round', strokeLinejoin: 'round' }}
                initial={strokeInitial}
                animate={strokeAnimate}
                transition={{ duration: 1.5, ease: 'easeInOut', delay: 0.75 }}
              />

              {/* You */}
              <motion.path
                d="M446 38 C454 64, 464 82, 476 92 M506 34 C492 70, 474 108, 452 138"
                style={{ strokeLinecap: 'round', strokeLinejoin: 'round' }}
                initial={strokeInitial}
                animate={strokeAnimate}
                transition={{ duration: 0.65, ease: 'easeInOut', delay: 2.0 }}
              />
              <motion.path
                d="M504 96 C502 114, 512 124, 526 124 C542 124, 554 110, 556 92 C558 78, 548 72, 534 72 C518 72, 506 84, 504 96 Z M568 74 C564 96, 563 114, 574 122 C586 128, 602 114, 608 74 C604 98, 602 116, 612 124"
                style={{ strokeLinecap: 'round', strokeLinejoin: 'round' }}
                initial={strokeInitial}
                animate={strokeAnimate}
                transition={{ duration: 0.9, ease: 'easeInOut', delay: 2.45 }}
              />
            </motion.svg>
          </>
        )}

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.75,
            delay: shouldReduceMotion ? 0.25 : 3.2,
            ease: CINEMATIC_EASE,
          }}
          className="mt-8 text-base tracking-wide text-[#88847D] sm:text-lg"
        >
          Thank you for being part of this experience.
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.75,
            delay: shouldReduceMotion ? 0.45 : 3.75,
            ease: CINEMATIC_EASE,
          }}
          className="font-editorial mt-4 text-2xl italic tracking-wide text-[#242321]"
        >
          — Rohith
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 0.6,
            delay: shouldReduceMotion ? 0.7 : 4.6,
            ease: CINEMATIC_EASE,
          }}
          className="mt-14"
        >
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex cursor-pointer items-center gap-2 border-b border-[#88847D]/45 pb-1 text-[11px] font-medium tracking-[0.22em] text-[#88847D] uppercase transition-colors duration-200 hover:border-[#242321] hover:text-[#242321] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526FE5] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F3F0E9]"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Take the Quiz Again</span>
          </button>
        </motion.div>
      </div>
    </motion.section>
  )
}
