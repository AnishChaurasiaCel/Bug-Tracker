import { FormEvent, useState } from 'react';
import { BugDetail, BugEnvironment, BugPriority, BugSeverity, BugStatus, Project, User } from '../types';
import { createBug, updateBug } from '../services/bugApi';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { ENVIRONMENT_LABELS, PRIORITY_LABELS, SEVERITY_LABELS, STATUS_LABELS } from '../utils/bugDisplay';

type Status = 'idle' | 'loading' | 'error';

interface BugFormModalProps {
  mode: 'create' | 'edit';
  bug?: BugDetail;
  projects: Project[];
  users: User[];
  onClose: () => void;
  onSuccess: (bug: BugDetail) => void;
}

export default function BugFormModal({ mode, bug, projects, users, onClose, onSuccess }: BugFormModalProps) {
  const { showToast } = useToast();
  const [title, setTitle] = useState(bug?.title ?? '');
  const [description, setDescription] = useState(bug?.description ?? '');
  const [projectId, setProjectId] = useState(bug?.projectId ?? projects[0]?.id ?? '');
  const [environment, setEnvironment] = useState<BugEnvironment>(bug?.environment ?? 'DEVELOPMENT');
  const [severity, setSeverity] = useState<BugSeverity>(bug?.severity ?? 'MEDIUM');
  const [priority, setPriority] = useState<BugPriority>(bug?.priority ?? 'P3');
  const [assigneeId, setAssigneeId] = useState<string>(bug?.assigneeId ?? '');
  const [bugStatus, setBugStatus] = useState<BugStatus>(bug?.status ?? 'OPEN');
  const [resolutionDetails, setResolutionDetails] = useState(bug?.resolutionDetails ?? '');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      let result: BugDetail;
      if (mode === 'create') {
        result = await createBug({
          title,
          description,
          projectId,
          environment,
          severity,
          priority,
          assigneeId: assigneeId || null,
        });
      } else {
        result = await updateBug(bug!.id, {
          title,
          description,
          projectId,
          environment,
          severity,
          priority,
          status: bugStatus,
          assigneeId: assigneeId || null,
          resolutionDetails: resolutionDetails || null,
        });
      }
      showToast('success', mode === 'create' ? 'Bug created successfully.' : 'Bug updated successfully.');
      onSuccess(result);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
      setStatus('error');
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-overlay/50 px-4 py-8" role="dialog" aria-modal="true">
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-lg border border-line bg-surface p-5 shadow-xl">
        <h2 className="mb-4 text-base font-semibold text-fg">{mode === 'create' ? 'New bug' : 'Edit bug'}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <Field label="Title">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            />
          </Field>

          <Field label="Description">
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            />
          </Field>

          <Field label="Project">
            <select
              required
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            >
              {projects.length === 0 && <option value="">No projects available</option>}
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <Field label="Environment">
              <select
                value={environment}
                onChange={(e) => setEnvironment(e.target.value as BugEnvironment)}
                className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
              >
                {Object.entries(ENVIRONMENT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Severity">
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as BugSeverity)}
                className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
              >
                {Object.entries(SEVERITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Priority">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as BugPriority)}
                className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
              >
                {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {mode === 'edit' && (
            <Field label="Status">
              <select
                value={bugStatus}
                onChange={(e) => setBugStatus(e.target.value as BugStatus)}
                className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
              >
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Assigned developer">
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            >
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </Field>

          {mode === 'edit' && (
            <Field label="Resolution details">
              <textarea
                rows={2}
                value={resolutionDetails ?? ''}
                onChange={(e) => setResolutionDetails(e.target.value)}
                className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
              />
            </Field>
          )}

          {status === 'error' && (
            <p role="alert" className="text-sm text-fg-danger">
              {error}
            </p>
          )}

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={status === 'loading'}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-fg-muted hover:bg-surface-hover disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={status === 'loading' || !projectId}
              className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg hover:bg-accent-hover disabled:opacity-50"
            >
              {status === 'loading' ? 'Saving…' : mode === 'create' ? 'Create bug' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-fg-muted">{label}</span>
      {children}
    </label>
  );
}
