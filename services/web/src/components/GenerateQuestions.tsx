import React, { useState } from 'react';
import { apiService } from '../services/api';
import type { GenerateQuestionsResponse } from '../types';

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
    <div>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="topic">Topic</label>
          <input
            id="topic"
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            placeholder="e.g., Photosynthesis, Newton's Laws, World War II"
            style={{ fontSize: '1.1rem' }}
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes">Optional: Reference Notes</label>
          <textarea
            id="notes"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Paste any notes or context to help generate better questions..."
            rows={4}
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <div className="form-group" style={{ flex: 1, minWidth: '150px' }}>
            <label htmlFor="count">Number of Questions</label>
            <input
              id="count"
              type="number"
              value={count}
              onChange={e => setCount(Math.min(20, Math.max(1, parseInt(e.target.value) || 5)))}
              min="1"
              max="20"
            />
          </div>

          <div className="form-group" style={{ flex: 1, minWidth: '150px' }}>
            <label htmlFor="difficulty">Difficulty</label>
            <select id="difficulty" value={difficulty} onChange={e => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" disabled={isLoading || !topic.trim()}>
            {isLoading ? <span className="loading"></span> : 'Generate Questions'}
          </button>
        </div>
      </form>

      {error && <div className="error">{error}</div>}

      {result && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', padding: '1rem', background: '#f0f9ff', borderRadius: '8px' }}>
            <h3 style={{ margin: 0 }}>{result.topic}</h3>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              {showExplanations ? (
                <>
                  <span style={{ fontWeight: 600 }}>
                    Score: {getScore().correct}/{getScore().total}
                  </span>
                  <button className="secondary" onClick={() => setShowExplanations(false)}>Hide Explanations</button>
                </>
              ) : (
                <button className="secondary" onClick={handleCheckAnswers} disabled={Object.keys(userAnswers).length === 0}>
                  Check Answers
                </button>
              )}
            </div>
          </div>

          {result.questions.map((q, i) => (
            <div key={i} className="question-card">
              <h4>Question {i + 1}</h4>
              <p style={{ marginBottom: '1rem', fontSize: '1.05rem' }}>{q.question}</p>
              
              <div className="question-options">
                {q.options.map((option, optIdx) => {
                  const isSelected = userAnswers[i] === optIdx;
                  const isCorrect = optIdx === q.correctAnswer;
                  const showResult = showExplanations;
                  
                  let className = 'question-option';
                  if (showResult) {
                    if (isCorrect) className += ' correct';
                    else if (isSelected) className += ' incorrect';
                  } else if (isSelected) {
                    className += ' selected';
                  }
                  
                  return (
                    <div
                      key={optIdx}
                      className={className}
                      onClick={() => !showResult && handleAnswer(i, optIdx)}
                    >
                      <span style={{ 
                        width: '24px', 
                        height: '24px', 
                        border: '2px solid #d1d5db', 
                        borderRadius: '50%', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        fontWeight: 600,
                        color: showResult && isCorrect ? '#16a34a' : showResult && isSelected && !isCorrect ? '#dc2626' : '#374151',
                        background: showResult && isCorrect ? '#dcfce7' : showResult && isSelected && !isCorrect ? '#fecaca' : 'transparent'
                      }}>
                        {showResult && isCorrect ? '✓' : showResult && isSelected && !isCorrect ? '✗' : String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{option}</span>
                    </div>
                  );
                })}
              </div>

              {showExplanations && (
                <div className="question-explanation">
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};