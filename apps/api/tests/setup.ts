import { vi } from 'vitest';

// Mock environment variables
process.env.GROQ_API_KEY = 'test-groq-key';
process.env.AI_PROVIDER = 'groq';
process.env.AI_ENABLED = 'true';
process.env.GROQ_MODEL = 'llama-3.1-70b-versatile';
process.env.GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
process.env.PORT = '4000';
process.env.NODE_ENV = 'test';
process.env.CORS_ORIGIN = 'http://localhost:3000';

// Global test timeout
vi.setConfig({ testTimeout: 10000 });