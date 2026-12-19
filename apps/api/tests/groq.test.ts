import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Create mock before imports
const mockChatCompletionsCreate = vi.fn();

vi.mock('groq-sdk', () => ({
  default: vi.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: mockChatCompletionsCreate,
      },
    },
  })),
}));

import { groqService } from '../src/services/groq';
import Groq from 'groq-sdk';

describe('GroqService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockChatCompletionsCreate.mockReset();
    // Reset the service initialization
    (groqService as any).initialized = false;
    (groqService as any).client = null;
  });

  afterEach(() => {
    vi.resetModules();
  });

  describe('chat', () => {
    it('should return chat completion response', async () => {
      const mockResponse = {
        id: 'chatcmpl-123',
        choices: [{ message: { content: 'Hello!', role: 'assistant' } }],
      };
      mockChatCompletionsCreate.mockResolvedValue(mockResponse);

      const result = await groqService.chat({
        messages: [{ role: 'user', content: 'Hello' }],
      });

      expect(result).toEqual({
        id: 'chatcmpl-123',
        content: 'Hello!',
        role: 'assistant',
      });
    });

    it('should use default temperature and maxTokens', async () => {
      const mockResponse = {
        id: 'chatcmpl-123',
        choices: [{ message: { content: 'Test', role: 'assistant' } }],
      };
      mockChatCompletionsCreate.mockResolvedValue(mockResponse);

      await groqService.chat({ messages: [{ role: 'user', content: 'Test' }] });

      expect(mockChatCompletionsCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          temperature: 0.7,
          max_tokens: 2048,
        })
      );
    });
  });

  describe('chatStream', () => {
    it('should stream chat completions', async () => {
      const chunks = [
        { choices: [{ delta: { content: 'Hel' } }] },
        { choices: [{ delta: { content: 'lo' } }] },
        { choices: [{ delta: {} }] },
      ];
      
      // For streaming, we need to mock an async iterator
      mockChatCompletionsCreate.mockImplementation(async function* () {
        for (const chunk of chunks) {
          yield chunk;
        }
      });

      const results: any[] = [];
      for await (const chunk of groqService.chatStream({
        messages: [{ role: 'user', content: 'Hello' }],
      })) {
        results.push(chunk);
      }

      expect(results).toHaveLength(3);
      expect(results[0]).toEqual({ type: 'chunk', content: 'Hel' });
      expect(results[1]).toEqual({ type: 'chunk', content: 'lo' });
      expect(results[2]).toEqual({ type: 'done', content: 'Hello' });
    });
  });

  describe('summarize', () => {
    it('should return summary response', async () => {
      const mockResponse = {
        id: 'chatcmpl-123',
        choices: [{ message: { content: 'This is a summary.', role: 'assistant' } }],
      };
      mockChatCompletionsCreate.mockResolvedValue(mockResponse);

      const result = await groqService.summarize({
        text: 'This is a long text that needs to be summarized.',
        maxLength: 500,
        style: 'concise',
      });

      expect(result).toEqual({
        summary: 'This is a summary.',
        originalLength: 48,
        summaryLength: 18,
      });
    });

    it('should use default style and maxLength', async () => {
      const mockResponse = {
        id: 'chatcmpl-123',
        choices: [{ message: { content: 'Summary.', role: 'assistant' } }],
      };
      mockChatCompletionsCreate.mockResolvedValue(mockResponse);

      await groqService.summarize({ text: 'Text to summarize' });

      expect(mockChatCompletionsCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          temperature: 0.3,
        })
      );
    });
  });

  describe('generateQuestions', () => {
    it('should return generated questions', async () => {
      const mockContent = `
Question: What is 2+2?
Options: A) 3 B) 4 C) 5 D) 6
Correct: B
Explanation: 2+2 equals 4.
      `;
      const mockResponse = {
        id: 'chatcmpl-123',
        choices: [{ message: { content: mockContent, role: 'assistant' } }],
      };
      mockChatCompletionsCreate.mockResolvedValue(mockResponse);

      const result = await groqService.generateQuestions({
        topic: 'Math',
        count: 1,
        difficulty: 'easy',
      });

      expect(result.topic).toBe('Math');
      expect(result.questions).toHaveLength(1);
      expect(result.questions[0].question).toBe('What is 2+2?');
      expect(result.questions[0].options).toEqual(['3', '4', '5', '6']);
      expect(result.questions[0].correctAnswer).toBe(1);
      expect(result.questions[0].explanation).toBe('2+2 equals 4.');
    });

    it('should create fallback questions when parsing fails', async () => {
      const mockResponse = {
        id: 'chatcmpl-123',
        choices: [{ message: { content: 'Invalid format', role: 'assistant' } }],
      };
      mockChatCompletionsCreate.mockResolvedValue(mockResponse);

      const result = await groqService.generateQuestions({
        topic: 'Math',
        count: 2,
      });

      expect(result.questions).toHaveLength(2);
      expect(result.questions[0].question).toContain('Sample question');
    });
  });

  describe('isHealthy', () => {
    it('should return true when configured and initialized', () => {
      (groqService as any).initialized = true;
      expect(groqService.isHealthy()).toBe(true);
    });

    it('should return false when not initialized', () => {
      (groqService as any).initialized = false;
      expect(groqService.isHealthy()).toBe(false);
    });
  });
});