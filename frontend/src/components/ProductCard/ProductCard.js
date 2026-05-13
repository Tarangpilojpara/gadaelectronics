import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { toast } from 'react-toastify';
import './ProductCard.css';

const Stars = ({ rating = 0 }) => (
  <div className="stars-row">
    {[1,2,3,4,5].map(s => (
      <span key={s} className={`star ${s <= Math.round(rating) ? 'filled' : ''}`}>★</span>
    ))}
    <span className="rating-num">{Number(rating).toFixed(1)}</span>
  </div>
);

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) return;
    addToCart(product, 1);
    toast.success(`${product.name} added to cart! 🛒`, { autoClose: 2000 });
  };

  const finalPrice    = parseFloat(product.final_price || product.price);
  const originalPrice = parseFloat(product.price);
  const hasDiscount   = product.discount_price && product.discount_percent > 0;
  const isOutOfStock  = product.stock === 0;

  const imgSrc = product.primary_image
    || `https://placehold.co/400x360/dbeafe/2563eb?text=${encodeURIComponent(product.name?.slice(0,12) || 'Product')}`;

  return (
    <motion.div
      className={`pcard ${isOutOfStock ? 'pcard-oos' : ''}`}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      <Link to={`/products/${product.slug}`} className="pcard-link">

        {/* Badges */}
        <div className="pcard-badges">
          {hasDiscount && (
            <span className="pbadge pbadge-sale">-{product.discount_percent}%</span>
          )}
          {product.is_featured && !hasDiscount && (
            <span className="pbadge pbadge-featured">⭐ Featured</span>
          )}
          {isOutOfStock && (
            <span className="pbadge pbadge-oos">Out of Stock</span>
          )}
        </div>

        {/* Image */}
        <div className="pcard-img-wrap">
          <motion.img
            src={imgSrc}
            alt={product.name}
            className="pcard-img"
            whileHover={{ scale: 1.07 }}
            transition={{ duration: 0.38 }}
            onError={e => { e.target.src = `https://placehold.co/400x360/dbeafe/2563eb?text=No+Image`; }}
          />
          {!isOutOfStock && (
            <div className="pcard-hover-overlay">
              <motion.button
                className="pcard-add-btn"
                onClick={handleAddToCart}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.95 }}
              >
                🛒 Add to Cart
              </motion.button>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="pcard-info">
          <div className="pcard-meta">
            <span className="pcard-cat">{product.category?.replace(/_/g,' ')}</span>
            {product.brand && <span className="pcard-brand">{product.brand}</span>}
          </div>

          <h3 className="pcard-name">{product.name}</h3>

          <Stars rating={product.rating || 0} />
          <span className="pcard-reviews">({product.review_count || 0} reviews)</span>

          <div className="pcard-price-row">
            <span className="pcard-price">₹{finalPrice.toLocaleString('en-IN')}</span>
            {hasDiscount && (
              <span className="pcard-mrp">₹{originalPrice.toLocaleString('en-IN')}</span>
            )}
          </div>

          {hasDiscount && (
            <div className="pcard-saving">
              You save ₹{(originalPrice - finalPrice).toLocaleString('en-IN')}
            </div>
          )}
        </div>

      </Link>
    </motion.div>
  );
};

export default ProductCard;