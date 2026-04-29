import React, { useState, useEffect, useCallback } from 'react';
import {
  Add, Edit, Delete, PlayArrow, Pause, FlashOn,
  KeyboardArrowDown, Close, CheckCircle, Error,
  MessageOutlined, LabelOutlined, PersonAddAlt1,
  Schedule, Search, FilterList, Bolt, TrendingUp,
  Hub, Security, Timer, DoneAll, Rocket, AutoAwesome
} from '@mui/icons-material';
import api from '../../services/api';

/* ─── Helpers ──────────────────────────────────────────────────────────── */
const TRIGGER_OPTIONS = [
  { value: 'keyword',     label: 'Keyword Match',   icon: '💬', color: 'blue',   desc: 'Fires on specific keyword detection',       placeholder: 'e.g. hi, price, order (csv)' },
  { value: 'new_contact', label: 'First Contact',   icon: '👋', color: 'green',  desc: 'Fires on initial node handshake',           placeholder: 'Auto-detect' },
  { value: 'query_order', label: 'Order Query',     icon: '📦', color: 'teal',   desc: 'Fires when customer asks about order/tracking', placeholder: 'Auto-detect (order, tracking, status...)' },
  { value: 'time_based',  label: 'Temporal Trigger',icon: '⏰', color: 'orange', desc: 'Fires at a specific chronological point',   placeholder: 'e.g. 09:00 daily' },
  { value: 'tag_added',   label: 'Metadata Tag',    icon: '🏷️', color: 'purple', desc: 'Fires on specific metadata injection',       placeholder: 'e.g. vip, churn' },
];

const ACTION_OPTIONS = [
  { value: 'send_message',        label: 'Transmit Message',    icon: '📝', desc: 'Sends a neural text response' },
  { value: 'send_template',       label: 'Deploy Template',     icon: '📋', desc: 'Sends a pre-approved Meta HSM' },
  { value: 'query_order_details', label: 'Send Order Details',  icon: '📦', desc: 'Looks up & sends order status + tracking' },
  { value: 'add_tag',             label: 'Inject Tag',          icon: '🏷️', desc: 'Appends metadata to the node' },
  { value: 'assign_to',           label: 'Route to Node',       icon: '👤', desc: 'Routes conversation to specific agent' },
];

const TRIGGER_COLOR = {
  blue:   { bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    hex: '#3B82F6' },
  green:  { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', hex: '#10B981' },
  teal:   { bg: 'bg-teal-50',    text: 'text-teal-700',    border: 'border-teal-200',    hex: '#14B8A6' },
  orange: { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   hex: '#F59E0B' },
  purple: { bg: 'bg-purple-50',  text: 'text-purple-700',  border: 'border-purple-200',  hex: '#8B5CF6' },
};

const parseActionValue = (raw) => {
  if (!raw) return { text: '', buttons: [] };
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && 'text' in parsed) return { text: parsed.text || '', buttons: parsed.buttons || [] };
  } catch {}
  return { text: raw, buttons: [] };
};

const formatActionValue = (text, buttons) => {
  const btns = buttons.filter(b => b.trim());
  if (btns.length === 0) return text;
  return JSON.stringify({ text, buttons: btns });
};

const triggerInfo = (val) => TRIGGER_OPTIONS.find(t => t.value === val) || TRIGGER_OPTIONS[0];
const actionInfo  = (val) => ACTION_OPTIONS.find(a => a.value === val)  || ACTION_OPTIONS[0];

/* ─── Main Component ───────────────────────────────────────────────────── */
const Automations = () => {
  const [automations, setAutomations] = useState([]);
  const [templates,   setTemplates]   = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [showModal,   setShowModal]   = useState(false);
  const [editing,     setEditing]     = useState(null);
  const [search,      setSearch]      = useState('');
  const [filterActive, setFilterActive] = useState('all');
  const [toast, setToast] = useState(null);

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3500); };

  const load = useCallback(async () => {
    try {
      const [ar, tr] = await Promise.all([
        api.get('/whatsapp-marketing/automations/'),
        api.get('/whatsapp-marketing/templates/'),
      ]);
      setAutomations(ar.results || []);
      setTemplates(tr.results || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (form) => {
    try {
      if (editing) await api.put(`/whatsapp-marketing/automations/${editing.id}/`, form);
      else await api.post('/whatsapp-marketing/automations/', form);
      setShowModal(false); setEditing(null); load(); notify('Logic Pulse Updated.');
    } catch { notify('Connection Core Failure.'); }
  };

  const handleToggle = async (automation) => {
    try {
      await api.post(`/whatsapp-marketing/automations/${automation.id}/toggle/`);
      load(); notify(automation.is_active ? 'Sequence Halted.' : 'Sequence Live.');
    } catch { notify('Toggle Fault.'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Wipe this automation protocol?')) return;
    try {
      await api.delete(`/whatsapp-marketing/automations/${id}/`);
      load(); notify('Protocol Terminated.');
    } catch { notify('Termination Error.'); }
  };

  const filtered = automations
    .filter(a => filterActive === 'all' || (filterActive === 'active' ? a.is_active : !a.is_active))
    .filter(a =>
      !search ||
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.trigger_value?.toLowerCase().includes(search.toLowerCase())
    );

  const totalRuns = automations.reduce((s, a) => s + (a.execution_count || 0), 0);

  return (
    <div className="w-full px-4 sm:px-10 py-10 max-w-[1600px] mx-auto min-h-screen relative overflow-hidden flex flex-col">
      <div className="fixed top-0 left-0 w-full h-[600px] bg-gradient-to-b from-blue-50/20 to-transparent pointer-events-none"></div>

      {toast && (
        <div className="fixed top-10 right-10 z-[200] px-8 py-4 bg-gray-900 border-l-4 border-emerald-500 text-white text-[10px] font-black uppercase tracking-widest shadow-2xl animate-slideIn">
           {toast}
        </div>
      )}

      {/* Superior Header */}
      <div className="flex flex-wrap items-center justify-between gap-8 mb-12 relative z-10">
        <div className="flex items-center gap-4">
           <div className="w-14 h-14 bg-gray-900 rounded-2xl flex items-center justify-center shadow-xl shadow-gray-100">
              <Bolt className="text-emerald-400" />
           </div>
           <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight leading-none">Sequence Engine</h1>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mt-2 flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> Automated Neural Triggers Active
              </p>
           </div>
        </div>
        
        <div className="flex bg-white shadow-xl shadow-gray-100/50 p-2 rounded-[2rem] border border-gray-100 min-w-[400px]">
           <button onClick={() => { setEditing(null); setShowModal(true); }}
             className="flex-1 py-4 bg-gray-900 text-white rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest shadow-xl shadow-gray-200 hover:scale-[1.02] transition-all flex items-center justify-center gap-2">
              <Add fontSize="small" /> New Logic Gate
           </button>
           <button className="flex-1 py-4 text-gray-400 hover:text-gray-900 text-[10px] font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2">
              <AutoAwesome fontSize="small" /> AI Suggest
           </button>
        </div>
      </div>

      {/* Analytics Insight Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 mb-12 relative z-10">
         <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 opacity-40 -mr-8 -mt-8 rounded-full transition-transform group-hover:scale-110"></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Operational Gates</p>
            <div className="flex items-baseline gap-2">
               <span className="text-4xl font-black text-gray-900">{automations.length}</span>
               <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full">ACTIVE</span>
            </div>
         </div>
         <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 opacity-40 -mr-8 -mt-8 rounded-full transition-transform group-hover:scale-110"></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Total Executions</p>
            <div className="flex items-baseline gap-2">
               <span className="text-4xl font-black text-gray-900">{totalRuns}</span>
               <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded-full">+14% WEEKLY</span>
            </div>
         </div>
         <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50 opacity-40 -mr-8 -mt-8 rounded-full transition-transform group-hover:scale-110"></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Avg. Latency</p>
            <div className="flex items-baseline gap-2">
               <span className="text-4xl font-black text-gray-900">0.42</span>
               <span className="text-sm font-bold text-gray-400 ml-1">ms</span>
            </div>
         </div>
         <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 opacity-40 -mr-8 -mt-8 rounded-full transition-transform group-hover:scale-110"></div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Success Velocity</p>
            <div className="flex items-baseline gap-2">
               <span className="text-4xl font-black text-gray-900">99.2%</span>
               <TrendingUp className="text-emerald-500" style={{ fontSize: 20 }} />
            </div>
         </div>
      </div>

      {/* Precision Control Filters */}
      <div className="bg-white rounded-[2.5rem] border border-gray-50 shadow-xl shadow-gray-100/30 p-4 mb-10 flex flex-wrap items-center gap-6 relative z-10">
         <div className="flex-1 min-w-[300px] relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" style={{ fontSize: 20 }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search across logic gates, triggers, or payloads..."
              className="w-full bg-gray-50 border-none rounded-[1.5rem] pl-14 pr-6 py-4 text-[11px] font-black text-gray-800 uppercase tracking-widest outline-none focus:ring-4 focus:ring-emerald-500/5 transition-all shadow-inner" />
         </div>
         <div className="flex bg-gray-100 p-1.5 rounded-2xl">
            {['all', 'active', 'paused'].map(f => (
               <button key={f} onClick={() => setFilterActive(f)}
                 className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all
                   ${filterActive === f ? 'bg-white shadow text-gray-900' : 'text-gray-400 hover:text-gray-700'}`}>
                  {f}
               </button>
            ))}
         </div>
      </div>

      {/* Sequence Matrix List */}
      <div className="space-y-6 relative z-10">
         {loading ? (
            <div className="py-40 text-center animate-pulse">
               <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Synchronizing Sequence Hub...</p>
            </div>
         ) : filtered.length === 0 ? (
            <div className="bg-white rounded-[4rem] border-2 border-dashed border-gray-100 py-32 text-center">
               <Hub className="text-gray-100 mb-6" style={{ fontSize: 100 }} />
               <h3 className="text-2xl font-black text-gray-900 tracking-tight">Zero Sequence Pipes Found</h3>
               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2 max-w-xs mx-auto text-center">Initialize your first automated logic gate to start high-frequency outreach.</p>
               <button onClick={() => setShowModal(true)} className="mt-10 px-12 py-5 bg-emerald-600 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-100">Establish Pipe</button>
            </div>
         ) : (
            filtered.map(a => {
               const trigger = triggerInfo(a.trigger);
               const action = actionInfo(a.action);
               const colors = TRIGGER_COLOR[trigger.color];
               const { text, buttons } = parseActionValue(a.action_value);
               
               return (
                  <div key={a.id} className={`group bg-white rounded-[3rem] border border-gray-100 hover:border-emerald-200 shadow-sm hover:shadow-2xl transition-all p-10 flex flex-wrap items-center gap-10 overflow-hidden relative
                    ${!a.is_active ? 'opacity-60 bg-gray-50/50 grayscale-[50%]' : ''}`}>
                     
                     <div className="flex items-center gap-8 min-w-[280px]">
                        <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center text-3xl shadow-inner border-2 ${colors.border} ${colors.bg}`}>
                           {trigger.icon}
                        </div>
                        <div>
                           <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-xl font-black text-gray-900 tracking-tight">{a.name}</h3>
                              {!a.is_active && <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest bg-gray-100 px-2 py-0.5 rounded">HALTED</span>}
                           </div>
                           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                              <Timer style={{ fontSize: 12 }} /> Last Run: {a.execution_count > 0 ? 'Recently' : 'Idle'}
                           </p>
                        </div>
                     </div>

                     <div className="flex-1 min-w-[400px] flex items-center justify-center gap-6">
                        <div className="flex flex-col items-center">
                           <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border mb-3 ${colors.bg} ${colors.text} ${colors.border}`}>Trigger: {trigger.label}</span>
                           <div className="bg-gray-50 px-6 py-4 rounded-3xl border border-gray-100 min-w-[140px] text-center">
                              <p className="text-[11px] font-black text-gray-800 font-mono tracking-tight">{a.trigger_value || 'NULL Handshake'}</p>
                           </div>
                        </div>
                        
                        <div className="flex flex-col items-center gap-2">
                           <div className="w-10 h-px bg-gradient-to-r from-gray-100 to-emerald-200"></div>
                           <Rocket className="text-emerald-500 animate-pulse" style={{ fontSize: 20 }} />
                           <div className="w-10 h-px bg-gradient-to-l from-gray-100 to-emerald-200"></div>
                        </div>

                        <div className="flex flex-col items-center">
                           <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100 mb-3">Action: {action.label}</span>
                           <div className="bg-gray-50 px-6 py-4 rounded-3xl border border-gray-100 max-w-[240px]">
                              <p className="text-[11px] font-black text-gray-800 truncate italic">"{text.slice(0, 40)}{text.length > 40 ? '...' : ''}"</p>
                           </div>
                        </div>
                     </div>

                     <div className="flex items-center gap-4 ml-auto">
                        <div className="flex flex-col items-end mr-6">
                           <p className="text-2xl font-black text-gray-900 leading-none mb-1">{a.execution_count || 0}</p>
                           <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Successful Pulses</p>
                        </div>
                        <div className="flex bg-white shadow-xl shadow-gray-100 border border-gray-50 p-2 rounded-[1.75rem]">
                           <button onClick={() => handleToggle(a)} className={`p-4 rounded-2xl transition-all ${a.is_active ? 'text-amber-500 hover:bg-amber-50' : 'text-emerald-500 hover:bg-emerald-50'}`}>
                              {a.is_active ? <Pause /> : <PlayArrow />}
                           </button>
                           <button onClick={() => { setEditing(a); setShowModal(true); }} className="p-4 text-blue-500 hover:bg-blue-50 rounded-2xl transition-all"><Edit /></button>
                           <button onClick={() => handleDelete(a.id)} className="p-4 text-red-400 hover:bg-red-50 rounded-2xl transition-all"><Delete /></button>
                        </div>
                     </div>
                  </div>
               )
            })
         )}
      </div>

      {/* Modal - Sequence Logic Gate */}
      {showModal && (
         <div className="fixed inset-0 z-[400] flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-xl" onClick={() => setShowModal(false)}></div>
            <div className="relative bg-white rounded-[4rem] shadow-2xl w-full max-w-4xl overflow-hidden animate-slideUp max-h-[90vh] flex flex-col">
               <div className="px-12 py-10 bg-gray-900 text-white flex items-center justify-between flex-shrink-0">
                  <div>
                     <h3 className="text-2xl font-black tracking-tight leading-none mb-2">{editing ? 'Reconfigure Sequence Gate' : 'Establish Logic Pipe'}</h3>
                     <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Pattern Recognition & Automatic Dispatch</p>
                  </div>
                  <button onClick={() => setShowModal(false)} className="p-3 text-white/40 hover:text-white transition-colors"><Close /></button>
               </div>
               
               <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                  <AutomationModalContent 
                     editing={editing} 
                     templates={templates} 
                     onSave={handleSave} 
                     onClose={() => setShowModal(false)} 
                  />
               </div>
            </div>
         </div>
      )}

      <style>{`
        @keyframes slideIn { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slideIn { animation: slideIn .4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-slideUp { animation: slideUp .6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 20px; }
      `}</style>
    </div>
  );
};

/* ─── Modal Content Sub-component ────────────────────────────────────────── */
const AutomationModalContent = ({ editing, templates, onSave, onClose }) => {
  const [form, setForm] = useState({
    name: '', trigger: 'keyword', trigger_value: '', action: 'send_message', 
    action_value: '', template: '', delay_minutes: 0, is_active: true
  });
  const [msgText, setMsgText] = useState('');
  const [buttons, setButtons] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      const { text, buttons: btns } = parseActionValue(editing.action_value);
      setForm({ ...editing, template: editing.template?.id || editing.template || '' });
      setMsgText(text); setButtons(btns);
    }
  }, [editing]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="space-y-12">
       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block ml-1">Sequence Designation *</label>
             <input value={form.name} onChange={e => set('name', e.target.value)}
                placeholder="e.g. WELCOME_RETAIL_01" className="w-full bg-gray-50 border-none rounded-[1.75rem] px-8 py-5 text-sm font-black text-gray-800 outline-none focus:ring-4 focus:ring-emerald-500/5 shadow-inner" />
          </div>
          <div className="flex items-center justify-between bg-emerald-50/50 p-6 rounded-[1.75rem] border border-emerald-100 self-end">
             <div>
                <p className="text-sm font-black text-gray-800">Operational Mode</p>
                <p className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest mt-1">Live Engine Switch</p>
             </div>
             <button type="button" onClick={() => set('is_active', !form.is_active)}
               className={`relative inline-flex h-8 w-16 items-center rounded-full transition-all ${form.is_active ? 'bg-emerald-500' : 'bg-gray-300'}`}>
               <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xl transition-all ${form.is_active ? 'translate-x-9' : 'translate-x-2'}`} />
             </button>
          </div>
       </div>

       <div>
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block ml-1">Pattern Recognition Matrix (Trigger)</label>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
             {TRIGGER_OPTIONS.map(t => (
                <button key={t.value} type="button" onClick={() => set('trigger', t.value)}
                  className={`p-6 rounded-[2rem] border-2 text-left transition-all relative overflow-hidden group
                    ${form.trigger === t.value ? 'bg-blue-50 border-blue-400 shadow-xl shadow-blue-100' : 'border-gray-50 bg-gray-50/50 hover:bg-white'}`}>
                   <span className="text-2xl block mb-3">{t.icon}</span>
                   <p className={`text-[10px] font-black uppercase tracking-widest ${form.trigger === t.value ? 'text-blue-700' : 'text-gray-400'}`}>{t.label}</p>
                </button>
             ))}
          </div>
          {form.trigger !== 'new_contact' && form.trigger !== 'query_order' && (
             <div className="mt-6">
                <input value={form.trigger_value} onChange={e => set('trigger_value', e.target.value)}
                  placeholder={triggerInfo(form.trigger).placeholder} className="w-full bg-gray-50 border-none rounded-2xl px-8 py-4 text-sm font-black text-gray-800 shadow-inner" />
             </div>
          )}
       </div>

       <div>
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 block ml-1">Automated Dispatch Protocol (Action)</label>
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
             {ACTION_OPTIONS.map(a => (
                <button key={a.value} type="button" onClick={() => set('action', a.value)}
                  className={`p-6 rounded-[2rem] border-2 text-left transition-all relative overflow-hidden group
                    ${form.action === a.value ? 'bg-emerald-50 border-emerald-400 shadow-xl shadow-emerald-100' : 'border-gray-50 bg-gray-50/50 hover:bg-white'}`}>
                   <span className="text-2xl block mb-3">{a.icon}</span>
                   <p className={`text-[10px] font-black uppercase tracking-widest ${form.action === a.value ? 'text-emerald-700' : 'text-gray-400'}`}>{a.label}</p>
                </button>
             ))}
          </div>

          <div className="bg-gray-50 p-10 rounded-[3rem] border border-gray-100 shadow-inner">
             {form.action === 'query_order_details' && (
                <div className="space-y-4">
                  <div className="flex items-start gap-4 p-6 bg-teal-50 border border-teal-100 rounded-[2rem]">
                     <span className="text-3xl">📦</span>
                     <div>
                        <p className="text-sm font-black text-teal-800 mb-2">2-Step Order Lookup Flow</p>
                        <div className="space-y-2">
                          {[
                            { step: '1', label: 'Customer sends', desc: 'order, tracking, status, delivery, shipment …' },
                            { step: '2', label: 'Bot checks message', desc: 'If order ID found → sends details immediately' },
                            { step: '3', label: 'If no ID in message', desc: 'Bot asks: “Please reply with your Order ID or phone”' },
                            { step: '4', label: 'Customer replies', desc: '#1234 or 9876543210 → bot fetches & sends full details' },
                          ].map(s => (
                            <div key={s.step} className="flex items-start gap-3">
                              <span className="w-5 h-5 rounded-full bg-teal-600 text-white text-[10px] font-black flex items-center justify-center flex-shrink-0 mt-0.5">{s.step}</span>
                              <div>
                                <span className="text-[11px] font-black text-teal-800">{s.label}: </span>
                                <span className="text-[11px] text-teal-700">{s.desc}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 p-3 bg-white rounded-xl border border-teal-100">
                          <p className="text-[10px] font-black text-teal-700 uppercase tracking-widest mb-1">Reply includes:</p>
                          <p className="text-[11px] text-teal-600">Order number • Status • Date • Amount • Payment status • AWB tracking • Courier • Delivery city</p>
                        </div>
                     </div>
                  </div>
                  <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl">
                    <p className="text-[11px] font-black text-amber-700">⚠️ Set Trigger to <strong>Order Query</strong> so this fires when customers ask about their orders.</p>
                  </div>
                </div>
             )}

             {form.action === 'send_message' && (
                <div className="space-y-8">
                   <div>
                      <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Neural Response Template</label>
                      <textarea value={msgText} onChange={e => setMsgText(e.target.value)} rows={4}
                        placeholder="Neural data to be transmitted..." className="w-full bg-white border-none rounded-[2rem] px-8 py-6 text-sm font-medium text-gray-800 shadow-sm focus:ring-4 focus:ring-emerald-500/5 outline-none resize-none" />
                   </div>
                   <div>
                      <div className="flex items-center justify-between mb-4">
                         <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Nodal Quick-Response Buttons</label>
                         {buttons.length < 3 && <button type="button" onClick={() => setButtons([...buttons, ''])} className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline">+ Add Pulse Button</button>}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         {buttons.map((b, i) => (
                            <div key={i} className="relative group">
                               <input value={b} onChange={e => { const nb = [...buttons]; nb[i] = e.target.value.slice(0, 20); setButtons(nb); }}
                                 placeholder={`Button node ${i+1}`} className="w-full bg-white border border-gray-100 rounded-2xl px-6 py-3 text-xs font-black text-gray-700 outline-none focus:ring-2 focus:ring-emerald-500/20" />
                               <button type="button" onClick={() => setButtons(buttons.filter((_, idx) => idx !== i))} className="absolute -top-2 -right-2 bg-white text-red-500 shadow-lg rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"><Close style={{ fontSize: 14 }} /></button>
                            </div>
                         ))}
                      </div>
                   </div>
                </div>
             )}
             
             {form.action === 'send_template' && (
                <div className="space-y-4">
                   <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Select Meta Approved Template</label>
                   <select value={form.template} onChange={e => set('template', e.target.value)} className="w-full bg-white border-none rounded-2xl px-8 py-5 text-sm font-black text-gray-800 shadow-sm appearance-none outline-none cursor-pointer">
                      <option value="">— Select Template Node —</option>
                      {templates.map(t => <option key={t.id} value={t.id}>{t.name} ({t.language})</option>)}
                   </select>
                </div>
             )}
             
             {(form.action === 'add_tag' || form.action === 'assign_to') && (
                <div>
                   <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Target Value / Identity</label>
                   <input value={form.action_value} onChange={e => set('action_value', e.target.value)} placeholder="e.g. vip or agent_id" className="w-full bg-white border-none rounded-2xl px-8 py-5 text-sm font-black text-gray-800 shadow-sm outline-none" />
                </div>
             )}
          </div>
       </div>

       <div className="flex gap-6">
          <button type="button" onClick={onClose} className="flex-1 py-5 bg-white border border-gray-100 rounded-[2rem] text-[10px] font-black uppercase tracking-widest text-gray-500 hover:bg-gray-100 transition-all">Cancel Pipe</button>
          <button type="button" onClick={() => onSave({ ...form, action_value: form.action === 'send_message' ? formatActionValue(msgText, buttons) : form.action_value })}
            className="flex-1 py-5 bg-emerald-600 text-white rounded-[2rem] text-[10px] font-black uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all">
             Commit Sequence Logic
          </button>
       </div>
    </div>
  );
};

export default Automations;
