export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  stream?: boolean;
  temperature?: number;
  maxTokens?: number;
}

export interface ChatResponse {
  id: string;
  content: string;
  role: 'assistant';
}

export interface ChatStreamChunk {
  type: 'chunk' | 'done' | 'error';
  content?: string;
  error?: string;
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
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface GenerateQuestionsResponse {
  questions: Question[];
  topic: string;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}

export interface Conversation {
  id: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}