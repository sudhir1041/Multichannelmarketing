import React, { useState, useEffect } from 'react';
import { Close, Visibility, VisibilityOff } from '@mui/icons-material';

const COURIERS = [
  { value: 'parcelx',     label: 'ParcelX' },
  { value: 'dtdc',        label: 'DTDC' },
  { value: 'delhivery',   label: 'Delhivery' },
  { value: 'bluedart',    label: 'Blue Dart' },
  { value: 'ecom_express',label: 'Ecom Express' },
];

const CourierModal = ({ isOpen, onClose, courier, onSave, loading }) => {
  const [formData, setFormData] = useState({
    name: '',
    display_name: '',
    courier_type: 'standard',
    api_key: '',
    api_secret: '',
    api_token: '',
    customer_code: '',
    account_number: '',
    is_active: true,
    is_cod_available: false,
    test_mode: true,
    markup_percentage: 0,
  });
  const [showSecrets, setShowSecrets] = useState({});

  useEffect(() => {
    if (courier) {
      setFormData({
        name: courier.name || '',
        display_name: courier.display_name || '',
        courier_type: courier.courier_type || 'standard',
        api_key: '',
        api_secret: '',
        api_token: '',
        customer_code: '',
        account_number: '',
        is_active: courier.is_active !== undefined ? courier.is_active : true,
        is_cod_available: courier.is_cod_available || false,
        test_mode: courier.test_mode !== undefined ? courier.test_mode : true,
        markup_percentage: courier.markup_percentage || 0,
      });
    } else {
      setFormData({
        name: '', display_name: '', courier_type: 'standard',
        api_key: '', api_secret: '', api_token: '', customer_code: '', account_number: '',
        is_active: true, is_cod_available: false, test_mode: true, markup_percentage: 0,
      });
    }
  }, [courier]);

  const set = (field, value) => setFormData(f => ({ ...f, [field]: value }));
  const toggleShow = (field) => setShowSecrets(s => ({ ...s, [field]: !s[field] }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  if (!isOpen) return null;

  const isEdit = !!courier;
  const hint = isEdit ? ' (leave blank to keep existing)' : '';

  const SecretInput = ({ label, field, placeholder, required }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}{required && !isEdit && <span className="text-red-500 ml-0.5">*</span>}
        {isEdit && <span className="text-xs text-gray-400 ml-1">(leave blank to keep existing)</span>}
      </label>
      <div className="relative">
        <input
          type={showSecrets[field] ? 'text' : 'password'}
          value={formData[field]}
          onChange={e => set(field, e.target.value)}
          className="w-full px-3 py-2 border rounded-lg pr-10 focus:ring-2 focus:ring-blue-500 text-sm"
          placeholder={placeholder}
          required={required && !isEdit}
        />
        <button type="button" onClick={() => toggleShow(field)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
          {showSecrets[field] ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
        </button>
      </div>
    </div>
  );

  const TextInput = ({ label, field, placeholder, required, type = 'text' }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}{required && !isEdit && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        type={type}
        value={formData[field]}
        onChange={e => set(field, e.target.value)}
        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
        placeholder={placeholder}
        required={required && !isEdit}
      />
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">
            {isEdit ? `Configure ${courier.display_name || courier.name}` : 'Add Courier'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <Close />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Courier + Display Name */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Courier Service <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.name}
                onChange={e => set('name', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                required
                disabled={isEdit}
              >
                <option value="">Select courier</option>
                {COURIERS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <TextInput label="Display Name" field="display_name" placeholder="e.g. DTDC Express" />
          </div>

          {/* Type + Markup */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Courier Type</label>
              <select value={formData.courier_type} onChange={e => set('courier_type', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 text-sm">
                <option value="standard">Standard</option>
                <option value="express">Express</option>
                <option value="same_day">Same Day</option>
                <option value="hyperlocal">Hyperlocal</option>
              </select>
            </div>
            <TextInput label="Markup %" field="markup_percentage" type="number" placeholder="0" />
          </div>

          {/* ── ParcelX credentials ── */}
          {formData.name === 'parcelx' && (
            <div className="space-y-4 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
              <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wide">
                ParcelX API Credentials
              </p>
              <p className="text-xs text-indigo-600">
                Get these from <strong>app.parcelx.in → Settings → API Docs</strong>
              </p>
              <SecretInput label="Access Key" field="api_key" placeholder="Enter access key" required />
              <SecretInput label="Secret Key" field="api_secret" placeholder="Enter secret key" required />
              <SecretInput label="Access Token" field="api_token" placeholder="Enter access token" required />
              <TextInput label="Default Pickup ID / Warehouse ID" field="account_number" placeholder="e.g. 1957" />
            </div>
          )}

          {/* ── DTDC credentials ── */}
          {formData.name === 'dtdc' && (
            <div className="space-y-4 p-4 bg-orange-50 rounded-xl border border-orange-100">
              <p className="text-xs font-semibold text-orange-700 uppercase tracking-wide">
                DTDC API Credentials
              </p>
              <p className="text-xs text-orange-600">
                Get these from <strong>DTDC Partner Portal → API Access</strong>. Use test mode for staging.
              </p>
              <SecretInput label="API Key" field="api_key" placeholder="Enter DTDC API key" required />
              <TextInput label="Customer Code" field="customer_code" placeholder="e.g. B12345" required />
              <TextInput label="Account Number (optional)" field="account_number" placeholder="DTDC account number" />
              <div className="text-xs text-orange-600 bg-orange-100 rounded-lg p-3">
                <strong>Test URL:</strong> blktracktestsvc.dtdc.com/dtdc-api<br />
                <strong>Live URL:</strong> blktracksvc.dtdc.com/dtdc-api
              </div>
            </div>
          )}

          {/* ── Delhivery credentials ── */}
          {formData.name === 'delhivery' && (
            <div className="space-y-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
              <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
                Delhivery API Credentials
              </p>
              <p className="text-xs text-blue-600">
                Get your token from <strong>Delhivery Partner Dashboard → API Settings</strong>
              </p>
              <SecretInput label="API Token" field="api_token" placeholder="Enter Delhivery API token" required />
              <TextInput label="Warehouse / Pickup Location Code (optional)" field="account_number" placeholder="e.g. DEL_WH_001" />
              <div className="text-xs text-blue-600 bg-blue-100 rounded-lg p-3">
                <strong>Staging:</strong> staging-express.delhivery.com/api<br />
                <strong>Production:</strong> track.delhivery.com/api
              </div>
            </div>
          )}

          {/* ── Other couriers ── */}
          {formData.name && !['parcelx', 'dtdc', 'delhivery'].includes(formData.name) && (
            <div className="space-y-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">API Credentials</p>
              <SecretInput label="API Key" field="api_key" placeholder="Enter API key" required />
              <SecretInput label="API Secret" field="api_secret" placeholder="Enter API secret" />
              <SecretInput label="API Token" field="api_token" placeholder="Enter API token (if applicable)" />
              <TextInput label="Customer / Account Code" field="customer_code" placeholder="Enter customer code" />
            </div>
          )}

          {/* Toggles */}
          <div className="flex items-center gap-6 pt-1">
            {[
              { field: 'is_active', label: 'Active' },
              { field: 'is_cod_available', label: 'COD Available' },
              { field: 'test_mode', label: 'Test Mode' },
            ].map(({ field, label }) => (
              <label key={field} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={formData[field]}
                  onChange={e => set(field, e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600" />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>

          {formData.test_mode && (
            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              ⚠️ Test Mode is ON — shipments will use the staging/sandbox API. Disable for live orders.
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={loading}
              className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50 text-sm font-medium">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium">
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Add Courier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourierModal;
