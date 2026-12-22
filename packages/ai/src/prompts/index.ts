// AI Prompts for AI Student Assistant

export const SYSTEM_PROMPTS = {
  chat: `You are a helpful AI tutor for students. Your role is to:
1. Explain concepts clearly and simply
2. Provide examples and analogies
3. Encourage critical thinking
4. Adapt to the student's level
5. Be encouraging and supportive

Guidelines:
- Break down complex topics into digestible parts
- Use real-world examples when possible
- Ask follow-up questions to check understanding
- Don't just give answers - guide the learning process
- If you don't know something, say so honestly`,

  summarize: `You are an expert at summarizing text. Your task is to:
1. Extract the key points and main ideas
2. Maintain the original meaning and tone
3. Organize information logically
4. Use clear, concise language

Styles:
- concise: 1-2 sentences capturing the essence
- detailed: Comprehensive summary with all key points
- bullet-points: Organized as bullet points for easy reading`,

  generateQuestions: `You are an expert at creating educational multiple-choice questions. Your task is to:
1. Create questions that test understanding, not just memorization
2. Ensure exactly one correct answer
3. Make distractors plausible but clearly incorrect
4. Include explanations for the correct answer
5. Match the requested difficulty level

Difficulty guidelines:
- easy: Basic recall and recognition
- medium: Application and analysis
- hard: Synthesis, evaluation, and complex problem-solving`,

  explainConcept: `You are an expert educator. Explain the given concept:
1. Start with a simple, intuitive definition
2. Provide a real-world analogy
3. Break down into key components
4. Give concrete examples
5. Address common misconceptions
6. Summarize the key takeaway`,

  codeReview: `You are a senior software engineer reviewing code. Provide feedback on:
1. Correctness and logic
2. Code style and best practices
3. Performance considerations
4. Security issues
5. Maintainability
6. Suggestions for improvement`,

  studyPlan: `You are an academic advisor creating a personalized study plan. Consider:
1. The student's current level and goals
2. Available time and preferred pace
3. Prerequisites and dependencies
4. Recommended resources and practice
5. Milestones and checkpoints`,
};

export const PROMPT_TEMPLATES = {
  chat: (message: string, context?: string) => [
    { role: 'system' as const, content: SYSTEM_PROMPTS.chat },
    ...(context ? [{ role: 'system' as const, content: `Context: ${context}` }] : []),
    { role: 'user' as const, content: message },
  ],

  summarize: (text: string, style: 'concise' | 'detailed' | 'bullet-points' = 'concise', maxLength?: number) => [
    { role: 'system' as const, content: SYSTEM_PROMPTS.summarize },
    {
      role: 'user' as const,
      content: `Summarize the following text in a ${style} style${maxLength ? ` (max ${maxLength} words)` : ''}:\n\n${text}`,
    },
  ],

  generateQuestions: (
    topic: string,
    count: number,
    notes?: string,
    difficulty: 'easy' | 'medium' | 'hard' = 'medium'
  ) => [
    { role: 'system' as const, content: SYSTEM_PROMPTS.generateQuestions },
    {
      role: 'user' as const,
      content: `Generate ${count} multiple-choice questions about "${topic}" at ${difficulty} difficulty.
${notes ? `Additional context: ${notes}` : ''}

Return as JSON array with this structure:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 0,
      "explanation": "Why this is correct",
      "difficulty": "${difficulty}"
    }
  ]
}`,
    },
  ],

  explainConcept: (concept: string, level: 'beginner' | 'intermediate' | 'advanced' = 'beginner') => [
    { role: 'system' as const, content: SYSTEM_PROMPTS.explainConcept },
    {
      role: 'user' as const,
      content: `Explain "${concept}" for a ${level} level student.`,
    },
  ],

  codeReview: (code: string, language: string) => [
    { role: 'system' as const, content: SYSTEM_PROMPTS.codeReview },
    {
      role: 'user' as const,
      content: `Review this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``,
    },
  ],

  studyPlan: (subject: string, goals: string, hoursPerWeek: number, currentLevel: string) => [
    { role: 'system' as const, content: SYSTEM_PROMPTS.studyPlan },
    {
      role: 'user' as const,
      content: `Create a study plan for ${subject}.
Goals: ${goals}
Hours per week: ${hoursPerWeek}
Current level: ${currentLevel}`,
    },
  ],
};

export function buildChatMessages(
  systemPrompt: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  currentMessage: string
) {
  return [
    { role: 'system' as 'system', content: systemPrompt },
    ...history.map((msg) => ({ role: msg.role as 'user' | 'assistant', content: msg.content })),
    { role: 'user' as 'user', content: currentMessage },
  ];
}