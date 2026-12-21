// MSW mock handlers for API mocking in tests
// Enables offline development without Groq API key

import { http, HttpResponse } from 'msw';

const API_BASE = 'http://localhost:4000';

export const handlers = [
  // Health check
  http.get(`${API_BASE}/health`, () => {
    return HttpResponse.json({ status: 'healthy', timestamp: new Date().toISOString() });
  }),

  // AI health
  http.get(`${API_BASE}/api/ai/health`, () => {
    return HttpResponse.json({ status: 'healthy', provider: 'groq' });
  }),

  // Summarize
  http.post(`${API_BASE}/api/ai/summarize`, async () => {
    return HttpResponse.json({
      summary: 'This is a mocked summary of the provided text.',
      originalLength: 100,
      summaryLength: 45,
    });
  }),

  // Generate questions
  http.post(`${API_BASE}/api/ai/generate-questions`, async () => {
    return HttpResponse.json({
      topic: 'Mock Topic',
      questions: [
        {
          id: 'q-1',
          question: 'What is 2 + 2?',
          options: ['3', '4', '5', '6'],
          correctAnswer: 1,
          explanation: '2 + 2 equals 4.',
          difficulty: 'easy',
        },
      ],
    });
  }),

  // Create conversation
  http.post(`${API_BASE}/api/ai/chat/conversations`, async () => {
    return HttpResponse.json({
      id: 'conv-1',
      userId: 'user-1',
      title: 'New Conversation',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }),

  // Get conversation
  http.get(`${API_BASE}/api/ai/chat/conversations/:id`, async () => {
    return HttpResponse.json({
      id: 'conv-1',
      userId: 'user-1',
      title: 'Mock Conversation',
      status: 'ACTIVE',
      messages: [
        { id: 'msg-1', role: 'user', content: 'Hello', createdAt: new Date().toISOString() },
        { id: 'msg-2', role: 'assistant', content: 'Hi there!', createdAt: new Date().toISOString() },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }),

  // Send message
  http.post(`${API_BASE}/api/ai/chat/conversations/:id/messages`, async () => {
    return HttpResponse.json({
      id: 'msg-3',
      conversationId: 'conv-1',
      role: 'assistant',
      content: 'This is a mocked AI response.',
      createdAt: new Date().toISOString(),
    });
  }),
];

import { setupServer } from 'msw/node';

export const server = setupServer(...handlers);
