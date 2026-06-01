import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AdminStores from './pages/admin/AdminStores';
import AdminAddUser from './pages/admin/AdminAddUser';
import AdminAddStore from './pages/admin/AdminAddStore';
import UserStores from './pages/user/UserStores';
import UserChangePassword from './pages/user/UserChangePassword';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import OwnerChangePassword from './pages/owner/OwnerChangePassword';
import Navbar from './components/Navbar';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
};

const RoleRedirect = () => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === 'user') return <Navigate to="/stores" replace />;
  if (user?.role === 'store_owner') return <Navigate to="/owner/dashboard" replace />;
  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="/" element={<ProtectedRoute><Navbar /></ProtectedRoute>}>
            <Route index element={<RoleRedirect />} />

            <Route path="admin/dashboard" element={
              <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="admin/users" element={
              <ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>
            } />
            <Route path="admin/users/:id" element={
              <ProtectedRoute roles={['admin']}><AdminUserDetail /></ProtectedRoute>
            } />
            <Route path="admin/users/add" element={
              <ProtectedRoute roles={['admin']}><AdminAddUser /></ProtectedRoute>
            } />
            <Route path="admin/stores" element={
              <ProtectedRoute roles={['admin']}><AdminStores /></ProtectedRoute>
            } />
            <Route path="admin/stores/add" element={
              <ProtectedRoute roles={['admin']}><AdminAddStore /></ProtectedRoute>
            } />

            <Route path="stores" element={
              <ProtectedRoute roles={['user']}><UserStores /></ProtectedRoute>
            } />
            <Route path="change-password" element={
              <ProtectedRoute roles={['user']}><UserChangePassword /></ProtectedRoute>
            } />

            <Route path="owner/dashboard" element={
              <ProtectedRoute roles={['store_owner']}><OwnerDashboard /></ProtectedRoute>
            } />
            <Route path="owner/change-password" element={
              <ProtectedRoute roles={['store_owner']}><OwnerChangePassword /></ProtectedRoute>
            } />
          </Route>

          <Route path="*" element={<RoleRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
