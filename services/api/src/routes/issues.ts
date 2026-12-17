import { Router, Request, Response } from 'express';
import { issueService } from '../services/issue';
import {
  CreateIssueRequest,
  UpdateIssueRequest,
  IssueStatus,
  UserRole,
} from '../types';

const router = Router();

// Validation helpers
function validateCreateIssue(body: unknown): body is CreateIssueRequest {
  if (!body || typeof body !== 'object') return false;
  const b = body as Record<string, unknown>;
  return typeof b.title === 'string' && b.title.trim().length > 0 &&
    typeof b.type === 'string' && ['bug', 'feature', 'task', 'epic', 'spike', 'documentation'].includes(b.type);
}

function validateUpdateIssue(body: unknown): body is UpdateIssueRequest {
  if (!body || typeof body !== 'object') return false;
  const b = body as Record<string, unknown>;
  if (b.title !== undefined && (typeof b.title !== 'string' || b.title.trim().length === 0)) return false;
  if (b.type !== undefined && !['bug', 'feature', 'task', 'epic', 'spike', 'documentation'].includes(b.type as string)) return false;
  if (b.status !== undefined && !['backlog', 'ready', 'in_progress', 'in_review', 'done'].includes(b.status as string)) return false;
  if (b.priority !== undefined && !['low', 'medium', 'high', 'critical'].includes(b.priority as string)) return false;
  if (b.storyPoints !== undefined && (typeof b.storyPoints !== 'number' || b.storyPoints < 0)) return false;
  return true;
}

function validateSprint(body: unknown): body is { name: string; goal: string; startDate: string; endDate: string; capacity?: number } {
  if (!body || typeof body !== 'object') return false;
  const b = body as Record<string, unknown>;
  return typeof b.name === 'string' && b.name.trim().length > 0 &&
    typeof b.goal === 'string' && b.goal.trim().length > 0 &&
    typeof b.startDate === 'string' && !isNaN(Date.parse(b.startDate)) &&
    typeof b.endDate === 'string' && !isNaN(Date.parse(b.endDate)) &&
    new Date(b.startDate) < new Date(b.endDate);
}

// Specific routes first (before parameterized routes)
// Issue routes - specific routes
router.get('/templates', (_req: Request, res: Response) => {
  try {
    const templates = issueService.getTemplates();
    res.json({ templates });
  } catch (error) {
    console.error('Failed to get templates:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to get templates', statusCode: 500 });
  }
});

router.get('/sprint-templates', (_req: Request, res: Response) => {
  try {
    const templates = issueService.getSprintTemplates();
    res.json({ templates });
  } catch (error) {
    console.error('Failed to get sprint templates:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to get sprint templates', statusCode: 500 });
  }
});

router.get('/metrics', (_req: Request, res: Response) => {
  try {
    const metrics = issueService.getMetrics();
    res.json({ metrics });
  } catch (error) {
    console.error('Failed to get metrics:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to get metrics', statusCode: 500 });
  }
});

// Sprint routes - specific routes
router.get('/sprints/templates', (_req: Request, res: Response) => {
  try {
    const templates = issueService.getSprintTemplates();
    res.json({ templates });
  } catch (error) {
    console.error('Failed to get sprint templates:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to get sprint templates', statusCode: 500 });
  }
});

router.post('/sprints', (req: Request, res: Response) => {
  try {
    if (!validateSprint(req.body)) {
      res.status(400).json({ error: 'Bad Request', message: 'Invalid sprint data', statusCode: 400 });
      return;
    }

    const { name, goal, startDate, endDate, capacity } = req.body;
    const sprint = issueService.createSprint({
      name,
      goal,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      capacity,
    });

    res.status(201).json({ sprint });
  } catch (error) {
    console.error('Failed to create sprint:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to create sprint', statusCode: 500 });
  }
});

router.get('/sprints', (_req: Request, res: Response) => {
  try {
    const sprints = issueService.getAllSprints();
    res.json({ sprints });
  } catch (error) {
    console.error('Failed to get sprints:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to get sprints', statusCode: 500 });
  }
});

router.get('/sprints/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const sprint = issueService.getSprint(id);
    
    if (!sprint) {
      res.status(404).json({ error: 'Not Found', message: 'Sprint not found', statusCode: 404 });
      return;
    }

    // Include issues in sprint
    const issues = issueService.getIssuesBySprint(id);
    res.json({ sprint: { ...sprint, issues } });
  } catch (error) {
    console.error('Failed to get sprint:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to get sprint', statusCode: 500 });
  }
});

router.patch('/sprints/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const sprint = issueService.updateSprint(id, req.body);
    
    if (!sprint) {
      res.status(404).json({ error: 'Not Found', message: 'Sprint not found', statusCode: 404 });
      return;
    }

    res.json({ sprint });
  } catch (error) {
    console.error('Failed to update sprint:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to update sprint', statusCode: 500 });
  }
});

router.post('/sprints/:id/start', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const sprint = issueService.startSprint(id);
    
    if (!sprint) {
      res.status(404).json({ error: 'Not Found', message: 'Sprint not found', statusCode: 404 });
      return;
    }

    res.json({ sprint });
  } catch (error) {
    console.error('Failed to start sprint:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to start sprint', statusCode: 500 });
  }
});

router.post('/sprints/:id/complete', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const sprint = issueService.completeSprint(id);
    
    if (!sprint) {
      res.status(404).json({ error: 'Not Found', message: 'Sprint not found', statusCode: 404 });
      return;
    }

    res.json({ sprint });
  } catch (error) {
    console.error('Failed to complete sprint:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to complete sprint', statusCode: 500 });
  }
});

router.post('/sprints/:sprintId/issues/:issueId', (req: Request, res: Response) => {
  try {
    const { sprintId, issueId } = req.params;
    const sprint = issueService.addIssueToSprint(sprintId, issueId);
    
    if (!sprint) {
      res.status(404).json({ error: 'Not Found', message: 'Sprint or issue not found', statusCode: 404 });
      return;
    }

    res.json({ sprint });
  } catch (error) {
    console.error('Failed to add issue to sprint:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to add issue to sprint', statusCode: 500 });
  }
});

router.delete('/sprints/:sprintId/issues/:issueId', (req: Request, res: Response) => {
  try {
    const { sprintId, issueId } = req.params;
    const sprint = issueService.removeIssueFromSprint(sprintId, issueId);
    
    if (!sprint) {
      res.status(404).json({ error: 'Not Found', message: 'Sprint or issue not found', statusCode: 404 });
      return;
    }

    res.status(204).send();
  } catch (error) {
    console.error('Failed to remove issue from sprint:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to remove issue from sprint', statusCode: 500 });
  }
});

// Issue routes
router.post('/', (req: Request, res: Response) => {
  try {
    if (!validateCreateIssue(req.body)) {
      res.status(400).json({ error: 'Bad Request', message: 'Invalid issue data. Title and type are required.', statusCode: 400 });
      return;
    }

    const reporter = 'current-user'; // In real app, get from auth
    const issue = issueService.createIssue(req.body as CreateIssueRequest, reporter);
    res.status(201).json({ issue });
  } catch (error) {
    console.error('Failed to create issue:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to create issue', statusCode: 500 });
  }
});

router.get('/', (req: Request, res: Response) => {
  try {
    const { status, assignee, sprint, type, priority } = req.query;
    let issues = issueService.getAllIssues();

    if (status) {
      issues = issues.filter(i => i.status === status);
    }
    if (assignee) {
      issues = issues.filter(i => i.assignee === assignee);
    }
    if (sprint) {
      issues = issues.filter(i => i.sprint === sprint);
    }
    if (type) {
      issues = issues.filter(i => i.type === type);
    }
    if (priority) {
      issues = issues.filter(i => i.priority === priority);
    }

    res.json({ issues, total: issues.length });
  } catch (error) {
    console.error('Failed to get issues:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to get issues', statusCode: 500 });
  }
});

// Parameterized routes last
router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const issue = issueService.getIssue(id) || issueService.getIssueByKey(id);
    
    if (!issue) {
      res.status(404).json({ error: 'Not Found', message: 'Issue not found', statusCode: 404 });
      return;
    }

    res.json({ issue });
  } catch (error) {
    console.error('Failed to get issue:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to get issue', statusCode: 500 });
  }
});

router.patch('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    if (!validateUpdateIssue(req.body)) {
      res.status(400).json({ error: 'Bad Request', message: 'Invalid issue data', statusCode: 400 });
      return;
    }

    // Check if status is being changed and enforce role-based validation
    const { status, role, userId } = req.body;
    if (status && ['backlog', 'ready', 'in_progress', 'in_review', 'done'].includes(status)) {
      const issue = issueService.getIssue(id) || issueService.getIssueByKey(id);
      if (issue && issue.status === 'in_review') {
        const userRole: UserRole = role && ['employee', 'manager', 'owner'].includes(role) ? role : 'employee';
        const isAssignee = userId && issue.assignee === userId;
        const isManagerOrOwner = userRole === 'manager' || userRole === 'owner';
        
        if (status === 'in_progress') {
          // Allow assignee to move back to in_progress, or manager/owner
          if (!isAssignee && !isManagerOrOwner) {
            res.status(403).json({ error: 'Forbidden', message: 'Only the assignee, managers, or owners can move issues from "in_review" back to "in_progress"', statusCode: 403 });
            return;
          }
        } else if (status === 'done') {
          // Only manager/owner can move to done
          if (!isManagerOrOwner) {
            res.status(403).json({ error: 'Forbidden', message: 'Only managers and owners can move issues from "in_review" to "done"', statusCode: 403 });
            return;
          }
        }
      }
    }

    const issue = issueService.updateIssue(id, req.body as UpdateIssueRequest);
    
    if (!issue) {
      res.status(404).json({ error: 'Not Found', message: 'Issue not found', statusCode: 404 });
      return;
    }

    res.json({ issue });
  } catch (error) {
    console.error('Failed to update issue:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to update issue', statusCode: 500 });
  }
});

router.post('/:id/transition', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, role, userId } = req.body;

    if (!status || !['backlog', 'ready', 'in_progress', 'in_review', 'done'].includes(status)) {
      res.status(400).json({ error: 'Bad Request', message: 'Valid status is required', statusCode: 400 });
      return;
    }

    // Validate role if provided
    const userRole: UserRole = role && ['employee', 'manager', 'owner'].includes(role) ? role : 'employee';

    const issue = issueService.transitionIssue(id, status as IssueStatus, userRole, userId);
    
    if (!issue) {
      res.status(404).json({ error: 'Not Found', message: 'Issue not found', statusCode: 404 });
      return;
    }

    res.json({ issue });
  } catch (error) {
    // Check for forbidden error
    if (error instanceof Error && error.message.startsWith('FORBIDDEN:')) {
      res.status(403).json({ error: 'Forbidden', message: error.message.replace('FORBIDDEN: ', ''), statusCode: 403 });
      return;
    }
    console.error('Failed to transition issue:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to transition issue', statusCode: 500 });
  }
});

router.post('/:id/link-pr', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { prUrl } = req.body;

    if (!prUrl || typeof prUrl !== 'string') {
      res.status(400).json({ error: 'Bad Request', message: 'PR URL is required', statusCode: 400 });
      return;
    }

    const issue = issueService.linkPR(id, prUrl);
    
    if (!issue) {
      res.status(404).json({ error: 'Not Found', message: 'Issue not found', statusCode: 404 });
      return;
    }

    res.json({ issue });
  } catch (error) {
    console.error('Failed to link PR:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to link PR', statusCode: 500 });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = issueService.deleteIssue(id);
    
    if (!deleted) {
      res.status(404).json({ error: 'Not Found', message: 'Issue not found', statusCode: 404 });
      return;
    }

    res.status(204).send();
  } catch (error) {
    console.error('Failed to delete issue:', error);
    res.status(500).json({ error: 'Internal Server Error', message: 'Failed to delete issue', statusCode: 500 });
  }
});

export default router;