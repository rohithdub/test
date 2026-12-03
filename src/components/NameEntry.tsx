import { useState, useRef, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { CINEMATIC_EASE, staggerContainerVariants, staggerItemVariants } from '../styles/motion'

interface NameEntryProps {
  initialName?: string
  onSubmitName: (name: string) => void
}

export function NameEntry({ initialName = '', onSubmitName }: NameEntryProps) {
  const [name, setName] = useState(initialName)
  const [error, setError] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const submittedRef = useRef(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submittedRef.current) return

    const trimmed = name.trim()
    if (!trimmed) {
      setError('Please enter your name to continue.')
      inputRef.current?.focus()
      return
    }

    if (trimmed.length > 40) {
      setError('Please keep your name under 40 characters.')
      inputRef.current?.focus()
      return
    }

    submittedRef.current = true
    setError('')
    onSubmitName(trimmed)
  }

  return (
    <motion.section
      aria-labelledby="name-entry-heading"
      className="relative z-10 mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center px-6 py-14 text-center"
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <motion.p
        variants={staggerItemVariants}
        className="text-[11px] font-medium tracking-[0.28em] text-[#B79B70] uppercase"
      >
        Personal Edition
      </motion.p>

      <motion.h1
        id="name-entry-heading"
        variants={staggerItemVariants}
        className="font-editorial mt-4 text-5xl font-normal tracking-tight text-[#242321] sm:text-6xl"
      >
        Before We <span className="italic">Begin.</span>
      </motion.h1>

      <motion.p
        variants={staggerItemVariants}
        className="mt-4 text-base text-[#88847D] sm:text-lg"
      >
        What should we call you?
      </motion.p>

      <motion.form
        variants={staggerItemVariants}
        onSubmit={handleSubmit}
        noValidate
        className="mt-10 flex w-full flex-col items-center"
      >
        <label htmlFor="visitor-name-input" className="sr-only">
          Your name
        </label>

        <div className="relative w-full">
          <input
            ref={inputRef}
            id="visitor-name-input"
            type="text"
            value={name}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError('')
            }}
            placeholder="Enter your name"
            autoComplete="given-name"
            autoFocus
            maxLength={40}
            aria-required="true"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'name-entry-error' : undefined}
            className="w-full border border-[#EBE6DC] bg-[#FCFBF8] px-5 py-4 text-center text-lg font-normal text-[#242321] shadow-[0_2px_14px_rgba(36,35,33,0.03)] placeholder:text-[#88847D]/55 transition-colors duration-200 focus:border-[#526FE5]/40 focus:outline-none sm:text-xl"
          />

          {/* Animated editorial focus hairline */}
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ scaleX: isFocused ? 1 : 0 }}
            transition={{ duration: 0.3, ease: CINEMATIC_EASE }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-center bg-[#526FE5]"
          />
        </div>

        <div className="mt-3 min-h-[1.5rem]" aria-live="polite">
          {error && (
            <motion.p
              id="name-entry-error"
              role="alert"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
              className="text-sm font-medium text-[#526FE5]"
            >
              {error}
            </motion.p>
          )}
        </div>

        <motion.button
          type="submit"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ duration: 0.2, ease: CINEMATIC_EASE }}
          className="mt-6 inline-flex cursor-pointer items-center justify-center gap-3 bg-[#242321] px-10 py-4 text-xs font-medium tracking-[0.22em] text-[#FCFBF8] uppercase transition-colors duration-200 hover:bg-[#526FE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526FE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F0E9]"
        >
          <span>CONTINUE</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </motion.button>
      </motion.form>
    </motion.section>
  )
}
