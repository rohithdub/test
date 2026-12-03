/**
 * Internal scoring configuration kept separate from public question content.
 *
 * Categories (internal only — never exposed in UI):
 * - Questions 1–5: Personal profile and knowledge (eligible when explicitly verified)
 * - Questions 6–9: Personality, strengths and motivations (perception/opinion)
 * - Questions 10–12: Romantic perceptions and opinions (never scored)
 * - Questions 13–17: Deeper perceptions, behaviour and relationships (never scored)
 * - Question 18: Open-ended personal opinion (never scored)
 *
 * Only verified, explicitly configured knowledge-answer rules contribute to the
 * percentage score. No correct answers are invented here.
 */
const VERIFIED_KNOWLEDGE_ANSWERS: Readonly<Record<number, number>> = {}

export function calculateQuizPercentage(answers: Readonly<Record<number, number>>): number {
  const eligibleQuestionIds = Object.keys(VERIFIED_KNOWLEDGE_ANSWERS).map(Number)
  if (eligibleQuestionIds.length === 0) {
    return 0
  }

  let matched = 0
  for (const questionId of eligibleQuestionIds) {
    if (answers[questionId] === VERIFIED_KNOWLEDGE_ANSWERS[questionId]) {
      matched++
    }
  }

  return Math.round((matched / eligibleQuestionIds.length) * 100)
}
