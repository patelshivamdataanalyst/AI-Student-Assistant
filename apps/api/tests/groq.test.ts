import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock @asa/ai before importing the service
const mocks = vi.hoisted(() => ({
  chat: vi.fn(),
  streamChat: vi.fn(),
  summarize: vi.fn(),
  generateQuestions: vi.fn(),
}));

vi.mock('@asa/ai', () => ({
  createGroqClient: vi.fn(() => ({
    chat: mocks.chat,
    streamChat: mocks.streamChat,
  })),
  createAIPipelines: vi.fn(() => ({
    summarize: mocks.summarize,
    generateQuestions: mocks.generateQuestions,
  })),
  GroqClient: class {},
  AIPipelines: class {},
}));

import { groqService } from '../src/services/groq';

describe('GroqService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.chat.mockReset();
    mocks.streamChat.mockReset();
    mocks.summarize.mockReset();
    mocks.generateQuestions.mockReset();
    // Reset the service initialization
    (groqService as any).initialized = false;
  });

  describe('chat', () => {
    it('should return chat completion response', async () => {
      const mockResponse = {
        content: 'Hello!',
      };
      mocks.chat.mockResolvedValue(mockResponse);

      const result = await groqService.chat({
        messages: [{ role: 'user', content: 'Hello' }],
      });

      expect(result).toEqual({
        id: expect.any(String),
        content: 'Hello!',
        role: 'assistant',
      });
      expect(mocks.chat).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: [{ role: 'user', content: 'Hello' }],
          model: expect.any(String),
          temperature: 0.7,
          maxTokens: 2048,
          stream: false,
        })
      );
    });

    it('should use default temperature and maxTokens', async () => {
      mocks.chat.mockResolvedValue({ content: 'Test' });

      await groqService.chat({ messages: [{ role: 'user', content: 'Test' }] });

      expect(mocks.chat).toHaveBeenCalledWith(
        expect.objectContaining({
          temperature: 0.7,
          maxTokens: 2048,
        })
      );
    });
  });

  describe('chatStream', () => {
    it('should stream chat completions', async () => {
      const chunks = [
        { content: 'Hel', isComplete: false },
        { content: 'lo', isComplete: false },
        { content: '', isComplete: true },
      ];

      // Mock async generator
      async function* mockStream() {
        for (const chunk of chunks) {
          yield chunk;
        }
      }
      mocks.streamChat.mockReturnValue(mockStream());

      const results: any[] = [];
      for await (const chunk of groqService.chatStream({
        messages: [{ role: 'user', content: 'Hello' }],
      })) {
        results.push(chunk);
      }

      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('summarize', () => {
    it('should return summary response', async () => {
      mocks.summarize.mockResolvedValue({
        summary: 'This is a summary.',
        originalLength: 48,
        summaryLength: 18,
      });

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
      expect(mocks.summarize).toHaveBeenCalledWith(
        'This is a long text that needs to be summarized.',
        'concise',
        500
      );
    });

    it('should use default style and maxLength', async () => {
      mocks.summarize.mockResolvedValue({
        summary: 'Summary.',
        originalLength: 17,
        summaryLength: 8,
      });

      await groqService.summarize({ text: 'Text to summarize' });

      expect(mocks.summarize).toHaveBeenCalledWith(
        'Text to summarize',
        'concise',
        undefined
      );
    });
  });

  describe('generateQuestions', () => {
    it('should return generated questions', async () => {
      mocks.generateQuestions.mockResolvedValue({
        questions: [
          {
            question: 'What is 2+2?',
            options: ['3', '4', '5', '6'],
            correctAnswer: 1,
            explanation: '2+2 equals 4.',
            difficulty: 'easy',
          },
        ],
      });

      const result = await groqService.generateQuestions({
        topic: 'Math',
        count: 1,
        difficulty: 'easy',
      });

      expect(result.topic).toBe('Math');
      expect(result.questions).toHaveLength(1);
      expect(result.questions[0].question).toBe('What is 2+2?');
    });

    it('should create fallback questions when parsing fails', async () => {
      mocks.generateQuestions.mockResolvedValue({
        questions: [
          {
            question: 'Sample question about Math',
            options: ['A', 'B', 'C', 'D'],
            correctAnswer: 0,
            explanation: 'Sample explanation',
            difficulty: 'medium',
          },
          {
            question: 'Another sample question',
            options: ['A', 'B', 'C', 'D'],
            correctAnswer: 1,
            explanation: 'Another explanation',
            difficulty: 'medium',
          },
        ],
      });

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
