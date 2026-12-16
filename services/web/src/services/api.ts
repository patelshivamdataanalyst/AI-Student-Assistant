import type {
  ChatMessage,
  Conversation,
  SummarizeRequest,
  SummarizeResponse,
  GenerateQuestionsRequest,
  GenerateQuestionsResponse,
} from '../types';

const API_BASE = '/api/ai';

class ApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  async createConversation(): Promise<{ id: string }> {
    return this.request('/chat/conversations', { method: 'POST' });
  }

  async sendMessage(conversationId: string, messages: ChatMessage[]): Promise<{ id: string; content: string; role: 'assistant' }> {
    return this.request(`/chat/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ messages }),
    });
  }

  async *streamMessage(conversationId: string, messages: ChatMessage[]): AsyncGenerator<{ type: 'chunk' | 'done' | 'error'; content?: string; error?: string }> {
    const response = await fetch(`${API_BASE}/chat/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, stream: true }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) return;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.startsWith('data: '));

        for (const line of lines) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;
          
          try {
            const parsed = JSON.parse(data);
            yield parsed;
          } catch {
            // Ignore parse errors
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  async getConversation(id: string): Promise<Conversation> {
    return this.request(`/chat/conversations/${id}`);
  }

  async deleteConversation(id: string): Promise<void> {
    await fetch(`${API_BASE}/chat/conversations/${id}`, { method: 'DELETE' });
  }

  async summarize(request: SummarizeRequest): Promise<SummarizeResponse> {
    return this.request('/summarize', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async generateQuestions(request: GenerateQuestionsRequest): Promise<GenerateQuestionsResponse> {
    return this.request('/generate-questions', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async healthCheck(): Promise<{ status: string; ai: string; provider: string; groqConfigured: boolean }> {
    return this.request('/health');
  }
}

export const apiService = new ApiService();