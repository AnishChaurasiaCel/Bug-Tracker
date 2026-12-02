import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ArrowUpDown, Bug as BugIcon, Plus, Trash2, X } from 'lucide-react';
import { listBugs, deleteBug, getBug } from '../services/bugApi';
import { listProjects } from '../services/projectApi';
import { listUsers } from '../services/userApi';
import { BugDetail, BugPriority, BugSeverity, BugSortField, BugStatus, BugSummary, PaginatedBugs, Project, User } from '../types';
import { getErrorMessage } from '../utils/errors';
import { STATUS_LABELS, SEVERITY_LABELS, PRIORITY_LABELS } from '../utils/bugDisplay';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import SeverityBadge from '../components/SeverityBadge';
import PriorityBadge from '../components/PriorityBadge';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import BugFormModal from '../components/BugFormModal';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface Filters {
  search: string;
  status: BugStatus | '';
  severity: BugSeverity | '';
  priority: BugPriority | '';
  assigneeId: string;
  projectId: string;
  sortBy: BugSortField;
  sortOrder: 'asc' | 'desc';
  page: number;
}

const DEFAULT_FILTERS: Filters = {
  search: '',
  status: '',
  severity: '',
  priority: '',
  assigneeId: '',
  projectId: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
  page: 1,
};

const SORTABLE_COLUMNS: { key: BugSortField; label: string }[] = [
  { key: 'title', label: 'Title' },
  { key: 'severity', label: 'Severity' },
  { key: 'priority', label: 'Priority' },
  { key: 'status', label: 'Status' },
  { key: 'createdAt', label: 'Created' },
];

export default function BugsPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState<PaginatedBugs | null>(null);
  const [filters, setFilters] = useState<Filters>(() => ({
    ...DEFAULT_FILTERS,
    projectId: searchParams.get('projectId') ?? '',
  }));
  const [searchInput, setSearchInput] = useState('');

  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [formModal, setFormModal] = useState<{ mode: 'create' } | { mode: 'edit'; bug: BugDetail } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BugSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    listProjects().then(setProjects).catch(() => undefined);
    listUsers().then(setUsers).catch(() => undefined);
  }, []);

  function load() {
    setStatus('loading');
    listBugs({
      page: filters.page,
      pageSize: 20,
      search: filters.search || undefined,
      status: filters.status || undefined,
      severity: filters.severity || undefined,
      priority: filters.priority || undefined,
      assigneeId: filters.assigneeId || undefined,
      projectId: filters.projectId || undefined,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    })
      .then((data) => {
        setResult(data);
        setStatus('success');
      })
      .catch((err) => {
        setError(getErrorMessage(err));
        setStatus('error');
      });
  }

  useEffect(load, [filters]);

  function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value, page: key === 'page' ? (value as number) : 1 }));
  }

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    updateFilter('search', searchInput);
  }

  function handleClearSearch() {
    setSearchInput('');
    updateFilter('search', '');
  }

  function handleClearFilters() {
    setSearchInput('');
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
  }

  function handleClearProjectFilter() {
    updateFilter('projectId', '');
    setSearchParams({});
  }

  function toggleSort(field: BugSortField) {
    setFilters((prev) => ({
      ...prev,
      page: 1,
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  }

  async function handleEditClick(bug: BugSummary) {
    try {
      const detail = await getBug(bug.id);
      setFormModal({ mode: 'edit', bug: detail });
    } catch (err) {
      showToast('error', getErrorMessage(err));
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteBug(deleteTarget.id);
      showToast('success', 'Bug deleted.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      showToast('error', getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  }

  const hasActiveFilters =
    filters.search || filters.status || filters.severity || filters.priority || filters.assigneeId || filters.projectId;
  const filteredProject = filters.projectId ? projects.find((p) => p.id === filters.projectId) : undefined;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-fg">Bugs</h1>
        <button
          type="button"
          onClick={() => setFormModal({ mode: 'create' })}
          className="flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-fg hover:bg-accent-hover"
        >
          <Plus size={16} />
          New bug
        </button>
      </div>

      {filters.projectId && (
        <div className="flex items-center justify-between rounded-md border border-line bg-surface-muted px-3 py-2 text-sm text-fg-muted">
          <span>
            Filtered by project: <span className="font-medium text-fg">{filteredProject?.name ?? filters.projectId}</span>
          </span>
          <button type="button" onClick={handleClearProjectFilter} className="font-medium text-fg-subtle underline hover:text-fg-muted">
            Clear
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface p-3">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Search by title or ID…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-56 rounded-md border border-line-strong bg-surface py-1.5 pl-3 pr-7 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            />
            {(searchInput || filters.search) && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute inset-y-0 right-1.5 flex items-center text-fg-subtle hover:text-fg-muted"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button type="submit" className="rounded-md border border-line-strong px-3 py-1.5 text-sm text-fg-muted hover:bg-surface-hover">
            Search
          </button>
        </form>

        <select
          value={filters.status}
          onChange={(e) => updateFilter('status', e.target.value as BugStatus | '')}
          className="rounded-md border border-line-strong bg-surface px-2 py-1.5 text-sm text-fg-muted focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
        >
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={filters.severity}
          onChange={(e) => updateFilter('severity', e.target.value as BugSeverity | '')}
          className="rounded-md border border-line-strong bg-surface px-2 py-1.5 text-sm text-fg-muted focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
        >
          <option value="">All severities</option>
          {Object.entries(SEVERITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(e) => updateFilter('priority', e.target.value as BugPriority | '')}
          className="rounded-md border border-line-strong bg-surface px-2 py-1.5 text-sm text-fg-muted focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
        >
          <option value="">All priorities</option>
          {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={filters.assigneeId}
          onChange={(e) => updateFilter('assigneeId', e.target.value)}
          className="rounded-md border border-line-strong bg-surface px-2 py-1.5 text-sm text-fg-muted focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
        >
          <option value="">All assignees</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button type="button" onClick={handleClearFilters} className="text-sm font-medium text-fg-subtle underline hover:text-fg-muted">
            Clear filters
          </button>
        )}
      </div>

      {status === 'loading' || status === 'idle' ? (
        <p className="text-sm text-fg-subtle">Loading bugs…</p>
      ) : status === 'error' ? (
        <p role="alert" className="text-sm text-fg-danger">
          {error}
        </p>
      ) : result && result.bugs.length === 0 ? (
        <EmptyState
          icon={BugIcon}
          title={hasActiveFilters ? 'No bugs match your filters' : 'No bugs yet'}
          description={hasActiveFilters ? 'Try adjusting or clearing your filters.' : 'Create your first bug to get started.'}
          action={
            hasActiveFilters ? (
              <button type="button" onClick={handleClearFilters} className="text-sm font-medium text-primary underline hover:text-primary-hover">
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        result && (
          <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-surface-muted text-xs uppercase tracking-wide text-fg-subtle">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">ID</th>
                    {SORTABLE_COLUMNS.map((col) => (
                      <th key={col.key} className="px-4 py-2.5 font-medium">
                        <button type="button" onClick={() => toggleSort(col.key)} className="flex items-center gap-1 hover:text-fg-muted">
                          {col.label}
                          {filters.sortBy === col.key ? (
                            filters.sortOrder === 'asc' ? (
                              <ArrowUp size={12} />
                            ) : (
                              <ArrowDown size={12} />
                            )
                          ) : (
                            <ArrowUpDown size={12} className="opacity-40" />
                          )}
                        </button>
                      </th>
                    ))}
                    <th className="px-4 py-2.5 font-medium">Project</th>
                    <th className="px-4 py-2.5 font-medium">Assigned developer</th>
                    <th className="px-4 py-2.5 font-medium">Reporter</th>
                    <th className="px-4 py-2.5 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {result.bugs.map((bug) => (
                    <tr key={bug.id} className="hover:bg-surface-hover">
                      <td className="px-4 py-2.5 font-mono text-xs text-fg-subtle">{bug.id.slice(0, 8)}</td>
                      <td className="px-4 py-2.5">
                        <Link to={`/bugs/${bug.id}`} className="font-medium text-fg hover:text-primary hover:underline">
                          {bug.title}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5">
                        <SeverityBadge severity={bug.severity} />
                      </td>
                      <td className="px-4 py-2.5">
                        <PriorityBadge priority={bug.priority} />
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={bug.status} />
                      </td>
                      <td className="px-4 py-2.5 text-fg-muted">{new Date(bug.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-2.5 text-fg-muted">{bug.project.name}</td>
                      <td className="px-4 py-2.5 text-fg-muted">{bug.assignee?.name ?? 'Unassigned'}</td>
                      <td className="px-4 py-2.5 text-fg-muted">{bug.reporter.name}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-3">
                          <button type="button" onClick={() => handleEditClick(bug)} className="text-sm font-medium text-fg-muted hover:text-fg">
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(bug)}
                            className="text-fg-subtle hover:text-fg-danger"
                            aria-label={`Delete ${bug.title}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
              total={result.pagination.total}
              onPageChange={(page) => updateFilter('page', page)}
            />
          </div>
        )
      )}

      {formModal && (
        <BugFormModal
          mode={formModal.mode}
          bug={formModal.mode === 'edit' ? formModal.bug : undefined}
          projects={projects}
          users={users}
          onClose={() => setFormModal(null)}
          onSuccess={load}
        />
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete bug"
        description={deleteTarget ? `Are you sure you want to delete "${deleteTarget.title}"? This cannot be undone.` : undefined}
        confirmLabel="Delete"
        destructive
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
