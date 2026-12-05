import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PlanProvider } from './context/PlanContext.jsx';
import MainLayout from './components/layout/MainLayout.jsx';
import ActivitiesPage from './pages/ActivitiesPage.jsx';
import MyPlanPage from './pages/MyPlanPage.jsx';
import LoadingState from './components/common/LoadingState.jsx';

// Code-splitting: Recharts is only downloaded when the Summary view is first opened.
const SummaryPage = lazy(() => import('./pages/SummaryPage.jsx'));

export default function App() {
  return (
    <PlanProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<ActivitiesPage />} />
            <Route path="plan" element={<MyPlanPage />} />
            <Route
              path="summary"
              element={
                <Suspense fallback={<LoadingState message="Loading summary…" variant="compact" />}>
                  <SummaryPage />
                </Suspense>
              }
            />
            <Route path="*" element={<ActivitiesPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PlanProvider>
  );
}
