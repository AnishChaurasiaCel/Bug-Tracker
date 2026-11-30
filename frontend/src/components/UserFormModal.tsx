import { FormEvent, useState } from 'react';
import { createUser, updateUser } from '../services/userApi';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errors';
import { User } from '../types';

type Status = 'idle' | 'loading' | 'error';

interface UserFormModalProps {
  mode: 'create' | 'edit';
  user?: User;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export default function UserFormModal({ mode, user, onClose, onSuccess }: UserFormModalProps) {
  const { showToast } = useToast();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      const result =
        mode === 'create' ? await createUser({ name, email, password }) : await updateUser(user!.id, { name, email });
      showToast('success', mode === 'create' ? 'User created successfully.' : 'User updated successfully.');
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
        <h2 className="mb-4 text-base font-semibold text-fg">{mode === 'create' ? 'New user' : 'Edit user'}</h2>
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
            <span className="mb-1 block font-medium text-fg-muted">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            />
          </label>
          {mode === 'create' && (
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-fg-muted">Password</span>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
              />
              <span className="mt-1 block text-xs text-fg-subtle">At least 8 characters.</span>
            </label>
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
              disabled={status === 'loading'}
              className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg hover:bg-accent-hover disabled:opacity-50"
            >
              {status === 'loading' ? 'Saving…' : mode === 'create' ? 'Create user' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
