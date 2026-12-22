// AI Pipelines for common workflows
import type { GroqClient } from '../client';
import { PROMPT_TEMPLATES } from '../prompts';

export interface SummarizeResult {
  summary: string;
  originalLength: number;
  summaryLength: number;
}

export interface GenerateQuestionsResult {
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
    difficulty: 'easy' | 'medium' | 'hard';
  }>;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export class AIPipelines {
  constructor(private client: GroqClient) {}

  /**
   * Summarize text with specified style
   */
  async summarize(
    text: string,
    style: 'concise' | 'detailed' | 'bullet-points' = 'concise',
    maxLength?: number
  ): Promise<SummarizeResult> {
    const messages = PROMPT_TEMPLATES.summarize(text, style, maxLength);
    const response = await this.client.chat({ messages, temperature: 0.3 });

    return {
      summary: response.content.trim(),
      originalLength: text.length,
      summaryLength: response.content.length,
    };
  }

  /**
   * Generate multiple-choice questions
   */
  async generateQuestions(
    topic: string,
    count: number = 5,
    notes?: string,
    difficulty: 'easy' | 'medium' | 'hard' = 'medium'
  ): Promise<GenerateQuestionsResult> {
    const messages = PROMPT_TEMPLATES.generateQuestions(topic, count, notes, difficulty);
    const response = await this.client.chat({
      messages,
      temperature: 0.7,
      maxTokens: 2000,
    });

    try {
      // Groq may wrap JSON in markdown code fences; strip them before parsing
      const cleaned = response.content.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
      const parsed = JSON.parse(cleaned);
      return {
        questions: parsed.questions || [],
      };
    } catch {
      // Fallback: try to extract questions from text
      return this.parseQuestionsFromText(response.content);
    }
  }

  /**
   * Chat with conversation history
   */
  async chat(
    message: string,
    history: ChatMessage[] = [],
    systemPrompt?: string
  ): Promise<string> {
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt || PROMPT_TEMPLATES.chat('')[0].content },
      ...history.map((msg) => ({ role: msg.role, content: msg.content })),
      { role: 'user', content: message },
    ];

    const response = await this.client.chat({ messages, temperature: 0.7 });
    return response.content;
  }

  /**
   * Stream chat response
   */
  async *streamChat(
    message: string,
    history: ChatMessage[] = [],
    systemPrompt?: string
  ): AsyncGenerator<string> {
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt || PROMPT_TEMPLATES.chat('')[0].content },
      ...history.map((msg) => ({ role: msg.role, content: msg.content })),
      { role: 'user', content: message },
    ];

    for await (const chunk of this.client.streamChat({ messages, temperature: 0.7 })) {
      if (chunk.content) {
        yield chunk.content;
      }
    }
  }

  /**
   * Explain a concept at specified level
   */
  async explainConcept(
    concept: string,
    level: 'beginner' | 'intermediate' | 'advanced' = 'beginner'
  ): Promise<string> {
    const messages = PROMPT_TEMPLATES.explainConcept(concept, level);
    const response = await this.client.chat({ messages, temperature: 0.5 });
    return response.content;
  }

  /**
   * Review code
   */
  async reviewCode(code: string, language: string): Promise<string> {
    const messages = PROMPT_TEMPLATES.codeReview(code, language);
    const response = await this.client.chat({ messages, temperature: 0.3 });
    return response.content;
  }

  /**
   * Create study plan
   */
  async createStudyPlan(
    subject: string,
    goals: string,
    hoursPerWeek: number,
    currentLevel: string
  ): Promise<string> {
    const messages = PROMPT_TEMPLATES.studyPlan(subject, goals, hoursPerWeek, currentLevel);
    const response = await this.client.chat({ messages, temperature: 0.5 });
    return response.content;
  }

  /**
   * Parse questions from text response (fallback)
   */
  private parseQuestionsFromText(text: string): GenerateQuestionsResult {
    const questions: GenerateQuestionsResult['questions'] = [];
    const lines = text.split('\n').filter((line) => line.trim());

    let currentQuestion: Partial<GenerateQuestionsResult['questions'][0]> = {};

    for (const line of lines) {
      const trimmed = line.trim();

      // Detect question start
      if (/^\d+[\.\)]/.test(trimmed) || trimmed.toLowerCase().startsWith('question:')) {
        if (currentQuestion.question) {
          questions.push(currentQuestion as GenerateQuestionsResult['questions'][0]);
        }
        currentQuestion = {
          question: trimmed.replace(/^\d+[\.\)]\s*/, '').replace(/^question:\s*/i, ''),
          options: [],
          correctAnswer: 0,
          difficulty: 'medium',
        };
      }
      // Detect options
      else if (/^[A-D][\.\)]/.test(trimmed)) {
        currentQuestion.options?.push(trimmed.replace(/^[A-D][\.\)]\s*/, ''));
      }
      // Detect answer/explanation
      else if (trimmed.toLowerCase().startsWith('answer:') || trimmed.toLowerCase().startsWith('correct:')) {
        const answerMatch = trimmed.match(/[A-D]/i);
        if (answerMatch && currentQuestion.options) {
          currentQuestion.correctAnswer = answerMatch[0].toUpperCase().charCodeAt(0) - 65;
        }
      }
      else if (trimmed.toLowerCase().startsWith('explanation:')) {
        currentQuestion.explanation = trimmed.replace(/^explanation:\s*/i, '');
      }
    }

    // Add last question
    if (currentQuestion.question) {
      questions.push(currentQuestion as GenerateQuestionsResult['questions'][0]);
    }

    return { questions };
  }
}

// Factory function
export function createAIPipelines(client: GroqClient): AIPipelines {
  return new AIPipelines(client);
}