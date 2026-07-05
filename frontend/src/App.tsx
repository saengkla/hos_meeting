import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './hooks/useAuth';
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/layout/Layout';

// Pages
import Login       from './pages/Login';
import Dashboard   from './pages/Dashboard';
import MeetingList from './pages/MeetingList';
import MeetingForm from './pages/MeetingForm';
import MeetingDetail from './pages/MeetingDetail';
import Minutes     from './pages/Minutes';
import ActionItems from './pages/ActionItems';
import AdminUsers  from './pages/AdminUsers';
import Profile     from './pages/Profile';

const App: React.FC = () => (
  <AuthProvider>
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { fontFamily: 'Sarabun, sans-serif', fontSize: '14px' },
        }}
      />
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Protected — all roles */}
        <Route element={<ProtectedRoute />}>
            <Route element={<Layout><Dashboard /></Layout>}     path="/dashboard" />
          <Route element={<Layout><MeetingList /></Layout>}  path="/meetings" />
          <Route element={<Layout><MeetingDetail /></Layout>} path="/meetings/:id" />
          <Route element={<Layout><Minutes /></Layout>}      path="/minutes/:meetingId" />
          <Route element={<Layout><ActionItems /></Layout>}  path="/action-items" />
          <Route element={<Layout><Profile /></Layout>}      path="/profile" />
        </Route>

        {/* Protected — admin & secretary */}
        <Route element={<ProtectedRoute roles={['admin', 'secretary']} />}>
          <Route element={<Layout><MeetingForm /></Layout>}  path="/meetings/new" />
          <Route element={<Layout><MeetingForm /></Layout>}  path="/meetings/:id/edit" />
        </Route>

        {/* Protected — admin only */}
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route element={<Layout><AdminUsers /></Layout>}   path="/admin/users" />
        </Route>

        {/* Redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
