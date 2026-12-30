import { lazy } from 'react';
import { Navigate, Route, RouterProvider, createBrowserRouter, createRoutesFromElements } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';

const ScanPage = lazy(() => import('./pages/ScanPage'));
const PlanPage = lazy(() => import('./pages/PlanPage'));
const RecipeDetailPage = lazy(() => import('./pages/RecipeDetailPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const DonatePage = lazy(() => import('./pages/DonatePage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const VideosPage = lazy(() => import('./pages/VideosPage'));
const MagazinesPage = lazy(() => import('./pages/MagazinesPage'));
const FitnessPage = lazy(() => import('./pages/FitnessPage'));
const ArabCuisinePage = lazy(() => import('./pages/ArabCuisinePage'));
const FilmLibraryPage = lazy(() => import('./pages/FilmLibraryPage'));
const SkillsAcademyPage = lazy(() => import('./pages/SkillsAcademyPage'));
const WorldMarketsPage = lazy(() => import('./pages/WorldMarketsPage'));
const ChefHallPage = lazy(() => import('./pages/ChefHallPage'));
const DrinksLibraryPage = lazy(() => import('./pages/DrinksLibraryPage'));
const SaucesLibraryPage = lazy(() => import('./pages/SaucesLibraryPage'));
const ShortsLibraryPage = lazy(() => import('./pages/ShortsLibraryPage'));
const WorkoutLibraryPage = lazy(() => import('./pages/WorkoutLibraryPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Page transitions need the pages to be known to the router itself.
const router = createBrowserRouter(createRoutesFromElements(
  <Route element={<Layout />}>
    <Route index element={<HomePage />} />
    <Route path="plan" element={<PlanPage />} />
    <Route path="scan" element={<ScanPage />} />
    <Route path="recipes" element={<SearchPage />} />
    <Route path="recipe/:id" element={<RecipeDetailPage />} />
    <Route path="category/:slug" element={<CategoryPage />} />
    <Route path="videos" element={<VideosPage />} />
    <Route path="magazines" element={<MagazinesPage />} />
    <Route path="fitness" element={<FitnessPage />} />
    <Route path="arab-cuisine" element={<ArabCuisinePage />} />
    <Route path="films" element={<FilmLibraryPage />} />
    <Route path="academy" element={<SkillsAcademyPage />} />
    <Route path="markets" element={<WorldMarketsPage />} />
    <Route path="chefs" element={<ChefHallPage />} />
    <Route path="drinks" element={<DrinksLibraryPage />} />
    <Route path="sauces" element={<SaucesLibraryPage />} />
    <Route path="shorts" element={<ShortsLibraryPage />} />
    <Route path="workouts" element={<WorkoutLibraryPage />} />
    <Route path="michelin" element={<Navigate to="/markets?view=restaurants" replace />} />
    <Route path="favorites" element={<FavoritesPage />} />
    <Route path="account" element={<AccountPage />} />
    <Route path="donate" element={<DonatePage />} />
    <Route path="about" element={<AboutPage />} />
    <Route path="privacy" element={<PrivacyPage />} />
    <Route path="terms" element={<TermsPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route>,
));

export default function App() {
  return <RouterProvider router={router} />;
}
