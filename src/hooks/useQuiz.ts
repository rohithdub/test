import { useCallback, useEffect, useMemo, useState } from 'react'
import { QUIZ_QUESTIONS, type QuizQuestion } from '../data/quizQuestions'
import { supabase } from '../lib/supabase'

const STORAGE_KEY = 'rohith-quiz-session-v1'
const SUBMISSION_KEY = 'rohith-quiz-submission-v1'

interface SavedQuizSession {
  answers: Record<number, number>
  openEndedResponse: string
}

function loadSavedSession(): SavedQuizSession {
  if (typeof window === 'undefined') {
    return { answers: {}, openEndedResponse: '' }
  }
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return { answers: {}, openEndedResponse: '' }
    const parsed = JSON.parse(raw) as Partial<SavedQuizSession>
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      openEndedResponse:
        typeof parsed.openEndedResponse === 'string' ? parsed.openEndedResponse : '',
    }
  } catch {
    return { answers: {}, openEndedResponse: '' }
  }
}

export function useQuiz(questions: readonly QuizQuestion[] = QUIZ_QUESTIONS) {
  const initialSession = useMemo(() => loadSavedSession(), [])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>(initialSession.answers)
  const [openEndedResponse, setOpenEndedResponse] = useState(
    initialSession.openEndedResponse
  )
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const payload: SavedQuizSession = { answers, openEndedResponse }
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [answers, openEndedResponse])

  const currentQuestion = questions[currentIndex]
  const totalQuestions = questions.length
  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined
  const isFirstQuestion = currentIndex === 0
  const isLastQuestion = currentIndex === totalQuestions - 1

  const selectAnswer = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion || currentQuestion.type !== 'multiple-choice') return
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: optionIndex,
      }))
    },
    [currentQuestion]
  )

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(prev + 1, totalQuestions - 1))
  }, [totalQuestions])

  const goPrevious = useCallback(() => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0))
  }, [])

  const goToQuestion = useCallback(
    (index: number) => {
      if (index < 0 || index >= totalQuestions) return
      setCurrentIndex(index)
    },
    [totalQuestions]
  )

  const finalizeSubmission = useCallback(
    async (visitorName: string): Promise<boolean> => {
      if (isSubmitted || isSubmitting) return false
      setIsSubmitting(true)
      setSubmissionError(null)

      try {
        const sessionPayload: SavedQuizSession = { answers, openEndedResponse }
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sessionPayload))

        const submissionPayload = {
          visitorName,
          answers,
          openEndedResponse: openEndedResponse.trim(),
          submittedAt: new Date().toISOString(),
        }
        window.sessionStorage.setItem(SUBMISSION_KEY, JSON.stringify(submissionPayload))
      } catch {
        // Ignore storage errors
      }

      const { error } = await supabase.from('quiz_submissions').insert({
        visitor_name: visitorName.trim(),
        answers,
        open_ended_response: openEndedResponse.trim(),
        is_completed: true,
      })

      if (error) {
        setSubmissionError(
          'We could not save your response right now. Please check your connection and try again.'
        )
        setIsSubmitting(false)
        return false
      }

      setIsSubmitted(true)
      setIsSubmitting(false)
      return true
    },
    [answers, openEndedResponse, isSubmitted, isSubmitting]
  )

  const resetQuiz = useCallback(() => {
    setCurrentIndex(0)
    setAnswers({})
    setOpenEndedResponse('')
    setIsSubmitted(false)
    try {
      window.sessionStorage.removeItem(STORAGE_KEY)
      window.sessionStorage.removeItem(SUBMISSION_KEY)
    } catch {
      // Ignore storage errors
    }
  }, [])

  return {
    questions,
    currentIndex,
    currentQuestion,
    totalQuestions,
    answers,
    openEndedResponse,
    selectedOption,
    isFirstQuestion,
    isLastQuestion,
    isSubmitted,
    isSubmitting,
    submissionError,
    selectAnswer,
    setOpenEndedResponse,
    goNext,
    goPrevious,
    goToQuestion,
    finalizeSubmission,
    resetQuiz,
  }
}
