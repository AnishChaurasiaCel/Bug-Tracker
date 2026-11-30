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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 px-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-lg">
        <h2 className="mb-4 text-base font-semibold text-gray-900">{mode === 'create' ? 'New project' : 'Edit project'}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-gray-700">Name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-gray-700">Description</span>
            <textarea
              rows={3}
              value={description ?? ''}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-500 focus:outline-none"
            />
          </label>

          {status === 'error' && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={status === 'loading'}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={status === 'loading'}
              className="rounded-md bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {status === 'loading' ? 'Saving…' : mode === 'create' ? 'Create project' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
