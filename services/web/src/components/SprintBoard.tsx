import React, { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import type { Sprint, Issue, SprintTemplate, UserRole } from '../types';

const STATUS_COLUMNS: { id: Issue['status']; label: string }[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'ready', label: 'Ready' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'in_review', label: 'In Review' },
  { id: 'done', label: 'Done' },
];

export const SprintBoard: React.FC = () => {
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [selectedSprint, setSelectedSprint] = useState<Sprint | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateSprint, setShowCreateSprint] = useState(false);
  const [sprintTemplates, setSprintTemplates] = useState<SprintTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [userRole, setUserRole] = useState<UserRole>('employee');
  const [userId, setUserId] = useState<string>('current-user');

  const [sprintForm, setSprintForm] = useState({
    name: '',
    goal: '',
    startDate: '',
    endDate: '',
    capacity: '',
  });

  const loadSprintTemplates = async () => {
    try {
      const response = await apiService.getSprintTemplates();
      setSprintTemplates(response.templates);
    } catch (err) {
      console.error('Failed to load sprint templates:', err);
    }
  };

  const loadSprints = useCallback(async () => {
    try {
      const response = await apiService.getSprints();
      setSprints(response.sprints);
      if (response.sprints.length > 0 && !selectedSprint) {
        setSelectedSprint(response.sprints[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sprints');
    } finally {
      setLoading(false);
    }
  }, [selectedSprint]);

  const loadIssues = useCallback(async (sprintId: string) => {
    try {
      const response = await apiService.getIssues({ sprint: sprintId });
      setIssues(response.issues);
    } catch (err) {
      console.error('Failed to load sprint issues:', err);
    }
  }, []);

  useEffect(() => {
    loadSprintTemplates();
    loadSprints();
  }, [loadSprints]);

  useEffect(() => {
    if (selectedSprint) {
      loadIssues(selectedSprint.id);
    }
  }, [selectedSprint, loadIssues]);

  const handleSprintSelect = (sprint: Sprint) => {
    setSelectedSprint(sprint);
  };

  const handleCreateSprint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sprintForm.name || !sprintForm.goal || !sprintForm.startDate || !sprintForm.endDate) return;

    try {
      const response = await apiService.createSprint({
        name: sprintForm.name,
        goal: sprintForm.goal,
        startDate: sprintForm.startDate,
        endDate: sprintForm.endDate,
        capacity: sprintForm.capacity ? parseInt(sprintForm.capacity) : undefined,
      });
      setSprints(prev => [...prev, response.sprint]);
      setSelectedSprint(response.sprint);
      setShowCreateSprint(false);
      resetSprintForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create sprint');
    }
  };

  const resetSprintForm = () => {
    setSprintForm({ name: '', goal: '', startDate: '', endDate: '', capacity: '' });
    setSelectedTemplate('');
  };

  const handleTemplateSelect = (template: SprintTemplate) => {
    setSelectedTemplate(template.name);
    setSprintForm(prev => ({
      ...prev,
      name: template.name,
      goal: template.description,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + template.durationDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    }));
  };

  const handleDragStart = (e: React.DragEvent, issue: Issue) => {
    e.dataTransfer.setData('issueId', issue.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const canTransitionFromInReview = (issue: Issue, newStatus: Issue['status']): boolean => {
    if (issue.status === 'in_review') {
      const isAssignee = issue.assignee === userId;
      const isManagerOrOwner = userRole === 'manager' || userRole === 'owner';
      
      if (newStatus === 'in_progress') {
        // Allow assignee to move back to in_progress, or manager/owner
        return isAssignee || isManagerOrOwner;
      } else if (newStatus === 'done') {
        // Only manager/owner can move to done
        return isManagerOrOwner;
      }
    }
    return true;
  };

  const handleDrop = async (e: React.DragEvent, status: Issue['status']) => {
    e.preventDefault();
    const issueId = e.dataTransfer.getData('issueId');
    if (!issueId) return;

    // Find the issue to check its current status
    const issue = issues.find(i => i.id === issueId);
    if (issue && !canTransitionFromInReview(issue, status)) {
      if (status === 'in_progress') {
        setError('Only the assignee, managers, or owners can move issues from "In Review" back to "In Progress"');
      } else {
        setError('Only managers and owners can move issues from "In Review" to "Done"');
      }
      return;
    }

    try {
      await apiService.updateIssue(issueId, { status }, userRole, userId);
      setIssues(prev => prev.map(issue => issue.id === issueId ? { ...issue, status } : issue));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update issue');
    }
  };

  const getIssuesByStatus = (status: Issue['status']) => {
    return issues.filter(issue => issue.status === status);
  };

  const getStatusColor = (status: Issue['status']) => {
    const colors: Record<Issue['status'], string> = {
      backlog: '#6b7280',
      ready: '#3b82f6',
      in_progress: '#f59e0b',
      in_review: '#8b5cf6',
      done: '#10b981',
    };
    return colors[status];
  };

  const getSprintProgress = (sprint: Sprint) => {
    const sprintIssues = issues.filter(i => sprint.issues.includes(i.id));
    const doneIssues = sprintIssues.filter(i => i.status === 'done');
    const totalPoints = sprintIssues.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
    const donePoints = doneIssues.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
    return totalPoints > 0 ? Math.round((donePoints / totalPoints) * 100) : 0;
  };

  if (loading) {
    return <div className="loading-container"><span className="loading"></span>Loading sprints...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0 }}>Sprint Board</h2>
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
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <select
              value={selectedSprint?.id || ''}
              onChange={e => {
                const sprint = sprints.find(s => s.id === e.target.value);
                if (sprint) handleSprintSelect(sprint);
              }}
              style={{ minWidth: '250px' }}
            >
              {sprints.map(sprint => (
                <option key={sprint.id} value={sprint.id}>
                  {sprint.name} ({getSprintProgress(sprint)}%)
                </option>
              ))}
            </select>
            <button onClick={() => setShowCreateSprint(true)}>New Sprint</button>
          </div>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      {selectedSprint && (
        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h3 style={{ margin: 0 }}>{selectedSprint.name}</h3>
            <span style={{
              padding: '0.25rem 0.75rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 600,
              background: selectedSprint.status === 'active' ? '#dcfce7' : selectedSprint.status === 'completed' ? '#e5e7eb' : '#dbeafe',
              color: selectedSprint.status === 'active' ? '#166534' : selectedSprint.status === 'completed' ? '#374151' : '#1e40af'
            }}>
              {selectedSprint.status}
            </span>
          </div>
          <p style={{ margin: '0.5rem 0', color: '#4b5563' }}>{selectedSprint.goal}</p>
          <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
            <span>📅 {new Date(selectedSprint.startDate).toLocaleDateString()} - {new Date(selectedSprint.endDate).toLocaleDateString()}</span>
            <span>📊 {getSprintProgress(selectedSprint)}% complete</span>
            {selectedSprint.capacity && <span>👥 Capacity: {selectedSprint.capacity} pts</span>}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', minHeight: '500px' }}>
        {STATUS_COLUMNS.map(column => {
          const isInReviewColumn = column.id === 'in_review';
          const isRestricted = isInReviewColumn && userRole === 'employee';
          const restrictedText = isInReviewColumn && userRole === 'employee' ? 'Assignee or Manager+ only' : 'Manager+ only';
          const columnIssues = getIssuesByStatus(column.id);
          return (
            <div key={column.id} style={{ flex: '1 1 280px', minWidth: '280px', background: '#f9fafb', borderRadius: '8px', padding: '1rem', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: `2px solid ${getStatusColor(column.id)}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h4 style={{ margin: 0, color: getStatusColor(column.id) }}>{column.label}</h4>
                  {isRestricted && (
                    <span style={{ fontSize: '0.7rem', color: '#ef4444', background: '#fef2f2', padding: '0.125rem 0.375rem', borderRadius: '9999px' }}>
                      🔒 {restrictedText}
                    </span>
                  )}
                </div>
                <span style={{ background: `${getStatusColor(column.id)}20`, color: getStatusColor(column.id), padding: '0.125rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600 }}>
                  {columnIssues.length}
                </span>
              </div>
              <div
                onDragOver={handleDragOver}
                onDrop={e => handleDrop(e, column.id)}
                style={{ flex: 1, minHeight: '200px', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
              >
                {columnIssues.map(issue => {
                  const isAssignee = issue.assignee === userId;
                  const isLocked = issue.status === 'in_review' && userRole === 'employee' && !isAssignee;
                  return (
                    <div
                      key={issue.id}
                      draggable={!isLocked}
                      onDragStart={e => handleDragStart(e, issue)}
                      style={{
                        background: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '6px',
                        padding: '1rem',
                        cursor: isLocked ? 'not-allowed' : 'grab',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                        opacity: isLocked ? 0.7 : 1,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <strong style={{ fontSize: '0.875rem' }}>{issue.key}</strong>
                        <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                          {issue.storyPoints && (
                            <span style={{ fontSize: '0.75rem', color: '#6b7280', background: '#f3f4f6', padding: '0.125rem 0.375rem', borderRadius: '9999px' }}>
                              {issue.storyPoints} pts
                            </span>
                          )}
                          {isLocked && (
                            <span style={{ fontSize: '0.7rem', color: '#ef4444', background: '#fef2f2', padding: '0.125rem 0.375rem', borderRadius: '9999px' }}>
                              🔒 Locked (not assignee)
                            </span>
                          )}
                          {isAssignee && issue.status === 'in_review' && userRole === 'employee' && (
                            <span style={{ fontSize: '0.7rem', color: '#16a34a', background: '#f0fdf4', padding: '0.125rem 0.375rem', borderRadius: '9999px' }}>
                              ✓ Your ticket
                            </span>
                          )}
                        </div>
                      </div>
                      <p style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>{issue.title}</p>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.7rem' }}>
                        {issue.labels.slice(0, 3).map(label => (
                          <span key={label} style={{ background: '#e5e7eb', color: '#374151', padding: '0.125rem 0.375rem', borderRadius: '9999px' }}>
                            {label}
                          </span>
                        ))}
                      </div>
                      {issue.assignee && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                          👤 {issue.assignee}
                        </div>
                      )}
                    </div>
                  );
                })}
                {columnIssues.length === 0 && (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '0.875rem', border: '2px dashed #e5e7eb', borderRadius: '6px' }}>
                    Drop issues here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showCreateSprint && (
        <div className="modal-overlay" onClick={() => setShowCreateSprint(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <h3>Create New Sprint</h3>
            {sprintTemplates.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Or select a template:</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {sprintTemplates.map(template => (
                    <button
                      key={template.name}
                      type="button"
                      onClick={() => handleTemplateSelect(template)}
                      style={{
                        padding: '0.75rem',
                        border: `2px solid ${selectedTemplate === template.name ? '#2563eb' : '#d1d5db'}`,
                        borderRadius: '6px',
                        background: selectedTemplate === template.name ? '#eff6ff' : 'white',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <strong>{template.name}</strong>
                      <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
                        {template.description} ({template.durationDays} days)
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <form onSubmit={handleCreateSprint}>
              <div className="form-group">
                <label htmlFor="sprint-name">Sprint Name *</label>
                <input
                  id="sprint-name"
                  type="text"
                  value={sprintForm.name}
                  onChange={e => setSprintForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Sprint 1"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="sprint-goal">Sprint Goal *</label>
                <textarea
                  id="sprint-goal"
                  value={sprintForm.goal}
                  onChange={e => setSprintForm(prev => ({ ...prev, goal: e.target.value }))}
                  placeholder="What is the main objective of this sprint?"
                  rows={3}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label htmlFor="sprint-start">Start Date *</label>
                  <input
                    id="sprint-start"
                    type="date"
                    value={sprintForm.startDate}
                    onChange={e => setSprintForm(prev => ({ ...prev, startDate: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label htmlFor="sprint-end">End Date *</label>
                  <input
                    id="sprint-end"
                    type="date"
                    value={sprintForm.endDate}
                    onChange={e => setSprintForm(prev => ({ ...prev, endDate: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="sprint-capacity">Team Capacity (story points)</label>
                <input
                  id="sprint-capacity"
                  type="number"
                  value={sprintForm.capacity}
                  onChange={e => setSprintForm(prev => ({ ...prev, capacity: e.target.value }))}
                  placeholder="Optional"
                  min="0"
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit">Create Sprint</button>
                <button type="button" className="secondary" onClick={() => { setShowCreateSprint(false); resetSprintForm(); }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};