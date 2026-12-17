import type {
  ChatMessage,
  Conversation,
  SummarizeRequest,
  SummarizeResponse,
  GenerateQuestionsRequest,
  GenerateQuestionsResponse,
  Issue,
  IssueTemplate,
  Sprint,
  SprintTemplate,
  CreateIssueRequest,
  UpdateIssueRequest,
  IssuesListResponse,
  SprintsListResponse,
  MetricsResponse,
  UserRole,
} from '../types';

const API_BASE = '/api/ai';
const ISSUES_BASE = '/api/issues';

class ApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const base = endpoint.startsWith('/issues') ? ISSUES_BASE : API_BASE;
    const response = await fetch(`${base}${endpoint}`, {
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

  // Chat methods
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

  // Issue methods
  async getTemplates(): Promise<{ templates: IssueTemplate[] }> {
    return this.request('/issues/templates');
  }

  async getSprintTemplates(): Promise<{ templates: SprintTemplate[] }> {
    return this.request('/issues/sprint-templates');
  }

  async createIssue(request: CreateIssueRequest): Promise<{ issue: Issue }> {
    return this.request('/issues', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async getIssues(params?: { status?: string; assignee?: string; sprint?: string; type?: string; priority?: string }): Promise<IssuesListResponse> {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set('status', params.status);
    if (params?.assignee) searchParams.set('assignee', params.assignee);
    if (params?.sprint) searchParams.set('sprint', params.sprint);
    if (params?.type) searchParams.set('type', params.type);
    if (params?.priority) searchParams.set('priority', params.priority);
    
    const query = searchParams.toString();
    return this.request(`/issues${query ? `?${query}` : ''}`);
  }

  async getIssue(id: string): Promise<{ issue: Issue }> {
    return this.request(`/issues/${id}`);
  }

  async updateIssue(id: string, request: UpdateIssueRequest, role?: UserRole, userId?: string): Promise<{ issue: Issue }> {
    const body = role || userId ? { ...request, ...(role && { role }), ...(userId && { userId }) } : request;
    return this.request(`/issues/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  async transitionIssue(id: string, status: Issue['status'], role?: UserRole, userId?: string): Promise<{ issue: Issue }> {
    return this.request(`/issues/${id}/transition`, {
      method: 'POST',
      body: JSON.stringify({ status, role, userId }),
    });
  }

  async linkPR(id: string, prUrl: string): Promise<{ issue: Issue }> {
    return this.request(`/issues/${id}/link-pr`, {
      method: 'POST',
      body: JSON.stringify({ prUrl }),
    });
  }

  async deleteIssue(id: string): Promise<void> {
    await fetch(`${ISSUES_BASE}/issues/${id}`, { method: 'DELETE' });
  }

  // Sprint methods
  async createSprint(data: { name: string; goal: string; startDate: string; endDate: string; capacity?: number }): Promise<{ sprint: Sprint }> {
    return this.request('/issues/sprints', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getSprints(): Promise<SprintsListResponse> {
    return this.request('/issues/sprints');
  }

  async getSprint(id: string): Promise<{ sprint: Sprint & { issues: Issue[] } }> {
    return this.request(`/issues/sprints/${id}`);
  }

  async updateSprint(id: string, data: Partial<Sprint>): Promise<{ sprint: Sprint }> {
    return this.request(`/issues/sprints/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async startSprint(id: string): Promise<{ sprint: Sprint }> {
    return this.request(`/issues/sprints/${id}/start`, { method: 'POST' });
  }

  async completeSprint(id: string): Promise<{ sprint: Sprint }> {
    return this.request(`/issues/sprints/${id}/complete`, { method: 'POST' });
  }

  async addIssueToSprint(sprintId: string, issueId: string): Promise<{ sprint: Sprint }> {
    return this.request(`/issues/sprints/${sprintId}/issues/${issueId}`, { method: 'POST' });
  }

  async removeIssueFromSprint(sprintId: string, issueId: string): Promise<void> {
    await fetch(`${ISSUES_BASE}/issues/sprints/${sprintId}/issues/${issueId}`, { method: 'DELETE' });
  }

  // Metrics
  async getMetrics(): Promise<MetricsResponse> {
    return this.request('/issues/metrics');
  }
}

export const apiService = new ApiService();