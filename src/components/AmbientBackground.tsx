import { motion, useReducedMotion } from 'framer-motion'

export function AmbientBackground({ subtle = false }: { subtle?: boolean }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-[#F3F0E9]"
    >
      {/* Warm luminous radial base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 65% at 50% 20%, rgba(252, 251, 248, 0.92) 0%, rgba(243, 240, 233, 0.98) 70%)',
        }}
      />

      {/* Barely visible Lavender ambient wash */}
      <motion.div
        className="absolute -top-48 right-[-10%] h-[30rem] w-[30rem] rounded-full blur-[150px] sm:h-[42rem] sm:w-[42rem]"
        style={{
          background: subtle
            ? 'radial-gradient(circle, rgba(220, 215, 236, 0.25) 0%, transparent 72%)'
            : 'radial-gradient(circle, rgba(220, 215, 236, 0.45) 0%, transparent 72%)',
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : {
                scale: [1, 1.05, 1],
                opacity: [0.65, 0.9, 0.65],
              }
        }
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Soft Cream & Champagne warmth on lower left */}
      <motion.div
        className="absolute -bottom-44 left-[-12%] h-[26rem] w-[26rem] rounded-full blur-[140px] sm:h-[36rem] sm:w-[36rem]"
        style={{
          background: subtle
            ? 'radial-gradient(circle, rgba(235, 230, 220, 0.45) 0%, transparent 72%)'
            : 'radial-gradient(circle, rgba(183, 155, 112, 0.12) 0%, rgba(235, 230, 220, 0.55) 45%, transparent 74%)',
        }}
        animate={
          shouldReduceMotion
            ? undefined
            : {
                opacity: [0.6, 0.85, 0.6],
              }
        }
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Extremely subtle fine-grain editorial paper texture */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.028] mix-blend-multiply"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="lumiere-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#lumiere-grain)" />
      </svg>
    </div>
  )
}
