import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { getErrorMessage } from '../utils/apiError';

interface RegisterResponse {
  accessToken: string;
  trainerId?: number;
}

const RegisterPage = () => {
  const n = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    login: '',
    birthDate: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.post<RegisterResponse>('/subscribe', form);
      localStorage.setItem('accessToken', res.data.accessToken);
      if (res.data.trainerId) {
        localStorage.setItem('trainerId', String(res.data.trainerId));
      }
      n('/');
    } catch (error) {
      setError(getErrorMessage(error, 'Échec de l’inscription.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="register-title" className="max-w-md mx-auto">
      <div className="mb-6 text-center space-y-2">
        <h1
          id="register-title"
          className="text-3xl  font-semibold text-black"
        >
          Création de compte
        </h1>
        <p className="text-sm text-slate-300/80">
          Rejoins le PokéPC et synchronise toutes tes boîtes en quelques clics.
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

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block text-sm">
            <span className="block mb-1 text-slate-200">Prénom</span>
            <input
              aria-required
              className="w-full input px-3 py-2"
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
            />
          </label>

          <label className="block text-sm">
            <span className="block mb-1 text-slate-200">Nom de famille</span>
            <input
              aria-required
              className="w-full input px-3 py-2"
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
            />
          </label>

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
            <span className="block mb-1 text-slate-200">Date de naissance</span>
            <input
              aria-required
              type="date"
              className="w-full input px-3 py-2"
              value={form.birthDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, birthDate: e.target.value }))
              }
            />
          </label>

          <label className="block text-sm">
            <span className="block mb-1 text-slate-200">Mot de passe</span>
            <input
              aria-required
              type="password"
              className="w-full input px-3 py-2"
              value={form.password}
              onChange={(e) =>
                setForm((f) => ({ ...f, password: e.target.value }))
              }
            />
          </label>

          <button
            disabled={loading}
            className="w-full btn-neon yellow font-semibold py-2.5 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {loading ? 'Inscription...' : "S’inscrire"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default RegisterPage;
