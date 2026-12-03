import { lazy, Suspense, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { AdminErrorBoundary } from './components/admin/AdminErrorBoundary'
import { AmbientBackground } from './components/AmbientBackground'
import { AppleHelloIntro } from './components/AppleHelloIntro'
import { FinalReview } from './components/FinalReview'
import { NameEntry } from './components/NameEntry'
import { ParticleDissolution } from './components/ParticleDissolution'
import { QuizExperience } from './components/QuizExperience'
import { QuizIntroduction } from './components/QuizIntroduction'
import { ThankYouOutro } from './components/ThankYouOutro'
import { WelcomeSequence } from './components/WelcomeSequence'
import { useQuiz } from './hooks/useQuiz'

const AdminPanel = lazy(() =>
  import('./components/admin/AdminPanel').then((mod) => ({ default: mod.AdminPanel }))
)

type ExperienceStage =
  | 'hello'
  | 'welcome'
  | 'dissolution'
  | 'name-entry'
  | 'quiz-intro'
  | 'quiz'
  | 'review'
  | 'thank-you'

function App() {
  const isAdminRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname.replace(/\/+$/, '').endsWith('/admin') ||
      window.location.hash === '#/admin')

  const [stage, setStage] = useState<ExperienceStage>('hello')
  const [visitorName, setVisitorName] = useState('')
  const {
    questions,
    currentIndex,
    currentQuestion,
    totalQuestions,
    answers,
    openEndedResponse,
    selectedOption,
    isFirstQuestion,
    isLastQuestion,
    isSubmitting,
    submissionError,
    selectAnswer,
    setOpenEndedResponse,
    goNext,
    goPrevious,
    goToQuestion,
    finalizeSubmission,
    resetQuiz,
  } = useQuiz()

  const handleFinalSubmit = async () => {
    const saved = await finalizeSubmission(visitorName)
    if (saved) {
      setStage('thank-you')
    }
  }

  if (isAdminRoute) {
    return (
      <AdminErrorBoundary>
        <Suspense
          fallback={
            <div className="flex min-h-dvh items-center justify-center bg-[#F3F0E9] text-xs tracking-[0.24em] text-[#88847D] uppercase">
              Loading Administration...
            </div>
          }
        >
          <AdminPanel />
        </Suspense>
      </AdminErrorBoundary>
    )
  }

  const handleRestart = () => {
    resetQuiz()
    setStage('quiz-intro')
  }

  const isMinimalStage = stage === 'hello' || stage === 'thank-you'

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#F3F0E9] text-[#242321]">
        {!isMinimalStage && <AmbientBackground subtle={stage === 'dissolution'} />}

        <main className="relative z-10 min-h-dvh w-full">
          <AnimatePresence mode="wait">
            {stage === 'hello' && (
              <AppleHelloIntro key="hello" onComplete={() => setStage('welcome')} />
            )}

            {stage === 'welcome' && (
              <WelcomeSequence key="welcome" onComplete={() => setStage('dissolution')} />
            )}

            {stage === 'dissolution' && (
              <ParticleDissolution
                key="dissolution"
                text="ROHITH"
                onComplete={() => setStage('name-entry')}
              />
            )}

            {stage === 'name-entry' && (
              <NameEntry
                key="name-entry"
                initialName={visitorName}
                onSubmitName={(name) => {
                  setVisitorName(name)
                  setStage('quiz-intro')
                }}
              />
            )}

            {stage === 'quiz-intro' && (
              <QuizIntroduction
                key="quiz-intro"
                visitorName={visitorName}
                totalQuestions={totalQuestions}
                onStartQuiz={() => setStage('quiz')}
              />
            )}

            {stage === 'quiz' && currentQuestion && (
              <QuizExperience
                key="quiz"
                currentIndex={currentIndex}
                totalQuestions={totalQuestions}
                currentQuestion={currentQuestion}
                selectedOption={selectedOption}
                openEndedResponse={openEndedResponse}
                isFirstQuestion={isFirstQuestion}
                isLastQuestion={isLastQuestion}
                onSelectOption={selectAnswer}
                onChangeOpenEnded={setOpenEndedResponse}
                onPrevious={goPrevious}
                onNext={goNext}
                onReview={() => setStage('review')}
              />
            )}

            {stage === 'review' && (
              <FinalReview
                key="review"
                questions={questions}
                answers={answers}
                openEndedResponse={openEndedResponse}
                isSubmitting={isSubmitting}
                submissionError={submissionError}
                onEditQuestion={(index) => {
                  goToQuestion(index)
                  setStage('quiz')
                }}
                onBack={() => setStage('quiz')}
                onSubmit={handleFinalSubmit}
              />
            )}

            {stage === 'thank-you' && (
              <ThankYouOutro key="thank-you" onRestart={handleRestart} />
            )}
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  )
}

export default App
