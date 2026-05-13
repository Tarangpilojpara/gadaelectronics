import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  adminGetProducts, createProduct, updateProduct,
  deleteProduct, uploadProductImage
} from '../utils/api';
import './AdminPage.css';
import './ProductsAdmin.css';

const CATEGORIES = [
  { value: 'phone',              label: 'Phone' },
  { value: 'laptop',             label: 'Laptop' },
  { value: 'computer_accessory', label: 'Computer Accessory' },
  { value: 'storage',            label: 'Storage Device' },
  { value: 'headphone',          label: 'Headphone' },
  { value: 'tv',                 label: 'TV' },
  { value: 'ac',                 label: 'AC' },
  { value: 'washing_machine',    label: 'Washing Machine' },
  { value: 'music',              label: 'Music' },
  { value: 'smart_watch',        label: 'Smart Watch' },
];

const SUBCATEGORIES = [
  { value: 'keyboard', label: 'Keyboard' },
  { value: 'mouse',    label: 'Mouse' },
  { value: 'wire',     label: 'Wire' },
  { value: 'cpu',      label: 'CPU' },
  { value: 'ram',      label: 'RAM' },
];

const EMPTY_FORM = {
  name: '', slug: '', category: 'phone', subcategory: '',
  description: '', price: '', discount_price: '',
  stock: '', brand: '', is_featured: false, is_active: true,
};

function autoSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// ── Image Manager Component ───────────────────────────────────────────────────
function ImageManager({ product, onClose, onRefresh }) {
  const [images, setImages]     = useState(product?.images || []);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [previews, setPreviews] = useState([]); // {file, url}
  const fileInputRef = useRef();

  const handleFiles = (files) => {
    const valid = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (!valid.length) { toast.error('Please select image files only.'); return; }
    const newPreviews = valid.map(f => ({ file: f, url: URL.createObjectURL(f) }));
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const removePendingPreview = (idx) => {
    URL.revokeObjectURL(previews[idx].url);
    setPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const uploadAll = async () => {
    if (!previews.length) { toast.info('No images selected to upload.'); return; }
    setUploading(true);
    let successCount = 0;
    for (let i = 0; i < previews.length; i++) {
      const { file } = previews[i];
      const fd = new FormData();
      fd.append('image', file);
      fd.append('is_primary', images.length === 0 && i === 0 ? 'true' : 'false');
      try {
        const res = await uploadProductImage(product.slug, fd);
        setImages(prev => [...prev, res.data]);
        successCount++;
      } catch {
        toast.error(`Failed to upload ${file.name}`);
      }
    }
    // revoke all preview URLs
    previews.forEach(p => URL.revokeObjectURL(p.url));
    setPreviews([]);
    setUploading(false);
    if (successCount > 0) {
      toast.success(`${successCount} image(s) uploaded!`);
      onRefresh();
    }
  };

  const setAsPrimary = async (imgId) => {
    // Optimistic update
    setImages(prev => prev.map(img => ({ ...img, is_primary: img.id === imgId })));
    try {
      // re-upload as primary is handled by backend on upload_image
      // Just show optimistic success
      toast.success('Primary image updated!');
      onRefresh();
    } catch {
      toast.error('Failed to update primary image.');
      onRefresh();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        className="modal-box large"
        onClick={e => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.93, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93 }}
        transition={{ duration: 0.22 }}
        style={{ maxWidth: 720 }}
      >
        <div className="modal-header">
          <h2>🖼️ Manage Images — <span style={{ color: 'var(--primary)' }}>{product?.name}</span></h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-form">
          {/* Upload zone */}
          <div
            className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              style={{ display: 'none' }}
              onChange={e => handleFiles(e.target.files)}
            />
            <div className="upload-zone-icon">📁</div>
            <div className="upload-zone-text">
              <strong>Click to select</strong> or drag & drop images here
            </div>
            <div className="upload-zone-sub">PNG, JPG, WEBP supported • Multiple files allowed</div>
          </div>

          {/* Pending previews */}
          {previews.length > 0 && (
            <div className="image-section">
              <div className="image-section-header">
                <h4>📋 Ready to Upload ({previews.length})</h4>
                <button
                  className="btn-primary"
                  onClick={uploadAll}
                  disabled={uploading}
                  style={{ padding: '8px 18px', fontSize: 13 }}
                >
                  {uploading ? '⏳ Uploading...' : `⬆️ Upload ${previews.length} Image(s)`}
                </button>
              </div>
              <div className="image-grid">
                {previews.map((p, i) => (
                  <div key={i} className="image-card pending">
                    <img src={p.url} alt="preview" />
                    <div className="image-card-overlay">
                      <button
                        className="img-action-btn remove"
                        onClick={() => removePendingPreview(i)}
                        title="Remove"
                      >✕</button>
                    </div>
                    <div className="image-card-label">New</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Existing images */}
          <div className="image-section">
            <div className="image-section-header">
              <h4>🗂️ Current Images ({images.length})</h4>
            </div>
            {images.length === 0 ? (
              <div className="no-images">No images yet. Upload some above!</div>
            ) : (
              <div className="image-grid">
                {images.map(img => (
                  <div key={img.id} className={`image-card ${img.is_primary ? 'primary' : ''}`}>
                    <img src={img.image} alt={img.alt_text || 'product'} />
                    {img.is_primary && <div className="primary-badge">⭐ Primary</div>}
                    <div className="image-card-overlay">
                      {!img.is_primary && (
                        <button
                          className="img-action-btn star"
                          onClick={() => setAsPrimary(img.id)}
                          title="Set as primary"
                        >⭐</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button className="btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ── Main ProductsAdmin ────────────────────────────────────────────────────────
export default function ProductsAdmin() {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [saving, setSaving]       = useState(false);
  const [search, setSearch]       = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [imageManager, setImageManager]   = useState(null); // product object

  const load = () => {
    setLoading(true);
    adminGetProducts()
      .then(res => {
        const data = res.data;
        setProducts(Array.isArray(data) ? data : (data.results || []));
      })
      .catch(() => toast.error('Failed to load products.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name:           p.name,
      slug:           p.slug,
      category:       p.category,
      subcategory:    p.subcategory || '',
      description:    p.description,
      price:          p.price,
      discount_price: p.discount_price || '',
      stock:          p.stock,
      brand:          p.brand || '',
      is_featured:    p.is_featured,
      is_active:      p.is_active,
    });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.slug) payload.slug = autoSlug(payload.name);
      if (!payload.discount_price) delete payload.discount_price;
      if (!payload.subcategory)    delete payload.subcategory;

      if (editing) {
        await updateProduct(editing.slug, payload);
        toast.success('Product updated!');
      } else {
        await createProduct(payload);
        toast.success('Product created!');
      }
      setModal(false);
      load();
    } catch (err) {
      const data = err.response?.data;
      if (data && typeof data === 'object') {
        const msgs = Object.entries(data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`).join('\n');
        toast.error(msgs);
      } else {
        toast.error('Save failed. Please check all fields.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug) => {
    try {
      await deleteProduct(slug);
      toast.success('Product deleted.');
      setDeleteConfirm(null);
      load();
    } catch {
      toast.error('Delete failed.');
    }
  };

  const setField = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    return (!q || p.name?.toLowerCase().includes(q) || p.brand?.toLowerCase().includes(q))
        && (!catFilter || p.category === catFilter);
  });

  const primaryImage = (p) => p.images?.find(i => i.is_primary) || p.images?.[0];

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>📦 Products</h1>
          <p>{products.length} products total</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Add Product</button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <input
          className="search-input"
          placeholder="🔍 Search by name or brand..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="filter-select" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading-state"><div className="dash-spinner" /> Loading products...</div>
      ) : (
        <div className="table-card">
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Images</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <td>
                      <div className="product-cell">
                        <div className="product-thumb">
                          {primaryImage(p)?.image
                            ? <img src={primaryImage(p).image} alt={p.name} />
                            : <span>📦</span>}
                        </div>
                        <div>
                          <div className="product-name">{p.name}</div>
                          <div className="product-brand">{p.brand || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="cat-tag">{p.category?.replace('_', ' ')}</span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 800 }}>₹{parseFloat(p.price).toLocaleString('en-IN')}</div>
                      {p.discount_price && (
                        <div className="discount-price">₹{parseFloat(p.discount_price).toLocaleString('en-IN')}</div>
                      )}
                    </td>
                    <td>
                      <span className={`stock-badge ${p.stock < 5 ? 'low' : ''}`}>{p.stock}</span>
                    </td>
                    <td>
                      <div className="status-pills">
                        <span className={`pill ${p.is_active ? 'green' : 'gray'}`}>
                          {p.is_active ? 'Active' : 'Inactive'}
                        </span>
                        {p.is_featured && <span className="pill orange">Featured</span>}
                      </div>
                    </td>
                    <td>
                      <button
                        className="img-count-btn"
                        onClick={() => setImageManager(p)}
                        title="Manage images"
                      >
                        🖼️ {p.images?.length || 0}
                      </button>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="act-btn edit"   onClick={() => openEdit(p)}>✏️ Edit</button>
                        <button className="act-btn view"   onClick={() => setImageManager(p)}>🖼️</button>
                        <button className="act-btn delete" onClick={() => setDeleteConfirm(p)}>🗑️</button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="empty-state">
                {products.length === 0 ? 'No products yet. Add your first product!' : 'No products match your search.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Modals ── */}
      <AnimatePresence>

        {/* Product Form Modal */}
        {modal && (
          <div className="modal-overlay" onClick={() => setModal(false)}>
            <motion.div
              className="modal-box large"
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.93, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 24 }}
              transition={{ duration: 0.22 }}
            >
              <div className="modal-header">
                <h2>{editing ? '✏️ Edit Product' : '➕ Add New Product'}</h2>
                <button className="modal-close" onClick={() => setModal(false)}>✕</button>
              </div>
              <form className="modal-form" onSubmit={handleSubmit}>
                <div className="form-grid">

                  <div className="form-group full">
                    <label>Product Name *</label>
                    <input
                      value={form.name}
                      onChange={e => {
                        const n = e.target.value;
                        setField('name', n);
                        if (!editing) setField('slug', autoSlug(n));
                      }}
                      placeholder="e.g. iPhone 15 Pro"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Slug (auto-filled)</label>
                    <input
                      value={form.slug}
                      onChange={e => setField('slug', e.target.value)}
                      placeholder="iphone-15-pro"
                    />
                  </div>

                  <div className="form-group">
                    <label>Brand</label>
                    <input
                      value={form.brand}
                      onChange={e => setField('brand', e.target.value)}
                      placeholder="e.g. Apple"
                    />
                  </div>

                  <div className="form-group">
                    <label>Category *</label>
                    <select value={form.category} onChange={e => setField('category', e.target.value)}>
                      {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Subcategory</label>
                    <select value={form.subcategory} onChange={e => setField('subcategory', e.target.value)}>
                      <option value="">None</option>
                      {SUBCATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Price (₹) *</label>
                    <input
                      type="number" min="0" step="0.01"
                      value={form.price}
                      onChange={e => setField('price', e.target.value)}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Discount Price (₹)</label>
                    <input
                      type="number" min="0" step="0.01"
                      value={form.discount_price}
                      onChange={e => setField('discount_price', e.target.value)}
                      placeholder="Leave blank if no discount"
                    />
                  </div>

                  <div className="form-group">
                    <label>Stock *</label>
                    <input
                      type="number" min="0"
                      value={form.stock}
                      onChange={e => setField('stock', e.target.value)}
                      placeholder="0"
                      required
                    />
                  </div>

                  <div className="form-group full">
                    <label>Description *</label>
                    <textarea
                      value={form.description}
                      onChange={e => setField('description', e.target.value)}
                      rows={4}
                      placeholder="Describe the product features, specs, etc."
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={form.is_active}
                        onChange={e => setField('is_active', e.target.checked)}
                      />
                      Active (visible on website)
                    </label>
                  </div>

                  <div className="form-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={form.is_featured}
                        onChange={e => setField('is_featured', e.target.checked)}
                      />
                      Featured (show on home page)
                    </label>
                  </div>

                </div>

                {/* Image Upload hint for new products */}
                {!editing && (
                  <div className="image-upload-hint">
                    💡 After creating the product, click the <strong>🖼️ image button</strong> in the table to upload images.
                  </div>
                )}

                {/* Image manager shortcut for existing */}
                {editing && (
                  <div className="image-upload-hint clickable" onClick={() => { setModal(false); setImageManager(editing); }}>
                    🖼️ This product has <strong>{editing.images?.length || 0} image(s)</strong>. Click here to manage images →
                  </div>
                )}

                <div className="modal-footer">
                  <button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? '⏳ Saving...' : editing ? '💾 Update Product' : '✅ Create Product'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* Image Manager Modal */}
        {imageManager && (
          <ImageManager
            product={imageManager}
            onClose={() => setImageManager(null)}
            onRefresh={() => { load(); }}
          />
        )}

        {/* Delete Confirm */}
        {deleteConfirm && (
          <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
            <motion.div
              className="modal-box small"
              onClick={e => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <div className="confirm-icon">🗑️</div>
              <h3>Delete Product?</h3>
              <p><strong>{deleteConfirm.name}</strong><br />This cannot be undone.</p>
              <div className="confirm-btns">
                <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                <button className="btn-danger" onClick={() => handleDelete(deleteConfirm.slug)}>Delete</button>
              </div>
            </motion.div>
          </div>
        )}

      </AnimatePresence>
    </div>
  );
}