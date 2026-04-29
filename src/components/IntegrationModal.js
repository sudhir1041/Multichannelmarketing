import React, { useState, useEffect } from 'react';
import { 
  Store, Link, Key, InfoOutlined, 
  CheckCircle, Close, Sync, 
  ShoppingBag, Storefront, Visibility, VisibilityOff,
  RocketLaunch, Shield, AccountTree,
  Construction
} from '@mui/icons-material';
import { adminAPI } from '../services/api';

const IntegrationModal = ({ isOpen, onClose, platform, onSave }) => {
  const [formData, setFormData] = useState({
    platform_type: 'woocommerce',
    store_name: '',
    store_url: '',
    consumer_key: '',
    consumer_secret: '',
    access_token: '',
    is_active: true,
    sync_frequency: 15
  });
  const [loading, setLoading] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    if (platform) {
      setFormData({
        ...platform,
        consumer_key: '',
        consumer_secret: '',
        access_token: ''
      });
      setShowCredentials(true);
    } else {
      setFormData({
        platform_type: 'woocommerce',
        store_name: '',
        store_url: '',
        consumer_key: '',
        consumer_secret: '',
        access_token: '',
        is_active: true,
        sync_frequency: 15
      });
      setShowCredentials(false);
    }
  }, [platform]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const submitData = {
        platform_type: formData.platform_type,
        store_name: formData.store_name,
        store_url: formData.store_url,
        is_active: formData.is_active,
        sync_frequency: formData.sync_frequency
      };

      if (formData.platform_type === 'woocommerce') {
        if (formData.consumer_key) submitData.consumer_key = formData.consumer_key;
        if (formData.consumer_secret) submitData.consumer_secret = formData.consumer_secret;
      } else if (formData.platform_type === 'shopify') {
        if (formData.access_token) submitData.access_token = formData.access_token;
      }

      let response;
      if (platform) {
        response = await adminAPI.updatePlatform(platform.id, submitData);
      } else {
        response = await adminAPI.createPlatform(submitData);
      }
      
      if (response.ok) {
        const data = await response.json();
        onSave(data);
      } else {
        const error = await response.json();
        alert('✗ Error: ' + (error.error || error.message || 'Failed to save'));
      }
    } catch (error) {
      alert('✗ Error: ' + error.message);
    }
    setLoading(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  if (!isOpen) return null;

  const isWooCommerce = formData.platform_type === 'woocommerce';
  const isShopify = formData.platform_type === 'shopify';

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md animate-[fadeIn_0.2s_ease-out]"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl relative z-10 overflow-hidden flex flex-col max-h-[95vh] animate-[slideUp_0.3s_ease-out] border border-slate-100">
        
        {/* Superior Header */}
        <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-indigo-600 rounded-[20px] shadow-xl shadow-indigo-100 flex items-center justify-center text-white">
              {platform ? <Store sx={{ fontSize: 28 }} /> : <RocketLaunch sx={{ fontSize: 28 }} />}
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
                {platform ? 'Refine Integration' : 'New Ecosystem Link'}
              </h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 flex items-center gap-2">
                <Shield sx={{ fontSize: 12 }} className="text-indigo-500" /> Secure Protocol v2.4
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-100 transition-all shadow-sm"
          >
            <Close />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
          
          {/* Platform Selection Cards */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 inline-block">Select Engine Core</label>
            <div className="grid grid-cols-2 gap-4">
              {[
                { id: 'woocommerce', name: 'WooCommerce', icon: <ShoppingBag />, color: 'indigo-500', bg: 'bg-indigo-50' },
                { id: 'shopify', name: 'Shopify', icon: <Storefront />, color: 'emerald-500', bg: 'bg-emerald-50' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={!!platform}
                  onClick={() => setFormData(prev => ({ ...prev, platform_type: p.id }))}
                  className={`flex items-center gap-4 p-5 rounded-[24px] border-2 transition-all relative overflow-hidden group ${
                    formData.platform_type === p.id 
                    ? `border-${p.color.split('-')[0]}-400 bg-${p.bg.split('-')[1]} ring-4 ring-${p.color.split('-')[0]}-50` 
                    : 'border-slate-100 bg-white hover:border-slate-200'
                  } ${platform ? 'opacity-50 grayscale' : ''}`}
                >
                  <div className={`w-12 h-12 rounded-[16px] flex items-center justify-center ${formData.platform_type === p.id ? `bg-${p.color} text-white` : 'bg-slate-100 text-slate-400'}`}>
                    {p.icon}
                  </div>
                  <span className={`font-black tracking-tight ${formData.platform_type === p.id ? `text-slate-800` : 'text-slate-500'}`}>{p.name}</span>
                  {formData.platform_type === p.id && <CheckCircle className={`ml-auto text-${p.color}`} sx={{ fontSize: 20 }} />}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {/* Store Name */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Identification Name</label>
              <div className="relative group">
                <Store className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-indigo-400 transition-colors" sx={{ fontSize: 20 }} />
                <input
                  type="text"
                  name="store_name"
                  value={formData.store_name}
                  onChange={handleChange}
                  placeholder="e.g. Nursery Nisarga HQ"
                  className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-[20px] focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all font-bold text-slate-700"
                  required
                />
              </div>
            </div>

            {/* Store URL */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Platform Endpoint URL</label>
              <div className="relative group">
                <Link className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-indigo-400 transition-colors" sx={{ fontSize: 20 }} />
                <input
                  type="url"
                  name="store_url"
                  value={formData.store_url}
                  onChange={handleChange}
                  placeholder={isShopify ? 'https://mystore.myshopify.com' : 'https://mystore.com'}
                  className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-[20px] focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all font-bold text-slate-700"
                  required
                />
              </div>
            </div>
          </div>

          {/* Precision Settings */}
          <div className="bg-slate-50 rounded-[32px] p-8 border border-slate-100 flex flex-wrap items-center gap-8">
            <div className="flex-1 min-w-[200px]">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block mb-3">Sync Frequency</label>
              <div className="flex items-center gap-4">
                <Sync className="text-slate-400" />
                <input
                  type="range"
                  name="sync_frequency"
                  value={formData.sync_frequency}
                  onChange={handleChange}
                  min="5"
                  max="60"
                  step="5"
                  className="flex-1 accent-indigo-600"
                />
                <span className="min-w-[50px] text-sm font-black text-indigo-600 text-right">{formData.sync_frequency}m</span>
              </div>
            </div>
            <div className="h-10 w-px bg-slate-200 hidden md:block" />
            <div className="flex items-center gap-4">
               <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 italic">Propagation</p>
                  <p className="text-xs font-black text-slate-800">{formData.is_active ? 'ACTIVE' : 'STANDBY'}</p>
               </div>
               <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, is_active: !prev.is_active }))}
                  className={`w-14 h-8 rounded-full p-1 transition-all ${formData.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`}
               >
                  <div className={`bg-white w-6 h-6 rounded-full shadow-md transition-all transform ${formData.is_active ? 'translate-x-6' : 'translate-x-0'}`} />
               </button>
            </div>
          </div>

          {/* Intelligence Matrix (Credentials) */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-1">
               <div className="flex items-center gap-3">
                  <Key className="text-slate-400" sx={{ fontSize: 18 }} />
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest italic">Secret Key Matrix</h3>
               </div>
               <button
                type="button"
                onClick={() => setShowCredentials(!showCredentials)}
                className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:text-indigo-700 transition-colors"
               >
                {showCredentials ? 'Shrink' : 'Expand'} Module
               </button>
            </div>

            {showCredentials && (
              <div className="bg-slate-900 rounded-[32px] p-8 text-white space-y-8 animate-[slideDown_0.2s_ease-out]">
                {isWooCommerce && (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 block">Consumer Key</label>
                      <input
                        type="text"
                        name="consumer_key"
                        value={formData.consumer_key}
                        onChange={handleChange}
                        placeholder="ck_xxxxxxxxxxxxx"
                        className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-[20px] focus:bg-white/10 focus:border-indigo-400 outline-none transition-all font-mono text-xs"
                        required={!platform}
                      />
                    </div>
                    <div className="space-y-3 relative">
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 block">Consumer Secret</label>
                      <input
                        type={showSecret ? "text" : "password"}
                        name="consumer_secret"
                        value={formData.consumer_secret}
                        onChange={handleChange}
                        placeholder="cs_xxxxxxxxxxxxx"
                        className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-[20px] focus:bg-white/10 focus:border-indigo-400 outline-none transition-all font-mono text-xs"
                        required={!platform}
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowSecret(!showSecret)}
                        className="absolute right-5 top-[38px] text-white/30 hover:text-white transition-colors"
                      >
                         {showSecret ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                      </button>
                    </div>
                  </div>
                )}

                {isShopify && (
                  <div className="space-y-3 relative">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 block">Admin API Access Token</label>
                    <input
                      type={showSecret ? "text" : "password"}
                      name="access_token"
                      value={formData.access_token}
                      onChange={handleChange}
                      placeholder="shpat_xxxxxxxxxxxxx"
                      className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-[20px] focus:bg-white/10 focus:border-indigo-400 outline-none transition-all font-mono text-xs pr-14"
                      required={!platform}
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-5 top-[38px] text-white/30 hover:text-white transition-colors"
                    >
                        {showSecret ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                    </button>
                  </div>
                )}

                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                    <InfoOutlined />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1 italic">Protocol Instructions</h4>
                    <p className="text-[11px] text-white/50 leading-relaxed font-medium">
                      {isWooCommerce 
                        ? 'Configure "Read/Write" permissions in WooCommerce → Settings → Advanced → REST API to allow order & inventory sync.'
                        : 'Generate dynamic access tokens from Shopify Admin → Apps → Develop apps. Ensure "Admin API" Scopes are correctly mapped.'
                      }
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Global Footer Controls */}
        <div className="p-10 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-slate-600 transition-colors"
          >
            Abort Link
          </button>
          
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-3 bg-slate-900 hover:bg-black text-white px-10 py-4 rounded-[20px] font-black text-[11px] uppercase tracking-[0.2em] transition-all shadow-xl shadow-slate-200 disabled:opacity-50"
          >
            {loading ? <Sync className="animate-spin" fontSize="small" /> : <RocketLaunch fontSize="small" />}
            {loading ? 'Initializing...' : (platform ? 'Confirm Refinement' : 'Deploy Protocol')}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(20px) scale(0.98); opacity: 0; } to { transform: translateY(0) scale(1); opacity: 1; } }
        @keyframes slideDown { from { transform: translateY(-10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CBD5E1; }
      `}</style>
    </div>
  );
};

export default IntegrationModal;