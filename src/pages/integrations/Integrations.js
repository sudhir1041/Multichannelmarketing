import React, { useState, useEffect } from 'react';
import {
  Store, History, Add, Settings, Sync, Refresh,
  CheckCircle, Error, Warning, Delete, Edit,
  Visibility, SyncAlt, Public, AccountTree,
  ShoppingBag, Storefront, LocalMall, RocketLaunch,
} from '@mui/icons-material';
import { adminAPI, API_BASE_URL } from '../../services/api';
import IntegrationModal from '../../components/IntegrationModal';

const Integrations = () => {
  const [activeTab, setActiveTab] = useState('platforms');
  const [platforms, setPlatforms] = useState([]);
  const [syncLogs, setSyncLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [syncing, setSyncing] = useState({});
  const [webhookModal, setWebhookModal] = useState({ isOpen: false, url: '', token: '' });

  useEffect(() => {
    if (activeTab === 'platforms') {
      fetchPlatforms();
    } else if (activeTab === 'sync-logs') {
      fetchSyncLogs();
    }
  }, [activeTab]);

  const fetchPlatforms = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getPlatforms();
      if (response.ok) {
        const data = await response.json();
        setPlatforms(data.results || data || []);
      }
    } catch (error) {
      console.error('Error fetching platforms:', error);
    }
    setLoading(false);
  };

  const fetchSyncLogs = async () => {
    setLoading(true);
    try {
      const response = await adminAPI.getSyncLogs();
      if (response.ok) {
        const data = await response.json();
        setSyncLogs(data.results || data || []);
      }
    } catch (error) {
      console.error('Error fetching sync logs:', error);
    }
    setLoading(false);
  };

  const handleSync = async (platformId, syncType) => {
    setSyncing(prev => ({ ...prev, [`${syncType}-${platformId}`]: true }));
    try {
      const response = await adminAPI.syncPlatform(platformId, { sync_type: syncType, force: true });
      if (response.ok) {
        const data = await response.json();
        if (data.message && data.message.includes('skipped')) {
          alert(`⚠️ ${syncType} sync skipped: Recently synced.`);
        } else {
          alert(`✓ ${syncType} sync initiated!`);
          fetchPlatforms();
        }
      } else {
        const error = await response.json().catch(() => ({}));
        alert(`✗ ${syncType} sync failed: ` + (error.error || error.message || 'Error occurred'));
      }
    } catch (error) {
      alert(`✗ ${syncType} sync failed: ` + error.message);
    }
    setSyncing(prev => ({ ...prev, [`${syncType}-${platformId}`]: false }));
  };

  const handleTest = async (platformId) => {
    setSyncing(prev => ({ ...prev, [`test-${platformId}`]: true }));
    try {
      const response = await adminAPI.testPlatform(platformId);
      if (response.ok) {
        const data = await response.json();
        alert(data.connected ? '✓ Integration Online' : '✗ Integration Offline');
      } else {
        alert('✗ Test failed');
      }
    } catch (error) {
      alert('✗ Test error: ' + error.message);
    }
    setSyncing(prev => ({ ...prev, [`test-${platformId}`]: false }));
  };

  const handleDelete = async (platformId) => {
    if (!window.confirm('Delete this store integration? All connected data will remain, but sync will stop.')) return;
    try {
      await adminAPI.deletePlatform(platformId);
      fetchPlatforms();
    } catch (error) {
      alert('✗ Delete failed');
    }
  };

  const handleGenerateWebhook = async (platformId) => {
    try {
      const response = await adminAPI.generateWebhook(platformId);
      if (response.ok) {
        const data = await response.json();
        setWebhookModal({ isOpen: true, url: data.webhook_url, token: data.webhook_token });
        fetchPlatforms();
      }
    } catch (e) {
      alert('Error generating webhook');
    }
  };

  const handleViewWebhook = (platform) => {
    const token = platform.platform_settings?.webhook_token;
    if (!token) {
      // No webhook generated yet — ask user if they want to generate one
      if (window.confirm('No webhook exists for this store yet. Generate one now?')) {
        handleGenerateWebhook(platform.id);
      }
      return;
    }
    const webhookToken = `${platform.id}:${token}`;
    // Always use the backend API domain directly — never derive from frontend hostname
    const backendBase = API_BASE_URL.replace(/\/api\/?$/, '');
    const webhookUrl = `${backendBase}/api/v1/integrations/webhook/${webhookToken}/`;
    setWebhookModal({ isOpen: true, url: webhookUrl, token: webhookToken });
  };

  const getPlatformIcon = (type) => {
    switch(type) {
      case 'woocommerce': return <ShoppingBag sx={{ fontSize: 40, color: '#96588A' }} />;
      case 'shopify': return <Storefront sx={{ fontSize: 40, color: '#95BF47' }} />;
      default: return <Public sx={{ fontSize: 40, color: '#6366F1' }} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Eco-System Integrations</h1>
          <p className="text-gray-500 mt-1">Connect your digital stores for automated inventory and order synchronization</p>
        </div>
        <button
          onClick={() => { setSelectedPlatform(null); setShowModal(true); }}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-200"
        >
          <Add /> Add New Integration
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 p-1 bg-white/80 border border-gray-100 rounded-2xl w-fit mb-8 shadow-sm">
        <button
          onClick={() => setActiveTab('platforms')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'platforms' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <Store sx={{ fontSize: 18 }} /> Active Stores
        </button>
        <button
          onClick={() => setActiveTab('sync-logs')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeTab === 'sync-logs' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <History sx={{ fontSize: 18 }} /> Sync Logs
        </button>
      </div>

      {activeTab === 'platforms' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {platforms.length === 0 && !loading && (
            <div className="col-span-full bg-white border border-dashed border-gray-300 rounded-3xl p-20 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full mb-4">
                <RocketLaunch sx={{ fontSize: 32 }} />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Get Started with Integrations</h3>
              <p className="text-gray-500 max-w-sm mx-auto mt-2">Connect your WooCommerce or Shopify platform to start syncing orders and products.</p>
            </div>
          )}
          
          {platforms.map((platform) => (
            <div key={platform.id} className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group">
              {/* Background Decoration */}
              <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-indigo-50 rounded-full opacity-50 group-hover:scale-150 transition-transform" />
              
              <div className="flex items-start justify-between relative z-10 mb-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gray-50 rounded-2xl">
                    {getPlatformIcon(platform.platform_type)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{platform.store_name}</h3>
                    <div className="flex items-center gap-1.5 py-0.5 px-2 bg-green-50 text-green-700 rounded-lg text-[10px] font-bold uppercase tracking-wider w-fit mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      {platform.is_active ? 'Online' : 'Offline'}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => { setSelectedPlatform(platform); setShowModal(true); }} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                    <Edit sx={{ fontSize: 18 }} />
                  </button>
                  <button onClick={() => handleDelete(platform.id)} className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                    <Delete sx={{ fontSize: 18 }} />
                  </button>
                </div>
              </div>

              <div className="space-y-3.5 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400 font-medium">Domain</span>
                  <span className="text-gray-700 font-semibold max-w-[150px] truncate">{platform.store_url.replace('https://', '')}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400 font-medium">Platform</span>
                  <span className="text-gray-700 font-bold capitalize">{platform.platform_type}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400 font-medium">Last Sync</span>
                  <span className="text-gray-700 font-semibold">
                    {platform.last_sync_at ? new Date(platform.last_sync_at).toLocaleDateString() : 'Pending'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-3 gap-2 py-4 border-t border-gray-50">
                <button 
                  onClick={() => handleSync(platform.id, 'products')} 
                  disabled={syncing[`products-${platform.id}`]}
                  className="flex flex-col items-center gap-1 p-2.5 rounded-xl hover:bg-indigo-50 text-indigo-600 transition-colors disabled:opacity-30"
                >
                  <LocalMall sx={{ fontSize: 20 }} className={syncing[`products-${platform.id}`] ? 'animate-spin' : ''} />
                  <span className="text-[10px] font-bold">Products</span>
                </button>
                <button 
                  onClick={() => handleSync(platform.id, 'customers')} 
                  disabled={syncing[`customers-${platform.id}`]}
                  className="flex flex-col items-center gap-1 p-2.5 rounded-xl hover:bg-emerald-50 text-emerald-600 transition-colors disabled:opacity-30"
                >
                  <AccountTree sx={{ fontSize: 20 }} className={syncing[`customers-${platform.id}`] ? 'animate-spin' : ''} />
                  <span className="text-[10px] font-bold">Flows</span>
                </button>
                <button 
                  onClick={() => handleSync(platform.id, 'orders')} 
                  disabled={syncing[`orders-${platform.id}`]}
                  className="flex flex-col items-center gap-1 p-2.5 rounded-xl hover:bg-orange-50 text-orange-600 transition-colors disabled:opacity-30"
                >
                  <ShoppingBag sx={{ fontSize: 20 }} className={syncing[`orders-${platform.id}`] ? 'animate-spin' : ''} />
                  <span className="text-[10px] font-bold">Orders</span>
                </button>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleTest(platform.id)}
                  disabled={syncing[`test-${platform.id}`]}
                  className="flex-1 py-3 text-xs font-bold border border-gray-200 text-gray-500 rounded-xl hover:border-indigo-600 hover:text-indigo-600 transition-all flex items-center justify-center gap-2"
                >
                  <Refresh sx={{ fontSize: 16 }} className={syncing[`test-${platform.id}`] ? 'animate-spin' : ''} /> Connection Test
                </button>
                <button
                  onClick={() => handleViewWebhook(platform)}
                  className="flex-1 py-3 text-xs font-bold bg-gray-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all flex items-center justify-center gap-2"
                >
                  <Visibility sx={{ fontSize: 16 }} /> Webhooks
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Sync Logs Redesign */
        <div className="bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-50 flex items-center justify-between">
            <h2 className="text-xl font-bold font-gray-900">Synchronization History</h2>
            <button onClick={fetchSyncLogs} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
              <Refresh sx={{ fontSize: 20 }} />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50">
                  <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest">Platform / Task</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest">Type</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest">Efficiency</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest text-right">Execution Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {syncLogs.length === 0 && !loading && (
                  <tr>
                    <td colSpan="5" className="px-6 py-20 text-center text-gray-400">No synchronization records found yet</td>
                  </tr>
                )}
                {syncLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-900">{log.platform_name || 'System Auto'}</span>
                        <span className="text-[10px] text-gray-400 font-mono tracking-tight">{String(log.id).slice(0, 8)}-NODE</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="capitalize flex items-center gap-2 text-sm font-medium text-gray-600">
                        {log.sync_type === 'products' ? <LocalMall sx={{ fontSize: 14 }} /> : <ShoppingBag sx={{ fontSize: 14 }} />}
                        {log.sync_type}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        log.status === 'success' ? 'bg-emerald-50 text-emerald-700' : 
                        log.status === 'failed' ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-blue-700'
                      }`}>
                        {log.status === 'success' ? <CheckCircle sx={{ fontSize: 12 }} /> : <Warning sx={{ fontSize: 12 }} />}
                        {log.status}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-900">{log.records_synced} synced</span>
                        <div className="w-24 h-1 bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-indigo-500" style={{ width: `${Math.min(100, (log.records_synced / 100) * 100)}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-semibold text-gray-700">
                          {new Date(log.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="text-[10px] text-gray-400">{new Date(log.started_at).toLocaleDateString()}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals remain structurally the same but with enhanced UI */}
      <IntegrationModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setSelectedPlatform(null); }}
        platform={selectedPlatform}
        onSave={() => { fetchPlatforms(); setShowModal(false); setSelectedPlatform(null); }}
      />

      {loading && (
        <div className="fixed inset-0 bg-white/20 backdrop-blur-sm flex items-center justify-center z-[100]">
          <div className="bg-white p-8 rounded-3xl shadow-2xl border border-gray-100 flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-indigo-100 border-t-indigo-600"></div>
            <p className="mt-4 text-gray-900 font-bold">Synchronizing Platform Data...</p>
          </div>
        </div>
      )}

      {webhookModal.isOpen && (
        <div className="fixed inset-0 bg-indigo-900/40 backdrop-blur-md flex items-center justify-center z-[110] p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden border border-indigo-100">
            <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg">
                  <SyncAlt />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-gray-900">Live Webhook Engine</h3>
                  <p className="text-xs text-gray-500 font-medium">Automatic order capture synchronization</p>
                </div>
              </div>
              <button onClick={() => setWebhookModal({ isOpen: false, url: '', token: '' })} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                <Visibility sx={{ fontSize: 20 }} className="rotate-45" />
              </button>
            </div>
            
            <div className="p-8">
              <div className="mb-8 p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl flex gap-4">
                <div className="text-indigo-600"><Settings /></div>
                <p className="text-xs text-indigo-900 leading-relaxed">
                  Connect your external store hub to Nursery Nisarga. Paste the URL below into your platform's <strong>"Webhooks"</strong> section to bridge order events in real-time.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Endpoint URL</label>
                  <div className="flex gap-2">
                    <input readOnly value={webhookModal.url} className="flex-1 p-4 bg-gray-50 border border-gray-100 rounded-2xl text-xs font-mono text-gray-600 focus:outline-none" />
                    <button 
                      onClick={() => { navigator.clipboard.writeText(webhookModal.url); alert('URL Copied'); }}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-4 rounded-2xl transition-all"
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Security Token</label>
                  <div className="flex gap-2">
                    <input readOnly value={webhookModal.token} className="flex-1 p-4 bg-gray-50 border border-gray-100 rounded-2xl text-[10px] font-mono text-gray-400 focus:outline-none" />
                    <button 
                      onClick={() => { navigator.clipboard.writeText(webhookModal.token); alert('Token Copied'); }}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold p-4 rounded-2xl transition-all"
                    >
                      Ref
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="px-8 py-6 bg-gray-50/50 flex justify-end">
              <button
                onClick={() => setWebhookModal({ isOpen: false, url: '', token: '' })}
                className="bg-gray-900 hover:bg-black text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-lg"
              >
                Finished
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Integrations;
