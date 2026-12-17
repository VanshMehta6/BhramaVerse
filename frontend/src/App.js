import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/Common/ErrorBoundary';
import LoadingSpinner from './components/Common/LoadingSpinner';
import ProtectedRoute from './components/Common/ProtectedRoute';
import OfflineBanner from './components/Common/OfflineBanner';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import Background from './components/Layout/Background';
import Home from './pages/Home';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ForgotPassword from './components/Auth/ForgotPassword';
import ResetPassword from './components/Auth/ResetPassword';
import VerifyEmail from './components/Auth/VerifyEmail';

const Chakras = lazy(() => import('./pages/Chakras'));
const Cosmic = lazy(() => import('./pages/Cosmic'));
const Spiritual = lazy(() => import('./pages/Spiritual'));
const Comparison = lazy(() => import('./pages/Comparison'));
const Reflection = lazy(() => import('./pages/Reflection'));
const Meditation = lazy(() => import('./pages/Meditation'));
const Quiz = lazy(() => import('./pages/Quiz'));
const Timeline = lazy(() => import('./pages/Timeline'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Admin = lazy(() => import('./pages/Admin'));
const SearchResults = lazy(() => import('./pages/SearchResults'));
const Account = lazy(() => import('./pages/Account'));
const Feedback = lazy(() => import('./pages/Feedback'));
const About = lazy(() => import('./pages/Policy').then((m) => ({ default: m.About })));
const Privacy = lazy(() => import('./pages/Policy').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('./pages/Policy').then((m) => ({ default: m.Terms })));

function RouteRobots() {
  const location = useLocation();
  useEffect(() => {
    const privateRoute = /^\/(login|register|account|dashboard|admin|reflection|reset-password|verify-email|forgot-password)(\/|$)/.test(location.pathname);
    let meta = document.head.querySelector('meta[name="robots"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'robots'; document.head.appendChild(meta); }
    meta.content = privateRoute ? 'noindex, nofollow' : 'index, follow';
  }, [location.pathname]);
  return null;
}

const NotFound = () => (
  <div className="page text-center"><h1 className="page-title">Page not found</h1><Link to="/" className="btn btn-primary mt-4">Back to home</Link></div>
);

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <RouteRobots />
        <div className="min-h-screen relative">
          <Background />
          <Navbar />
          <OfflineBanner />
          <main className="relative z-10 pt-16">
            <ErrorBoundary>
              <Suspense fallback={<div className="py-32 flex justify-center"><LoadingSpinner /></div>}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/chakras" element={<Chakras />} />
                  <Route path="/chakras/:slug" element={<Chakras />} />
                  <Route path="/cosmic" element={<Cosmic />} />
                  <Route path="/cosmic/:slug" element={<Cosmic />} />
                  <Route path="/spiritual" element={<Spiritual />} />
                  <Route path="/spiritual/:slug" element={<Spiritual />} />
                  <Route path="/comparison" element={<Comparison />} />
                  <Route path="/comparison/:slug" element={<Comparison />} />
                  <Route path="/meditation" element={<Meditation />} />
                  <Route path="/meditation/:slug" element={<Meditation />} />
                  <Route path="/timeline" element={<Timeline />} />
                  <Route path="/search" element={<SearchResults />} />
                  <Route path="/quiz" element={<Quiz />} />
                  <Route path="/reflection" element={<ProtectedRoute><Reflection /></ProtectedRoute>} />
                  <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
 <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
                  <Route path="/feedback" element={<Feedback />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/admin" element={<ProtectedRoute admin><Admin /></ProtectedRoute>} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/verify-email" element={<VerifyEmail />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </main>
          <Footer />
          <Toaster position="top-right" toastOptions={{ style: { background: '#2D1B4E', color: '#fff', border: '1px solid #8B5CF6' } }} />
        </div>
      </Router>
    </AuthProvider>
  );
}
