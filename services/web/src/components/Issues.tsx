import React, { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import type { Issue, IssueType, IssueStatus, IssuePriority, CreateIssueRequest, IssueTemplate, UserRole } from '../types';

type IssueFilter = {
  status?: string;
  type?: string;
  priority?: string;
  assignee?: string;
};

// Form state uses strings for multi-value fields
interface IssueFormData {
  title: string;
  description: string;
  type: IssueType;
  status?: IssueStatus;
  priority?: IssuePriority;
  storyPoints?: number;
  assignee: string;
  labels: string;
  components: string;
  sprint: string;
  dueDate?: string;
}

export const Issues: React.FC = () => {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<IssueFilter>({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [templates, setTemplates] = useState<IssueTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<IssueType>('task');
  const [userRole, setUserRole] = useState<UserRole>('employee');
  const [userId, setUserId] = useState<string>('current-user');

  const [formData, setFormData] = useState<IssueFormData>({
    title: '',
    description: '',
    type: 'task',
    priority: 'medium',
    storyPoints: undefined,
    assignee: '',
    labels: '',
    components: '',
    sprint: '',
    dueDate: '',
  });

  const loadTemplates = async () => {
    try {
      const response = await apiService.getTemplates();
      setTemplates(response.templates);
    } catch (err) {
      console.error('Failed to load templates:', err);
    }
  };

  const loadIssues = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.getIssues(filters);
      setIssues(response.issues);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load issues');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTemplates();
    loadIssues();
  }, [loadIssues]);

  const handleFilterChange = (key: keyof IssueFilter, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value || undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    try {
      const createRequest: CreateIssueRequest = {
        ...formData,
        labels: formData.labels ? formData.labels.split(',').map(l => l.trim()).filter(Boolean) : [],
        components: formData.components ? formData.components.split(',').map(c => c.trim()).filter(Boolean) : [],
        sprint: formData.sprint || undefined,
        dueDate: formData.dueDate || undefined,
      };
      
      const response = await apiService.createIssue(createRequest);
      setIssues(prev => [response.issue, ...prev]);
      setShowCreateModal(false);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create issue');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      type: 'task',
      priority: 'medium',
      storyPoints: undefined,
      assignee: '',
      labels: '',
      components: '',
      sprint: '',
      dueDate: '',
    });
    setSelectedTemplate('task');
  };

  const handleTemplateSelect = (type: IssueType) => {
    const template = templates.find(t => t.type === type);
    if (template) {
      setSelectedTemplate(type);
      setFormData(prev => ({
        ...prev,
        type: template.type,
        priority: template.defaultFields.priority || 'medium',
        labels: template.defaultFields.labels?.join(', ') || '',
      }));
    }
  };

  const getStatusColor = (status: IssueStatus) => {
    const colors: Record<IssueStatus, string> = {
      backlog: '#6b7280',
      ready: '#3b82f6',
      in_progress: '#f59e0b',
      in_review: '#8b5cf6',
      done: '#10b981',
    };
    return colors[status];
  };

  const getPriorityColor = (priority: IssuePriority) => {
    const colors: Record<IssuePriority, string> = {
      low: '#6b7280',
      medium: '#3b82f6',
      high: '#f59e0b',
      critical: '#ef4444',
    };
    return colors[priority];
  };

  const getTypeIcon = (type: IssueType) => {
    const icons: Record<IssueType, string> = {
      bug: '🐛',
      feature: '✨',
      task: '📋',
      epic: '🏔️',
      spike: '🔍',
      documentation: '📚',
    };
    return icons[type];
  };

  if (loading) {
    return <div className="loading-container"><span className="loading"></span>Loading issues...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0 }}>Issues</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', background: '#f3f4f6', borderRadius: '6px' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Role:</label>
            <select
              value={userRole}
              onChange={e => setUserRole(e.target.value as UserRole)}
              style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid #d1d5db' }}
            >
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="owner">Owner</option>
            </select>
            <label style={{ fontSize: '0.875rem', fontWeight: 500, marginLeft: '1rem' }}>User ID:</label>
            <select
              value={userId}
              onChange={e => setUserId(e.target.value)}
              style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid #d1d5db', minWidth: '150px' }}
            >
              <option value="current-user">Current User</option>
              <option value="dev-1">dev-1</option>
              <option value="dev-2">dev-2</option>
              <option value="dev-team">dev-team</option>
              <option value="architect">architect</option>
              <option value="tech-writer">tech-writer</option>
            </select>
            {userRole === 'employee' && (
              <span style={{ fontSize: '0.75rem', color: '#ef4444', background: '#fef2f2', padding: '0.125rem 0.375rem', borderRadius: '9999px' }}>
                Assignee can move to In Progress
              </span>
            )}
          </div>
          <button onClick={() => setShowCreateModal(true)}>Create Issue</button>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <select value={filters.status || ''} onChange={e => handleFilterChange('status', e.target.value)} style={{ minWidth: '150px' }}>
          <option value="">All Statuses</option>
          <option value="backlog">Backlog</option>
          <option value="ready">Ready</option>
          <option value="in_progress">In Progress</option>
          <option value="in_review">In Review</option>
          <option value="done">Done</option>
        </select>
        <select value={filters.type || ''} onChange={e => handleFilterChange('type', e.target.value)} style={{ minWidth: '150px' }}>
          <option value="">All Types</option>
          <option value="bug">Bug</option>
          <option value="feature">Feature</option>
          <option value="task">Task</option>
          <option value="epic">Epic</option>
          <option value="spike">Spike</option>
          <option value="documentation">Documentation</option>
        </select>
        <select value={filters.priority || ''} onChange={e => handleFilterChange('priority', e.target.value)} style={{ minWidth: '150px' }}>
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        <input
          type="text"
          placeholder="Filter by assignee..."
          value={filters.assignee || ''}
          onChange={e => handleFilterChange('assignee', e.target.value)}
          style={{ minWidth: '200px', flex: 1 }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1rem' }}>
        {issues.map(issue => (
          <div key={issue.id} className="card" style={{ borderLeft: `4px solid ${getStatusColor(issue.status)}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>{getTypeIcon(issue.type)}</span>
                <strong>{issue.key}</strong>
              </div>
              <span style={{ fontSize: '0.75rem', padding: '0.125rem 0.5rem', borderRadius: '9999px', background: `${getStatusColor(issue.status)}20`, color: getStatusColor(issue.status) }}>
                {issue.status.replace('_', ' ')}
              </span>
            </div>
            <h4 style={{ margin: '0.5rem 0', fontSize: '1rem' }}>{issue.title}</h4>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
              <span style={{ padding: '0.125rem 0.5rem', borderRadius: '9999px', background: `${getPriorityColor(issue.priority)}20`, color: getPriorityColor(issue.priority) }}>
                {issue.priority}
              </span>
              {issue.storyPoints && <span style={{ color: '#6b7280' }}>📊 {issue.storyPoints} pts</span>}
              {issue.assignee && <span style={{ color: '#6b7280' }}>👤 {issue.assignee}</span>}
            </div>
            {issue.labels.length > 0 && (
              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                {issue.labels.map(label => (
                  <span key={label} style={{ fontSize: '0.75rem', padding: '0.125rem 0.375rem', borderRadius: '9999px', background: '#e5e7eb', color: '#374151' }}>
                    {label}
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid #e5e7eb', fontSize: '0.75rem', color: '#6b7280' }}>
              <span>Created: {new Date(issue.createdAt).toLocaleDateString()}</span>
              <button onClick={() => window.open(`/issues/${issue.id}`, '_blank')} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', padding: 0 }}>View Details</button>
            </div>
          </div>
        ))}
      </div>

      {issues.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
          No issues found. Create your first issue!
        </div>
      )}

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Create New Issue</h3>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Select Template:</label>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {templates.map(template => (
                  <button
                    key={template.type}
                    type="button"
                    onClick={() => handleTemplateSelect(template.type)}
                    style={{
                      padding: '0.5rem 1rem',
                      border: `2px solid ${selectedTemplate === template.type ? '#2563eb' : '#d1d5db'}`,
                      borderRadius: '6px',
                      background: selectedTemplate === template.type ? '#eff6ff' : 'white',
                      color: selectedTemplate === template.type ? '#2563eb' : '#374151',
                      cursor: 'pointer',
                    }}
                  >
                    {template.name}
                  </button>
                ))}
              </div>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="issue-title">Title *</label>
                <input
                  id="issue-title"
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter issue title"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="issue-description">Description</label>
                <textarea
                  id="issue-description"
                  value={formData.description}
                  onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the issue..."
                  rows={4}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div className="form-group" style={{ flex: 1, minWidth: '150px' }}>
                  <label htmlFor="issue-priority">Priority</label>
                  <select
                    id="issue-priority"
                    value={formData.priority}
                    onChange={e => setFormData(prev => ({ ...prev, priority: e.target.value as IssuePriority }))}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1, minWidth: '150px' }}>
                  <label htmlFor="issue-story-points">Story Points</label>
                  <input
                    id="issue-story-points"
                    type="number"
                    value={formData.storyPoints || ''}
                    onChange={e => setFormData(prev => ({ ...prev, storyPoints: e.target.value ? parseInt(e.target.value) : undefined }))}
                    min="0"
                    placeholder="Optional"
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="issue-assignee">Assignee</label>
                <input
                  id="issue-assignee"
                  type="text"
                  value={formData.assignee}
                  onChange={e => setFormData(prev => ({ ...prev, assignee: e.target.value }))}
                  placeholder="Assignee name"
                />
              </div>
              <div className="form-group">
                <label htmlFor="issue-labels">Labels (comma-separated)</label>
                <input
                  id="issue-labels"
                  type="text"
                  value={formData.labels}
                  onChange={e => setFormData(prev => ({ ...prev, labels: e.target.value }))}
                  placeholder="bug, frontend, urgent"
                />
              </div>
              <div className="form-group">
                <label htmlFor="issue-components">Components (comma-separated)</label>
                <input
                  id="issue-components"
                  type="text"
                  value={formData.components}
                  onChange={e => setFormData(prev => ({ ...prev, components: e.target.value }))}
                  placeholder="frontend, backend, api"
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" disabled={!formData.title.trim()}>Create Issue</button>
                <button type="button" className="secondary" onClick={() => { setShowCreateModal(false); resetForm(); }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};