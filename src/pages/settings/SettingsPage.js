import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Save, Security, Notifications, Business, Person, Email, Sms, WhatsApp, History, LocalShipping, Visibility, VisibilityOff } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { adminAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';

const SettingsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [settings, setSettings] = useState({
        platform_name: 'E-commerce Platform',
        admin_email: 'admin@platform.com',
        max_file_size: '10',
        session_timeout: '30',
        email_notifications: true,
        sms_notifications: false,
        maintenance_mode: false,
        registration_enabled: true
    });
    const [loading, setLoading] = useState(false);
    const [marketingSettings, setMarketingSettings] = useState(null);
    const [couriers, setCouriers] = useState([]);
    const [showPasswords, setShowPasswords] = useState({});
    const [parcelxConfig, setParcelxConfig] = useState({
        id: null,
        enabled: false,
        apiToken: '',
        pickupId: ''
    });

    useEffect(() => {
        loadSettings();
        loadCouriers();
        if (user?.role === 'admin') {
            loadMarketingSettings();
        }
    }, [user]);

    const loadCouriers = async () => {
        try {
            const response = await adminAPI.getCouriers();
            const courierData = response.data.results || response.data || [];
            setCouriers(courierData);

            const px = courierData.find(c => c.name === 'parcelx');
            if (px) {
                setParcelxConfig({
                    id: px.id,
                    enabled: px.is_active,
                    apiToken: px.api_token || '',
                    pickupId: px.account_number || ''
                });
            }
        } catch (error) {
            console.error('Error fetching couriers', error);
        }
    };

    const togglePasswordVisibility = (field) => {
        setShowPasswords(prev => ({
            ...prev,
            [field]: !prev[field]
        }));
    };

    const handleParcelxSave = async () => {
        setLoading(true);
        try {
            const payload = {
                name: 'parcelx',
                is_active: parcelxConfig.enabled,
                api_token: parcelxConfig.apiToken,
                account_number: parcelxConfig.pickupId,
                courier_type: 'standard'
            };

            if (parcelxConfig.id) {
                await adminAPI.updateCourier(parcelxConfig.id, payload);
            } else {
                await adminAPI.createCourier(payload);
            }
            toast.success('ParcelX Logistics configured successfully!');
            loadCouriers();
        } catch (error) {
            toast.error('Failed to configure logistics: ' + (error.response?.data?.error || error.message));
        }
        setLoading(false);
    };

    const loadSettings = async () => {
        try {
            console.log('Loading platform settings...');
            // API call would go here
            // For now using default settings
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    };

    const loadMarketingSettings = async () => {
        try {
            const response = await adminAPI.getMarketingSettings();
            if (response.ok) {
                const data = await response.json();
                setMarketingSettings(data);
                // Map marketing settings to settings state for company email section
                setSettings(prev => ({
                    ...prev,
                    company_email: data.email_from_address || '',
                    company_name: data.email_from_name || '',
                    admin_smtp_host: data.smtp_host || '',
                    admin_smtp_port: data.smtp_port || 587,
                    admin_smtp_username: data.smtp_username || '',
                    admin_smtp_password: '' // Don't show encrypted password
                }));
            } else {
                // Initialize with default values if no settings exist
                setMarketingSettings({
                    email_enabled: false,
                    email_from_name: '',
                    email_from_address: '',
                    smtp_host: '',
                    smtp_port: 587,
                    smtp_username: '',
                    smtp_password: '',
                    smtp_use_tls: true,
                    sms_enabled: false,
                    sms_provider: 'twilio',
                    sms_sender_id: '',
                    whatsapp_enabled: false,
                    whatsapp_provider: 'cloud_api',
                    whatsapp_business_number: '',
                    whatsapp_phone_number_id: '',
                    whatsapp_business_account_id: '',
                    whatsapp_access_token: ''
                });
            }
        } catch (error) {
            console.error('Error loading marketing settings:', error);
            setMarketingSettings({
                email_enabled: false,
                email_from_name: '',
                email_from_address: '',
                smtp_host: '',
                smtp_port: 587,
                smtp_username: '',
                smtp_password: '',
                smtp_use_tls: true,
                sms_enabled: false,
                sms_provider: 'twilio',
                sms_sender_id: '',
                whatsapp_enabled: false,
                whatsapp_provider: 'cloud_api',
                whatsapp_business_number: '',
                whatsapp_phone_number_id: '',
                whatsapp_business_account_id: '',
                whatsapp_access_token: ''
            });
        }
    };

    const saveSettings = async () => {
        setLoading(true);
        try {
            // Save marketing settings if admin
            if (user?.role === 'admin' && marketingSettings) {
                // Map company email settings to marketing settings
                const updatedMarketingSettings = {
                    ...marketingSettings,
                    email_from_name: settings.company_name || marketingSettings.email_from_name,
                    email_from_address: settings.company_email || marketingSettings.email_from_address,
                    smtp_host: settings.admin_smtp_host || marketingSettings.smtp_host,
                    smtp_port: settings.admin_smtp_port || marketingSettings.smtp_port,
                    smtp_username: settings.admin_smtp_username || marketingSettings.smtp_username,
                    smtp_use_tls: true
                };

                // Only update password if changed
                if (settings.admin_smtp_password) {
                    updatedMarketingSettings.smtp_password = settings.admin_smtp_password;
                }

                if (marketingSettings.id) {
                    const response = await adminAPI.updateMarketingSettings(marketingSettings.id, updatedMarketingSettings);
                    if (response.ok) {
                        const data = await response.json();
                        setMarketingSettings(data);
                    }
                } else {
                    const response = await adminAPI.createMarketingSettings(updatedMarketingSettings);
                    if (response.ok) {
                        const data = await response.json();
                        setMarketingSettings(data);
                    }
                }
            }

            toast.success('Settings saved successfully!');
        } catch (error) {
            console.error('Error saving settings:', error);
            toast.error('Error saving settings');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Platform Settings</h1>
                <p className="text-gray-600">Manage platform configuration and preferences</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* General Settings */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <Business className="h-6 w-6 text-blue-600" />
                        <h2 className="text-xl font-semibold">General Settings</h2>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Platform Name</label>
                            <input
                                type="text"
                                value={settings.platform_name}
                                onChange={(e) => setSettings({ ...settings, platform_name: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Admin Email</label>
                            <input
                                type="email"
                                value={settings.admin_email}
                                onChange={(e) => setSettings({ ...settings, admin_email: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Max File Size (MB)</label>
                            <input
                                type="number"
                                value={settings.max_file_size}
                                onChange={(e) => setSettings({ ...settings, max_file_size: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Session Timeout (minutes)</label>
                            <input
                                type="number"
                                value={settings.session_timeout}
                                onChange={(e) => setSettings({ ...settings, session_timeout: e.target.value })}
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Security Settings */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <Security className="h-6 w-6 text-red-600" />
                        <h2 className="text-xl font-semibold">Security Settings</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <label className="text-sm font-medium text-gray-700">Maintenance Mode</label>
                                <p className="text-xs text-gray-500">Disable platform access for maintenance</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.maintenance_mode}
                                    onChange={(e) => setSettings({ ...settings, maintenance_mode: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <label className="text-sm font-medium text-gray-700">Admin Registration</label>
                                <p className="text-xs text-gray-500">Allow new admin registrations</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.registration_enabled}
                                    onChange={(e) => setSettings({ ...settings, registration_enabled: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Notification Settings */}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <Notifications className="h-6 w-6 text-green-600" />
                        <h2 className="text-xl font-semibold">Notification Settings</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <label className="text-sm font-medium text-gray-700">Email Notifications</label>
                                <p className="text-xs text-gray-500">Send email notifications for important events</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.email_notifications}
                                    onChange={(e) => setSettings({ ...settings, email_notifications: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <label className="text-sm font-medium text-gray-700">SMS Notifications</label>
                                <p className="text-xs text-gray-500">Send SMS notifications for critical alerts</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={settings.sms_notifications}
                                    onChange={(e) => setSettings({ ...settings, sms_notifications: e.target.checked })}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Logistics Settings */}
                <div className="bg-white rounded-xl shadow-sm border p-6 lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <LocalShipping className="h-6 w-6 text-emerald-600" />
                            <h2 className="text-xl font-semibold">Delivery Logistics (ParcelX API)</h2>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={parcelxConfig.enabled}
                                onChange={(e) => setParcelxConfig(prev => ({ ...prev, enabled: e.target.checked }))}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                    </div>
                    <p className="text-sm text-gray-600 mb-6">Automate shipments and generate labels automatically with ParcelX integration.</p>

                    {parcelxConfig.enabled && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">ParcelX API Token (access-token)</label>
                                    <div className="relative">
                                        <input
                                            type={showPasswords.parcelxToken ? "text" : "password"}
                                            value={parcelxConfig.apiToken}
                                            onChange={(e) => setParcelxConfig(prev => ({ ...prev, apiToken: e.target.value }))}
                                            className="w-full border rounded-lg px-3 py-2 pr-10 focus:ring-2 focus:ring-emerald-500"
                                            placeholder="Enter token from ParcelX HQ..."
                                        />
                                        <button
                                            type="button"
                                            onClick={() => togglePasswordVisibility('parcelxToken')}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                        >
                                            {showPasswords.parcelxToken ? <VisibilityOff className="h-4 w-4" /> : <Visibility className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Default Warehouse / Pickup ID</label>
                                    <input
                                        type="text"
                                        value={parcelxConfig.pickupId}
                                        onChange={(e) => setParcelxConfig(prev => ({ ...prev, pickupId: e.target.value }))}
                                        placeholder="e.g. 1957"
                                        className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end pt-2">
                                <button
                                    onClick={handleParcelxSave}
                                    disabled={loading}
                                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    <Save className="h-4 w-4" />
                                    {loading ? 'Saving...' : 'Save Logistics Configuration'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Email Configuration (Super Admin Only) */}
                {user?.role === 'super_admin' && (
                    <div className="bg-white rounded-xl shadow-sm border p-6 lg:col-span-2">
                        <div className="flex items-center gap-3 mb-6">
                            <Notifications className="h-6 w-6 text-orange-600" />
                            <h2 className="text-xl font-semibold">Platform Email Configuration</h2>
                            <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">Super Admin Only</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-4">Configure email settings for platform notifications (registration OTP, admin notifications)</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Platform Email</label>
                                <input
                                    type="email"
                                    value={settings.platform_email || ''}
                                    onChange={(e) => setSettings({ ...settings, platform_email: e.target.value })}
                                    placeholder="noreply@platform.com"
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">From Name</label>
                                <input
                                    type="text"
                                    value={settings.smtp_from_name || ''}
                                    onChange={(e) => setSettings({ ...settings, smtp_from_name: e.target.value })}
                                    placeholder="Ecommerce Platform"
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Host</label>
                                <input
                                    type="text"
                                    value={settings.smtp_host || ''}
                                    onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })}
                                    placeholder="smtp.gmail.com"
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Port</label>
                                <input
                                    type="number"
                                    value={settings.smtp_port || 587}
                                    onChange={(e) => setSettings({ ...settings, smtp_port: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Username</label>
                                <input
                                    type="text"
                                    value={settings.smtp_username || ''}
                                    onChange={(e) => setSettings({ ...settings, smtp_username: e.target.value })}
                                    placeholder="your-email@gmail.com"
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Password</label>
                                <input
                                    type="password"
                                    value={settings.smtp_password || ''}
                                    onChange={(e) => setSettings({ ...settings, smtp_password: e.target.value })}
                                    placeholder="App password or SMTP password"
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="flex items-center">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={settings.smtp_use_tls || true}
                                        onChange={(e) => setSettings({ ...settings, smtp_use_tls: e.target.checked })}
                                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700">Use TLS/SSL</span>
                                </label>
                            </div>
                        </div>
                    </div>
                )}

                {/* Admin Company Email (Admin Only) */}
                {user?.role === 'admin' && (
                    <>
                        <div className="bg-white rounded-xl shadow-sm border p-6 lg:col-span-2">
                            <div className="flex items-center gap-3 mb-6">
                                <Business className="h-6 w-6 text-blue-600" />
                                <h2 className="text-xl font-semibold">Company Email Configuration</h2>
                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Your Services</span>
                            </div>
                            <p className="text-sm text-gray-600 mb-4">Configure your company email for customer communications, order notifications, etc.</p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Email</label>
                                    <input
                                        type="email"
                                        value={settings.company_email || ''}
                                        onChange={(e) => setSettings({ ...settings, company_email: e.target.value })}
                                        placeholder="support@yourcompany.com"
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                                    <input
                                        type="text"
                                        value={settings.company_name || ''}
                                        onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
                                        placeholder="Your Company Name"
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Host</label>
                                    <input
                                        type="text"
                                        value={settings.admin_smtp_host || ''}
                                        onChange={(e) => setSettings({ ...settings, admin_smtp_host: e.target.value })}
                                        placeholder="smtp.gmail.com"
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Port</label>
                                    <input
                                        type="number"
                                        value={settings.admin_smtp_port || 587}
                                        onChange={(e) => setSettings({ ...settings, admin_smtp_port: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Username</label>
                                    <input
                                        type="text"
                                        value={settings.admin_smtp_username || ''}
                                        onChange={(e) => setSettings({ ...settings, admin_smtp_username: e.target.value })}
                                        placeholder="your-email@company.com"
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">SMTP Password</label>
                                    <input
                                        type="password"
                                        value={settings.admin_smtp_password || ''}
                                        onChange={(e) => setSettings({ ...settings, admin_smtp_password: e.target.value })}
                                        placeholder="App password or SMTP password"
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Marketing Settings */}
                        {marketingSettings && (
                            <div className="bg-white rounded-xl shadow-sm border p-6 lg:col-span-2">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <Email className="h-6 w-6 text-indigo-600" />
                                        <h2 className="text-xl font-semibold">Marketing Channel Settings</h2>
                                    </div>
                                    <button
                                        onClick={() => navigate('/notification-logs')}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 text-sm"
                                    >
                                        <History className="h-4 w-4" />
                                        View Notification Logs
                                    </button>
                                </div>
                                <p className="text-sm text-gray-600 mb-6">Configure Email, SMS, and WhatsApp for marketing campaigns</p>

                                <div className="space-y-6">
                                    {/* Email Marketing */}
                                    <div className="border-b pb-6">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Email className="h-5 w-5 text-blue-600" />
                                            <h3 className="font-semibold">Email Marketing</h3>
                                            <label className="ml-auto relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={marketingSettings.email_enabled}
                                                    onChange={(e) => setMarketingSettings({ ...marketingSettings, email_enabled: e.target.checked })}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <input
                                                type="text"
                                                placeholder="From Name"
                                                value={marketingSettings.email_from_name || ''}
                                                onChange={(e) => setMarketingSettings({ ...marketingSettings, email_from_name: e.target.value })}
                                                className="px-3 py-2 border rounded text-sm"
                                            />
                                            <input
                                                type="email"
                                                placeholder="From Email"
                                                value={marketingSettings.email_from_address || ''}
                                                onChange={(e) => setMarketingSettings({ ...marketingSettings, email_from_address: e.target.value })}
                                                className="px-3 py-2 border rounded text-sm"
                                            />
                                        </div>
                                    </div>

                                    {/* SMS Marketing */}
                                    <div className="border-b pb-6">
                                        <div className="flex items-center gap-2 mb-4">
                                            <Sms className="h-5 w-5 text-green-600" />
                                            <h3 className="font-semibold">SMS Marketing</h3>
                                            <label className="ml-auto relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={marketingSettings.sms_enabled}
                                                    onChange={(e) => setMarketingSettings({ ...marketingSettings, sms_enabled: e.target.checked })}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <select
                                                value={marketingSettings.sms_provider || 'twilio'}
                                                onChange={(e) => setMarketingSettings({ ...marketingSettings, sms_provider: e.target.value })}
                                                className="px-3 py-2 border rounded text-sm"
                                            >
                                                <option value="twilio">Twilio</option>
                                                <option value="msg91">MSG91</option>
                                                <option value="textlocal">TextLocal</option>
                                            </select>
                                            <input
                                                type="text"
                                                placeholder="Sender ID"
                                                value={marketingSettings.sms_sender_id || ''}
                                                onChange={(e) => setMarketingSettings({ ...marketingSettings, sms_sender_id: e.target.value })}
                                                className="px-3 py-2 border rounded text-sm"
                                            />
                                        </div>
                                    </div>

                                    {/* WhatsApp Marketing */}
                                    <div>
                                        <div className="flex items-center gap-2 mb-4">
                                            <WhatsApp className="h-5 w-5 text-green-600" />
                                            <h3 className="font-semibold">WhatsApp Marketing (Cloud API)</h3>
                                            <label className="ml-auto relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={marketingSettings.whatsapp_enabled}
                                                    onChange={(e) => setMarketingSettings({ ...marketingSettings, whatsapp_enabled: e.target.checked })}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <input
                                                type="text"
                                                placeholder="Business Phone Number"
                                                value={marketingSettings.whatsapp_business_number || ''}
                                                onChange={(e) => setMarketingSettings({ ...marketingSettings, whatsapp_business_number: e.target.value })}
                                                className="px-3 py-2 border rounded text-sm"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Phone Number ID"
                                                value={marketingSettings.whatsapp_phone_number_id || ''}
                                                onChange={(e) => setMarketingSettings({ ...marketingSettings, whatsapp_phone_number_id: e.target.value })}
                                                className="px-3 py-2 border rounded text-sm"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Business Account ID"
                                                value={marketingSettings.whatsapp_business_account_id || ''}
                                                onChange={(e) => setMarketingSettings({ ...marketingSettings, whatsapp_business_account_id: e.target.value })}
                                                className="px-3 py-2 border rounded text-sm"
                                            />
                                            <input
                                                type="password"
                                                placeholder="Access Token"
                                                value={marketingSettings.whatsapp_access_token || ''}
                                                onChange={(e) => setMarketingSettings({ ...marketingSettings, whatsapp_access_token: e.target.value })}
                                                className="px-3 py-2 border rounded text-sm"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
                <div className="bg-white rounded-xl shadow-sm border p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <Person className="h-6 w-6 text-purple-600" />
                        <h2 className="text-xl font-semibold">Current User</h2>
                    </div>

                    <div className="space-y-3">
                        <div>
                            <label className="text-sm font-medium text-gray-700">Name</label>
                            <p className="text-gray-900">{user?.first_name} {user?.last_name}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700">Email</label>
                            <p className="text-gray-900">{user?.email}</p>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700">Role</label>
                            <p className="text-gray-900 capitalize">{user?.role === 'super_admin' ? 'Super Admin' : user?.role}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Save Button */}
            <div className="mt-8 flex justify-end">
                <button
                    onClick={saveSettings}
                    disabled={loading}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    <Save className="h-5 w-5" />
                    {loading ? 'Saving...' : 'Save Settings'}
                </button>
            </div>
        </div>
    );
};

export default SettingsPage;