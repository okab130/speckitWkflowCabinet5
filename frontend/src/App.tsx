import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import jaJP from 'antd/locale/ja_JP';
import { useAuthStore } from './stores/authStore';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import PartnerRegistrationPage from './pages/auth/PartnerRegistrationPage';
import EndUserRegistrationPage from './pages/auth/EndUserRegistrationPage';
import DashboardRouter from './pages/dashboard/DashboardRouter';
import PendingRegistrationsPage from './pages/admin/PendingRegistrationsPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import RoleManagementPage from './pages/admin/RoleManagementPage';
import FolderPermissionPage from './pages/admin/FolderPermissionPage';
import FileUploadPage from './pages/cabinet/FileUploadPage';
import FileBrowserPage from './pages/cabinet/FileBrowserPage';
import WorkApplicationPage from './pages/workflow/WorkApplicationPage';
import ConstructionApplicationPage from './pages/workflow/ConstructionApplicationPage';
import WorkflowDashboardPage from './pages/workflow/WorkflowDashboardPage';
import ApplicationDetailPage from './pages/workflow/ApplicationDetailPage';
import PartnerInfoChangePage from './pages/profile/PartnerInfoChangePage';
import EndUserInfoChangePage from './pages/profile/EndUserInfoChangePage';
import PendingChangesPage from './pages/profile/PendingChangesPage';
import Layout from './components/Layout';

/**
 * Main App Component
 * Sets up routing and global configuration
 */
const App: React.FC = () => {
  const loadUser = useAuthStore((state) => state.loadUser);

  // Load user on app initialization
  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <ConfigProvider locale={jaJP}>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register/partner" element={<PartnerRegistrationPage />} />
          <Route path="/register/enduser" element={<EndUserRegistrationPage />} />

          {/* Protected Routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            {/* Dashboard - Default landing page */}
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardRouter />} />

            {/* Cabinet Routes */}
            <Route path="cabinet/upload" element={<FileUploadPage />} />
            <Route path="cabinet/browse" element={<FileBrowserPage />} />
            <Route
              path="cabinet/*"
              element={
                <div style={{ padding: 24 }}>
                  <h1>キャビネット</h1>
                  <p>キャビネット画面は後続のフェーズで実装されます。</p>
                </div>
              }
            />

            {/* Workflow Routes */}
            <Route path="workflow/apply/work" element={<WorkApplicationPage />} />
            <Route path="workflow/apply/construction" element={<ConstructionApplicationPage />} />
            <Route path="workflow/dashboard" element={<WorkflowDashboardPage />} />
            <Route path="workflow/applications/:id" element={<ApplicationDetailPage />} />

            {/* Profile Routes */}
            <Route path="profile/change/partner" element={<PartnerInfoChangePage />} />
            <Route path="profile/change/enduser" element={<EndUserInfoChangePage />} />

            {/* Admin Routes */}
            <Route path="admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="admin/registrations" element={<PendingRegistrationsPage />} />
            <Route path="admin/roles" element={<RoleManagementPage />} />
            <Route path="admin/folder-permissions" element={<FolderPermissionPage />} />
            <Route path="admin/changes" element={<PendingChangesPage />} />
            <Route
              path="admin/*"
              element={
                <div style={{ padding: 24 }}>
                  <h1>管理</h1>
                  <p>その他の管理画面は後続のフェーズで実装されます。</p>
                </div>
              }
            />

            {/* 404 Not Found */}
            <Route
              path="*"
              element={
                <div style={{ padding: 24 }}>
                  <h1>404 - ページが見つかりません</h1>
                  <p>お探しのページは存在しません。</p>
                </div>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
};

export default App;
