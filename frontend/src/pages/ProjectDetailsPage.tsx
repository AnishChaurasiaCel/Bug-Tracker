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
    return <p className="text-sm text-gray-500">Loading project…</p>;
  }

  if (status === 'error' || !project) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {error}
      </p>
    );
  }

  const memberUserIds = new Set(project.members.map((m) => m.userId));
  const availableUsers = allUsers.filter((u) => !memberUserIds.has(u.id));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link to="/projects" className="mb-3 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
          <ArrowLeft size={14} />
          Back to projects
        </Link>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">{project.name}</h1>
            {project.description && <p className="mt-1 text-sm text-gray-600">{project.description}</p>}
          </div>
          <button
            type="button"
            onClick={() => setShowEditModal(true)}
            className="flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Pencil size={14} />
            Edit
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Bugs</h2>
          <button
            type="button"
            onClick={() => navigate(`/bugs?projectId=${project.id}`)}
            className="text-sm font-medium text-gray-900 underline"
          >
            View {project._count.bugs} bug{project._count.bugs === 1 ? '' : 's'}
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-gray-900">Team members</h2>
        {project.members.length === 0 ? (
          <p className="mb-4 text-sm text-gray-500">No members yet.</p>
        ) : (
          <ul className="mb-4 flex flex-col divide-y divide-gray-100">
            {project.members.map((member) => (
              <li key={member.id} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-gray-900">{member.user.name}</p>
                  <p className="text-xs text-gray-500">{member.user.email}</p>
                </div>
                <button
                  type="button"
                  disabled={removingUserId === member.userId}
                  onClick={() => handleRemoveMember(member.userId)}
                  className="text-gray-400 hover:text-red-600 disabled:opacity-50"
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
            className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-gray-500 focus:outline-none"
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
            className="flex items-center gap-1.5 rounded-md bg-gray-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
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
