// AI Utilities
import { z } from 'zod';

/**
 * Token estimation utilities
 */
export const TOKEN_ESTIMATES = {
  CHARS_PER_TOKEN: 4,
  WORDS_PER_TOKEN: 0.75,
};

/**
 * Estimate token count from text
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / TOKEN_ESTIMATES.CHARS_PER_TOKEN);
}

/**
 * Estimate token count from word count
 */
export function estimateTokensFromWords(words: number): number {
  return Math.ceil(words / TOKEN_ESTIMATES.WORDS_PER_TOKEN);
}

/**
 * Truncate text to fit within token limit
 */
export function truncateToTokens(text: string, maxTokens: number, reserveTokens = 100): string {
  const availableChars = (maxTokens - reserveTokens) * TOKEN_ESTIMATES.CHARS_PER_TOKEN;
  if (text.length <= availableChars) return text;

  // Try to truncate at sentence boundary
  const truncated = text.slice(0, availableChars);
  const lastPeriod = truncated.lastIndexOf('.');
  const lastQuestion = truncated.lastIndexOf('?');
  const lastExclamation = truncated.lastIndexOf('!');
  const lastSentenceEnd = Math.max(lastPeriod, lastQuestion, lastExclamation);

  if (lastSentenceEnd > availableChars * 0.5) {
    return truncated.slice(0, lastSentenceEnd + 1);
  }

  return `${truncated}...`;
}

/**
 * Validate and parse JSON from AI response
 */
export function parseJSONResponse<T>(response: string, schema: z.ZodSchema<T>): T | null {
  try {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = response.match(/```(?:json)?\n([\s\S]*?)\n```/);
    const jsonStr = jsonMatch ? jsonMatch[1] : response;

    const parsed = JSON.parse(jsonStr);
    return schema.parse(parsed);
  } catch {
    return null;
  }
}

/**
 * Schema for question generation response
 */
export const QuestionSchema = z.object({
  question: z.string().min(1),
  options: z.array(z.string()).length(4),
  correctAnswer: z.number().int().min(0).max(3),
  explanation: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
});

export const QuestionsResponseSchema = z.object({
  questions: z.array(QuestionSchema),
});

export type Question = z.infer<typeof QuestionSchema>;
export type QuestionsResponse = z.infer<typeof QuestionsResponseSchema>;

/**
 * Schema for summarize response
 */
export const SummarizeResponseSchema = z.object({
  summary: z.string().min(1),
});

export type SummarizeResponse = z.infer<typeof SummarizeResponseSchema>;

/**
 * Rate limiting utilities
 */
export class TokenBucketRateLimiter {
  private tokens: number;
  private lastRefill: number;

  constructor(
    private capacity: number,
    private refillRate: number // tokens per second
  ) {
    this.tokens = capacity;
    this.lastRefill = Date.now();
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = (now - this.lastRefill) / 1000;
    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillRate);
    this.lastRefill = now;
  }

  async take(tokens = 1): Promise<boolean> {
    this.refill();
    if (this.tokens >= tokens) {
      this.tokens -= tokens;
      return true;
    }
    return false;
  }

  async waitForTokens(tokens = 1): Promise<void> {
    while (!(await this.take(tokens))) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  getAvailableTokens(): number {
    this.refill();
    return Math.floor(this.tokens);
  }
}

/**
 * Create rate limiter for Groq API (30 requests/minute default)
 */
export function createGroqRateLimiter(requestsPerMinute = 30): TokenBucketRateLimiter {
  return new TokenBucketRateLimiter(requestsPerMinute, requestsPerMinute / 60);
}

/**
 * Retry utility with exponential backoff
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    baseDelay?: number;
    maxDelay?: number;
    retryableErrors?: (error: Error) => boolean;
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    baseDelay = 1000,
    maxDelay = 30000,
    retryableErrors = () => true,
  } = options;

  let lastError: Error;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt === maxRetries) break;

      if (!retryableErrors(lastError)) {
        throw lastError;
      }

      const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
      const jitter = Math.random() * 0.3 * delay;
      await new Promise((resolve) => setTimeout(resolve, delay + jitter));
    }
  }

  throw lastError!;
}

/**
 * Check if error is rate limit error
 */
export function isRateLimitError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.message.includes('429') || error.message.includes('rate limit');
  }
  return false;
}

/**
 * Check if error is authentication error
 */
export function isAuthError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.message.includes('401') || error.message.includes('403') || error.message.includes('unauthorized');
  }
  return false;
}

/**
 * Format tokens for display
 */
export function formatTokens(tokens: number): string {
  if (tokens < 1000) return `${tokens}`;
  if (tokens < 1000000) return `${(tokens / 1000).toFixed(1)}K`;
  return `${(tokens / 1000000).toFixed(1)}M`;
}

/**
 * Calculate cost estimate (approximate)
 */
export function estimateCost(inputTokens: number, outputTokens: number, model: string): number {
  // Rough estimates per 1M tokens (USD)
  const rates: Record<string, { input: number; output: number }> = {
    'llama-3.1-70b-versatile': { input: 0.59, output: 0.79 },
    'llama-3.1-8b-instant': { input: 0.05, output: 0.08 },
    'mixtral-8x7b-32768': { input: 0.24, output: 0.24 },
    'gemma-7b-it': { input: 0.07, output: 0.07 },
  };

  const rate = rates[model] || rates['llama-3.1-70b-versatile'];
  return (inputTokens / 1000000) * rate.input + (outputTokens / 1000000) * rate.output;
}