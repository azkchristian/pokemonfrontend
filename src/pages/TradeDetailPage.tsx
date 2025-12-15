import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/api';
import { getErrorMessage } from '../utils/apiError';

type Status = 'PROPOSITION' | 'ACCEPTED' | 'DECLINED';

interface TradeDetail {
  id: number;
  statusCode: Status;
  sender: { id: number; pokemons: number[] };
  receiver: { id: number; pokemons: number[] };
}

const TradeDetailPage = () => {
  const { tradeId } = useParams();
  const [trade, setTrade] = useState<TradeDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const n = useNavigate();

  const load = useCallback(async () => {
    try {
      const res = await api.get<TradeDetail>(`/trades/${tradeId}`);
      setTrade(res.data);
      setError(null);
    } catch (error) { setError(getErrorMessage(error, 'Erreur de chargement.')); }
  }, [tradeId]);

  useEffect(() => {
    const timeout = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  const me = Number(localStorage.getItem('trainerId')) || null;
  const iAmReceiver = trade && me === trade.receiver.id;
  const canAnswer = iAmReceiver && trade?.statusCode === 'PROPOSITION';

  const answer = async (statusCode: 'ACCEPTED' | 'DECLINED') => {
    try {
      await api.patch(`/trades/${tradeId}`, { statusCode });
      await load();
    } catch (error) { setError(getErrorMessage(error, 'Erreur lors de la mise à jour.')); }
  };

  if (!trade) return <p>Chargement...</p>;

  return (
    <section aria-labelledby="trade-title">
      <div className="flex items-center justify-between mb-4">
        <h1 id="trade-title" className="text-2xl font-bold">Échange #{trade.id}</h1>
        <button onClick={() => n(-1)} className="underline">Retour</button>
      </div>
      {error && <div role="alert" className="mb-3 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 themed-panels">
        <div className="themed-card">
          <h2 className="font-semibold mb-2 themed-text">Vous ({trade.sender.id === me ? 'envoyeur·euse' : 'receveur·euse'})</h2>
          <div className="flex gap-2 flex-wrap">
            {trade.sender.pokemons.map((id) => (
              <Link key={id} to={`/pokemons/${id}`} className="px-2 py-1 rounded glassy-pill">Pokémon #{id}</Link>
            ))}
          </div>
        </div>
        <div className="themed-card">
          <h2 className="font-semibold mb-2 themed-text">Partenaire</h2>
          <div className="flex gap-2 flex-wrap">
            {trade.receiver.pokemons.map((id) => (
              <Link key={id} to={`/pokemons/${id}`} className="px-2 py-1 rounded glassy-pill">Pokémon #{id}</Link>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 themed-text">Statut: <strong>{trade.statusCode}</strong></div>
      {canAnswer && (
        <div className="mt-3 flex gap-2">
          <button onClick={()=>answer('ACCEPTED')} className="px-3 py-2 rounded bg-emerald-500 text-slate-900">Accepter l’échange</button>
          <button onClick={()=>answer('DECLINED')} className="px-3 py-2 rounded bg-red-600 text-white">Refuser l’échange</button>
        </div>
      )}
    </section>
  );
};

export default TradeDetailPage;
