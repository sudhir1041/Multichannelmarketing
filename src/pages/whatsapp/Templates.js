import React, { useState, useEffect } from 'react';
import api, { API_BASE_URL } from '../../services/api';
import { SignalCellularAlt, Description, Add, Refresh, Search, CheckCircle, Warning, Error, MoreVert, Delete, Edit, Visibility } from '@mui/icons-material';

/* ─── Constants ────────────────────────────────────────────────────────────── */
const STATUS = {
  approved: { label: 'Approved', dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  pending:  { label: 'Pending',  dot: 'bg-amber-400',   pill: 'bg-amber-50 text-amber-700 border-amber-100' },
  rejected: { label: 'Rejected', dot: 'bg-red-500',     pill: 'bg-red-50 text-red-700 border-red-100' },
};
const CATEGORIES = ['MARKETING', 'UTILITY', 'AUTHENTICATION'];
const LANGUAGES  = [
  { code: 'en', label: 'English' }, { code: 'en_US', label: 'English (US)' },
  { code: 'hi', label: 'Hindi' }, { code: 'mr', label: 'Marathi' },
  { code: 'gu', label: 'Gujarati' }, { code: 'ta', label: 'Tamil' }, { code: 'te', label: 'Telugu' },
];
const HEADER_TYPES = [
  { value: 'NONE',     label: 'None',     icon: '⊘' },
  { value: 'TEXT',     label: 'Text',     icon: '✏️' },
  { value: 'IMAGE',    label: 'Image',    icon: '🖼️' },
  { value: 'VIDEO',    label: 'Video',    icon: '🎥' },
  { value: 'DOCUMENT', label: 'Document', icon: '📄' },
];
const BTN_TYPES = [
  { value: 'QUICK_REPLY',   label: 'Quick Reply',   icon: '💬', color: 'text-purple-600 bg-purple-50 border-purple-100' },
  { value: 'URL',           label: 'Visit URL',     icon: '🔗', color: 'text-blue-600 bg-blue-50 border-blue-100' },
  { value: 'PHONE_NUMBER',  label: 'Call Number',   icon: '📞', color: 'text-green-600 bg-green-50 border-green-100' },
];
const EMPTY_FORM = {
  name: '', language: 'en', category: 'MARKETING',
  header_type: 'NONE', header_content: '', header_file: null,
  body: '', footer: '', buttons: [],
};
const EMPTY_BTN = { type: 'QUICK_REPLY', text: '', url: '', phone_number: '' };

/* ─── Phone Preview ─────────────────────────────────────────────────────────── */
const PhonePreview = ({ t }) => {
  const haveHeader = t.header_type && t.header_type !== 'NONE';
  return (
    <div className="flex flex-col bg-[#e5ddd5] rounded-[2rem] p-4 overflow-hidden shadow-inner border border-gray-100" style={{ minHeight: 180 }}>
      <div className="flex items-center bg-[#075E54] text-white px-4 py-3 rounded-t-2xl -mx-4 -mt-4 mb-4">
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-black mr-3 shadow-sm">N</div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest leading-none">Nursery Nisarga</p>
          <p className="text-[9px] font-bold opacity-60 uppercase tracking-widest mt-0.5">Verified Business</p>
        </div>
      </div>
      <div className="max-w-[92%] bg-white rounded-2xl rounded-tl-sm shadow-md overflow-hidden relative">
        <div className="absolute -left-1.5 top-2 w-0 h-0 border-t-[6px] border-t-transparent border-r-[6px] border-r-white border-b-[6px] border-b-transparent" />
        {haveHeader && (
          <div className="bg-gray-50/50 border-b border-gray-50">
            {t.header_type === 'TEXT' && <p className="px-4 py-3 text-xs font-black text-gray-800 uppercase tracking-widest border-b border-gray-50">{t.header_content || 'Header text'}</p>}
            {t.header_type === 'IMAGE' && (
              t.header_file
                ? <img src={URL.createObjectURL(t.header_file)} alt="header" className="w-full h-32 object-cover" />
                : <div className="flex items-center justify-center h-24 bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-widest">🖼️ Image Header</div>
            )}
            {t.header_type === 'VIDEO' && <div className="flex items-center justify-center h-24 bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-widest">🎥 Video Header</div>}
            {t.header_type === 'DOCUMENT' && (
              <div className="flex items-center px-4 py-3 space-x-3 bg-gray-50/50">
                <span className="text-2xl">📄</span>
                <span className="text-[10px] font-black text-gray-600 truncate uppercase tracking-widest">{t.header_file?.name || 'Document'}</span>
              </div>
            )}
          </div>
        )}
        <div className="px-4 py-4">
          <p className="text-xs text-gray-800 font-medium leading-relaxed whitespace-pre-wrap">{t.body || 'Your message body will appear here…'}</p>
        </div>
        {t.footer && <p className="px-4 pb-3 text-[10px] text-gray-400 font-medium italic border-t border-gray-50 pt-2">{t.footer}</p>}
        <div className="px-4 pb-2 flex justify-end items-center gap-1">
          <span className="text-[8px] font-black text-gray-300 uppercase">12:30 PM</span>
          <div className="flex items-center">
            <span className="text-[10px] text-blue-400 leading-none">✓</span>
            <span className="text-[10px] text-blue-400 leading-none -ml-0.5">✓</span>
          </div>
        </div>
        {t.buttons?.length > 0 && (
          <div className="border-t border-gray-50 divide-y divide-gray-50">
            {t.buttons.slice(0, 3).map((b, i) => (
              <div key={i} className="px-4 py-3 text-center text-[10px] text-[#128C7E] font-black uppercase tracking-widest flex items-center justify-center space-x-2 hover:bg-gray-50 active:bg-gray-100 transition-colors cursor-pointer">
                {b.type === 'URL' && <span className="text-sm">🔗</span>}
                {b.type === 'PHONE_NUMBER' && <span className="text-sm">📞</span>}
                <span>{b.text || (b.type === 'QUICK_REPLY' ? 'Quick Reply' : b.type === 'URL' ? 'Visit Website' : 'Call Support')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── Button Builder ────────────────────────────────────────────────────────── */
const ButtonBuilder = ({ buttons, onChange }) => {
  const addBtn = () => {
    if (buttons.length >= 3) return;
    onChange([...buttons, { ...EMPTY_BTN }]);
  };
  const removeBtn = (i) => onChange(buttons.filter((_, idx) => idx !== i));
  const updateBtn = (i, key, val) => onChange(buttons.map((b, idx) => idx === i ? { ...b, [key]: val } : b));

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Interactive Controls</label>
          <p className="text-[9px] font-bold text-gray-300 uppercase mt-1">Up to 3 call-to-action buttons</p>
        </div>
        {buttons.length < 3 && (
          <button onClick={addBtn} className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-green-100 transition-all border border-green-100">
            <Add fontSize="small" /> Add Button
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {buttons.map((btn, i) => (
          <div key={i} className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 space-y-4 relative group">
            <button onClick={() => removeBtn(i)} className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-lg shadow-lg flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
            <div className="flex flex-col gap-2">
              {BTN_TYPES.map(bt => (
                <button key={bt.value} onClick={() => updateBtn(i, 'type', bt.value)}
                  className={`flex items-center justify-center gap-2 py-2 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all 
                    ${btn.type === bt.value ? 'bg-white text-gray-900 border-gray-900 shadow-sm' : 'bg-transparent text-gray-400 border-transparent hover:border-gray-200'}`}>
                  <span>{bt.icon}</span><span>{bt.label}</span>
                </button>
              ))}
            </div>
            <div className="space-y-3">
               <div>
                 <label className="block text-[8px] font-black text-gray-400 uppercase mb-1 ml-1">Button Label</label>
                 <input value={btn.text} onChange={e => updateBtn(i, 'text', e.target.value)}
                  placeholder="e.g. Shop Now"
                  className="w-full bg-white border-none rounded-xl px-3 py-2 text-xs font-black text-gray-800 outline-none focus:ring-2 focus:ring-green-500 shadow-sm" />
               </div>
              {btn.type === 'URL' && (
                <div>
                  <label className="block text-[8px] font-black text-gray-400 uppercase mb-1 ml-1">Target URL</label>
                  <input value={btn.url} onChange={e => updateBtn(i, 'url', e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-white border-none rounded-xl px-3 py-2 text-xs font-black text-gray-800 outline-none focus:ring-2 focus:ring-green-500 shadow-sm" />
                </div>
              )}
              {btn.type === 'PHONE_NUMBER' && (
                <div>
                  <label className="block text-[8px] font-black text-gray-400 uppercase mb-1 ml-1">Phone Number</label>
                  <input value={btn.phone_number} onChange={e => updateBtn(i, 'phone_number', e.target.value)}
                    placeholder="+91..."
                    className="w-full bg-white border-none rounded-xl px-3 py-2 text-xs font-black text-gray-800 outline-none focus:ring-2 focus:ring-green-500 shadow-sm" />
                </div>
              )}
            </div>
          </div>
        ))}
        {buttons.length === 0 && (
          <div className="md:col-span-3 border-2 border-dashed border-gray-100 rounded-3xl p-10 flex flex-col items-center justify-center opacity-60 hover:opacity-100 transition-opacity cursor-pointer group" onClick={addBtn}>
            <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-2xl mb-3 group-hover:scale-110 transition-transform">💬</div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Add Interactive Controls</p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── Template Modal (Create / Edit) ──────────────────────────────────────── */
const TemplateModal = ({ mode, initialData, onClose, onSave }) => {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...(initialData || {}) });
  const [saving, setSaving] = useState(false);
  const [saveMode, setSaveMode] = useState('db'); // 'db' | 'meta'
  const [error, setError] = useState('');
  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.body.trim()) { setError('Name and body are required.'); return; }
    setSaving(true); setError('');
    try { await onSave(form, saveMode); onClose(); }
    catch (e) { setError(e.message || 'An error occurred.'); }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-8">
      <div className="bg-[#F8FAFC] rounded-[3rem] shadow-2xl w-full flex flex-col md:flex-row overflow-hidden relative" style={{ maxWidth: 1200, maxHeight: '95vh' }}>
        
        {/* Background Decorator */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-[#075E54]/20 to-transparent pointer-events-none"></div>

        {/* ── Left: Form ── */}
        <div className="flex-1 flex flex-col overflow-hidden relative z-10 border-r border-gray-100">
          <div className="flex items-center justify-between px-10 py-8 bg-transparent">
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-none mb-2">
                {mode === 'edit' ? 'Modify Template' : 'Template Pipeline'}
              </h1>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-3 py-1 bg-white border border-gray-100 rounded-full">Meta HSM Interface</span>
              </div>
            </div>
            <button onClick={onClose} className="w-12 h-12 rounded-2xl bg-white/50 text-gray-400 hover:text-red-500 hover:bg-white transition-all flex items-center justify-center shadow-sm">✕</button>
          </div>

          <div className="overflow-y-auto flex-1 px-10 pb-10 space-y-8 scrollbar-hide">
            {error && <div className="bg-red-50 border border-red-100 rounded-2xl px-6 py-4 text-sm font-bold text-red-600 flex items-center gap-3">🔴 {error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Template Identity *</label>
                <input value={form.name} onChange={e => set('name', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'))}
                  placeholder="order_confirmation"
                  className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3 text-sm font-black text-gray-800 outline-none focus:ring-2 focus:ring-green-500" />
                <p className="text-[9px] font-bold text-gray-300 uppercase mt-3 italic tracking-widest">A-Z, 0-9, Underscores Only</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Target Language</label>
                <select value={form.language} onChange={e => set('language', e.target.value)}
                  className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3 text-sm font-black text-gray-800 outline-none focus:ring-2 focus:ring-green-500 appearance-none cursor-pointer">
                  {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
                </select>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-6">Interaction Category</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {CATEGORIES.map(c => (
                  <button key={c} onClick={() => set('category', c)}
                    className={`p-4 rounded-2xl border-4 transition-all text-center
                      ${form.category === c ? 'bg-[#075E54] text-white border-[#075E54] shadow-xl shadow-green-100 scale-105' : 'bg-gray-50 text-gray-400 border-transparent hover:border-gray-200'}`}>
                    <p className="text-[10px] font-black uppercase tracking-widest">{c}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Rich Multimedia Header</label>
              <div className="flex flex-wrap gap-3">
                {HEADER_TYPES.map(ht => (
                  <button key={ht.value} onClick={() => { set('header_type', ht.value); set('header_content', ''); set('header_file', null); }}
                    className={`flex items-center gap-3 px-5 py-3 rounded-2xl border-2 text-[10px] font-black uppercase tracking-widest transition-all 
                      ${form.header_type === ht.value ? 'bg-green-600 text-white border-green-600 shadow-lg shadow-green-100' : 'bg-gray-50 text-gray-400 border-transparent hover:border-gray-200'}`}>
                    <span>{ht.icon}</span><span>{ht.label}</span>
                  </button>
                ))}
              </div>

              {form.header_type === 'TEXT' && (
                <input value={form.header_content} onChange={e => set('header_content', e.target.value)}
                  placeholder="Headline copy..." 
                  className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-bold text-gray-800 outline-none focus:ring-2 focus:ring-green-500" />
              )}
              
              {(['IMAGE', 'VIDEO', 'DOCUMENT'].includes(form.header_type)) && (
                <div className="group relative">
                  <input type="file"
                    accept={form.header_type === 'IMAGE' ? 'image/*' : form.header_type === 'VIDEO' ? 'video/*' : '.pdf'}
                    onChange={e => set('header_file', e.target.files[0])}
                    className="hidden" id="header-file-input" />
                  <label htmlFor="header-file-input"
                    className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-200 rounded-[2rem] cursor-pointer group-hover:border-green-500 group-hover:bg-green-50 transition-all">
                    {form.header_file
                      ? <div className="text-center"><p className="text-sm font-black text-green-600 uppercase tracking-widest">✅ {form.header_file.name}</p></div>
                      : <>
                          <div className="text-3xl mb-4 opacity-40">📤</div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Upload {form.header_type} Asset</p>
                        </>
                    }
                  </label>
                </div>
              )}
            </div>

            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden">
               {/* Decorators */}
               <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50/50 rounded-bl-[4rem] pointer-events-none"></div>
               
               <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Core Interaction Body *</label>
               <textarea value={form.body} onChange={e => set('body', e.target.value)} rows={6}
                placeholder={"Write your core message experience here...\nExample: Hi {{1}}, your order {{2}} is ready! 🌿"}
                className="w-full bg-gray-50/50 border-none rounded-2xl px-6 py-4 text-sm font-bold text-gray-900 outline-none focus:ring-2 focus:ring-green-500 resize-none leading-relaxed" />
               <div className="flex justify-between items-center mt-4">
                 <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest italic">Use &#123;&#123;n&#125;&#125; for dynamic variables</p>
                 <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${form.body.length > 900 ? 'bg-red-50 text-red-500' : 'bg-gray-100 text-gray-400'}`}>
                   {form.body.length} / 1024
                 </div>
               </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">Footer Compliance Text</label>
                <input value={form.footer} onChange={e => set('footer', e.target.value)}
                  placeholder="e.g. Reply STOP to opt-out"
                  className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3 text-sm font-bold text-gray-800 outline-none focus:ring-2 focus:ring-green-500" />
            </div>

            <ButtonBuilder buttons={form.buttons || []} onChange={val => set('buttons', val)} />
          </div>

          <div className="px-10 py-8 border-t bg-white relative z-20 flex flex-col gap-3">
            {error && <div className="bg-red-50 border border-red-100 rounded-2xl px-5 py-3 text-xs font-bold text-red-600">🔴 {error}</div>}
            {/* Save mode toggle */}
            <div className="flex gap-2 p-1 bg-gray-100 rounded-2xl">
              <button type="button" onClick={() => setSaveMode('db')}
                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2
                  ${saveMode === 'db' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-400'}`}>
                💾 Save to Database
              </button>
              <button type="button" onClick={() => setSaveMode('meta')}
                className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2
                  ${saveMode === 'meta' ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-400'}`}>
                🚀 Submit to Meta
              </button>
            </div>
            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 py-4 bg-gray-50 text-gray-400 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-gray-100 transition-all">Cancel</button>
              <button onClick={handleSubmit} disabled={saving}
                className={`flex-[2] py-4 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[12px] disabled:opacity-50 transition-all shadow-xl flex items-center justify-center gap-3
                  ${saveMode === 'db' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' : 'bg-[#075E54] hover:bg-green-800 shadow-green-100'}`}>
                {saving
                  ? <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                  : saveMode === 'db'
                    ? (mode === 'edit' ? '💾 Update Template' : '💾 Save to Database')
                    : (mode === 'edit' ? '💾 Apply Changes to Meta' : '🚀 Push to Meta Approval')
                }
              </button>
            </div>
            {saveMode === 'db' && (
              <p className="text-[10px] text-emerald-600 font-bold text-center">
                ✅ Saved templates are auto-approved and available for automations immediately.
              </p>
            )}
            {saveMode === 'meta' && (
              <p className="text-[10px] text-amber-600 font-bold text-center">
                ⏳ Meta approval takes 24–48 hours. Required for broadcast campaigns.
              </p>
            )}
          </div>
        </div>

        {/* ── Right: Live Preview ── */}
        <div className="w-full md:w-96 bg-white flex flex-col relative z-20 border-l border-gray-50">
          <div className="px-10 py-10 flex flex-col h-full">
            <div className="mb-10">
              <h3 className="text-xl font-black text-gray-900 tracking-tight leading-none mb-2">Simulated View</h3>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Real-time handset rendering</p>
            </div>
            <div className="flex-1 flex flex-col justify-center">
               <PhonePreview t={form} />
            </div>
            <div className="mt-10 p-6 bg-gray-50 rounded-3xl border border-gray-100 flex gap-4">
              <div className="text-2xl">💡</div>
              <p className="text-[10px] font-bold text-gray-400 leading-relaxed italic uppercase">The layout shown is a close simulation. Final rendering depends on the recipient's device and OS version.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── Main Page ─────────────────────────────────────────────────────────────── */
const Templates = () => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading]     = useState(false);
  const [syncing, setSyncing]     = useState(false);
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [modal, setModal]         = useState(null);
  const [previewT, setPreviewT]   = useState(null);
  const [toast, setToast]         = useState(null);
  const [deleting, setDeleting]   = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };
  useEffect(() => { fetchTemplates(); }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    try { const res = await api.get('/whatsapp-marketing/templates/'); setTemplates(res.results || res || []); }
    catch { showToast('Failed to load templates', 'error'); }
    setLoading(false);
  };

  const syncFromMeta = async () => {
    setSyncing(true);
    try { const res = await api.get('/whatsapp-marketing/templates/fetch_from_meta/'); showToast(res.message || 'Synced!'); fetchTemplates(); }
    catch (e) { showToast('Sync failed: ' + (e.message || 'error'), 'error'); }
    setSyncing(false);
  };

  const handleSave = async (form, saveMode = 'db') => {
    const buttons = (form.buttons || []).map(b => {
      if (b.type === 'QUICK_REPLY')  return { type: 'QUICK_REPLY', text: b.text };
      if (b.type === 'URL')          return { type: 'URL', text: b.text, url: b.url };
      if (b.type === 'PHONE_NUMBER') return { type: 'PHONE_NUMBER', text: b.text, phone_number: b.phone_number };
      return b;
    });
    const payload = { ...form, buttons, header_type: form.header_type === 'NONE' ? '' : form.header_type };

    if (saveMode === 'db') {
      // Save locally — auto-approved, available for automations immediately
      if (modal?.mode === 'edit') payload.id = modal.data.id;
      const r = await api.post('/whatsapp-marketing/templates/save_to_db/', payload);
      if (r.status !== 'success') throw new Error(r.message || 'Save failed');
      showToast('Template saved to database!');
    } else {
      // Submit to Meta for approval
      if (modal?.mode === 'edit') {
        await api.patch(`/whatsapp-marketing/templates/${modal.data.id}/`, payload);
        showToast('Template updated!');
      } else {
        await api.post('/whatsapp-marketing/templates/create_on_meta/', payload);
        showToast('Submitted to Meta for approval!');
      }
    }
    fetchTemplates();
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try { await api.delete(`/whatsapp-marketing/templates/${id}/`); showToast('Deleted'); fetchTemplates(); }
    catch { showToast('Delete failed', 'error'); }
    setDeleting(null);
  };

  const counts = {
    all: templates.length,
    approved: templates.filter(t => t.status === 'approved').length,
    pending:  templates.filter(t => t.status === 'pending').length,
    rejected: templates.filter(t => t.status === 'rejected').length,
  };
  const filtered = templates.filter(t => {
    const q = search.toLowerCase();
    return (!q || t.name?.toLowerCase().includes(q) || t.body?.toLowerCase().includes(q))
      && (filterStatus === 'all' || t.status === filterStatus);
  });

  return (
    <div className="w-full px-4 sm:px-10 py-10 max-w-[1600px] mx-auto min-h-screen relative overflow-hidden">
      
      {/* Background Decorators */}
      <div className="fixed top-0 left-0 w-full h-[600px] bg-gradient-to-b from-green-50/20 to-transparent pointer-events-none"></div>
      <div className="fixed -top-32 -right-32 w-[600px] h-[600px] bg-green-200/10 rounded-full blur-[120px] pointer-events-none"></div>

      {toast && (
        <div className={`fixed bottom-10 right-10 z-[100] flex items-center gap-3 px-6 py-4 rounded-3xl shadow-2xl text-white text-sm font-black uppercase tracking-widest animate-slideUp ${toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-600'}`}>
          <span>{toast.type === 'error' ? '❌' : '✅'}</span><span>{toast.msg}</span>
        </div>
      )}

      <div className="relative z-10">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-2">WhatsApp Templates</h1>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest flex items-center gap-2">
              <SignalCellularAlt className="h-4 w-4 text-[#075E54]" />
              Meta Approved Message Structures (HSM)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={syncFromMeta} disabled={syncing}
              className="group flex items-center gap-3 px-6 py-4 bg-white text-gray-700 border border-gray-100 rounded-[2rem] hover:bg-gray-50 text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-sm active:scale-95 disabled:opacity-50">
              <Refresh className={`h-4 w-4 ${syncing ? 'animate-spin text-blue-500' : 'group-hover:rotate-180 transition-transform'}`} />
              {syncing ? 'Synchronizing Pipeline...' : 'Fetch from Meta'}
            </button>
            <button onClick={() => setModal({ mode: 'create', data: null })}
              className="flex items-center gap-3 px-8 py-4 bg-[#075E54] text-white rounded-[2rem] hover:bg-green-800 text-[12px] font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-green-100 active:scale-95">
              <Add className="h-5 w-5" />
              Build Template
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white/80 backdrop-blur-md border border-gray-100 p-3 rounded-[2.5rem] shadow-sm mb-10 flex flex-wrap items-center justify-between gap-4 sticky top-20 z-40">
          <div className="flex gap-2 p-1 bg-gray-50 rounded-full">
            {[
              { id: 'all', label: 'All Assets' },
              { id: 'approved', label: 'Approved' },
              { id: 'pending', label: 'In Review' },
              { id: 'rejected', label: 'Rejected' }
            ].map(f => (
              <button 
                key={f.id} 
                onClick={() => setFilterStatus(f.id)}
                className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all
                  ${filterStatus === f.id ? 'bg-[#075E54] text-white shadow-lg' : 'text-gray-400 hover:text-gray-900'}`}
              >
                {f.label} <span className={`ml-2 px-2 py-0.5 rounded-full text-[8px] ${filterStatus === f.id ? 'bg-white/20' : 'bg-gray-100'}`}>{counts[f.id]}</span>
              </button>
            ))}
          </div>
          
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="Filter by name or body..."
              className="pl-12 pr-6 py-3 bg-gray-50 border-none rounded-full text-[10px] font-black uppercase tracking-widest w-72 focus:ring-2 focus:ring-green-500 outline-none shadow-inner" 
            />
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center h-96 gap-4">
              <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-[2rem] animate-spin shadow-2xl shadow-green-100"></div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Querying Meta Database...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96 text-center bg-white rounded-[3rem] border border-gray-100 shadow-sm">
             <div className="w-24 h-24 bg-gray-50 text-gray-200 rounded-[2.5rem] flex items-center justify-center text-4xl mb-6 shadow-inner">📋</div>
             <h2 className="text-2xl font-black text-gray-900 mb-2">No Templates Detected</h2>
             <p className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-8">Start by building your first structured message</p>
             <button onClick={() => setModal({ mode: 'create', data: null })} className="px-10 py-4 bg-[#075E54] text-white rounded-[2rem] font-black uppercase tracking-widest text-[12px] hover:scale-105 transition-transform shadow-lg shadow-green-100">New Construction</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8">
            {filtered.map(t => {
              const sc = STATUS[t.status] || STATUS.pending;
              return (
                <div key={t.id} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:border-green-200 transition-all flex flex-col group overflow-hidden relative">
                  
                  {/* Status Strip */}
                  <div className={`h-2 w-full transition-all group-hover:h-3 ${t.status === 'approved' ? 'bg-emerald-500 shadow-lg shadow-emerald-100' : t.status === 'pending' ? 'bg-amber-400' : 'bg-red-500'}`}></div>

                  <div className="p-8 pb-4">
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-black text-gray-900 tracking-tight leading-tight truncate capitalize group-hover:text-green-700 transition-colors">
                          {t.name?.replace(/_/g, ' ')}
                        </h3>
                        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest mt-1">ID: {t.template_id ? `META: ${t.template_id}` : '💾 LOCAL DB'}</p>
                      </div>
                      <div className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest flex items-center gap-2 border ${sc.pill} shadow-sm`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${sc.dot} animate-pulse`}></div>
                        {sc.label}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-6">
                       <span className="text-[8px] font-black text-gray-400 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-full uppercase tracking-widest">{t.category}</span>
                       <span className="text-[8px] font-black text-gray-400 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-full uppercase tracking-widest">{t.language}</span>
                    </div>

                    {/* Preview Bubble Simulation */}
                    <div className="bg-[#e5ddd5] rounded-3xl p-4 shadow-inner mb-6 relative overflow-hidden h-48 opacity-80 group-hover:opacity-100 transition-opacity">
                       {/* Gradient Overlay */}
                       <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#e5ddd5] to-transparent z-10 pointer-events-none"></div>
                       
                       <div className="bg-white rounded-2xl p-4 shadow-lg text-sm relative scale-95 origin-top-left border border-gray-50">
                          {t.header_content && (
                            <p className="text-[10px] font-black text-gray-800 uppercase tracking-widest border-b border-gray-50 pb-2 mb-2 truncate">
                              {t.header_content}
                            </p>
                          )}
                          <p className="text-[11px] text-gray-600 font-medium leading-relaxed italic">{t.body || '—'}</p>
                          <div className="flex justify-end mt-2"><span className="text-[8px] opacity-40">✓✓</span></div>
                       </div>
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-4">
                       <button onClick={() => setPreviewT(t)}
                        className="flex items-center justify-center gap-2 py-4 bg-gray-50 text-gray-400 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-green-50 hover:text-green-600 transition-all border border-transparent hover:border-green-100">
                        <Visibility fontSize="small" /> Preview
                       </button>
                       <div className="flex gap-2">
                         <button onClick={() => setModal({ mode: 'edit', data: { ...t, buttons: t.buttons || [], header_type: t.header_type || 'NONE' } })}
                           className="flex-1 flex items-center justify-center bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                           <Edit fontSize="small" />
                         </button>
                         <button onClick={() => { if (window.confirm('IRREVERSIBLE ACTION: Delete this template?')) handleDelete(t.id); }}
                           disabled={deleting === t.id}
                           className="flex-1 flex items-center justify-center bg-red-50 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm disabled:opacity-50">
                           {deleting === t.id ? <Refresh className="animate-spin h-4 w-4" /> : <Delete fontSize="small" />}
                         </button>
                       </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {modal && <TemplateModal mode={modal.mode} initialData={modal.data || EMPTY_FORM} onClose={() => setModal(null)} onSave={handleSave} />}

      {/* Full Preview Modal */}
      {previewT && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setPreviewT(null)}>
          <div className="bg-[#F8FAFC] rounded-[3rem] shadow-2xl flex flex-col relative overflow-hidden w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="bg-[#075E54] text-white px-8 py-10 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-xl shadow-lg shadow-black/10">📱</div>
                <button onClick={() => setPreviewT(null)} className="w-10 h-10 rounded-full bg-white/10 hover:bg-white text-white hover:text-gray-900 transition-all flex items-center justify-center">✕</button>
              </div>
              <h2 className="text-2xl font-black tracking-tight leading-none mb-2 capitalize">{previewT.name?.replace(/_/g, ' ')}</h2>
              <div className="flex items-center gap-3">
                <span className={`text-[9px] font-black px-3 py-1 rounded-full border shadow-sm ${(STATUS[previewT.status] || STATUS.pending).pill}`}>{(STATUS[previewT.status] || STATUS.pending).label}</span>
                <span className="text-[9px] font-black text-white/60 uppercase tracking-widest">{previewT.category} · {previewT.language}</span>
              </div>
            </div>
            
            <div className="p-8">
               <PhonePreview t={previewT} />
            </div>

            {previewT.rejection_reason && (
              <div className="mx-8 mb-8 bg-red-50/50 border border-red-100 rounded-3xl p-6 flex gap-4">
                <span className="text-2xl">🚫</span>
                <div>
                   <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Rejection Logistics</p>
                   <p className="text-xs font-bold text-red-500 leading-relaxed italic">{previewT.rejection_reason}</p>
                </div>
              </div>
            )}
            
            <div className="px-8 pb-8 flex gap-4">
              <button 
                onClick={() => { setModal({ mode: 'edit', data: { ...previewT, buttons: previewT.buttons || [], header_type: previewT.header_type || 'NONE' } }); setPreviewT(null); }}
                className="flex-1 py-4 bg-white text-blue-600 border border-blue-50 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-50 transition-all shadow-sm"
              >
                Modify Structure
              </button>
              <button onClick={() => setPreviewT(null)} className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-black transition-all shadow-xl shadow-gray-200">Close Pipeline</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-slideUp { animation: slideUp .4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); } 20%, 40%, 60%, 80% { transform: translateX(4px); } }
        .animate-shake { animation: shake 0.6s cubic-bezier(.36,.07,.19,.97) both; }
      `}</style>
    </div>
  );
};

export default Templates;
