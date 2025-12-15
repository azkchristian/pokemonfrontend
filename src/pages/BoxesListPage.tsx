import { useCallback, useEffect, useMemo, useState, type MouseEvent, type SyntheticEvent } from 'react';
import MovePokemonModal from '../components/MovePokemonModal';
import { Link, useParams } from 'react-router-dom';
import api from '../api/api';
import { type Box, type Pokemon } from '../types';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/apiError';

interface BoxWithPokemons extends Box {
	pokemons: Pokemon[];
}


const SLOT_COUNT = 30;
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

const BoxesListPage = () => {
	const { trainerId: selfId } = useAuth();
	const { trainerId: routeTrainerId } = useParams();
	const trainerId = routeTrainerId ? Number(routeTrainerId) : selfId!;
	const isSelf = selfId === trainerId;

	const [boxes, setBoxes] = useState<Box[]>([]);
	const [selectedIndex, setSelectedIndex] = useState(0);
	const [showMoveModal, setShowMoveModal] = useState(false);
	const [currentName, setCurrentName] = useState('');
	const [currentPokemons, setCurrentPokemons] = useState<Pokemon[]>([]);
	const [isLoadingBox, setIsLoadingBox] = useState(false);
	const [showAllBoxes, setShowAllBoxes] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchBoxes = useCallback(async () => {
		try {
			const res = await api.get<Box[]>(`/trainers/${trainerId}/boxes`);
			setBoxes(res.data);
			setError(null);
		} catch (error) {
			setBoxes([]);
			setError(getErrorMessage(error, 'Erreur lors du chargement des boîtes.'));
		}
	}, [trainerId]);

	const loadBoxByIndex = useCallback(async (index: number) => {
		const target = boxes[index];
		if (!target?.id) return;
		setIsLoadingBox(true);
		try {
			const res = await api.get<BoxWithPokemons>(`/trainers/${trainerId}/boxes/${target.id}`);
			setSelectedIndex(index);
			setCurrentName(res.data.name ?? target.name);
			setCurrentPokemons(res.data.pokemons ?? []);
			setError(null);
		} catch (error) {
			setError(getErrorMessage(error, 'Impossible de charger la boîte sélectionnée.'));
		} finally {
			setIsLoadingBox(false);
		}
	}, [boxes, trainerId]);

	useEffect(() => { void fetchBoxes(); }, [fetchBoxes]);

	useEffect(() => {
		if (boxes.length > 0) {
			void loadBoxByIndex(0);
		} else {
			setSelectedIndex(0);
			setCurrentName('');
			setCurrentPokemons([]);
		}
	}, [boxes, loadBoxByIndex]);

	const slots = useMemo(() => {
		return Array.from({ length: SLOT_COUNT }, (_, idx) => currentPokemons[idx] ?? null);
	}, [currentPokemons]);

	const hasBoxes = boxes.length > 0;
	const canGoPrev = hasBoxes && selectedIndex > 0 && !isLoadingBox;
	const canGoNext = hasBoxes && selectedIndex < boxes.length - 1 && !isLoadingBox;
	const displayedName = currentName || boxes[selectedIndex]?.name || 'Boîte';
	const currentBoxId = boxes[selectedIndex]?.id;

	const handlePrev = () => {
		if (canGoPrev) { void loadBoxByIndex(selectedIndex - 1); }
	};

	const handleNext = () => {
		if (canGoNext) { void loadBoxByIndex(selectedIndex + 1); }
	};

	const handleSpriteError = (event: SyntheticEvent<HTMLImageElement>) => {
		const img = event.currentTarget;
		if (img.dataset.fallback === 'true') return;
		img.dataset.fallback = 'true';
		img.src = FALLBACK_SPRITE;
	};

	const toggleAllBoxes = () => setShowAllBoxes((v) => !v);

	const handleModalBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
		if (event.target === event.currentTarget) {
			setShowAllBoxes(false);
		}
	};

	return (
		<section aria-labelledby="boxes-title" className="boxes-page">
			<header className="boxes-header">
				<div className="boxes-title-block">
				</div>
				<div className="boxes-actions horizontal-gap">
					{isSelf && (
						<Link to="/boxes/new" className="pixel-button btn-neon">Nouvelle boîte</Link>
					)}
					{hasBoxes && (
						<button type="button" className="pixel-button secondary" onClick={toggleAllBoxes}>
							{showAllBoxes ? 'Masquer la liste' : 'Lister toutes les boîtes'}
						</button>
					)}
				</div>
			</header>

			{error && <div role="alert" className="alert-inline">{error}</div>}

			{!hasBoxes && !error && (
				<p className="empty-state">Aucune boîte trouvée pour ce dresseur.</p>
			)}

			{hasBoxes && (
				<div className="box-carousel" aria-live="polite">
					<button type="button" className="box-nav-button" onClick={handlePrev} disabled={!canGoPrev} aria-label="Boîte précédente">
						‹
					</button>

					<div className="box-field">
						<div className="box-field-header">
							<div className="box-field-titles">
								<span className="box-field-title">{displayedName}</span>
								<span className="box-field-index">Boîte {selectedIndex + 1} / {boxes.length}</span>
							</div>
							{isSelf && currentBoxId && (
								<div className="box-field-actions">
									<Link
										to={`/boxes/${currentBoxId}/pokemons/new`}
										className="box-action-button"
									>
										Ajouter un Pokémon
									</Link>
										<button type="button" className="box-action-button" onClick={() => setShowMoveModal(true)}>
											Déplacer un Pokémon
										</button>
									<Link
										to={`/trainers/${trainerId}/boxes/${currentBoxId}`}
										className="box-action-button ghost"
									>
										Paramètres
									</Link>
								</div>
							)}

									<MovePokemonModal
										isOpen={Boolean(showMoveModal)}
										onClose={() => setShowMoveModal(false)}
										sourcePokemons={currentPokemons}
										sourceBoxId={currentBoxId ?? null}
										onMoved={() => { void loadBoxByIndex(selectedIndex); }}
									/>
						</div>
						<div className="box-field-grid">
							{slots.map((pokemon, idx) => {
								if (!pokemon) {
									return <div key={`slot-${idx}`} className="box-slot empty" aria-hidden="true" />;
								}

								const key = pokemon.id ?? `${pokemon.name}-${idx}`;
								const spriteUrl = buildSpriteUrl(pokemon);
								const content = (
									<>
										<div className="box-slot-row">
											<img
												src={spriteUrl}
												alt={`Illustration de ${pokemon.name || pokemon.species}`}
												className="box-slot-sprite"
												onError={handleSpriteError}
											/>
											<div className="box-slot-info">
												<div className="box-slot-species">{pokemon.species}</div>
												<div className="box-slot-meta">Niv. {pokemon.level} · {pokemon.genderTypeCode}</div>
											</div>
										</div>
										<span className="box-slot-name">{pokemon.name || pokemon.species}</span>
									</>
								);

								return pokemon.id ? (
									<Link to={`/pokemons/${pokemon.id}`} key={key} className="box-slot filled">
										{content}
									</Link>
								) : (
									<div key={key} className="box-slot filled">{content}</div>
								);
							})}
						</div>
						{isLoadingBox && <div className="box-loading">Chargement…</div>}
					</div>

					<button type="button" className="box-nav-button" onClick={handleNext} disabled={!canGoNext} aria-label="Boîte suivante">
						›
					</button>
				</div>
			)}

			{showAllBoxes && hasBoxes && (
				<div className="box-list-modal" role="dialog" aria-modal="true" aria-labelledby="all-boxes-title" onClick={handleModalBackdropClick}>
					<div className="box-list-panel" onClick={(event) => event.stopPropagation()}>
						<div className="box-list-panel-header">
							<h2 id="all-boxes-title">Toutes les boîtes</h2>
							<button type="button" className="box-list-close icon-tooltip" onClick={toggleAllBoxes} aria-label="Fermer la liste" title="Fermer la liste">✕</button>
						</div>
						<ul className="box-list-grid">
							{boxes.map((b, idx) => (
								<li key={b.id ?? idx}>
									<Link to={`/trainers/${trainerId}/boxes/${b.id}`} className="box-list-card" onClick={() => setShowAllBoxes(false)}>
										<span className="box-list-name">{b.name}</span>
										<span className="box-list-meta">#{idx + 1}</span>
									</Link>
								</li>
							))}
						</ul>
					</div>
				</div>
			)}
		</section>
	);
};

export default BoxesListPage;
