import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useAdminAuth } from '../context/AuthContext';
import { adminLogin } from '../utils/api';
import './AdminLogin.css';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAdminAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await adminLogin(form);
      const { user, tokens } = res.data;
      if (!user.is_staff) { toast.error('Access denied. Admin only.'); return; }
      login(user, tokens.access);
      toast.success('Welcome back, ' + (user.first_name || 'Admin') + '!');
    } catch (err) {
      toast.error(err.response?.data?.non_field_errors?.[0] || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring', stiffness: 120 }}
      >
        <div className="login-logo">
          <div className="login-icon">⚡</div>
          <h1>Gada <span>Admin</span></h1>
          <p>Sign in to manage your store</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="admin@gadaelectronics.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>
          <motion.button
            type="submit"
            className="login-btn"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {loading ? <span className="btn-spinner" /> : '🔐 Sign In to Admin Panel'}
          </motion.button>
        </form>

        <p className="login-note">This panel is restricted to authorized administrators only.</p>
      </motion.div>

      {/* Animated background */}
      <div className="login-bg">
        {['📱','💻','📺','🎧','⌚','❄️','🖥️','🎵','💾','📦'].map((e, i) => (
          <motion.div
            key={i}
            className="bg-float"
            style={{ left: `${(i * 10) + 3}%` }}
            animate={{ y: [0, -20, 0], rotate: [0, 8, -8, 0] }}
            transition={{ duration: 4 + i * 0.4, repeat: Infinity, delay: i * 0.5 }}
          >
            {e}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
