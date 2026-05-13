import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AdminAuthProvider, useAdminAuth } from './context/AuthContext';
import AdminLogin from './pages/AdminLogin';
import Layout from './components/Sidebar/Layout';
import Dashboard from './pages/Dashboard';
import ProductsAdmin from './pages/ProductsAdmin';
import OrdersAdmin from './pages/OrdersAdmin';
import UsersAdmin from './pages/UsersAdmin';
import OffersAdmin from './pages/OffersAdmin';

const ProtectedRoute = ({ children }) => {
  const { admin, loading } = useAdminAuth();
  if (loading) return <div className="admin-loading"><div className="spin" /></div>;
  return admin ? children : <Navigate to="/login" replace />;
};

function AppRoutes() {
  const { admin } = useAdminAuth();
  return (
    <Routes>
      <Route path="/login" element={admin ? <Navigate to="/" replace /> : <AdminLogin />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<ProductsAdmin />} />
        <Route path="orders" element={<OrdersAdmin />} />
        <Route path="users" element={<UsersAdmin />} />
        <Route path="offers" element={<OffersAdmin />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <Router>
        <AppRoutes />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          toastStyle={{ borderRadius: '12px', fontFamily: 'Nunito, sans-serif', fontWeight: 700 }}
        />
      </Router>
    </AdminAuthProvider>
  );
}
