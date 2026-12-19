import React, { useState, useEffect } from 'react';
import { Chat } from './components/Chat';
import { Summarize } from './components/Summarize';
import { GenerateQuestions } from './components/GenerateQuestions';
import { DesignSystem } from '@asa/ui';
import { apiService } from './services/api';
import type { HealthCheckResponse } from '@asa/types';
import '@asa/ui/styles/design-system.css';

type Tab = 'chat' | 'summarize' | 'questions' | 'design-system';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<HealthCheckResponse | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const handleConversationCreate = (id: string) => {
    setConversationId(id);
  };

  const checkHealth = async () => {
    try {
      const status = await apiService.healthCheck();
      setAiStatus(status);
    } catch {
      setAiStatus({ status: 'error', ai: 'disabled', provider: 'none', groqConfigured: false });
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="app" data-theme={theme}>
      <header className="header">
        <div className="header-left">
          <h1>AI Student Assistant</h1>
        </div>
        <nav className="nav">
          <button
            className={activeTab === 'chat' ? 'active' : ''}
            onClick={() => setActiveTab('chat')}
          >
            Chat
          </button>
          <button
            className={activeTab === 'summarize' ? 'active' : ''}
            onClick={() => setActiveTab('summarize')}
          >
            Summarize
          </button>
          <button
            className={activeTab === 'questions' ? 'active' : ''}
            onClick={() => setActiveTab('questions')}
          >
            Questions
          </button>
          <button
            className={activeTab === 'design-system' ? 'active' : ''}
            onClick={() => setActiveTab('design-system')}
          >
            Design System
          </button>
        </nav>
        <div className="header-right">
          <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      <main className="main">
        {aiStatus && (
          <div className="ai-status" style={{ color: aiStatus.groqConfigured ? 'var(--color-success-600)' : 'var(--color-error-600)' }}>
            AI Status: {aiStatus.ai} | Provider: {aiStatus.provider} | Groq: {aiStatus.groqConfigured ? 'Configured' : 'Not Configured'}
            {aiStatus.database && ` | Database: ${aiStatus.database}`}
          </div>
        )}

        <div className="page">
          {activeTab === 'chat' && (
            <Chat conversationId={conversationId} onConversationCreate={handleConversationCreate} />
          )}
          {activeTab === 'summarize' && <Summarize />}
          {activeTab === 'questions' && <GenerateQuestions />}
          {activeTab === 'design-system' && <DesignSystem />}
        </div>
      </main>
    </div>
  );
};

export default App;