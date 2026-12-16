import React, { useState, useEffect, useRef } from 'react';
import { apiService } from '../services/api';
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

    const userMessage: ChatMessage = { role: 'user', content: input };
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
            return [...prev, { role: 'assistant' as const, content: chunk.content }] as ChatMessage[];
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

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
        {isStreaming && (
          <div className="chat-message assistant">
            <span className="loading"></span>Thinking...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      {error && <div className="error">{error}</div>}
      
      <form onSubmit={handleSend} className="chat-input">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask a question..."
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || !input.trim()}>
          {isLoading ? <span className="loading"></span> : 'Send'}
        </button>
      </form>
      
      <button className="secondary" onClick={handleNewChat} style={{ marginTop: '1rem', alignSelf: 'flex-start' }}>
        New Chat
      </button>
    </div>
  );
};