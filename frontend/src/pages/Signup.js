import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { registerUser, googleAuth } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Auth.css';

const Signup = () => {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', confirm_password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      toast.error('Passwords do not match!');
      return;
    }
    setLoading(true);
    try {
      const res = await registerUser(form);
      login(res.data.user, res.data.tokens);
      toast.success('Account created! Welcome 🎉');
      navigate('/');
    } catch (err) {
      const errors = err.response?.data;
      const msg = errors ? Object.values(errors).flat()[0] : 'Registration failed';
      toast.error(msg);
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
        toast.success('Account created with Google! 🎉');
        navigate('/');
      } catch { toast.error('Google signup failed'); }
    },
  });

  return (
    <div className="auth-page">
      <motion.div className="auth-card" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="auth-logo">⚡</div>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-sub">Join Gada Electronics today</p>

        <button className="google-btn" onClick={() => handleGoogle()}>
          <span className="google-icon">G</span> Sign up with Google
        </button>

        <div className="divider"><span>or</span></div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row">
            <div className="form-group">
              <label>First Name</label>
              <input type="text" placeholder="John" value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input type="text" placeholder="Doe" value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="Min. 6 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" placeholder="••••••••" value={form.confirm_password} onChange={e => setForm({ ...form, confirm_password: e.target.value })} required />
          </div>
          <motion.button type="submit" className="auth-submit-btn" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            {loading ? 'Creating account...' : 'Create Account →'}
          </motion.button>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      </motion.div>
    </div>
  );
};

export default Signup;
