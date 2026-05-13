import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '../components/ProductCard/ProductCard';
import { getProducts } from '../utils/api';
import './Products.css';

const CATEGORIES = [
  { slug: '', name: 'All Products', icon: '🛍️' },
  { slug: 'phone', name: 'Phones', icon: '📱' },
  { slug: 'laptop', name: 'Laptops', icon: '💻' },
  { slug: 'computer_accessory', name: 'Accessories', icon: '🖥️', subs: [
    { slug: 'keyboard', name: 'Keyboard' },
    { slug: 'mouse', name: 'Mouse' },
    { slug: 'wire', name: 'Wire / Cable' },
    { slug: 'cpu', name: 'CPU' },
    { slug: 'ram', name: 'RAM' },
  ]},
  { slug: 'storage', name: 'Storage', icon: '💾' },
  { slug: 'headphone', name: 'Headphones', icon: '🎧' },
  { slug: 'tv', name: 'Television', icon: '📺' },
  { slug: 'ac', name: 'Air Conditioner', icon: '❄️' },
  { slug: 'washing_machine', name: 'Washing Machine', icon: '🫧' },
  { slug: 'music', name: 'Music', icon: '🎵' },
  { slug: 'smart_watch', name: 'Smart Watch', icon: '⌚' },
];

const SORT_OPTIONS = [
  { value: '',            label: 'Default' },
  { value: 'price',       label: 'Price: Low → High' },
  { value: '-price',      label: 'Price: High → Low' },
  { value: '-rating',     label: 'Top Rated' },
  { value: '-created_at', label: 'Newest First' },
  { value: 'name',        label: 'Name A → Z' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }),
};

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState(searchParams.get('search') || '');
  const [sortBy,   setSortBy]   = useState('');
  const [expandedCat, setExpandedCat] = useState(null);
  const [mobileFilters, setMobileFilters] = useState(false);

  const categoryParam    = searchParams.get('category')    || '';
  const subcategoryParam = searchParams.get('subcategory') || '';
  const featuredParam    = searchParams.get('featured')    || '';

  const fetchProducts = useCallback(() => {
    setLoading(true);
    const params = {};
    if (categoryParam)    params.category    = categoryParam;
    if (subcategoryParam) params.subcategory = subcategoryParam;
    if (search)           params.search      = search;
    if (sortBy)           params.ordering    = sortBy;
    if (featuredParam)    params.featured    = true;

    getProducts(params)
      .then(res => {
        const data = res.data;
        setProducts(Array.isArray(data) ? data : (data.results || []));
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [categoryParam, subcategoryParam, search, sortBy, featuredParam]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const setCategory = (slug, sub = '') => {
    const p = {};
    if (slug) p.category = slug;
    if (sub)  p.subcategory = sub;
    setSearchParams(p);
  };

  const currentCat = CATEGORIES.find(c => c.slug === categoryParam);

  const SidebarContent = () => (
    <div className="sidebar-inner">
      <div className="sidebar-section">
        <h3 className="sidebar-title">Categories</h3>
        <ul className="cat-list">
          {CATEGORIES.map(cat => (
            <li key={cat.slug}>
              <button
                className={`cat-btn ${categoryParam === cat.slug && !subcategoryParam ? 'active' : ''}`}
                onClick={() => {
                  setCategory(cat.slug);
                  setExpandedCat(expandedCat === cat.slug ? null : cat.slug);
                  setMobileFilters(false);
                }}
              >
                <span className="cat-btn-left">
                  <span className="cat-icon">{cat.icon}</span>
                  <span>{cat.name}</span>
                </span>
                {cat.subs && (
                  <span className="cat-arrow">{expandedCat === cat.slug ? '▲' : '▼'}</span>
                )}
              </button>
              <AnimatePresence>
                {cat.subs && expandedCat === cat.slug && (
                  <motion.ul
                    className="sub-cat-list"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    {cat.subs.map(sub => (
                      <li key={sub.slug}>
                        <button
                          className={`sub-cat-btn ${subcategoryParam === sub.slug ? 'active' : ''}`}
                          onClick={() => { setCategory(cat.slug, sub.slug); setMobileFilters(false); }}
                        >
                          — {sub.name}
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return (
    <div className="products-page">

      {/* ── Page Header ─────────────────────────────────── */}
      <div className="products-hero">
        <div className="container">
          <motion.div
            className="products-hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="breadcrumb">
              <Link to="/">Home</Link>
              <span>›</span>
              <span>Products</span>
              {currentCat?.name && currentCat.slug && (
                <>
                  <span>›</span>
                  <span>{currentCat.name}</span>
                </>
              )}
            </div>
            <h1>
              {currentCat?.icon && <span className="hero-cat-icon">{currentCat.icon}</span>}
              {featuredParam ? '⭐ Featured Products' : (currentCat?.name || 'All Products')}
            </h1>
            <p>
              {loading ? 'Loading...' : `${products.length} product${products.length !== 1 ? 's' : ''} found`}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container products-layout">

        {/* ── Sidebar Desktop ──────────────────────────── */}
        <aside className="products-sidebar">
          <SidebarContent />
        </aside>

        {/* ── Mobile Filter Button ─────────────────────── */}
        <button className="mobile-filter-btn" onClick={() => setMobileFilters(true)}>
          ☰ Filters & Categories
        </button>

        {/* ── Mobile Sidebar Drawer ─────────────────────── */}
        <AnimatePresence>
          {mobileFilters && (
            <>
              <motion.div
                className="mobile-overlay"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setMobileFilters(false)}
              />
              <motion.div
                className="mobile-drawer"
                initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
                transition={{ type: 'tween', duration: 0.28 }}
              >
                <div className="drawer-header">
                  <h3>Filters</h3>
                  <button onClick={() => setMobileFilters(false)}>✕</button>
                </div>
                <SidebarContent />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* ── Main Content ─────────────────────────────── */}
        <main className="products-main">

          {/* Toolbar */}
          <div className="products-toolbar">
            <div className="search-wrap">
              <span className="search-icon-inner">🔍</span>
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="prod-search-input"
              />
              {search && (
                <button className="search-clear" onClick={() => setSearch('')}>✕</button>
              )}
            </div>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="sort-select">
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Active filters */}
          {(categoryParam || subcategoryParam || search) && (
            <div className="active-filters">
              <span className="filter-label">Active:</span>
              {categoryParam && (
                <span className="filter-chip">
                  {currentCat?.name || categoryParam}
                  <button onClick={() => setCategory('')}>✕</button>
                </span>
              )}
              {subcategoryParam && (
                <span className="filter-chip">
                  {subcategoryParam}
                  <button onClick={() => setCategory(categoryParam)}>✕</button>
                </span>
              )}
              {search && (
                <span className="filter-chip">
                  "{search}"
                  <button onClick={() => setSearch('')}>✕</button>
                </span>
              )}
              <button className="clear-all-btn" onClick={() => { setSearchParams({}); setSearch(''); }}>
                Clear All
              </button>
            </div>
          )}

          {/* Products Grid */}
          {loading ? (
            <div className="products-grid-pg">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="skeleton-card-pg" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <motion.div className="no-products" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="no-products-icon">📦</div>
              <h3>No products found</h3>
              <p>Try a different category or search term.</p>
              <button className="no-products-btn" onClick={() => { setSearchParams({}); setSearch(''); }}>
                View All Products
              </button>
            </motion.div>
          ) : (
            <motion.div
              className="products-grid-pg"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            >
              {products.map((p, i) => (
                <motion.div
                  key={p.id}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  custom={i % 6}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}