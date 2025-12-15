import { useCallback, useEffect, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { createPortal } from 'react-dom';
import api from '../api/api';
import { type Box, type Pokemon } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useAudio } from '../hooks/useAudio';
import { getErrorMessage } from '../utils/apiError';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  pokemonId?: number | null;
  sourcePokemons?: Pokemon[];
  sourceBoxId?: number | null;
  onMoved?: (pokemonId: number) => void;
};

const MovePokemonModal = ({ isOpen, onClose, pokemonId, sourcePokemons, sourceBoxId, onMoved }: Props) => {
  const { trainerId } = useAuth();
  const { playCreatedSound } = useAudio();
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [selectedPokemonId, setSelectedPokemonId] = useState<number | null>(pokemonId ?? null);
  const [loadingBoxes, setLoadingBoxes] = useState(false);
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedPokemonId(pokemonId ?? (sourcePokemons && sourcePokemons[0]?.id) ?? null);
  }, [isOpen, pokemonId, sourcePokemons]);

  const fetchBoxes = useCallback(async () => {
    if (!trainerId) return;
    setLoadingBoxes(true);
    try {
      const res = await api.get<Box[]>(`/trainers/${trainerId}/boxes`);
      setBoxes(res.data ?? []);
      setError(null);
    } catch (error) {
      setError(getErrorMessage(error, 'Impossible de charger les boîtes.'));
      setBoxes([]);
    } finally {
      setLoadingBoxes(false);
    }
  }, [trainerId]);

  useEffect(() => {
    if (isOpen) void fetchBoxes();
  }, [isOpen, fetchBoxes]);

  const handleMove = async (destBoxId: number) => {
    if (selectedPokemonId == null) {
      setError('Aucun Pokémon sélectionné.');
      return;
    }
    setMoving(true);
    setError(null);
    try {
      await api.patch(`/pokemons/${selectedPokemonId}`, { boxId: Number(destBoxId) });
      playCreatedSound();
      onMoved?.(selectedPokemonId);
      onClose();
    } catch (error) {
      setError(getErrorMessage(error, 'Impossible de déplacer le Pokémon.'));
    } finally {
      setMoving(false);
    }
  };

  if (!isOpen) return null;

  const modal = (
    <div className="pokemon-edit-modal" role="dialog" aria-modal="true" onClick={(event: ReactMouseEvent<HTMLDivElement>) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="pokemon-edit-panel" onClick={(e) => e.stopPropagation()}>
        <div className="pokemon-edit-panel-header">
          <h2>Déplacer un Pokémon</h2>
          <button type="button" className="pokemon-edit-close icon-tooltip" onClick={onClose} aria-label="Fermer" title="Fermer">✕</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-lg font-semibold">Sélectionner le Pokémon</h3>
            {sourcePokemons && sourcePokemons.length > 0 ? (
              <ul className="space-y-2 mt-2">
                {sourcePokemons.map((p) => (
                  <li key={p.id}>
                    <label className={`inline-flex items-center gap-2 p-2 rounded cursor-pointer ${selectedPokemonId === p.id ? 'ring-2 ring-yellow-300' : 'hover:bg-slate-800/40'}`}>
                      <input
                        type="radio"
                        name="source-pkmn"
                        checked={selectedPokemonId === p.id}
                        onChange={() => setSelectedPokemonId(p.id ?? null)}
                      />
                      <span className="font-semibold">{p.name || p.species} <small className="text-xs">(Niv. {p.level})</small></span>
                    </label>
                  </li>
                ))}
              </ul>
            ) : selectedPokemonId ? (
              <p className="mt-2">Pokémon sélectionné: #{selectedPokemonId}</p>
            ) : (
              <p className="mt-2 text-sm text-slate-400">Aucun Pokémon source fourni.</p>
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold">Choisir la boîte de destination</h3>
            {loadingBoxes && <p className="mt-2">Chargement des boîtes…</p>}
            {error && <div role="alert" className="mb-2 p-2 rounded bg-red-900/40 text-red-200">{error}</div>}
            <ul className="mt-2 space-y-2 max-h-64 overflow-auto">
              {boxes.map((b) => (
                <li key={b.id}>
                  <div className="flex items-center justify-between gap-2 p-2 rounded bg-slate-800/10">
                    <div>
                      <div className="font-semibold">{b.name}</div>
                      <div className="text-xs text-slate-400">Boîte #{b.id}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        className="pixel-button"
                        disabled={moving || selectedPokemonId == null || b.id == null || b.id === sourceBoxId}
                        onClick={() => b.id && void handleMove(b.id)}
                      >
                        {b.id === sourceBoxId ? 'Déjà ici' : moving ? 'Déplacement…' : 'Déplacer ici'}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="pixel-button ghost" onClick={onClose}>Annuler</button>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
};

export default MovePokemonModal;
