import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../utils/api';
import { toast } from 'react-toastify';
import './Checkout.css';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [form, setForm] = useState({
    shipping_name: user ? `${user.first_name} ${user.last_name}`.trim() : '',
    shipping_email: user?.email || '',
    shipping_phone: user?.phone || '',
    shipping_address: user?.address || '',
    shipping_city: user?.city || '',
    shipping_state: user?.state || '',
    shipping_pincode: user?.pincode || '',
    notes: '',
  });

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  const shipping = cartTotal >= 999 ? 0 : 99;
  const total = cartTotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to place order'); navigate('/login'); return; }
    setLoading(true);
    try {
      const items = cart.map(item => ({
        product: item.id,
        product_name: item.name,
        product_price: parseFloat(item.final_price || item.price),
        quantity: item.quantity,
        subtotal: parseFloat(item.final_price || item.price) * item.quantity,
      }));
      await createOrder({ ...form, payment_method: paymentMethod, items });
      clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate('/orders');
    } catch (err) {
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <div className="container">
        <motion.h1 className="checkout-title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          📦 Checkout
        </motion.h1>

        <div className="checkout-layout">
          <form onSubmit={handleSubmit} className="checkout-form">
            <div className="checkout-section">
              <h2>Shipping Information</h2>
              <div className="form-grid">
                {[
                  { key: 'shipping_name', label: 'Full Name', type: 'text', placeholder: 'John Doe', required: true },
                  { key: 'shipping_email', label: 'Email', type: 'email', placeholder: 'john@email.com', required: true },
                  { key: 'shipping_phone', label: 'Phone', type: 'tel', placeholder: '+91 98765 43210', required: true },
                  { key: 'shipping_address', label: 'Address', type: 'text', placeholder: 'Street, Area', required: true },
                  { key: 'shipping_city', label: 'City', type: 'text', placeholder: 'Rajkot', required: true },
                  { key: 'shipping_state', label: 'State', type: 'text', placeholder: 'Gujarat', required: true },
                  { key: 'shipping_pincode', label: 'Pincode', type: 'text', placeholder: '360001', required: true },
                ].map(field => (
                  <div key={field.key} className={`form-group ${field.key === 'shipping_address' ? 'full-width' : ''}`}>
                    <label>{field.label}</label>
                    <input
                      type={field.type}
                      placeholder={field.placeholder}
                      value={form[field.key]}
                      onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                      required={field.required}
                    />
                  </div>
                ))}
                <div className="form-group full-width">
                  <label>Order Notes (Optional)</label>
                  <textarea
                    placeholder="Any special instructions?"
                    value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div className="checkout-section">
              <h2>Payment Method</h2>
              <div className="payment-methods">
                {[
                  { value: 'cod', label: 'Cash on Delivery', icon: '💵' },
                  { value: 'upi', label: 'UPI Payment', icon: '📱' },
                  { value: 'online', label: 'Card / NetBanking', icon: '💳' },
                ].map(pm => (
                  <motion.label
                    key={pm.value}
                    className={`payment-option ${paymentMethod === pm.value ? 'selected' : ''}`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={pm.value}
                      checked={paymentMethod === pm.value}
                      onChange={() => setPaymentMethod(pm.value)}
                    />
                    <span className="pm-icon">{pm.icon}</span>
                    <span className="pm-label">{pm.label}</span>
                  </motion.label>
                ))}
              </div>
            </div>

            <motion.button
              type="submit"
              className="place-order-btn"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? '⏳ Placing Order...' : `🎉 Place Order · ₹${total.toLocaleString('en-IN')}`}
            </motion.button>
          </form>

          {/* Order Summary */}
          <motion.div className="checkout-summary" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2>Order Items ({cart.length})</h2>
            <div className="order-items-list">
              {cart.map(item => {
                const price = parseFloat(item.final_price || item.price);
                return (
                  <div key={item.id} className="order-item">
                    <img src={item.primary_image || `https://placehold.co/54x54/dbeafe/2563eb?text=${item.name[0]}`} alt={item.name} />
                    <div className="order-item-info">
                      <p>{item.name}</p>
                      <span>Qty: {item.quantity}</span>
                    </div>
                    <span className="order-item-price">₹{(price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                );
              })}
            </div>
            <div className="summary-rows">
              <div className="summary-row"><span>Subtotal</span><span>₹{cartTotal.toLocaleString('en-IN')}</span></div>
              <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? '🎁 FREE' : `₹${shipping}`}</span></div>
              <div className="summary-divider" />
              <div className="summary-row total-row"><span>Total</span><span>₹{total.toLocaleString('en-IN')}</span></div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
