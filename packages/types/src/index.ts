// Shared TypeScript types for AI Student Assistant

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export type UserRole = 'student' | 'instructor' | 'admin';

// Conversation types
export interface Conversation {
  id: string;
  userId: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  tokens?: number;
  createdAt: Date;
}

export type MessageRole = 'user' | 'assistant' | 'system';

// ChatMessage is an alias for Message for backward compatibility
export type ChatMessage = Message;

// AI types - matching API expectations
export interface ChatRequest {
  conversationId?: string;
  messages: Message[];
  stream?: boolean;
  temperature?: number;
  maxTokens?: number;
}

export interface ChatStreamChunk {
  type: 'chunk' | 'done' | 'error';
  content?: string;
  error?: string;
}

export interface ChatResponse {
  id: string;
  content: string;
  role: 'assistant';
}

export interface SummarizeRequest {
  text: string;
  maxLength?: number;
  style?: 'concise' | 'detailed' | 'bullet-points';
}

export interface SummarizeResponse {
  summary: string;
  originalLength: number;
  summaryLength: number;
}

export interface GenerateQuestionsRequest {
  topic: string;
  count?: number;
  notes?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface GenerateQuestionsResponse {
  questions: Question[];
  topic: string;
}

export interface HealthCheckResponse {
  status: 'ok' | 'error';
  ai: 'enabled' | 'disabled';
  provider: string;
  groqConfigured: boolean;
  database?: 'connected' | 'disconnected';
}

// Environment config - supporting both legacy (uppercase flat) and new (nested) structures
export interface GroqConfig {
  apiKey: string;
  model: string;
  baseUrl: string;
}

export interface AiConfig {
  provider: 'groq';
  enabled: boolean;
  groq: GroqConfig;
}

export interface CorsConfig {
  origin: string;
}

export interface EnvConfig {
  // New nested structure
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  ai: AiConfig;
  cors: CorsConfig;
  databaseUrl?: string;
  
  // Legacy flat structure (uppercase) - for backward compatibility
  PORT?: number;
  NODE_ENV?: 'development' | 'production' | 'test';
  AI_PROVIDER?: 'groq';
  AI_ENABLED?: boolean;
  GROQ_API_KEY?: string;
  GROQ_MODEL?: string;
  GROQ_BASE_URL?: string;
  CORS_ORIGIN?: string;
  DATABASE_URL?: string;
}

// Error types
export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = 'INTERNAL_ERROR'
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, public details?: Record<string, string[]>) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403, 'FORBIDDEN');
    this.name = 'ForbiddenError';
  }
}