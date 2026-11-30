import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, UserPlus, X } from 'lucide-react';
import { getProject, addProjectMember, removeProjectMember } from '../services/projectApi';
import { listUsers } from '../services/userApi';
import { ProjectDetail, User } from '../types';
import { getErrorMessage } from '../utils/errors';
import { useToast } from '../context/ToastContext';
import ProjectFormModal from '../components/ProjectFormModal';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function ProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  function load() {
    if (!id) return;
    setStatus('loading');
    getProject(id)
      .then((data) => {
        setProject(data);
        setStatus('success');
      })
      .catch((err) => {
        setError(getErrorMessage(err));
        setStatus('error');
      });
  }

  useEffect(() => {
    load();
    listUsers().then(setAllUsers).catch(() => undefined);
  }, [id]);

  async function handleAddMember() {
    if (!id || !selectedUserId) return;
    setIsAddingMember(true);
    try {
      await addProjectMember(id, selectedUserId);
      showToast('success', 'Member added.');
      setSelectedUserId('');
      load();
    } catch (err) {
      showToast('error', getErrorMessage(err));
    } finally {
      setIsAddingMember(false);
    }
  }

  async function handleRemoveMember(userId: string) {
    if (!id) return;
    setRemovingUserId(userId);
    try {
      await removeProjectMember(id, userId);
      showToast('success', 'Member removed.');
      load();
    } catch (err) {
      showToast('error', getErrorMessage(err));
    } finally {
      setRemovingUserId(null);
    }
  }

  if (status === 'loading' || status === 'idle') {
    return <p className="text-sm text-fg-subtle">Loading project…</p>;
  }

  if (status === 'error' || !project) {
    return (
      <p role="alert" className="text-sm text-fg-danger">
        {error}
      </p>
    );
  }

  const memberUserIds = new Set(project.members.map((m) => m.userId));
  const availableUsers = allUsers.filter((u) => !memberUserIds.has(u.id));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to="/projects" className="mb-3 inline-flex items-center gap-1 text-sm text-fg-subtle hover:text-primary">
          <ArrowLeft size={14} />
          Back to projects
        </Link>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-fg">{project.name}</h1>
            {project.description && <p className="mt-1 text-sm text-fg-muted">{project.description}</p>}
          </div>
          <button
            type="button"
            onClick={() => setShowEditModal(true)}
            className="flex items-center gap-1.5 rounded-md border border-line-strong px-3 py-1.5 text-sm font-medium text-fg-muted hover:bg-surface-hover"
          >
            <Pencil size={14} />
            Edit
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-fg">Bugs</h2>
          <button
            type="button"
            onClick={() => navigate(`/bugs?projectId=${project.id}`)}
            className="text-sm font-medium text-primary underline hover:text-primary-hover"
          >
            View {project._count.bugs} bug{project._count.bugs === 1 ? '' : 's'}
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-line bg-surface p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-fg">Team members</h2>
        {project.members.length === 0 ? (
          <p className="mb-4 text-sm text-fg-subtle">No members yet.</p>
        ) : (
          <ul className="mb-4 flex flex-col divide-y divide-line">
            {project.members.map((member) => (
              <li key={member.id} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-fg">{member.user.name}</p>
                  <p className="text-xs text-fg-subtle">{member.user.email}</p>
                </div>
                <button
                  type="button"
                  disabled={removingUserId === member.userId}
                  onClick={() => handleRemoveMember(member.userId)}
                  className="text-fg-subtle hover:text-fg-danger disabled:opacity-50"
                  aria-label={`Remove ${member.user.name}`}
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center gap-2">
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="flex-1 rounded-md border border-line-strong bg-surface px-3 py-1.5 text-sm text-fg focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
          >
            <option value="">Select a user to add…</option>
            {availableUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!selectedUserId || isAddingMember}
            onClick={handleAddMember}
            className="flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg hover:bg-accent-hover disabled:opacity-50"
          >
            <UserPlus size={14} />
            Add
          </button>
        </div>
      </div>

      {showEditModal && (
        <ProjectFormModal mode="edit" project={project} onClose={() => setShowEditModal(false)} onSuccess={load} />
      )}
    </div>
  );
}
