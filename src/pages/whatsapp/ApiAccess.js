import React, { useState, useEffect } from 'react';
import {
  Webhook, Key, Assignment, CheckCircle, ErrorOutline,
  ContentCopy, Refresh, PhoneAndroid, Api, Timeline
} from '@mui/icons-material';
import api, { API_BASE_URL } from '../../services/api';

const WEBHOOK_URL = `${API_BASE_URL}/whatsapp-marketing/webhook/`;

export default function ApiAccessPage() {
  const [settings, setSettings] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [activeTab, setActiveTab] = useState('config'); // config | logs
  
  const [formData, setFormData] = useState({
    phone_number_id: '',
    business_account_id: '',
    access_token: '',
    webhook_verify_token: '',
    api_version: 'v18.0',
    is_active: true
  });

  const [testResult, setTestResult] = useState(null);

  // Webhook URL is always the known backend endpoint
  const webhookUrl = WEBHOOK_URL;

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    if (activeTab === 'logs') {
      fetchLogs();
    }
  }, [activeTab]);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/whatsapp-marketing/settings/');
      const data = response.results || (Array.isArray(response) ? response : []);
      if (data.length > 0) {
        setSettings(data[0]);
        setFormData({
          phone_number_id: data[0].phone_number_id || '',
          business_account_id: data[0].business_account_id || '',
          access_token: data[0].access_token || '',
          webhook_verify_token: data[0].webhook_verify_token || '',
          api_version: data[0].api_version || 'v18.0',
          is_active: data[0].is_active
        });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await api.get('/whatsapp-marketing/api-logs/?page_size=50');
      setLogs(response.results || []);
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setTestResult(null);
    try {
      if (settings && settings.id) {
        const res = await api.put(`/whatsapp-marketing/settings/${settings.id}/`, formData);
        setSettings(res);
        alert('Settings updated successfully!');
      } else {
        const res = await api.post('/whatsapp-marketing/settings/', formData);
        setSettings(res);
        alert('Settings created successfully!');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    if (!formData.access_token || !formData.business_account_id) {
      setTestResult({ status: 'error', message: 'Please provide Business Account ID and Access Token to test.' });
      return;
    }
    
    setTesting(true);
    setTestResult(null);
    try {
      const result = await api.post('/whatsapp-marketing/settings/test_connection/', {
        access_token: formData.access_token,
        business_account_id: formData.business_account_id
      });
      setTestResult(result);
    } catch (error) {
      console.error('Test connection error:', error);
      setTestResult({
        status: 'error',
        message: error.message || 'Connection failed. Please check your credentials.'
      });
    } finally {
      setTesting(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard');
  };

  const generateVerifyToken = () => {
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    setFormData({ ...formData, webhook_verify_token: token });
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <Api className="text-blue-600" style={{ fontSize: 22 }} />
            WhatsApp API Access
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">Configure your Meta Cloud API connection and webhooks</p>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 md:p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          
          {/* Tabs */}
          <div className="flex bg-white rounded-xl shadow-sm border border-gray-100 p-1 mb-6 inline-flex">
            <button
              onClick={() => setActiveTab('config')}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'config' ? 'bg-blue-50 text-blue-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <Key style={{ fontSize: 18 }} /> Configuration
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'logs' ? 'bg-blue-50 text-blue-700' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <Timeline style={{ fontSize: 18 }} /> API Logs
            </button>
          </div>

          {activeTab === 'config' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main settings form */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                    <h2 className="text-sm font-black text-gray-800 uppercase tracking-wider">Meta API Credentials</h2>
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${formData.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {formData.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                  
                  <form onSubmit={handleSave} className="p-6 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Phone Number ID *</label>
                        <input
                          type="text"
                          value={formData.phone_number_id}
                          onChange={(e) => setFormData({...formData, phone_number_id: e.target.value})}
                          required
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="e.g., 123456789012345"
                        />
                        <p className="text-[10px] text-gray-400 mt-1">From Meta App Dashboard &gt; WhatsApp &gt; Getting Started</p>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Business Account ID *</label>
                        <input
                          type="text"
                          value={formData.business_account_id}
                          onChange={(e) => setFormData({...formData, business_account_id: e.target.value})}
                          required
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="e.g., 123456789012345"
                        />
                         <p className="text-[10px] text-gray-400 mt-1">Found next to Phone Number ID</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Permanent Access Token *</label>
                      <textarea
                        value={formData.access_token}
                        onChange={(e) => setFormData({...formData, access_token: e.target.value})}
                        required
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                        placeholder="EAABw..."
                      />
                      <p className="text-[10px] text-gray-400 mt-1">Generate an admin system user token in Meta Business Settings</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                       <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">API Version</label>
                        <input
                          type="text"
                          value={formData.api_version}
                          onChange={(e) => setFormData({...formData, api_version: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      
                      <div className="flex items-center justify-between mt-6">
                        <div>
                          <p className="text-sm font-bold text-gray-700">Service Status</p>
                          <p className="text-[10px] text-gray-400">Enable/disable all API traffic</p>
                        </div>
                        <button type="button" onClick={() => setFormData(f => ({...f, is_active: !f.is_active}))}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${formData.is_active ? 'bg-blue-600' : 'bg-gray-300'}`}>
                          <span className={`${formData.is_active ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition`}/>
                        </button>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex gap-3">
                      <button
                        type="button"
                        onClick={handleTestConnection}
                        disabled={testing || !formData.access_token}
                        className="px-5 py-2.5 bg-gray-100 text-gray-700 font-bold text-sm rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center gap-2"
                      >
                         {testing ? <Refresh className="animate-spin" style={{ fontSize: 16 }} /> : <Api style={{ fontSize: 16 }} />}
                         Test Connection
                      </button>
                      
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/20 disabled:opacity-50 ml-auto"
                      >
                        {loading ? 'Saving...' : 'Save Configuration'}
                      </button>
                    </div>

                    {testResult && (
                      <div className={`mt-4 p-4 rounded-xl border flex items-start gap-3 ${testResult.status === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                         {testResult.status === 'success' ? <CheckCircle style={{ fontSize: 20 }} /> : <ErrorOutline style={{ fontSize: 20 }} />}
                         <div>
                           <p className="text-sm font-bold mb-0.5">{testResult.status === 'success' ? 'Connection Successful' : 'Connection Failed'}</p>
                           <p className="text-xs">{testResult.message}</p>
                         </div>
                      </div>
                    )}
                  </form>
                </div>
              </div>

              {/* Webhook Settings Sidebar */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                   <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
                     <Webhook className="text-purple-500" style={{ fontSize: 20 }}/>
                     <h2 className="text-sm font-black text-gray-800 uppercase tracking-wider">Webhook Setup</h2>
                   </div>
                   
                   <div className="p-5 space-y-5">
                      <p className="text-xs text-gray-500 leading-relaxed">
                        To receive incoming messages and delivery statuses, configure these details in your Meta App Dashboard under <strong>WhatsApp &gt; Configuration</strong>.
                      </p>
                      
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Callback URL</label>
                        <div className="flex bg-gray-50 border border-gray-200 rounded-lg overflow-hidden">
                          <input readOnly value={webhookUrl} className="flex-1 bg-transparent px-3 py-2 text-xs text-gray-700 outline-none min-w-0 font-mono" />
                          <button onClick={() => copyToClipboard(webhookUrl)} className="px-3 bg-gray-100 border-l border-gray-200 hover:bg-gray-200 text-gray-600 transition-colors">
                            <ContentCopy style={{ fontSize: 14 }} />
                          </button>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Verify Token</label>
                          <button onClick={generateVerifyToken} className="text-[10px] text-blue-600 font-bold hover:underline">Generate Random</button>
                        </div>
                        <div className="flex border border-gray-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-purple-500">
                          <input 
                            value={formData.webhook_verify_token}
                            onChange={(e) => setFormData({...formData, webhook_verify_token: e.target.value})}
                            placeholder="Enter a secure token..."
                            className="flex-1 px-3 py-2 text-xs outline-none min-w-0" 
                          />
                          <button onClick={() => copyToClipboard(formData.webhook_verify_token)} className="px-3 bg-gray-50 border-l border-gray-200 hover:bg-gray-100 text-gray-600 transition-colors">
                            <ContentCopy style={{ fontSize: 14 }} />
                          </button>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">Remember to Save Configuration after updating this token.</p>
                      </div>

                      <div className="bg-purple-50 p-3 rounded-xl border border-purple-100">
                        <p className="text-[10px] text-purple-800 font-bold uppercase tracking-wider mb-1">Required Subscriptions</p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                           {['messages', 'message_deliveries', 'message_template_status_update'].map(sc => (
                             <span key={sc} className="px-1.5 py-0.5 bg-white border border-purple-200 rounded text-[9px] font-mono text-purple-700">{sc}</span>
                           ))}
                        </div>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
               <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                 <h2 className="text-sm font-black text-gray-800 uppercase tracking-wider">Recent API Traffic</h2>
                 <button onClick={fetchLogs} className="text-gray-500 hover:text-blue-600 p-1 rounded-full transition-colors" title="Refresh Logs">
                   <Refresh style={{ fontSize: 18 }} />
                 </button>
               </div>
               
               <div className="overflow-x-auto">
                 {logs.length === 0 ? (
                   <div className="p-12 text-center text-gray-400">
                     <Timeline style={{ fontSize: 40 }} className="mb-3 opacity-50" />
                     <p>No API logs recorded yet.</p>
                   </div>
                 ) : (
                   <table className="w-full text-left border-collapse min-w-[800px]">
                     <thead>
                       <tr className="bg-gray-50/80 border-b border-gray-100">
                         <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Status</th>
                         <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Time</th>
                         <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Method & Endpoint</th>
                         <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Duration</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                       {logs.map((log) => {
                         const isError = log.status_code >= 400;
                         return (
                           <tr key={log.id} className="hover:bg-gray-50 transition-colors group cursor-pointer">
                             <td className="px-6 py-3">
                               <span className={`px-2 py-1 rounded text-[10px] font-bold font-mono ${isError ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                 {log.status_code}
                               </span>
                             </td>
                             <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-500">
                               {new Date(log.created_at).toLocaleString()}
                             </td>
                             <td className="px-6 py-3">
                               <div className="flex items-center gap-2">
                                 <span className={`text-[10px] font-bold ${log.method === 'POST' ? 'text-blue-600' : 'text-purple-600'}`}>{log.method}</span>
                                 <span className="text-xs text-gray-800 font-mono truncate max-w-sm" title={log.endpoint}>{log.endpoint}</span>
                               </div>
                             </td>
                             <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-500">
                               {log.execution_time ? `${(log.execution_time).toFixed(2)}s` : '-'}
                             </td>
                           </tr>
                         );
                       })}
                     </tbody>
                   </table>
                 )}
               </div>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
}
