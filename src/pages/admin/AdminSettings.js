import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Email, Sms, WhatsApp, Save } from '@mui/icons-material';
import { API_BASE_URL } from '../../services/api';

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState('email');
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const [emailForm, setEmailForm] = useState({
    email_enabled: false,
    email_provider: 'smtp',
    email_from_name: '',
    email_from_address: '',
    smtp_host: '',
    smtp_port: 587,
    smtp_username: '',
    smtp_password: '',
    smtp_use_tls: true
  });

  const [smsForm, setSmsForm] = useState({
    sms_enabled: false,
    sms_provider: 'twilio',
    sms_sender_id: '',
    sms_account_sid: '',
    sms_auth_token: ''
  });

  const [whatsappForm, setWhatsappForm] = useState({
    whatsapp_enabled: false,
    whatsapp_provider: 'cloud_api',
    whatsapp_business_number: '',
    whatsapp_phone_number_id: '',
    whatsapp_business_account_id: '',
    whatsapp_access_token: ''
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/v1/marketing/settings/my_settings/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
        setEmailForm({
          email_enabled: data.email_enabled,
          email_provider: data.email_provider || 'smtp',
          email_from_name: data.email_from_name || '',
          email_from_address: data.email_from_address || '',
          smtp_host: data.smtp_host || '',
          smtp_port: data.smtp_port || 587,
          smtp_username: data.smtp_username || '',
          smtp_password: '',
          smtp_use_tls: data.smtp_use_tls
        });
        setSmsForm({
          sms_enabled: data.sms_enabled,
          sms_provider: data.sms_provider || 'twilio',
          sms_sender_id: data.sms_sender_id || '',
          sms_account_sid: '',
          sms_auth_token: ''
        });
        setWhatsappForm({
          whatsapp_enabled: data.whatsapp_enabled,
          whatsapp_provider: data.whatsapp_provider || 'cloud_api',
          whatsapp_business_number: data.whatsapp_business_number || '',
          whatsapp_phone_number_id: '',
          whatsapp_business_account_id: '',
          whatsapp_access_token: ''
        });
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    
    const formData = {
      ...emailForm,
      ...smsForm,
      ...whatsappForm
    };

    try {
      const token = localStorage.getItem('access_token');
      const method = settings ? 'PUT' : 'POST';
      const url = settings 
        ? `${API_BASE_URL}/v1/marketing/settings/${settings.id}/`
        : `${API_BASE_URL}/v1/marketing/settings/`;

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        toast.success('Settings saved successfully!');
        loadSettings();
      } else {
        toast.error('Failed to save settings');
      }
    } catch (error) {
      toast.error('Error saving settings');
    }
  };

  const tabs = [
    { id: 'email', label: 'Email Settings', icon: Email },
    { id: 'sms', label: 'SMS Settings', icon: Sms },
    { id: 'whatsapp', label: 'WhatsApp Settings', icon: WhatsApp },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">Marketing Settings</h1>
        <p className="text-sm sm:text-base text-gray-600">Configure your marketing channels</p>
      </div>

      <div className="mb-6">
        <div className="border-b border-gray-200 overflow-x-auto">
          <nav className="-mb-px flex space-x-4 sm:space-x-8 min-w-max">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-3 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      <form onSubmit={handleSaveSettings}>
        {activeTab === 'email' && (
          <div className="bg-white p-4 sm:p-6 rounded-lg border space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={emailForm.email_enabled}
                onChange={(e) => setEmailForm({...emailForm, email_enabled: e.target.checked})}
                className="w-4 h-4"
              />
              <label className="font-medium">Enable Email Marketing</label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="From Name"
                value={emailForm.email_from_name}
                onChange={(e) => setEmailForm({...emailForm, email_from_name: e.target.value})}
                className="px-3 py-2 border rounded"
              />
              <input
                type="email"
                placeholder="From Email"
                value={emailForm.email_from_address}
                onChange={(e) => setEmailForm({...emailForm, email_from_address: e.target.value})}
                className="px-3 py-2 border rounded"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="SMTP Host (e.g., smtp.gmail.com)"
                value={emailForm.smtp_host}
                onChange={(e) => setEmailForm({...emailForm, smtp_host: e.target.value})}
                className="px-3 py-2 border rounded"
              />
              <input
                type="number"
                placeholder="SMTP Port"
                value={emailForm.smtp_port}
                onChange={(e) => setEmailForm({...emailForm, smtp_port: parseInt(e.target.value)})}
                className="px-3 py-2 border rounded"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="SMTP Username"
                value={emailForm.smtp_username}
                onChange={(e) => setEmailForm({...emailForm, smtp_username: e.target.value})}
                className="px-3 py-2 border rounded"
              />
              <input
                type="password"
                placeholder="SMTP Password"
                value={emailForm.smtp_password}
                onChange={(e) => setEmailForm({...emailForm, smtp_password: e.target.value})}
                className="px-3 py-2 border rounded"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={emailForm.smtp_use_tls}
                onChange={(e) => setEmailForm({...emailForm, smtp_use_tls: e.target.checked})}
                className="w-4 h-4"
              />
              <label>Use TLS</label>
            </div>
          </div>
        )}

        {activeTab === 'sms' && (
          <div className="bg-white p-4 sm:p-6 rounded-lg border space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={smsForm.sms_enabled}
                onChange={(e) => setSmsForm({...smsForm, sms_enabled: e.target.checked})}
                className="w-4 h-4"
              />
              <label className="font-medium">Enable SMS Marketing</label>
            </div>

            <select
              value={smsForm.sms_provider}
              onChange={(e) => setSmsForm({...smsForm, sms_provider: e.target.value})}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="twilio">Twilio</option>
              <option value="msg91">MSG91</option>
              <option value="textlocal">TextLocal</option>
            </select>

            <input
              type="text"
              placeholder="Sender ID"
              value={smsForm.sms_sender_id}
              onChange={(e) => setSmsForm({...smsForm, sms_sender_id: e.target.value})}
              className="w-full px-3 py-2 border rounded"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Account SID"
                value={smsForm.sms_account_sid}
                onChange={(e) => setSmsForm({...smsForm, sms_account_sid: e.target.value})}
                className="px-3 py-2 border rounded"
              />
              <input
                type="password"
                placeholder="Auth Token"
                value={smsForm.sms_auth_token}
                onChange={(e) => setSmsForm({...smsForm, sms_auth_token: e.target.value})}
                className="px-3 py-2 border rounded"
              />
            </div>
          </div>
        )}

        {activeTab === 'whatsapp' && (
          <div className="bg-white p-4 sm:p-6 rounded-lg border space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={whatsappForm.whatsapp_enabled}
                onChange={(e) => setWhatsappForm({...whatsappForm, whatsapp_enabled: e.target.checked})}
                className="w-4 h-4"
              />
              <label className="font-medium">Enable WhatsApp Marketing</label>
            </div>

            <select
              value={whatsappForm.whatsapp_provider}
              onChange={(e) => setWhatsappForm({...whatsappForm, whatsapp_provider: e.target.value})}
              className="w-full px-3 py-2 border rounded"
            >
              <option value="cloud_api">WhatsApp Cloud API (Meta)</option>
              <option value="twilio">Twilio</option>
              <option value="gupshup">Gupshup</option>
            </select>

            <input
              type="text"
              placeholder="Business Phone Number"
              value={whatsappForm.whatsapp_business_number}
              onChange={(e) => setWhatsappForm({...whatsappForm, whatsapp_business_number: e.target.value})}
              className="w-full px-3 py-2 border rounded"
            />

            <input
              type="text"
              placeholder="Phone Number ID"
              value={whatsappForm.whatsapp_phone_number_id}
              onChange={(e) => setWhatsappForm({...whatsappForm, whatsapp_phone_number_id: e.target.value})}
              className="w-full px-3 py-2 border rounded"
            />

            <input
              type="text"
              placeholder="Business Account ID"
              value={whatsappForm.whatsapp_business_account_id}
              onChange={(e) => setWhatsappForm({...whatsappForm, whatsapp_business_account_id: e.target.value})}
              className="w-full px-3 py-2 border rounded"
            />

            <input
              type="password"
              placeholder="Access Token"
              value={whatsappForm.whatsapp_access_token}
              onChange={(e) => setWhatsappForm({...whatsappForm, whatsapp_access_token: e.target.value})}
              className="w-full px-3 py-2 border rounded"
            />
          </div>
        )}

        <div className="mt-6">
          <button
            type="submit"
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 flex items-center gap-2"
          >
            <Save className="h-5 w-5" />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
