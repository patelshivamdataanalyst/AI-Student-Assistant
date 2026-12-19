import dotenv from 'dotenv';
dotenv.config();

import type { EnvConfig } from '@asa/types';

export const config: EnvConfig = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: (process.env.NODE_ENV as EnvConfig['nodeEnv']) || 'development',
  ai: {
    provider: (process.env.AI_PROVIDER as EnvConfig['ai']['provider']) || 'groq',
    enabled: process.env.AI_ENABLED === 'true',
    groq: {
      apiKey: process.env.GROQ_API_KEY || '',
      model: process.env.GROQ_MODEL || 'llama-3.1-70b-versatile',
      baseUrl: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1',
    },
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },
  databaseUrl: process.env.DATABASE_URL,
};