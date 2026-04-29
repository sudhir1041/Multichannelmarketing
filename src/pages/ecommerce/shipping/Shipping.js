import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { courierAPI } from '../../../services/api';
import CourierModal from '../../../components/CourierModal';
import {
  LocalShipping, Add as PlusIcon, Search, CheckCircle,
  Calculate, Settings, CompareArrows, Refresh,
  GpsFixed, Inventory, Warning, Print, TrackChanges,
} from '@mui/icons-material';


// ── Tab config ────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'couriers', label: 'Courier Partners', icon: '🚚' },
  { id: 'rates', label: 'Rate Calculator', icon: '💰' },
  { id: 'tracking', label: 'Tracking', icon: '📍' },
  { id: 'pincode', label: 'Pincode Check', icon: '📮' },
  { id: 'active', label: 'Active Couriers', icon: '✅' },
  { id: 'manifest', label: 'Manifest', icon: '📋' },
  { id: 'ndr', label: 'NDR', icon: '⚠️' },
  { id: 'shipment', label: 'Shipment Details', icon: '📦' },
];

// ── Helper components ─────────────────────────────────────────────────────────
const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl border border-gray-200 shadow-sm p-6 ${className}`}>{children}</div>
);

const SectionTitle = ({ icon, children }) => (
  <h2 className="text-base font-bold text-gray-800 mb-5 flex items-center gap-2">
    <span className="text-lg">{icon}</span> {children}
  </h2>
);

const InputField = ({ label, required, ...props }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
      {label}{required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
    <input
      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 bg-gray-50/50 transition-shadow"
      {...props}
    />
  </div>
);

const Btn = ({ children, variant = 'primary', loading, ...props }) => {
  const styles = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow',
    outline: 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50',
    danger: 'bg-red-500 hover:bg-red-600 text-white shadow',
  };
  return (
    <button
      className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 ${styles[variant]}`}
      disabled={loading}
      {...props}
    >
      {loading && <Refresh className="animate-spin !text-[16px]" />}
      {children}
    </button>
  );
};

const JsonViewer = ({ data }) => (
  <pre className="bg-gray-900 text-green-400 text-xs p-4 rounded-xl overflow-auto max-h-80 font-mono leading-relaxed">
    {JSON.stringify(data, null, 2)}
  </pre>
);

const StatusBadge = ({ ok, label }) => (
  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${ok ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-600 border-red-200'
    }`}>
    {ok ? <CheckCircle style={{ fontSize: 14 }} /> : <Warning style={{ fontSize: 14 }} />}
    {label}
  </span>
);

// ─────────────────────────────────────────────────────────────────────────────
const Shipping = () => {
  const [activeTab, setActiveTab] = useState('couriers');
  const [couriers, setCouriers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCourierModal, setShowCourierModal] = useState(false);
  const [selectedCourier, setSelectedCourier] = useState(null);

  // Rate Calc — exact ParcelX v3 fields
  const [rateForm, setRateForm] = useState({
    source_pincode: '',
    destination_pincode: '',
    express_type: 'surface',
    payment_mode: 'Prepaid',
    cod_amount: '0',
    invoice_amount: '',
    courier_type: '1',
    shipment_weight: '',
    shipment_length: '',
    shipment_width: '',
    shipment_height: '',
  });
  const [rates, setRates] = useState([]);
  const [dtdcRates, setDtdcRates] = useState([]);
  const [rateError, setRateError] = useState('');
  const [dtdcRateError, setDtdcRateError] = useState('');
  const [rateApiInputWeight, setRateApiInputWeight] = useState(null);

  // Tracking
  const [trackAwb, setTrackAwb] = useState('');
  const [trackProvider, setTrackProvider] = useState('parcelx');
  const [trackResult, setTrackResult] = useState(null);

  // Pincode
  const [pincodeForm, setPincodeForm] = useState({ pincode: '', provider: 'parcelx', origin_pincode: '' });
  const [pincodeResult, setPincodeResult] = useState(null);

  // Active Couriers
  const [activeCouriers, setActiveCouriers] = useState(null);
  const [activeCouriersUpdatedAt, setActiveCouriersUpdatedAt] = useState(null);


  // Manifest
  const [manifestForm, setManifestForm] = useState({ pickup_date: '', pickup_address_id: '' });
  const [manifest, setManifest] = useState(null);

  // NDR
  const [ndrList, setNdrList] = useState(null);
  const [ndrPage, setNdrPage] = useState(1);
  const [ndrAction, setNdrAction] = useState({ awb_number: '', action: 'REATTEMPT', reattempt_date: '', remarks: '', address: '', phone: '' });
  const [ndrResult, setNdrResult] = useState(null);
  const [showNdrModal, setShowNdrModal] = useState(false);

  // Shipment Details
  const [shipForm, setShipForm] = useState({ awb: '', order_id: '' });
  const [shipDetail, setShipDetail] = useState(null);

  useEffect(() => {
    fetchCouriers();
    fetchActiveCouriers(); // auto-load so data persists across tab switches
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const fetchCouriers = async () => {
    setLoading(true);
    try {
      const r = await courierAPI.getCouriers();
      if (r.ok) { const d = await r.json(); setCouriers(d.results || d || []); }
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleSaveCourier = async (data) => {
    setLoading(true);
    try {
      const r = selectedCourier
        ? await courierAPI.updateCourier(selectedCourier.id, data)
        : await courierAPI.createCourier(data);
      if (r.ok) {
        toast.success(selectedCourier ? 'Courier updated' : 'Courier added');
        fetchCouriers(); setShowCourierModal(false); setSelectedCourier(null);
      } else { const e = await r.json(); toast.error(e.error || 'Save failed'); }
    } catch (e) { toast.error(e.message); }
    setLoading(false);
  };

  const handleTestConnection = async (courier) => {
    toast.info(`Testing ${courier.display_name || courier.name}...`);
    try {
      const r = await courierAPI.testCourierConnection(courier.id, '110001');
      const d = await r.json();
      if (d.serviceable || d.success || d.data?.success) {
        toast.success(`✅ ${courier.display_name || courier.name} — Connected & Serviceable!`);
      } else {
        toast.warning(`⚠️ ${courier.display_name || courier.name} — Not serviceable for 110001. Check token.`);
      }
    } catch (e) { toast.error('Connection test failed: ' + e.message); }
  };

  // ── Rate Calc ───────────────────────────────────────────────────────────────
  const calcRates = async () => {
    const { source_pincode, destination_pincode, shipment_weight } = rateForm;
    if (!source_pincode || !destination_pincode || !shipment_weight) {
      toast.warning('Source pincode, destination pincode and weight are required');
      return;
    }
    setLoading(true);
    setRates([]); setDtdcRates([]); setRateError(''); setDtdcRateError(''); setRateApiInputWeight(null);

    const [pxResult, dtdcResult] = await Promise.allSettled([
      courierAPI.parcelx.rates(rateForm).then(r => r.json()),
      courierAPI.parcelx.dtdcRates({
        pickup_pincode: source_pincode,
        delivery_pincode: destination_pincode,
        weight: shipment_weight,
      }).then(r => r.json()),
    ]);

    if (pxResult.status === 'fulfilled') {
      const d = pxResult.value;
      const list = d.data || d.rates || (Array.isArray(d) ? d : []);
      if (list.length > 0) {
        setRates(list);
        setRateApiInputWeight(parseFloat(d._input_weight || shipment_weight));
      } else {
        setRateError(d.error || d.responsemsg || 'No ParcelX rates — check your token');
      }
    } else {
      setRateError('ParcelX fetch failed: ' + pxResult.reason?.message);
    }

    if (dtdcResult.status === 'fulfilled') {
      const d = dtdcResult.value;
      const list = d.data || d.rates || (Array.isArray(d) ? d : []);
      if (list.length > 0) {
        setDtdcRates(list);
      } else if (d.error) {
        setDtdcRateError(d.error || 'No DTDC rates — configure DTDC in Courier Settings');
      }
    } else {
      setDtdcRateError('DTDC fetch failed: ' + dtdcResult.reason?.message);
    }

    if (pxResult.status === 'fulfilled' || dtdcResult.status === 'fulfilled') {
      toast.success('Rates loaded');
    }
    setLoading(false);
  };

  // ── Tracking ────────────────────────────────────────────────────────────────
  const doTrack = async () => {
    if (!trackAwb) { toast.warning('Enter AWB'); return; }
    setLoading(true); setTrackResult(null);
    try {
      const r = await courierAPI.parcelx.tracking(trackAwb, trackProvider);
      setTrackResult(await r.json());
    } catch (e) { toast.error('Tracking failed: ' + e.message); }
    setLoading(false);
  };

  // ── Pincode ─────────────────────────────────────────────────────────────────
  const checkPincode = async () => {
    if (!pincodeForm.pincode) { toast.warning('Enter pincode'); return; }
    setLoading(true); setPincodeResult(null);
    try {
      const r = await courierAPI.parcelx.pincode(pincodeForm);
      setPincodeResult(await r.json());
    } catch (e) { toast.error('Pincode check failed: ' + e.message); }
    setLoading(false);
  };

  // ── Active Couriers ─────────────────────────────────────────────────────────
  const fetchActiveCouriers = async () => {
    setLoading(true);
    // Do NOT null-out activeCouriers — keep showing stale data while refreshing
    try {
      const r = await courierAPI.parcelx.activeCouriers();
      const d = await r.json();
      setActiveCouriers(d);
      setActiveCouriersUpdatedAt(new Date());
    } catch (e) { toast.error('Failed to fetch: ' + e.message); }
    setLoading(false);
  };


  // ── Manifest ────────────────────────────────────────────────────────────────
  const fetchManifest = async () => {
    setLoading(true); setManifest(null);
    try {
      const r = await courierAPI.parcelx.manifest(manifestForm);
      setManifest(await r.json());
    } catch (e) { toast.error('Manifest fetch failed: ' + e.message); }
    setLoading(false);
  };

  // ── NDR ─────────────────────────────────────────────────────────────────────
  const fetchNDR = async (page = 1, ndr_type = 'ACTIVE') => {
    setLoading(true); setNdrList(null);
    try {
      const r = await courierAPI.parcelx.ndr(page, ndr_type);
      setNdrList(await r.json()); setNdrPage(page);
    } catch (e) { toast.error('NDR fetch failed: ' + e.message); }
    setLoading(false);
  };

  const submitNdrAction = async () => {
    if (!ndrAction.awb_number) { toast.warning('Enter AWB number'); return; }
    setLoading(true); setNdrResult(null);
    try {
      const payload = {
        waybill: ndrAction.awb_number,
        awb_number: ndrAction.awb_number,
        action: ndrAction.action.toUpperCase(),
        remarks: ndrAction.remarks,
        remark: ndrAction.remarks,
        phone: ndrAction.phone,
        address: ndrAction.address,
        reattempt_date: ndrAction.reattempt_date,
      };
      const r = await courierAPI.parcelx.ndrAction(payload);
      const d = await r.json();
      setNdrResult(d);
      if (d.status || d.success) {
        toast.success('NDR action submitted successfully!');
        fetchNDR(ndrPage); // refresh list
      } else {
        toast.warning(d.responsemsg || d.error || 'Action may not have been processed');
      }
    } catch (e) { toast.error('NDR action failed: ' + e.message); }
    setLoading(false);
  };

  const openNdrModal = (awb, action) => {
    setNdrAction({ awb_number: awb, action, reattempt_date: '', remarks: '', address: '', phone: '' });
    setNdrResult(null);
    setShowNdrModal(true);
  };

  // ── Shipment Details ────────────────────────────────────────────────────────
  const fetchShipmentDetails = async () => {
    if (!shipForm.awb && !shipForm.order_id) { toast.warning('Enter AWB or Order ID'); return; }
    setLoading(true); setShipDetail(null);
    try {
      const r = await courierAPI.parcelx.shipmentDetails(shipForm);
      setShipDetail(await r.json());
    } catch (e) { toast.error('Fetch failed: ' + e.message); }
    setLoading(false);
  };

  // ── TAB RENDERS ──────────────────────────────────────────────────────────────

  // 1. Courier Partners
  const renderCouriers = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{couriers.length} courier partner(s) configured</p>
        <Btn variant="primary" onClick={() => { setSelectedCourier(null); setShowCourierModal(true); }}>
          <PlusIcon style={{ fontSize: 18 }} /> Add Courier
        </Btn>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {couriers.map(c => (
          <Card key={c.id} className="hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${
                    c.is_active
                      ? c.name === 'dtdc' ? 'bg-orange-50' : c.name === 'delhivery' ? 'bg-blue-50' : 'bg-indigo-50'
                      : 'bg-gray-100'
                  }`}>
                  {c.name === 'parcelx' ? '🚀' : c.name === 'dtdc' ? '🏍' : c.name === 'delhivery' ? '🚛' : '🚚'}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">{c.display_name || c.name}</h3>
                  <p className="text-xs text-gray-400 capitalize">{c.courier_type}</p>
                </div>
              </div>
              <StatusBadge ok={c.is_active} label={c.is_active ? 'Active' : 'Inactive'} />
            </div>
            <div className="space-y-1.5 text-xs mb-4">
              {[
                ['Credentials', c.has_credentials ? '✓ Configured' : '✗ Not set'],
                ['COD', c.is_cod_available ? 'Available' : 'N/A'],
                ['Test Mode', c.test_mode ? 'Yes' : 'No'],
                c.markup_percentage > 0 && ['Markup', `${c.markup_percentage}%`],
              ].filter(Boolean).map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-gray-400 font-medium">{k}</span>
                  <span className="font-semibold text-gray-700">{v}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setSelectedCourier(c); setShowCourierModal(true); }}
                className="flex-1 py-2 text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg border border-indigo-100 flex items-center justify-center gap-1 transition-colors">
                <Settings style={{ fontSize: 15 }} /> Configure
              </button>
              <button
                onClick={() => handleTestConnection(c)}
                disabled={!c.is_active}
                className="py-2 px-3 text-xs font-bold bg-green-50 hover:bg-green-100 text-green-700 rounded-lg border border-green-100 flex items-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                <CheckCircle style={{ fontSize: 14 }} /> Test
              </button>
            </div>
          </Card>
        ))}
        {couriers.length === 0 && (
          <div className="col-span-3 py-20 text-center">
            <LocalShipping className="text-gray-300 mx-auto mb-3" style={{ fontSize: 48 }} />
            <p className="text-gray-500 font-semibold mb-4">No couriers configured yet</p>
            <Btn onClick={() => setShowCourierModal(true)}>Add first courier</Btn>
          </div>
        )}
      </div>
    </div>
  );

  // 2. Rate Calculator
  const renderRates = () => {
    const rf = rateForm;
    const allRates = [
      ...rates.map(r => ({ ...r, _provider: 'parcelx' })),
      ...dtdcRates.map(r => ({ ...r, _provider: 'dtdc', courier_name: r.courier_name || r.service_name || 'DTDC', total_amount: r.total_amount || r.total_charges || r.rate || 0 })),
    ];
    const cheapest = allRates.length ? Math.min(...allRates.map(r => r.total_amount || r.charges_total || 0)) : null;

    return (
      <div className="space-y-6">
        {/* Input Card */}
        <Card>
          <SectionTitle icon="💰">Rate Calculator</SectionTitle>

          {/* Row 1: Pincodes + type */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <InputField label="Source Pincode" required value={rf.source_pincode}
              onChange={e => setRateForm({ ...rf, source_pincode: e.target.value })} placeholder="110019" />
            <InputField label="Destination Pincode" required value={rf.destination_pincode}
              onChange={e => setRateForm({ ...rf, destination_pincode: e.target.value })} placeholder="462001" />
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Express Type</label>
              <select value={rf.express_type} onChange={e => setRateForm({ ...rf, express_type: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-400 bg-gray-50/50">
                <option value="surface">Surface</option>
                <option value="express">Express</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Payment Mode</label>
              <select value={rf.payment_mode} onChange={e => setRateForm({
                ...rf,
                payment_mode: e.target.value,
                cod_amount: e.target.value === 'Prepaid' ? '0' : rf.cod_amount
              })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-400 bg-gray-50/50">
                <option value="Prepaid">Prepaid</option>
                <option value="Cod">COD</option>
              </select>
            </div>
          </div>

          {/* Row 2: Dimensions + amounts */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 mb-5">
            <InputField label="Weight (kg) *" type="number" step="0.1" value={rf.shipment_weight}
              onChange={e => setRateForm({ ...rf, shipment_weight: e.target.value })} placeholder="1.0" />
            <InputField label="Length (cm)" type="number" step="0.1" value={rf.shipment_length}
              onChange={e => setRateForm({ ...rf, shipment_length: e.target.value })} placeholder="10" />
            <InputField label="Width (cm)" type="number" step="0.1" value={rf.shipment_width}
              onChange={e => setRateForm({ ...rf, shipment_width: e.target.value })} placeholder="8" />
            <InputField label="Height (cm)" type="number" step="0.1" value={rf.shipment_height}
              onChange={e => setRateForm({ ...rf, shipment_height: e.target.value })} placeholder="5" />
            <InputField label="Invoice Amt (₹)" type="number" value={rf.invoice_amount}
              onChange={e => setRateForm({ ...rf, invoice_amount: e.target.value })} placeholder="500" />
            <InputField label={`COD Amt (₹)${rf.payment_mode === 'Cod' ? ' *' : ''}`}
              type="number" value={rf.cod_amount}
              disabled={rf.payment_mode === 'Prepaid'}
              onChange={e => setRateForm({ ...rf, cod_amount: e.target.value })} placeholder="0" />
          </div>

          <div className="flex items-center gap-4">
            <Btn variant="success" loading={loading} onClick={calcRates}>
              <CompareArrows style={{ fontSize: 18 }} /> Compare Rates
            </Btn>
            <button onClick={() => {
              setRates([]); setDtdcRates([]); setRateError(''); setDtdcRateError('');
              setRateForm({
                source_pincode: '', destination_pincode: '', express_type: 'surface',
                payment_mode: 'Prepaid', cod_amount: '0', invoice_amount: '',
                courier_type: '1', shipment_weight: '', shipment_length: '', shipment_width: '', shipment_height: ''
              });
            }} className="text-xs text-gray-400 hover:text-gray-600 underline">Reset</button>
          </div>
        </Card>

        {/* Errors */}
        {(rateError || dtdcRateError) && (
          <div className="space-y-2">
            {rateError && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
                <Warning className="text-red-400 mt-0.5" style={{ fontSize: 20 }} />
                <p className="text-sm font-semibold text-red-700">ParcelX: {rateError}</p>
              </div>
            )}
            {dtdcRateError && (
              <div className="rounded-xl bg-orange-50 border border-orange-200 p-4 flex items-start gap-3">
                <Warning className="text-orange-400 mt-0.5" style={{ fontSize: 20 }} />
                <div>
                  <p className="text-sm font-semibold text-orange-700">DTDC: {dtdcRateError}</p>
                  <p className="text-xs text-orange-500 mt-0.5">
                    <button onClick={() => setActiveTab('couriers')} className="underline font-semibold">Configure DTDC in Courier Settings</button>
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Results */}
        {(rates.length > 0 || dtdcRates.length > 0) && (
          <Card>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                All Courier Rates
                <span className="text-xs text-gray-400 font-normal">({rates.length + dtdcRates.length} options • {rf.source_pincode} → {rf.destination_pincode} • {rf.shipment_weight} kg)</span>
              </h3>
              <span className="text-xs text-gray-400">Sorted by total price</span>
            </div>

            {/* Column headers */}
            <div className="hidden md:grid grid-cols-[1fr_auto_auto_auto] gap-3 px-4 mb-2">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Courier</span>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide text-right w-28">Per kg Rate</span>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide text-right w-36">Calculated Total</span>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide text-right w-36">Quoted Total (incl. GST)</span>
            </div>

            {/* Courier rows — ParcelX + DTDC merged and sorted */}
            <div className="space-y-2">
              {allRates.sort((a, b) => (a.total_amount || 0) - (b.total_amount || 0)).map((r, i) => {
                const isCheapest = (r.total_amount || r.charges_total || 0) === cheapest;

                const inputWeight = parseFloat(rf.shipment_weight) || 1;
                const totalAmt = parseFloat(r.total_amount || 0);
                const baseAmt = parseFloat(r.charges_total || 0);
                const gstAmt = parseFloat(r.gst_amount || 0);

                // 1. Use native ParcelX per-kg field if available
                // 2. Use applicable/billable weight from API (_input_weight) for fallback division
                // 3. Last resort: divide by user-input weight
                const nativePerKg = parseFloat(r.rate_per_kg || r.per_kg_rate || r.rate || 0);
                const billableWt = parseFloat(r.applicable_weight || r.charged_weight || r.billable_weight || rateApiInputWeight || inputWeight);
                const perKg = nativePerKg > 0 ? nativePerKg : (baseAmt > 0 && billableWt > 0 ? baseAmt / billableWt : 0);
                const calcTotal = perKg * billableWt; // = baseAmt when derived from it

                return (
                  <div key={i} className={`rounded-xl border p-4 transition-all ${isCheapest
                    ? 'bg-green-50 border-green-300 ring-1 ring-green-200'
                    : 'bg-white border-gray-100 hover:border-indigo-200'
                    }`}>
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      {/* Left: courier info */}
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-base font-black ${
                            isCheapest ? 'bg-green-500 text-white' : r._provider === 'dtdc' ? 'bg-orange-100 text-orange-700' : 'bg-indigo-100 text-indigo-700'
                          } flex-shrink-0`}>
                          {isCheapest ? '🏆' : r._provider === 'dtdc' ? '🏍' : r.courier_name?.charAt(0) || '?'}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-bold text-sm text-gray-900 truncate">{r.courier_name}</p>
                            {isCheapest && <span className="text-[10px] font-black text-green-700 bg-green-100 border border-green-200 px-1.5 py-0.5 rounded-md">CHEAPEST</span>}
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                              r._provider === 'dtdc' ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                            }`}>{r._provider === 'dtdc' ? 'DTDC' : 'ParcelX'}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <span className="text-xs text-gray-400">{r.courier_code}</span>
                            {r.zone && <span className="text-xs text-gray-500 font-medium">Zone {r.zone}</span>}
                            {r.base_weight && <span className="text-xs text-gray-400">Min: {r.base_weight} kg</span>}
                          </div>
                        </div>
                      </div>

                      {/* Right: 3-column pricing */}
                      <div className="flex items-center gap-3 sm:gap-6 flex-shrink-0">
                        {/* Per-kg rate */}
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Per kg</p>
                          <p className="text-base font-bold text-gray-700">
                            ₹{perKg > 0 ? perKg.toFixed(2) : '—'}
                          </p>
                          <p className="text-[10px] text-gray-400">excl. GST</p>
                        </div>

                        {/* Divider */}
                        <div className="w-px h-10 bg-gray-200 hidden sm:block" />

                        {/* Calculated total = weight × per-kg */}
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                            {billableWt !== inputWeight
                              ? <>{billableWt} kg <span className="text-gray-300">(vol)</span> × ₹{perKg > 0 ? perKg.toFixed(0) : '?'}</>
                              : <>{billableWt} kg × ₹{perKg > 0 ? perKg.toFixed(0) : '?'}</>
                            }
                          </p>
                          <p className="text-base font-bold text-indigo-700">
                            ₹{calcTotal > 0 ? calcTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
                          </p>
                          <p className="text-[10px] text-gray-400">freight only</p>
                        </div>


                        {/* Divider */}
                        <div className="w-px h-10 bg-gray-200 hidden sm:block" />

                        {/* Quoted total with GST */}
                        <div className={`text-right rounded-xl px-3 py-2 ${isCheapest ? 'bg-green-100' : 'bg-gray-50'}`}>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Total (incl. GST)</p>
                          <p className="text-xl font-black text-gray-900">
                            ₹{totalAmt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </p>
                          <p className="text-[10px] text-gray-400">GST ₹{gstAmt.toFixed(2)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary footer */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
              <span>
                {rf.shipment_weight} kg · {rf.source_pincode} → {rf.destination_pincode}
                {rates.length > 0 && <span className="ml-2 text-indigo-500">{rates.length} ParcelX</span>}
                {dtdcRates.length > 0 && <span className="ml-2 text-orange-500">{dtdcRates.length} DTDC</span>}
              </span>
              <span className="font-semibold text-gray-600">
                Best: ₹{cheapest?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </Card>
        )}

      </div>
    );
  };

  // 3. Tracking
  const renderTracking = () => {
    // Status → colour mapping
    const statusColor = (title = '') => {
      const t = title.toLowerCase();
      if (t.includes('deliver')) return { dot: 'bg-green-500', text: 'text-green-700', bg: 'bg-green-50 border-green-200' };
      if (t.includes('transit')) return { dot: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' };
      if (t.includes('picked')) return { dot: 'bg-indigo-500', text: 'text-indigo-700', bg: 'bg-indigo-50 border-indigo-200' };
      if (t.includes('manifest')) return { dot: 'bg-purple-500', text: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' };
      if (t.includes('ndr') || t.includes('failed') || t.includes('return'))
        return { dot: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50 border-red-200' };
      if (t.includes('out for')) return { dot: 'bg-orange-500', text: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' };
      return { dot: 'bg-gray-400', text: 'text-gray-600', bg: 'bg-gray-50 border-gray-200' };
    };

    const fmt = (dt) => {
      if (!dt) return '';
      const d = new Date(dt.replace(' ', 'T'));
      return isNaN(d) ? dt : d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    const cs = trackResult?.current_status;
    const events = trackResult?.data || [];
    const csColor = cs ? statusColor(cs.status_title) : {};

    return (
      <div className="space-y-6">
        {/* Search */}
        <Card>
          <SectionTitle icon="📍">Track Shipment</SectionTitle>
          <div className="flex gap-3 items-end flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <InputField label="AWB / Tracking Number" required value={trackAwb}
                onChange={e => setTrackAwb(e.target.value)} placeholder="Enter AWB number"
                onKeyDown={e => e.key === 'Enter' && doTrack()} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Provider</label>
              <select value={trackProvider} onChange={e => setTrackProvider(e.target.value)}
                className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-400 bg-gray-50/50">
                <option value="parcelx">ParcelX</option>
                <option value="dtdc">DTDC</option>
              </select>
            </div>
            <Btn variant="primary" loading={loading} onClick={doTrack}>
              <TrackChanges style={{ fontSize: 18 }} /> Track
            </Btn>
          </div>
        </Card>

        {/* Results */}
        {trackResult && (
          <>
            {/* Current Status Hero */}
            {cs && (
              <Card>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">AWB #{cs.awb}</p>
                    <h2 className="text-xl font-black text-gray-900 mb-1">{cs.status_description}</h2>
                    <p className="text-sm text-gray-500 flex items-center gap-1.5">
                      <GpsFixed style={{ fontSize: 14 }} /> {cs.status_location}
                    </p>
                    {cs.event_date && (
                      <p className="text-xs text-gray-400 mt-1">{fmt(cs.event_date)}</p>
                    )}
                  </div>
                  <span className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-black border ${csColor.bg} ${csColor.text}`}>
                    {cs.status_title?.toUpperCase()}
                  </span>
                </div>

                {/* Progress bar (simple step tracker) */}
                {(() => {
                  const steps = ['Manifested', 'Picked', 'In Transit', 'Out For Delivery', 'Delivered'];
                  const currentIdx = steps.findIndex(s =>
                    cs.status_title?.toLowerCase().includes(s.toLowerCase().split(' ')[0])
                  );
                  return (
                    <div className="mt-6">
                      <div className="flex items-center justify-between">
                        {steps.map((step, i) => {
                          const done = i <= currentIdx;
                          const current = i === currentIdx;
                          return (
                            <div key={step} className="flex flex-col items-center flex-1">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 transition-all ${done
                                ? current
                                  ? 'bg-indigo-600 border-indigo-600 text-white ring-4 ring-indigo-100'
                                  : 'bg-green-500 border-green-500 text-white'
                                : 'bg-white border-gray-200 text-gray-300'
                                }`}>
                                {done && !current ? '✓' : i + 1}
                              </div>
                              <p className={`text-[10px] text-center mt-1.5 font-semibold leading-tight max-w-[60px] ${done ? 'text-gray-700' : 'text-gray-300'}`}>
                                {step}
                              </p>
                              {/* connector */}
                              {i < steps.length - 1 && (
                                <div className="hidden" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                      {/* Connector line behind circles */}
                      <div className="relative -mt-10 mb-6 px-3">
                        <div className="h-0.5 bg-gray-100 w-full" />
                        <div className={`h-0.5 bg-green-400 absolute top-0 left-3 transition-all`}
                          style={{ width: `${Math.max(0, currentIdx) / (steps.length - 1) * 100}%` }} />
                      </div>
                    </div>
                  );
                })()}
              </Card>
            )}

            {/* Event Timeline */}
            {events.length > 0 && (
              <Card>
                <h3 className="font-bold text-gray-800 mb-5 flex items-center gap-2">
                  <TrackChanges className="text-indigo-500" style={{ fontSize: 20 }} />
                  Tracking History
                  <span className="text-xs text-gray-400 font-normal">({events.length} events)</span>
                </h3>
                <div className="relative">
                  {/* Vertical line */}
                  <div className="absolute left-[17px] top-2 bottom-2 w-0.5 bg-gray-100" />

                  <div className="space-y-0">
                    {events.map((ev, i) => {
                      const col = statusColor(ev.status_title);
                      const isFirst = i === 0;
                      return (
                        <div key={i} className="flex gap-4 relative pb-5 last:pb-0">
                          {/* Dot */}
                          <div className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center border-2 border-white shadow-sm flex-shrink-0 ${isFirst ? 'bg-indigo-600' : col.dot
                            }`}>
                            <span className="text-white text-[10px] font-black">
                              {isFirst ? '●' : '○'}
                            </span>
                          </div>

                          {/* Content */}
                          <div className={`flex-1 rounded-xl border p-3.5 ${isFirst ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-gray-100'}`}>
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div>
                                <p className={`text-sm font-bold ${isFirst ? 'text-indigo-800' : 'text-gray-800'}`}>
                                  {ev.status_description}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                                  <GpsFixed style={{ fontSize: 11 }} /> {ev.status_location}
                                </p>
                              </div>
                              <div className="text-right flex-shrink-0">
                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border ${col.bg} ${col.text}`}>
                                  {ev.status_title}
                                </span>
                                <p className="text-[11px] text-gray-400 mt-1">{fmt(ev.event_date)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
            )}

            {/* Fallback for non-standard response */}
            {!cs && events.length === 0 && (
              <Card>
                <p className="text-sm text-gray-500 text-center py-6">No tracking events found for this AWB.</p>
              </Card>
            )}
          </>
        )}
      </div>
    );
  };

  // 4. Pincode Check
  const renderPincode = () => {
    const isServiceable = pincodeResult &&
      (pincodeResult.serviceable === true || pincodeResult.status === true ||
        String(pincodeResult.status) === 'true' || pincodeResult.success === true ||
        pincodeResult.data?.serviceable === true);
    const isPincodeError = pincodeResult && (pincodeResult.success === false || pincodeResult.error);
    const details = pincodeResult?.data || pincodeResult || {};

    return (
      <div className="space-y-6">
        <Card>
          <SectionTitle icon="📮">Pincode Serviceability</SectionTitle>
          <p className="text-xs text-gray-400 mb-4">Check if a pincode is deliverable by ParcelX or DTDC.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            <InputField label="Pincode *" required value={pincodeForm.pincode}
              onChange={e => setPincodeForm({ ...pincodeForm, pincode: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && checkPincode()}
              placeholder="e.g. 462022" />
            <InputField label="Origin Pincode (DTDC only)" value={pincodeForm.origin_pincode}
              onChange={e => setPincodeForm({ ...pincodeForm, origin_pincode: e.target.value })} placeholder="110001" />
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Provider</label>
              <select value={pincodeForm.provider} onChange={e => setPincodeForm({ ...pincodeForm, provider: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-400 bg-gray-50/50">
                <option value="parcelx">ParcelX</option>
                <option value="dtdc">DTDC</option>
              </select>
            </div>
          </div>
          <Btn variant="primary" loading={loading} onClick={checkPincode}>
            <GpsFixed style={{ fontSize: 18 }} /> Check Serviceability
          </Btn>
        </Card>

        {/* Error state */}
        {pincodeResult && isPincodeError && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0 text-xl">❌</div>
            <div className="flex-1">
              <p className="font-bold text-red-700">Serviceability Check Failed</p>
              <p className="text-sm text-red-500 mt-1">
                {Array.isArray(pincodeResult.detail?.responsemsg)
                  ? pincodeResult.detail.responsemsg.join(', ')
                  : (pincodeResult.detail?.responsemsg || pincodeResult.error || 'Could not check serviceability. Verify your ParcelX access token.')}
              </p>
              {(pincodeResult.error || '').includes('403') && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-xs font-bold text-amber-700">⚠️ 403 Forbidden — Check:</p>
                  <ul className="text-xs text-amber-600 mt-1 space-y-0.5 list-disc list-inside">
                    <li>Your ParcelX Access Token is valid</li>
                    <li>The pincode entered is a valid 6-digit Indian pincode</li>
                  </ul>
                  <a href="#" onClick={e => { e.preventDefault(); setActiveTab('couriers'); }}
                    className="text-xs font-bold text-amber-700 underline mt-2 block">→ Update Token in Courier Settings</a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Success state */}
        {pincodeResult && !isPincodeError && (
          <Card>
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">
                  {pincodeForm.provider === 'dtdc' ? 'DTDC' : 'ParcelX'} — Result
                </p>
                <h3 className="font-black text-gray-900 text-2xl">📮 {pincodeForm.pincode}</h3>
                {(details.city || details.district || details.state) && (
                  <p className="text-sm text-gray-500 mt-1">
                    {[details.city, details.district, details.state].filter(Boolean).join(', ')}
                  </p>
                )}
              </div>
              <span className={`px-4 py-2 rounded-xl text-sm font-black border ${isServiceable ? 'bg-green-50 border-green-300 text-green-700' : 'bg-red-50 border-red-200 text-red-600'
                }`}>
                {isServiceable ? '✅ Serviceable' : '❌ Not Serviceable'}
              </span>
            </div>

            {/* Feature chips */}
            <div className="flex flex-wrap gap-2 mt-5">
              {[
                details.cod_available != null && { ok: details.cod_available, text: details.cod_available ? 'COD Available' : 'No COD' },
                details.prepaid_available != null && { ok: details.prepaid_available, text: details.prepaid_available ? 'Prepaid Available' : 'No Prepaid' },
                details.pickup_available != null && { ok: details.pickup_available, text: details.pickup_available ? 'Pickup Available' : 'No Pickup' },
                details.express_available != null && { ok: details.express_available, text: details.express_available ? 'Express Available' : 'No Express' },
              ].filter(Boolean).map((chip, i) => (
                <span key={i} className={`text-xs font-semibold px-3 py-1.5 rounded-lg border ${chip.ok ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-gray-200 text-gray-500'
                  }`}>
                  {chip.ok ? '✓' : '✗'} {chip.text}
                </span>
              ))}
              {details.courier_name && (
                <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700">
                  🚚 {details.courier_name}
                </span>
              )}
              {(details.tat || details.delivery_days) && (
                <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-purple-50 border border-purple-100 text-purple-700">
                  ⏱ TAT: {details.tat || details.delivery_days} day(s)
                </span>
              )}
            </div>

            {pincodeResult.responsemsg && (
              <p className="text-xs text-gray-400 mt-4">{
                Array.isArray(pincodeResult.responsemsg) ? pincodeResult.responsemsg.join(', ') : pincodeResult.responsemsg
              }</p>
            )}
          </Card>
        )}
      </div>
    );
  };

  // 5. Active Couriers
  const renderActiveCouriers = () => {
    const list = activeCouriers?.data
      || activeCouriers?.couriers
      || (Array.isArray(activeCouriers) ? activeCouriers : []);
    const isError = activeCouriers && !list.length &&
      (activeCouriers.status === false || activeCouriers.success === false);
    const fmt = (d) => d ? d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';

    return (
      <div className="space-y-6">
        <Card>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <SectionTitle icon="✅">Active Courier List (ParcelX)</SectionTitle>
              {activeCouriersUpdatedAt && (
                <p className="text-xs text-gray-400 -mt-1">
                  Last updated: <strong>{fmt(activeCouriersUpdatedAt)}</strong>
                  {loading && <span className="ml-2 text-indigo-400 animate-pulse">Refreshing...</span>}
                </p>
              )}
            </div>
            <Btn variant="success" loading={loading} onClick={fetchActiveCouriers}>
              <Refresh style={{ fontSize: 18 }} /> Refresh
            </Btn>
          </div>
        </Card>

        {/* Loading skeleton (only on first load) */}
        {!activeCouriers && loading && (
          <Card>
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          </Card>
        )}

        {/* Error */}
        {isError && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
            <Warning className="text-amber-500 mt-0.5" style={{ fontSize: 20 }} />
            <div>
              <p className="font-bold text-amber-700 text-sm">Could not load active couriers</p>
              <p className="text-xs text-amber-600 mt-0.5">
                {activeCouriers?.error || activeCouriers?.responsemsg || 'Check your ParcelX Access Token in Courier Settings'}
              </p>
              <a href="#" onClick={e => { e.preventDefault(); setActiveTab('couriers'); }}
                className="text-xs font-bold text-amber-700 underline mt-1 block">→ Go to Courier Settings</a>
            </div>
          </div>
        )}

        {/* Courier list */}
        {list.length > 0 && (
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">{list.length} Active Courier(s)</h3>
              <span className="text-xs text-green-600 font-semibold bg-green-50 border border-green-200 px-2 py-0.5 rounded-lg">● Live</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {list.map((c, i) => (
                <div key={i} className="flex items-center gap-3 p-3.5 bg-gray-50 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all">
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center text-sm font-black text-indigo-700 flex-shrink-0">
                    {(c.courier_name || c.name || '?').charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-gray-900 truncate">{c.courier_name || c.name || '—'}</p>
                    <p className="text-xs text-gray-400 truncate">{c.courier_code || c.code || ''}</p>
                  </div>
                  <span className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0" title="Active" />
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Data loaded but no list (non-standard shape) */}
        {activeCouriers && !isError && list.length === 0 && !loading && (
          <Card>
            <div className="text-center py-8 text-gray-400">
              <CheckCircle className="mx-auto mb-2 text-gray-300" style={{ fontSize: 40 }} />
              <p className="text-sm font-semibold text-gray-600">No active couriers found</p>
              <p className="text-xs mt-1">Your ParcelX account may not have any enabled courier partners, or the token may be invalid.</p>
            </div>
          </Card>
        )}
      </div>
    );
  };

  // 6. Manifest
  const renderManifest = () => {
    const isManifestError = manifest && (manifest.success === false || (manifest.status === false && !manifest.data));
    const shipments = manifest?.data || (Array.isArray(manifest?.shipments) ? manifest.shipments : null);

    return (
      <div className="space-y-6">
        <Card>
          <SectionTitle icon="📋">Manifest Label</SectionTitle>
          <p className="text-xs text-gray-400 mb-4">
            Generate a manifest for all shipments of a given pickup date. Date defaults to today if left blank.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <InputField label="Pickup Date" type="date" value={manifestForm.pickup_date}
              onChange={e => setManifestForm({ ...manifestForm, pickup_date: e.target.value })} />
            <InputField label="Pickup Address ID (optional)" value={manifestForm.pickup_address_id}
              onChange={e => setManifestForm({ ...manifestForm, pickup_address_id: e.target.value })} placeholder="Leave blank for default" />
          </div>
          <Btn variant="primary" loading={loading} onClick={fetchManifest}>
            <Print style={{ fontSize: 18 }} /> Get Manifest Label
          </Btn>
        </Card>

        {/* Error state */}
        {manifest && isManifestError && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-5 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
              <Warning className="text-red-500" style={{ fontSize: 20 }} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-red-700 text-sm">Manifest request failed</p>
              <p className="text-xs text-red-500 mt-1">
                {manifest.error || manifest.responsemsg || manifest.detail?.responsemsg || 'Unknown error'}
              </p>
              {(manifest.error || '').includes('403') && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-xs font-bold text-amber-700">⚠️ 403 Forbidden — Possible causes:</p>
                  <ul className="text-xs text-amber-600 mt-1 space-y-0.5 list-disc list-inside">
                    <li>No shipments manifest-ready for this date</li>
                    <li>Invalid or expired ParcelX Access Token</li>
                    <li>Pickup Address ID does not exist on your account</li>
                  </ul>
                  <a href="#" onClick={e => { e.preventDefault(); setActiveTab('couriers'); }}
                    className="text-xs font-bold text-amber-700 underline mt-2 block">
                    → Update Token in Courier Settings
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Success state */}
        {manifest && !isManifestError && (
          <Card>
            {/* Summary header */}
            <div className="flex items-start justify-between mb-5 flex-wrap gap-3">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">Manifest Ready</p>
                <h3 className="font-black text-gray-900 text-lg">📋 Pickup Manifest</h3>
                {manifest._queried_date && (
                  <p className="text-sm text-gray-500 mt-0.5">Date: <strong>{manifest._queried_date}</strong></p>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black bg-green-100 text-green-700 border border-green-200 rounded-xl">
                ✅ {manifest.responsemsg || 'Success'}
              </span>
            </div>

            {/* Label / PDF link */}
            {(manifest.label_url || manifest.manifest_url || manifest.pdf_url) && (
              <a href={manifest.label_url || manifest.manifest_url || manifest.pdf_url}
                target="_blank" rel="noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-colors mb-5">
                <Print style={{ fontSize: 18 }} /> Open / Print Manifest PDF
              </a>
            )}

            {/* Shipment list if present */}
            {shipments && Array.isArray(shipments) && shipments.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  Included Shipments ({shipments.length})
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500">
                        {['AWB', 'Consignee', 'City', 'Weight', 'Amount', 'Status'].map(h => (
                          <th key={h} className="text-left px-3 py-2 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {shipments.map((s, i) => (
                        <tr key={i} className="hover:bg-gray-50 transition-colors">
                          <td className="px-3 py-2.5 font-mono font-bold text-gray-800">{s.awb || s.waybill || '—'}</td>
                          <td className="px-3 py-2.5 text-gray-700">{s.consignee_name || s.name || '—'}</td>
                          <td className="px-3 py-2.5 text-gray-500">{s.city || s.consignee_city || '—'}</td>
                          <td className="px-3 py-2.5 text-gray-500">{s.weight ? `${s.weight} kg` : '—'}</td>
                          <td className="px-3 py-2.5 font-semibold text-gray-800">{s.amount ? `₹${s.amount}` : '—'}</td>
                          <td className="px-3 py-2.5">
                            <span className="px-1.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-100 rounded text-[10px] font-bold">
                              {s.status || 'Manifested'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* No shipment list but success — show raw key stats */}
            {(!shipments || (Array.isArray(shipments) && shipments.length === 0)) && !manifest.label_url && !manifest.manifest_url && (
              <div className="text-center py-6 text-gray-400">
                <Print className="mx-auto mb-2" style={{ fontSize: 36 }} />
                <p className="text-sm font-semibold text-gray-600">Manifest generated</p>
                <p className="text-xs mt-1">No downloadable PDF found in response. Check ParcelX dashboard.</p>
              </div>
            )}
          </Card>
        )}
      </div>
    );
  };

  // 7. NDR
  const renderNDR = () => {
    const rawList = ndrList;
    // Backend always returns {status, data, total} — error only if status missing/false AND error field set
    const isMock = rawList?._mock === true;
    const isError = rawList && !rawList.status && rawList.error && !isMock;
    const list = rawList
      ? (rawList.data || rawList.shipments || rawList.list ||
        (Array.isArray(rawList) ? rawList : []))
      : [];

    return (
      <div className="space-y-6">
        {/* NDR Shipments Panel */}
        <Card>
          <div className="flex items-center justify-between mb-5">
            <SectionTitle icon="⚠️">NDR Shipments</SectionTitle>
            <div className="flex gap-2">
              {['ACTIVE', 'initiated'].map(type => (
                <button key={type}
                  onClick={() => fetchNDR(1, type)}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors">
                  {type}
                </button>
              ))}
              <Btn variant="outline" loading={loading} onClick={() => fetchNDR(1)}>
                <Refresh style={{ fontSize: 16 }} /> Refresh
              </Btn>
            </div>
          </div>

          {/* Demo/mock data banner */}
          {isMock && rawList._note && (
            <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2">
              <span className="text-amber-500 text-base mt-0.5">⚠️</span>
              <div>
                <p className="text-xs font-bold text-amber-700">Demo Data</p>
                <p className="text-xs text-amber-600 mt-0.5">{rawList._note}</p>
              </div>
            </div>
          )}

          {/* Hard error (no data at all) */}
          {isError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
              <Warning className="text-red-400 mt-0.5" style={{ fontSize: 20 }} />
              <div>
                <p className="font-bold text-red-700 text-sm">Cannot load NDR Shipments</p>
                <p className="text-xs text-red-500 mt-0.5">
                  {rawList.error || 'Invalid ParcelX token — update in Courier Settings'}
                </p>
                <a href="#" onClick={e => { e.preventDefault(); setActiveTab('couriers'); }}
                  className="text-xs font-bold text-red-600 underline mt-1 block">
                  → Fix in Courier Settings
                </a>
              </div>
            </div>
          )}

          {/* Empty (real API, but no NDR today) */}
          {!isError && ndrList && list.length === 0 && (
            <div className="text-center py-12">
              <CheckCircle className="text-green-300 mx-auto mb-2" style={{ fontSize: 40 }} />
              <p className="font-semibold text-gray-600">No NDR Shipments</p>
              <p className="text-xs text-gray-400 mt-1">All shipments are on track 🎉</p>
            </div>
          )}

          {/* NDR rows */}
          {list.length > 0 && (
            <div className="space-y-2">
              {list.map((s, i) => (
                <div key={i} className="rounded-xl border border-orange-100 bg-orange-50 hover:border-orange-300 transition-all p-4">
                  {/* Top: info row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                        <Warning className="text-orange-500" style={{ fontSize: 18 }} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm text-gray-900">{s.awb_number || s.waybill || s.awb || '—'}</p>
                          {s._mock && <span className="text-[10px] bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded font-bold border border-amber-200">DEMO</span>}
                          <span className="text-[10px] font-bold text-orange-700 bg-orange-100 px-1.5 py-0.5 rounded border border-orange-200">NDR</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {[s.consignee_name, s.consignee_city, s.consignee_state].filter(Boolean).join(' · ')}
                          {s.courier_name && <span className="ml-1 text-gray-400">via {s.courier_name}</span>}
                        </p>
                        {s.ndr_reason && (
                          <p className="text-xs text-orange-600 font-medium mt-0.5">📋 Reason: {s.ndr_reason}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 text-xs text-gray-400">
                      {s.ndr_date && <p>{s.ndr_date}</p>}
                      {s.attempts != null && <p className="font-semibold text-gray-600">{s.attempts} attempt(s)</p>}
                    </div>
                  </div>

                  {/* Bottom: action buttons */}
                  <div className="flex gap-2 mt-3 pt-3 border-t border-orange-100">
                    <button
                      onClick={() => openNdrModal(s.awb_number || s.waybill || s.awb, 'REATTEMPT')}
                      className="flex-1 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center justify-center gap-1.5 transition-colors">
                      🔄 Re-attempt
                    </button>
                    <button
                      onClick={() => openNdrModal(s.awb_number || s.waybill || s.awb, 'RTH')}
                      className="flex-1 py-2 text-xs font-bold bg-red-100 hover:bg-red-200 text-red-700 border border-red-200 rounded-lg flex items-center justify-center gap-1.5 transition-colors">
                      ↩️ RTO / RTH
                    </button>
                    {s.consignee_mobile && (
                      <a href={`tel:${s.consignee_mobile}`}
                        className="py-2 px-3 text-xs font-bold bg-green-50 hover:bg-green-100 text-green-700 border border-green-100 rounded-lg flex items-center gap-1 transition-colors">
                        📞
                      </a>
                    )}
                  </div>
                </div>
              ))}

              {/* Pagination */}
              <div className="flex items-center justify-between pt-3">
                <p className="text-xs text-gray-400">
                  {list.length} shipment(s) · Page {ndrPage}
                  {rawList?.total && rawList.total !== list.length ? ` of ${rawList.total}` : ''}
                </p>
                <div className="flex gap-2">
                  <Btn variant="outline" onClick={() => fetchNDR(Math.max(1, ndrPage - 1))} disabled={ndrPage <= 1}>← Prev</Btn>
                  <Btn variant="outline" onClick={() => fetchNDR(ndrPage + 1)}>Next →</Btn>
                </div>
              </div>
            </div>
          )}

          {/* Not fetched yet */}
          {!ndrList && !loading && (
            <div className="text-center py-10 text-gray-400">
              <p className="text-sm">Click <strong className="text-gray-600">ACTIVE</strong> or <strong className="text-gray-600">initiated</strong> to load NDR shipments</p>
            </div>
          )}
        </Card>

        {/* NDR Action Modal */}
        {showNdrModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowNdrModal(false)}>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg z-10 overflow-hidden"
              onClick={e => e.stopPropagation()}>

              {/* Modal Header */}
              <div className={`px-6 py-4 flex items-center justify-between ${ndrAction.action === 'RTH' ? 'bg-red-50 border-b border-red-100' : 'bg-indigo-50 border-b border-indigo-100'
                }`}>
                <div>
                  <h3 className="font-black text-gray-900 text-base">
                    {ndrAction.action === 'RTH' ? '↩️ Return to Origin (RTH)' : '🔄 Re-attempt Delivery'}
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">AWB: <strong>{ndrAction.awb_number}</strong></p>
                </div>
                <button onClick={() => setShowNdrModal(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-white/80 hover:bg-white text-gray-500 hover:text-gray-900 transition-all text-base">
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="px-6 py-5 space-y-4">

                {/* Action toggle */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setNdrAction(a => ({ ...a, action: 'REATTEMPT' }))}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-black border-2 transition-all ${ndrAction.action === 'REATTEMPT'
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-indigo-300'
                      }`}>
                    🔄 Re-attempt
                  </button>
                  <button
                    onClick={() => setNdrAction(a => ({ ...a, action: 'RTH' }))}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-black border-2 transition-all ${ndrAction.action === 'RTH'
                      ? 'bg-red-600 border-red-600 text-white'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-red-300'
                      }`}>
                    ↩️ Return to Origin
                  </button>
                </div>

                {ndrAction.action === 'REATTEMPT' && (
                  <>
                    <InputField label="Reattempt Date" type="date" value={ndrAction.reattempt_date}
                      onChange={e => setNdrAction({ ...ndrAction, reattempt_date: e.target.value })} />
                    <InputField label="Updated Delivery Address (if changed by customer)" value={ndrAction.address}
                      onChange={e => setNdrAction({ ...ndrAction, address: e.target.value })}
                      placeholder="New full address (optional)" />
                    <InputField label="Customer Phone" value={ndrAction.phone}
                      onChange={e => setNdrAction({ ...ndrAction, phone: e.target.value })}
                      placeholder="10-digit phone" />
                  </>
                )}

                <InputField label="Remark / Reason" value={ndrAction.remarks}
                  onChange={e => setNdrAction({ ...ndrAction, remarks: e.target.value })}
                  placeholder={ndrAction.action === 'RTH' ? 'Reason for return...' : 'Instructions for re-attempt...'} />

                {/* Result feedback */}
                {ndrResult && (
                  <div className={`rounded-xl p-3.5 border flex items-start gap-2 ${ndrResult.status || ndrResult.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                    }`}>
                    <span>{ndrResult.status || ndrResult.success ? '✅' : '❌'}</span>
                    <div>
                      <p className={`text-xs font-bold ${ndrResult.status || ndrResult.success ? 'text-green-700' : 'text-red-700'}`}>
                        {ndrResult.status || ndrResult.success ? 'Action submitted!' : 'Submission failed'}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {ndrResult.responsemsg || ndrResult.message || ndrResult.error || ''}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3">
                <Btn
                  variant={ndrAction.action === 'RTH' ? 'danger' : 'success'}
                  loading={loading}
                  onClick={submitNdrAction}
                  className="flex-1">
                  {ndrAction.action === 'RTH' ? '↩️ Confirm Return to Origin' : '🔄 Confirm Re-attempt'}
                </Btn>
                <button onClick={() => { setShowNdrModal(false); setNdrResult(null); }}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };


  // 8. Shipment Details

  const renderShipmentDetails = () => {
    const raw = shipDetail;
    const d = raw?.data || raw || null;
    const isError = raw && (raw.status === false || raw.success === false);
    const addr = d?.consignee_details?.address || {};
    const consignee = d?.consignee_details || {};
    const products = d?.products || {};

    const statusLabel = (code) => {
      const map = {
        '101': 'Pending', '201': 'Booked', '202': 'Picked Up', '203': 'In Transit',
        '204': 'Out for Delivery', '205': 'Delivered', '206': 'Failed Delivery', '207': 'Undelivered',
        '208': 'Cancelled', '219': 'Exception', '220': 'Held', '221': 'Misrouted', '222': 'Forwarded',
        '223': 'In Transit', '224': 'Returned', '225': 'Lost', '226': 'Damaged',
        '227': 'RTO Initiated', '228': 'RTO Delivered', '230': 'Processed' // 230 was in the example
      };
      return map[String(code)] || `Status ${code}`;
    };
    
    const statusColor = (code) => {
      const c = String(code);
      if (c === '205') return 'bg-green-50 border-green-300 text-green-700';
      if (['101', '201', '202', '203', '222', '223', '230'].includes(c)) return 'bg-blue-50 border-blue-200 text-blue-700';
      if (['206', '207', '219', '220'].includes(c)) return 'bg-orange-50 border-orange-300 text-orange-700';
      return 'bg-gray-100 border-gray-200 text-gray-600';
    };

    return (
      <div className="space-y-6">
        {/* Search Form */}
        <Card>
          <SectionTitle icon="📦">Shipment Details</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <InputField label="AWB / Waybill Number *" value={shipForm.awb}
              onChange={e => setShipForm({ ...shipForm, awb: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && fetchShipmentDetails()}
              placeholder="e.g. 13630912350810" />
            <InputField label="Client Order ID (optional)" value={shipForm.order_id}
              onChange={e => setShipForm({ ...shipForm, order_id: e.target.value })} placeholder="ORD-2024-001" />
          </div>
          <p className="text-xs text-gray-400 mb-4">Enter AWB / Waybill number to fetch real-time shipment info from ParcelX</p>
          <Btn variant="primary" loading={loading} onClick={fetchShipmentDetails}>
            <Inventory style={{ fontSize: 18 }} /> Fetch Details
          </Btn>
        </Card>

        {/* Error state */}
        {raw && isError && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-5 flex items-start gap-4">
            <div className="text-2xl">❌</div>
            <div>
              <p className="font-bold text-red-700">Could not fetch shipment</p>
              <p className="text-sm text-red-500 mt-1">{raw.error || raw.responsemsg || 'Invalid AWB or ParcelX token'}</p>
            </div>
          </div>
        )}

        {/* Success result */}
        {d && !isError && (
          <>
            {/* Hero — Waybill + Status */}
            <Card>
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">ParcelX Shipment</p>
                  <h2 className="text-2xl font-black text-gray-900">🚚 {d.waybill_number || d.awb_number || '—'}</h2>
                  {d.shipment_id && <p className="text-xs text-gray-400 mt-1">Shipment ID: #{d.shipment_id}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  {d.status && (
                    <span className={`px-4 py-2 rounded-xl text-sm font-black border ${statusColor(d.status)}`}>
                      {statusLabel(d.status)} <span className="opacity-60">({d.status})</span>
                    </span>
                  )}
                  {d.express_type && (
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 uppercase">
                      ✈️ {d.express_type}
                    </span>
                  )}
                </div>
              </div>
              {/* Info chips grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-6">
                {[
                  { label: 'Order Amount', value: d.order_amount != null ? `₹${d.order_amount}` : null },
                  { label: 'Invoice Value', value: d.invoice_value != null ? `₹${d.invoice_value}` : null },
                  { label: 'COD Amount', value: d.cod_amount != null ? `₹${d.cod_amount}` : null },
                  { label: 'Payment Mode', value: d.payment_mode || null },
                  { label: 'Invoice No.', value: d.invoice_number || null },
                  { label: 'Client Order', value: (d.client_order_id && d.client_order_id !== '0') ? d.client_order_id : null },
                  { label: 'Created On', value: d.added_on ? d.added_on.split(' ')[0] : null },
                ].filter(x => x.value).map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">{label}</p>
                    <p className="font-bold text-gray-800 text-sm">{value}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Consignee Details */}
            {(consignee.name || consignee.mobile || consignee.email || addr.city) && (
              <Card>
                <SectionTitle icon="👤">Consignee Details</SectionTitle>
                <div className="flex items-start gap-4 flex-wrap">
                  <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-xl flex-shrink-0">👤</div>
                  <div className="flex-1 min-w-0">
                    {consignee.name
                      ? <p className="font-bold text-gray-900 text-base">{consignee.name}</p>
                      : <p className="text-sm text-gray-400 italic">Name not provided</p>}
                    <div className="flex flex-wrap gap-3 mt-2">
                      {consignee.mobile && (
                        <a href={`tel:${consignee.mobile}`} className="text-sm text-indigo-700 font-semibold hover:underline">
                          📞 {consignee.mobile}
                        </a>
                      )}
                      {consignee.email && (
                        <a href={`mailto:${consignee.email}`} className="text-sm text-indigo-700 font-semibold hover:underline">
                          ✉️ {consignee.email}
                        </a>
                      )}
                    </div>
                    {(addr.line1 || addr.city) && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-xl border border-gray-100 text-sm text-gray-600 space-y-0.5">
                        {addr.line1 && <p>{addr.line1}</p>}
                        {addr.line2 && addr.line2 !== addr.line1 && <p>{addr.line2}</p>}
                        <p className="font-bold text-gray-700 mt-1">
                          {[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            )}

            {/* Products */}
            {products.names?.length > 0 && (
              <Card>
                <SectionTitle icon="🌿">Products in Shipment</SectionTitle>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100">
                        {['#', 'Product Name', 'SKU', 'Qty'].map(h => (
                          <th key={h} className={`text-[10px] font-bold text-gray-400 uppercase tracking-wide pb-3 ${h === 'Qty' ? 'text-right' : 'text-left'}`}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {products.names.map((name, idx) => (
                        <tr key={idx} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition">
                          <td className="py-3 text-gray-400 text-xs w-8">{idx + 1}</td>
                          <td className="py-3 font-semibold text-gray-800">{name}</td>
                          <td className="py-3">
                            <span className="text-xs text-indigo-600 font-mono bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                              {products.skus?.[idx] || '—'}
                            </span>
                          </td>
                          {/* Note: In target json only total_quantity is given, so we just show it against the first row for reference */}
                          <td className="py-3 text-right font-bold text-gray-700">
                            {idx === 0 ? products.total_quantity : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between text-xs text-gray-400">
                  <span>{products.names.length} product(s) listed</span>
                  <span className="font-bold text-gray-600">Total Qty: {products.total_quantity}</span>
                </div>
              </Card>
            )}
          </>
        )}
      </div>
    );
  };

  const tabRenderers = {
    couriers: renderCouriers,
    rates: renderRates,
    tracking: renderTracking,
    pincode: renderPincode,
    active: renderActiveCouriers,
    manifest: renderManifest,
    ndr: renderNDR,
    shipment: renderShipmentDetails,
  };

  // ── Main Layout ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Shipping Management</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              ParcelX, DTDC & Delhivery — rates, tracking, NDR, manifests
            </p>
          </div>
          <Btn onClick={() => { setSelectedCourier(null); setShowCourierModal(true); }}>
            <PlusIcon style={{ fontSize: 18 }} /> Add Courier
          </Btn>
        </div>

        {/* Tab Nav */}
        <div className="mt-6 flex overflow-x-auto gap-1 scrollbar-hide">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg whitespace-nowrap border transition-all ${activeTab === tab.id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow'
                : 'text-gray-600 border-transparent hover:bg-gray-100'
                }`}
            >
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {tabRenderers[activeTab]?.()}
      </div>

      {/* Courier Modal */}
      {showCourierModal && (
        <CourierModal
          isOpen={showCourierModal}
          onClose={() => { setShowCourierModal(false); setSelectedCourier(null); }}
          courier={selectedCourier}
          onSave={handleSaveCourier}
          loading={loading}
        />
      )}
    </div>
  );
};

export default Shipping;
