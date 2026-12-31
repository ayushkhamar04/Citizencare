import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PublicDashboardPage from './pages/PublicDashboardPage';
import NotFoundPage from './pages/NotFoundPage';
import ProfilePage from './pages/ProfilePage';
import NotificationsPage from './pages/NotificationsPage';
import ComplaintDetailsPage from './pages/ComplaintDetailsPage';
import AboutPage from './pages/AboutPage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import SuggestionsPage from './pages/SuggestionsPage';

import CitizenDashboardPage from './pages/citizen/CitizenDashboardPage';
import NewComplaintPage from './pages/citizen/NewComplaintPage';

import OfficerDashboardPage from './pages/officer/OfficerDashboardPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import ManageDepartmentsPage from './pages/admin/ManageDepartmentsPage';
import ManageComplaintsPage from './pages/admin/ManageComplaintsPage';
import ManageSuggestionsPage from './pages/admin/ManageSuggestionsPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<PublicDashboardPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/complaints/:id" element={<ComplaintDetailsPage />} />

          <Route path="/profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="/notifications" element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/suggestions" element={
              <ProtectedRoute>
                <SuggestionsPage />
              </ProtectedRoute>
            }
          />

          <Route path="/citizen" element={
              <ProtectedRoute roles={['citizen']}>
                <CitizenDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/citizen/new" element={
              <ProtectedRoute roles={['citizen']}>
                <NewComplaintPage />
              </ProtectedRoute>
            }
          />

          <Route path="/officer"element={
              <ProtectedRoute roles={['officer']}>
                <OfficerDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route path="/admin" element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/admin/users" element={
              <ProtectedRoute roles={['admin']}>
                <ManageUsersPage />
              </ProtectedRoute>
            }
          />
          <Route path="/admin/departments" element={
              <ProtectedRoute roles={['admin']}>
                <ManageDepartmentsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/admin/complaints" element={
              <ProtectedRoute roles={['admin']}>
                <ManageComplaintsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/suggestions" element={
              <ProtectedRoute roles={['admin']}>
                <ManageSuggestionsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/admin/analytics" element={
              <ProtectedRoute roles={['admin']}>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}