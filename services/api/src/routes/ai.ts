import { Router, Request, Response } from 'express';
import { groqService } from '../services/groq';
import { conversationService } from '../services/conversation';
import { config } from '../config';
import {
  ChatRequest,
  SummarizeRequest,
  GenerateQuestionsRequest,
} from '../types';

const router = Router();

function handleError(res: Response, error: unknown, defaultMessage: string): void {
  console.error(defaultMessage, error);
  
  if (error instanceof Error) {
    if (error.message.includes('GROQ_API_KEY')) {
      res.status(500).json({ error: 'Configuration Error', message: 'AI service not configured', statusCode: 500 });
      return;
    }
    if (error.message.includes('rate limit') || error.message.includes('429')) {
      res.set('Retry-After', '60');
      res.status(429).json({ error: 'Rate Limited', message: 'Too many requests, please try again later', statusCode: 429 });
      return;
    }
    if (error.message.includes('timeout') || error.message.includes('ETIMEDOUT')) {
      res.status(504).json({ error: 'Gateway Timeout', message: 'AI service timeout', statusCode: 504 });
      return;
    }
  }
  
  res.status(500).json({ error: 'Internal Server Error', message: defaultMessage, statusCode: 500 });
}

router.post('/chat/conversations', (_req: Request, res: Response) => {
  try {
    const conversation = conversationService.create();
    res.status(201).json({ id: conversation.id });
  } catch (error) {
    handleError(res, error, 'Failed to create conversation');
  }
});

router.post('/chat/conversations/:id/messages', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { messages, stream, temperature, maxTokens } = req.body as ChatRequest;
    
    if (!config.ai.enabled) {
      res.status(503).json({ error: 'Service Unavailable', message: 'AI features are disabled', statusCode: 503 });
      return;
    }
    
    const conversation = conversationService.get(id);
    if (!conversation) {
      res.status(404).json({ error: 'Not Found', message: 'Conversation not found', statusCode: 404 });
      return;
    }
    
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Bad Request', message: 'Messages array is required', statusCode: 400 });
      return;
    }
    
    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role !== 'user') {
      res.status(400).json({ error: 'Bad Request', message: 'Last message must be from user', statusCode: 400 });
      return;
    }
    
    conversationService.addMessage(id, lastMessage);
    
    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders();
      
      try {
        let fullContent = '';
        
        for await (const chunk of groqService.chatStream({ messages, temperature, maxTokens })) {
          if (chunk.type === 'chunk' && chunk.content) {
            fullContent += chunk.content;
            res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk.content })}\n\n`);
          } else if (chunk.type === 'done') {
            fullContent = chunk.content || fullContent;
            conversationService.addMessage(id, { role: 'assistant', content: fullContent });
            res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
            break;
          } else if (chunk.type === 'error') {
            res.write(`data: ${JSON.stringify({ type: 'error', error: chunk.error })}\n\n`);
            break;
          }
        }
        res.end();
      } catch (error) {
        res.write(`data: ${JSON.stringify({ type: 'error', error: 'Stream error' })}\n\n`);
        res.end();
      }
    } else {
      const response = await groqService.chat({ messages, temperature, maxTokens });
      conversationService.addMessage(id, { role: 'assistant', content: response.content });
      res.json(response);
    }
  } catch (error) {
    handleError(res, error, 'Chat completion failed');
  }
});

router.get('/chat/conversations/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const conversation = conversationService.get(id);
    
    if (!conversation) {
      res.status(404).json({ error: 'Not Found', message: 'Conversation not found', statusCode: 404 });
      return;
    }
    
    res.json(conversation);
  } catch (error) {
    handleError(res, error, 'Failed to get conversation');
  }
});

router.delete('/chat/conversations/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = conversationService.delete(id);
    
    if (!deleted) {
      res.status(404).json({ error: 'Not Found', message: 'Conversation not found', statusCode: 404 });
      return;
    }
    
    res.status(204).send();
  } catch (error) {
    handleError(res, error, 'Failed to delete conversation');
  }
});

router.post('/summarize', async (req: Request, res: Response) => {
  try {
    const { text, maxLength, style } = req.body as SummarizeRequest;
    
    if (!config.ai.enabled) {
      res.status(503).json({ error: 'Service Unavailable', message: 'AI features are disabled', statusCode: 503 });
      return;
    }
    
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      res.status(400).json({ error: 'Bad Request', message: 'Text is required', statusCode: 400 });
      return;
    }
    
    if (text.length > 50000) {
      res.status(400).json({ error: 'Bad Request', message: 'Text too long (max 50000 characters)', statusCode: 400 });
      return;
    }
    
    const response = await groqService.summarize({ text, maxLength, style });
    res.json(response);
  } catch (error) {
    handleError(res, error, 'Summarization failed');
  }
});

router.post('/generate-questions', async (req: Request, res: Response) => {
  try {
    const { topic, count, notes, difficulty } = req.body as GenerateQuestionsRequest;
    
    if (!config.ai.enabled) {
      res.status(503).json({ error: 'Service Unavailable', message: 'AI features are disabled', statusCode: 503 });
      return;
    }
    
    if (!topic || typeof topic !== 'string' || topic.trim().length === 0) {
      res.status(400).json({ error: 'Bad Request', message: 'Topic is required', statusCode: 400 });
      return;
    }
    
    if (count !== undefined && (count < 1 || count > 20)) {
      res.status(400).json({ error: 'Bad Request', message: 'Count must be between 1 and 20', statusCode: 400 });
      return;
    }
    
    const response = await groqService.generateQuestions({ topic, count, notes, difficulty });
    res.json(response);
  } catch (error) {
    handleError(res, error, 'Question generation failed');
  }
});

router.get('/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    ai: config.ai.enabled ? 'enabled' : 'disabled',
    provider: config.ai.provider,
    groqConfigured: !!config.ai.groq.apiKey,
  });
});

export default router;