import { v4 as uuidv4 } from 'uuid';
import {
  Issue,
  IssueType,
  IssueStatus,
  IssueTemplate,
  Sprint,
  SprintTemplate,
  TicketMetrics,
  CreateIssueRequest,
  UpdateIssueRequest,
  UserRole,
} from '../types';

class IssueService {
  private issues = new Map<string, Issue>();
  private sprints = new Map<string, Sprint>();
  private issueCounter = 0;

  private templates: IssueTemplate[] = [
    {
      type: 'bug',
      name: 'Bug Report',
      description: 'Report a bug or unexpected behavior',
      defaultFields: {
        type: 'bug',
        priority: 'high',
        labels: ['bug'],
        status: 'backlog',
      },
    },
    {
      type: 'feature',
      name: 'Feature Request',
      description: 'Request a new feature or enhancement',
      defaultFields: {
        type: 'feature',
        priority: 'medium',
        labels: ['feature'],
        status: 'backlog',
      },
    },
    {
      type: 'task',
      name: 'Task',
      description: 'General task or work item',
      defaultFields: {
        type: 'task',
        priority: 'medium',
        labels: [],
        status: 'backlog',
      },
    },
    {
      type: 'epic',
      name: 'Epic',
      description: 'Large body of work that can be broken down',
      defaultFields: {
        type: 'epic',
        priority: 'high',
        labels: ['epic'],
        status: 'backlog',
      },
    },
    {
      type: 'spike',
      name: 'Spike',
      description: 'Research or investigation task',
      defaultFields: {
        type: 'spike',
        priority: 'medium',
        labels: ['spike'],
        status: 'backlog',
      },
    },
    {
      type: 'documentation',
      name: 'Documentation',
      description: 'Documentation creation or update',
      defaultFields: {
        type: 'documentation',
        priority: 'low',
        labels: ['documentation'],
        status: 'backlog',
      },
    },
  ];

  private sprintTemplates: SprintTemplate[] = [
    {
      name: 'Standard Sprint',
      description: 'Standard 2-week sprint with planning, review, and retro',
      durationDays: 14,
      defaultIssues: [
        {
          type: 'task',
          title: 'Sprint Planning',
          description: 'Plan sprint backlog and capacity',
          priority: 'high',
          labels: ['ceremony', 'planning'],
          storyPoints: 0,
        },
        {
          type: 'task',
          title: 'Sprint Review',
          description: 'Review completed work with stakeholders',
          priority: 'high',
          labels: ['ceremony', 'review'],
          storyPoints: 0,
        },
        {
          type: 'task',
          title: 'Sprint Retrospective',
          description: 'Team reflection and improvement planning',
          priority: 'medium',
          labels: ['ceremony', 'retro'],
          storyPoints: 0,
        },
      ],
    },
    {
      name: 'Bug Fix Sprint',
      description: 'Focused sprint for addressing critical bugs',
      durationDays: 7,
      defaultIssues: [
        {
          type: 'task',
          title: 'Triage Critical Bugs',
          description: 'Review and prioritize incoming bugs',
          priority: 'critical',
          labels: ['triage', 'bug'],
          storyPoints: 2,
        },
        {
          type: 'task',
          title: 'Sprint Review',
          description: 'Review bug fixes with stakeholders',
          priority: 'high',
          labels: ['ceremony', 'review'],
          storyPoints: 0,
        },
      ],
    },
  ];

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample issues
    const sampleIssues: Partial<Issue>[] = [
      {
        title: 'Set up project repository and CI/CD',
        description: 'Initialize Git repository, configure CI/CD pipeline',
        type: 'task',
        status: 'done',
        priority: 'high',
        storyPoints: 3,
        labels: ['setup', 'ci-cd'],
        components: ['infrastructure'],
        assignee: 'dev-team',
      },
      {
        title: 'Implement user authentication',
        description: 'Add login/register with JWT tokens',
        type: 'feature',
        status: 'in_progress',
        priority: 'high',
        storyPoints: 8,
        labels: ['auth', 'security'],
        components: ['backend', 'frontend'],
        assignee: 'dev-team',
      },
      {
        title: 'Fix memory leak in data processing',
        description: 'Investigate and fix memory leak when processing large datasets',
        type: 'bug',
        status: 'in_review',
        priority: 'critical',
        storyPoints: 5,
        labels: ['bug', 'performance'],
        components: ['backend'],
        assignee: 'dev-team',
      },
      {
        title: 'Design system architecture',
        description: 'Create high-level architecture diagram and documentation',
        type: 'epic',
        status: 'ready',
        priority: 'high',
        storyPoints: 13,
        labels: ['architecture', 'design'],
        components: ['documentation'],
        assignee: 'architect',
      },
      {
        title: 'Research new state management library',
        description: 'Evaluate Redux vs Zustand vs Jotai for state management',
        type: 'spike',
        status: 'backlog',
        priority: 'medium',
        storyPoints: 3,
        labels: ['research', 'frontend'],
        components: ['frontend'],
        assignee: 'dev-team',
      },
      {
        title: 'Update API documentation',
        description: 'Update OpenAPI specs for new endpoints',
        type: 'documentation',
        status: 'backlog',
        priority: 'low',
        storyPoints: 2,
        labels: ['docs', 'api'],
        components: ['documentation'],
        assignee: 'tech-writer',
      },
    ];

    sampleIssues.forEach((issue, index) => {
      this.createIssue({
        ...issue,
        title: issue.title!,
        type: issue.type!,
      } as CreateIssueRequest, `user-${index + 1}`);
    });

    // Create sample sprint
    this.createSprint({
      name: 'Sprint 1',
      goal: 'Establish core infrastructure and authentication',
      startDate: new Date('2026-12-16'),
      endDate: new Date('2026-12-29'),
    });
  }

  getTemplates(): IssueTemplate[] {
    return this.templates;
  }

  getSprintTemplates(): SprintTemplate[] {
    return this.sprintTemplates;
  }

  createIssue(request: CreateIssueRequest, reporter: string): Issue {
    this.issueCounter++;
    const now = new Date();
    const projectKey = 'ASA';
    const key = `${projectKey}-${this.issueCounter}`;

    // Generate branch name based on type and key
    const typePrefix = this.getTypePrefix(request.type);
    const branchName = `${typePrefix}/${key.toLowerCase()}-${this.slugify(request.title)}`;

    const issue: Issue = {
      id: uuidv4(),
      key,
      title: request.title,
      description: request.description || '',
      type: request.type,
      status: request.status || 'backlog',
      priority: request.priority || 'medium',
      storyPoints: request.storyPoints,
      assignee: request.assignee,
      reporter,
      labels: request.labels || [],
      components: request.components || [],
      sprint: request.sprint,
      createdAt: now,
      updatedAt: now,
      dueDate: request.dueDate,
      linkedPRs: [],
      branchName,
    };

    this.issues.set(issue.id, issue);
    return issue;
  }

  private getTypePrefix(type: IssueType): string {
    const prefixes: Record<IssueType, string> = {
      bug: 'fix',
      feature: 'feat',
      task: 'task',
      epic: 'epic',
      spike: 'spike',
      documentation: 'docs',
    };
    return prefixes[type];
  }

  private slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .substring(0, 50);
  }

  getIssue(id: string): Issue | undefined {
    return this.issues.get(id);
  }

  getIssueByKey(key: string): Issue | undefined {
    for (const issue of this.issues.values()) {
      if (issue.key === key) return issue;
    }
    return undefined;
  }

  getAllIssues(): Issue[] {
    return Array.from(this.issues.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getIssuesBySprint(sprintId: string): Issue[] {
    return this.getAllIssues().filter(issue => issue.sprint === sprintId);
  }

  getIssuesByStatus(status: IssueStatus): Issue[] {
    return this.getAllIssues().filter(issue => issue.status === status);
  }

  getIssuesByAssignee(assignee: string): Issue[] {
    return this.getAllIssues().filter(issue => issue.assignee === assignee);
  }

  updateIssue(id: string, request: UpdateIssueRequest): Issue | undefined {
    const issue = this.issues.get(id);
    if (!issue) return undefined;

    const updated: Issue = {
      ...issue,
      ...request,
      id: issue.id,
      key: issue.key,
      createdAt: issue.createdAt,
      updatedAt: new Date(),
    };

    this.issues.set(id, updated);
    return updated;
  }

  transitionIssue(id: string, status: IssueStatus, role: UserRole = 'employee', userId?: string): Issue | undefined {
    const issue = this.issues.get(id);
    if (!issue) return undefined;

    // Check if transitioning from in_review requires manager/owner role
    if (issue.status === 'in_review') {
      const isAssignee = userId && issue.assignee === userId;
      const isManagerOrOwner = role === 'manager' || role === 'owner';
      
      if (status === 'in_progress') {
        // Allow assignee to move back to in_progress, or manager/owner
        if (!isAssignee && !isManagerOrOwner) {
          throw new Error('FORBIDDEN: Only the assignee, managers, or owners can move issues from "in_review" back to "in_progress"');
        }
      } else if (status === 'done') {
        // Only manager/owner can move to done
        if (!isManagerOrOwner) {
          throw new Error('FORBIDDEN: Only managers and owners can move issues from "in_review" to "done"');
        }
      }
    }

    return this.updateIssue(id, { status });
  }

  linkPR(issueId: string, prUrl: string): Issue | undefined {
    const issue = this.issues.get(issueId);
    if (!issue) return undefined;

    if (!issue.linkedPRs.includes(prUrl)) {
      issue.linkedPRs.push(prUrl);
      issue.updatedAt = new Date();
      this.issues.set(issueId, issue);
    }
    return issue;
  }

  deleteIssue(id: string): boolean {
    return this.issues.delete(id);
  }

  // Sprint methods
  createSprint(data: { name: string; goal: string; startDate: Date; endDate: Date; capacity?: number }): Sprint {
    const sprint: Sprint = {
      id: uuidv4(),
      name: data.name,
      goal: data.goal,
      startDate: data.startDate,
      endDate: data.endDate,
      status: 'planned',
      issues: [],
      capacity: data.capacity,
    };
    this.sprints.set(sprint.id, sprint);
    return sprint;
  }

  getSprint(id: string): Sprint | undefined {
    return this.sprints.get(id);
  }

  getAllSprints(): Sprint[] {
    return Array.from(this.sprints.values()).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  }

  updateSprint(id: string, data: Partial<Sprint>): Sprint | undefined {
    const sprint = this.sprints.get(id);
    if (!sprint) return undefined;

    const updated = { ...sprint, ...data };
    this.sprints.set(id, updated);
    return updated;
  }

  addIssueToSprint(sprintId: string, issueId: string): Sprint | undefined {
    const sprint = this.sprints.get(sprintId);
    const issue = this.issues.get(issueId);
    if (!sprint || !issue) return undefined;

    if (!sprint.issues.includes(issueId)) {
      sprint.issues.push(issueId);
      this.sprints.set(sprintId, sprint);
    }
    issue.sprint = sprintId;
    issue.updatedAt = new Date();
    this.issues.set(issueId, issue);
    return sprint;
  }

  removeIssueFromSprint(sprintId: string, issueId: string): Sprint | undefined {
    const sprint = this.sprints.get(sprintId);
    const issue = this.issues.get(issueId);
    if (!sprint || !issue) return undefined;

    sprint.issues = sprint.issues.filter(id => id !== issueId);
    this.sprints.set(sprintId, sprint);

    issue.sprint = undefined;
    issue.updatedAt = new Date();
    this.issues.set(issueId, issue);
    return sprint;
  }

  startSprint(id: string): Sprint | undefined {
    return this.updateSprint(id, { status: 'active' });
  }

  completeSprint(id: string): Sprint | undefined {
    return this.updateSprint(id, { status: 'completed' });
  }

  // Metrics
  getMetrics(): TicketMetrics {
    const issues = this.getAllIssues();
    const completedIssues = issues.filter(i => i.status === 'done');

    // Velocity (completed story points per sprint)
    const velocity = this.calculateVelocity();

    // Burndown
    const burndown = this.calculateBurndown();

    // Cycle time
    const cycleTime = this.calculateCycleTime();

    // Throughput
    const throughput = completedIssues.length;

    return {
      velocity,
      burndown,
      cycleTime,
      throughput,
    };
  }

  private calculateVelocity(): number[] {
    const sprints = this.getAllSprints().filter(s => s.status === 'completed');
    return sprints.map(sprint => {
      let points = 0;
      sprint.issues.forEach(issueId => {
        const issue = this.issues.get(issueId);
        if (issue && issue.storyPoints) points += issue.storyPoints;
      });
      return points;
    });
  }

  private calculateBurndown(): { date: string; remaining: number }[] {
    const activeSprint = this.getAllSprints().find(s => s.status === 'active');
    if (!activeSprint) return [];

    const results: { date: string; remaining: number }[] = [];
    const start = new Date(activeSprint.startDate);
    const end = new Date(activeSprint.endDate);
    const totalPoints = activeSprint.issues.reduce((sum, issueId) => {
      const issue = this.issues.get(issueId);
      return sum + (issue?.storyPoints || 0);
    }, 0);

    let remaining = totalPoints;
    const current = new Date();

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (d > current) break;
      const dayIssues = activeSprint.issues.filter(issueId => {
        const issue = this.issues.get(issueId);
        return issue?.status === 'done' && issue.updatedAt <= d;
      });
      const completedPoints = dayIssues.reduce((sum, issueId) => {
        const issue = this.issues.get(issueId);
        return sum + (issue?.storyPoints || 0);
      }, 0);
      remaining = totalPoints - completedPoints;
      results.push({ date: d.toISOString().split('T')[0], remaining });
    }

    return results;
  }

  private calculateCycleTime(): { issueKey: string; days: number }[] {
    const doneIssues = this.getAllIssues().filter(i => i.status === 'done');
    return doneIssues.map(issue => {
      const created = new Date(issue.createdAt).getTime();
      const completed = new Date(issue.updatedAt).getTime();
      const days = (completed - created) / (1000 * 60 * 60 * 24);
      return { issueKey: issue.key, days: Math.round(days * 10) / 10 };
    });
  }
}

export const issueService = new IssueService();