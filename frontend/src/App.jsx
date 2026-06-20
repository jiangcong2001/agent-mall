import React, { Suspense, useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import useStore from './store/useStore';
import api from './services/api';
import templateRegistry from './templates/registry';
import BottomNav from './components/BottomNav';

import HomePage from './pages/HomePage';
import ProductDetail from './pages/ProductDetail';
import CartPage from './pages/cart/CartPage';
import OrderConfirm from './pages/order/OrderConfirm';
import OrderList from './pages/order/OrderList';
import OrderDetail from './pages/order/OrderDetail';
import AgentCenter from './pages/agent/AgentCenter';
import AgentRecords from './pages/agent/AgentRecords';
import UserCenter from './pages/user/UserCenter';

const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts = React.lazy(() => import('./pages/admin/AdminProducts'));
const AdminCategories = React.lazy(() => import('./pages/admin/AdminCategories'));
const AdminOrders = React.lazy(() => import('./pages/admin/AdminOrders'));
const AdminUsers = React.lazy(() => import('./pages/admin/AdminUsers'));
const AdminSettings = React.lazy(() => import('./pages/admin/AdminSettings'));
const PromoLanding = React.lazy(() => import('./pages/PromoLanding'));

const adminPaths = ['/admin', '/admin/products', '/admin/categories', '/admin/orders', '/admin/users', '/admin/settings'];
const agentPaths = ['/agent', '/agent/records'];

function ProtectedRoute({ children, allowedRole }) {
  const user = useStore(s => s.user);
  if (!user) {
    window.location.href = '/';
    return null;
  }
  if (allowedRole && user.role !== allowedRole) {
    return <div className="empty"><p>无权访问此页面</p></div>;
  }
  return children;
}

export default function App() {
  const user = useStore(s => s.user);
  const token = useStore(s => s.token);
  const fetchSettings = useStore(s => s.fetchSettings);
  const fetchCartCount = useStore(s => s.fetchCartCount);
  const location = useLocation();
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (token) {
      fetchCartCount();
      if (user?.role === 'admin') fetchSettings();
    }
  }, [token]);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2000);
  };

  const hideNav = adminPaths.includes(location.pathname) || location.pathname.startsWith('/order/') || location.pathname === '/order/confirm';

  return (
    <div>
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/product/:id" element={<ProductDetail showToast={showToast} />} />
        <Route path="/cart" element={token ? <CartPage showToast={showToast} /> : <LoginPrompt />} />
        <Route path="/order/confirm" element={token ? <OrderConfirm showToast={showToast} /> : <LoginPrompt />} />
        <Route path="/orders" element={token ? <OrderList /> : <LoginPrompt />} />
        <Route path="/order/:id" element={token ? <OrderDetail showToast={showToast} /> : <LoginPrompt />} />
        <Route path="/agent" element={<ProtectedRoute allowedRole="agent"><AgentCenter showToast={showToast} /></ProtectedRoute>} />
        <Route path="/agent/records" element={<ProtectedRoute allowedRole="agent"><AgentRecords /></ProtectedRoute>} />
        <Route path="/user" element={token ? <UserCenter /> : <LoginPrompt />} />
        <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><Suspense fallback={<div className="loading">加载中...</div>}><AdminDashboard /></Suspense></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute allowedRole="admin"><Suspense fallback={<div className="loading">加载中...</div>}><AdminProducts showToast={showToast} /></Suspense></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute allowedRole="admin"><Suspense fallback={<div className="loading">加载中...</div>}><AdminCategories showToast={showToast} /></Suspense></ProtectedRoute>} />
        <Route path="/admin/orders" element={<ProtectedRoute allowedRole="admin"><Suspense fallback={<div className="loading">加载中...</div>}><AdminOrders showToast={showToast} /></Suspense></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRole="admin"><Suspense fallback={<div className="loading">加载中...</div>}><AdminUsers showToast={showToast} /></Suspense></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute allowedRole="admin"><Suspense fallback={<div className="loading">加载中...</div>}><AdminSettings showToast={showToast} /></Suspense></ProtectedRoute>} />
        <Route path="/promo/:code" element={<Suspense fallback={<div className="loading">加载中...</div>}><PromoLanding /></Suspense>} />
      </Routes>
      {!hideNav && <BottomNav />}
    </div>
  );
}

function LoginPrompt() {
  return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>&#x1f512;</div>
      <p style={{ color: '#999', marginBottom: 20 }}>请先登录</p>
      <button className="btn btn-primary" onClick={() => { window.location.href = '/'; }}>去登录</button>
    </div>
  );
}
