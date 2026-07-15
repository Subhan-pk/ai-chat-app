import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { MessageSkeleton } from '../components/Common/Skeleton';

// Route-level code splitting — each page is its own chunk.
const HomePage = lazy(() => import('../pages/Home/HomePage'));
const ChatPage = lazy(() => import('../pages/Chat/ChatPage'));
const SettingsPage = lazy(() => import('../pages/Settings/SettingsPage'));
const NotFoundPage = lazy(() => import('../pages/NotFound/NotFoundPage'));

function PageLoader() {
  return (
    <div className="page-loader">
      <MessageSkeleton />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
