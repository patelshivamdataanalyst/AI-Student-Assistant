import React, { useState, useEffect } from 'react';
import { Chat } from './components/Chat';
import { Summarize } from './components/Summarize';
import { GenerateQuestions } from './components/GenerateQuestions';
import { Issues } from './components/Issues';
import { SprintBoard } from './components/SprintBoard';
import { MetricsDashboard } from './components/MetricsDashboard';
import { apiService } from './services/api';

type Tab = 'chat' | 'summarize' | 'questions' | 'issues' | 'sprints' | 'metrics';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<{ status: string; ai: string; provider: string; groqConfigured: boolean } | null>(null);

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

  return (
    <div className="app">
      <header>
        <h1>AI Student Assistant</h1>
        <nav>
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
            className={activeTab === 'issues' ? 'active' : ''}
            onClick={() => setActiveTab('issues')}
          >
            Issues
          </button>
          <button
            className={activeTab === 'sprints' ? 'active' : ''}
            onClick={() => setActiveTab('sprints')}
          >
            Sprints
          </button>
          <button
            className={activeTab === 'metrics' ? 'active' : ''}
            onClick={() => setActiveTab('metrics')}
          >
            Metrics
          </button>
        </nav>
      </header>

      <main>
        {aiStatus && (
          <div style={{ padding: '0.5rem 2rem', fontSize: '0.875rem', color: aiStatus.groqConfigured ? '#16a34a' : '#dc2626' }}>
            AI Status: {aiStatus.ai} | Provider: {aiStatus.provider} | Groq: {aiStatus.groqConfigured ? 'Configured' : 'Not Configured'}
          </div>
        )}

        <div className="page">
          {activeTab === 'chat' && (
            <Chat conversationId={conversationId} onConversationCreate={handleConversationCreate} />
          )}
          {activeTab === 'summarize' && <Summarize />}
          {activeTab === 'questions' && <GenerateQuestions />}
          {activeTab === 'issues' && <Issues />}
          {activeTab === 'sprints' && <SprintBoard />}
          {activeTab === 'metrics' && <MetricsDashboard />}
        </div>
      </main>
    </div>
  );
};

export default App;