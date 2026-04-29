import React, { useState, useEffect, useCallback } from 'react';
import {
  Webhook, Key, CheckCircle, ErrorOutline,
  ContentCopy, Refresh, Api, Timeline, Done,
  Lock, OpenInNew, Settings as SettingsIcon, Info,
  Circle, RadioButtonChecked
} from '@mui/icons-material';
import api, { API_BASE_URL } from '../../services/api';

// Webhook URL derived from the shared API base — works across all environments
const WEBHOOK_URL = `${API_BASE_URL}/whatsapp-marketing/webhook/`;

function Step({ num, label, done, active }) {
  return (
    <div className={`flex items-center gap-3 ${active ? 'opacity-100' : done ? 'opacity-80' : 'opacity-40'}`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0
        ${done ? 'bg-green-500 text-white' : active ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
        {done ? <Done style={{ fontSize: 14 }} /> : num}
      </div>
      <span className={`text-sm font-semibold ${active ? 'text-gray-900' : done ? 'text-gray-700' : 'text-gray-400'}`}>{label}</span>
    </div>
  );
}

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [copied, setCopied] = useState('');
  const [activeTab, setActiveTab] = useState('setup'); // setup | logs
  const [logs, setLogs] = useState([]);

  const [form, setForm] = useState({
    phone_number_id: '',
    business_account_id: '',
    access_token: '',
    webhook_verify_token: '',
    api_version: 'v18.0',
    is_active: true,
  });

  /* ─── derived state ─── */
  // tokenSaved: the token currently shown matches what's persisted in the DB
  const tokenSaved = !!(settings && settings.webhook_verify_token && settings.webhook_verify_token === form.webhook_verify_token);
  const credsFilled = form.phone_number_id && form.business_account_id && form.access_token;
  // isConfigured: based purely on what the DB has saved — survives page refresh
  const isConfigured = !!(settings && settings.phone_number_id && settings.business_account_id && settings.access_token && settings.webhook_verify_token && settings.is_active);

  /* ─── load ─── */
  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await api.get('/whatsapp-marketing/settings/');
      const data = resp.results || (Array.isArray(resp) ? resp : []);
      if (data.length > 0) {
        const s = data[0];
        setSettings(s);
        setForm({
          phone_number_id: s.phone_number_id || '',
          business_account_id: s.business_account_id || '',
          access_token: s.access_token || '',
          webhook_verify_token: s.webhook_verify_token || '',
          api_version: s.api_version || 'v18.0',
          is_active: s.is_active,
        });
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  useEffect(() => {
    if (activeTab === 'logs') fetchLogs();
  }, [activeTab]);

  const fetchLogs = async () => {
    try {
      const resp = await api.get('/whatsapp-marketing/api-logs/?page_size=50');
      setLogs(resp.results || []);
    } catch (e) { console.error(e); }
  };

  /* ─── generate stable verify token ─── */
  const generateToken = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let token = 'wa_';
    for (let i = 0; i < 24; i++) token += chars[Math.floor(Math.random() * chars.length)];
    setForm(f => ({ ...f, webhook_verify_token: token }));
    setTestResult(null);
  };

  /* ─── copy ─── */
  const copy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  /* ─── save ─── */
  const save = async (e) => {
    if (e) e.preventDefault();
    if (!form.webhook_verify_token) {
      alert('Please generate or enter a Webhook Verify Token before saving.');
      return;
    }
    setSaving(true);
    try {
      let res;
      if (settings?.id) {
        res = await api.put(`/whatsapp-marketing/settings/${settings.id}/`, form);
      } else {
        res = await api.post('/whatsapp-marketing/settings/', form);
      }
      setSettings(res);
      // Sync form back from saved response to lock token
      setForm(f => ({ ...f, ...res }));
      alert('✅ Configuration saved! Your webhook URL is now active.');
    } catch (e) {
      alert('Failed to save: ' + (e.message || 'Unknown error'));
    } finally { setSaving(false); }
  };

  /* ─── test connection ─── */
  const testConnection = async () => {
    if (!form.access_token || !form.business_account_id) {
      setTestResult({ status: 'error', message: 'Enter Business Account ID and Access Token first.' });
      return;
    }
    setTesting(true); setTestResult(null);
    try {
      const res = await api.post('/whatsapp-marketing/settings/test_connection/', {
        access_token: form.access_token,
        business_account_id: form.business_account_id,
      });
      setTestResult(res);
    } catch (e) {
      setTestResult({ status: 'error', message: e.message || 'Connection failed.' });
    } finally { setTesting(false); }
  };

  /* ─── step detection ─── */
  // Steps 1-4: use DB-loaded settings so they persist across reloads
  const step1done = !!(settings?.phone_number_id && settings?.business_account_id && settings?.access_token);
  const step2done = !!settings?.webhook_verify_token;
  // step3 uses testResult in this session OR treat as done if already fully saved
  const step3done = testResult?.status === 'success' || isConfigured;
  const step4done = !!(settings?.id && step1done && step2done);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <Api className="text-blue-600" style={{ fontSize: 22 }} />
            WhatsApp API Settings
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">Connect your Meta Cloud API and configure the webhook to receive real-time messages</p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border
          ${isConfigured ? 'bg-green-50 border-green-200 text-green-700' : 'bg-amber-50 border-amber-200 text-amber-600'}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${isConfigured ? 'bg-green-500' : 'bg-amber-400'} animate-pulse`} />
          {isConfigured ? '✓ Configured & Active' : 'Not Configured'}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 px-6 flex gap-1 pt-2">
        {[['setup', <SettingsIcon style={{ fontSize: 16 }} />, 'Setup & Config'], ['logs', <Timeline style={{ fontSize: 16 }} />, 'API Logs']].map(([tab, icon, label]) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-bold flex items-center gap-1.5 border-b-2 transition-all
              ${activeTab === tab ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {icon} {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-4 sm:p-10">
        {activeTab === 'setup' && (
          <div className="max-w-[1600px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-10">

            {/* LEFT: Step progress */}
            <div className="xl:col-span-4 space-y-8">
              <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8 sm:p-10">
                <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-8">Setup Progress Flow</h2>
                <div className="space-y-6">
                  <Step num={1} label="Meta API Credentials" done={step1done} active={!step1done} />
                  <Step num={2} label="Webhook Token Security" done={step2done} active={step1done && !step2done} />
                  <Step num={3} label="API Connection Handshake" done={step3done} active={step2done && !step3done} />
                  <Step num={4} label="Initialize Callback Entry" done={step4done} active={step3done && !step4done} />
                  <Step num={5} label="Global Node Verification" done={false} active={step4done} />
                </div>
              </div>

              {/* Meta setup guide */}
              <div className="bg-gray-900 rounded-[2.5rem] p-8 sm:p-10 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform"></div>
                <h2 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                  <Info style={{ fontSize: 14 }} /> Credential Blueprint
                </h2>
                <ol className="space-y-4 text-xs font-medium text-gray-300 list-decimal list-inside">
                  <li>Navigate to <a href="https://developers.facebook.com/apps" target="_blank" rel="noreferrer" className="text-white font-bold underline">Meta Dev Portal</a></li>
                  <li>WhatsApp → API Setup Node</li>
                  <li>Extract <strong>Phone Number ID</strong> & <strong>Business ID</strong></li>
                  <li>Generate <strong>System User Token</strong></li>
                  <li>Configure <strong>Webhook Configuration</strong> after save</li>
                </ol>
              </div>
            </div>

            {/* RIGHT: Forms */}
            <div className="xl:col-span-8 space-y-10">

              {/* Step 1+2+3: Credentials */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                  <h2 className="text-sm font-black text-gray-800 flex items-center gap-2">
                    <Key style={{ fontSize: 18, color: '#3b82f6' }} /> Meta API Credentials
                  </h2>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${form.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {form.is_active ? '● ACTIVE' : '○ INACTIVE'}
                  </span>
                </div>

                <form onSubmit={save} className="p-6 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">
                        Phone Number ID <span className="text-red-500">*</span>
                      </label>
                      <input type="text" value={form.phone_number_id}
                        onChange={e => setForm(f => ({ ...f, phone_number_id: e.target.value }))}
                        required placeholder="e.g. 123456789012345"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" />
                      <p className="text-[10px] text-gray-400 mt-1">App Dashboard → WhatsApp → API Setup</p>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">
                        Business Account ID <span className="text-red-500">*</span>
                      </label>
                      <input type="text" value={form.business_account_id}
                        onChange={e => setForm(f => ({ ...f, business_account_id: e.target.value }))}
                        required placeholder="e.g. 123456789012345"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono" />
                      <p className="text-[10px] text-gray-400 mt-1">Shown next to Phone Number ID</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">
                      Permanent Access Token <span className="text-red-500">*</span>
                    </label>
                    <textarea value={form.access_token}
                      onChange={e => setForm(f => ({ ...f, access_token: e.target.value }))}
                      required rows={3} placeholder="EAABw..."
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono resize-none" />
                    <p className="text-[10px] text-gray-400 mt-1">Generate in Business Manager → System Users → Generate Token</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wider mb-1.5">API Version</label>
                      <input type="text" value={form.api_version}
                        onChange={e => setForm(f => ({ ...f, api_version: e.target.value }))}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none" />
                    </div>
                    <div className="flex items-center justify-between pt-4">
                      <div>
                        <p className="text-sm font-bold text-gray-700">Service Active</p>
                        <p className="text-[10px] text-gray-400">Enable WhatsApp integration</p>
                      </div>
                      <button type="button" onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.is_active ? 'bg-blue-600' : 'bg-gray-300'}`}>
                        <span className={`${form.is_active ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition`} />
                      </button>
                    </div>
                  </div>

                  {/* Test connection */}
                  <div className="pt-2">
                    <button type="button" onClick={testConnection} disabled={testing || !credsFilled}
                      className="w-full flex items-center justify-center gap-2 px-5 py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-all disabled:opacity-40">
                      {testing ? <Refresh className="animate-spin" style={{ fontSize: 16 }} /> : <Api style={{ fontSize: 16 }} />}
                      {testing ? 'Testing connection...' : 'Step 3: Test Connection with Meta'}
                    </button>

                    {testResult && (
                      <div className={`mt-3 p-3 rounded-xl flex items-start gap-2.5 text-sm border
                        ${testResult.status === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-700'}`}>
                        {testResult.status === 'success' ? <CheckCircle style={{ fontSize: 18 }} /> : <ErrorOutline style={{ fontSize: 18 }} />}
                        <div>
                          <p className="font-bold text-sm">{testResult.status === 'success' ? '✅ Connection Verified' : '❌ Connection Failed'}</p>
                          <p className="text-xs mt-0.5">{testResult.message}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Save button */}
                  <div className="pt-2 border-t border-gray-100">
                    <button type="submit" disabled={saving}
                      className="w-full px-6 py-3 bg-blue-600 text-white font-black text-sm rounded-xl hover:bg-blue-700 transition-colors shadow-md shadow-blue-500/20 disabled:opacity-50 flex items-center justify-center gap-2">
                      {saving ? <Refresh className="animate-spin" style={{ fontSize: 16 }} /> : <Done style={{ fontSize: 16 }} />}
                      {saving ? 'Saving...' : 'Step 4: Save Configuration'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Webhook Setup Panel */}
              <div className={`rounded-2xl border shadow-sm overflow-hidden transition-all ${isConfigured ? 'border-green-200 bg-white' : 'border-dashed border-gray-200 bg-gray-50'}`}>
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-blue-50">
                  <h2 className="text-sm font-black text-gray-800 flex items-center gap-2">
                    <Webhook style={{ fontSize: 18, color: '#8b5cf6' }} /> Webhook Configuration
                    <span className="text-[10px] font-normal text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full">Step 2 &amp; 5</span>
                  </h2>
                  {isConfigured && (
                    <span className="text-[10px] font-black text-green-600 flex items-center gap-1">
                      <CheckCircle style={{ fontSize: 12 }} /> TOKEN SAVED
                    </span>
                  )}
                </div>

                <div className="p-6 space-y-5">
                  {/* Verify Token */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                        <Lock style={{ fontSize: 11 }} /> Webhook Verify Token
                        {isConfigured && <span className="text-green-600 font-bold">(saved ✓)</span>}
                      </label>
                      <button type="button" onClick={generateToken}
                        className="text-[10px] font-black text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded-full">
                        <Refresh style={{ fontSize: 10 }} /> Regenerate Token
                      </button>
                    </div>

                    <div className="flex border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-purple-400">
                      <input value={form.webhook_verify_token}
                        onChange={e => setForm(f => ({ ...f, webhook_verify_token: e.target.value }))}
                        placeholder="Click 'Generate Token' above..."
                        className="flex-1 px-4 py-2.5 text-sm font-mono outline-none bg-white min-w-0" />
                      <button type="button" onClick={() => copy(form.webhook_verify_token, 'token')}
                        disabled={!form.webhook_verify_token}
                        className="px-4 bg-gray-50 border-l border-gray-200 hover:bg-purple-50 hover:text-purple-600 text-gray-500 transition-colors disabled:opacity-40">
                        {copied === 'token' ? <CheckCircle style={{ fontSize: 16 }} className="text-green-500" /> : <ContentCopy style={{ fontSize: 16 }} />}
                      </button>
                    </div>
                    <p className="text-[10px] text-amber-600 mt-1.5 font-semibold">
                      ⚠ Generate a token → Save Configuration → THEN copy this exact value to Meta. The token must match what's saved in the database.
                    </p>
                  </div>

                  {/* Callback URL */}
                  <div>
                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-wider mb-2">
                      Callback URL (paste this into Meta)
                    </label>
                    <div className="flex bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
                      <input readOnly value={WEBHOOK_URL}
                        className="flex-1 px-4 py-2.5 text-xs font-mono text-gray-700 bg-transparent outline-none min-w-0" />
                      <button type="button" onClick={() => copy(WEBHOOK_URL, 'url')}
                        className="px-4 bg-gray-100 border-l border-gray-200 hover:bg-purple-50 hover:text-purple-600 text-gray-500 transition-colors">
                        {copied === 'url' ? <CheckCircle style={{ fontSize: 16 }} className="text-green-500" /> : <ContentCopy style={{ fontSize: 16 }} />}
                      </button>
                    </div>
                  </div>

                  {/* Required subscriptions */}
                  <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                    <p className="text-[10px] font-black text-purple-700 uppercase tracking-wider mb-2">Required Webhook Subscriptions (select all in Meta)</p>
                    <div className="flex flex-wrap gap-1.5">
                      {['messages', 'message_deliveries', 'message_reads', 'message_template_status_update', 'account_update'].map(s => (
                        <span key={s} className="px-2 py-0.5 bg-white border border-purple-200 rounded text-[9px] font-mono text-purple-700">{s}</span>
                      ))}
                    </div>
                  </div>

                  {/* Final instruction - show when configured */}
                  {isConfigured ? (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                      <p className="text-sm font-black text-green-800 mb-2 flex items-center gap-1.5">
                        <CheckCircle style={{ fontSize: 16 }} /> ✅ Webhook Active &amp; Configured on Meta
                      </p>
                      <p className="text-xs text-green-700 mb-2">Your webhook is live. Incoming WhatsApp messages will be delivered to your inbox in real-time.</p>
                      <ol className="text-xs text-green-900 list-decimal list-inside space-y-1">
                        <li>If Meta isn't verified yet: paste the <strong>Callback URL</strong> and <strong>Verify Token</strong> above into Meta → WhatsApp → Configuration → Edit Webhook</li>
                        <li>Click <strong>Verify and Save</strong> on Meta</li>
                        <li>Enable all required subscriptions listed above</li>
                      </ol>
                    </div>
                  ) : step4done && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                      <p className="text-sm font-black text-blue-800 mb-2 flex items-center gap-1.5">
                        <Info style={{ fontSize: 16 }} /> Ready — now paste into Meta
                      </p>
                      <ol className="text-xs text-blue-900 list-decimal list-inside space-y-1">
                        <li>Copy the <strong>Callback URL</strong> above</li>
                        <li>Copy the <strong>Verify Token</strong> above</li>
                        <li>Go to <a href="https://developers.facebook.com/apps" target="_blank" rel="noreferrer" className="underline font-bold">developers.facebook.com</a> → Your App → WhatsApp → Configuration</li>
                        <li>Click <strong>Edit</strong> next to Webhook, paste both values, click <strong>Verify and Save</strong></li>
                        <li>Enable the subscriptions listed above</li>
                      </ol>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="max-w-5xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <h2 className="text-sm font-black text-gray-800 uppercase tracking-wider">Recent API Traffic</h2>
                <button onClick={fetchLogs} className="text-gray-500 hover:text-blue-600 p-1 rounded-full transition-colors">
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
                        {['Status', 'Time', 'Method & Endpoint', 'Duration'].map(h => (
                          <th key={h} className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {logs.map(log => {
                        const isErr = log.status_code >= 400;
                        return (
                          <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-3">
                              <span className={`px-2 py-1 rounded text-[10px] font-black font-mono ${isErr ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                {log.status_code}
                              </span>
                            </td>
                            <td className="px-6 py-3 whitespace-nowrap text-xs text-gray-500">{new Date(log.created_at).toLocaleString()}</td>
                            <td className="px-6 py-3">
                              <div className="flex items-center gap-2">
                                <span className={`text-[10px] font-black ${log.method === 'POST' ? 'text-blue-600' : 'text-purple-600'}`}>{log.method}</span>
                                <span className="text-xs text-gray-800 font-mono truncate max-w-xs">{log.endpoint}</span>
                              </div>
                            </td>
                            <td className="px-6 py-3 text-xs text-gray-500">{log.execution_time ? `${log.execution_time.toFixed(2)}s` : '-'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
