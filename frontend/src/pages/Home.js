import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Hero from '../components/Hero/Hero';
import CategorySlider from '../components/CategorySlider/CategorySlider';
import ProductCard from '../components/ProductCard/ProductCard';
import { getFeaturedProducts, getProducts } from '../utils/api';
import './Home.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.4, 0, 0.2, 1] }
  })
};

const FEATURES = [
  { icon: '🚚', title: 'Free Delivery',    desc: 'On orders above ₹999' },
  { icon: '🔒', title: 'Secure Payment',   desc: 'UPI, Cards, COD accepted' },
  { icon: '↩️', title: 'Easy Returns',     desc: '7-day hassle-free returns' },
  { icon: '⚡', title: '24/7 Support',     desc: 'Always here to help you' },
];

export default function Home() {
  const [featured,    setFeatured]    = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [offers,      setOffers]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch products + offers in parallel
    Promise.all([
      getFeaturedProducts(),
      getProducts({ ordering: '-created_at' }),
      fetch(`${API_BASE}/offers/`).then(r => r.ok ? r.json() : []).catch(() => []),
    ])
      .then(([featRes, newRes, offersData]) => {
        setFeatured(featRes.data || []);
        setNewArrivals(
          Array.isArray(newRes.data) ? newRes.data : (newRes.data.results || [])
        );
        const list = Array.isArray(offersData)
          ? offersData
          : (offersData.results || []);
        setOffers(list.filter(o => o.is_active));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="home-page">

      {/* ── Hero Slider ─────────────────────────────────── */}
      <Hero />

      {/* ── Feature Strip ───────────────────────────────── */}
      <section className="feature-strip">
        <div className="container">
          <div className="feature-strip-grid">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                className="feature-chip"
                variants={fadeUp} initial="hidden"
                whileInView="visible" viewport={{ once: true }}
                custom={i}
                whileHover={{ y: -3 }}
              >
                <span className="fc-icon">{f.icon}</span>
                <div>
                  <div className="fc-title">{f.title}</div>
                  <div className="fc-desc">{f.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Category Slider ──────────────────────────────── */}
      <CategorySlider />

      {/* ── Active Offers Banner ─────────────────────────── */}
      {offers.length > 0 && (
        <section className="offers-section">
          <div className="container">
            <motion.div
              className="section-header"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div>
                <h2 className="section-title">🏷️ Active Offers</h2>
                <p className="section-sub">Limited time deals — grab them fast!</p>
              </div>
            </motion.div>

            <div className="offers-grid">
              {offers.map((offer, i) => (
                <motion.div
                  key={offer.id}
                  className="offer-card"
                  variants={fadeUp} initial="hidden"
                  whileInView="visible" viewport={{ once: true }}
                  custom={i}
                  whileHover={{ y: -6, scale: 1.02 }}
                  onClick={() => navigate(offer.category_link ? `/products?category=${offer.category_link}` : '/products')}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Offer Image */}
                  {(offer.image_url || offer.image) && (
                    <div className="offer-img-wrap">
                      <img
                        src={offer.image_url || (offer.image?.startsWith('http') ? offer.image : `http://localhost:8000${offer.image}`)}
                        alt={offer.title}
                        className="offer-img"
                        onError={e => { e.target.style.display = 'none'; }}
                      />
                      <div className="offer-img-overlay" />
                    </div>
                  )}
                  <div className="offer-card-body">
                    <div className="offer-card-top">
                      <div className="offer-discount-badge">
                        {offer.discount_percent}% OFF
                      </div>
                      {offer.coupon_code && (
                        <div className="offer-coupon">
                          <span className="coupon-label">USE CODE</span>
                          <span className="coupon-value">{offer.coupon_code}</span>
                        </div>
                      )}
                    </div>
                    <h3 className="offer-title">{offer.title}</h3>
                    {offer.description && (
                      <p className="offer-desc">{offer.description}</p>
                    )}
                    <div className="offer-footer">
                      {offer.valid_to && (
                        <div className="offer-expiry">
                          ⏰ Ends {new Date(offer.valid_to).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </div>
                      )}
                      <div className="offer-cta">Shop Now →</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured Products ────────────────────────────── */}
      <section className="products-section">
        <div className="container">
          <div className="section-header">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="section-title">⭐ Featured Products</h2>
              <p className="section-sub">Hand-picked deals just for you</p>
            </motion.div>
            <Link to="/products?featured=true" className="see-all-btn">View All →</Link>
          </div>

          {loading ? (
            <div className="products-grid">
              {[...Array(8)].map((_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          ) : featured.length === 0 ? (
            <div className="empty-products">No featured products yet.</div>
          ) : (
            <div className="products-grid">
              {featured.slice(0, 8).map((p, i) => (
                <motion.div
                  key={p.id}
                  variants={fadeUp} initial="hidden"
                  whileInView="visible" viewport={{ once: true }}
                  custom={i % 4}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Promo Banner ─────────────────────────────────── */}
      <section className="promo-section">
        <div className="container">
          <motion.div
            className="promo-banner"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="promo-left">
              <span className="promo-badge">🔥 Limited Time</span>
              <h2>Biggest Sale of the Season!</h2>
              <p>Up to <strong>40% OFF</strong> on top electronics — phones, laptops, TVs & more.</p>
              <Link to="/products" className="promo-cta-btn">
                Explore Deals <span>→</span>
              </Link>
            </div>
            <div className="promo-right">
              {['📱','💻','🎧','📺','⌚','❄️'].map((e, i) => (
                <motion.span
                  key={i}
                  className="promo-float-emoji"
                  animate={{ y: [0, -14, 0], rotate: [0, 6, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 2.8 + i * 0.3, delay: i * 0.2 }}
                >
                  {e}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── New Arrivals ─────────────────────────────────── */}
      <section className="products-section">
        <div className="container">
          <div className="section-header">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="section-title">🆕 New Arrivals</h2>
              <p className="section-sub">Fresh stock — just in</p>
            </motion.div>
            <Link to="/products?ordering=-created_at" className="see-all-btn">View All →</Link>
          </div>

          {loading ? (
            <div className="products-grid">
              {[...Array(8)].map((_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          ) : (
            <div className="products-grid">
              {newArrivals.slice(0, 8).map((p, i) => (
                <motion.div
                  key={p.id}
                  variants={fadeUp} initial="hidden"
                  whileInView="visible" viewport={{ once: true }}
                  custom={i % 4}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Brand Trust Strip ────────────────────────────── */}
      <section className="brand-strip">
        <div className="container">
          <motion.p
            className="brand-strip-label"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          >
            Trusted brands we carry
          </motion.p>
          <div className="brand-logos">
            {['Apple','Samsung','Sony','Dell','LG','Bose','OnePlus','boAt'].map((b, i) => (
              <motion.div
                key={b}
                className="brand-logo-chip"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ scale: 1.06, background: '#dbeafe' }}
                onClick={() => navigate(`/products?search=${b}`)}
              >
                {b}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Us ───────────────────────────────────────── */}
      <section className="why-section">
        <div className="container">
          <motion.div
            className="why-header"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2>Why Shop at Gada Electronics?</h2>
            <p>We're committed to bringing you the best tech at the best prices</p>
          </motion.div>
          <div className="why-grid">
            {[
              { icon: '🏆', title: 'Genuine Products',  desc: 'Every item is 100% authentic, sourced from authorized dealers.' },
              { icon: '💰', title: 'Best Prices',       desc: 'Competitive pricing with exclusive deals you won\'t find elsewhere.' },
              { icon: '🔧', title: 'Expert Support',    desc: 'Our knowledgeable team helps you choose the right product.' },
              { icon: '📦', title: 'Fast Delivery',     desc: 'Same-day dispatch. Pan-India delivery in 2–5 business days.' },
            ].map((item, i) => (
              <motion.div
                key={i}
                className="why-card"
                variants={fadeUp} initial="hidden"
                whileInView="visible" viewport={{ once: true }}
                custom={i}
                whileHover={{ y: -8, boxShadow: '0 20px 50px rgba(37,99,235,0.13)' }}
              >
                <div className="why-icon-wrap">{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newsletter ───────────────────────────────────── */}
      <section className="newsletter-section">
        <div className="container">
          <motion.div
            className="newsletter-box"
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="nl-left">
              <h2>📬 Stay Updated</h2>
              <p>Get the latest deals, new arrivals and exclusive offers straight to your inbox.</p>
            </div>
            <div className="nl-right">
              <div className="nl-form">
                <input type="email" placeholder="Enter your email address..." className="nl-input" />
                <button className="nl-btn">Subscribe</button>
              </div>
              <p className="nl-note">No spam. Unsubscribe anytime.</p>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
}