import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import aiRoutes from '../src/routes/ai';
import { conversationService } from '../src/services/conversation';

// Mock the groq service
vi.mock('../src/services/groq', () => ({
  groqService: {
    chat: vi.fn(),
    chatStream: vi.fn(),
    summarize: vi.fn(),
    generateQuestions: vi.fn(),
    isHealthy: vi.fn().mockReturnValue(true),
  },
}));

import { groqService } from '../src/services/groq';

// Mock config
vi.mock('../src/config', () => ({
  config: {
    port: 4000,
    nodeEnv: 'test',
    ai: {
      provider: 'groq',
      enabled: true,
      groq: {
        apiKey: 'test-key',
        model: 'llama-3.1-70b-versatile',
        baseUrl: 'https://api.groq.com/openai/v1',
      },
    },
    cors: { origin: 'http://localhost:3000' },
  },
}));

const createApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/ai', aiRoutes);
  return app;
};

describe('AI Routes', () => {
  let app: express.Express;

  beforeEach(() => {
    vi.clearAllMocks();
    (conversationService as any).conversations.clear();
    app = createApp();
  });

  describe('POST /chat/conversations', () => {
    it('should create a new conversation', async () => {
      const res = await request(app)
        .post('/api/ai/chat/conversations')
        .expect(201);

      expect(res.body).toHaveProperty('id');
      expect(typeof res.body.id).toBe('string');
    });
  });

  describe('POST /chat/conversations/:id/messages', () => {
    it('should return 404 for non-existent conversation', async () => {
      const res = await request(app)
        .post('/api/ai/chat/conversations/non-existent/messages')
        .send({ messages: [{ role: 'user', content: 'Hi' }] })
        .expect(404);

      expect(res.body.error).toBe('Not Found');
    });

    it('should return 400 for missing messages', async () => {
      const conv = conversationService.create();
      
      const res = await request(app)
        .post(`/api/ai/chat/conversations/${conv.id}/messages`)
        .send({})
        .expect(400);

      expect(res.body.error).toBe('ValidationError');
    });

    it('should return 400 for non-user last message', async () => {
      const conv = conversationService.create();
      
      const res = await request(app)
        .post(`/api/ai/chat/conversations/${conv.id}/messages`)
        .send({ messages: [{ role: 'assistant', content: 'Hi' }] })
        .expect(400);

      expect(res.body.error).toBe('ValidationError');
    });

    it('should return chat completion when not streaming', async () => {
      const conv = conversationService.create();
      (groqService.chat as any).mockResolvedValue({
        id: 'chat-123',
        content: 'Hello!',
        role: 'assistant',
      });

      const res = await request(app)
        .post(`/api/ai/chat/conversations/${conv.id}/messages`)
        .send({ messages: [{ role: 'user', content: 'Hi' }] })
        .expect(200);

      expect(res.body.content).toBe('Hello!');
      expect(groqService.chat).toHaveBeenCalled();
    });
  });

  describe('GET /chat/conversations/:id', () => {
    it('should return conversation', async () => {
      const conv = conversationService.create();
      conversationService.addMessage(conv.id, { role: 'user', content: 'Hi' });
      conversationService.addMessage(conv.id, { role: 'assistant', content: 'Hello!' });

      const res = await request(app)
        .get(`/api/ai/chat/conversations/${conv.id}`)
        .expect(200);

      expect(res.body.id).toBe(conv.id);
      expect(res.body.messages).toHaveLength(2);
    });

    it('should return 404 for non-existent conversation', async () => {
      const res = await request(app)
        .get('/api/ai/chat/conversations/non-existent')
        .expect(404);

      expect(res.body.error).toBe('Not Found');
    });
  });

  describe('DELETE /chat/conversations/:id', () => {
    it('should delete conversation', async () => {
      const conv = conversationService.create();

      await request(app)
        .delete(`/api/ai/chat/conversations/${conv.id}`)
        .expect(204);

      expect(conversationService.get(conv.id)).toBeUndefined();
    });
  });

  describe('POST /summarize', () => {
    it('should return 400 for missing text', async () => {
      const res = await request(app)
        .post('/api/ai/summarize')
        .send({})
        .expect(400);

      expect(res.body.error).toBe('ValidationError');
    });

    it('should return 400 for text too long', async () => {
      const res = await request(app)
        .post('/api/ai/summarize')
        .send({ text: 'x'.repeat(50001) })
        .expect(400);

      expect(res.body.error).toBe('ValidationError');
    });

    it('should return summary', async () => {
      (groqService.summarize as any).mockResolvedValue({
        summary: 'This is a summary.',
        originalLength: 100,
        summaryLength: 20,
      });

      const res = await request(app)
        .post('/api/ai/summarize')
        .send({ text: 'Long text to summarize...', style: 'concise' })
        .expect(200);

      expect(res.body.summary).toBe('This is a summary.');
      expect(res.body.originalLength).toBe(100);
    });
  });

  describe('POST /generate-questions', () => {
    it('should return 400 for missing topic', async () => {
      const res = await request(app)
        .post('/api/ai/generate-questions')
        .send({})
        .expect(400);

      expect(res.body.error).toBe('ValidationError');
    });

    it('should return 400 for invalid count', async () => {
      const res = await request(app)
        .post('/api/ai/generate-questions')
        .send({ topic: 'Test', count: 25 })
        .expect(400);

      expect(res.body.error).toBe('ValidationError');
    });

    it('should return generated questions', async () => {
      (groqService.generateQuestions as any).mockResolvedValue({
        questions: [
          {
            question: 'What is 2+2?',
            options: ['3', '4', '5', '6'],
            correctAnswer: 1,
            explanation: '2+2=4',
          },
        ],
        topic: 'Math',
      });

      const res = await request(app)
        .post('/api/ai/generate-questions')
        .send({ topic: 'Math', count: 1 })
        .expect(200);

      expect(res.body.questions).toHaveLength(1);
      expect(res.body.topic).toBe('Math');
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app)
        .get('/api/ai/health')
        .expect(200);

      expect(res.body.status).toBe('ok');
      expect(res.body.ai).toBe('enabled');
      expect(res.body.provider).toBe('groq');
      expect(res.body.groqConfigured).toBe(true);
    });
  });
});