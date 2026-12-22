import React, { useState } from 'react';
import { apiService } from '../services/api';
import { Button, Input, Textarea, Select, Card, Badge, RadioGroup } from '@asa/ui';
import type { GenerateQuestionsResponse, Question } from '../types';

export const GenerateQuestions: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(5);
  const [notes, setNotes] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [result, setResult] = useState<GenerateQuestionsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [showExplanations, setShowExplanations] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setUserAnswers({});
    setShowExplanations(false);

    try {
      const response = await apiService.generateQuestions({ topic, count, notes, difficulty });
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Question generation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (questionIndex: number, answerIndex: number) => {
    setUserAnswers(prev => ({ ...prev, [questionIndex]: answerIndex }));
  };

  const handleCheckAnswers = () => {
    setShowExplanations(true);
  };

  const getScore = () => {
    if (!result) return { correct: 0, total: 0 };
    let correct = 0;
    result.questions.forEach((q, i) => {
      if (userAnswers[i] === q.correctAnswer) correct++;
    });
    return { correct, total: result.questions.length };
  };

  return (
    <Card className="p-6" variant="outlined">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        <div>
          <Input
            label="Topic"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="e.g., Photosynthesis, Newton's Laws, World War II"
            fullWidth
            style={{ fontSize: 'var(--font-size-lg)' }}
          />
        </div>

        <div>
          <Textarea
            label="Optional: Reference Notes"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Paste any notes or context to help generate better questions..."
            rows={4}
            fullWidth
          />
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '150px' }}>
            <Input
              label="Number of Questions"
              type="number"
              value={count}
              onChange={e => setCount(Math.min(20, Math.max(1, parseInt(e.target.value) || 5)))}
              min={1}
              max={20}
              fullWidth
            />
          </div>

          <div style={{ flex: 1, minWidth: '150px' }}>
            <Select
              label="Difficulty"
              value={difficulty}
              onChange={e => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
              options={[
                { value: 'easy', label: 'Easy' },
                { value: 'medium', label: 'Medium' },
                { value: 'hard', label: 'Hard' },
              ]}
              fullWidth
            />
          </div>
        </div>

        <Button type="submit" disabled={isLoading || !topic.trim()} variant="primary" loading={isLoading} style={{ width: '100%' }}>
          Generate Questions
        </Button>
      </form>

      {error && (
        <div style={{ padding: 'var(--space-3)', backgroundColor: 'var(--color-error-50)', border: '1px solid var(--color-error-200)', borderRadius: 'var(--radius-lg)', color: 'var(--color-error-700)', marginBottom: 'var(--space-4)' }}>
          {error}
        </div>
      )}

      {result && (
        <div style={{ marginTop: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)', padding: 'var(--space-4)', backgroundColor: 'var(--color-primary-50)', borderRadius: 'var(--radius-lg)' }}>
            <h3 style={{ margin: 0, color: 'var(--color-primary-800)' }}>{result.topic}</h3>
            <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
              {showExplanations ? (
                <>
                  <Badge variant="info">Score: {getScore().correct}/{getScore().total}</Badge>
                  <Button variant="ghost" size="sm" onClick={() => setShowExplanations(false)}>
                    Hide Explanations
                  </Button>
                </>
              ) : (
                <Button variant="secondary" size="sm" onClick={handleCheckAnswers} disabled={Object.keys(userAnswers).length === 0}>
                  Check Answers
                </Button>
              )}
            </div>
          </div>

          {result.questions.map((q: Question, i: number) => {
            const userAnswer = userAnswers[i];
            const isCorrect = userAnswer === q.correctAnswer;
            const showResult = showExplanations;

            return (
              <Card key={i} variant="outlined" padding="md" style={{ marginBottom: 'var(--space-4)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
                  <h4 style={{ margin: 0 }}>Question {i + 1}</h4>
                  <Badge variant={q.difficulty === 'easy' ? 'success' : q.difficulty === 'medium' ? 'warning' : 'error'} size="sm">
                    {q.difficulty}
                  </Badge>
                </div>
                <p style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--font-size-lg)', lineHeight: 'var(--line-height-relaxed)' }}>{q.question}</p>

                <RadioGroup
                  name={`question-${i}`}
                  value={userAnswer !== undefined ? String(userAnswer) : ''}
                  onChange={showResult ? () => {} : (val) => handleAnswer(i, parseInt(val))}
                  options={q.options.map((opt, idx) => ({ value: String(idx), label: opt }))}
                  orientation="vertical"
                  className="space-y-2"
                />

                {showResult && (
                  <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3)', backgroundColor: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                      <Badge variant={isCorrect ? 'success' : 'error'} size="sm">
                        {isCorrect ? 'Correct' : 'Incorrect'}
                      </Badge>
                      <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                        Correct answer: {String.fromCharCode(65 + q.correctAnswer)}) {q.options[q.correctAnswer]}
                      </span>
                    </div>
                    <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </Card>
  );
};