export const CINEMATIC_EASE = [0.22, 1, 0.36, 1] as const

export const screenTransitionVariants = {
  initial: { opacity: 0, y: 14 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: CINEMATIC_EASE },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: 0.4, ease: CINEMATIC_EASE },
  },
}

export const staggerContainerVariants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.08,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.35, ease: CINEMATIC_EASE },
  },
}

export const staggerItemVariants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: CINEMATIC_EASE },
  },
}
