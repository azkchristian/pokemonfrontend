import { type FormEvent, useCallback, useEffect, useState } from 'react';
import api from '../api/api';
import { useNavigate } from 'react-router-dom';
import { type Trainer } from '../types';
import { getErrorMessage } from '../utils/apiError';

type UpdateTrainerPayload = Pick<Trainer, 'firstName' | 'lastName' | 'birthDate'> & {
  password?: string;
};

const EditProfilePage = () => {
  const meId = Number(localStorage.getItem('trainerId'));
  const n = useNavigate();
  const [trainer, setTrainer] = useState<Trainer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ firstName:'', lastName:'', birthDate:'', password:'', confirm:'' });
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get<Trainer>(`/trainers/${meId}`);
      setTrainer(res.data);
      setForm((f) => ({ ...f, firstName: res.data.firstName, lastName: res.data.lastName, birthDate: res.data.birthDate }));
      setError(null);
    } catch (error) { setError(getErrorMessage(error, 'Erreur de chargement.')); }
  }, [meId]);

  useEffect(()=>{ void load(); }, [load]);

  const disabled = form.password !== form.confirm || loading;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault(); setError(null); setLoading(true);
    try {
      const payload: UpdateTrainerPayload = { firstName: form.firstName, lastName: form.lastName, birthDate: form.birthDate };
      if (form.password) payload.password = form.password;
      await api.patch(`/trainers/${meId}`, payload);
      n(`/trainers/${meId}`);
    } catch (error) { setError(getErrorMessage(error, 'Mise à jour impossible.')); }
    finally { setLoading(false); }
  };

  if (!trainer) return <p>Chargement...</p>;

  return (
    <section aria-labelledby="edit-profile-title" className="max-w-md mx-auto">
      <h1 id="edit-profile-title" className="text-2xl font-bold mb-4">Modifier mes informations</h1>
      {error && <div role="alert" className="mb-3 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}
      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block">
          <span className="block mb-1">Prénom</span>
          <input className="w-full px-3 py-2 rounded rounded glassy-input" value={form.firstName} onChange={(e)=>setForm(f=>({...f, firstName:e.target.value}))} />
        </label>
        <label className="block">
          <span className="block mb-1">Nom de famille</span>
          <input className="w-full px-3 py-2 rounded rounded glassy-input" value={form.lastName} onChange={(e)=>setForm(f=>({...f, lastName:e.target.value}))} />
        </label>
        <label className="block">
          <span className="block mb-1">Date de naissance</span>
          <input type="date" className="w-full px-3 py-2 rounded rounded glassy-input" value={form.birthDate} onChange={(e)=>setForm(f=>({...f, birthDate:e.target.value}))} />
        </label>
        <label className="block">
          <span className="block mb-1">Mot de passe</span>
          <input type="password" className="w-full px-3 py-2 rounded rounded glassy-input" value={form.password} onChange={(e)=>setForm(f=>({...f, password:e.target.value}))} />
        </label>
        <label className="block">
          <span className="block mb-1">Confirmer le mot de passe</span>
          <input type="password" aria-invalid={form.password!==form.confirm} className="w-full px-3 py-2 rounded rounded glassy-input" value={form.confirm} onChange={(e)=>setForm(f=>({...f, confirm:e.target.value}))} />
        </label>
        {form.password !== form.confirm && (
          <p className="text-red-300" role="alert">Les mots de passe ne sont pas identiques.</p>
        )}
        <button disabled={disabled} className="w-full bg-yellow-400 text-slate-900 font-semibold py-2 rounded hover:bg-yellow-300 disabled:opacity-60">{loading? 'Mise à jour...' : 'Modifier mes informations'}</button>
      </form>
    </section>
  );
};

export default EditProfilePage;
