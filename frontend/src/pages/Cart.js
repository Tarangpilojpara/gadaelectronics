import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';
import './Cart.css';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) return (
    <div className="cart-page">
      <div className="container">
        <motion.div className="empty-cart" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <div className="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <Link to="/products" className="shop-btn">Start Shopping →</Link>
        </motion.div>
      </div>
    </div>
  );

  const shipping = cartTotal >= 999 ? 0 : 99;
  const total = cartTotal + shipping;

  return (
    <div className="cart-page">
      <div className="container">
        <motion.h1 className="cart-title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          🛒 Your Cart <span className="cart-count-badge">{cart.length} items</span>
        </motion.h1>

        <div className="cart-layout">
          {/* Items */}
          <div className="cart-items">
            <AnimatePresence>
              {cart.map((item, i) => {
                const price = parseFloat(item.final_price || item.price);
                return (
                  <motion.div
                    key={item.id}
                    className="cart-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ delay: i * 0.05 }}
                    layout
                  >
                    <img
                      src={item.primary_image || `https://placehold.co/90x90/dbeafe/2563eb?text=${encodeURIComponent(item.name[0])}`}
                      alt={item.name}
                      className="cart-item-img"
                    />
                    <div className="cart-item-info">
                      <h3 className="cart-item-name">{item.name}</h3>
                      <p className="cart-item-cat">{item.category?.replace(/_/g, ' ')}</p>
                      <p className="cart-item-price">₹{price.toLocaleString('en-IN')}</p>
                    </div>
                    <div className="cart-item-qty">
                      <button className="qty-btn-sm" onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button className="qty-btn-sm" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                    <div className="cart-item-total">
                      ₹{(price * item.quantity).toLocaleString('en-IN')}
                    </div>
                    <motion.button
                      className="remove-btn"
                      onClick={() => { removeFromCart(item.id); toast.info('Item removed'); }}
                      whileHover={{ scale: 1.1, color: '#ef4444' }}
                      whileTap={{ scale: 0.9 }}
                    >
                      🗑️
                    </motion.button>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            <div className="cart-actions">
              <button className="clear-btn" onClick={() => { clearCart(); toast.info('Cart cleared'); }}>Clear Cart</button>
              <Link to="/products" className="continue-btn">← Continue Shopping</Link>
            </div>
          </div>

          {/* Summary */}
          <motion.div className="cart-summary" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <h2>Order Summary</h2>
            <div className="summary-row"><span>Subtotal</span><span>₹{cartTotal.toLocaleString('en-IN')}</span></div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? <span className="free-ship">FREE</span> : `₹${shipping}`}</span>
            </div>
            {shipping > 0 && <p className="free-ship-hint">Add ₹{(999 - cartTotal).toFixed(0)} more for free shipping!</p>}
            <div className="summary-divider" />
            <div className="summary-row total-row"><span>Total</span><span>₹{total.toLocaleString('en-IN')}</span></div>
            <motion.button
              className="checkout-btn"
              onClick={() => navigate('/checkout')}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              Proceed to Checkout →
            </motion.button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
