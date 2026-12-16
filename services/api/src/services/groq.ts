import Groq from 'groq-sdk';
import { config } from '../config';
import {
  ChatMessage,
  ChatRequest,
  ChatResponse,
  ChatStreamChunk,
  SummarizeRequest,
  SummarizeResponse,
  GenerateQuestionsRequest,
  GenerateQuestionsResponse,
  Question,
} from '../types';

class GroqService {
  private client: Groq | null = null;
  private initialized = false;

  private initialize() {
    if (this.initialized) return;
    
    if (!config.ai.groq.apiKey) {
      throw new Error('GROQ_API_KEY is not configured');
    }
    
    this.client = new Groq({
      apiKey: config.ai.groq.apiKey,
      baseURL: config.ai.groq.baseUrl,
    });
    this.initialized = true;
  }

  private getClient(): Groq {
    this.initialize();
    if (!this.client) {
      throw new Error('Groq client not initialized');
    }
    return this.client;
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    const client = this.getClient();
    
    const completion = await client.chat.completions.create({
      model: config.ai.groq.model,
      messages: request.messages.map(m => ({ role: m.role, content: m.content })),
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens ?? 2048,
      stream: false,
    });

    return {
      id: completion.id,
      content: completion.choices[0]?.message?.content || '',
      role: 'assistant',
    };
  }

  async *chatStream(request: ChatRequest): AsyncGenerator<ChatStreamChunk> {
    const client = this.getClient();
    
    const stream = await client.chat.completions.create({
      model: config.ai.groq.model,
      messages: request.messages.map(m => ({ role: m.role, content: m.content })),
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens ?? 2048,
      stream: true,
    });

    let fullContent = '';
    
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        fullContent += content;
        yield { type: 'chunk', content };
      }
    }
    
    yield { type: 'done', content: fullContent };
  }

  async summarize(request: SummarizeRequest): Promise<SummarizeResponse> {
    const client = this.getClient();
    
    const stylePrompts = {
      concise: 'Provide a concise summary in 2-3 sentences.',
      detailed: 'Provide a detailed summary covering all key points.',
      'bullet-points': 'Provide a summary as bullet points with key concepts.',
    };
    
    const stylePrompt = stylePrompts[request.style || 'concise'];
    const maxLength = request.maxLength || 500;
    
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert at summarizing educational content. ${stylePrompt} Keep the summary under ${maxLength} characters. Preserve key concepts and terminology.`,
      },
      {
        role: 'user',
        content: request.text,
      },
    ];

    const completion = await client.chat.completions.create({
      model: config.ai.groq.model,
      messages,
      temperature: 0.3,
      max_tokens: Math.min(maxLength, 2048),
      stream: false,
    });

    const summary = completion.choices[0]?.message?.content || '';
    
    return {
      summary,
      originalLength: request.text.length,
      summaryLength: summary.length,
    };
  }

  async generateQuestions(request: GenerateQuestionsRequest): Promise<GenerateQuestionsResponse> {
    const client = this.getClient();
    
    const count = request.count || 5;
    const difficulty = request.difficulty || 'medium';
    
    let prompt = `Generate ${count} multiple choice questions about "${request.topic}" at ${difficulty} difficulty level.`;
    
    if (request.notes) {
      prompt += `\n\nUse these notes as reference:\n${request.notes}`;
    }
    
    prompt += `\n\nFormat each question as:
Question: [question text]
Options: A) [option1] B) [option2] C) [option3] D) [option4]
Correct: [A/B/C/D]
Explanation: [explanation]`;

    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: `You are an expert educator creating high-quality multiple choice questions. Each question must have exactly 4 options (A, B, C, D), one correct answer, and a clear explanation. Questions should test understanding, not just memorization.`,
      },
      {
        role: 'user',
        content: prompt,
      },
    ];

    const completion = await client.chat.completions.create({
      model: config.ai.groq.model,
      messages,
      temperature: 0.7,
      max_tokens: 4096,
      stream: false,
    });

    const content = completion.choices[0]?.message?.content || '';
    const questions = this.parseQuestions(content, count);
    
    return {
      questions,
      topic: request.topic,
    };
  }

  private parseQuestions(content: string, expectedCount: number): Question[] {
    const questions: Question[] = [];
    const blocks = content.split(/\n\s*\n/).filter(b => b.trim());
    
    for (const block of blocks) {
      if (questions.length >= expectedCount) break;
      
      const lines = block.split('\n').map(l => l.trim()).filter(l => l);
      let question = '';
      let options: string[] = [];
      let correctAnswer = 0;
      let explanation = '';
      
      for (const line of lines) {
        if (line.startsWith('Question:')) {
          question = line.replace('Question:', '').trim();
        } else if (line.startsWith('Options:')) {
          const opts = line.replace('Options:', '').trim();
          options = opts.split(/[A-D]\)\s*/).filter(o => o).map(o => o.trim());
        } else if (line.startsWith('Correct:')) {
          const letter = line.replace('Correct:', '').trim().toUpperCase();
          correctAnswer = 'ABCD'.indexOf(letter);
        } else if (line.startsWith('Explanation:')) {
          explanation = line.replace('Explanation:', '').trim();
        }
      }
      
      if (question && options.length === 4 && correctAnswer >= 0 && correctAnswer < 4 && explanation) {
        questions.push({ question, options, correctAnswer, explanation });
      }
    }
    
    // If parsing failed, create fallback questions
    while (questions.length < expectedCount) {
      questions.push(this.createFallbackQuestion(questions.length + 1));
    }
    
    return questions.slice(0, expectedCount);
  }

  private createFallbackQuestion(index: number): Question {
    return {
      question: `Sample question ${index} about the topic`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswer: 0,
      explanation: 'This is a fallback question generated due to parsing issues.',
    };
  }

  isHealthy(): boolean {
    return !!config.ai.groq.apiKey && this.initialized;
  }
}

export const groqService = new GroqService();