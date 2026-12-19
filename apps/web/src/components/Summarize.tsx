import React, { useState } from 'react';
import { apiService } from '../services/api';
import { Button, Textarea, Input, Select, Card, Badge } from '@asa/ui';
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

  const reduction = result ? Math.round((1 - result.summaryLength / result.originalLength) * 100) : 0;

  return (
    <Card className="p-6" variant="outlined">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div>
          <Textarea
            label="Text to Summarize"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Paste your study notes, article, or any text you want summarized..."
            rows={10}
            fullWidth
            hint={`${text.length} characters`}
          />
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <Input
              label="Max Summary Length"
              type="number"
              value={maxLength}
              onChange={e => setMaxLength(parseInt(e.target.value) || 500)}
              min={50}
              max={2000}
              fullWidth
            />
          </div>

          <div style={{ flex: 1, minWidth: '200px' }}>
            <Select
              label="Summary Style"
              value={style}
              onChange={e => setStyle(e.target.value as 'concise' | 'detailed' | 'bullet-points')}
              options={[
                { value: 'concise', label: 'Concise (2-3 sentences)' },
                { value: 'detailed', label: 'Detailed' },
                { value: 'bullet-points', label: 'Bullet Points' },
              ]}
              fullWidth
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <Button type="submit" disabled={isLoading || !text.trim()} variant="primary" loading={isLoading} style={{ flex: 1 }}>
            Summarize
          </Button>
          <Button type="button" variant="secondary" onClick={handleClear} disabled={isLoading} style={{ flex: 1 }}>
            Clear
          </Button>
        </div>
      </form>

      {error && (
        <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--color-error-50)', border: '1px solid var(--color-error-200)', borderRadius: 'var(--radius-lg)', color: 'var(--color-error-700)' }}>
          {error}
        </div>
      )}

      {result && (
        <div style={{ marginTop: 'var(--space-6)', paddingTop: 'var(--space-6)', borderTop: '1px solid var(--color-border-primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-4)' }}>
            <h4 style={{ margin: 0, color: 'var(--color-text-primary)' }}>Summary</h4>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <Badge variant="info" size="sm">Original: {result.originalLength} chars</Badge>
              <Badge variant="secondary" size="sm">Summary: {result.summaryLength} chars</Badge>
              <Badge variant="success" size="sm">{reduction}% reduction</Badge>
            </div>
          </div>
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 'var(--line-height-relaxed)' }}>{result.summary}</div>
        </div>
      )}
    </Card>
  );
};