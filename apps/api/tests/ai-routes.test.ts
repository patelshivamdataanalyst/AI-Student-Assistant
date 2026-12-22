import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import aiRoutes from '../src/routes/ai';
import { config } from '../src/config';
import { groqService } from '../src/services/groq';

// Mock the groq service
vi.mock('../src/services/groq', () => ({
  groqService: {
    chat: vi.fn(),
    chatStream: vi.fn(),
    summarize: vi.fn(),
    generateQuestions: vi.fn(),
  },
}));

// Mock config
vi.mock('../src/config', () => ({
  config: {
    port: 4001,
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
    cors: {
      origin: 'http://localhost:3000',
    },
  },
}));

const app = express();
app.use(express.json());
app.use('/api/ai', aiRoutes);

describe('AI Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetModules();
  });

  describe('POST /chat/conversations', () => {
    it('should create a new conversation', async () => {
      const response = await request(app)
        .post('/api/ai/chat/conversations')
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(typeof response.body.id).toBe('string');
    });
  });

  describe('POST /chat/conversations/:id/messages', () => {
    it('should return 404 for non-existent conversation', async () => {
      const response = await request(app)
        .post('/api/ai/chat/conversations/non-existent/messages')
        .send({ messages: [{ role: 'user', content: 'Hello' }] })
        .expect(404);

      expect(response.body.error).toBe('Not Found');
    });

    it('should return 400 for missing messages', async () => {
      // First create a conversation
      const createResponse = await request(app)
        .post('/api/ai/chat/conversations')
        .expect(201);

      const response = await request(app)
        .post(`/api/ai/chat/conversations/${createResponse.body.id}/messages`)
        .send({})
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });

    it('should return 400 for empty messages array', async () => {
      const createResponse = await request(app)
        .post('/api/ai/chat/conversations')
        .expect(201);

      const response = await request(app)
        .post(`/api/ai/chat/conversations/${createResponse.body.id}/messages`)
        .send({ messages: [] })
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });

    it('should return 400 when last message is not from user', async () => {
      const createResponse = await request(app)
        .post('/api/ai/chat/conversations')
        .expect(201);

      const response = await request(app)
        .post(`/api/ai/chat/conversations/${createResponse.body.id}/messages`)
        .send({ messages: [{ role: 'assistant', content: 'Hello' }] })
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });

    it('should return 503 when AI is disabled', async () => {
      // Temporarily disable AI
      const originalEnabled = config.ai.enabled;
      (config.ai as { enabled: boolean }).enabled = false;

      const createResponse = await request(app)
        .post('/api/ai/chat/conversations')
        .expect(201);

      const response = await request(app)
        .post(`/api/ai/chat/conversations/${createResponse.body.id}/messages`)
        .send({ messages: [{ role: 'user', content: 'Hello' }] })
        .expect(503);

      expect(response.body.error).toBe('Service Unavailable');
      
      (config.ai as { enabled: boolean }).enabled = originalEnabled;
    });
  });

  describe('GET /chat/conversations/:id', () => {
    it('should return conversation by ID', async () => {
      const createResponse = await request(app)
        .post('/api/ai/chat/conversations')
        .expect(201);

      const response = await request(app)
        .get(`/api/ai/chat/conversations/${createResponse.body.id}`)
        .expect(200);

      expect(response.body.id).toBe(createResponse.body.id);
    });

    it('should return 404 for non-existent conversation', async () => {
      const response = await request(app)
        .get('/api/ai/chat/conversations/non-existent')
        .expect(404);

      expect(response.body.error).toBe('Not Found');
    });
  });

  describe('DELETE /chat/conversations/:id', () => {
    it('should delete conversation', async () => {
      const createResponse = await request(app)
        .post('/api/ai/chat/conversations')
        .expect(201);

      await request(app)
        .delete(`/api/ai/chat/conversations/${createResponse.body.id}`)
        .expect(204);

      await request(app)
        .get(`/api/ai/chat/conversations/${createResponse.body.id}`)
        .expect(404);
    });

    it('should return 404 for non-existent conversation', async () => {
      const response = await request(app)
        .delete('/api/ai/chat/conversations/non-existent')
        .expect(404);

      expect(response.body.error).toBe('Not Found');
    });
  });

  describe('POST /summarize', () => {
    it('should return 400 for missing text', async () => {
      const response = await request(app)
        .post('/api/ai/summarize')
        .send({})
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });

    it('should return 400 for empty text', async () => {
      const response = await request(app)
        .post('/api/ai/summarize')
        .send({ text: '' })
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });

    it('should return 400 for text too long', async () => {
      const response = await request(app)
        .post('/api/ai/summarize')
        .send({ text: 'a'.repeat(50001) })
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });

    it('should return 503 when AI is disabled', async () => {
      const originalEnabled = config.ai.enabled;
      (config.ai as { enabled: boolean }).enabled = false;

      const response = await request(app)
        .post('/api/ai/summarize')
        .send({ text: 'Test text' })
        .expect(503);

      expect(response.body.error).toBe('Service Unavailable');
      
      (config.ai as { enabled: boolean }).enabled = originalEnabled;
    });
  });

  describe('POST /generate-questions', () => {
    it('should return 400 for missing topic', async () => {
      const response = await request(app)
        .post('/api/ai/generate-questions')
        .send({})
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });

    it('should return 400 for invalid count', async () => {
      const response = await request(app)
        .post('/api/ai/generate-questions')
        .send({ topic: 'Test', count: 25 })
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });

    it('should return 400 for count less than 1', async () => {
      const response = await request(app)
        .post('/api/ai/generate-questions')
        .send({ topic: 'Test', count: 0 })
        .expect(400);

      expect(response.body.error).toBe('ValidationError');
    });

    it('should return 503 when AI is disabled', async () => {
      const originalEnabled = config.ai.enabled;
      (config.ai as { enabled: boolean }).enabled = false;

      const response = await request(app)
        .post('/api/ai/generate-questions')
        .send({ topic: 'Test' })
        .expect(503);

      expect(response.body.error).toBe('Service Unavailable');
      
      (config.ai as { enabled: boolean }).enabled = originalEnabled;
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/ai/health')
        .expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body.ai).toBe('enabled');
      expect(response.body.provider).toBe('groq');
      expect(response.body.groqConfigured).toBe(true);
    });
  });
});