import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages (to be created)
import RootRedirect from './pages/RootRedirect';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import BoxesListPage from './pages/BoxesListPage';
import BoxDetailPage from './pages/BoxDetailPage';
import CreateBoxPage from './pages/CreateBoxPage';
import PokemonDetailPage from './pages/PokemonDetailPage';
import AddPokemonPage from './pages/AddPokemonPage';
import SearchPokemonsPage from './pages/SearchPokemonsPage';
import SearchTrainersPage from './pages/SearchTrainersPage';
import TradesListPage from './pages/TradesListPage';
import TradeDetailPage from './pages/TradeDetailPage';
import CreateTradePage from './pages/CreateTradePage';
import UserProfilePage from './pages/UserProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import AboutPage from './pages/AboutPage';

const Shell = ({ children }: { children: React.ReactNode }) => (
	<div className="min-h-screen flex flex-col text-slate-50">
		<Header />
		<main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 fade-in">{children}</main>
		<Footer />
	</div>
);


const App = () => {
	return (
		<AuthProvider>
			<BrowserRouter>
				<Routes>
					<Route path="/" element={<Shell><RootRedirect /></Shell>} />
					<Route path="/login" element={<Shell><LoginPage /></Shell>} />
					<Route path="/register" element={<Shell><RegisterPage /></Shell>} />

					<Route path="/about" element={<Shell><AboutPage /></Shell>} />

					<Route path="/boxes" element={<Shell><ProtectedRoute><BoxesListPage /></ProtectedRoute></Shell>} />
					<Route path="/trainers/:trainerId/boxes" element={<Shell><ProtectedRoute><BoxesListPage /></ProtectedRoute></Shell>} />
					<Route path="/trainers/:trainerId/boxes/:boxId" element={<Shell><ProtectedRoute><BoxDetailPage /></ProtectedRoute></Shell>} />
					<Route path="/boxes/new" element={<Shell><ProtectedRoute><CreateBoxPage /></ProtectedRoute></Shell>} />

					<Route path="/pokemons/:pokemonId" element={<Shell><ProtectedRoute><PokemonDetailPage /></ProtectedRoute></Shell>} />
					<Route path="/boxes/:boxId/pokemons/new" element={<Shell><ProtectedRoute><AddPokemonPage /></ProtectedRoute></Shell>} />

					<Route path="/search/pokemons" element={<Shell><ProtectedRoute><SearchPokemonsPage /></ProtectedRoute></Shell>} />
					<Route path="/search/trainers" element={<Shell><ProtectedRoute><SearchTrainersPage /></ProtectedRoute></Shell>} />

					<Route path="/trades" element={<Shell><ProtectedRoute><TradesListPage /></ProtectedRoute></Shell>} />
					<Route path="/trades/new" element={<Shell><ProtectedRoute><CreateTradePage /></ProtectedRoute></Shell>} />
					<Route path="/trades/:tradeId" element={<Shell><ProtectedRoute><TradeDetailPage /></ProtectedRoute></Shell>} />

					<Route path="/trainers/:trainerId" element={<Shell><ProtectedRoute><UserProfilePage /></ProtectedRoute></Shell>} />
					<Route path="/profile/edit" element={<Shell><ProtectedRoute><EditProfilePage /></ProtectedRoute></Shell>} />

					<Route path="*" element={<Navigate to="/" replace />} />
				</Routes>
			</BrowserRouter>
		</AuthProvider>
	);
};

export default App;
