import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';
import { 
  Save, Speed, Lock, Security, BarChart, 
  Dns, Language, Public, AlternateEmail,
  CheckCircle, ErrorOutline, Send, Sync
} from '@mui/icons-material';

const EmailSettingsPage = () => {
  const [settings, setSettings] = useState({
    service_type: 'smtp',
    aws_access_key: '',
    aws_secret_key: '',
    aws_region: 'us-east-1',
    ses_endpoint: '',
    smtp_host: '',
    smtp_port: 587,
    smtp_username: '',
    smtp_password: '',
    smtp_use_tls: true,
    smtp_use_ssl: false,
    from_email: '',
    from_name: '',
    reply_to_email: '',
    send_rate: 14,
    daily_limit: 50000,
    track_opens: true,
    track_clicks: true,
    is_active: true
  });
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [settingsId, setSettingsId] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await adminAPI.getEmailSettings();
      const data = response.results ? response.results[0] : response;
      if (data && data.id) {
        setSettings({
          ...settings,
          ...data,
          aws_secret_key: '', // Don't show existing keys
          smtp_password: ''
        });
        setSettingsId(data.id);
      }
    } catch (error) {
      console.log('No settings found, will create new', error);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    try {
      const response = await adminAPI.testEmailConnection(settings);
      const data = await response.json();
      if (response.ok) {
        toast.success(data.message || 'Connection successful!');
      } else {
        toast.error(data.message || 'Connection failed.');
      }
    } catch (error) {
      toast.error('Network error during test.');
    } finally {
      setTesting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const payload = { ...settings };
      // Remove empty passwords/keys if updating
      if (settingsId) {
        if (!payload.aws_secret_key) delete payload.aws_secret_key;
        if (!payload.smtp_password) delete payload.smtp_password;
      }

      let response;
      if (settingsId) {
        response = await adminAPI.patchEmailSettings(settingsId, payload);
      } else {
        response = await adminAPI.updateEmailSettings(payload);
      }

      if (response.ok) {
        toast.success('Settings synchronized successfully');
        const data = await response.json();
        setSettingsId(data.id);
        fetchSettings(); // Refresh
      } else {
        const errorData = await response.json();
        toast.error(errorData.detail || 'Failed to save settings');
      }
    } catch (error) {
      toast.error('Internal server error');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 font-bold focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-400 text-sm";
  const labelClass = "block text-xs font-black text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200/60">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">System Configuration</h1>
          <p className="text-slate-500 font-bold mt-1 uppercase tracking-widest text-xs">Manage your email infrastructure</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={handleTestConnection}
            disabled={testing}
            className="group flex items-center gap-2 px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm hover:bg-slate-200 transition-all disabled:opacity-50 active:scale-95"
          >
            <Sync className={`${testing ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-500`} fontSize="small" />
            {testing ? 'Verifying...' : 'Test Channel'}
          </button>
          <button
            form="settings-form"
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-blue-600/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
          >
            {loading ? <Sync className="animate-spin" fontSize="small" /> : <Save fontSize="small" />}
            Save Architecture
          </button>
        </div>
      </div>

      <form id="settings-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Basic & Provider */}
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200/60 transition-all hover:border-blue-200">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                <Dns className="text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Core Infrastructure</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select your primary delivery engine</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className={labelClass}><Public fontSize="inherit" /> Service Provider</label>
                <select
                  value={settings.service_type}
                  onChange={(e) => setSettings({...settings, service_type: e.target.value})}
                  className={inputClass}
                >
                  <option value="smtp">Standard SMTP Server</option>
                  <option value="aws_ses">Amazon Simple Email Service (SES)</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className={labelClass}><AlternateEmail fontSize="inherit" /> Default Sender Email</label>
                <input
                  type="email"
                  value={settings.from_email}
                  onChange={(e) => setSettings({...settings, from_email: e.target.value})}
                  className={inputClass}
                  placeholder="marketing@nurserynisarga.com"
                  required
                />
              </div>
            </div>

            {/* Provider Specific Settings */}
            <div className="mt-8 pt-8 border-t border-slate-100">
              {settings.service_type === 'aws_ses' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-top-4 duration-300">
                  <div className="space-y-4">
                    <label className={labelClass}><Lock fontSize="inherit" /> AWS Access Key</label>
                    <input
                      type="text"
                      value={settings.aws_access_key}
                      onChange={(e) => setSettings({...settings, aws_access_key: e.target.value})}
                      className={inputClass}
                      placeholder="AKIA..."
                    />
                  </div>
                  <div className="space-y-4">
                    <label className={labelClass}><Security fontSize="inherit" /> AWS Secret Key</label>
                    <input
                      type="password"
                      value={settings.aws_secret_key}
                      onChange={(e) => setSettings({...settings, aws_secret_key: e.target.value})}
                      className={inputClass}
                      placeholder={settingsId ? "••••••••••••••••" : "Your AWS Secret Key"}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className={labelClass}><Language fontSize="inherit" /> AWS Region</label>
                    <select
                      value={settings.aws_region}
                      onChange={(e) => setSettings({...settings, aws_region: e.target.value})}
                      className={inputClass}
                    >
                      <option value="us-east-1">US East (N. Virginia)</option>
                      <option value="us-west-2">US West (Oregon)</option>
                      <option value="eu-west-1">Europe (Ireland)</option>
                      <option value="ap-south-1">Asia Pacific (Mumbai)</option>
                      <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-top-4 duration-300">
                  <div className="space-y-4 md:col-span-2">
                    <label className={labelClass}><AlternateEmail fontSize="inherit" /> SMTP Hostname</label>
                    <input
                      type="text"
                      value={settings.smtp_host}
                      onChange={(e) => setSettings({...settings, smtp_host: e.target.value})}
                      className={inputClass}
                      placeholder="smtp.gmail.com"
                    />
                  </div>
                  <div className="space-y-4">
                    <label className={labelClass}><Speed fontSize="inherit" /> SMTP Port</label>
                    <input
                      type="number"
                      value={settings.smtp_port}
                      onChange={(e) => setSettings({...settings, smtp_port: parseInt(e.target.value)})}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className={labelClass}><Lock fontSize="inherit" /> SMTP Username</label>
                    <input
                      type="text"
                      value={settings.smtp_username}
                      onChange={(e) => setSettings({...settings, smtp_username: e.target.value})}
                      className={inputClass}
                      placeholder="user@example.com"
                    />
                  </div>
                  <div className="space-y-4">
                    <label className={labelClass}><Security fontSize="inherit" /> SMTP Password</label>
                    <input
                      type="password"
                      value={settings.smtp_password}
                      onChange={(e) => setSettings({...settings, smtp_password: e.target.value})}
                      className={inputClass}
                      placeholder={settingsId ? "••••••••••••••••" : "Your Password"}
                    />
                  </div>
                  <div className="flex gap-8 items-center bg-slate-50 p-4 rounded-2xl md:col-span-2">
                    <label className="flex items-center cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={settings.smtp_use_tls}
                        onChange={(e) => setSettings({...settings, smtp_use_tls: e.target.checked, smtp_use_ssl: !e.target.checked})}
                        className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600 mr-3"
                      />
                      <span className="text-sm font-black text-slate-600 group-hover:text-slate-900 transition-colors uppercase tracking-tight">Use TLS</span>
                    </label>
                    <label className="flex items-center cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={settings.smtp_use_ssl}
                        onChange={(e) => setSettings({...settings, smtp_use_ssl: e.target.checked, smtp_use_tls: !e.target.checked})}
                        className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600 mr-3"
                      />
                      <span className="text-sm font-black text-slate-600 group-hover:text-slate-900 transition-colors uppercase tracking-tight">Use SSL</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200/60 transition-all hover:border-indigo-200">
             <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
                <AlternateEmail className="text-indigo-600" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Sender Profile</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Identify your brand to recipients</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className={labelClass}><Public fontSize="inherit" /> Display Name</label>
                <input
                  type="text"
                  value={settings.from_name}
                  onChange={(e) => setSettings({...settings, from_name: e.target.value})}
                  className={inputClass}
                  placeholder="Nursery Nisarga Team"
                />
              </div>
              <div className="space-y-4">
                <label className={labelClass}><AlternateEmail fontSize="inherit" /> Reply-to Email</label>
                <input
                  type="email"
                  value={settings.reply_to_email}
                  onChange={(e) => setSettings({...settings, reply_to_email: e.target.value})}
                  className={inputClass}
                  placeholder="support@nurserynisarga.com"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Limits & Tracking */}
        <div className="space-y-8">
          <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200/60">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
                <Speed className="text-orange-600" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Performance</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Optimized delivery engine</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 bg-slate-50 rounded-3xl space-y-2">
                <label className={labelClass}>Throttling Rate</label>
                <div className="flex items-end gap-2">
                   <input
                    type="number"
                    value={settings.send_rate}
                    onChange={(e) => setSettings({...settings, send_rate: parseInt(e.target.value)})}
                    className={`${inputClass} border-none shadow-inner`}
                  />
                  <span className="text-xs font-black text-slate-400 mb-3 px-2">E/SEC</span>
                </div>
                <p className="text-[10px] font-bold text-slate-400">Controls campaign sending speed</p>
              </div>

              <div className="p-6 bg-slate-50 rounded-3xl space-y-2">
                <label className={labelClass}>Daily Outbound Cap</label>
                <div className="flex items-end gap-2">
                   <input
                    type="number"
                    value={settings.daily_limit}
                    onChange={(e) => setSettings({...settings, daily_limit: parseInt(e.target.value)})}
                    className={`${inputClass} border-none shadow-inner`}
                  />
                  <span className="text-xs font-black text-slate-400 mb-3 px-2">EML</span>
                </div>
                <p className="text-[10px] font-bold text-slate-400">Prevents accidental bulk sending</p>
              </div>
            </div>
          </section>

          <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200/60">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
                <BarChart className="text-emerald-600" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Intelligence</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Engagement tracking & status</p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { key: 'track_opens', label: 'Monitor Opens', icon: <Public fontSize="inherit" /> },
                { key: 'track_clicks', label: 'Trace Link Clicks', icon: <AlternateEmail fontSize="inherit" /> },
                { key: 'is_active', label: 'Service Activation', icon: <CheckCircle fontSize="inherit" /> }
              ].map((item) => (
                <label key={item.key} className="flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 group-hover:text-emerald-600 transition-colors">{item.icon}</span>
                    <span className="text-sm font-bold text-slate-700">{item.label}</span>
                  </div>
                  <div className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={settings[item.key]}
                      onChange={(e) => setSettings({...settings, [item.key]: e.target.checked})}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </div>
                </label>
              ))}
            </div>
            
            <div className="mt-8 p-4 bg-emerald-50 rounded-2xl flex items-start gap-3">
              <CheckCircle className="text-emerald-600 mt-1" fontSize="small" />
              <p className="text-xs font-bold text-emerald-800 leading-relaxed">
                Tracking requires the deployment of a tracking pixel and URL rewriting via the Nursery Nisarga proxy engine.
              </p>
            </div>
          </section>
        </div>
      </form>
    </div>
  );
};

export default EmailSettingsPage;
