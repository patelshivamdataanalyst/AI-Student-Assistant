import React, { useState } from 'react';
import { apiService } from '../services/api';
import type { SummarizeResponse } from '../types';

export const Summarize: React.FC = () => {
  const [text, setText] = useState('');
  const [maxLength, setMaxLength] = useState(500);
  const [style, setStyle] = useState<'concise' | 'detailed' | 'bullet-points'>('concise');
  const [result, setResult] = useState<SummarizeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await apiService.summarize({ text, maxLength, style });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Summarization failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setText('');
    setResult(null);
    setError(null);
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="text">Text to Summarize</label>
          <textarea
            id="text"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Paste your study notes, article, or any text you want summarized..."
            rows={10}
          />
          <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
            {text.length} characters
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label htmlFor="maxLength">Max Summary Length</label>
            <input
              id="maxLength"
              type="number"
              value={maxLength}
              onChange={e => setMaxLength(parseInt(e.target.value) || 500)}
              min="50"
              max="2000"
            />
          </div>

          <div className="form-group" style={{ flex: 1, minWidth: '200px' }}>
            <label htmlFor="style">Summary Style</label>
            <select id="style" value={style} onChange={e => setStyle(e.target.value as 'concise' | 'detailed' | 'bullet-points')}>
              <option value="concise">Concise (2-3 sentences)</option>
              <option value="detailed">Detailed</option>
              <option value="bullet-points">Bullet Points</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" disabled={isLoading || !text.trim()}>
            {isLoading ? <span className="loading"></span> : 'Summarize'}
          </button>
          <button type="button" className="secondary" onClick={handleClear} disabled={isLoading}>
            Clear
          </button>
        </div>
      </form>

      {error && <div className="error">{error}</div>}

      {result && (
        <div className="output">
          <h4 style={{ marginBottom: '1rem', color: '#374151' }}>Summary</h4>
          <div>{result.summary}</div>
          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb', fontSize: '0.875rem', color: '#6b7280' }}>
            Original: {result.originalLength} chars → Summary: {result.summaryLength} chars ({Math.round((1 - result.summaryLength / result.originalLength) * 100)}% reduction)
          </div>
        </div>
      )}
    </div>
  );
};