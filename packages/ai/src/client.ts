// Groq AI Client
import Groq from 'groq-sdk';
import type { ChatCompletionMessageParam } from 'groq-sdk/resources/chat/completions';

export interface AIClientConfig {
  apiKey: string;
  baseURL?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface ChatOptions {
  messages: ChatCompletionMessageParam[];
  model?: string;
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
  tools?: Groq.Chat.Completions.ChatCompletionTool[];
  toolChoice?: Groq.Chat.Completions.ChatCompletionToolChoiceOption;
}

export interface ChatResponse {
  content: string;
  tokensUsed: number;
  model: string;
  finishReason: string;
}

export interface StreamChunk {
  content: string;
  isComplete: boolean;
}

export class GroqClient {
  private client: Groq;
  private defaultModel: string;
  private defaultMaxTokens: number;
  private defaultTemperature: number;

  constructor(config: AIClientConfig) {
    this.client = new Groq({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
    });
    this.defaultModel = config.model || 'llama-3.1-70b-versatile';
    this.defaultMaxTokens = config.maxTokens || 4096;
    this.defaultTemperature = config.temperature || 0.7;
  }

  async chat(options: ChatOptions): Promise<ChatResponse> {
    const completion = await this.client.chat.completions.create({
      model: options.model || this.defaultModel,
      messages: options.messages,
      max_tokens: options.maxTokens || this.defaultMaxTokens,
      temperature: options.temperature ?? this.defaultTemperature,
      stream: false,
      tools: options.tools,
      tool_choice: options.toolChoice,
    });

    const choice = completion.choices[0];
    return {
      content: choice.message.content || '',
      tokensUsed: completion.usage?.total_tokens || 0,
      model: completion.model,
      finishReason: choice.finish_reason || 'unknown',
    };
  }

  async *streamChat(options: ChatOptions): AsyncGenerator<StreamChunk> {
    const stream = await this.client.chat.completions.create({
      model: options.model || this.defaultModel,
      messages: options.messages,
      max_tokens: options.maxTokens || this.defaultMaxTokens,
      temperature: options.temperature ?? this.defaultTemperature,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        yield {
          content,
          isComplete: chunk.choices[0]?.finish_reason !== null,
        };
      }
      if (chunk.choices[0]?.finish_reason) {
        yield {
          content: '',
          isComplete: true,
        };
        break;
      }
    }
  }

  async countTokens(messages: ChatCompletionMessageParam[]): Promise<number> {
    // Approximate token count (Groq doesn't have a token counting API)
    // Rough estimate: 1 token ≈ 4 characters for English
    const totalChars = messages.reduce((sum, msg) => sum + (msg.content?.length || 0), 0);
    return Math.ceil(totalChars / 4);
  }
}

// Factory function for creating client
export function createGroqClient(config: AIClientConfig): GroqClient {
  return new GroqClient(config);
}

// Default client instance (lazy initialization)
let defaultClient: GroqClient | null = null;

export function getDefaultClient(): GroqClient | null {
  return defaultClient;
}

export function setDefaultClient(client: GroqClient): void {
  defaultClient = client;
}

export function initializeDefaultClient(config: AIClientConfig): GroqClient {
  const client = new GroqClient(config);
  defaultClient = client;
  return client;
}