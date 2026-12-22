import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import type { TicketMetrics } from '../types';

export const MetricsDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<TicketMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.getMetrics();
      setMetrics(response.metrics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  const renderVelocityChart = () => {
    if (!metrics || metrics.velocity.length === 0) {
      return <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>No velocity data available</div>;
    }

    const maxVelocity = Math.max(...metrics.velocity);
    const barHeight = 150;

    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1rem', height: '200px', paddingTop: '1rem' }}>
        {metrics.velocity.map((velocity, idx) => (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
            <div
              style={{
                width: '100%',
                maxWidth: '60px',
                height: `${maxVelocity > 0 ? (velocity / maxVelocity) * barHeight : 0}px`,
                background: 'linear-gradient(to top, #2563eb, #3b82f6)',
                borderRadius: '4px 4px 0 0',
                transition: 'height 0.3s ease',
                minHeight: velocity > 0 ? '4px' : '0',
              }}
            />
            <span style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>{velocity} pts</span>
            <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Sprint {idx + 1}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderBurndownChart = () => {
    if (!metrics || metrics.burndown.length === 0) {
      return <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>No burndown data available</div>;
    }

    const maxRemaining = Math.max(...metrics.burndown.map(b => b.remaining));
    const points = metrics.burndown.map((b, i) => ({
      x: (i / (metrics.burndown.length - 1)) * 100,
      y: 100 - (b.remaining / maxRemaining) * 100,
    }));

    const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    return (
      <div style={{ position: 'relative', height: '200px', paddingTop: '1rem' }}>
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="burndownGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={`M 0 100 ${path}`}
            stroke="transparent"
            strokeWidth="0"
            fill="url(#burndownGradient)"
          />
          <path
            d={path}
            stroke="#ef4444"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="3" fill="#ef4444" />
          ))}
        </svg>
        <div style={{ position: 'absolute', bottom: '0', left: '0', right: '0', display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#9ca3af' }}>
          <span>Start</span>
          <span>End</span>
        </div>
      </div>
    );
  };

  const renderCycleTimeChart = () => {
    if (!metrics || metrics.cycleTime.length === 0) {
      return <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>No cycle time data available</div>;
    }

    const sorted = [...metrics.cycleTime].sort((a, b) => a.days - b.days);
    const maxDays = Math.max(...sorted.map(c => c.days));
    const avgDays = sorted.reduce((sum, c) => sum + c.days, 0) / sorted.length;

    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', height: '200px', paddingTop: '1rem', overflowX: 'auto' }}>
        {sorted.map((cycle, _index) => (
          <div key={cycle.issueKey} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '40px' }}>
            <div
              style={{
                width: '30px',
                height: `${maxDays > 0 ? (cycle.days / maxDays) * 150 : 0}px`,
                background: cycle.days > avgDays ? '#ef4444' : '#10b981',
                borderRadius: '4px 4px 0 0',
                transition: 'height 0.3s ease',
                minHeight: cycle.days > 0 ? '4px' : '0',
              }}
              title={`${cycle.issueKey}: ${cycle.days} days`}
            />
            <span style={{ marginTop: '0.25rem', fontSize: '0.65rem', color: '#6b7280', writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
              {cycle.issueKey}
            </span>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return <div className="loading-container"><span className="loading"></span>Loading metrics...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  // TypeScript narrowing - metrics is guaranteed non-null here
  const m = metrics!;

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>Metrics Dashboard</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="card">
          <h4 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Throughput</h4>
          <p style={{ fontSize: '2rem', fontWeight: 700, color: '#1f2937', margin: 0 }}>{m.throughput || 0}</p>
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>Issues completed</p>
        </div>
        <div className="card">
          <h4 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Avg Velocity</h4>
          <p style={{ fontSize: '2rem', fontWeight: 700, color: '#1f2937', margin: 0 }}>
            {m.velocity.length > 0
              ? Math.round(m.velocity.reduce((a, b) => a + b, 0) / m.velocity.length)
              : 0}
          </p>
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>Story points/sprint</p>
        </div>
        <div className="card">
          <h4 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Avg Cycle Time</h4>
          <p style={{ fontSize: '2rem', fontWeight: 700, color: '#1f2937', margin: 0 }}>
            {m.cycleTime.length > 0
              ? (m.cycleTime.reduce((sum, c) => sum + c.days, 0) / m.cycleTime.length).toFixed(1)
              : 0}
          </p>
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>Days per issue</p>
        </div>
        <div className="card">
          <h4 style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Total Sprints</h4>
          <p style={{ fontSize: '2rem', fontWeight: 700, color: '#1f2937', margin: 0 }}>{m.velocity.length || 0}</p>
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>Completed sprints</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Velocity Chart</h3>
          <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>Story points completed per sprint</p>
          {renderVelocityChart()}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Sprint Burndown</h3>
          <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>Remaining story points over time</p>
          {renderBurndownChart()}
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Cycle Time Distribution</h3>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>Days to complete each issue (green = faster than average, red = slower)</p>
        {renderCycleTimeChart()}
        {m.cycleTime.length > 0 && (
          <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', fontSize: '0.875rem', color: '#6b7280' }}>
            <span>🟢 Faster than avg: {m.cycleTime.filter(c => c.days <= m.cycleTime.reduce((s, c) => s + c.days, 0) / m.cycleTime.length).length} issues</span>
            <span>🔴 Slower than avg: {m.cycleTime.filter(c => c.days > m.cycleTime.reduce((s, c) => s + c.days, 0) / m.cycleTime.length).length} issues</span>
          </div>
        )}
      </div>
    </div>
  );
};