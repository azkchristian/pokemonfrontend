import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { getErrorMessage } from '../utils/apiError';

const PAGE_SIZE = 20;

type Status = 'PROPOSITION' | 'ACCEPTED' | 'DECLINED';

interface TradeRow { id: number; statusCode: Status; sender: { id: number }; receiver: { id: number } }

const TradesListPage = () => {
  const [page, setPage] = useState(0);
  const [orderBy, setOrderBy] = useState<'ASC' | 'DESC'>('DESC');
  const [statusCode, setStatus] = useState<'' | Status>('');
  const [list, setList] = useState<TradeRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const trainerId: number | null = Number(localStorage.getItem('trainerId')) || null;

  const params = useMemo(() => {
    const p: Record<string, string | number> = { page, pageSize: PAGE_SIZE, orderBy };
    if (statusCode) p.statusCode = statusCode;
    return p;
  }, [page, orderBy, statusCode]);

  const load = useCallback(async () => {
    try {
      if (!trainerId) return;
      const res = await api.get<TradeRow[]>(`/trainers/${trainerId}/trades`, { params });
      // Ensure we only show trades where the current trainer is sender or receiver
      const data: TradeRow[] = res.data ?? [];
      const filtered = data.filter((t) => (t.sender?.id === trainerId) || (t.receiver?.id === trainerId));
      setList(filtered);
      setError(null);
    } catch (error) { setError(getErrorMessage(error, 'Erreur de chargement.')); }
  }, [params, trainerId]);

  useEffect(() => {
    const timeout = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  const toggleOrder = () => setOrderBy((o) => (o === 'DESC' ? 'ASC' : 'DESC'));

  return (
    <section aria-labelledby="trades-title">
      <div className="flex items-center justify-between mb-4">
        <h1 id="trades-title" className="text-2xl font-bold">Mes échanges</h1>
        <button onClick={toggleOrder} className="px-3 py-2 rounded glassy-input">{orderBy === 'DESC' ? 'Du plus ancien au plus récent' : 'Du plus récent au plus ancien'}</button>
      </div>
      <div className="flex gap-2 mb-4">
        <select className="px-3 py-2 rounded rounded glassy-input" value={statusCode} onChange={(e)=>setStatus(e.target.value as Status | '')}>
          <option value="">Tous les statuts</option>
          <option value="PROPOSITION">PROPOSITION</option>
          <option value="ACCEPTED">ACCEPTED</option>
          <option value="DECLINED">DECLINED</option>
        </select>
      </div>
      {error && <div role="alert" aria-live="assertive" className="mb-3 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}
      <div className="space-y-2">
        {list.map((t) => (
          <Link to={`/trades/${t.id}`} key={t.id} className="block border border-slate-800 rounded p-3 glassy-input hover:glassy-input">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">Échange #{t.id}</div>
                <div className=" ">Statut: {t.statusCode}</div>
              </div>
              {t.statusCode === 'PROPOSITION' && (
                <span className="text-amber-300">À répondre</span>
              )}
            </div>
          </Link>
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

export default TradesListPage;
