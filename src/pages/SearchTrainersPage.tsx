import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { getErrorMessage } from '../utils/apiError';

const PAGE_SIZE = 20;

interface TrainerRow { id: number; firstName: string; lastName: string; login: string }

const SearchTrainersPage = () => {
  const [filters, setFilters] = useState({ firstName:'', lastName:'', login:'' });
  const [page, setPage] = useState(0);
  const [list, setList] = useState<TrainerRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const params = useMemo(() => {
    const p: Record<string, string | number> = { page, pageSize: PAGE_SIZE };
    Object.entries(filters).forEach(([k,v]) => { if (v) p[k] = v; });
    return p;
  }, [filters, page]);

  const load = useCallback(async () => {
    try {
      const res = await api.get<TrainerRow[]>('/trainers', { params });
      setList(res.data);
      setError(null);
    } catch (error) { setError(getErrorMessage(error, 'Erreur de chargement.')); }
  }, [params]);

  useEffect(() => {
    const timeout = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  return (
    <section aria-labelledby="search-trainers-title">
      <h1 id="search-trainers-title" className="text-2xl font-bold mb-4">Chercher un·e Dresseur·euse</h1>
      {error && <div role="alert" className="mb-3 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 themed-inputs">
        <input placeholder="Prénom" className="px-3 py-2 rounded glassy-input" value={filters.firstName} onChange={(e)=>setFilters(f=>({...f, firstName:e.target.value}))} />
        <input placeholder="Nom" className="px-3 py-2 rounded glassy-input" value={filters.lastName} onChange={(e)=>setFilters(f=>({...f, lastName:e.target.value}))} />
        <input placeholder="Login" className="px-3 py-2 rounded glassy-input" value={filters.login} onChange={(e)=>setFilters(f=>({...f, login:e.target.value}))} />
      </div>
      <div className="space-y-2">
        {list.map((t) => (
          <div key={t.id} className="flex items-center justify-between border themed-card">
            <div>
              <div className="font-semibold themed-text"><Link to={`/trainers/${t.id}`} className="hover:underline">{t.firstName} {t.lastName}</Link></div>
              <div className="text-sm themed-muted">{t.login}</div>
            </div>
            <Link to={`/trades/new?receiverId=${t.id}`} className="px-3 py-2 rounded bg-amber-400 text-slate-900">Échanger</Link>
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

export default SearchTrainersPage;
