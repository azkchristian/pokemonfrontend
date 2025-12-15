import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/apiError';

const LoginPage = () => {
  const { login } = useAuth();
  const n = useNavigate();
  const [form, setForm] = useState({ login: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(form.login, form.password);
      n('/');
    } catch (error) {
      setError(getErrorMessage(error, 'Échec de la connexion.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="login-title" className="max-w-md mx-auto">
      <div className="mb-6 text-center space-y-2">
        <h1
          id="login-title"
          className="text-3xl  font-semibold text-black"
        >
          Connexion
        </h1>
        <p className="text-sm text-slate-300/80">

        </p>
      </div>

      <div>
        {error && (
          <div
            role="alert"
            className="mb-4 p-3 rounded-xl bg-red-900/40 text-red-200 text-sm"
          >
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4" aria-describedby="login-help">
          <label className="block text-sm">
            <span className="block mb-1 text-slate-200">Nom d’utilisateur (email)</span>
            <input
              aria-required
              type="email"
              className="w-full input px-3 py-2"
              value={form.login}
              onChange={(e) => setForm((f) => ({ ...f, login: e.target.value }))}
            />
          </label>

          <label className="block text-sm">
            <span className="block mb-1 text-slate-200">Mot de passe</span>
            <input
              aria-required
              type="password"
              className="w-full input px-3 py-2"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </label>

          <button
            disabled={loading}
            className="w-full btn-neon yellow font-semibold py-2.5 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {loading ? 'Connexion...' : 'Connexion'}
          </button>
        </form>
        <p id="login-help" className="sr-only">
          Tous les champs sont requis.
        </p>
      </div>
    </section>
  );
};

export default LoginPage;
