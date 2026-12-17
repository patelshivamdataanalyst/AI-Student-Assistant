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

// Ticket Generation System Types
export type IssueType = 'bug' | 'feature' | 'task' | 'epic' | 'spike' | 'documentation';
export type IssueStatus = 'backlog' | 'ready' | 'in_progress' | 'in_review' | 'done';
export type IssuePriority = 'low' | 'medium' | 'high' | 'critical';
export type UserRole = 'employee' | 'manager' | 'owner';

export interface IssueTemplate {
  type: IssueType;
  name: string;
  description: string;
  defaultFields: Partial<Issue>;
}

export interface Issue {
  id: string;
  key: string;
  title: string;
  description: string;
  type: IssueType;
  status: IssueStatus;
  priority: IssuePriority;
  storyPoints?: number;
  assignee?: string;
  reporter: string;
  labels: string[];
  components: string[];
  sprint?: string;
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  linkedPRs: string[];
  branchName?: string;
}

export interface Sprint {
  id: string;
  name: string;
  goal: string;
  startDate: Date;
  endDate: Date;
  status: 'planned' | 'active' | 'completed' | 'cancelled';
  issues: string[];
  capacity?: number;
}

export interface SprintTemplate {
  name: string;
  description: string;
  defaultIssues: Partial<Issue>[];
  durationDays: number;
}

export interface TicketMetrics {
  velocity: number[];
  burndown: { date: string; remaining: number }[];
  cycleTime: { issueKey: string; days: number }[];
  throughput: number;
}

export interface CreateIssueRequest {
  title: string;
  description?: string;
  type: IssueType;
  status?: IssueStatus;
  priority?: IssuePriority;
  storyPoints?: number;
  assignee?: string;
  labels?: string[];
  components?: string[];
  sprint?: string;
  dueDate?: Date;
}

export interface UpdateIssueRequest {
  title?: string;
  description?: string;
  type?: IssueType;
  status?: IssueStatus;
  priority?: IssuePriority;
  storyPoints?: number;
  assignee?: string;
  labels?: string[];
  components?: string[];
  sprint?: string;
  role?: UserRole;
  userId?: string;
}

export interface IssueResponse {
  issue: Issue;
}

export interface IssuesListResponse {
  issues: Issue[];
  total: number;
}

export interface SprintResponse {
  sprint: Sprint;
}

export interface SprintsListResponse {
  sprints: Sprint[];
}

export interface MetricsResponse {
  metrics: TicketMetrics;
}