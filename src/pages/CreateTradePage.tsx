import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/api';
import { type Pokemon, type Trainer } from '../types';
import { useAudio } from '../hooks/useAudio';
import { getErrorMessage } from '../utils/apiError';

const SLOT_COUNT = 6;

const CreateTradePage = () => {
  const [params] = useSearchParams();
  const [me, setMe] = useState<Trainer | null>(null);
  const [receiver, setReceiver] = useState<Trainer | null>(null);
  const [myPokemons, setMyPokemons] = useState<Pokemon[]>([]);
  const [receiverPokemons, setReceiverPokemons] = useState<Pokemon[]>([]);
  const [offer, setOffer] = useState<number[]>([]);
  const [want, setWant] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const n = useNavigate();
  const { playCreatedSound } = useAudio();

  const receiverId = Number(params.get('receiverId')) || null;
  const presetWant = params.get('want');

  const load = useCallback(async () => {
    try {
      const meId = Number(localStorage.getItem('trainerId'));
      const meT = await api.get<Trainer>(`/trainers/${meId}`);
      setMe(meT.data);
      const myP = await api.get<Pokemon[]>(`/trainers/${meId}/pokemons`);
      setMyPokemons(myP.data);
      if (receiverId) {
        const rT = await api.get<Trainer>(`/trainers/${receiverId}`);
        setReceiver(rT.data);
        const rP = await api.get<Pokemon[]>(`/trainers/${receiverId}/pokemons`);
        setReceiverPokemons(rP.data);
      }
      if (presetWant) setWant([Number(presetWant)]);
      setError(null);
    } catch (error) { setError(getErrorMessage(error, 'Erreur de chargement.')); }
  }, [receiverId, presetWant]);

  useEffect(() => {
    const timeout = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(timeout);
  }, [load]);

  const pick = (list: number[], setList: (ids: number[]) => void, id: number) => {
    if (list.includes(id)) setList(list.filter((i) => i !== id));
    else if (list.length < SLOT_COUNT) setList([...list, id]);
  };

  const submit = async () => {
    try {
      // Prevent bad requests from malformed input
      if (!receiverId) {
        setError('Receveur·euse invalide.');
        return;
      }
      if (!offer.length && !want.length) {
        setError('Vous devez sélectionner au moins un Pokémon offert ou demandé.');
        return;
      }

      await api.post('/trades', { receiverId, pokemonsOfferedIds: offer, pokemonsWantedIds: want });
      playCreatedSound();
      setError(null);
      n('/trades');
    } catch (error) { setError(getErrorMessage(error, 'Création impossible.')); }
  };

  return (
    <section aria-labelledby="trade-new-title">
      <h1 id="trade-new-title" className="text-2xl font-bold mb-4">Créer un échange</h1>
      {error && <div role="alert" aria-live="assertive" className="mb-3 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 className="font-semibold mb-1">Moi</h2>
          <div className="  mb-2">{me?.firstName} {me?.lastName} · {me?.login}</div>
          <div className="grid grid-cols-2 gap-2">
            {myPokemons.map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={()=>pick(offer, setOffer, p.id!)}
                className={`text-left px-2 py-2 rounded border ${offer.includes(p.id!) ? 'border-amber-400 trade-selected' : 'border-slate-800'} glassy-input`}
              >
                {p.name} ({p.species})
              </button>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-semibold mb-1">Receveur·euse</h2>
          <div className="  mb-2">{receiver?.firstName} {receiver?.lastName} · {receiver?.login}</div>
          <div className="grid grid-cols-2 gap-2">
            {receiverPokemons.map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={()=>pick(want, setWant, p.id!)}
                className={`text-left px-2 py-2 rounded border ${want.includes(p.id!) ? 'border-amber-400 trade-selected' : 'border-slate-800'} glassy-input`}
              >
                {p.name} ({p.species})
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <button disabled={!receiverId || (!offer.length && !want.length)} onClick={submit} className="px-3 py-2 rounded bg-amber-400 text-slate-900 disabled:opacity-50">Envoyer la proposition d’échange</button>
      </div>
    </section>
  );
};

export default CreateTradePage;
