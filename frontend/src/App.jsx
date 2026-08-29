import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import { AuthContext } from './context/AuthContext';

// Pages
import Register from './pages/Register';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import Analytics from './pages/Analytics';
import StudentProfile from './pages/StudentProfile';
import Resources from './pages/Resources';
import ResourceUploadPage from './pages/ResourceUploadPage';
import ResourceDetailPage from './pages/ResourceDetailPage';
import Earnings from './pages/Earnings';
import Cart from './pages/Cart';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const { user } = useContext(AuthContext);
  const defaultAppRoute = user?.role === 'admin' ? '/admin/dashboard' : '/dashboard';

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-900 font-sans">
      <Routes>
        <Route path="/" element={<Navigate to={user ? defaultAppRoute : '/login'} replace />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<StudentDashboard />} />
          <Route path="/profile" element={<StudentProfile />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/resources/upload" element={<ResourceUploadPage />} />
          <Route path="/resources/:id" element={<ResourceDetailPage />} />
          <Route path="/earnings" element={<Earnings />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/cart" element={<Cart />} />
        </Route>

        <Route path="*" element={<Navigate to={defaultAppRoute} replace />} />
      </Routes>
    </div>
  );
}

export default App;
