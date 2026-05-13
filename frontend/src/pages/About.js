import React from 'react';
import { motion } from 'framer-motion';
import './About.css';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.12, duration: 0.5 } }),
};

const stats = [
  { label: 'Products', value: '500+', icon: '📦' },
  { label: 'Happy Customers', value: '10K+', icon: '😊' },
  { label: 'Brands', value: '50+', icon: '🏷️' },
  { label: 'Years of Service', value: '5+', icon: '🏆' },
];

const values = [
  { icon: '🔒', title: 'Trusted Quality', desc: 'Every product is verified and sourced from authorized distributors to ensure 100% authenticity.' },
  { icon: '🚚', title: 'Fast Delivery', desc: 'We deliver across India in record time. Same-day delivery available in select cities.' },
  { icon: '💬', title: '24/7 Support', desc: 'Our dedicated team is available round the clock to assist you with any queries or issues.' },
  { icon: '↩️', title: 'Easy Returns', desc: 'Hassle-free 7-day return policy. Not happy? We will make it right, guaranteed.' },
];

const About = () => {
  return (
    <div className="about-page">
      {/* Hero */}
      <section className="about-hero">
        <motion.div
          className="about-hero-content"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
        >
          <motion.span className="about-badge" variants={fadeUp} custom={0}>Our Story</motion.span>
          <motion.h1 variants={fadeUp} custom={1}>
            Powering India's <span className="highlight">Digital Future</span>
          </motion.h1>
          <motion.p variants={fadeUp} custom={2}>
            Gada Electronics is your trusted partner for all things tech. From the latest smartphones 
            to home appliances, we bring the best electronics to your doorstep at the best prices.
          </motion.p>
        </motion.div>
        <div className="about-hero-visual">
          <motion.div
            className="about-hero-emoji-grid"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {['📱','💻','🎧','📺','⌚','❄️','🖥️','🎵'].map((e, i) => (
              <motion.div
                key={i}
                className="emoji-float"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
              >
                {e}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="about-stats">
        <div className="container">
          <div className="stats-grid">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                className="stat-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                whileHover={{ y: -4 }}
              >
                <div className="stat-icon">{s.icon}</div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="about-values">
        <div className="container">
          <motion.h2
            className="section-title centered"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Why Choose Gada Electronics?
          </motion.h2>
          <div className="values-grid">
            {values.map((v, i) => (
              <motion.div
                key={i}
                className="value-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                whileHover={{ y: -6, boxShadow: '0 16px 40px rgba(37,99,235,0.12)' }}
              >
                <div className="value-icon">{v.icon}</div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="about-mission">
        <div className="container">
          <motion.div
            className="mission-card"
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="mission-emoji">🎯</span>
            <h2>Our Mission</h2>
            <p>
              To make premium electronics accessible to every Indian household by offering genuine products, 
              competitive prices, and exceptional service. We believe technology should empower everyone, 
              and we're here to make that happen — one device at a time.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default About;
