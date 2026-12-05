import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import MobileNavigation from './MobileNavigation.jsx';
import ConflictResolutionModal from '../plan/ConflictResolutionModal.jsx';
import Toast from '../common/Toast.jsx';
import { useActivities } from '../../hooks/useActivities.js';

export default function MainLayout() {
  // Fetch once here so switching between SPA routes never triggers redundant API calls.
  const activitiesState = useActivities();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-blue-700 focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
        <Outlet context={activitiesState} />
      </main>

      <footer className="hidden border-t border-slate-200/80 bg-white py-4 text-xs text-slate-500 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
          <span>Campus Activity Planner · Air University Kamra</span>
          <span>Fictional campus schedule dataset · Fall 2026</span>
        </div>
      </footer>

      <MobileNavigation />
      <ConflictResolutionModal />
      <Toast />
    </div>
  );
}
