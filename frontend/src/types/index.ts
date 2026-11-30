export type BugEnvironment = 'DEVELOPMENT' | 'QA' | 'PRODUCTION';
export type BugSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type BugPriority = 'P1' | 'P2' | 'P3' | 'P4';
export type BugStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'REOPENED';

export interface User {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  createdAt: string;
}

export interface Bug {
  id: string;
  title: string;
  description: string;
  projectId: string;
  environment: BugEnvironment;
  severity: BugSeverity;
  priority: BugPriority;
  status: BugStatus;
  assigneeId: string | null;
  reporterId: string;
  resolutionDetails: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  bugId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface BugActivity {
  id: string;
  bugId: string;
  userId: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  createdAt: string;
}

export interface CommentWithAuthor extends Comment {
  author: { id: string; name: string };
}

export interface BugActivityWithUser extends BugActivity {
  user: { id: string; name: string };
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface AuthResult {
  user: User;
  token: string;
}

export interface BugSummary {
  id: string;
  title: string;
  status: BugStatus;
  severity: BugSeverity;
  priority: BugPriority;
  createdAt: string;
  updatedAt: string;
  project: { id: string; name: string };
  assignee: { id: string; name: string } | null;
  reporter: { id: string; name: string };
}

export interface BugDetail extends Bug {
  project: { id: string; name: string };
  assignee: { id: string; name: string; email: string } | null;
  reporter: { id: string; name: string; email: string };
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedBugs {
  bugs: BugSummary[];
  pagination: PaginationMeta;
}

export type BugSortField = 'createdAt' | 'updatedAt' | 'title' | 'status' | 'severity' | 'priority';

export interface ListBugsParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: BugStatus;
  severity?: BugSeverity;
  priority?: BugPriority;
  projectId?: string;
  assigneeId?: string;
  sortBy?: BugSortField;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateBugInput {
  title: string;
  description: string;
  projectId: string;
  environment: BugEnvironment;
  severity: BugSeverity;
  priority: BugPriority;
  assigneeId?: string | null;
}

export interface UpdateBugInput {
  title?: string;
  description?: string;
  projectId?: string;
  environment?: BugEnvironment;
  severity?: BugSeverity;
  priority?: BugPriority;
  status?: BugStatus;
  assigneeId?: string | null;
  resolutionDetails?: string | null;
}

export interface ProjectWithCounts extends Project {
  _count: { bugs: number; members: number };
}

export interface ProjectMemberWithUser extends ProjectMember {
  user: { id: string; name: string; email: string };
}

export interface ProjectDetail extends Project {
  members: ProjectMemberWithUser[];
  _count: { bugs: number };
}

export interface CreateProjectInput {
  name: string;
  description?: string;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string | null;
}

export interface CreateUserInput {
  email: string;
  password: string;
  name: string;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  isActive?: boolean;
}

export interface DashboardSummary {
  totalBugs: number;
  openBugs: number;
  inProgressBugs: number;
  resolvedBugs: number;
  closedBugs: number;
  reopenedBugs: number;
  criticalHighPriorityCount: number;
  assignedToMeCount: number;
  statusDistribution: { status: BugStatus; count: number }[];
  priorityDistribution: { priority: BugPriority; count: number }[];
  recentlyCreated: BugSummary[];
  recentlyUpdated: BugSummary[];
}
