import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import MobileNavigation from './MobileNavigation.jsx';
import ConflictResolutionModal from '../plan/ConflictResolutionModal.jsx';
import Toast from '../common/Toast.jsx';
import { useActivities } from '../../hooks/useActivities.js';

export default function MainLayout() {
  // Fetch once here so switching views never triggers another request.
  const activitiesState = useActivities();
  return (
    <div className="min-h-screen bg-mist text-navy-900">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:pb-10">
        <Outlet context={activitiesState} />
      </main>
      <MobileNavigation />
      <ConflictResolutionModal />
      <Toast />
    </div>
  );
}
