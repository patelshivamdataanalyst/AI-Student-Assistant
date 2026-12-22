import React, { useState, useEffect, useRef } from 'react';
import { apiService } from '../services/api';
import { Button, Input, Spinner, Card } from '@asa/ui';
import type { ChatMessage } from '../types';

interface ChatProps {
  conversationId: string | null;
  onConversationCreate: (id: string) => void;
}

export const Chat: React.FC<ChatProps> = ({ conversationId, onConversationCreate }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const conversationRef = useRef<string | null>(conversationId);

  useEffect(() => {
    conversationRef.current = conversationId;
  }, [conversationId]);

  useEffect(() => {
    if (messagesEndRef.current && typeof messagesEndRef.current.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const loadConversation = async (id: string) => {
    try {
      const conv = await apiService.getConversation(id);
      setMessages(conv.messages);
    } catch (err) {
      setError('Failed to load conversation');
    }
  };

  useEffect(() => {
    if (conversationId) {
      loadConversation(conversationId);
    } else {
      setMessages([]);
    }
  }, [conversationId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { 
      role: 'user', 
      content: input,
      id: `temp-${Date.now()}`,
      conversationId: conversationRef.current || 'new',
      createdAt: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);
    setIsStreaming(true);

    try {
      let convId = conversationRef.current;

      if (!convId) {
        const newConv = await apiService.createConversation();
        convId = newConv.id;
        onConversationCreate(convId);
        conversationRef.current = convId;
      }

      const allMessages = [...messages, userMessage];

      for await (const chunk of apiService.streamMessage(convId, allMessages)) {
        if (chunk.type === 'chunk' && chunk.content) {
          setMessages(prev => {
            const last = prev[prev.length - 1];
            if (last && last.role === 'assistant') {
              return [...prev.slice(0, -1), { ...last, content: last.content + chunk.content }] as ChatMessage[];
            }
            return [...prev, { 
              role: 'assistant' as const, 
              content: chunk.content,
              id: `temp-${Date.now()}`,
              conversationId: convId,
              createdAt: new Date()
            }] as ChatMessage[];
          });
        } else if (chunk.type === 'done') {
          setIsStreaming(false);
          break;
        } else if (chunk.type === 'error') {
          throw new Error(chunk.error || 'Stream error');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
      setIsStreaming(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = async () => {
    try {
      const newConv = await apiService.createConversation();
      onConversationCreate(newConv.id);
      conversationRef.current = newConv.id;
      setMessages([]);
      setError(null);
    } catch (err) {
      setError('Failed to create new chat');
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setError(null);
    setInput('');
  };

  return (
    <Card className="chat-container" variant="outlined">
      <div className="chat-messages" style={{ maxHeight: '500px', overflowY: 'auto', padding: 'var(--space-4)' }}>
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message ${msg.role}`} style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)', borderRadius: 'var(--radius-lg)', backgroundColor: msg.role === 'user' ? 'var(--color-primary-100)' : 'var(--color-secondary-50)', border: msg.role === 'user' ? '1px solid var(--color-primary-200)' : 'none', maxWidth: '80%', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={{ fontWeight: 'var(--font-weight-medium)', fontSize: 'var(--font-size-sm)', color: msg.role === 'user' ? 'var(--color-primary-700)' : 'var(--color-text-tertiary)', marginBottom: 'var(--space-1)' }}>
              {msg.role === 'user' ? 'You' : 'Assistant'}
            </div>
            <div style={{ whiteSpace: 'pre-wrap', color: 'var(--color-text-primary)' }}>{msg.content}</div>
          </div>
        ))}
        {isStreaming && (
          <div className="chat-message assistant" style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-secondary-50)', border: '1px solid var(--color-border-primary)', maxWidth: '80%' }}>
            <div style={{ fontWeight: 'var(--font-weight-medium)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-tertiary)', marginBottom: 'var(--space-1)' }}>
              Assistant
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-text-primary)' }}>
              <Spinner size="sm" />
              <span>Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <div className="error" style={{ padding: 'var(--space-3)', backgroundColor: 'var(--color-error-50)', border: '1px solid var(--color-error-200)', borderRadius: 'var(--radius-lg)', color: 'var(--color-error-700)', marginBottom: 'var(--space-4)' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSend} className="chat-input" style={{ display: 'flex', gap: 'var(--space-3)' }}>
        <Input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask a question..."
          disabled={isLoading}
          fullWidth
          leftIcon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>}
        />
        <Button type="submit" disabled={isLoading || !input.trim()} variant="primary" loading={isLoading}>
          Send
        </Button>
      </form>

      <Button variant="ghost" onClick={handleNewChat} className="mt-4" style={{ alignSelf: 'flex-start', marginRight: 'var(--space-3)' }}>
        New Chat
      </Button>
      <Button variant="outline" onClick={handleClearChat} className="mt-4" style={{ alignSelf: 'flex-start' }} disabled={!isLoading && messages.length === 0}>
        Clear Chat
      </Button>
    </Card>
  );
};