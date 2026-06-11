import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Tables from './pages/Tables';
import TableDetail from './pages/TableDetail';
import OrderManagement from './pages/OrderManagement';
import KitchenDisplay from './pages/KitchenDisplay';
import Reports from './pages/Reports';
import Chatbot from './pages/Chatbot';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import useAuthStore from './store/useAuthStore';
import { useEffect } from 'react';
import ROLE_PERMISSIONS from './utils/rolePermissions';

function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

export default function App() {
  const loadUser = useAuthStore((s) => s.loadUser);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => { if (isAuthenticated) loadUser(); }, []);

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute allowedRoles={ROLE_PERMISSIONS['/']}><AdminLayout><Dashboard /></AdminLayout></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute allowedRoles={ROLE_PERMISSIONS['/orders']}><AdminLayout><OrderManagement /></AdminLayout></ProtectedRoute>} />
        <Route path="/kitchen" element={<ProtectedRoute allowedRoles={ROLE_PERMISSIONS['/kitchen']}><AdminLayout><KitchenDisplay /></AdminLayout></ProtectedRoute>} />
        <Route path="/tables" element={<ProtectedRoute allowedRoles={ROLE_PERMISSIONS['/tables']}><AdminLayout><Tables /></AdminLayout></ProtectedRoute>} />
        <Route path="/tables/:tableId" element={<ProtectedRoute allowedRoles={ROLE_PERMISSIONS['/tables/:tableId']}><AdminLayout><TableDetail /></AdminLayout></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute allowedRoles={ROLE_PERMISSIONS['/reports']}><AdminLayout><Reports /></AdminLayout></ProtectedRoute>} />
        <Route path="/chatbot" element={<ProtectedRoute allowedRoles={ROLE_PERMISSIONS['/chatbot']}><AdminLayout><Chatbot /></AdminLayout></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}