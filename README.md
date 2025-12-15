# PokéPC Frontend

Interface PokéPC réalisée avec React 18, TypeScript et Vite. Elle reproduit l’expérience d’un PC Pokémon rétro avec HUD, audio diegétique et garde toutes les règles fonctionnelles demandées par les consignes (boîtes, détails Pokémon, recherches, échanges, profil).

## Aperçu visuel

![Vue des boîtes](public/screenshots/boxes.png)
![Fiche détail Pokémon](public/screenshots/detail.png)

## Comment fonctionne l’interface

### HUD principal

- La barre supérieure affiche l’état de la session (ONLINE/OFFLINE), le volume global (slider relié à `AudioContext`) et un bouton `Éteindre/Allumer` qui simule l’écran GameBoy en veille avec un fondu + SFX.
- Les onglets donnent accès aux zones clefs : Mes boîtes, Mes échanges, recherche de dresseur·euse·s, recherche de Pokémon et profil.
- Le bouton `Déconnexion` vide `localStorage` et redirige vers la page de connexion via `ProtectedRoute`.

### Page « Mes boîtes »

- Carrousel paginé de boîtes avec boutons `Nouvelle boîte` et `Lister toutes les boîtes`.
- Si la boîte affichée appartient à l’utilisateur·ice connecté·e : boutons `Ajouter un Pokémon`, `Déplacer un Pokémon`, `Paramètres` (ouvre la page détail) et, via la page détail, `Renommer`/`Supprimer`.
- Grille de 30 emplacements avec fallback sprite (Ditto) si une miniature échoue.
- Modale `MovePokemonModal` pour déplacer rapidement un Pokémon entre boîtes.

### Page détail d’un Pokémon

- Informations complètes : espèce, nom, niveau, genre, taille, poids, statut chromatique et login du/de la dresseur·euse.
- Actions conditionnelles au propriétaire : déplacer (ouvre la modale), modifier les attributs, supprimer.
- Affichage d’un sprite stylisé, d’un rappel de la box d’origine et d’un bouton retour.

### Recherche de Pokémon

- Tableau paginé par blocs de 20 entrées avec boutons `Précédents` / `Suivants`.
- Filtres disponibles : espèce, nom, niveau min/max, taille min/max, poids min/max et statut chromatique.
- Bouton `Échanger` affiché pour chaque Pokémon qui n’appartient pas à l’utilisateur·ice; il préremplit la création d’un échange.

### Recherche de dresseur·euse·s

- Liste paginée de 20 fiches (Prénom, Nom, Login) avec navigation `Précédents/Suivants`.
- Champ de filtres : prénom, nom de famille, login.
- Bouton `Échanger` pour initier un trade avec un·e dresseur·euse différent·e.

### Création / liste des échanges

- Page `CreateTradePage` présente deux colonnes de six emplacements : offre (mes Pokémon) et demande (Pokémon du/de la receveur·euse). Clic sur une carte = sélection/désélection jusqu’à 6 slots.
- Page `TradesListPage` : pagination de 20, tri chrono (ASC/DESC) et filtre par statut (`PROPOSITION`, `ACCEPTED`, `DECLINED`).
- Page `TradeDetailPage` : détails complets, boutons `Accepter`/`Refuser` si je suis le/la receveur·euse.

### Authentification & veille d’écran

- `AuthContext` gère `login/logout` en stockant `trainerId` + `accessToken`.
- `ScreenSleepContext` + le bouton `Éteindre` du HUD activent un overlay qui coupe toutes les interactions. On peut rallumer via le bouton `POWER` ou en recliquant sur `Éteindre/Allumer`. Chaque transition déclenche les SFX fournis par `AudioContext`.

## Démarrage rapide

### Prérequis

- Node.js 20+
- npm 10+
- Accès à l’API PokéPC ou mock compatible (`VITE_API_BASE_URL`)

### Installation locale

```bash
cp .env.development .env.local   # optionnel : ajuste VITE_API_BASE_URL
npm install
npm run dev
```

- Application disponible sur `http://localhost:5173`.
- Pour modifier l’URL API : édite `.env.local` puis relance `npm run dev`.

### Scripts utiles

| Commande | Explication |
| --- | --- |
| `npm run dev` | Vite + HMR |
| `npm run build` | Build production (`tsc -b && vite build`) |
| `npm run preview` | Sert le build localement |
| `npm run lint` | ESLint (`@typescript-eslint`, `react-hooks`, `react-refresh`) |
| `npm run test` | Tests Vitest |
| `npm run test:coverage` | Tests + couverture V8 |

### Procédure d’évaluation (build + preview)

L’application est validée comme suit :

1. `npm run build` pour transcompiler/optimiser le bundle.
2. `npm run preview` pour servir le build tel qu’il sera livré.

Assure-toi que `VITE_API_BASE_URL` est défini avant d’exécuter ces deux commandes, car la valeur est figée au moment du build.

## Qualité & couverture

- ESLint bloque les `any` non typés, vérifie les hooks et le mode Fast Refresh.
- Vitest + Testing Library couvrent les contexts, composants et pages (commandes `npm run test` ou `npm run test:coverage`).
- Les captures `public/screenshots/*.png` peuvent être référencées dans des PR/présentations.

## Architecture rapide

- `src/context` : `AuthContext`, `AudioContext`, `ScreenSleepContext`.
- `src/hooks` : wrappers (`useAuth`, `useAudio`, `useScreenSleep`).
- `src/pages` : vues dédiées (boîtes, recherches, trades, profil, auth…).
- `src/components` : HUD, Footer, modales, routes protégées.
- `src/utils` : helpers (gestion des messages d’erreur Axios).

Chaque page consomme l’API via Axios configuré (token Bearer injecté automatiquement), et tout changement de contexte est testé. L’overlay d’extinction rend l’interface plus fidèle au thème GameBoy tout en restant entièrement accessible (focus conservé, message `aria-live`).
