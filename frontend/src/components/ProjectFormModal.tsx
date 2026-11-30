import { FormEvent, useState } from 'react';
import { createProject, updateProject } from '../services/projectApi';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { Project } from '../types';

type Status = 'idle' | 'loading' | 'error';

interface ProjectFormModalProps {
  mode: 'create' | 'edit';
  project?: Project;
  onClose: () => void;
  onSuccess: (project: Project) => void;
}

export default function ProjectFormModal({ mode, project, onClose, onSuccess }: ProjectFormModalProps) {
  const { showToast } = useToast();
  const [name, setName] = useState(project?.name ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      const result =
        mode === 'create'
          ? await createProject({ name, description: description || undefined })
          : await updateProject(project!.id, { name, description: description || null });
      showToast('success', mode === 'create' ? 'Project created successfully.' : 'Project updated successfully.');
      onSuccess(result);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
      setStatus('error');
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-overlay/50 px-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-lg border border-line bg-surface p-5 shadow-xl">
        <h2 className="mb-4 text-base font-semibold text-fg">{mode === 'create' ? 'New project' : 'Edit project'}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-fg-muted">Name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-fg-muted">Description</span>
            <textarea
              rows={3}
              value={description ?? ''}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            />
          </label>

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
              disabled={status === 'loading'}
              className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg hover:bg-accent-hover disabled:opacity-50"
            >
              {status === 'loading' ? 'Saving…' : mode === 'create' ? 'Create project' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
