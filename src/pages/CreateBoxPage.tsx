import { type FormEvent, useRef, useState } from 'react';
import api from '../api/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useAudio } from '../hooks/useAudio';
import { getErrorMessage } from '../utils/apiError';

const CreateBoxPage = () => {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const n = useNavigate();
  const { trainerId } = useAuth();
  const { playCreatedSound } = useAudio();
  const nameRef = useRef<HTMLInputElement | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault(); setError(null);
    if (!name || name.trim().length < 3) {
      setError('Le nom de la boîte doit contenir au moins 3 caractères.');
      nameRef.current?.focus();
      return;
    }
    setLoading(true);
    try {
      await api.post(`/trainers/${trainerId}/boxes`, { name });
      playCreatedSound();
      n('/boxes');
    } catch (error) {
      setError(getErrorMessage(error, 'Erreur lors de la création.'));
    } finally { setLoading(false); }
  };

  return (
    <section aria-labelledby="create-box-title" className="max-w-md mx-auto">
      <h1 id="create-box-title" className="text-2xl font-bold mb-4">Créer une boîte</h1>
  {error && <div role="alert" aria-live="assertive" className="mb-3 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}
      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block">
          <span className="block mb-1">Nom de la boîte</span>
          <input aria-required ref={nameRef} className="w-full px-3 py-2 rounded rounded glassy-input" value={name} onChange={(e)=>setName(e.target.value)} />
        </label>
        <button disabled={!name || loading} className="w-full bg-yellow-400 text-slate-900 font-semibold py-2 rounded hover:bg-yellow-300 disabled:opacity-60">{loading? 'Création...' : 'Créer la boîte'}</button>
      </form>
    </section>
  );
};

export default CreateBoxPage;
