import { useEffect, useState } from 'react';
import { Plus, Users as UsersIcon } from 'lucide-react';
import { listUsers, updateUser } from '../services/userApi';
import { User } from '../types';
import { getErrorMessage } from '../utils/errors';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';
import UserFormModal from '../components/UserFormModal';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function UsersPage() {
  const { showToast } = useToast();
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [formModal, setFormModal] = useState<{ mode: 'create' } | { mode: 'edit'; user: User } | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  function load() {
    setStatus('loading');
    listUsers(true)
      .then((data) => {
        setUsers(data);
        setStatus('success');
      })
      .catch((err) => {
        setError(getErrorMessage(err));
        setStatus('error');
      });
  }

  useEffect(load, []);

  async function handleToggleActive(user: User) {
    setTogglingId(user.id);
    try {
      const updated = await updateUser(user.id, { isActive: !user.isActive });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast('success', updated.isActive ? 'User activated.' : 'User deactivated.');
    } catch (err) {
      showToast('error', getErrorMessage(err));
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">Users</h1>
        <button
          type="button"
          onClick={() => setFormModal({ mode: 'create' })}
          className="flex items-center gap-1.5 rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus size={16} />
          New user
        </button>
      </div>

      {status === 'loading' || status === 'idle' ? (
        <p className="text-sm text-gray-500">Loading users…</p>
      ) : status === 'error' ? (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      ) : users.length === 0 ? (
        <EmptyState icon={UsersIcon} title="No users yet" description="Create the first user account to get started." />
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Name</th>
                <th className="px-4 py-2.5 font-medium">Email</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Created</th>
                <th className="px-4 py-2.5 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5 font-medium text-gray-900">{user.name}</td>
                  <td className="px-4 py-2.5 text-gray-600">{user.email}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        user.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-gray-600">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setFormModal({ mode: 'edit', user })}
                        className="text-sm font-medium text-gray-600 hover:text-gray-900"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={togglingId === user.id}
                        onClick={() => handleToggleActive(user)}
                        className="text-sm font-medium text-gray-600 hover:text-gray-900 disabled:opacity-50"
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formModal && (
        <UserFormModal
          mode={formModal.mode}
          user={formModal.mode === 'edit' ? formModal.user : undefined}
          onClose={() => setFormModal(null)}
          onSuccess={load}
        />
      )}
    </div>
  );
}
