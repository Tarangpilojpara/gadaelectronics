// Login.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { loginUser, googleAuth } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Auth.css';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginUser(form);
      login(res.data.user, res.data.tokens);
      toast.success('Welcome back! 👋');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.non_field_errors?.[0] || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
        });
        const { sub, email, given_name, family_name, picture } = userInfo.data;
        const res = await googleAuth({ token: tokenResponse.access_token, email, first_name: given_name, last_name: family_name, google_id: sub, avatar: picture });
        login(res.data.user, res.data.tokens);
        toast.success('Logged in with Google! 🎉');
        navigate('/');
      } catch { toast.error('Google login failed'); }
    },
    onError: () => toast.error('Google login failed'),
  });

  return (
    <div className="auth-page">
      <motion.div className="auth-card" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="auth-logo">⚡</div>
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-sub">Log in to your Gada Electronics account</p>

        <button className="google-btn" onClick={() => handleGoogle()}>
          <span className="google-icon">G</span> Continue with Google
        </button>

        <div className="divider"><span>or</span></div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <motion.button type="submit" className="auth-submit-btn" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            {loading ? 'Logging in...' : 'Login →'}
          </motion.button>
        </form>

        <p className="auth-switch">Don't have an account? <Link to="/signup">Sign up</Link></p>
      </motion.div>
    </div>
  );
};

export default Login;
