export type QuestionType = 'multiple-choice' | 'open-ended'

export interface MultipleChoiceQuestion {
  id: number
  type: 'multiple-choice'
  question: string
  options: readonly string[]
}

export interface OpenEndedQuestion {
  id: number
  type: 'open-ended'
  question: string
  prompts: readonly [string, string, string]
}

export type QuizQuestion = MultipleChoiceQuestion | OpenEndedQuestion

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 1,
    type: 'multiple-choice',
    question: 'What does Rohith enjoy most in a conversation?',
    options: [
      'Sharing ideas and thoughts.',
      'Learning something new.',
      'Joking and having fun.',
      'Having deep conversations.',
      'All of these.',
    ],
  },
  {
    id: 2,
    type: 'multiple-choice',
    question: 'What do you think Rohith is most interested in exploring?',
    options: [
      'Artificial intelligence and new technology.',
      'Building websites and applications.',
      'How people think and behave.',
      'New ideas and creative projects.',
      'A little bit of everything.',
    ],
  },
  {
    id: 3,
    type: 'multiple-choice',
    question: 'When Rohith gets a new idea, what do you think he is most likely to do?',
    options: [
      'Start building it.',
      'Research it first.',
      'Discuss it with someone.',
      'Plan how to make it happen.',
      'Explore other possibilities.',
    ],
  },
  {
    id: 4,
    type: 'multiple-choice',
    question: 'What do you think makes Rohith feel most proud?',
    options: [
      'Creating something original.',
      'Solving a difficult problem.',
      'Learning a new skill.',
      'Winning or achieving something.',
      'Being appreciated for his work.',
    ],
  },
  {
    id: 5,
    type: 'multiple-choice',
    question: 'How does Rohith usually prefer to express his thoughts?',
    options: [
      'Openly and directly.',
      'Only with close friends.',
      'Through messages.',
      'After thinking carefully.',
    ],
  },
  {
    id: 6,
    type: 'multiple-choice',
    question: 'Which words best describe Rohith?',
    options: [
      'Creative and ambitious.',
      'Friendly and talkative.',
      'Quiet and thoughtful.',
      'Intelligent and curious.',
      'A mix of these.',
    ],
  },
  {
    id: 7,
    type: 'multiple-choice',
    question: "What do you think is Rohith's biggest strength?",
    options: [
      'Creativity.',
      'Problem-solving.',
      'Learning new things.',
      'Determination.',
      'Communication.',
    ],
  },
  {
    id: 8,
    type: 'multiple-choice',
    question: 'What do you think motivates Rohith the most?',
    options: [
      'Achieving something big.',
      'Learning and gaining knowledge.',
      'Creating something original.',
      'Getting recognition.',
      'Making a difference.',
    ],
  },
  {
    id: 9,
    type: 'multiple-choice',
    question: 'What do you think Rohith finds most difficult?',
    options: [
      'Managing time.',
      'Staying focused.',
      'Making decisions.',
      'Expressing feelings.',
      'Balancing different goals.',
    ],
  },
  {
    id: 10,
    type: 'multiple-choice',
    question: 'Do you think someone has a crush on Rohith?',
    options: [
      'Yes, definitely.',
      "Maybe, but I'm not sure.",
      "I've noticed some signs.",
      "No, I don't think so.",
      'I have no idea.',
    ],
  },
  {
    id: 11,
    type: 'multiple-choice',
    question: 'Do you think Rohith has a crush on or loves someone?',
    options: [
      'Yes, I think so.',
      "Maybe, but he hasn't said anything.",
      "No, I don't think so.",
      'I have no idea.',
    ],
  },
  {
    id: 12,
    type: 'multiple-choice',
    question: 'Do you think someone truly loves Rohith?',
    options: [
      'Yes, definitely.',
      'Maybe someone does.',
      'I think so, but Rohith may not know.',
      "I'm not sure.",
      'I have no idea.',
    ],
  },
  {
    id: 13,
    type: 'multiple-choice',
    question: 'What side of Rohith do you think people often fail to notice?',
    options: [
      'His ambitions.',
      'His deeper thoughts.',
      'His emotional side.',
      'His efforts behind the scenes.',
      'His creative ideas.',
    ],
  },
  {
    id: 14,
    type: 'multiple-choice',
    question: 'How do you think Rohith handles difficult situations?',
    options: [
      'Finds the smartest solution.',
      'Tries different approaches.',
      'Asks others for advice.',
      'Takes time to think.',
      'Keeps working until he succeeds.',
    ],
  },
  {
    id: 15,
    type: 'multiple-choice',
    question: 'What do you think Rohith expects from a close friend?',
    options: [
      'Honesty.',
      'Loyalty.',
      'Understanding.',
      'Support for his dreams.',
      'Quality time together.',
    ],
  },
  {
    id: 16,
    type: 'multiple-choice',
    question: 'Which area do you think Rohith most wants to improve?',
    options: [
      'Communication and speaking.',
      'Technical knowledge and skills.',
      'Confidence and self-expression.',
      'Leadership and decision-making.',
      'Creativity and innovative thinking.',
    ],
  },
  {
    id: 17,
    type: 'multiple-choice',
    question: 'How do you think people feel when they spend time with Rohith?',
    options: [
      'Comfortable and relaxed.',
      'Motivated and inspired.',
      'Happy and entertained.',
      'Interested in his ideas.',
      'It depends on the person.',
    ],
  },
  {
    id: 18,
    type: 'open-ended',
    question: 'In your own words, what is your honest opinion of Rohith?',
    prompts: [
      'What do you like most about him?',
      'What do you think makes him different?',
      'What is one thing you think he could improve?',
    ],
  },
] as const
