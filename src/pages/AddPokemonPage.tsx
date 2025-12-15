import { type FormEvent, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/api';
import { useAudio } from '../hooks/useAudio';
import { getErrorMessage } from '../utils/apiError';

interface CreatePokemonResponse {
  id: number;
}

const defaultForm = {
  species: '',
  name: '',
  level: 1,
  genderTypeCode: 'NOT_DEFINED',
  size: 1,
  weight: 1,
  isShiny: false,
};

const AddPokemonPage = () => {
  const { boxId } = useParams();
  const n = useNavigate();
  const [form, setForm] = useState<typeof defaultForm>(defaultForm);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const speciesRef = useRef<HTMLInputElement | null>(null);
  const { playCreatedSound } = useAudio();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault(); setError(null);
    // client-side validation
    if (!form.species || form.species.trim() === '') {
      setError("L'espèce est requise.");
      speciesRef.current?.focus();
      return;
    }
    if (Number(form.level) < 1 || Number(form.level) > 100) {
      setError('Le niveau doit être compris entre 1 et 100.');
      return;
    }
    setLoading(true);
    try {
      // 1. create pokemon
      const res = await api.post<CreatePokemonResponse>('/pokemons', {
        species: form.species,
        name: form.name || form.species,
        level: Number(form.level),
        genderTypeCode: form.genderTypeCode,
        size: Number(form.size),
        weight: Number(form.weight),
        isShiny: form.isShiny,
      });
      const id = res.data.id;
      // 2. assign to the selected box (Swagger supports boxId in PATCH)
      if (boxId) {
        await api.patch(`/pokemons/${id}`, { boxId: Number(boxId) });
      }
      playCreatedSound();
      n(`/pokemons/${id}`);
    } catch (error) {
      setError(getErrorMessage(error, 'Erreur lors de la création du Pokémon.'));
    } finally { setLoading(false); }
  };

  return (
    <section aria-labelledby="add-pkmn-title" className="max-w-xl mx-auto">
      <button
        type="button"
        onClick={() => n(-1)}
        className="pixel-button secondary mb-4 inline-flex items-center gap-2"
        data-sfx-out="true"
      >
        ← Retour
      </button>
      <h1 id="add-pkmn-title" className="text-2xl font-bold mb-4">Créer un Pokémon</h1>
  {error && <div role="alert" aria-live="assertive" className="mb-3 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}
      <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block">
          <span className="block mb-1">Nom</span>
          <input className="w-full px-3 py-2 rounded rounded glassy-input" value={form.name} onChange={(e)=>setForm(f=>({...f, name:e.target.value}))} />
        </label>
        <label className="block">
          <span className="block mb-1">Espèce</span>
                  <input aria-required ref={speciesRef} className="w-full px-3 py-2 rounded rounded glassy-input" value={form.species} onChange={(e)=>setForm(f=>({...f, species:e.target.value}))} />
        </label>

        <label className="block">
          <span className="block mb-1">Genre</span>
          <select className="w-full px-3 py-2 rounded rounded glassy-input" value={form.genderTypeCode} onChange={(e)=>setForm(f=>({...f, genderTypeCode:e.target.value}))}>
            <option value="MALE">MALE</option>
            <option value="FEMALE">FEMALE</option>
            <option value="NOT_DEFINED">NOT_DEFINED</option>
          </select>
        </label>
        <label className="block">
          <span className="block mb-1">Niveau</span>
          <input type="number" min={1} max={100} className="w-full px-3 py-2 rounded rounded glassy-input" value={form.level} onChange={(e)=>setForm(f=>({...f, level:Number(e.target.value)}))} />
        </label>
        <label className="block">
          <span className="block mb-1">Taille (cm)</span>
          <input type="number" min={1} className="w-full px-3 py-2 rounded rounded glassy-input" value={form.size} onChange={(e)=>setForm(f=>({...f, size:Number(e.target.value)}))} />
        </label>
        <label className="block">
          <span className="block mb-1">Poids (kg)</span>
          <input type="number" step="0.1" min={0.1} className="w-full px-3 py-2 rounded rounded glassy-input" value={form.weight} onChange={(e)=>setForm(f=>({...f, weight:Number(e.target.value)}))} />
        </label>
        <label className="flex items-center gap-2 col-span-full">
          <input type="checkbox" checked={form.isShiny} onChange={(e)=>setForm(f=>({...f, isShiny:e.target.checked}))} />
          <span>shiny</span>
        </label>
        <div className="col-span-full">
          <button disabled={!form.species || loading} className="w-full bg-yellow-400 text-slate-900 font-semibold py-2 rounded hover:bg-yellow-300 disabled:opacity-60">{loading? 'Création...' : 'Créer le Pokémon'}</button>
        </div>
      </form>
    </section>
  );
};

export default AddPokemonPage;
