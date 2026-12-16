export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface Conversation {
  id: string;
  messages: ChatMessage[];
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