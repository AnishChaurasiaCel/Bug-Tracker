import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Plus } from 'lucide-react';
import { listProjects } from '../services/projectApi';
import { ProjectWithCounts } from '../types';
import { getErrorMessage } from '../utils/errors';
import EmptyState from '../components/EmptyState';
import ProjectFormModal from '../components/ProjectFormModal';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function ProjectsPage() {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [projects, setProjects] = useState<ProjectWithCounts[]>([]);
  const [formModal, setFormModal] = useState<{ mode: 'create' } | { mode: 'edit'; project: ProjectWithCounts } | null>(null);

  function load() {
    setStatus('loading');
    listProjects()
      .then((data) => {
        setProjects(data);
        setStatus('success');
      })
      .catch((err) => {
        setError(getErrorMessage(err));
        setStatus('error');
      });
  }

  useEffect(load, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Projects</h1>
        <button
          type="button"
          onClick={() => setFormModal({ mode: 'create' })}
          className="flex items-center gap-1.5 rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus size={16} />
          New project
        </button>
      </div>

      {status === 'loading' || status === 'idle' ? (
        <p className="text-sm text-gray-500">Loading projects…</p>
      ) : status === 'error' ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects yet" description="Create your first project to start tracking bugs." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div key={project.id} className="flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-4">
              <div>
                <Link to={`/projects/${project.id}`} className="text-sm font-semibold text-gray-900 hover:underline">
                  {project.name}
                </Link>
                {project.description && <p className="mt-1 line-clamp-2 text-sm text-gray-500">{project.description}</p>}
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                <span>
                  {project._count.bugs} bug{project._count.bugs === 1 ? '' : 's'} · {project._count.members} member
                  {project._count.members === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={() => setFormModal({ mode: 'edit', project })}
                  className="font-medium text-gray-600 hover:text-gray-900"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {formModal && (
        <ProjectFormModal
          mode={formModal.mode}
          project={formModal.mode === 'edit' ? formModal.project : undefined}
          onClose={() => setFormModal(null)}
          onSuccess={load}
        />
      )}
    </div>
  );
}
