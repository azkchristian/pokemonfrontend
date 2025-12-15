import { useCallback, useEffect, useState } from 'react';
import { type Pokemon } from '../types';
import api from '../api/api';
import { useAuth } from '../hooks/useAuth';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../utils/apiError';

interface BoxDetailResponse {
  name: string;
  pokemons: Pokemon[];
}

const BoxDetailPage = () => {
  const { trainerId: selfId } = useAuth();
  const { trainerId: routeTrainerId, boxId } = useParams();
  const trainerId = Number(routeTrainerId);
  const isSelf = selfId === trainerId;
  const n = useNavigate();

  const [name, setName] = useState('');
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get<BoxDetailResponse>(`/trainers/${trainerId}/boxes/${boxId}`);
      setName(res.data.name);
      setPokemons(res.data.pokemons);
      setError(null);
    } catch (error) {
      setError(getErrorMessage(error, 'Erreur de chargement.'));
    }
  }, [trainerId, boxId]);

  useEffect(() => {
    const timeout = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  const onRename = async () => {
    const newName = prompt('Nouveau nom de la boîte', name);
    if (!newName) return;
    try {
      await api.patch(`/trainers/${trainerId}/boxes/${boxId}`, { name: newName });
      setName(newName);
    } catch (error) { setError(getErrorMessage(error, 'Erreur lors du renommage.')); }
  };

  const onDelete = async () => {
    if (!confirm('Supprimer la boîte ?')) return;
    try {
      await api.delete(`/trainers/${trainerId}/boxes/${boxId}`);
      n('/boxes');
    } catch (error) { setError(getErrorMessage(error, 'Erreur lors de la suppression.')); }
  };

  return (
    <section aria-labelledby="box-title">
      <div className="flex items-center justify-between mb-3">
        <h1 id="box-title" className="text-2xl font-bold">{name || 'Boîte'}</h1>
        <Link to={`/trainers/${trainerId}/boxes`} className="underline">Retour</Link>
      </div>
      {error && <div role="alert" className="mb-3 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}
      {isSelf && (
        <div className="flex gap-2 mb-4">
          <Link to={`/boxes/${boxId}/pokemons/new`} className="px-3 py-2 rounded glassy-input text-slate-900">Ajout d’un Pokémon</Link>
          <button onClick={onRename} className="px-3 py-2 rounded glassy-input text-white">Renommer la boîte</button>
          <button onClick={onDelete} className="px-3 py-2 rounded glassy-input text-white">Suppression de la boîte</button>
        </div>
      )}
      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {pokemons.map((p) => (
          <li key={p.id} className="border border-slate-800 rounded p-4 glassy-input">
            <Link to={`/pokemons/${p.id}`} className="font-semibold hover:underline">{p.name} ({p.species})</Link>
            <div className="  mt-1">Niveau {p.level} · {p.genderTypeCode} · {p.isShiny ? 'shiny' : 'Normal'}</div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default BoxDetailPage;
