import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import { getUsers, deleteUser, updateUser } from '../utils/api';
import './AdminPage.css';

export default function UsersAdmin() {
  const [users, setUsers]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [search, setSearch]           = useState('');
  const [roleFilter, setRoleFilter]   = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [viewUser, setViewUser]       = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    getUsers()
      .then(res => {
        const data = res.data;
        // Handle both paginated and non-paginated responses
        const list = Array.isArray(data) ? data : (data.results || []);
        setUsers(list);
      })
      .catch(err => {
        const msg = err.response?.status === 403
          ? 'Access denied. Admin privileges required.'
          : err.response?.data?.detail || 'Failed to load users. Check backend connection.';
        setError(msg);
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    try {
      await deleteUser(id);
      toast.success('User deleted successfully.');
      setDeleteConfirm(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed.');
    }
  };

  const handleToggleActive = async (user) => {
    try {
      await updateUser(user.id, { is_active: !user.is_active });
      toast.success(`User ${user.is_active ? 'deactivated' : 'activated'} successfully.`);
      load();
    } catch {
      toast.error('Failed to update user status.');
    }
  };

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchSearch = !q
      || u.email?.toLowerCase().includes(q)
      || u.first_name?.toLowerCase().includes(q)
      || u.last_name?.toLowerCase().includes(q);
    const matchRole = !roleFilter
      || (roleFilter === 'admin' && u.is_staff)
      || (roleFilter === 'user' && !u.is_staff);
    const matchStatus = !statusFilter
      || (statusFilter === 'active' && u.is_active)
      || (statusFilter === 'inactive' && !u.is_active);
    return matchSearch && matchRole && matchStatus;
  });

  const totalAdmins  = users.filter(u => u.is_staff).length;
  const totalActive  = users.filter(u => u.is_active).length;
  const totalInactive = users.filter(u => !u.is_active).length;

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>👥 Users</h1>
          <p>{users.length} registered users</p>
        </div>
        <button className="btn-primary" onClick={load}>🔄 Refresh</button>
      </div>

      {/* Summary Cards */}
      <div className="user-summary-cards">
        <div className="summary-card blue">
          <span className="sc-icon">👥</span>
          <div>
            <div className="sc-value">{users.length}</div>
            <div className="sc-label">Total Users</div>
          </div>
        </div>
        <div className="summary-card green">
          <span className="sc-icon">✅</span>
          <div>
            <div className="sc-value">{totalActive}</div>
            <div className="sc-label">Active</div>
          </div>
        </div>
        <div className="summary-card red">
          <span className="sc-icon">🚫</span>
          <div>
            <div className="sc-value">{totalInactive}</div>
            <div className="sc-label">Inactive</div>
          </div>
        </div>
        <div className="summary-card purple">
          <span className="sc-icon">🛡️</span>
          <div>
            <div className="sc-value">{totalAdmins}</div>
            <div className="sc-label">Admins</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <input
          className="search-input"
          placeholder="🔍 Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="filter-select" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Error State */}
      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
          <button onClick={load}>Retry</button>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="loading-state">
          <div className="dash-spinner" />
          <span>Loading users...</span>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Orders</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => (
                  <motion.tr
                    key={u.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <td>
                      <div className="product-cell">
                        <div className="user-avatar-cell" style={{
                          background: u.is_staff
                            ? 'linear-gradient(135deg,#7c3aed,#a78bfa)'
                            : 'linear-gradient(135deg,#2563eb,#60a5fa)'
                        }}>
                          {(u.first_name?.[0] || u.email?.[0] || 'U').toUpperCase()}
                        </div>
                        <div>
                          <div className="product-name">
                            {u.first_name || u.last_name
                              ? `${u.first_name || ''} ${u.last_name || ''}`.trim()
                              : 'No Name'}
                          </div>
                          <div className="product-brand">ID: {u.id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: 13 }}>{u.email}</td>
                    <td style={{ fontSize: 13 }}>{u.phone || '—'}</td>
                    <td>
                      <span className="stock-badge">{u.order_count ?? 0}</span>
                    </td>
                    <td>
                      {u.is_staff
                        ? <span className="pill blue">Admin</span>
                        : <span className="pill gray">User</span>}
                    </td>
                    <td>
                      <span className={`pill ${u.is_active ? 'green' : 'gray'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ fontSize: 13 }}>
                      {u.created_at
                        ? new Date(u.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                        : '—'}
                    </td>
                    <td>
                      <div className="action-btns">
                        <button
                          className="act-btn view"
                          onClick={() => setViewUser(u)}
                          title="View details"
                        >
                          👁️
                        </button>
                        <button
                          className={`act-btn ${u.is_active ? 'delete' : 'edit'}`}
                          onClick={() => handleToggleActive(u)}
                          disabled={u.is_staff}
                          title={u.is_staff ? 'Cannot modify admin' : u.is_active ? 'Deactivate' : 'Activate'}
                        >
                          {u.is_active ? '🚫' : '✅'}
                        </button>
                        <button
                          className="act-btn delete"
                          onClick={() => setDeleteConfirm(u)}
                          disabled={u.is_staff}
                          title={u.is_staff ? 'Cannot delete admin' : 'Delete user'}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {!loading && filtered.length === 0 && (
              <div className="empty-state">
                {users.length === 0 ? 'No users registered yet.' : 'No users match your search.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* View User Modal */}
      <AnimatePresence>
        {viewUser && (
          <div className="modal-overlay" onClick={() => setViewUser(null)}>
            <motion.div
              className="modal-box medium"
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.93, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93 }}
              transition={{ duration: 0.22 }}
            >
              <div className="modal-header">
                <h2>👤 User Details</h2>
                <button className="modal-close" onClick={() => setViewUser(null)}>✕</button>
              </div>
              <div className="modal-form">
                <div className="user-detail-header">
                  <div className="user-detail-avatar" style={{
                    background: viewUser.is_staff
                      ? 'linear-gradient(135deg,#7c3aed,#a78bfa)'
                      : 'linear-gradient(135deg,#2563eb,#60a5fa)'
                  }}>
                    {(viewUser.first_name?.[0] || viewUser.email?.[0] || 'U').toUpperCase()}
                  </div>
                  <div>
                    <h3>{viewUser.first_name} {viewUser.last_name}</h3>
                    <p>{viewUser.email}</p>
                    <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                      {viewUser.is_staff && <span className="pill blue">Admin</span>}
                      <span className={`pill ${viewUser.is_active ? 'green' : 'gray'}`}>
                        {viewUser.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="user-detail-grid">
                  <div className="detail-item"><span>📧 Email</span><strong>{viewUser.email}</strong></div>
                  <div className="detail-item"><span>📞 Phone</span><strong>{viewUser.phone || '—'}</strong></div>
                  <div className="detail-item"><span>🛒 Orders</span><strong>{viewUser.order_count ?? 0}</strong></div>
                  <div className="detail-item"><span>📅 Joined</span><strong>{viewUser.created_at ? new Date(viewUser.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'}</strong></div>
                  <div className="detail-item full"><span>📍 Address</span><strong>{viewUser.address || '—'}</strong></div>
                  <div className="detail-item"><span>🏙️ City</span><strong>{viewUser.city || '—'}</strong></div>
                  <div className="detail-item"><span>🗺️ State</span><strong>{viewUser.state || '—'}</strong></div>
                  <div className="detail-item"><span>📮 Pincode</span><strong>{viewUser.pincode || '—'}</strong></div>
                </div>
                <div className="modal-footer">
                  <button className="btn-secondary" onClick={() => setViewUser(null)}>Close</button>
                  {!viewUser.is_staff && (
                    <button
                      className={viewUser.is_active ? 'btn-danger' : 'btn-primary'}
                      onClick={() => { handleToggleActive(viewUser); setViewUser(null); }}
                    >
                      {viewUser.is_active ? '🚫 Deactivate' : '✅ Activate'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Delete Confirm */}
        {deleteConfirm && (
          <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
            <motion.div
              className="modal-box small"
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <div className="confirm-icon">🗑️</div>
              <h3>Delete User?</h3>
              <p>
                <strong>{deleteConfirm.email}</strong><br />
                This action cannot be undone.
              </p>
              <div className="confirm-btns">
                <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                <button className="btn-danger" onClick={() => handleDelete(deleteConfirm.id)}>Delete</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}