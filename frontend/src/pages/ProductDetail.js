import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getProduct, getProducts } from '../utils/api';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard/ProductCard';
import { toast } from 'react-toastify';
import './ProductDetail.css';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    setLoading(true);
    getProduct(slug)
      .then(res => {
        setProduct(res.data);
        setSelectedImg(0);
        return getProducts({ category: res.data.category, page_size: 4 });
      })
      .then(res => setRelated((res.data.results || res.data).filter(p => p.slug !== slug)))
      .catch(() => navigate('/products'))
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  if (loading) return (
    <div className="product-detail-page">
      <div className="container">
        <div className="detail-skeleton">
          <div className="skeleton-img" />
          <div className="skeleton-info">
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton-line" style={{ width: `${80 - i * 10}%` }} />)}
          </div>
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  const images = product.images?.length > 0
    ? product.images.map(i => i.image)
    : [`https://placehold.co/500x400/dbeafe/2563eb?text=${encodeURIComponent(product.name)}`];

  const finalPrice = parseFloat(product.discount_price || product.price);
  const hasDiscount = product.discount_price && product.discount_percent > 0;

  const handleAddToCart = () => {
    addToCart({ ...product, final_price: finalPrice }, quantity);
    toast.success(`${product.name} added to cart! 🛒`);
  };

  const handleBuyNow = () => {
    addToCart({ ...product, final_price: finalPrice }, quantity);
    navigate('/checkout');
  };

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <span onClick={() => navigate('/')} className="bc-link">Home</span>
          <span className="bc-sep"> / </span>
          <span onClick={() => navigate('/products')} className="bc-link">Products</span>
          <span className="bc-sep"> / </span>
          <span onClick={() => navigate(`/products?category=${product.category}`)} className="bc-link">
            {product.category?.replace(/_/g, ' ')}
          </span>
          <span className="bc-sep"> / </span>
          <span className="bc-current">{product.name}</span>
        </div>

        {/* Main */}
        <div className="detail-main">
          {/* Images */}
          <div className="detail-images">
            <motion.div
              className="main-img-wrap"
              key={selectedImg}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <img src={images[selectedImg]} alt={product.name} className="main-img" />
              {hasDiscount && (
                <div className="img-badge">-{product.discount_percent}%</div>
              )}
            </motion.div>
            {images.length > 1 && (
              <div className="thumb-list">
                {images.map((img, i) => (
                  <motion.button
                    key={i}
                    className={`thumb ${selectedImg === i ? 'active' : ''}`}
                    onClick={() => setSelectedImg(i)}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <img src={img} alt={`Thumb ${i + 1}`} />
                  </motion.button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <motion.div
            className="detail-info"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="detail-category">{product.category?.replace(/_/g, ' ')}</span>
            <h1 className="detail-name">{product.name}</h1>
            {product.brand && <p className="detail-brand">by {product.brand}</p>}

            {/* Rating */}
            <div className="detail-rating">
              <div className="stars-lg">
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} style={{ color: i < Math.round(product.rating || 0) ? '#f59e0b' : '#d1d5db', fontSize: 20 }}>★</span>
                ))}
              </div>
              <span className="rating-val">{(product.rating || 0).toFixed(1)}</span>
              <span className="rating-count">({product.review_count || 0} reviews)</span>
            </div>

            {/* Price */}
            <div className="detail-price-row">
              <span className="detail-price">₹{finalPrice.toLocaleString('en-IN')}</span>
              {hasDiscount && (
                <>
                  <span className="detail-original">₹{parseFloat(product.price).toLocaleString('en-IN')}</span>
                  <span className="detail-save">Save ₹{(parseFloat(product.price) - finalPrice).toLocaleString('en-IN')}</span>
                </>
              )}
            </div>

            {/* Stock */}
            <div className={`stock-badge ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
              {product.stock > 0 ? `✅ In Stock (${product.stock} left)` : '❌ Out of Stock'}
            </div>

            {/* Qty */}
            {product.stock > 0 && (
              <div className="qty-row">
                <span className="qty-label">Quantity:</span>
                <div className="qty-controls">
                  <motion.button className="qty-btn" onClick={() => setQuantity(q => Math.max(1, q - 1))} whileTap={{ scale: 0.9 }}>-</motion.button>
                  <span className="qty-val">{quantity}</span>
                  <motion.button className="qty-btn" onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} whileTap={{ scale: 0.9 }}>+</motion.button>
                </div>
              </div>
            )}

            {/* Actions */}
            {product.stock > 0 && (
              <div className="detail-actions">
                <motion.button
                  className="btn-add-cart"
                  onClick={handleAddToCart}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  🛒 Add to Cart
                </motion.button>
                <motion.button
                  className="btn-buy-now"
                  onClick={handleBuyNow}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  ⚡ Buy Now
                </motion.button>
              </div>
            )}

            {/* Perks */}
            <div className="detail-perks">
              <div className="perk"><span>🚚</span> Free delivery above ₹999</div>
              <div className="perk"><span>↩️</span> 7-day easy returns</div>
              <div className="perk"><span>🔒</span> Secure payment</div>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="detail-tabs">
          {['description', 'specifications', 'reviews'].map(tab => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className="tab-content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'description' && (
              <p className="description-text">{product.description}</p>
            )}
            {activeTab === 'specifications' && (
              <div className="spec-table">
                {Object.entries(product.specifications || {}).length > 0 ? (
                  Object.entries(product.specifications).map(([key, val]) => (
                    <div key={key} className="spec-row">
                      <span className="spec-key">{key}</span>
                      <span className="spec-val">{val}</span>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--gray-500)' }}>No specifications available.</p>
                )}
              </div>
            )}
            {activeTab === 'reviews' && (
              <div className="reviews-list">
                {product.reviews?.length > 0 ? product.reviews.map(r => (
                  <div key={r.id} className="review-card">
                    <div className="review-header">
                      <span className="review-user">{r.user_name}</span>
                      <div className="review-stars">
                        {Array.from({ length: 5 }, (_, i) => (
                          <span key={i} style={{ color: i < r.rating ? '#f59e0b' : '#d1d5db' }}>★</span>
                        ))}
                      </div>
                    </div>
                    <p className="review-comment">{r.comment}</p>
                  </div>
                )) : <p style={{ color: 'var(--gray-500)' }}>No reviews yet.</p>}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Related */}
        {related.length > 0 && (
          <section className="related-section">
            <h2 className="section-title">Related Products</h2>
            <div className="related-grid">
              {related.slice(0, 4).map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
