import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../services/api';
import {
  Storefront,
  Add,
  Edit,
  Delete,
  Language,
  Public,
  People,
  LocationOn,
  Phone,
  Email
} from '@mui/icons-material';

const StoresPage = () => {
  const [stores, setStores] = useState([]);
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [editingStore, setEditingStore] = useState(null);
  const [loading, setLoading] = useState(true);

  const [storeForm, setStoreForm] = useState({
    name: '',
    description: '',
    address: '',
    phone: '',
    email: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [manualStoresRes, platformsRes] = await Promise.all([
        adminAPI.getStores(),
        adminAPI.getPlatforms()
      ]);

      const allStores = [];

      // Load manual stores
      if (manualStoresRes.ok) {
        const manualData = await manualStoresRes.json();
        const manualStores = (manualData.results || manualData || []).map(store => ({
          ...store,
          type: 'manual',
          store_name: store.name
        }));
        allStores.push(...manualStores);
      }

      // Load integrated platform stores
      if (platformsRes.ok) {
        const platformData = await platformsRes.json();
        const platforms = (platformData.results || platformData || []).filter(p => p.is_active).map(store => ({
          ...store,
          type: 'platform'
        }));
        allStores.push(...platforms);
      }

      setStores(allStores);
    } catch (error) {
      console.error('Error loading stores:', error);
      setStores([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStoreSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = editingStore
        ? await adminAPI.updateStore(editingStore.id, storeForm)
        : await adminAPI.createStore(storeForm);

      if (response.ok) {
        toast.success(editingStore ? 'Store updated successfully!' : 'Store created successfully!');
        setShowStoreModal(false);
        resetStoreForm();
        loadData();
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || 'Failed to save store');
      }
    } catch (error) {
      console.error('Error saving store:', error);
      toast.error('Error saving store');
    }
  };

  const deleteStore = async (storeId) => {
    if (!window.confirm('Delete this store? All associated data may be affected.')) return;

    try {
      const response = await adminAPI.deleteStore(storeId);

      if (response.ok) {
        toast.success('Store deleted successfully!');
        loadData();
      } else {
        toast.error('Failed to delete store');
      }
    } catch (error) {
      console.error('Error deleting store:', error);
      toast.error('Error deleting store');
    }
  };

  const openStoreModal = (store = null) => {
    if (store) {
      setEditingStore(store);
      setStoreForm({
        name: store.name,
        description: store.description,
        address: store.address,
        phone: store.phone,
        email: store.email
      });
    } else {
      resetStoreForm();
    }
    setShowStoreModal(true);
  };

  const resetStoreForm = () => {
    setEditingStore(null);
    setStoreForm({
      name: '',
      description: '',
      address: '',
      phone: '',
      email: ''
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 min-h-[calc(100vh-64px)] bg-[#F8FAFC] font-sans relative overflow-hidden">

      {/* Background Decorators */}
      <div className="fixed top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-50/50 to-transparent pointer-events-none"></div>
      <div className="fixed -top-24 -right-24 w-[500px] h-[500px] bg-purple-200/20 rounded-full blur-[100px] pointer-events-none"></div>

      {/* ── Header ── */}
      <div className="relative mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 z-10">
        <div>
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-indigo-800 tracking-tight mb-2">
            Store Network
          </h1>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">
            Manage your physical locations & digital integrations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.location.href = '/integrations'}
            className="group px-5 py-3 rounded-xl bg-white text-indigo-600 font-bold border border-indigo-100 shadow-[0_4px_10px_-4px_rgba(79,70,229,0.1)] hover:shadow-indigo-100 flex items-center gap-2 transition-all hover:-translate-y-0.5"
          >
            <Public className="h-5 w-5 group-hover:rotate-12 transition-transform" />
            Connect Platform
          </button>
          <button
            onClick={() => openStoreModal()}
            className="group px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold shadow-[0_4px_20px_-4px_rgba(79,70,229,0.4)] hover:shadow-[0_8px_30px_-4px_rgba(79,70,229,0.5)] flex items-center gap-2 transition-all hover:-translate-y-0.5"
          >
            <Add className="h-5 w-5 group-hover:scale-110 transition-transform" />
            New Location
          </button>
        </div>
      </div>

      {/* ── Empty State ── */}
      {stores.length === 0 && (
        <div className="relative bg-white rounded-3xl p-12 text-center shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100 max-w-2xl mx-auto mt-20 z-10">
          <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Storefront style={{ fontSize: 40 }} className="text-indigo-400" />
          </div>
          <h3 className="text-2xl font-black text-gray-900 mb-3 tracking-tight">No Active Stores</h3>
          <p className="text-gray-500 mb-8 font-medium">Activate your multi-channel retail. Add physical locations to track staff, or connect Shopify/WooCommerce to track incoming digital orders instantly.</p>
          <button onClick={() => openStoreModal()} className="px-8 py-3.5 bg-gray-900 text-white font-bold rounded-xl shadow-lg hover:bg-gray-800 transition-all hover:-translate-y-1">
            Create First Store
          </button>
        </div>
      )}

      {/* ── Stores Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 relative z-10">
        {stores.map(store => (
          <div key={`${store.type}-${store.id}`} className="group bg-white rounded-3xl p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] border border-gray-100 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 relative overflow-hidden flex flex-col h-full hover:-translate-y-1">

            {/* Card Background Glow */}
            <div className={`absolute -right-16 -top-16 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none transition-all group-hover:scale-150 ${store.type === 'manual' ? 'bg-purple-500' : 'bg-blue-500'}`}></div>

            <div className="flex justify-between items-start mb-6 relative">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${store.type === 'manual' ? 'bg-gradient-to-br from-purple-50 to-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-gradient-to-br from-cyan-50 to-blue-50 text-blue-600 border border-blue-100'}`}>
                  {store.type === 'manual' ? <Storefront /> : <Language />}
                </div>
                <div>
                  <h3 className="text-lg font-black text-gray-900 leading-tight mb-1 truncate max-w-[150px]">{store.store_name || store.name}</h3>
                  <span className={`inline-block px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-md ${store.type === 'manual'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-blue-100 text-blue-700'
                    }`}>
                    {store.type === 'manual' ? 'Admin Hub' : store.platform}
                  </span>
                </div>
              </div>

              {store.type === 'manual' && (
                <div className="flex gap-2">
                  <button onClick={() => openStoreModal(store)} className="w-8 h-8 rounded-xl bg-gray-50 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 flex items-center justify-center transition-colors">
                    <Edit style={{ fontSize: 16 }} />
                  </button>
                  <button onClick={() => deleteStore(store.id)} className="w-8 h-8 rounded-xl bg-gray-50 text-gray-500 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors">
                    <Delete style={{ fontSize: 16 }} />
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1">
              {store.type === 'manual' ? (
                <div className="space-y-3">
                  {store.description && <p className="text-sm font-medium text-gray-500 mb-4 line-clamp-2 leading-relaxed">{store.description}</p>}

                  {store.address && (
                    <div className="flex items-start gap-3">
                      <LocationOn className="text-gray-400 mt-0.5 shrink-0" style={{ fontSize: 16 }} />
                      <span className="text-sm font-semibold text-gray-700 leading-tight">{store.address}</span>
                    </div>
                  )}
                  {store.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="text-gray-400 shrink-0" style={{ fontSize: 16 }} />
                      <span className="text-sm font-semibold text-gray-700">{store.phone}</span>
                    </div>
                  )}
                  {store.email && (
                    <div className="flex items-center gap-3">
                      <Email className="text-gray-400 shrink-0" style={{ fontSize: 16 }} />
                      <span className="text-sm font-semibold text-gray-700 truncate">{store.email}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {store.store_url && (
                    <div className="flex items-start gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <Public className="text-blue-500 mt-0.5 shrink-0" style={{ fontSize: 16 }} />
                      <a href={store.store_url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-blue-600 hover:text-blue-800 break-all transition-colors line-clamp-1">
                        {store.store_url}
                      </a>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Sync Active</span>
                  </div>

                  {store.last_sync_at && (
                    <div className="text-xs font-semibold text-gray-400 pt-2 border-t border-gray-50">
                      Updated: {new Date(store.last_sync_at).toLocaleString('en-IN', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Footer Area */}
            {store.type === 'manual' ? (
              <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Workforce</span>
                <span className="flex items-center gap-1.5 px-3 py-1 bg-gray-50 text-gray-700 font-bold text-xs rounded-lg border border-gray-100">
                  <People style={{ fontSize: 14 }} className="text-indigo-500" /> {store.employee_count || 0} Staff
                </span>
              </div>
            ) : (
              <div className="mt-6 pt-5 border-t border-gray-100">
                <button
                  onClick={() => window.location.href = '/integrations'}
                  className="w-full py-2.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors uppercase tracking-widest text-center"
                >
                  Manage Connectivity
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Store Modal ── */}
      {showStoreModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col animate-[fadeIn_0.2s_ease-out]">
            <div className="px-8 py-5 border-b border-gray-100 bg-gray-50/50 flex-shrink-0">
              <h3 className="text-lg font-black text-gray-900 uppercase tracking-wider">
                {editingStore ? 'Edit Operations Site' : 'Launch New Location'}
              </h3>
            </div>
            <div className="p-8 overflow-y-auto max-h-[70vh]">
              <form id="storeForm" onSubmit={handleStoreSubmit} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Location Identifier *</label>
                  <input type="text" value={storeForm.name} onChange={e => setStoreForm({ ...storeForm, name: e.target.value })} required className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="e.g. Nursery Nisarga Mumbai Hub" />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Physical Premise</label>
                  <input type="text" value={storeForm.address} onChange={e => setStoreForm({ ...storeForm, address: e.target.value })} className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="Full searchable address" />
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Site Contact</label>
                    <input type="tel" value={storeForm.phone} onChange={e => setStoreForm({ ...storeForm, phone: e.target.value })} className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="+91..." />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Site Email</label>
                    <input type="email" value={storeForm.email} onChange={e => setStoreForm({ ...storeForm, email: e.target.value })} className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-semibold text-gray-900" placeholder="site@brand.com" />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Operational Notes</label>
                  <textarea rows="3" value={storeForm.description} onChange={e => setStoreForm({ ...storeForm, description: e.target.value })} className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-semibold text-gray-900 resize-none" placeholder="Timings, guidelines, or specific instructions..."></textarea>
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-gray-100 flex gap-4 bg-white flex-shrink-0">
              <button type="button" onClick={() => setShowStoreModal(false)} className="flex-1 py-3.5 px-4 bg-gray-100 text-gray-600 font-bold text-sm rounded-xl hover:bg-gray-200 transition-colors">Abort</button>
              <button type="submit" form="storeForm" className="flex-1 py-3.5 px-4 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 shadow-[0_4px_14px_0_rgba(79,70,229,0.39)] transition-all">{editingStore ? 'Sync Changes' : 'Establish Store'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoresPage;