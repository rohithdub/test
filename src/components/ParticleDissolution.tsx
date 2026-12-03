import { useCallback, useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CINEMATIC_EASE } from '../styles/motion'

interface ParticleDissolutionProps {
  text?: string
  onComplete: () => void
}

interface DustParticle {
  x: number
  y: number
  originalX: number
  originalY: number
  alpha: number
  originalAlpha: number
  vx: number
  vy: number
  size: number
  detached: boolean
  driftDelay: number
  decayRate: number
  detachedTone: string
}

export function ParticleDissolution({
  text = 'ROHITH',
  onComplete,
}: ParticleDissolutionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const shouldReduceMotion = useReducedMotion()
  const completedRef = useRef(false)

  const finish = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    onComplete()
  }, [onComplete])

  // Reduced-motion fallback: clean static hold + gentle fade out
  useEffect(() => {
    if (!shouldReduceMotion) return
    const timer = window.setTimeout(finish, 2200)
    return () => window.clearTimeout(timer)
  }, [shouldReduceMotion, finish])

  useEffect(() => {
    if (shouldReduceMotion) return

    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) {
      const fallback = window.setTimeout(finish, 1800)
      return () => window.clearTimeout(fallback)
    }

    let animationFrameId = 0
    let particles: DustParticle[] = []
    let textLeft = 0
    let textWidth = 0
    let dpr = 1

    const buildParticles = () => {
      const rect = container.getBoundingClientRect()
      const width = Math.max(300, Math.floor(rect.width))
      const height = Math.max(180, Math.floor(rect.height))

      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)

      const fontSize = width < 480 ? 58 : width < 768 ? 90 : 132
      const font = `400 ${fontSize * dpr}px "Instrument Serif", Georgia, serif`

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#242321'
      ctx.font = font
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      const centerX = canvas.width / 2
      const centerY = canvas.height / 2
      const metrics = ctx.measureText(text)
      textWidth = metrics.width
      textLeft = centerX - textWidth / 2

      ctx.fillText(text, centerX, centerY)

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data

      // Step size balances fine detail with smooth 60fps performance
      const step = Math.max(2, Math.round(dpr * 1.5))
      const nextParticles: DustParticle[] = []

      for (let y = 0; y < canvas.height; y += step) {
        for (let x = 0; x < canvas.width; x += step) {
          const idx = (y * canvas.width + x) * 4
          const alphaByte = data[idx + 3]
          if (alphaByte > 24) {
            const alpha = alphaByte / 255
            const roll = Math.random()
            const detachedTone =
              roll < 0.62
                ? '36, 35, 33'
                : roll < 0.88
                  ? '183, 155, 112'
                  : '82, 111, 229'
            nextParticles.push({
              x,
              y,
              originalX: x,
              originalY: y,
              alpha,
              originalAlpha: alpha,
              vx: 0,
              vy: 0,
              size: Math.max(1.1, step * 0.72),
              detached: false,
              driftDelay: Math.random() * 0.14,
              decayRate: 0.24 + Math.random() * 0.22,
              detachedTone,
            })
          }
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles = nextParticles
    }

    buildParticles()

    const resizeObserver = new ResizeObserver(() => {
      if (elapsedSeconds < 0.9) {
        buildParticles()
      }
    })
    resizeObserver.observe(container)

    const HOLD_DURATION = 1.05 // Phase 1: Stable text
    const SWEEP_DURATION = 2.8 // Phase 2-3: Gradual left-to-right dissolution
    let startTime: number | null = null
    let lastTime = performance.now()
    let elapsedSeconds = 0

    const renderFrame = (now: number) => {
      if (startTime === null) startTime = now
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      elapsedSeconds = (now - startTime) / 1000

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const waveProgress =
        elapsedSeconds <= HOLD_DURATION
          ? 0
          : Math.min(1.2, (elapsedSeconds - HOLD_DURATION) / SWEEP_DURATION)

      const waveX = textLeft + textWidth * waveProgress
      let visibleCount = 0

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]

        if (elapsedSeconds > HOLD_DURATION && !p.detached) {
          const normalizedX = (p.originalX - textLeft) / Math.max(1, textWidth)
          if (p.originalX <= waveX && waveProgress >= normalizedX + p.driftDelay) {
            p.detached = true
            // Delicate, buoyant upward/outward drift — never explosive
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6
            const speed = (6 + Math.random() * 14) * dpr
            p.vx = Math.cos(angle) * speed
            p.vy = Math.sin(angle) * speed
          }
        }

        if (p.detached) {
          // Gentle damping + subtle organic wander
          p.vx = p.vx * 0.988 + (Math.random() - 0.5) * 1.4 * dpr * dt
          p.vy = p.vy * 0.988 - 2.2 * dpr * dt
          p.x += p.vx * dt
          p.y += p.vy * dt
          p.alpha = Math.max(0, p.alpha - p.decayRate * dt)
        }

        if (p.alpha > 0.015) {
          visibleCount++
          const rgb = p.detached ? p.detachedTone : '36, 35, 33'
          ctx.fillStyle = `rgba(${rgb}, ${p.alpha.toFixed(3)})`
          ctx.fillRect(p.x, p.y, p.size, p.size)
        }
      }

      if (elapsedSeconds > HOLD_DURATION + SWEEP_DURATION && visibleCount === 0) {
        finish()
        return
      }

      if (elapsedSeconds > 7.5) {
        finish()
        return
      }

      animationFrameId = requestAnimationFrame(renderFrame)
    }

    animationFrameId = requestAnimationFrame(renderFrame)

    return () => {
      cancelAnimationFrame(animationFrameId)
      resizeObserver.disconnect()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }, [text, shouldReduceMotion, finish])

  return (
    <motion.section
      aria-label={text}
      className="relative z-10 flex min-h-dvh w-full items-center justify-center px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: CINEMATIC_EASE } }}
      transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
    >
      <div
        ref={containerRef}
        className="relative flex h-56 w-full max-w-4xl items-center justify-center sm:h-72"
      >
        {shouldReduceMotion ? (
          <motion.span
            className="font-editorial text-6xl font-normal tracking-wider text-[#242321] sm:text-8xl"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ delay: 1.1, duration: 0.9, ease: CINEMATIC_EASE }}
          >
            {text}
          </motion.span>
        ) : (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none block"
          />
        )}
        <span className="sr-only">{text}</span>
      </div>
    </motion.section>
  )
}
