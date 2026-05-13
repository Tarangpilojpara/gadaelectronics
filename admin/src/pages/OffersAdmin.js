import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  getHeroSlides, createHeroSlide, updateHeroSlide, deleteHeroSlide,
  getOffers, createOffer, updateOffer, deleteOffer
} from '../utils/api';
import './AdminPage.css';
import './OffersAdmin.css';

const BG_PRESETS = [
  { label: 'Blue',   value: 'linear-gradient(135deg,#1e40af,#3b82f6,#60a5fa)' },
  { label: 'Purple', value: 'linear-gradient(135deg,#7c3aed,#a78bfa,#c4b5fd)' },
  { label: 'Green',  value: 'linear-gradient(135deg,#059669,#34d399,#6ee7b7)' },
  { label: 'Red',    value: 'linear-gradient(135deg,#dc2626,#f87171,#fca5a5)' },
  { label: 'Orange', value: 'linear-gradient(135deg,#d97706,#fbbf24,#fde68a)' },
  { label: 'Pink',   value: 'linear-gradient(135deg,#be185d,#f472b6,#fbcfe8)' },
  { label: 'Teal',   value: 'linear-gradient(135deg,#0f766e,#2dd4bf,#99f6e4)' },
  { label: 'Dark',   value: 'linear-gradient(135deg,#0f172a,#1e293b,#334155)' },
];

const OFFER_GRADIENTS = [
  'linear-gradient(135deg,#1e40af,#3b82f6)',
  'linear-gradient(135deg,#7c3aed,#a78bfa)',
  'linear-gradient(135deg,#059669,#10b981)',
  'linear-gradient(135deg,#dc2626,#f87171)',
  'linear-gradient(135deg,#d97706,#fbbf24)',
  'linear-gradient(135deg,#be185d,#f472b6)',
];

const CATEGORIES = [
  { value: '', label: 'All Products' },
  { value: 'phone', label: 'Phones' },
  { value: 'laptop', label: 'Laptops' },
  { value: 'computer_accessory', label: 'Computer Accessories' },
  { value: 'storage', label: 'Storage Devices' },
  { value: 'headphone', label: 'Headphones' },
  { value: 'tv', label: 'TVs' },
  { value: 'ac', label: 'ACs' },
  { value: 'washing_machine', label: 'Washing Machines' },
  { value: 'music', label: 'Music' },
  { value: 'smart_watch', label: 'Smart Watches' },
];

const EMPTY_SLIDE = {
  title: '', subtitle: '', button_text: 'Shop Now', link: '',
  bg_color: BG_PRESETS[0].value, emoji: '⚡', order: 0, is_active: true,
};

const EMPTY_OFFER = {
  title: '', description: '', discount_percent: 20,
  coupon_code: '', category_link: '', is_active: true,
  valid_from: '', valid_to: '',
};

export default function OffersAdmin() {
  const [tab, setTab]           = useState('hero');
  const [slides, setSlides]     = useState([]);
  const [offers, setOffers]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  // Slide state
  const [slideModal, setSlideModal]     = useState(false);
  const [editSlide, setEditSlide]       = useState(null);
  const [slideForm, setSlideForm]       = useState(EMPTY_SLIDE);
  const [slideImg, setSlideImg]         = useState(null);
  const [slideImgPreview, setSlideImgPreview] = useState(null);
  const slideImgRef = useRef();

  // Offer state
  const [offerModal, setOfferModal]     = useState(false);
  const [editOffer, setEditOffer]       = useState(null);
  const [offerForm, setOfferForm]       = useState(EMPTY_OFFER);
  const [offerImg, setOfferImg]         = useState(null);
  const [offerImgPreview, setOfferImgPreview] = useState(null);
  const offerImgRef = useRef();

  const [saving, setSaving]           = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // ── Load ──────────────────────────────────────────────────────────────
  const loadAll = () => {
    setLoading(true);
    setError(null);
    Promise.all([getHeroSlides(), getOffers()])
      .then(([s, o]) => {
        setSlides(Array.isArray(s.data) ? s.data : (s.data.results || []));
        setOffers(Array.isArray(o.data) ? o.data : (o.data.results || []));
      })
      .catch(err => {
        const msg = err.response?.status === 403
          ? 'Access denied. Make sure you are logged in as admin.'
          : 'Failed to load data. Check backend connection.';
        setError(msg);
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadAll(); }, []);

  // ── Slide helpers ──────────────────────────────────────────────────────
  const openSlide = (s = null) => {
    setEditSlide(s);
    setSlideForm(s ? {
      title: s.title || '', subtitle: s.subtitle || '',
      button_text: s.button_text || 'Shop Now', link: s.link || '',
      bg_color: s.bg_color || BG_PRESETS[0].value,
      emoji: s.emoji || '⚡', order: s.order ?? 0, is_active: s.is_active ?? true,
    } : { ...EMPTY_SLIDE });
    setSlideImg(null);
    setSlideImgPreview(s?.image_url || null);
    setSlideModal(true);
  };

  const saveSlide = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (slideImg) {
        const fd = new FormData();
        Object.entries(slideForm).forEach(([k, v]) => fd.append(k, k === 'is_active' ? String(v) : v));
        fd.append('image', slideImg);
        if (editSlide) await updateHeroSlide(editSlide.id, fd);
        else await createHeroSlide(fd);
      } else {
        const payload = { ...slideForm, order: Number(slideForm.order), is_active: Boolean(slideForm.is_active) };
        if (editSlide) await updateHeroSlide(editSlide.id, payload);
        else await createHeroSlide(payload);
      }
      toast.success(editSlide ? '✅ Slide updated!' : '✅ Slide created!');
      setSlideModal(false);
      loadAll();
    } catch (err) {
      const d = err.response?.data;
      toast.error(d ? Object.entries(d).map(([k,v]) => `${k}: ${Array.isArray(v)?v[0]:v}`).join(' | ') : 'Save failed');
    } finally { setSaving(false); }
  };

  // ── Offer helpers ──────────────────────────────────────────────────────
  const openOffer = (o = null) => {
    setEditOffer(o);
    setOfferForm(o ? {
      title: o.title || '', description: o.description || '',
      discount_percent: o.discount_percent ?? 20, coupon_code: o.coupon_code || '',
      category_link: o.category_link || '', is_active: o.is_active ?? true,
      valid_from: o.valid_from ? o.valid_from.slice(0, 16) : '',
      valid_to:   o.valid_to   ? o.valid_to.slice(0, 16)   : '',
    } : { ...EMPTY_OFFER });
    setOfferImg(null);
    setOfferImgPreview(o?.image_url || null);
    setOfferModal(true);
  };

  const saveOffer = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (offerImg) {
        const fd = new FormData();
        Object.entries(offerForm).forEach(([k, v]) => {
          if (v !== '' && v !== null && v !== undefined) {
            fd.append(k, k === 'is_active' ? String(v) : v);
          }
        });
        fd.append('image', offerImg);
        if (editOffer) await updateOffer(editOffer.id, fd);
        else await createOffer(fd);
      } else {
        const payload = {
          ...offerForm,
          discount_percent: Number(offerForm.discount_percent),
          is_active: Boolean(offerForm.is_active),
        };
        if (editOffer) await updateOffer(editOffer.id, payload);
        else await createOffer(payload);
      }
      toast.success(editOffer ? '✅ Offer updated!' : '✅ Offer created!');
      setOfferModal(false);
      loadAll();
    } catch (err) {
      const d = err.response?.data;
      toast.error(d ? Object.entries(d).map(([k,v]) => `${k}: ${Array.isArray(v)?v[0]:v}`).join(' | ') : 'Save failed');
    } finally { setSaving(false); }
  };

  // ── Delete ─────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    const { type, id } = deleteConfirm;
    try {
      if (type === 'slide') await deleteHeroSlide(id);
      else await deleteOffer(id);
      toast.success('Deleted successfully.');
      setDeleteConfirm(null);
      loadAll();
    } catch { toast.error('Delete failed.'); }
  };

  const handleOfferImgChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setOfferImg(file);
    setOfferImgPreview(URL.createObjectURL(file));
  };

  const handleSlideImgChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSlideImg(file);
    setSlideImgPreview(URL.createObjectURL(file));
  };

  const sf = (k, v) => setSlideForm(f => ({ ...f, [k]: v }));
  const of = (k, v) => setOfferForm(f => ({ ...f, [k]: v }));

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>🎯 Offers & Hero</h1>
          <p>Manage hero banner slides and promotional offers</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-secondary" onClick={loadAll}>🔄 Refresh</button>
          <button className="btn-primary" onClick={() => tab === 'hero' ? openSlide() : openOffer()}>
            + Add {tab === 'hero' ? 'Slide' : 'Offer'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="offers-tabs">
        <button className={`tab-btn ${tab === 'hero' ? 'active' : ''}`} onClick={() => setTab('hero')}>
          🖼️ Hero Slides <span className="tab-count">{slides.length}</span>
        </button>
        <button className={`tab-btn ${tab === 'offers' ? 'active' : ''}`} onClick={() => setTab('offers')}>
          🏷️ Offers <span className="tab-count">{offers.length}</span>
        </button>
      </div>

      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
          <button onClick={loadAll}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="loading-state"><div className="dash-spinner" /> Loading...</div>
      ) : tab === 'hero' ? (

        /* ── Hero Slides ─────────────────────────────────────────────── */
        <div>
          <div className="slides-info-bar">
            💡 Slides added here appear in the hero slider on your website homepage.
          </div>
          {slides.length === 0 ? (
            <div className="slides-empty">
              <div style={{ fontSize: 52, marginBottom: 12 }}>🖼️</div>
              <h3>No slides yet</h3>
              <p>Click "+ Add Slide" to create your first hero banner</p>
              <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => openSlide()}>
                + Add First Slide
              </button>
            </div>
          ) : (
            <div className="slides-grid">
              {slides.map((s, i) => (
                <motion.div
                  key={s.id}
                  className={`slide-card ${!s.is_active ? 'slide-inactive' : ''}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                >
                  <div className="slide-preview" style={{ background: s.bg_color || 'linear-gradient(135deg,#1e40af,#3b82f6)' }}>
                    {(s.image_url || s.image) && (
                      <img
                        src={s.image_url || (s.image?.startsWith('http') ? s.image : `http://localhost:8000${s.image}`)}
                        alt={s.title} className="slide-bg-img"
                      />
                    )}
                    <div className="slide-preview-content">
                      <span className="slide-preview-emoji">{s.emoji || '⚡'}</span>
                      <div className="slide-preview-title">{s.title}</div>
                      {s.subtitle && <div className="slide-preview-sub">{s.subtitle}</div>}
                      <div className="slide-preview-btn">{s.button_text}</div>
                    </div>
                    {!s.is_active && <div className="slide-inactive-badge">Hidden</div>}
                  </div>
                  <div className="slide-info-row">
                    <div className="slide-meta">
                      <span className={`pill ${s.is_active ? 'green' : 'gray'}`}>{s.is_active ? '✓ Active' : '✗ Hidden'}</span>
                      <span className="slide-order-badge">#{s.order}</span>
                    </div>
                    <div className="action-btns">
                      <button className="act-btn edit" onClick={() => openSlide(s)}>✏️ Edit</button>
                      <button className="act-btn delete" onClick={() => setDeleteConfirm({ type: 'slide', id: s.id })}>🗑️</button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

      ) : (

        /* ── Offers Grid ─────────────────────────────────────────────── */
        <div>
          <div className="slides-info-bar">
            💡 Offers appear on the homepage. Add an image to make them visually appealing!
          </div>
          {offers.length === 0 ? (
            <div className="slides-empty">
              <div style={{ fontSize: 52, marginBottom: 12 }}>🏷️</div>
              <h3>No offers yet</h3>
              <p>Click "+ Add Offer" to create your first promotional offer</p>
              <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => openOffer()}>
                + Add First Offer
              </button>
            </div>
          ) : (
            <div className="offers-admin-grid">
              {offers.map((o, i) => (
                <motion.div
                  key={o.id}
                  className={`offer-admin-card ${!o.is_active ? 'offer-inactive' : ''}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                >
                  {/* Image / Gradient preview */}
                  <div
                    className="offer-admin-preview"
                    style={{ background: OFFER_GRADIENTS[i % OFFER_GRADIENTS.length] }}
                  >
                    {(o.image_url || o.image) ? (
                      <img
                        src={o.image_url || (o.image?.startsWith('http') ? o.image : `http://localhost:8000${o.image}`)}
                        alt={o.title}
                        className="offer-admin-img"
                      />
                    ) : (
                      <div className="offer-admin-no-img">
                        <span style={{ fontSize: 36 }}>🏷️</span>
                        <span style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>No image</span>
                      </div>
                    )}
                    <div className="offer-admin-overlay">
                      <span className="offer-admin-pct">{o.discount_percent}% OFF</span>
                    </div>
                    {!o.is_active && <div className="slide-inactive-badge">Hidden</div>}
                  </div>

                  {/* Info */}
                  <div className="offer-admin-body">
                    <div className="offer-admin-title">{o.title}</div>
                    {o.coupon_code && (
                      <div className="offer-admin-coupon">
                        <span className="coupon-label-sm">CODE</span>
                        <span className="coupon-val-sm">{o.coupon_code}</span>
                      </div>
                    )}
                    {o.description && (
                      <div className="offer-admin-desc">{o.description.slice(0, 60)}{o.description.length > 60 ? '...' : ''}</div>
                    )}
                    <div className="offer-admin-meta">
                      <span className={`pill ${o.is_active ? 'green' : 'gray'}`} style={{ fontSize: 11 }}>
                        {o.is_active ? 'Active' : 'Inactive'}
                      </span>
                      {o.valid_to && (
                        <span style={{ fontSize: 11, color: 'var(--gray-400)', fontWeight: 700 }}>
                          Ends {new Date(o.valid_to).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="offer-admin-actions">
                    <button className="act-btn edit" style={{ flex: 1 }} onClick={() => openOffer(o)}>✏️ Edit</button>
                    <button className="act-btn delete" onClick={() => setDeleteConfirm({ type: 'offer', id: o.id })}>🗑️</button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Modals ─────────────────────────────────────────────────────── */}
      <AnimatePresence>

        {/* Slide Modal */}
        {slideModal && (
          <div className="modal-overlay" onClick={() => setSlideModal(false)}>
            <motion.div className="modal-box large" style={{ maxWidth: 700 }}
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.93, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93 }}
              transition={{ duration: 0.22 }}
            >
              <div className="modal-header">
                <h2>{editSlide ? '✏️ Edit Hero Slide' : '➕ New Hero Slide'}</h2>
                <button className="modal-close" onClick={() => setSlideModal(false)}>✕</button>
              </div>
              <form className="modal-form" onSubmit={saveSlide}>
                {/* Live preview */}
                <div className="slide-live-preview" style={{ background: slideForm.bg_color }}>
                  {slideImgPreview && <img src={slideImgPreview} alt="preview" className="slide-preview-overlay-img" />}
                  <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top,rgba(0,0,0,0.5),transparent)' }} />
                  <div className="slp-content">
                    <span className="slp-emoji">{slideForm.emoji || '⚡'}</span>
                    <div className="slp-title">{slideForm.title || 'Slide Title'}</div>
                    <div className="slp-sub">{slideForm.subtitle || 'Subtitle text'}</div>
                    <div className="slp-btn">{slideForm.button_text || 'Shop Now'}</div>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-group full">
                    <label>Title *</label>
                    <input value={slideForm.title} onChange={e => sf('title', e.target.value)} required placeholder="e.g. Next-Gen Smartphones" />
                  </div>
                  <div className="form-group full">
                    <label>Subtitle</label>
                    <input value={slideForm.subtitle} onChange={e => sf('subtitle', e.target.value)} placeholder="e.g. Discover the latest phones..." />
                  </div>
                  <div className="form-group">
                    <label>Button Text</label>
                    <input value={slideForm.button_text} onChange={e => sf('button_text', e.target.value)} placeholder="Shop Now" />
                  </div>
                  <div className="form-group">
                    <label>Link URL</label>
                    <input value={slideForm.link} onChange={e => sf('link', e.target.value)} placeholder="/products?category=phone" />
                  </div>
                  <div className="form-group">
                    <label>Emoji</label>
                    <input value={slideForm.emoji} onChange={e => sf('emoji', e.target.value)} placeholder="📱" maxLength={4} />
                  </div>
                  <div className="form-group">
                    <label>Display Order</label>
                    <input type="number" value={slideForm.order} onChange={e => sf('order', parseInt(e.target.value)||0)} min="0" />
                  </div>

                  {/* BG Presets */}
                  <div className="form-group full">
                    <label>Background Colour</label>
                    <div className="bg-presets">
                      {BG_PRESETS.map(p => (
                        <button key={p.value} type="button"
                          className={`bg-preset-btn ${slideForm.bg_color === p.value ? 'selected' : ''}`}
                          style={{ background: p.value }}
                          onClick={() => sf('bg_color', p.value)}
                          title={p.label}
                        >
                          {slideForm.bg_color === p.value && <span className="bg-check">✓</span>}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Image */}
                  <div className="form-group full">
                    <label>Background Image (optional)</label>
                    <div className="img-upload-box" onClick={() => slideImgRef.current?.click()}>
                      <input ref={slideImgRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleSlideImgChange} />
                      {slideImgPreview ? (
                        <div className="img-upload-preview">
                          <img src={slideImgPreview} alt="preview" />
                          <button type="button" className="remove-img-btn"
                            onClick={e => { e.stopPropagation(); setSlideImg(null); setSlideImgPreview(null); }}>
                            ✕ Remove
                          </button>
                        </div>
                      ) : (
                        <div className="img-upload-placeholder">
                          <span>📁</span><p>Click to upload image<br/><small>PNG, JPG, WEBP</small></p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="checkbox-label">
                      <input type="checkbox" checked={slideForm.is_active} onChange={e => sf('is_active', e.target.checked)} />
                      Active (show on website)
                    </label>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={() => setSlideModal(false)}>Cancel</button>
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? '⏳ Saving...' : editSlide ? '💾 Update Slide' : '✅ Create Slide'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Offer Modal */}
        {offerModal && (
          <div className="modal-overlay" onClick={() => setOfferModal(false)}>
            <motion.div className="modal-box large" style={{ maxWidth: 680 }}
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.93, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93 }}
              transition={{ duration: 0.22 }}
            >
              <div className="modal-header">
                <h2>{editOffer ? '✏️ Edit Offer' : '➕ New Offer'}</h2>
                <button className="modal-close" onClick={() => setOfferModal(false)}>✕</button>
              </div>
              <form className="modal-form" onSubmit={saveOffer}>
                {/* Offer image upload */}
                <div className="offer-img-section">
                  <label className="offer-img-label">Offer Image (shown on homepage)</label>
                  <div className="offer-img-upload-row">
                    <div
                      className="offer-img-upload-box"
                      onClick={() => offerImgRef.current?.click()}
                    >
                      <input
                        ref={offerImgRef} type="file" accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleOfferImgChange}
                      />
                      {offerImgPreview ? (
                        <div className="offer-img-preview-wrap">
                          <img src={offerImgPreview} alt="offer preview" className="offer-img-preview" />
                          <button
                            type="button" className="remove-offer-img"
                            onClick={e => { e.stopPropagation(); setOfferImg(null); setOfferImgPreview(null); }}
                          >✕</button>
                        </div>
                      ) : (
                        <div className="offer-img-placeholder">
                          <span>🖼️</span>
                          <p>Click to upload<br/><small>Recommended: 600×400px</small></p>
                        </div>
                      )}
                    </div>

                    {/* Live mini-preview */}
                    <div className="offer-mini-preview" style={{ background: OFFER_GRADIENTS[Math.floor(Math.random()*6)] || OFFER_GRADIENTS[0] }}>
                      {offerImgPreview && <img src={offerImgPreview} alt="" className="offer-mini-bg" />}
                      <div className="offer-mini-content">
                        <div className="offer-mini-pct">{offerForm.discount_percent || 0}% OFF</div>
                        <div className="offer-mini-title">{offerForm.title || 'Offer Title'}</div>
                        {offerForm.coupon_code && (
                          <div className="offer-mini-code">{offerForm.coupon_code}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-group full">
                    <label>Offer Title *</label>
                    <input value={offerForm.title} onChange={e => of('title', e.target.value)} placeholder="e.g. Summer Sale — Up to 40% Off" required />
                  </div>
                  <div className="form-group full">
                    <label>Description</label>
                    <textarea value={offerForm.description} onChange={e => of('description', e.target.value)} rows={2} placeholder="Describe what this offer covers..." />
                  </div>
                  <div className="form-group">
                    <label>Discount % *</label>
                    <input type="number" value={offerForm.discount_percent}
                      onChange={e => of('discount_percent', e.target.value)} min="1" max="99" required />
                  </div>
                  <div className="form-group">
                    <label>Coupon Code</label>
                    <input value={offerForm.coupon_code}
                      onChange={e => of('coupon_code', e.target.value.toUpperCase())} placeholder="SAVE20" />
                  </div>
                  <div className="form-group">
                    <label>Apply to Category</label>
                    <select value={offerForm.category_link} onChange={e => of('category_link', e.target.value)}>
                      {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input type="checkbox" checked={offerForm.is_active} onChange={e => of('is_active', e.target.checked)} />
                      Active (visible on website)
                    </label>
                  </div>
                  <div className="form-group">
                    <label>Valid From *</label>
                    <input type="datetime-local" value={offerForm.valid_from} onChange={e => of('valid_from', e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label>Valid To *</label>
                    <input type="datetime-local" value={offerForm.valid_to} onChange={e => of('valid_to', e.target.value)} required />
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={() => setOfferModal(false)}>Cancel</button>
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? '⏳ Saving...' : editOffer ? '💾 Update Offer' : '✅ Create Offer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Delete Confirm */}
        {deleteConfirm && (
          <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
            <motion.div className="modal-box small"
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <div className="confirm-icon">🗑️</div>
              <h3>Delete {deleteConfirm.type === 'slide' ? 'Slide' : 'Offer'}?</h3>
              <p>This action cannot be undone.</p>
              <div className="confirm-btns">
                <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                <button className="btn-danger" onClick={handleDelete}>Delete</button>
              </div>
            </motion.div>
          </div>
        )}

      </AnimatePresence>
    </div>
  );
}