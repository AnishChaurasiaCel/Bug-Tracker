import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/authApi';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';
import ThemeSwitcher from '../components/ThemeSwitcher';

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      const result = await registerUser({ name, email, password });
      login(result.user, result.token);
      setStatus('success');
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setStatus('error');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-sm rounded-lg border border-line bg-surface p-6 shadow-lg">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="text-xl font-semibold text-fg">Create an account</h1>
          <ThemeSwitcher />
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-fg-muted">
              Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-fg-muted">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-fg-muted">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-focus focus:outline-none focus:ring-1 focus:ring-focus"
            />
            <p className="mt-1 text-xs text-fg-subtle">At least 8 characters.</p>
          </div>
          {status === 'error' && (
            <p role="alert" className="text-sm text-fg-danger">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={status === 'loading'}
            className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-fg hover:bg-accent-hover disabled:opacity-50"
          >
            {status === 'loading' ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="mt-4 text-sm text-fg-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary underline hover:text-primary-hover">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
