import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getMyOrders } from '../utils/api';
import './Orders.css';

const STATUS_COLOR = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  processing: '#8b5cf6',
  shipped: '#06b6d4',
  delivered: '#10b981',
  cancelled: '#ef4444',
  returned: '#6b7280',
};

const Orders = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate('/login');
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      getMyOrders()
        .then(res => setOrders(res.data.results || res.data))
        .catch(() => {})
        .finally(() => setFetching(false));
    }
  }, [user]);

  if (loading || fetching) return (
    <div className="orders-loading">
      <div className="spinner" />
      <p>Loading your orders...</p>
    </div>
  );

  return (
    <div className="orders-page">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="orders-header">
            <h1>📦 My Orders</h1>
            <Link to="/products" className="continue-shopping-btn">Continue Shopping →</Link>
          </div>

          {orders.length === 0 ? (
            <motion.div
              className="orders-empty"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="empty-icon">📭</div>
              <h2>No orders yet</h2>
              <p>Looks like you haven't placed any orders. Start shopping!</p>
              <Link to="/products" className="shop-now-btn">Shop Now</Link>
            </motion.div>
          ) : (
            <div className="orders-list">
              {orders.map((order, i) => (
                <motion.div
                  key={order.id}
                  className="order-card"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <div className="order-card-header">
                    <div>
                      <span className="order-number">Order #{order.order_number}</span>
                      <span className="order-date">
                        {new Date(order.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'long', year: 'numeric'
                        })}
                      </span>
                    </div>
                    <span
                      className="order-status-badge"
                      style={{ background: STATUS_COLOR[order.status] + '22', color: STATUS_COLOR[order.status] }}
                    >
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>

                  <div className="order-items-preview">
                    {(order.items || []).map((item, j) => (
                      <div key={j} className="order-item-row">
                        <span className="item-name">{item.product_name}</span>
                        <span className="item-qty">x{item.quantity}</span>
                        <span className="item-price">₹{parseFloat(item.subtotal).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>

                  <div className="order-card-footer">
                    <div className="order-payment">
                      <span>Payment: </span>
                      <span className={`payment-status ${order.payment_status}`}>{order.payment_status}</span>
                    </div>
                    <div className="order-total">
                      Total: <strong>₹{parseFloat(order.total_amount).toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Orders;
