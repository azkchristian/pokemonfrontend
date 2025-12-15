import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useAudio } from '../hooks/useAudio';
import { useScreenSleep } from '../hooks/useScreenSleep';

const Header = () => {
  const { trainerId, logout } = useAuth();
  const { volume, setVolume } = useAudio();
  const { isSleeping, toggle } = useScreenSleep();
  const [showVolume, setShowVolume] = useState(false);
  const volumePercent = Math.round(volume * 100);

  const publicLinks: Array<{ to: string; label: string; aria?: string }> = [
    { to: '/login', label: 'Se connecter', aria: 'Se connecter' },
    { to: '/register', label: 'S’inscrire', aria: 'S’inscrire' },
  ];

  const privateLinks: Array<{ to: string; label: string; aria?: string }> = [
    { to: '/boxes', label: 'Mes boîtes' },
    { to: '/trades', label: 'Mes échanges' },
    { to: '/search/trainers', label: 'Chercher un·e Dresseur·euse' },
    { to: '/search/pokemons', label: 'Chercher un Pokémon' },
    { to: `/trainers/${trainerId}`, label: 'Profil' },
  ];

  const navLinks = trainerId ? privateLinks : publicLinks;

  return (
    <header className="hud" role="banner" aria-label="Interface de navigation">
      <div className="hud-top">
        <Link to="/" className="pokepc-logo icon-tooltip" aria-label="Retour à l’accueil" data-sfx-out="true" title="Retour à l’accueil">
          PokéPC
        </Link>
        <div className="hud-status-stack">
          <button
            type="button"
            className="pixel-button secondary volume-button"
            onClick={() => setShowVolume((v) => !v)}
            aria-expanded={showVolume}
            aria-controls="volume-panel"
          >
            Volume {volumePercent}%
          </button>
          {showVolume && (
            <div id="volume-panel" className="volume-panel">
              <input
                type="range"
                min={0}
                max={100}
                value={volumePercent}
                onChange={(e) => setVolume(Number(e.target.value) / 100)}
                aria-label="Régler le volume général"
              />
            </div>
          )}
          <span className={`status-chip ${trainerId ? 'online' : 'offline'}`}>
            {trainerId ? 'ONLINE' : 'OFFLINE'}
          </span>
          <button
            type="button"
            className={`pixel-button tiny ${isSleeping ? 'danger' : 'secondary'}`}
            onClick={toggle}
          >
            {isSleeping ? 'Allumer' : 'Éteindre'}
          </button>
        </div>
      </div>
      <nav className="hud-nav" aria-label="Navigation principale">
        {navLinks.map(({ to, label, aria }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={aria ?? label}
            className={({ isActive }) => `hud-link ${isActive ? 'active' : ''}`}
          >
            {label}
          </NavLink>
        ))}
        {trainerId && (
          <button
            onClick={logout}
            className="pixel-button danger icon-tooltip"
            aria-label="Déconnexion"
            data-sfx-out="true"
            title="Déconnexion"
          >
            Déconnexion
          </button>
        )}
      </nav>
    </header>
  );
};

export default Header;
