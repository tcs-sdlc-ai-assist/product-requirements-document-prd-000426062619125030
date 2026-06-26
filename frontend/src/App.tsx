import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/guards/ProtectedRoute';
import { AdminRoute } from './components/guards/AdminRoute';

/* ── Lazy-loaded page components ── */
const LandingPage = React.lazy(() => import('./pages/LandingPage'));
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const RegisterPage = React.lazy(() => import('./pages/RegisterPage'));
const BlogListPage = React.lazy(() => import('./pages/BlogListPage'));
const PostDetailPage = React.lazy(() => import('./pages/PostDetailPage'));
const CreatePostPage = React.lazy(() => import('./pages/CreatePostPage'));
const EditPostPage = React.lazy(() => import('./pages/EditPostPage'));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage'));
const AdminDashboardPage = React.lazy(() => import('./pages/AdminDashboardPage'));
const UserManagementPage = React.lazy(() => import('./pages/UserManagementPage'));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage'));

function SuspenseFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <LoadingSpinner size="lg" />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Suspense fallback={<SuspenseFallback />}>
              <Routes>
                {/* Public pages without Layout */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Public pages with Layout */}
                <Route element={<Layout />}>
                  <Route path="/posts" element={<BlogListPage />} />
                  <Route path="/posts/:id" element={<PostDetailPage />} />
                </Route>

                {/* Protected pages with Layout */}
                <Route element={<ProtectedRoute />}>
                  <Route element={<Layout />}>
                    <Route path="/posts/new" element={<CreatePostPage />} />
                    <Route path="/posts/:id/edit" element={<EditPostPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                  </Route>
                </Route>

                {/* Admin pages with Layout */}
                <Route element={<AdminRoute />}>
                  <Route element={<Layout />}>
                    <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                    <Route path="/admin/users" element={<UserManagementPage />} />
                  </Route>
                </Route>

                {/* Catch-all */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
