import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
    Settings, 
    Email, 
    Send, 
    CheckCircle, 
    HealthAndSafety, 
    Description, 
    Language, 
    Security, 
    Palette, 
    Payments, 
    PowerSettingsNew, 
    Refresh,
    Dns,
    Memory,
    Storage,
    Vibration,
    Terminal,
    AdminPanelSettings
} from '@mui/icons-material';
import { superAdminAPI, settingsAPI, API_BASE_URL } from '../../services/api';

const SuperAdminSettings = () => {
  const [settings, setSettings] = useState({
    site_name: '',
    site_url: '',
    smtp_host: '',
    smtp_port: 587,
    smtp_username: '',
    smtp_password: '',
    smtp_use_tls: true,
    from_email: '',
    from_name: '',
    otp_enabled: true,
    otp_expiry_minutes: 10,
    otp_length: 6,
    admin_notifications_enabled: true,
    welcome_email_enabled: true,
    razorpay_enabled: false,
    razorpay_key_id: '',
    razorpay_key_secret: '',
    stripe_enabled: false,
    stripe_publishable_key: '',
    stripe_secret_key: '',
    stripe_webhook_secret: '',
    theme_primary_color: '#6366F1',
    theme_secondary_color: '#8B5CF6',
    theme_sidebar_bg: '#0F172A',
    theme_sidebar_text: '#F8FAFC'
  });
  
  const [emailForm, setEmailForm] = useState({
    subject: '',
    message: ''
  });
  
  const [admins, setAdmins] = useState([]);
  const [selectedAdmins, setSelectedAdmins] = useState([]);
  const [systemHealth, setSystemHealth] = useState(null);
  const [systemLogs, setSystemLogs] = useState([]);
  const [testEmail, setTestEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('general');

  useEffect(() => {
    fetchSettings();
    fetchAdmins();
    fetchSystemHealth();
    fetchSystemLogs();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await settingsAPI.getSettings();
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setSettings(data[0]);
        } else if (data.id) {
          setSettings(data);
        }
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  const fetchAdmins = async () => {
    try {
      const response = await superAdminAPI.getAdmins();
      if (response.ok) {
        const data = await response.json();
        setAdmins(data.results || data || []);
      }
    } catch (error) {
      console.error('Failed to fetch admins:', error);
    }
  };

  const fetchSystemHealth = async () => {
    try {
      const response = await superAdminAPI.getSystemHealth();
      if (response.ok) {
        const data = await response.json();
        setSystemHealth(data);
      }
    } catch (error) {
      console.error('Failed to fetch system health:', error);
    }
  };

  const fetchSystemLogs = async () => {
    try {
      const response = await superAdminAPI.getSystemLogs();
      if (response.ok) {
        const data = await response.json();
        setSystemLogs(data.slice(0, 30));
      }
    } catch (error) {
      console.error('Failed to fetch system logs:', error);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const settingsId = settings.id || 1;
      const response = await settingsAPI.updateSettings(settingsId, settings);
      if (response.ok) {
        toast.success('Core configuration synchronized successfully');
        fetchSettings();
      } else {
        toast.error('Synchronization failed');
      }
    } catch (error) {
      toast.error('Network protocol error');
    } finally {
      setLoading(false);
    }
  };

  const handleTestEmail = async () => {
    if (!testEmail) {
      toast.error('Test recipient required');
      return;
    }
    setLoading(true);
    try {
      const response = await settingsAPI.testEmail({ test_email: testEmail });
      if (response.ok) {
        toast.success('Test transmission successful');
      } else {
        toast.error('Transmission failed');
      }
    } catch (error) {
      toast.error('SMTP Protocol error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendAdminEmail = async (e) => {
    e.preventDefault();
    if (selectedAdmins.length === 0) {
      toast.error('Selection required');
      return;
    }
    setLoading(true);
    try {
      const response = await settingsAPI.sendEmailToAdmins({
        admin_emails: selectedAdmins,
        subject: emailForm.subject,
        message: emailForm.message
      });
      if (response.ok) {
        toast.success('Broadcast transmission initiated');
        setEmailForm({ subject: '', message: '' });
        setSelectedAdmins([]);
      } else {
        toast.error('Broadcast failed');
      }
    } catch (error) {
      toast.error('Network error during broadcast');
    } finally {
      setLoading(false);
    }
  };

  const toggleAdminSelection = (email) => {
    setSelectedAdmins(prev => 
      prev.includes(email) 
        ? prev.filter(e => e !== email)
        : [...prev, email]
    );
  };

  const selectAllAdmins = () => {
    if (selectedAdmins.length === admins.length) {
      setSelectedAdmins([]);
    } else {
      setSelectedAdmins(admins.map(admin => admin.user.email));
    }
  };

  const sections = [
    { id: 'general', label: 'Identity', icon: <Language /> },
    { id: 'infrastructure', label: 'Infra', icon: <Dns /> },
    { id: 'financial', label: 'Finance', icon: <Payments /> },
    { id: 'neural', label: 'Neural', icon: <Palette /> },
    { id: 'system', label: 'Vitality', icon: <HealthAndSafety /> },
    { id: 'broadcast', label: 'Relay', icon: <Send /> },
    { id: 'logs', label: 'Terminal', icon: <Terminal /> }
  ];

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden bg-[#F8FAFC]">
      {/* Configuration Sidebar */}
      <div className="w-full lg:w-72 bg-white border-r border-slate-100 flex flex-col shrink-0">
        <div className="p-8 border-b border-slate-50">
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg">
                <Settings sx={{ fontSize: 20 }} />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase">Architect</h2>
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Core Orchestration</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-4 space-y-1 custom-scrollbar-thin">
          {sections.map(section => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all font-black text-xs uppercase tracking-widest ${
                activeSection === section.id 
                  ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100/50' 
                  : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {React.cloneElement(section.icon, { sx: { fontSize: 18 } })}
              {section.label}
              {activeSection === section.id && <div className="ml-auto w-1.5 h-1.5 bg-indigo-600 rounded-full"></div>}
            </button>
          ))}
        </nav>
        <div className="p-6 bg-slate-50/50 border-t border-slate-100">
           <div className="flex items-center gap-3 p-3 bg-white rounded-2xl border border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-600">
                  <CheckCircle sx={{ fontSize: 16 }} />
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Status</p>
                <p className="text-[10px] font-black text-slate-900 uppercase tracking-tight">Sync Active</p>
              </div>
           </div>
        </div>
      </div>

      {/* Configuration Workbench */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-4xl mx-auto pb-20">
          
          {/* Section: General Identity */}
          {activeSection === 'general' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="mb-10">
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Platform Identity</h3>
                 <p className="text-slate-500 text-sm font-medium mt-1">Configure global branding and accessibility parameters.</p>
               </div>
               
               <form onSubmit={handleSaveSettings} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600 opacity-[0.02] rounded-full translate-x-16 -translate-y-16 group-hover:scale-110 transition-transform"></div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-1">Global Site Name</label>
                        <input
                          type="text"
                          value={settings.site_name}
                          onChange={(e) => setSettings({...settings, site_name: e.target.value})}
                          className="w-full h-14 px-6 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none"
                        />
                      </div>
                      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-1">Infrastructure URL</label>
                        <input
                          type="url"
                          value={settings.site_url}
                          onChange={(e) => setSettings({...settings, site_url: e.target.value})}
                          className="w-full h-14 px-6 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold lowercase outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-[0.05] rounded-full translate-x-16 -translate-y-16"></div>
                        <h4 className="text-white text-sm font-black uppercase tracking-widest mb-8 flex items-center gap-2">
                           <Security sx={{ fontSize: 18 }} className="text-indigo-400" />
                           Security Protocol
                        </h4>
                        <div className="space-y-4">
                          <label className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors cursor-pointer group">
                             <div className="flex items-center gap-3">
                                <Vibration sx={{ fontSize: 20 }} className="text-indigo-400" />
                                <span className="text-[11px] font-black text-white uppercase tracking-wider">Multi-Factor OTP</span>
                             </div>
                             <input
                                type="checkbox"
                                checked={settings.otp_enabled}
                                onChange={(e) => setSettings({...settings, otp_enabled: e.target.checked})}
                                className="w-5 h-5 rounded-lg border-2 border-white/20 bg-transparent text-indigo-600 focus:ring-0 outline-none"
                             />
                          </label>
                          <label className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors cursor-pointer group">
                             <div className="flex items-center gap-3">
                                <Email sx={{ fontSize: 20 }} className="text-indigo-400" />
                                <span className="text-[11px] font-black text-white uppercase tracking-wider">Admin Notifications</span>
                             </div>
                             <input
                                type="checkbox"
                                checked={settings.admin_notifications_enabled}
                                onChange={(e) => setSettings({...settings, admin_notifications_enabled: e.target.checked})}
                                className="w-5 h-5 rounded-lg border-2 border-white/20 bg-transparent text-indigo-600 focus:ring-0 outline-none"
                             />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-indigo-600 hover:bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-100 flex items-center gap-3"
                    >
                      {loading ? <Refresh className="animate-spin" /> : <CheckCircle />}
                      Deploy Changes
                    </button>
                  </div>
               </form>
            </div>
          )}

          {/* Section: Infrastructure / SMTP */}
          {activeSection === 'infrastructure' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="mb-10">
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Neural Transmission</h3>
                 <p className="text-slate-500 text-sm font-medium mt-1">Orchestrate SMTP relay and global email protocols.</p>
               </div>
               
               <form onSubmit={handleSaveSettings} className="space-y-8">
                  <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden relative group">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
                      <div className="col-span-1">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">SMTP Gateway Host</label>
                        <input
                          type="text"
                          value={settings.smtp_host}
                          onChange={(e) => setSettings({...settings, smtp_host: e.target.value})}
                          className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none"
                          placeholder="smtp.neural-relay.io"
                        />
                      </div>
                      <div className="col-span-1 grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Port</label>
                          <input
                            type="number"
                            value={settings.smtp_port}
                            onChange={(e) => setSettings({...settings, smtp_port: parseInt(e.target.value)})}
                            className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-black outline-none"
                          />
                        </div>
                        <div className="flex flex-col justify-end">
                           <label className="flex items-center gap-3 h-12 px-4 bg-slate-50 rounded-xl border border-slate-100 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={settings.smtp_use_tls}
                                onChange={(e) => setSettings({...settings, smtp_use_tls: e.target.checked})}
                                className="w-4 h-4 rounded text-indigo-600 focus:ring-0"
                              />
                              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">TLS 1.3</span>
                           </label>
                        </div>
                      </div>
                      <div className="col-span-1">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Auth Username</label>
                        <input
                          type="text"
                          value={settings.smtp_username}
                          onChange={(e) => setSettings({...settings, smtp_username: e.target.value})}
                          className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none"
                        />
                      </div>
                      <div className="col-span-1">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Secret Key</label>
                        <input
                          type="password"
                          value={settings.smtp_password}
                          onChange={(e) => setSettings({...settings, smtp_password: e.target.value})}
                          className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none"
                        />
                      </div>
                      <div className="col-span-1">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Global From Address</label>
                        <input
                          type="email"
                          value={settings.from_email}
                          onChange={(e) => setSettings({...settings, from_email: e.target.value})}
                          className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none"
                        />
                      </div>
                      <div className="col-span-1">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Operator Display Name</label>
                        <input
                          type="text"
                          value={settings.from_name}
                          onChange={(e) => setSettings({...settings, from_name: e.target.value})}
                          className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none uppercase tracking-tight"
                        />
                      </div>
                    </div>

                    <div className="mt-10 pt-8 border-t border-slate-50 flex flex-col md:flex-row items-end gap-6 bg-slate-50/50 -mx-10 px-10 pb-10">
                       <div className="flex-1">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Diagnostic Transmission</label>
                          <input
                            type="email"
                            value={testEmail}
                            onChange={(e) => setTestEmail(e.target.value)}
                            className="w-full h-12 px-5 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-600"
                            placeholder="recipient@neural.net"
                          />
                       </div>
                       <button
                          type="button"
                          onClick={handleTestEmail}
                          disabled={loading}
                          className="h-12 px-8 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg flex items-center gap-3 whitespace-nowrap"
                        >
                          <Send sx={{ fontSize: 16 }} />
                          Initiate Test Relay
                       </button>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-indigo-600 hover:bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg flex items-center gap-3"
                    >
                      {loading ? <Refresh className="animate-spin" /> : <CheckCircle />}
                      Authorize Infra Sync
                    </button>
                  </div>
               </form>
            </div>
          )}

          {/* Section: Financial Gateways */}
          {activeSection === 'financial' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="mb-10">
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Economic Conduit</h3>
                 <p className="text-slate-500 text-sm font-medium mt-1">Synchronize global payment clearing houses and merchant keys.</p>
               </div>
               
               <form onSubmit={handleSaveSettings} className="space-y-10">
                  {/* Razorpay Cluster */}
                  <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden group">
                    <div className="px-10 py-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-[#3B82F6]/10 rounded-xl flex items-center justify-center text-[#3B82F6]">
                             <Payments sx={{ fontSize: 24 }} />
                          </div>
                          <div>
                            <h4 className="text-base font-black text-slate-900 uppercase tracking-tight">Razorpay Protocol</h4>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">API v2.0</p>
                          </div>
                       </div>
                       <label className="flex items-center gap-3 cursor-pointer">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Enabled</span>
                          <input
                            type="checkbox"
                            checked={settings.razorpay_enabled}
                            onChange={(e) => setSettings({...settings, razorpay_enabled: e.target.checked})}
                            className="w-10 h-5 bg-slate-200 checked:bg-indigo-600 rounded-full appearance-none transition-colors relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:w-3 after:h-3 after:rounded-full checked:after:translate-x-5 after:transition-transform"
                          />
                       </label>
                    </div>
                    {settings.razorpay_enabled && (
                      <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-top-2">
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Key Identity</label>
                          <input
                            type="text"
                            value={settings.razorpay_key_id}
                            onChange={(e) => setSettings({...settings, razorpay_key_id: e.target.value})}
                            className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none"
                            placeholder="rzp_test_hub_654..."
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Gateway Secret</label>
                          <input
                            type="password"
                            value={settings.razorpay_key_secret}
                            onChange={(e) => setSettings({...settings, razorpay_key_secret: e.target.value})}
                            className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Stripe Cluster */}
                  <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden group">
                    <div className="px-10 py-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-[#635BFF]/10 rounded-xl flex items-center justify-center text-[#635BFF]">
                             <Dns sx={{ fontSize: 24 }} />
                          </div>
                          <div>
                            <h4 className="text-base font-black text-slate-900 uppercase tracking-tight">Stripe Connect</h4>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Webhooks Ready</p>
                          </div>
                       </div>
                       <label className="flex items-center gap-3 cursor-pointer">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Enabled</span>
                          <input
                            type="checkbox"
                            checked={settings.stripe_enabled}
                            onChange={(e) => setSettings({...settings, stripe_enabled: e.target.checked})}
                            className="w-10 h-5 bg-slate-200 checked:bg-indigo-600 rounded-full appearance-none transition-colors relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:w-3 after:h-3 after:rounded-full checked:after:translate-x-5 after:transition-transform"
                          />
                       </label>
                    </div>
                    {settings.stripe_enabled && (
                      <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-top-2">
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Publishable Node</label>
                          <input
                            type="text"
                            value={settings.stripe_publishable_key}
                            onChange={(e) => setSettings({...settings, stripe_publishable_key: e.target.value})}
                            className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none"
                            placeholder="pk_test_node_789..."
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Private Signature</label>
                          <input
                            type="password"
                            value={settings.stripe_secret_key}
                            onChange={(e) => setSettings({...settings, stripe_secret_key: e.target.value})}
                            className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none"
                          />
                        </div>
                        <div className="col-span-1 md:col-span-2">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Webhook Secret (Optional)</label>
                          <input
                            type="password"
                            value={settings.stripe_webhook_secret}
                            onChange={(e) => setSettings({...settings, stripe_webhook_secret: e.target.value})}
                            className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-indigo-600 hover:bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg flex items-center gap-3"
                    >
                      {loading ? <Refresh className="animate-spin" /> : <CheckCircle />}
                      Seal Economic Cluster
                    </button>
                  </div>
               </form>
            </div>
          )}

          {/* Section: Neural Visuals / Theme */}
          {activeSection === 'neural' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="mb-10">
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Neural Aesthetic</h3>
                 <p className="text-slate-500 text-sm font-medium mt-1">Calibrate global chromatic tokens and navigation visuals.</p>
               </div>
               
               <form onSubmit={handleSaveSettings} className="space-y-10">
                  <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      {[
                        { id: 'theme_primary_color', label: 'Primary Chromatic', desc: 'Core CTAs & Global Focus' },
                        { id: 'theme_secondary_color', label: 'Accent Velocity', desc: 'Gradients & Highlights' },
                        { id: 'theme_sidebar_bg', label: 'Navigation Void', desc: 'Sidebar Depth' },
                        { id: 'theme_sidebar_text', label: 'Signal Contrast', desc: 'Menu Typography' }
                      ].map(color => (
                        <div key={color.id} className="relative">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-1">{color.label}</label>
                          <div className="flex gap-4">
                            <div 
                              className="w-14 h-14 rounded-2xl shadow-inner cursor-pointer relative group/picker border-2 border-slate-50"
                              style={{ backgroundColor: settings[color.id] }}
                            >
                               <input
                                  type="color"
                                  value={settings[color.id]}
                                  onChange={(e) => setSettings({...settings, [color.id]: e.target.value})}
                                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                               />
                               <div className="absolute inset-x-0 bottom-0 py-1 bg-black/20 text-white text-[8px] font-black text-center opacity-0 group-hover/picker:opacity-100 transition-opacity uppercase">Pick</div>
                            </div>
                            <div className="flex-1">
                               <input
                                  type="text"
                                  value={settings[color.id]}
                                  onChange={(e) => setSettings({...settings, [color.id]: e.target.value})}
                                  className="w-full h-14 px-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-[13px] font-black font-mono outline-none uppercase"
                               />
                               <p className="text-[9px] font-black text-slate-400 mt-2 uppercase tracking-widest italic">{color.desc}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Preview Workbench */}
                    <div className="mt-12 pt-10 border-t border-slate-100">
                       <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 text-center">Neural Simulator</h4>
                       <div className="flex justify-center gap-6 flex-wrap p-10 bg-slate-50/50 rounded-[2.5rem]">
                          <div 
                            className="px-8 py-4 rounded-2xl text-white font-black text-xs uppercase tracking-widest shadow-xl transition-transform hover:-translate-y-1"
                            style={{ backgroundColor: settings.theme_primary_color }}
                          >
                            Deploy Engine
                          </div>
                          <div 
                            className="px-8 py-4 rounded-2xl text-white font-black text-xs uppercase tracking-widest shadow-xl transition-transform hover:-translate-y-1"
                            style={{ backgroundColor: settings.theme_secondary_color }}
                          >
                            Neural Pulse
                          </div>
                          <div 
                            className="flex items-center gap-3 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-transform hover:-translate-y-1 border border-white/10"
                            style={{ 
                              backgroundColor: settings.theme_sidebar_bg,
                              color: settings.theme_sidebar_text
                            }}
                          >
                            <Dns sx={{ fontSize: 16 }} />
                            System Menu
                          </div>
                       </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-indigo-600 hover:bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg flex items-center gap-3"
                    >
                      {loading ? <Refresh className="animate-spin" /> : <CheckCircle />}
                      Burn Visual Tokens
                    </button>
                  </div>
               </form>
            </div>
          )}

          {/* Section: System Vitality */}
          {activeSection === 'system' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="mb-10 flex items-center justify-between">
                 <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">System Vitality</h3>
                    <p className="text-slate-500 text-sm font-medium mt-1">Real-time infrastructure health and resource calibration.</p>
                 </div>
                 <button 
                  onClick={fetchSystemHealth}
                  className="p-3 bg-white border border-slate-100 text-indigo-600 rounded-xl hover:rotate-180 transition-transform duration-500 shadow-sm"
                 >
                    <Refresh />
                 </button>
               </div>
               
               {systemHealth ? (
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                       <Memory sx={{ fontSize: 40 }} className="absolute -right-2 -bottom-2 text-indigo-600/5 group-hover:scale-125 transition-transform" />
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Processing Core</p>
                       <h3 className="text-3xl font-black text-slate-900">{systemHealth.cpu_usage}%</h3>
                       <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${systemHealth.cpu_usage}%` }}></div>
                       </div>
                       <p className="text-[9px] font-black text-slate-500 mt-2 uppercase tracking-tighter">Load Balancer: Active</p>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                       <Dns sx={{ fontSize: 40 }} className="absolute -right-2 -bottom-2 text-indigo-600/5 group-hover:scale-125 transition-transform" />
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Volatile Memory</p>
                       <h3 className="text-3xl font-black text-slate-900">{systemHealth.memory_usage}%</h3>
                       <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${systemHealth.memory_usage}%` }}></div>
                       </div>
                       <p className="text-[9px] font-black text-slate-500 mt-2 uppercase tracking-tighter">{systemHealth.memory_used}GB / {systemHealth.memory_total}GB Synchronized</p>
                    </div>

                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                       <Storage sx={{ fontSize: 40 }} className="absolute -right-2 -bottom-2 text-indigo-600/5 group-hover:scale-125 transition-transform" />
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cold Storage</p>
                       <h3 className="text-3xl font-black text-slate-900">{systemHealth.disk_usage}%</h3>
                       <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-900 rounded-full transition-all duration-1000" style={{ width: `${systemHealth.disk_usage}%` }}></div>
                       </div>
                       <p className="text-[9px] font-black text-slate-500 mt-2 uppercase tracking-tighter">{systemHealth.disk_used}GB / {systemHealth.disk_total}GB Allocated</p>
                    </div>

                    <div className="md:col-span-3 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm overflow-hidden">
                       <div className="p-8 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-100">
                                <CheckCircle sx={{ fontSize: 16 }} />
                             </div>
                             <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Node Integrity Directives</h4>
                          </div>
                       </div>
                       <div className="p-8 grid grid-cols-2 md:grid-cols-4 gap-8">
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Database Cluster</p>
                             <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                                <span className="text-xs font-black text-slate-700 uppercase">{systemHealth.database_status}</span>
                             </div>
                          </div>
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Hive</p>
                             <span className="text-xs font-black text-slate-700 uppercase">{systemHealth.active_users} Operators Online</span>
                          </div>
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Population</p>
                             <span className="text-xs font-black text-slate-700 uppercase">{systemHealth.total_users} Integrated Entities</span>
                          </div>
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status Code</p>
                             <span className="text-xs font-black text-indigo-600 uppercase tracking-widest italic">{systemHealth.status}</span>
                          </div>
                       </div>
                    </div>
                 </div>
               ) : (
                 <div className="py-20 text-center bg-white rounded-[3rem] border border-slate-100">
                    <Refresh className="animate-spin text-slate-100 mx-auto" sx={{ fontSize: 60 }} />
                    <p className="text-slate-400 font-bold text-sm uppercase tracking-widest mt-4">Calibrating Diagnostic Sensors...</p>
                 </div>
               )}
            </div>
          )}

          {/* Section: Broadcast Relay */}
          {activeSection === 'broadcast' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="mb-10">
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Infrastructure Relay</h3>
                 <p className="text-slate-500 text-sm font-medium mt-1">Multi-cast administrative directives to all verified clusters.</p>
               </div>
               
               <form onSubmit={handleSendAdminEmail} className="space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Admin Selection Column */}
                    <div className="lg:col-span-5 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col h-[500px]">
                       <div className="flex items-center justify-between mb-6 shrink-0">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Operator Registry</h4>
                          <button
                            type="button"
                            onClick={selectAllAdmins}
                            className="text-[9px] font-black text-indigo-600 hover:text-slate-900 transition-colors uppercase tracking-widest"
                          >
                            {selectedAdmins.length === admins.length ? 'Deselect All' : 'Select All Entities'}
                          </button>
                       </div>
                       <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar-thin space-y-2">
                          {admins.map((admin) => (
                            <label key={admin.id} className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                              selectedAdmins.includes(admin.user.email) 
                                ? 'bg-indigo-50 border-indigo-600/20' 
                                : 'bg-slate-50 border-transparent hover:bg-slate-100'
                            }`}>
                              <input
                                type="checkbox"
                                checked={selectedAdmins.includes(admin.user.email)}
                                onChange={() => toggleAdminSelection(admin.user.email)}
                                className="w-5 h-5 rounded-lg border-slate-200 text-indigo-600 focus:ring-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-black text-slate-900 uppercase tracking-tight truncate">{admin.user.first_name} {admin.user.last_name}</p>
                                <p className="text-[10px] font-black text-indigo-500 uppercase tracking-tighter truncate opacity-70 italic">{admin.company_name}</p>
                              </div>
                            </label>
                          ))}
                          {admins.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-slate-300">
                               <AdminPanelSettings sx={{ fontSize: 40 }} className="mb-2" />
                               <p className="text-xs font-bold uppercase tracking-widest">No nodes detected</p>
                            </div>
                          )}
                       </div>
                       <div className="mt-6 pt-4 border-t border-slate-100 shrink-0">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                             {selectedAdmins.length} Targets Synchronized
                          </p>
                       </div>
                    </div>

                    {/* Message Composer Column */}
                    <div className="lg:col-span-7 space-y-6">
                       <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600 opacity-[0.02] rounded-full translate-x-16 -translate-y-16"></div>
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-1">Transmission Subject</label>
                          <input
                            type="text"
                            value={emailForm.subject}
                            onChange={(e) => setEmailForm({...emailForm, subject: e.target.value})}
                            className="w-full h-14 px-6 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none"
                            placeholder="e.g. Critical Node Update Protocol"
                            required
                          />
                       </div>
                       <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex-1">
                          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-1">Directive Data</label>
                          <textarea
                            value={emailForm.message}
                            onChange={(e) => setEmailForm({...emailForm, message: e.target.value})}
                            className="w-full h-64 px-6 py-6 bg-slate-50 border-2 border-slate-50 rounded-[2rem] focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none resize-none"
                            placeholder="Inject infrastructure directive..."
                            required
                          />
                       </div>
                       <button
                          type="submit"
                          disabled={loading || selectedAdmins.length === 0}
                          className="w-full h-16 bg-slate-900 hover:bg-indigo-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-4 disabled:opacity-50"
                        >
                          <Send sx={{ fontSize: 20 }} />
                          {loading ? 'Transmitting Relay...' : 'Initiate Relay Sequence'}
                       </button>
                    </div>
                  </div>
               </form>
            </div>
          )}

          {/* Section: System Logs / Terminal */}
          {activeSection === 'logs' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="mb-10 flex items-center justify-between">
                 <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Audit Terminal</h3>
                    <p className="text-slate-500 text-sm font-medium mt-1">Granular trace of all administrative operations Across the Hive.</p>
                 </div>
                 <button 
                  onClick={fetchSystemLogs}
                  className="p-3 bg-white border border-slate-100 text-indigo-600 rounded-xl hover:rotate-180 transition-transform duration-500 shadow-sm"
                 >
                    <Refresh />
                 </button>
               </div>
               
               <div className="bg-slate-900 rounded-[2.5rem] border border-slate-800 shadow-2xl overflow-hidden">
                  <div className="px-8 py-4 bg-slate-800/50 flex items-center justify-between border-b border-slate-800">
                     <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-rose-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                        <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                     </div>
                     <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">bash — neural_terminal_v4.2</p>
                  </div>
                  <div className="p-8 max-h-[600px] overflow-y-auto custom-scrollbar-thin font-mono space-y-3">
                     {systemLogs.length > 0 ? (
                       systemLogs.map((log) => (
                         <div key={log.id} className="p-4 bg-white/5 border border-white/5 rounded-2xl hover:bg-white/10 transition-colors group">
                           <div className="flex flex-col md:flex-row justify-between md:items-center mb-2 gap-2">
                             <div className="flex items-center gap-3">
                                <span className="text-xs font-black text-indigo-400">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${
                                  log.action === 'Addition' ? 'bg-emerald-500/20 text-emerald-400' :
                                  log.action === 'Change' ? 'bg-indigo-500/20 text-indigo-400' :
                                  'bg-rose-500/20 text-rose-400'
                                }`}>
                                  {log.action}
                                </span>
                             </div>
                             <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{new Date(log.timestamp).toLocaleDateString()}</span>
                           </div>
                           <p className="text-xs text-slate-300 font-bold leading-relaxed">
                              Operator <span className="text-white">@{log.user}</span> executed <span className="text-indigo-300">{log.action === 'Change' ? 'UPDATE' : log.action === 'Addition' ? 'CREATE' : 'DELETE'}</span> on target <span className="text-indigo-300">{log.object}</span>
                           </p>
                           {log.message && (
                             <div className="mt-3 p-3 bg-black/40 rounded-xl border border-white/5">
                                <p className="text-[10px] font-bold text-slate-400 line-clamp-2 italic">{log.message}</p>
                             </div>
                           )}
                         </div>
                       ))
                     ) : (
                       <div className="py-20 text-center">
                          <Terminal sx={{ fontSize: 40 }} className="text-slate-800 mb-4 mx-auto" />
                          <p className="text-slate-600 font-bold text-sm uppercase tracking-widest">No audit particles detected in terminal buffer.</p>
                       </div>
                     )}
                  </div>
                  <div className="px-8 py-3 bg-slate-800/20 border-t border-slate-800">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">_end of log buffer_</p>
                  </div>
               </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SuperAdminSettings;
