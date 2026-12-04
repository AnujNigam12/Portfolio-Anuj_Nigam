import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoadingSpinner from './components/LoadingSpinner';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';

// Components
import ProtectedRoute from './components/ProtectedRoute';

// Dedicated Multi-Page Public Routes
import Home from './pages/public/Home';
import AboutPage from './pages/public/AboutPage';
import ProjectsPage from './pages/public/ProjectsPage';
import ProjectDetail from './pages/public/ProjectDetail';
import SkillsPage from './pages/public/SkillsPage';
import ExperiencePage from './pages/public/ExperiencePage';
import EducationPage from './pages/public/EducationPage';
import CertificationsPage from './pages/public/CertificationsPage';
import AchievementsPage from './pages/public/AchievementsPage';
import CodingProfilesPage from './pages/public/CodingProfilesPage';
import ContactPage from './pages/public/ContactPage';

// Admin pages are loaded on demand so public visitors never download them
const Login = lazy(() => import('./pages/admin/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminProjects = lazy(() => import('./pages/admin/AdminProjects'));
const AdminSkills = lazy(() => import('./pages/admin/AdminSkills'));
const AdminExperience = lazy(() => import('./pages/admin/AdminExperience'));
const AdminEducation = lazy(() => import('./pages/admin/AdminEducation'));
const AdminCertifications = lazy(() => import('./pages/admin/AdminCertifications'));
const AdminAchievements = lazy(() => import('./pages/admin/AdminAchievements'));
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages'));
const AdminIntegrations = lazy(() => import('./pages/admin/AdminIntegrations'));
const AdminSyncLogs = lazy(() => import('./pages/admin/AdminSyncLogs'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Suspense
            fallback={
              <div className="min-h-screen flex items-center justify-center">
                <LoadingSpinner size="lg" />
              </div>
            }
          >
          <Routes>
            {/* PUBLIC MULTI-PAGE ROUTES */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetail />} />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/education" element={<EducationPage />} />
              <Route path="/certifications" element={<CertificationsPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/coding-profiles" element={<CodingProfilesPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>

            {/* ADMIN AUTHENTICATION ROUTE */}
            <Route path="/admin/login" element={<Login />} />

            {/* PROTECTED ADMIN ROUTES */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/dashboard" element={<Dashboard />} />
                <Route path="/admin/projects" element={<AdminProjects />} />
                <Route path="/admin/skills" element={<AdminSkills />} />
                <Route path="/admin/experience" element={<AdminExperience />} />
                <Route path="/admin/education" element={<AdminEducation />} />
                <Route path="/admin/certifications" element={<AdminCertifications />} />
                <Route path="/admin/achievements" element={<AdminAchievements />} />
                <Route path="/admin/messages" element={<AdminMessages />} />
                <Route path="/admin/integrations" element={<AdminIntegrations />} />
                <Route path="/admin/sync-logs" element={<AdminSyncLogs />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
              </Route>
            </Route>

            {/* FALLBACK CATCH-ALL ROUTE */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
