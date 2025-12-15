import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type MouseEvent, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/api';
import { type Pokemon, type Trainer } from '../types';
import { useAuth } from '../hooks/useAuth';
import MovePokemonModal from '../components/MovePokemonModal';
import { getErrorMessage } from '../utils/apiError';

const FALLBACK_SPRITE = 'https://img.pokemondb.net/sprites/home/normal/ditto.png';

const sanitizeSpeciesName = (value: string) => {
    if (!value) return 'ditto';  // Si la valeur est invalide ou vide, retourner 'ditto' comme fallback
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')   // Supprimer les accents
        .replace(/♀/gi, '-f')              // Remplacer le symbole féminin
        .replace(/♂/gi, '-m')              // Remplacer le symbole masculin
        .toLowerCase()                     // Mettre en minuscules
        .replace(/[^a-z0-9]+/g, '-')       // Remplacer les caractères non alphanumériques par des tirets
        .replace(/(^-|-$)/g, '');          // Supprimer les tirets au début et à la fin
};

const buildSpriteUrl = (pokemon: Pokemon) => {
    const speciesName = sanitizeSpeciesName(pokemon.name);  // Nettoyage du nom de l'espèce
    const variant = pokemon.isShiny ? 'shiny' : 'normal';
    
    return `https://img.pokemondb.net/sprites/home/${variant}/${speciesName}.png`;
};

type PokemonFormState = Pick<Pokemon, 'name' | 'species' | 'level' | 'genderTypeCode' | 'size' | 'weight' | 'isShiny'>;

const fallbackNumber = (value: number, backup: number) => (Number.isFinite(value) ? value : backup);


const PokemonDetailPage = () => {
  const { pokemonId } = useParams();
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [owner, setOwner] = useState<Trainer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formValues, setFormValues] = useState<PokemonFormState | null>(null);
  const { trainerId } = useAuth();
  const n = useNavigate();

  const load = useCallback(async () => {
    try {
      const res = await api.get<Pokemon>(`/pokemons/${pokemonId}`);
      setPokemon(res.data);
      const tr = await api.get<Trainer>(`/trainers/${res.data.trainerId}`);
      setOwner(tr.data);
    } catch (error) { setError(getErrorMessage(error, 'Erreur de chargement.')); }
  }, [pokemonId]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (pokemon) {
      setFormValues({
        name: pokemon.name,
        species: pokemon.species,
        level: pokemon.level,
        genderTypeCode: pokemon.genderTypeCode,
        size: pokemon.size,
        weight: pokemon.weight,
        isShiny: pokemon.isShiny,
      });
    }
  }, [pokemon]);

  const canEdit = pokemon && trainerId === pokemon.trainerId;
  const spriteUrl = useMemo(() => (pokemon ? buildSpriteUrl(pokemon) : null), [pokemon]);

  const handleSpriteError = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    if (img.dataset.fallback === 'true') return;
    img.dataset.fallback = 'true';
    img.src = FALLBACK_SPRITE;
  };

  const onDelete = async () => {
    if (!confirm('Supprimer le Pokémon ?')) return;
    try {
      await api.delete(`/pokemons/${pokemonId}`);
      if (pokemon?.boxId && pokemon?.trainerId) n(`/trainers/${pokemon.trainerId}/boxes/${pokemon.boxId}`);
      else n('/boxes');
    } catch (error) { setError(getErrorMessage(error, 'Suppression impossible.')); }
  };

  const handleStartEditing = () => {
    if (!pokemon) return;
    setIsEditing(true);
  };

  const handleCancelEditing = () => {
    setIsSubmitting(false);
    if (pokemon) {
      setFormValues({
        name: pokemon.name,
        species: pokemon.species,
        level: pokemon.level,
        genderTypeCode: pokemon.genderTypeCode,
        size: pokemon.size,
        weight: pokemon.weight,
        isShiny: pokemon.isShiny,
      });
    }
    setIsEditing(false);
  };

  const handleFieldChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!formValues) return;
    const target = event.target;
    const { name, value } = target;
    let parsed: string | number | boolean = value;

    if (target instanceof HTMLInputElement && target.type === 'checkbox') {
      parsed = target.checked;
    } else if (target instanceof HTMLInputElement && target.type === 'number') {
      parsed = Number(target.value);
    }

    setFormValues({ ...formValues, [name]: parsed });
  };

  const handleSubmitEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formValues) return;
    if (!pokemon) return;
    setIsSubmitting(true);
    try {
      const payload = {
        name: formValues.name.trim() || pokemon.name,
        species: formValues.species.trim() || pokemon.species,
        level: fallbackNumber(Number(formValues.level), pokemon.level),
        genderTypeCode: formValues.genderTypeCode,
        size: fallbackNumber(Number(formValues.size), pokemon.size),
        weight: fallbackNumber(Number(formValues.weight), pokemon.weight),
        isShiny: Boolean(formValues.isShiny),
      };
      await api.patch(`/pokemons/${pokemonId}`, payload);
      await load();
      setIsEditing(false);
    } catch (error) {
      setError(getErrorMessage(error, 'Mise à jour impossible.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      handleCancelEditing();
    }
  };

  if (!pokemon) return <p>Chargement...</p>;

  return (
    <section aria-labelledby="pkmn-title" className="pokemon-detail">
      <div className="pokemon-detail-header">
        <div>
          <p className="pokemon-detail-back">
            <button onClick={() => window.history.back()} className="pixel-button ghost">◀ Retour</button>
          </p>
          <h1 id="pkmn-title" className="pokemon-detail-title">{pokemon.name} <span>({pokemon.species})</span></h1>
          <p className="pokemon-detail-subtitle">ID #{pokemon.id} · Box #{pokemon.boxId ?? '—'}</p>
        </div>
        {canEdit && (
          <div className="pokemon-detail-actions">
            <button onClick={() => setShowMoveModal(true)} className="pixel-button">Déplacer le Pokémon</button>
            <button onClick={handleStartEditing} className="pixel-button">Modifier le Pokémon</button>
            <button onClick={onDelete} className="pixel-button danger">Supprimer</button>
          </div>
        )}

        <MovePokemonModal
          isOpen={showMoveModal}
          onClose={() => setShowMoveModal(false)}
          pokemonId={pokemon.id}
          sourceBoxId={pokemon.boxId ?? null}
          onMoved={() => { void load(); }}
        />
      </div>
      {error && <div role="alert" className="pokemon-detail-error">{error}</div>}

      <div className="pokemon-detail-grid">
        <div className="pokemon-detail-card">
          <dl>
            <div>
              <dt>Niveau</dt>
              <dd>{pokemon.level}</dd>
            </div>
            <div>
              <dt>Genre</dt>
              <dd>{pokemon.genderTypeCode}</dd>
            </div>
            <div>
              <dt>Taille</dt>
              <dd>{pokemon.size} cm</dd>
            </div>
            <div>
              <dt>Poids</dt>
              <dd>{pokemon.weight} kg</dd>
            </div>
            <div>
              <dt>Shiny</dt>
              <dd>{pokemon.isShiny ? 'Oui' : 'Non'}</dd>
            </div>
            {owner && (
              <div>
                <dt>Propriétaire</dt>
                <dd><Link to={`/trainers/${owner.id}`}>{owner.firstName} {owner.lastName}</Link></dd>
              </div>
            )}
          </dl>
        </div>
        <div className="pokemon-sprite-panel">
          {spriteUrl && (
            <>
              <img
                src={spriteUrl}
                alt={`Illustration de ${pokemon.name}`}
                className="pokemon-sprite-img"
                onError={handleSpriteError}
              />
              <span className="pokemon-sprite-shadow" aria-hidden="true" />
            </>
          )}
        </div>
      </div>
      {canEdit && isEditing && formValues && (
        <div className="pokemon-edit-modal" role="dialog" aria-modal="true" aria-labelledby="pokemon-edit-title" onClick={handleModalBackdropClick}>
          <div className="pokemon-edit-panel" onClick={(event) => event.stopPropagation()}>
            <div className="pokemon-edit-panel-header">
              <h2 id="pokemon-edit-title">Modifier les attributs</h2>
              <button type="button" className="pokemon-edit-close icon-tooltip" onClick={handleCancelEditing} aria-label="Fermer" title="Fermer">✕</button>
            </div>
            <form className="pokemon-edit-form" onSubmit={handleSubmitEdit}>
              <label>
                Nom
                <input type="text" name="name" value={formValues.name} onChange={handleFieldChange} required className="input" />
              </label>
              <label>
                Espèce
                <input type="text" name="species" value={formValues.species} onChange={handleFieldChange} required className="input" />
              </label>
              <label>
                Niveau
                <input type="number" name="level" value={formValues.level} min={1} max={100} onChange={handleFieldChange} required className="input" />
              </label>
              <label>
                Genre
                <select name="genderTypeCode" value={formValues.genderTypeCode} onChange={handleFieldChange} className="input">
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Femelle</option>
                  <option value="NOT_DEFINED">Non défini</option>
                </select>
              </label>
              <label>
                Taille (cm)
                <input type="number" name="size" value={formValues.size} min={0} step={0.1} onChange={handleFieldChange} className="input" />
              </label>
              <label>
                Poids (kg)
                <input type="number" name="weight" value={formValues.weight} min={0} step={0.1} onChange={handleFieldChange} className="input" />
              </label>
              <label className="pokemon-edit-checkbox">
                <input type="checkbox" name="isShiny" checked={formValues.isShiny} onChange={handleFieldChange} />
                Shiny
              </label>
              <div className="pokemon-edit-actions">
                <button type="submit" className="pixel-button" disabled={isSubmitting}>{isSubmitting ? 'Enregistrement…' : 'Enregistrer'}</button>
                <button type="button" className="pixel-button ghost" onClick={handleCancelEditing} disabled={isSubmitting}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default PokemonDetailPage;
