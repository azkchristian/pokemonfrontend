import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { type Pokemon } from '../types';
import { getErrorMessage } from '../utils/apiError';

const PAGE_SIZE = 20;

const SearchPokemonsPage = () => {
  const [filters, setFilters] = useState({
    species: '',
    levelMin: '',
    levelMax: '',
    sizeMin: '',
    sizeMax: '',
    weightMin: '',
    weightMax: '',
    isShiny: '',
  });
  const [page, setPage] = useState(0);
  const [list, setList] = useState<Pokemon[]>([]);
  const [error, setError] = useState<string | null>(null);

  const params = useMemo(() => {
    const p: Record<string, string | number> = { page, pageSize: PAGE_SIZE };
    Object.entries(filters).forEach(([k,v]) => { if (v !== '' && v !== undefined) p[k] = v; });
    return p;
  }, [filters, page]);

  const load = useCallback(async () => {
    try {
      // Client-side validation: ensure min <= max for numeric ranges
      const lvlMin = Number(filters.levelMin || 0);
      const lvlMax = Number(filters.levelMax || 0);
      const sizeMin = Number(filters.sizeMin || 0);
      const sizeMax = Number(filters.sizeMax || 0);
      const weightMin = Number(filters.weightMin || 0);
      const weightMax = Number(filters.weightMax || 0);

      if ((filters.levelMin !== '' && filters.levelMax !== '' && lvlMin > lvlMax) ||
          (filters.sizeMin !== '' && filters.sizeMax !== '' && sizeMin > sizeMax) ||
          (filters.weightMin !== '' && filters.weightMax !== '' && weightMin > weightMax)) {
        setError('Veuillez vérifier les plages numériques : la valeur minimale doit être inférieure ou égale à la maximale.');
        setList([]);
        return;
      }

      const res = await api.get<Pokemon[]>('/pokemons', { params });
      // Ensure we never display more than PAGE_SIZE items per page
      const data: Pokemon[] = res.data ?? [];
      setList(data.slice(0, PAGE_SIZE));
      setError(null);
    } catch (error) { setError(getErrorMessage(error, 'Erreur de chargement.')); setList([]); }
  }, [filters, params]);

  useEffect(() => {
    const timeout = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  return (
    <section aria-labelledby="search-pkmn-title">
      <h1 id="search-pkmn-title" className="text-2xl font-bold mb-4">Chercher un Pokémon</h1>
  {error && <div role="alert" aria-live="assertive" className="mb-3 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <input placeholder="Espèce" className="px-3 py-2 rounded rounded glassy-input" value={filters.species} onChange={(e)=>setFilters(f=>({...f, species:e.target.value}))} />
        <input placeholder="Niveau min" type="number" className="px-3 py-2 rounded rounded glassy-input" value={filters.levelMin} onChange={(e)=>setFilters(f=>({...f, levelMin:e.target.value}))} />
        <input placeholder="Niveau max" type="number" className="px-3 py-2 rounded rounded glassy-input" value={filters.levelMax} onChange={(e)=>setFilters(f=>({...f, levelMax:e.target.value}))} />
        <select className="px-3 py-2 rounded rounded glassy-input" value={filters.isShiny} onChange={(e)=>setFilters(f=>({...f, isShiny:e.target.value}))}>
          <option value="">shiny ?</option>
          <option value="true">Oui</option>
          <option value="false">Non</option>
        </select>
        <input placeholder="Taille min" type="number" className="px-3 py-2 rounded rounded glassy-input" value={filters.sizeMin} onChange={(e)=>setFilters(f=>({...f, sizeMin:e.target.value}))} />
        <input placeholder="Taille max" type="number" className="px-3 py-2 rounded rounded glassy-input" value={filters.sizeMax} onChange={(e)=>setFilters(f=>({...f, sizeMax:e.target.value}))} />
        <input placeholder="Poids min" type="number" className="px-3 py-2 rounded rounded glassy-input" value={filters.weightMin} onChange={(e)=>setFilters(f=>({...f, weightMin:e.target.value}))} />
        <input placeholder="Poids max" type="number" className="px-3 py-2 rounded rounded glassy-input" value={filters.weightMax} onChange={(e)=>setFilters(f=>({...f, weightMax:e.target.value}))} />

      </div>
      <div className="space-y-2">
        {list.map((p) => (
          <div key={p.id} className="flex items-center justify-between border border-slate-800 rounded p-3 glassy-input">
            <div>
              <div className="font-semibold"><Link to={`/pokemons/${p.id}`} className="hover:underline">{p.name} ({p.species})</Link></div>
              <div className=" ">Niveau {p.level} · {p.genderTypeCode} · {p.isShiny ? 'shiny' : 'Normal'}</div>
            </div>
            <Link to={`/trades/new?receiverId=${p.trainerId}&want=${p.id}`} className="px-3 py-2 rounded bg-amber-400 text-slate-900">Échanger</Link>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-4">
        <button onClick={()=>setPage((p)=>Math.max(p-1,0))} disabled={page===0} className="px-3 py-2 rounded glassy-input disabled:opacity-50">Précédents</button>
        <span>Page {page+1}</span>
        <button onClick={()=>setPage((p)=>p+1)} className="px-3 py-2 rounded glassy-input">Suivants</button>
      </div>
    </section>
  );
};

export default SearchPokemonsPage;
