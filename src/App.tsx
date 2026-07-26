import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/components/ui/Toast';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/context/AuthContext';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { NotFoundPage } from '@/pages/NotFoundPage';

const LandingPage = lazy(() => import('@/pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const AnalysePage = lazy(() => import('@/pages/dashboard/AnalysePage').then((m) => ({ default: m.AnalysePage })));
const CouponsPage = lazy(() => import('@/pages/dashboard/CouponsPage').then((m) => ({ default: m.CouponsPage })));
const HistoryPage = lazy(() => import('@/pages/dashboard/HistoryPage').then((m) => ({ default: m.HistoryPage })));
const SubscriptionPage = lazy(() => import('@/pages/dashboard/SubscriptionPage').then((m) => ({ default: m.SubscriptionPage })));
const PaymentsPage = lazy(() => import('@/pages/dashboard/PaymentsPage').then((m) => ({ default: m.PaymentsPage })));
const ProfilePage = lazy(() => import('@/pages/dashboard/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const SettingsPage = lazy(() => import('@/pages/dashboard/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const AdminPage = lazy(() => import('@/pages/dashboard/AdminPage').then((m) => ({ default: m.AdminPage })));
const CGUPage = lazy(() => import('@/pages/legal/CGUPage').then((m) => ({ default: m.CGUPage })));
const PrivacyPage = lazy(() => import('@/pages/legal/PrivacyPage').then((m) => ({ default: m.PrivacyPage })));
const MentionsPage = lazy(() => import('@/pages/legal/MentionsPage').then((m) => ({ default: m.MentionsPage })));

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to="/app/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingScreen />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
              <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />
              <Route path="/forgot-password" element={<PublicOnly><ForgotPasswordPage /></PublicOnly>} />
              <Route path="/reset-password" element={<PublicOnly><ResetPasswordPage /></PublicOnly>} />

              <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
              <Route path="/app/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/app/analyse" element={<ProtectedRoute><AnalysePage /></ProtectedRoute>} />
              <Route path="/app/coupons" element={<ProtectedRoute><CouponsPage /></ProtectedRoute>} />
              <Route path="/app/historique" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
              <Route path="/app/abonnement" element={<ProtectedRoute><SubscriptionPage /></ProtectedRoute>} />
              <Route path="/app/paiements" element={<ProtectedRoute><PaymentsPage /></ProtectedRoute>} />
              <Route path="/app/profil" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/app/parametres" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
              <Route path="/app/admin" element={<ProtectedRoute requireAdmin><AdminPage /></ProtectedRoute>} />

              <Route path="/cgu" element={<CGUPage />} />
              <Route path="/confidentialite" element={<PrivacyPage />} />
              <Route path="/mentions-legales" element={<MentionsPage />} />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
