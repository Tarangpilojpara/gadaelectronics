import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getStats } from '../utils/api';
import './Dashboard.css';

const MOCK_CHART = [
  { name: 'Mon', orders: 4,  revenue: 12400 },
  { name: 'Tue', orders: 7,  revenue: 18900 },
  { name: 'Wed', orders: 5,  revenue: 14200 },
  { name: 'Thu', orders: 9,  revenue: 28700 },
  { name: 'Fri', orders: 12, revenue: 36500 },
  { name: 'Sat', orders: 18, revenue: 54800 },
  { name: 'Sun', orders: 14, revenue: 42300 },
];

const STATUS_COLORS = {
  pending:    '#f59e0b',
  confirmed:  '#3b82f6',
  processing: '#8b5cf6',
  shipped:    '#06b6d4',
  delivered:  '#10b981',
  cancelled:  '#ef4444',
};

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats()
      .then(res => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Full number formatted in Indian style — e.g. ₹32,47,500
  const fmtCurrency = (val) => {
    const num = Number(val || 0);
    return '₹' + num.toLocaleString('en-IN');
  };

  const fmtNum = (val) => Number(val || 0).toLocaleString('en-IN');

  if (loading) return (
    <div className="dash-loading">
      <div className="dash-spinner" />
      <p>Loading dashboard...</p>
    </div>
  );

  return (
    <div className="dashboard">

      {/* ── Header ───────────────────────────────────── */}
      <div className="dash-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to Gada Electronics admin panel</p>
        </div>
        <div className="dash-date">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>

      {/* ── Revenue Hero Card + 4 small cards ────────── */}
      <div className="stats-top-row">

        {/* Big Revenue Card */}
        <motion.div
          className="revenue-card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0 }}
        >
          <div className="revenue-card-icon">💰</div>
          <div className="revenue-label">Total Revenue</div>
          <div className="revenue-value">{fmtCurrency(stats?.total_revenue)}</div>
          <div className="revenue-sub">From all paid orders</div>
        </motion.div>

        {/* 4 small stat cards */}
        <div className="stats-small-grid">
          {[
            { key: 'total_orders',    label: 'Total Orders',   icon: '🛒', color: '#2563eb', bg: '#dbeafe' },
            { key: 'total_products',  label: 'Products',       icon: '📦', color: '#7c3aed', bg: '#ede9fe' },
            { key: 'total_users',     label: 'Users',          icon: '👥', color: '#f59e0b', bg: '#fef3c7' },
            { key: 'pending_orders',  label: 'Pending Orders', icon: '⏳', color: '#ef4444', bg: '#fee2e2' },
            { key: 'delivered_orders',label: 'Delivered',      icon: '✅', color: '#10b981', bg: '#d1fae5' },
          ].map((card, i) => (
            <motion.div
              key={card.key}
              className="stat-small-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (i + 1) * 0.07 }}
              style={{ '--card-color': card.color, '--card-bg': card.bg }}
            >
              <div className="ssc-icon">{card.icon}</div>
              <div className="ssc-body">
                <div className="ssc-value">{fmtNum(stats?.[card.key])}</div>
                <div className="ssc-label">{card.label}</div>
              </div>
              <div className="ssc-bar" />
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Charts Row ───────────────────────────────── */}
      <div className="charts-row">
        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3>📈 Weekly Revenue</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={MOCK_CHART}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#2563eb" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fontWeight: 700, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontFamily: 'Nunito' }}
                formatter={(v) => ['₹' + v.toLocaleString('en-IN'), 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          className="chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3>📦 Weekly Orders</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MOCK_CHART}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fontWeight: 700, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontFamily: 'Nunito' }}
              />
              <Bar dataKey="orders" fill="#7c3aed" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* ── Recent Orders ─────────────────────────────── */}
      <motion.div
        className="recent-orders-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <div className="card-header">
          <h3>🛒 Recent Orders</h3>
          <a href="/orders" className="view-all-link">View All →</a>
        </div>
        {!stats?.recent_orders?.length ? (
          <div className="empty-state">No orders yet</div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_orders.map(order => (
                  <tr key={order.id}>
                    <td><strong>#{order.order_number}</strong></td>
                    <td>{order.user_email}</td>
                    <td><strong>{fmtCurrency(order.total_amount)}</strong></td>
                    <td>
                      <span
                        className="status-badge"
                        style={{
                          background: (STATUS_COLORS[order.status] || '#6b7280') + '22',
                          color: STATUS_COLORS[order.status] || '#6b7280'
                        }}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>{new Date(order.created_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

    </div>
  );
}