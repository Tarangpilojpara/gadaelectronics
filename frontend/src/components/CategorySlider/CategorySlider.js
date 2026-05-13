import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './CategorySlider.css';

const CATEGORIES = [
  { slug: 'phone', name: 'Phones', icon: '📱', color: '#dbeafe', accent: '#2563eb' },
  { slug: 'laptop', name: 'Laptops', icon: '💻', color: '#ede9fe', accent: '#7c3aed' },
  { slug: 'computer_accessory', name: 'Accessories', icon: '🖥️', color: '#dcfce7', accent: '#16a34a' },
  { slug: 'storage', name: 'Storage', icon: '💾', color: '#fef9c3', accent: '#ca8a04' },
  { slug: 'headphone', name: 'Headphones', icon: '🎧', color: '#fce7f3', accent: '#db2777' },
  { slug: 'tv', name: 'Television', icon: '📺', color: '#ffedd5', accent: '#ea580c' },
  { slug: 'ac', name: 'Air Conditioner', icon: '❄️', color: '#e0f2fe', accent: '#0284c7' },
  { slug: 'washing_machine', name: 'Washing Machine', icon: '🫧', color: '#f0fdf4', accent: '#15803d' },
  { slug: 'music', name: 'Music', icon: '🎵', color: '#fdf4ff', accent: '#9333ea' },
  { slug: 'smart_watch', name: 'Smart Watch', icon: '⌚', color: '#fff1f2', accent: '#e11d48' },
];

const CategorySlider = () => {
  const navigate = useNavigate();
  const sliderRef = useRef(null);

  const scroll = (dir) => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: dir * 280, behavior: 'smooth' });
    }
  };

  return (
    <section className="category-section">
      <div className="category-header">
        <motion.h2
          className="section-title"
          initial={{ x: -30, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          Shop by Category
        </motion.h2>
        <div className="slider-controls">
          <button className="slider-ctrl" onClick={() => scroll(-1)} aria-label="Scroll left">‹</button>
          <button className="slider-ctrl" onClick={() => scroll(1)} aria-label="Scroll right">›</button>
        </div>
      </div>

      <div className="category-track-wrapper">
        <div className="category-track" ref={sliderRef}>
          {CATEGORIES.map((cat, i) => (
            <motion.button
              key={cat.slug}
              className="category-pill"
              style={{ '--cat-bg': cat.color, '--cat-accent': cat.accent }}
              onClick={() => navigate(`/products?category=${cat.slug}`)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              whileHover={{ y: -4, scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
            >
              <div className="cat-icon-wrap">
                <span className="cat-icon">{cat.icon}</span>
              </div>
              <span className="cat-name">{cat.name}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategorySlider;