import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { getOrders, updateOrderStatus } from '../utils/api';
import './AdminPage.css';

const STATUS_OPTIONS = ['pending','confirmed','processing','shipped','delivered','cancelled','returned'];
const PAYMENT_STATUS = ['pending','paid','failed','refunded'];

const STATUS_COLORS = {
  pending: '#f59e0b', confirmed: '#3b82f6', processing: '#8b5cf6',
  shipped: '#06b6d4', delivered: '#10b981', cancelled: '#ef4444', returned: '#6b7280',
};

export default function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [newPayment, setNewPayment] = useState('');

  const load = () => {
    setLoading(true);
    getOrders({ admin: true })
      .then(res => setOrders(res.data.results || res.data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openDetail = (order) => {
    setSelected(order);
    setNewStatus(order.status);
    setNewPayment(order.payment_status);
  };

  const handleUpdate = async () => {
    if (!selected) return;
    setUpdating(true);
    try {
      await updateOrderStatus(selected.id, { status: newStatus, payment_status: newPayment });
      toast.success('Order updated!');
      setSelected(null);
      load();
    } catch { toast.error('Update failed'); }
    finally { setUpdating(false); }
  };

  const filtered = orders.filter(o => {
    const q = search.toLowerCase();
    return (!q || o.order_number?.toLowerCase().includes(q) || o.user_email?.toLowerCase().includes(q))
      && (!statusFilter || o.status === statusFilter);
  });

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>🛒 Orders</h1>
          <p>{orders.length} total orders</p>
        </div>
      </div>

      <div className="filters-bar">
        <input className="search-input" placeholder="🔍 Search by order # or email..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loading-state"><div className="dash-spinner" /> Loading orders...</div>
      ) : (
        <div className="table-card">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Order #</th><th>Customer</th><th>Amount</th><th>Payment</th><th>Status</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(o => (
                  <tr key={o.id}>
                    <td><strong>#{o.order_number}</strong></td>
                    <td>
                      <div>{o.shipping_name}</div>
                      <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{o.user_email}</div>
                    </td>
                    <td><strong>₹{parseFloat(o.total_amount).toLocaleString('en-IN')}</strong></td>
                    <td>
                      <span className={`pill ${o.payment_status === 'paid' ? 'green' : o.payment_status === 'failed' ? 'delete' : 'gray'}`}>
                        {o.payment_status}
                      </span>
                    </td>
                    <td>
                      <span className="status-badge" style={{ background: (STATUS_COLORS[o.status]||'#6b7280') + '22', color: STATUS_COLORS[o.status]||'#6b7280' }}>
                        {o.status}
                      </span>
                    </td>
                    <td>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button className="act-btn view" onClick={() => openDetail(o)}>👁️ View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="empty-state">No orders found</div>}
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selected && (
          <div className="modal-overlay" onClick={() => setSelected(null)}>
            <motion.div
              className="modal-box medium"
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.93, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93 }}
              transition={{ duration: 0.22 }}
            >
              <div className="modal-header">
                <h2>Order #{selected.order_number}</h2>
                <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
              </div>
              <div className="modal-form">
                <div className="order-detail-section">
                  <h4>🧑 Customer</h4>
                  <p><strong>{selected.shipping_name}</strong> · {selected.shipping_email}</p>
                  <p>{selected.shipping_phone}</p>
                  <p style={{ color: 'var(--gray-500)', fontSize: 13, marginTop: 4 }}>
                    {selected.shipping_address}, {selected.shipping_city}, {selected.shipping_state} - {selected.shipping_pincode}
                  </p>
                </div>
                <div className="order-detail-section">
                  <h4>📦 Items</h4>
                  {(selected.items || []).map((item, i) => (
                    <div key={i} className="order-item-row">
                      <span>{item.product_name}</span>
                      <span>x{item.quantity}</span>
                      <span>₹{parseFloat(item.subtotal).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                  <div className="order-total-row">
                    Total: <strong>₹{parseFloat(selected.total_amount).toLocaleString('en-IN')}</strong>
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Order Status</label>
                    <select value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Payment Status</label>
                    <select value={newPayment} onChange={e => setNewPayment(e.target.value)}>
                      {PAYMENT_STATUS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn-secondary" onClick={() => setSelected(null)}>Close</button>
                  <button className="btn-primary" onClick={handleUpdate} disabled={updating}>
                    {updating ? 'Updating...' : 'Update Order'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
