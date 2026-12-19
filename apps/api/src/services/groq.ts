import { config } from '../config';
import { GroqClient, createGroqClient } from '@asa/ai';
import { AIPipelines, createAIPipelines } from '@asa/ai';
import type {
  ChatRequest,
  ChatResponse,
  ChatStreamChunk,
  SummarizeRequest,
  SummarizeResponse,
  GenerateQuestionsRequest,
  GenerateQuestionsResponse,
} from '@asa/types';

class GroqService {
  private client: GroqClient;
  private pipelines: AIPipelines;
  private initialized = false;

  constructor() {
    this.client = createGroqClient({
      apiKey: config.ai.groq.apiKey,
      baseURL: config.ai.groq.baseUrl,
      model: config.ai.groq.model,
    });
    this.pipelines = createAIPipelines(this.client);
  }

  private ensureInitialized() {
    if (!this.initialized) {
      if (!config.ai.groq.apiKey) {
        throw new Error('GROQ_API_KEY is not configured');
      }
      this.initialized = true;
    }
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    this.ensureInitialized();

    const messages = request.messages.map((m) => ({ role: m.role, content: m.content }));

    const response = await this.client.chat({
      messages,
      model: config.ai.groq.model,
      temperature: request.temperature ?? 0.7,
      maxTokens: request.maxTokens ?? 2048,
      stream: false,
    });

    return {
      id: `msg-${Date.now()}`,
      content: response.content,
      role: 'assistant',
    };
  }

  async *chatStream(request: ChatRequest): AsyncGenerator<ChatStreamChunk> {
    this.ensureInitialized();

    const messages = request.messages.map((m) => ({ role: m.role, content: m.content }));

    for await (const chunk of this.client.streamChat({
      messages,
      model: config.ai.groq.model,
      temperature: request.temperature ?? 0.7,
      maxTokens: request.maxTokens ?? 2048,
    })) {
      if (chunk.content) {
        yield { type: 'chunk', content: chunk.content };
      }
      if (chunk.isComplete) {
        yield { type: 'done', content: '' };
        break;
      }
    }
  }

  async summarize(request: SummarizeRequest): Promise<SummarizeResponse> {
    this.ensureInitialized();

    const result = await this.pipelines.summarize(request.text, request.style || 'concise', request.maxLength);

    return {
      summary: result.summary,
      originalLength: result.originalLength,
      summaryLength: result.summaryLength,
    };
  }

  async generateQuestions(request: GenerateQuestionsRequest): Promise<GenerateQuestionsResponse> {
    this.ensureInitialized();

    const result = await this.pipelines.generateQuestions(
      request.topic,
      request.count || 5,
      request.notes,
      request.difficulty || 'medium'
    );

    return {
      questions: result.questions.map((q, index) => ({
        id: `q-${Date.now()}-${index}`,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty: q.difficulty,
      })),
      topic: request.topic,
    };
  }

  isHealthy(): boolean {
    return !!config.ai.groq.apiKey && this.initialized;
  }
}

export const groqService = new GroqService();