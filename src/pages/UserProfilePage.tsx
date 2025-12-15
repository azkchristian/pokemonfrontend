import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/api';
import { type Trainer } from '../types';
import { getErrorMessage } from '../utils/apiError';

const UserProfilePage = () => {
  const { trainerId } = useParams();
  const [trainer, setTrainer] = useState<Trainer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const me = Number(localStorage.getItem('trainerId')) || null;
  const n = useNavigate();

  const load = useCallback(async () => {
    try {
      const res = await api.get<Trainer>(`/trainers/${trainerId}`);
      setTrainer(res.data);
      setError(null);
    } catch (error) { setError(getErrorMessage(error, 'Erreur de chargement.')); }
  }, [trainerId]);
  useEffect(() => {
    const timeout = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  if (!trainer) return <p>Chargement...</p>;

  return (
    <section aria-labelledby="profile-title">
      <div className="flex items-center justify-between mb-4">
        <h1 id="profile-title" className="text-2xl font-bold">Profil</h1>
        <button onClick={() => n(-1)} className="underline">Retour</button>
      </div>
      {error && <div role="alert" className="mb-3 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}
      <div className="space-y-2">
        <div>Prénom: <strong>{trainer.firstName}</strong></div>
        <div>Nom: <strong>{trainer.lastName}</strong></div>
        <div>Date de naissance: <strong>{trainer.birthDate}</strong></div>
        <div>Login: <strong>{trainer.login}</strong></div>
      </div>
      {me === trainer.id && (
        <div className="mt-4">
          <Link to="/profile/edit" className="px-3 py-2 rounded glassy-input text-white">Modifier mes informations</Link>
        </div>
      )}
    </section>
  );
};

export default UserProfilePage;
