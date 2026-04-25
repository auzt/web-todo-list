import { FormEvent, useEffect, useState } from 'react';
import { LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getStoredSession, login } from '../api/mockApi';
import { validateIdentifier, validatePassword } from '../lib/validation';

export function LoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('demo@example.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getStoredSession()) navigate('/dashboard', { replace: true });
  }, [navigate]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const identifierError = validateIdentifier(identifier);
    const passwordError = validatePassword(password);
    if (identifierError || passwordError) {
      setError(identifierError || passwordError);
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(identifier, password);
      setPassword('');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal login. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-8">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-line bg-white shadow-panel md:grid-cols-[1.05fr_0.95fr]">
        <div className="flex min-h-[420px] flex-col justify-between bg-teal-800 p-8 text-white">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-teal-100">Web Todo List</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">TaskFlow Todo</h1>
            <p className="mt-4 max-w-md text-base leading-7 text-teal-50">
              Kelola pekerjaan harian dengan kategori, prioritas, deadline, dan status yang jelas.
            </p>
          </div>
          <div className="rounded-md border border-teal-500/50 bg-teal-900/40 p-4 text-sm text-teal-50">
            Akun demo: demo@example.com / password123
          </div>
        </div>

        <form className="flex flex-col justify-center gap-5 p-6 sm:p-8" onSubmit={handleSubmit}>
          <div>
            <h2 className="text-2xl font-bold text-ink">Login</h2>
            <p className="mt-2 text-sm text-slate-600">Masuk untuk membuka dashboard todo pribadi.</p>
          </div>

          {error ? (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {error}
            </div>
          ) : null}

          <label className="space-y-2">
            <span className="label">Email atau username</span>
            <input
              className="field"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              autoComplete="username"
              maxLength={255}
            />
          </label>

          <label className="space-y-2">
            <span className="label">Password</span>
            <input
              className="field"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              maxLength={128}
            />
          </label>

          <button className="btn-primary w-full" disabled={loading} type="submit">
            <LogIn size={18} aria-hidden />
            {loading ? 'Memproses...' : 'Login'}
          </button>
        </form>
      </section>
    </main>
  );
}
