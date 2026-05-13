import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import './Hero.css';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const DEFAULT_SLIDES = [
  { id: 'd1', title: 'Next-Gen Smartphones',    subtitle: 'Discover the latest phones with cutting-edge technology', button_text: 'Shop Phones',  link: '/products?category=phone',        bg_color: 'linear-gradient(135deg,#1e40af,#3b82f6,#60a5fa)', emoji: '📱' },
  { id: 'd2', title: 'Power Laptops',            subtitle: 'Unleash your productivity with top performance laptops',  button_text: 'Shop Laptops',  link: '/products?category=laptop',       bg_color: 'linear-gradient(135deg,#7c3aed,#a78bfa,#c4b5fd)', emoji: '💻' },
  { id: 'd3', title: 'Smart Watches',            subtitle: 'Stay connected and stylish with premium smartwatches',    button_text: 'Shop Watches',  link: '/products?category=smart_watch',  bg_color: 'linear-gradient(135deg,#059669,#34d399,#6ee7b7)', emoji: '⌚' },
  { id: 'd4', title: 'Premium Headphones',       subtitle: 'Experience pure sound with our audiophile collection',    button_text: 'Shop Audio',    link: '/products?category=headphone',    bg_color: 'linear-gradient(135deg,#dc2626,#f87171,#fca5a5)', emoji: '🎧' },
  { id: 'd5', title: 'Home Appliances',          subtitle: 'Smart TVs, ACs and more for your perfect home',          button_text: 'Shop Now',      link: '/products?category=tv',           bg_color: 'linear-gradient(135deg,#d97706,#fbbf24,#fde68a)', emoji: '📺' },
];

const Hero = () => {
  const [slides, setSlides]             = useState(DEFAULT_SLIDES);
  const [current, setCurrent]           = useState(0);
  const [direction, setDirection]       = useState(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [loaded, setLoaded]             = useState(false);

  // Fetch from backend — always try, use defaults as fallback
  useEffect(() => {
    fetch(`${API_BASE}/offers/hero-slides/`)
      .then(r => r.json())
      .then(data => {
        // Handle both array and paginated {results:[]} responses
        const list = Array.isArray(data) ? data : (data.results || []);
        const active = list.filter(s => s.is_active !== false);
        if (active.length > 0) {
          setSlides(active);
          setCurrent(0);
        }
        // else keep DEFAULT_SLIDES
      })
      .catch(() => {
        // Backend not running — keep DEFAULT_SLIDES silently
      })
      .finally(() => setLoaded(true));
  }, []);

  const goTo = useCallback((index) => {
    setDirection(index > current ? 1 : -1);
    setCurrent(index);
  }, [current]);

  const next = useCallback(() => {
    setDirection(1);
    setCurrent(prev => (prev + 1) % slides.length);
  }, [slides.length]);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrent(prev => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!isAutoPlaying || !loaded) return;
    const id = setInterval(next, 4500);
    return () => clearInterval(id);
  }, [next, isAutoPlaying, loaded]);

  const variants = {
    enter:  (d) => ({ x: d > 0 ? '100%' : '-100%', opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit:   (d) => ({ x: d > 0 ? '-60%' : '60%', opacity: 0, scale: 0.95 }),
  };

  const slide = slides[current] || DEFAULT_SLIDES[0];

  // Resolve image URL — handles both absolute and relative paths
  const imageUrl = slide.image_url || (slide.image
    ? (slide.image.startsWith('http') ? slide.image : `http://localhost:8000${slide.image}`)
    : null);

  return (
    <div
      className="hero"
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
    >
      <AnimatePresence custom={direction} mode="wait">
        <motion.div
          key={slide.id || current}
          className="hero-slide"
          style={{ background: slide.bg_color || slide.bg || 'linear-gradient(135deg,#1e40af,#3b82f6)' }}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ type: 'tween', duration: 0.55, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* Background image */}
          {imageUrl && (
            <img src={imageUrl} alt={slide.title} className="hero-bg-img" />
          )}
          <div className="hero-overlay" />

          {/* Content */}
          <div className="hero-content">
            <motion.span
              className="hero-emoji"
              key={`emoji-${slide.id || current}`}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.15 }}
            >
              {slide.emoji || '⚡'}
            </motion.span>

            <motion.h1
              className="hero-title"
              key={`title-${slide.id || current}`}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.45 }}
            >
              {slide.title}
            </motion.h1>

            {slide.subtitle && (
              <motion.p
                className="hero-subtitle"
                key={`sub-${slide.id || current}`}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.38, duration: 0.45 }}
              >
                {slide.subtitle}
              </motion.p>
            )}

            <motion.div
              key={`btn-${slide.id || current}`}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.52, duration: 0.4 }}
            >
              <Link to={slide.link || '/products'} className="hero-btn">
                <span>{slide.button_text || 'Shop Now'}</span>
                <span className="hero-btn-arrow">→</span>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Prev / Next arrows */}
      <button className="hero-nav hero-prev" onClick={prev} aria-label="Previous slide">‹</button>
      <button className="hero-nav hero-next" onClick={next} aria-label="Next slide">›</button>

      {/* Dot indicators */}
      <div className="hero-dots">
        {slides.map((_, i) => (
          <motion.button
            key={i}
            className={`hero-dot ${i === current ? 'active' : ''}`}
            onClick={() => goTo(i)}
            whileHover={{ scale: 1.3 }}
            whileTap={{ scale: 0.9 }}
            animate={{ width: i === current ? 28 : 10 }}
            transition={{ duration: 0.3 }}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Auto-play progress bar */}
      {isAutoPlaying && loaded && (
        <motion.div
          className="hero-progress"
          key={`progress-${current}`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 4.5, ease: 'linear' }}
        />
      )}
    </div>
  );
};

export default Hero;