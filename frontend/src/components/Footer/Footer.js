import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Footer.css';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-wave">
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 60L60 50C120 40 240 20 360 16.7C480 13.3 600 26.7 720 33.3C840 40 960 40 1080 33.3C1200 26.7 1320 13.3 1380 6.7L1440 0V60H1380C1320 60 1200 60 1080 60C960 60 840 60 720 60C600 60 480 60 360 60C240 60 120 60 60 60H0Z" fill="#f8fafc"/>
        </svg>
      </div>

      <div className="footer-main">
        <div className="footer-container">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <div className="footer-logo-icon">⚡</div>
              <div>
                <div className="footer-logo-main">Gada Electronics</div>
                <div className="footer-logo-sub">Your One-Stop Electronics Shop</div>
              </div>
            </Link>
            <p className="footer-desc">
              Bringing the best electronics to your doorstep. Quality products, great prices, and exceptional service.
            </p>
            <div className="footer-socials">
              {['📘','🐦','📸','▶️'].map((icon, i) => (
                <motion.a key={i} href="#" className="social-icon" whileHover={{ y: -4 }} whileTap={{ scale: 0.9 }}>
                  {icon}
                </motion.a>
              ))}
            </div>
          </div>

          <div className="footer-links-group">
            <h4 className="footer-heading">Categories</h4>
            <ul>
              {['Phones','Laptops','Headphones','Smart Watch','Television','AC','Accessories'].map(cat => (
                <li key={cat}>
                  <Link to={`/products?category=${cat.toLowerCase().replace(' ', '_')}`} className="footer-link">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-links-group">
            <h4 className="footer-heading">Quick Links</h4>
            <ul>
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/products" className="footer-link">All Products</Link></li>
              <li><Link to="/about" className="footer-link">About Us</Link></li>
              <li><Link to="/cart" className="footer-link">Cart</Link></li>
              <li><Link to="/orders" className="footer-link">My Orders</Link></li>
            </ul>
          </div>

          <div className="footer-links-group">
            <h4 className="footer-heading">Contact</h4>
            <ul className="contact-list">
              <li>📍 Rajkot, Gujarat, India</li>
              <li>📞 +91 98765 43210</li>
              <li>✉️ support@gadaelectronics.in</li>
              <li>🕐 Mon–Sat: 9am – 8pm</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-container footer-bottom-inner">
          <p>© {year} Gada Electronics. All rights reserved.</p>
          <div className="payment-icons">
            <span>💳 Cards</span>
            <span>📱 UPI</span>
            <span>🏦 NetBanking</span>
            <span>💵 COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
