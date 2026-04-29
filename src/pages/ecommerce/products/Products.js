import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../../services/api';
import SyncProgressModal from '../../../components/SyncProgressModal';

import {
  Search, FilterList, CloudUpload, Add as PlusIcon, Edit, Delete,
  Visibility, Warning, CheckCircle, Error as ErrorIcon, Inventory,
  Refresh, CheckBox, CheckBoxOutlineBlank, Close, Storefront, Launch,
  Image as ImageIcon, LocalOffer, Straighten, Scale, Category,
  AttachMoney, MoreVert, OpenInNew, ContentCopy
} from '@mui/icons-material';

/* ─────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────── */
const PLATFORM_BADGES = {
  shopify:       { label: 'Shopify',       color: '#96BF48', bg: '#F0F7E6' },
  woocommerce:   { label: 'WooCommerce',   color: '#7F54B3', bg: '#F3EEF9' },
  bigcommerce:   { label: 'BigCommerce',   color: '#0D4FA1', bg: '#E6EEFF' },
  squarespace:   { label: 'Squarespace',   color: '#222',    bg: '#F2F2F2' },
  square:        { label: 'Square',        color: '#3E4348', bg: '#EBEBEB' },
  ecwid:         { label: 'Ecwid',         color: '#F05C34', bg: '#FDF0EC' },
  wix:           { label: 'Wix',           color: '#FAAD00', bg: '#FFFBEE' },
  magento:       { label: 'Magento',       color: '#F26322', bg: '#FEF0E6' },
  manual:        { label: 'Manual',        color: '#6B7280', bg: '#F3F4F6' },
};

const getPlatformBadge = (platform) => {
  const info = PLATFORM_BADGES[platform] || { label: platform || 'Local', color: '#6B7280', bg: '#F3F4F6' };
  return (
    <span style={{ color: info.color, backgroundColor: info.bg }}
      className="px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wide inline-flex items-center gap-1.5">
      {info.label}
    </span>
  );
};

const getStockInfo = (product) => {
  if (product.is_out_of_stock || product.stock_quantity === 0)
    return { label: 'Out of stock', class: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' };
  if (product.is_low_stock)
    return { label: 'Low stock', class: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-400' };
  return { label: 'In stock', class: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' };
};

const EMPTY_FORM = {
  name: '', sku: '', description: '', short_description: '',
  category: '', price: '', regular_price: '', sale_price: '',
  compare_at_price: '', cost_price: '', stock_quantity: 0,
  low_stock_threshold: 10, weight: '', length: '', width: '',
  height: '', is_active: true, status: 'active',
};

/* ─────────────────────────────────────────────────────────
   Field component
───────────────────────────────────────────────────────── */
const Field = ({ label, children, hint }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
    {children}
    {hint && <p className="mt-1 text-[11px] text-gray-400">{hint}</p>}
  </div>
);

const Input = ({ value, onChange, type = 'text', placeholder = '', prefix, ...rest }) => (
  <div className="relative">
    {prefix && (
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium select-none">{prefix}</span>
    )}
    <input
      type={type}
      value={value ?? ''}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full ${prefix ? 'pl-7' : 'pl-3'} pr-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 
        placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent 
        transition-all hover:border-gray-400`}
      {...rest}
    />
  </div>
);

const TextArea = ({ value, onChange, rows = 4, placeholder = '' }) => (
  <textarea
    value={value ?? ''}
    onChange={onChange}
    rows={rows}
    placeholder={placeholder}
    className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 
      placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent 
      transition-all resize-none hover:border-gray-400"
  />
);

/* ─────────────────────────────────────────────────────────
   Slide-Over Edit Panel
───────────────────────────────────────────────────────── */
const ProductDrawer = ({ product, categories, onClose, onSave, syncing, onSync }) => {
  const isCreate = !product?.id;
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  // Pre-load existing product data when drawer opens
  useEffect(() => {
    if (product) {
      setForm({
        name:              product.name              || '',
        sku:               product.sku               || '',
        description:       product.description       || '',
        short_description: product.short_description || '',
        category:          product.category          || '',
        price:             product.price             ?? '',
        regular_price:     product.regular_price     ?? '',
        sale_price:        product.sale_price        ?? '',
        compare_at_price:  product.compare_at_price  ?? '',
        cost_price:        product.cost_price        ?? '',
        stock_quantity:    product.stock_quantity     ?? 0,
        low_stock_threshold: product.low_stock_threshold ?? 10,
        weight:            product.weight            ?? '',
        length:            product.length            ?? '',
        width:             product.width             ?? '',
        height:            product.height            ?? '',
        is_active:         product.is_active         ?? true,
        status:            product.status            || 'active',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setActiveTab('general');
  }, [product]);

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form, product?.id);
    } finally {
      setSaving(false);
    }
  };

  const platformInfo = product?.platform ? PLATFORM_BADGES[product.platform] : null;

  const TABS = [
    { id: 'general',   label: 'General' },
    { id: 'pricing',   label: 'Pricing' },
    { id: 'inventory', label: 'Inventory' },
    { id: 'shipping',  label: 'Shipping' },
    { id: 'images',    label: 'Images' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Overlay */}
      <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="w-full max-w-2xl bg-white shadow-2xl flex flex-col overflow-hidden animate-[slideInRight_0.25s_ease-out]">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-gray-200 bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
              {isCreate ? <PlusIcon className="text-indigo-600" style={{ fontSize: 20 }} /> : <Edit className="text-indigo-600" style={{ fontSize: 18 }} />}
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 leading-tight">
                {isCreate ? 'Add product' : 'Edit product'}
              </h2>
              {product?.sku && (
                <p className="text-[12px] text-gray-500 font-medium mt-0.5 font-mono">SKU: {product.sku}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Sync button for linked products */}
            {product?.platform && product.platform !== 'manual' && (
              <button
                type="button"
                onClick={() => onSync(product)}
                disabled={syncing}
                style={{ color: platformInfo?.color, borderColor: platformInfo?.color + '40', backgroundColor: platformInfo?.bg }}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg border transition-opacity disabled:opacity-50">
                <Refresh style={{ fontSize: 14 }} className={syncing ? 'animate-spin' : ''} />
                Sync {platformInfo?.label || product.platform}
              </button>
            )}
            <button onClick={onClose} className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
              <Close style={{ fontSize: 20 }} />
            </button>
          </div>
        </div>

        {/* Platform brand bar */}
        {product?.platform && product.platform !== 'manual' && (
          <div className="px-6 py-2.5 flex items-center gap-2 border-b border-gray-100 text-xs font-medium text-gray-500"
            style={{ backgroundColor: platformInfo?.bg + '80' }}>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: platformInfo?.color }} />
            Linked to <span className="font-bold" style={{ color: platformInfo?.color }}>{platformInfo?.label}</span>
            — changes sync live to your store
            {product.platform_product_id && (
              <span className="ml-auto font-mono text-gray-400">ID: {product.platform_product_id}</span>
            )}
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center border-b border-gray-200 overflow-x-auto bg-gray-50/50 flex-shrink-0">
          {TABS.map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px
                ${activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600 bg-white'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-white/60'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form body */}
        <form id="productForm" onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-5">

            {/* ── GENERAL TAB ── */}
            {activeTab === 'general' && (
              <>
                <Field label="Product name *">
                  <Input value={form.name} onChange={set('name')} placeholder="e.g. Monstera Deliciosa – 6 inch pot" required />
                </Field>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="SKU (Stock Keeping Unit)" hint="Unique identifier for this product">
                    <Input value={form.sku} onChange={set('sku')} placeholder="NN-PLANT-001" />
                  </Field>
                  <Field label="Category">
                    <Input value={form.category} onChange={set('category')} placeholder="e.g. Indoor Plants" />
                  </Field>
                </div>

                <Field label="Description">
                  <TextArea value={form.description} onChange={set('description')} rows={5}
                    placeholder="Describe the product to customers — care tips, features, sizes..." />
                </Field>

                <Field label="Short description" hint="Used on product listing pages">
                  <TextArea value={form.short_description} onChange={set('short_description')} rows={2}
                    placeholder="Brief summary shown in product cards" />
                </Field>

                {/* Status */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">Visibility</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {form.is_active ? 'Product is visible and available to customers' : 'Product is hidden from the store'}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={form.is_active} onChange={set('is_active')} className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-300 peer-checked:bg-indigo-600 rounded-full peer transition-colors
                      after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white
                      after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5 after:shadow-sm" />
                  </label>
                </div>
              </>
            )}

            {/* ── PRICING TAB ── */}
            {activeTab === 'pricing' && (
              <>
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800 font-medium">
                  💡 Set a <b>sale price</b> lower than the regular price to show a discount badge to customers.
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Price (₹) *" hint="The selling price customers pay">
                    <Input type="number" step="0.01" min="0" value={form.price} onChange={set('price')} prefix="₹" required />
                  </Field>
                  <Field label="Regular price (₹)" hint="Original price before any discount">
                    <Input type="number" step="0.01" min="0" value={form.regular_price} onChange={set('regular_price')} prefix="₹" placeholder="0.00" />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Sale price (₹)" hint="Leave blank if no sale is active">
                    <Input type="number" step="0.01" min="0" value={form.sale_price} onChange={set('sale_price')} prefix="₹" placeholder="0.00" />
                  </Field>
                  <Field label="Compare-at price (₹)" hint="Shown as strikethrough on product page">
                    <Input type="number" step="0.01" min="0" value={form.compare_at_price} onChange={set('compare_at_price')} prefix="₹" placeholder="0.00" />
                  </Field>
                </div>

                <Field label="Cost per item (₹)" hint="Your internal cost — not shown to customers">
                  <Input type="number" step="0.01" min="0" value={form.cost_price} onChange={set('cost_price')} prefix="₹" placeholder="0.00" />
                </Field>

                {form.price && form.cost_price && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-1">Margin estimate</p>
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-2xl font-black text-emerald-700">
                          ₹{(parseFloat(form.price) - parseFloat(form.cost_price)).toFixed(2)}
                        </p>
                        <p className="text-xs text-emerald-600">profit per unit</p>
                      </div>
                      <div>
                        <p className="text-2xl font-black text-emerald-700">
                          {(((parseFloat(form.price) - parseFloat(form.cost_price)) / parseFloat(form.price)) * 100).toFixed(1)}%
                        </p>
                        <p className="text-xs text-emerald-600">margin</p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ── INVENTORY TAB ── */}
            {activeTab === 'inventory' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Stock quantity *" hint="Current units available">
                    <Input type="number" min="0" value={form.stock_quantity} onChange={set('stock_quantity')} required />
                  </Field>
                  <Field label="Low stock threshold" hint="Get alerted when stock drops below this number">
                    <Input type="number" min="0" value={form.low_stock_threshold} onChange={set('low_stock_threshold')} />
                  </Field>
                </div>

                {/* Live stock status preview */}
                {product && (
                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Current stock status</p>
                    {(() => {
                      const info = getStockInfo(product);
                      return (
                        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold ${info.class}`}>
                          <span className={`w-2 h-2 rounded-full ${info.dot}`} />
                          {info.label} · {product.stock_quantity} units
                        </span>
                      );
                    })()}
                  </div>
                )}

                <Field label="Product status">
                  <select value={form.status} onChange={set('status')}
                    className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900
                      focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all">
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                    <option value="out_of_stock">Out of stock</option>
                  </select>
                </Field>
              </>
            )}

            {/* ── SHIPPING TAB ── */}
            {activeTab === 'shipping' && (
              <>
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800 font-medium">
                  📦 Accurate dimensions help calculate correct shipping rates on Shopify & WooCommerce.
                </div>

                <Field label="Weight (kg)" hint="Product weight including packaging">
                  <Input type="number" step="0.001" min="0" value={form.weight} onChange={set('weight')} placeholder="0.500" />
                </Field>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-2">Dimensions (cm)</label>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <p className="text-[11px] text-gray-400 mb-1 text-center">Length</p>
                      <Input type="number" step="0.001" min="0" value={form.length} onChange={set('length')} placeholder="0.0" />
                    </div>
                    <div>
                      <p className="text-[11px] text-gray-400 mb-1 text-center">Width</p>
                      <Input type="number" step="0.001" min="0" value={form.width} onChange={set('width')} placeholder="0.0" />
                    </div>
                    <div>
                      <p className="text-[11px] text-gray-400 mb-1 text-center">Height</p>
                      <Input type="number" step="0.001" min="0" value={form.height} onChange={set('height')} placeholder="0.0" />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ── IMAGES TAB ── */}
            {activeTab === 'images' && (
              <>
                {product?.images?.length > 0 ? (
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                      {product.images.length} image{product.images.length !== 1 ? 's' : ''}
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      {product.images.map((img, i) => (
                        <div key={img.id || i} className="relative group aspect-square overflow-hidden rounded-xl border border-gray-200">
                          <img
                            src={img.image || img.image_url}
                            alt={img.alt_text || product.name}
                            className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                          />
                          {img.is_primary && (
                            <span className="absolute top-2 left-2 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                              Primary
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-3">
                      💡 To add or remove images, sync from your connected platform or contact support.
                    </p>
                  </div>
                ) : product?.primary_image ? (
                  <div className="aspect-video rounded-xl overflow-hidden border border-gray-200">
                    <img src={product.primary_image} alt={product.name} className="w-full h-full object-contain" />
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-200 rounded-xl p-12 text-center">
                    <ImageIcon className="text-gray-300 mx-auto mb-3" style={{ fontSize: 40 }} />
                    <p className="text-sm font-semibold text-gray-500">No images yet</p>
                    <p className="text-xs text-gray-400 mt-1">Images sync automatically from Shopify or WooCommerce</p>
                  </div>
                )}
              </>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-200 bg-white flex-shrink-0">
          <button type="button" onClick={onClose}
            className="px-4 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" form="productForm" disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 
              hover:bg-indigo-700 rounded-lg shadow-sm transition-all disabled:opacity-50">
            {saving ? (
              <><Refresh style={{ fontSize: 16 }} className="animate-spin" /> Saving…</>
            ) : (
              isCreate ? 'Create product' : 'Save changes'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────
   Main Products Page
───────────────────────────────────────────────────────── */
const Products = () => {
  const [products, setProducts]           = useState([]);
  const [categories, setCategories]       = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [loading, setLoading]             = useState(false);
  const [syncing, setSyncing]             = useState(false);
  const [syncJob, setSyncJob]             = useState(null);
  const [drawerProduct, setDrawerProduct] = useState(null); // null = closed, {} = create, product = edit
  const [showDrawer, setShowDrawer]       = useState(false);
  const [viewProduct, setViewProduct]     = useState(null);
  const [showFilters, setShowFilters]     = useState(false);
  const [pagination, setPagination]       = useState({ page: 1, pageSize: 25, total: 0, totalPages: 0 });
  const [filters, setFilters]             = useState({ search: '', category: '', status: '' });
  const [pendingSearch, setPendingSearch] = useState('');

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setFilters(f => ({ ...f, search: pendingSearch })), 350);
    return () => clearTimeout(t);
  }, [pendingSearch]);

  useEffect(() => { fetchProducts(1); }, [filters]);

  const fetchCategories = async () => {
    try {
      const res = await adminAPI.getCategories();
      const data = await res.json();
      setCategories(data.categories || data.results || []);
    } catch { /* silent */ }
  };

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, page_size: pagination.pageSize };
      if (filters.search)   params.search   = filters.search;
      if (filters.category) params.category = filters.category;
      if (filters.status)   params.status   = filters.status;

      const res = await adminAPI.getAllProducts(params);
      const data = await res.json();
      const items = Array.isArray(data.results) ? data.results : Array.isArray(data) ? data : [];
      setProducts(items);
      setPagination(p => ({ ...p, page, total: data.count || items.length, totalPages: Math.ceil((data.count || items.length) / p.pageSize) }));
    } catch {
      toast.error('Failed to load products');
    }
    setLoading(false);
  };

  const openCreate = () => { setDrawerProduct(null); setShowDrawer(true); };
  const openEdit   = (product) => { setDrawerProduct(product); setShowDrawer(true); };
  const closeDrawer = () => { setShowDrawer(false); setDrawerProduct(null); };

  const handleSave = async (form, productId) => {
    try {
      let data;
      if (productId) {
        const res = await adminAPI.updateProduct(productId, form);
        data = await res.json();
        setProducts(prev => prev.map(p => p.id === productId ? { ...p, ...data } : p));
        toast.success('Product updated successfully');
        // Trigger platform sync if linked
        if (drawerProduct?.platform && drawerProduct.platform !== 'manual') {
          try {
            await adminAPI.syncProduct(productId);
            toast.success(`Synced to ${drawerProduct.platform}`, { icon: '🔄' });
          } catch {
            toast.warning('Saved locally — platform sync failed. Retry from the product list.');
          }
        }
      } else {
        const res = await adminAPI.createProduct(form);
        data = await res.json();
        setProducts(prev => [data, ...prev]);
        toast.success('Product created');
      }
      closeDrawer();
    } catch (e) {
      toast.error(e.message || 'Could not save product');
      throw e;
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await adminAPI.deleteProduct(product.id);
      setProducts(prev => prev.filter(p => p.id !== product.id));
      toast.success('Product deleted');
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleSync = async (product) => {
    if (!product.platform || product.platform === 'manual') {
      toast.warning('This product is not linked to any platform.');
      return;
    }
    if (!product.id) {
      toast.warning('Product ID missing — cannot sync.');
      return;
    }
    setSyncing(true);
    try {
      // Push this specific product's changes to its platform (Shopify / WooCommerce)
      const res = await adminAPI.syncProduct(product.id);
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        // Backend returns updated product data — merge into local state
        if (data.product) {
          setProducts(prev => prev.map(p => p.id === product.id ? { ...p, ...data.product } : p));
        }
        const platformLabel = PLATFORM_BADGES[product.platform]?.label || product.platform;
        toast.success(data.message || `"${product.name}" pushed to ${platformLabel} ✓`);
      } else {
        // Backend now returns clear 400 messages for credentials/config issues
        toast.error(data.error || data.detail || 'Sync failed', { autoClose: 8000 });
      }
    } catch {
      toast.error('Could not reach server to sync product');
    }
    setSyncing(false);
  };

  const handleBulkSync = async () => {
    setSyncing(true);
    try {
      const res = await adminAPI.getPlatforms();
      const data = await res.json();
      const conn = (data.results || data).find(p => p.is_active);
      if (!conn) { toast.error('No active platform connected'); setSyncing(false); return; }

      const syncRes = await adminAPI.syncPlatform(conn.id, { sync_type: 'products', force: true });
      const syncData = await syncRes.json();
      setSyncJob({ syncLogId: syncData.sync_log_id, syncType: 'products', platform: conn.platform_type, storeName: conn.store_name });
    } catch {
      toast.error('Sync failed');
    }
    setSyncing(false);
  };

  const toggleSelect  = (id) => setSelectedProducts(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  const toggleAll     = () => setSelectedProducts(s => s.length === products.length ? [] : products.map(p => p.id));
  const isAllSelected = selectedProducts.length === products.length && products.length > 0;

  const lowStockCount = products.filter(p => p.is_low_stock).length;
  const outOfStockCount = products.filter(p => p.is_out_of_stock).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* ── Page Header ── */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Products</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {pagination.total} product{pagination.total !== 1 ? 's' : ''} · syncs with Shopify, WooCommerce &amp; more
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowFilters(f => !f)}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium rounded-lg border transition-all
                ${showFilters ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
              <FilterList style={{ fontSize: 18 }} />
              Filters
            </button>
            <button onClick={handleBulkSync} disabled={syncing}
              className="flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all disabled:opacity-50">
              <Refresh style={{ fontSize: 18 }} className={syncing ? 'animate-spin' : ''} />
              {syncing ? 'Syncing…' : 'Sync store'}
            </button>
            <button onClick={openCreate}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm transition-all">
              <PlusIcon style={{ fontSize: 18 }} />
              Add product
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div className="mt-4 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" style={{ fontSize: 18 }} />
            <input
              type="text"
              placeholder="Search by name or SKU…"
              value={pendingSearch}
              onChange={e => setPendingSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          {showFilters && (
            <div className="flex items-center gap-3 animate-[fadeIn_0.2s_ease-out]">
              <select value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
                className="px-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">All categories</option>
                {categories.map(c => <option key={c.id || c.name} value={c.id || c.name}>{c.name}</option>)}
              </select>
              <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
                className="px-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
              {(filters.search || filters.category || filters.status) && (
                <button onClick={() => { setFilters({ search: '', category: '', status: '' }); setPendingSearch(''); }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 underline">
                  Clear all
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Stock warnings ── */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="mx-6 mt-4 flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl animate-[fadeIn_0.3s_ease-out]">
          <Warning className="text-amber-500 flex-shrink-0" style={{ fontSize: 20 }} />
          <div className="flex-1 text-sm text-amber-800">
            <span className="font-bold">Inventory alert: </span>
            {outOfStockCount > 0 && <span>{outOfStockCount} product{outOfStockCount !== 1 ? 's' : ''} out of stock</span>}
            {outOfStockCount > 0 && lowStockCount > 0 && <span className="mx-1">·</span>}
            {lowStockCount > 0 && <span>{lowStockCount} product{lowStockCount !== 1 ? 's' : ''} running low</span>}
          </div>
          <button onClick={() => setFilters(f => ({ ...f, status: 'out_of_stock' }))}
            className="text-xs font-bold text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap">
            View affected
          </button>
        </div>
      )}

      {/* ── Bulk action bar ── */}
      {selectedProducts.length > 0 && (
        <div className="mx-6 mt-4 flex items-center gap-3 p-3 bg-indigo-600 rounded-xl animate-[fadeIn_0.2s_ease-out]">
          <span className="text-white text-sm font-bold px-3 py-1 bg-indigo-500/50 rounded-lg">
            {selectedProducts.length} selected
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button onClick={() => setSelectedProducts([])}
              className="px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:text-white transition-colors">
              Deselect all
            </button>
            <button onClick={handleBulkSync} disabled={syncing}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-xs font-bold rounded-lg transition-colors">
              <Refresh style={{ fontSize: 14 }} className={syncing ? 'animate-spin' : ''} />
              Sync selected
            </button>
            <button onClick={() => {
              if (window.confirm(`Delete ${selectedProducts.length} products? This cannot be undone.`)) {
                selectedProducts.forEach(id => {
                  const p = products.find(x => x.id === id);
                  if (p) adminAPI.deleteProduct(id).catch(() => {});
                });
                setProducts(prev => prev.filter(p => !selectedProducts.includes(p.id)));
                setSelectedProducts([]);
                toast.success(`${selectedProducts.length} products deleted`);
              }
            }}
              className="px-3 py-1.5 bg-red-500/80 hover:bg-red-500 text-white text-xs font-bold rounded-lg transition-colors">
              Delete selected
            </button>
          </div>
        </div>
      )}

      {/* ── Products Table ── */}
      <div className="mx-6 my-4 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading && (
          <div className="absolute inset-0 bg-white/70 z-10 flex items-center justify-center">
            <div className="flex items-center gap-2 text-indigo-600 font-semibold">
              <Refresh className="animate-spin" /> Loading…
            </div>
          </div>
        )}

        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="w-12 px-4 py-3 text-center">
                <button onClick={toggleAll}>
                  {isAllSelected
                    ? <CheckBox className="text-indigo-600" style={{ fontSize: 20 }} />
                    : <CheckBoxOutlineBlank className="text-gray-400" style={{ fontSize: 20 }} />}
                </button>
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Product</th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Inventory</th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Price</th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Platform</th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.length === 0 && !loading && (
              <tr>
                <td colSpan="8" className="py-20 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
                    <Inventory className="text-gray-400" style={{ fontSize: 28 }} />
                  </div>
                  <p className="text-base font-semibold text-gray-700 mb-1">No products found</p>
                  <p className="text-sm text-gray-400 mb-4">
                    {filters.search ? `No results for "${filters.search}"` : 'Add a product or sync from your platform to get started'}
                  </p>
                  {!filters.search && (
                    <button onClick={openCreate}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 transition-colors">
                      <PlusIcon style={{ fontSize: 16 }} /> Add your first product
                    </button>
                  )}
                </td>
              </tr>
            )}

            {products.map(product => {
              const stock = getStockInfo(product);
              return (
                <tr key={product.id} className="group hover:bg-gray-50 transition-colors">
                  {/* Checkbox */}
                  <td className="px-4 py-4 text-center">
                    <button onClick={() => toggleSelect(product.id)}>
                      {selectedProducts.includes(product.id)
                        ? <CheckBox className="text-indigo-600" style={{ fontSize: 20 }} />
                        : <CheckBoxOutlineBlank className="text-gray-300 group-hover:text-gray-400" style={{ fontSize: 20 }} />}
                    </button>
                  </td>

                  {/* Product identity */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex-shrink-0">
                        {product.primary_image
                          ? <img src={product.primary_image} alt={product.name} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center"><Inventory className="text-gray-300" style={{ fontSize: 20 }} /></div>
                        }
                      </div>
                      <div className="min-w-0">
                        <button onClick={() => openEdit(product)}
                          className="text-sm font-semibold text-gray-900 hover:text-indigo-600 transition-colors text-left block truncate max-w-[220px]">
                          {product.name}
                        </button>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">{product.sku}</p>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-4 py-4">
                    <span className="text-sm text-gray-600">{product.category || '—'}</span>
                  </td>

                  {/* Inventory */}
                  <td className="px-4 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-semibold text-gray-800">
                        {product.stock_quantity ?? 0} units
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-bold w-fit ${stock.class}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${stock.dot}`} />
                        {stock.label}
                      </span>
                    </div>
                  </td>

                  {/* Price */}
                  <td className="px-4 py-4">
                    <p className="text-sm font-bold text-gray-900">₹{parseFloat(product.price || 0).toFixed(2)}</p>
                    {product.sale_price && (
                      <p className="text-xs text-emerald-600 font-semibold mt-0.5">
                        Sale: ₹{parseFloat(product.sale_price).toFixed(2)}
                      </p>
                    )}
                  </td>

                  {/* Platform */}
                  <td className="px-4 py-4">
                    {getPlatformBadge(product.platform)}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${product.is_active ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                      <span className="text-xs font-medium text-gray-600 capitalize">
                        {product.status || (product.is_active ? 'Active' : 'Inactive')}
                      </span>
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(product)}
                        title="Edit product"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors">
                        <Edit style={{ fontSize: 17 }} />
                      </button>
                      {product.platform && product.platform !== 'manual' && (
                        <button onClick={() => handleSync(product)} disabled={syncing}
                          title={`Sync from ${product.platform}`}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-40">
                          <Refresh style={{ fontSize: 17 }} className={syncing ? 'animate-spin' : ''} />
                        </button>
                      )}
                      <button onClick={() => handleDelete(product)}
                        title="Delete product"
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                        <Delete style={{ fontSize: 17 }} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
            <p className="text-sm text-gray-500">
              Showing {((pagination.page - 1) * pagination.pageSize) + 1}–{Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total} products
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => fetchProducts(pagination.page - 1)} disabled={pagination.page === 1}
                className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors">
                Previous
              </button>
              {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
                const p = i + 1;
                return (
                  <button key={p} onClick={() => fetchProducts(p)}
                    className={`w-9 h-9 text-sm font-medium rounded-lg border transition-colors
                      ${pagination.page === p ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}>
                    {p}
                  </button>
                );
              })}
              <button onClick={() => fetchProducts(pagination.page + 1)} disabled={pagination.page === pagination.totalPages}
                className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition-colors">
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Edit / Create Drawer ── */}
      {showDrawer && (
        <ProductDrawer
          product={drawerProduct}
          categories={categories}
          onClose={closeDrawer}
          onSave={handleSave}
          syncing={syncing}
          onSync={handleSync}
        />
      )}

      {/* ── Sync Progress Modal ── */}
      <SyncProgressModal
        syncJob={syncJob}
        onClose={() => setSyncJob(null)}
        onSuccess={() => fetchProducts(pagination.page)}
      />
    </div>
  );
};

export default Products;