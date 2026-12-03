import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import type { QuizQuestion } from '../data/quizQuestions'
import { CINEMATIC_EASE } from '../styles/motion'

interface QuestionCardProps {
  question: QuizQuestion
  selectedOption: number | undefined
  openEndedResponse: string
  onSelectOption: (optionIndex: number) => void
  onChangeOpenEnded: (value: string) => void
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const

export function QuestionCard({
  question,
  selectedOption,
  openEndedResponse,
  onSelectOption,
  onChangeOpenEnded,
}: QuestionCardProps) {
  if (question.type === 'open-ended') {
    return (
      <motion.div
        key={question.id}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: 0.38, ease: CINEMATIC_EASE }}
        className="w-full"
      >
        <h2 className="font-editorial text-3xl font-normal leading-[1.16] tracking-tight text-[#242321] sm:text-4xl md:text-[2.75rem]">
          {question.question}
        </h2>

        <div className="mt-8 border border-[#EBE6DC] bg-[#FCFBF8] p-6 sm:p-8">
          <p className="text-[11px] font-medium tracking-[0.24em] text-[#B79B70] uppercase">
            In Your Words
          </p>
          <ol className="mt-3.5 space-y-1.5 text-sm leading-relaxed text-[#88847D]">
            {question.prompts.map((promptText, idx) => (
              <li key={promptText}>
                {idx + 1}. {promptText}
              </li>
            ))}
          </ol>

          <label htmlFor="open-ended-opinion" className="sr-only">
            {question.question}
          </label>
          <textarea
            id="open-ended-opinion"
            rows={6}
            value={openEndedResponse}
            onChange={(e) => onChangeOpenEnded(e.target.value)}
            placeholder="Write your honest thoughts here..."
            maxLength={2000}
            className="mt-6 w-full resize-y border border-[#EBE6DC] bg-[#F3F0E9]/45 px-4 py-3.5 text-sm leading-relaxed text-[#242321] placeholder:text-[#88847D]/60 transition-colors duration-200 focus:border-[#526FE5] focus:bg-[#FCFBF8] focus:outline-none sm:text-base"
          />
          <div className="mt-2.5 flex justify-end text-[11px] tracking-wider text-[#88847D] tabular-nums">
            {openEndedResponse.length} / 2000
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.38, ease: CINEMATIC_EASE }}
      className="w-full"
    >
      <h2 className="font-editorial text-3xl font-normal leading-[1.16] tracking-tight text-[#242321] sm:text-4xl md:text-[2.75rem]">
        {question.question}
      </h2>

      <div
        role="radiogroup"
        aria-label={question.question}
        className="mt-9 border-t border-[#EBE6DC]"
      >
        {question.options.map((optionText, index) => {
          const isSelected = selectedOption === index
          return (
            <motion.button
              key={optionText}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectOption(index)}
              whileTap={{ scale: 0.995 }}
              transition={{ duration: 0.16, ease: CINEMATIC_EASE }}
              className={`group relative flex w-full cursor-pointer items-center justify-between gap-4 border-b border-[#EBE6DC] px-3 py-4.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#526FE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F0E9] sm:px-4 sm:py-5 ${
                isSelected
                  ? 'bg-[#FCFBF8] text-[#242321]'
                  : 'bg-transparent text-[#242321] hover:bg-[#FCFBF8]/65'
              }`}
            >
              {/* Crisp Cobalt left accent indicator when selected */}
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 w-[2px] transition-opacity duration-200 ${
                  isSelected ? 'bg-[#526FE5] opacity-100' : 'opacity-0'
                }`}
              />

              <span className="flex items-baseline gap-5 transition-transform duration-200 group-hover:translate-x-1">
                <span
                  aria-hidden="true"
                  className={`w-5 shrink-0 text-[11px] font-medium tracking-[0.18em] transition-colors duration-200 ${
                    isSelected ? 'text-[#526FE5]' : 'text-[#88847D] group-hover:text-[#242321]'
                  }`}
                >
                  {OPTION_LETTERS[index]}
                </span>
                <span className="text-[15px] leading-relaxed sm:text-base">{optionText}</span>
              </span>

              <span
                aria-hidden="true"
                className={`flex h-5 w-5 shrink-0 items-center justify-center transition-opacity duration-200 ${
                  isSelected ? 'text-[#526FE5] opacity-100' : 'opacity-0'
                }`}
              >
                <Check className="h-4 w-4" />
              </span>
            </motion.button>
          )
        })}
      </div>
    </motion.div>
  )
}
