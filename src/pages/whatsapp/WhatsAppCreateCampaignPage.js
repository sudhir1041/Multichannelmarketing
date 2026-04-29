import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowBack, ArrowForward, CheckCircle, Send, Schedule,
  People, MessageOutlined, Add, Close, Visibility,
  Smartphone, DoneAll, InfoOutlined, WarningAmber,
  Sync, EditNote, EventNote, RocketLaunch, Code
} from '@mui/icons-material';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';
import api from '../../services/api';

/* ── Helpers ────────────────────────────────────────────────────────────── */
const STEPS = [
  { id: 1, label: 'Details', icon: <EditNote /> },
  { id: 2, label: 'Message', icon: <MessageOutlined /> },
  { id: 3, label: 'Audience', icon: <People /> },
  { id: 4, label: 'Schedule', icon: <EventNote /> },
  { id: 5, label: 'Launch', icon: <RocketLaunch /> },
];

const StepIndicator = ({ current }) => (
  <div className="flex items-center justify-between w-full max-w-3xl mx-auto mb-12 relative px-4">
    <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 -z-10 -translate-y-1/2" />
    <div 
      className="absolute top-1/2 left-0 h-0.5 bg-green-500 transition-all duration-500 -z-10 -translate-y-1/2" 
      style={{ width: `${((current - 1) / (STEPS.length - 1)) * 100}%` }}
    />
    {STEPS.map((s) => (
      <div key={s.id} className="flex flex-col items-center gap-3">
        <div 
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 border-4 ${
            current === s.id 
              ? 'bg-green-600 text-white border-green-100 shadow-xl shadow-green-500/20 scale-110' 
              : current > s.id 
                ? 'bg-green-100 text-green-600 border-white' 
                : 'bg-white text-slate-400 border-slate-50'
          }`}
        >
          {current > s.id ? <CheckCircle fontSize="small" /> : s.icon}
        </div>
        <span className={`text-[10px] font-black uppercase tracking-widest ${current === s.id ? 'text-green-700' : 'text-slate-400'}`}>
          {s.label}
        </span>
      </div>
    ))}
  </div>
);

const WhatsAppSimulator = ({ message, template, params, fromName }) => {
  let displayBody = template ? template.body : message;
  if (template && params) {
    Object.keys(params).forEach(k => {
      displayBody = displayBody.replace(new RegExp(`{{\\s*${k}\\s*}}`, 'g'), params[k] || `{{${k}}}`);
    });
  }

  const getTime = () => {
    const now = new Date();
    return now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
  };

  return (
    <div className="w-[340px] h-[680px] bg-slate-900 rounded-[50px] border-[10px] border-slate-800 shadow-2xl overflow-hidden relative font-sans flex flex-col">
      {/* Top Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-20 flex items-center justify-center">
        <div className="w-8 h-1 bg-slate-700 rounded-full" />
      </div>

      {/* WhatsApp Header */}
      <div className="bg-[#075e54] pt-8 pb-3 px-6 flex items-center gap-3 flex-shrink-0">
        <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-black text-sm">
          {fromName?.charAt(0) || 'N'}
        </div>
        <div>
          <h4 className="text-white text-sm font-bold leading-none mb-1">{fromName || 'Nursery Nisarga'}</h4>
          <p className="text-white/60 text-[10px]">online</p>
        </div>
      </div>

      {/* Chat Body */}
      <div className="flex-1 bg-[#e5ddd5] p-4 overflow-y-auto space-y-4">
        <div className="flex justify-center">
          <span className="bg-white/60 text-[10px] px-3 py-1 rounded-lg text-slate-600 font-bold uppercase tracking-wider">Today</span>
        </div>

        <div className="relative bg-white rounded-2xl p-3 shadow-md max-w-[85%] animate-[scaleIn_0.3s_ease-out]">
          <div className="absolute -left-1 top-3 w-3 h-3 bg-white rotate-45" />
          
          {template?.header_content && (
             <div className="mb-2 font-black text-[10px] text-slate-400 uppercase tracking-widest border-b pb-1">
               {template.header_content}
             </div>
          )}

          <p className="text-[13px] text-slate-800 font-medium whitespace-pre-wrap leading-relaxed">
            {displayBody || 'Start typing your campaign message to see how it looks here...'}
          </p>

          {template?.footer && (
            <p className="text-[11px] text-slate-400 mt-2 italic">
              {template.footer}
            </p>
          )}

          <div className="flex items-center justify-end gap-1 mt-1">
            <span className="text-[9px] text-slate-400 font-bold">{getTime()}</span>
            <DoneAll style={{ fontSize: 13 }} className="text-blue-500" />
          </div>
        </div>
      </div>

      {/* WhatsApp Input Mock */}
      <div className="bg-slate-100 p-3 h-14 flex items-center gap-2 flex-shrink-0">
        <div className="flex-1 bg-white rounded-full h-8 px-4" />
        <div className="w-8 h-8 rounded-full bg-[#128c7e] flex items-center justify-center text-white">
          <Send style={{ fontSize: 14 }} />
        </div>
      </div>
    </div>
  );
};

/* ── Main Page ──────────────────────────────────────────────────────────── */
const WhatsAppCreateCampaignPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    use_template: true,
    template_id: '',
    message: '',
    contact_list: 'all',
    scheduled_at: '',
    sendNow: true,
    template_params: {},
  });

  const [templates, setTemplates] = useState([]);
  const [contactLists, setContactLists] = useState([]);
  const [contactStats, setContactStats] = useState({ total: 0 });
  const [selectedTpl, setSelectedTpl] = useState(null);
  const [testPhone, setTestPhone] = useState('');
  const [testSent, setTestSent] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    api.get('/whatsapp-marketing/templates/').then(r => setTemplates(r.results || [])).catch(console.error);
    api.get('/whatsapp-marketing/contacts/get_lists/').then(r => setContactLists(r.results || r || [])).catch(console.error);
    api.get('/whatsapp-marketing/contacts/?opted_in=true&limit=1').then(r => setContactStats({ total: r.count || 0 })).catch(console.error);
  }, []);

  const handleTemplateChange = (id) => {
    const tpl = templates.find(t => t.id === parseInt(id));
    setSelectedTpl(tpl || null);
    set('template_id', id);
    if (tpl) {
      set('message', tpl.body);
      const matches = [...tpl.body.matchAll(/{{\s*(\d+)\s*}}/g)];
      const params = {};
      matches.forEach(m => params[m[1]] = '');
      set('template_params', params);
    } else {
      set('template_params', {});
    }
  };

  const syncTemplates = async () => {
    setLoading(true);
    try {
      await api.post('/whatsapp-marketing/templates/sync_from_meta/');
      const r = await api.get('/whatsapp-marketing/templates/');
      setTemplates(r.results || []);
      toast.success('Templates synced with Meta');
    } catch (e) { setError('Could not sync templates from Meta'); }
    finally { setLoading(false); }
  };

  const handleTest = async () => {
    if (!testPhone.trim()) return;
    setLoading(true);
    setError('');
    setTestSent(false);
    try {
      const payload = {
        test_phone: testPhone,
        template_id: form.use_template ? form.template_id : null,
        message: form.message,
        template_params: form.use_template ? form.template_params : {},
      };
      const r = await api.post('/whatsapp-marketing/campaigns/send_test_message/', payload);
      if (r.status === 'success') {
        setTestSent(true);
      } else {
        setError(r.message || 'Meta API delivery failed. Check your token.');
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Token might be expired or invalid.');
    }
    finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    setLoading(true); setError('');
    try {
      // Convert datetime-local (local time) to UTC ISO string for backend
      let scheduledAt = null;
      if (!form.sendNow && form.scheduled_at) {
        const localDate = new Date(form.scheduled_at);
        if (isNaN(localDate.getTime())) {
          setError('Invalid scheduled date/time.');
          setLoading(false);
          return;
        }
        if (localDate <= new Date()) {
          setError('Scheduled time must be in the future.');
          setLoading(false);
          return;
        }
        scheduledAt = localDate.toISOString();
      }
      const payload = {
        name: form.name,
        template_id: form.use_template ? form.template_id : null,
        message: form.message,
        contact_list: form.contact_list,
        template_params: form.use_template ? form.template_params : {},
        scheduled_at: scheduledAt,
      };
      const r = await api.post('/whatsapp-marketing/campaigns/create_campaign/', payload);
      if (r.campaign) {
        if (form.sendNow) {
          await api.post(`/whatsapp-marketing/campaigns/${r.campaign.id}/send_now/`);
        }
        navigate('/marketing/whatsapp/campaigns');
      } else {
        setError(r.message || 'Failed to initialize campaign');
      }
    } catch (e) { setError('Something went wrong. Please check your connection.'); }
    finally { setLoading(false); }
  };

  const audienceCount = form.contact_list === 'all'
    ? contactStats.total
    : contactLists.find(l => l.list_name === form.contact_list)?.contact_count || 0;

  const canProceed = () => {
    if (step === 1) return form.name.trim().length >= 3;
    if (step === 2) return form.use_template ? !!form.template_id : form.message.trim().length > 0;
    if (step === 4 && !form.sendNow) return !!form.scheduled_at;
    return true;
  };

  const renderStepContent = () => {
    switch (step) {
      case 1: return (
        <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <h3 className="text-xl font-black text-slate-800 tracking-tight mb-2">Campaign Details</h3>
            <p className="text-sm text-slate-400 mb-8 font-medium">Give your campaign a title to track its performance later.</p>
            
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Internal Reference Name</label>
              <input 
                type="text" 
                value={form.name} 
                onChange={e => set('name', e.target.value)} 
                placeholder="e.g. Summer Sale 2025 - Mumbai Zone" 
                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none transition-all font-bold text-slate-700" 
              />
              <div className="mt-4 flex items-center gap-2 p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl">
                 <InfoOutlined className="text-indigo-500" fontSize="small" />
                 <p className="text-[11px] text-indigo-700 font-bold leading-relaxed">
                   This name is for your reference only. Your customers will see the brand name "Nursery Nisarga" in the WhatsApp chat.
                 </p>
              </div>
            </div>
          </div>
        </div>
      );

      case 2: return (
        <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-black text-slate-800 tracking-tight">Message Content</h3>
              <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
                 <button onClick={() => set('use_template', true)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${form.use_template ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400'}`}>Template</button>
                 <button onClick={() => set('use_template', false)} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${!form.use_template ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400'}`}>Direct</button>
              </div>
            </div>

            {form.use_template ? (
              <div className="space-y-6">
                <div className="flex gap-3">
                  <select 
                    value={form.template_id} 
                    onChange={e => handleTemplateChange(e.target.value)}
                    className="flex-1 px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-green-500 outline-none font-bold text-slate-700"
                  >
                    <option value="">Choose an approved template...</option>
                    {templates.filter(t => t.status === 'approved').map(t => (
                      <option key={t.id} value={t.id}>{t.name} • {t.category}</option>
                    ))}
                  </select>
                  <button onClick={syncTemplates} className="w-14 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all hover:bg-slate-50">
                    <Sync />
                  </button>
                </div>
                
                {selectedTpl && Object.keys(form.template_params).length > 0 && (
                  <div className="bg-slate-50/50 rounded-3xl p-8 border border-slate-200 space-y-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-green-100 text-green-600 flex items-center justify-center">
                                <Code fontSize="small" />
                            </div>
                            <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest italic">Neural Variable Mapping</h4>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{Object.keys(form.template_params).length} Nodes Detected</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {Object.keys(form.template_params).map(k => {
                        // Extract snippet with the parameter
                        const body = selectedTpl.body || '';
                        const paramStr = `{{${k}}}`;
                        const idx = body.indexOf(paramStr);
                        const snippet = idx !== -1 
                          ? `...${body.substring(Math.max(0, idx - 15), Math.min(body.length, idx + paramStr.length + 15))}...`
                          : 'Dynamic Variable';
                          
                        return (
                          <div key={k} className="group flex flex-col gap-2">
                            <div className="flex items-center justify-between px-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Variable {paramStr}</label>
                                <span className="text-[9px] text-indigo-500 font-bold italic truncate max-w-[120px]">{snippet}</span>
                            </div>
                            <input 
                              type="text" 
                              value={form.template_params[k]}
                              onChange={e => set('template_params', { ...form.template_params, [k]: e.target.value })}
                              placeholder={`Map value for ${paramStr}...`}
                              className="w-full px-5 py-4 bg-white border border-slate-200 rounded-[20px] focus:bg-white focus:ring-4 focus:ring-green-500/10 focus:border-green-500 outline-none transition-all font-bold text-slate-700 text-sm shadow-sm group-hover:border-slate-300" 
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <textarea 
                  value={form.message} 
                  onChange={e => set('message', e.target.value)}
                  placeholder="Tell your story..." 
                  rows={8}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-3xl focus:bg-white focus:border-green-500 outline-none text-base font-medium resize-none leading-relaxed" 
                />
                <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-100 rounded-2xl">
                   <WarningAmber className="text-orange-500" fontSize="small" />
                   <p className="text-[10px] text-orange-700 font-bold leading-snug">
                     Custom text only works for active sessions (24h Window). For marketing, use Meta-approved Templates.
                   </p>
                </div>
              </div>
            )}
          </div>
        </div>
      );

      case 3: return (
        <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <h3 className="text-xl font-black text-slate-800 tracking-tight mb-8">Audience Selection</h3>
            
            <div className="grid grid-cols-1 gap-4">
               <button 
                  onClick={() => set('contact_list', 'all')}
                  className={`flex items-center gap-4 p-6 rounded-3xl border-2 transition-all ${form.contact_list === 'all' ? 'border-green-500 bg-green-50 ring-4 ring-green-500/5' : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50'}`}
               >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${form.contact_list === 'all' ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                    <People />
                  </div>
                  <div className="text-left">
                    <p className="font-black text-slate-800">All Engaged Contacts</p>
                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">{contactStats.total.toLocaleString()} Verified Profiles</p>
                  </div>
                  {form.contact_list === 'all' && <CheckCircle className="ml-auto text-green-600" />}
               </button>

               <div className="h-px bg-slate-100 my-2 flex items-center justify-center">
                  <span className="bg-white px-4 text-[9px] font-black text-slate-300 uppercase tracking-widest">Or Select List</span>
               </div>

               {contactLists.map(list => (
                 <button 
                    key={list.list_name}
                    onClick={() => set('contact_list', list.list_name)}
                    className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all ${form.contact_list === list.list_name ? 'border-green-500 bg-green-50' : 'border-slate-100 bg-white hover:border-slate-200'}`}
                 >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${form.contact_list === list.list_name ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                      <EditNote fontSize="small" />
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-slate-800 text-sm">{list.list_name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{list.contact_count?.toLocaleString() || 0} Contacts</p>
                    </div>
                 </button>
               ))}
            </div>
          </div>
        </div>
      );

      case 4: return (
        <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <h3 className="text-xl font-black text-slate-800 tracking-tight mb-8">Delivery Schedule</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
               <button 
                  onClick={() => set('sendNow', true)}
                  className={`p-6 rounded-[32px] border-2 transition-all text-left flex flex-col gap-4 ${form.sendNow ? 'border-green-500 bg-green-50 ring-4 ring-green-500/5' : 'border-slate-100 bg-white'}`}
               >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${form.sendNow ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                    <RocketLaunch />
                  </div>
                  <div>
                    <p className="font-black text-slate-800 text-sm uppercase italic">Dispatch Now</p>
                    <p className="text-[10px] font-bold text-slate-400 mt-1">Start blast immediately</p>
                  </div>
               </button>

               <button 
                  onClick={() => set('sendNow', false)}
                  className={`p-6 rounded-[32px] border-2 transition-all text-left flex flex-col gap-4 ${!form.sendNow ? 'border-green-500 bg-green-50' : 'border-slate-100 bg-white'}`}
               >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${!form.sendNow ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                    <EventNote />
                  </div>
                  <div>
                    <p className="font-black text-slate-800 text-sm uppercase italic">Schedule Later</p>
                    <p className="text-[10px] font-bold text-slate-400 mt-1">Pick a perfect moment</p>
                  </div>
               </button>
            </div>

            {!form.sendNow && (
              <div className="animate-[scaleIn_0.2s_ease-out]">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Dispatch Time</label>
                <input 
                  type="datetime-local" 
                  value={form.scheduled_at} 
                  min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
                  onChange={e => set('scheduled_at', e.target.value)}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-green-500 outline-none font-bold text-slate-700" 
                />
              </div>
            )}
          </div>

          <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl">
             <h3 className="text-sm font-black uppercase tracking-widest mb-4 text-white/40 italic flex items-center gap-2">
                <Visibility style={{ fontSize: 14 }} /> Test Flight
             </h3>
             <div className="flex gap-2">
                <input 
                   type="text" 
                   value={testPhone} 
                   onChange={e => setTestPhone(e.target.value)} 
                   placeholder="Your phone: +91..." 
                   className="flex-1 bg-white/10 border border-white/10 rounded-2xl px-5 py-3 outline-none focus:bg-white/20 transition-all font-bold text-sm"
                />
                <button 
                  onClick={handleTest}
                  className="bg-green-600 hover:bg-green-500 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
                >
                  Send Test
                </button>
             </div>
             {testSent && <p className="text-green-400 text-[10px] font-black uppercase tracking-widest mt-4">✓ Sample dispatched successfully</p>}
          </div>
        </div>
      );

      case 5: return (
        <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <h3 className="text-xl font-black text-slate-800 tracking-tight mb-8 italic">Final Compliance Check</h3>
            
            <div className="space-y-3">
              {[
                { label: 'Campaign Title', value: form.name },
                { label: 'Target Audience', value: `${audienceCount.toLocaleString()} Verified Contacts` },
                { label: 'Launch Protocol', value: form.sendNow ? 'Immediate Blast' : 'Scheduled Release' },
                { label: 'Message Engine', value: form.use_template ? 'Meta Template' : 'Direct Script' },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{row.label}</span>
                  <span className="text-xs font-black text-slate-800">{row.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 p-6 bg-green-50 border border-green-100 rounded-[32px] flex items-center gap-4">
               <div className="w-14 h-14 bg-green-600 rounded-full flex items-center justify-center text-white text-2xl shadow-lg shadow-green-500/20">
                 🚀
               </div>
               <div>
                  <h4 className="font-black text-green-800 leading-none">Ready for Blast?</h4>
                  <p className="text-[10px] text-green-600 font-bold uppercase tracking-widest mt-1">This action will consume credits</p>
               </div>
            </div>
          </div>
        </div>
      );

      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-12 font-sans relative overflow-x-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-green-100/50 rounded-full blur-[120px] -z-10 -translate-y-1/2 translate-x-1/2" />
      
      {/* Header */}
      <div className="max-w-[1400px] mx-auto mb-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/marketing/whatsapp/campaigns')}
            className="w-14 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-slate-400 hover:text-green-600 transition-all hover:shadow-xl hover:-translate-x-1"
          >
            <ArrowBack />
          </button>
          <div>
            <h1 className="text-4xl font-black text-slate-800 tracking-tighter leading-none mb-2">Build Campaign</h1>
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2 italic">
               <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
               Broadcasting Network • v2.0
            </p>
          </div>
        </div>

        <div className="flex bg-white px-2 py-2 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50">
           <StepIndicator current={step} />
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-12 items-start pb-20">
        {/* Left Side - Config */}
        <div className="xl:col-span-8 flex flex-col gap-8">
          {error && (
            <div className="p-5 bg-rose-50 border border-rose-100 rounded-3xl flex items-center gap-4 animate-[bounce_1s_ease-in-out]">
              <div className="w-10 h-10 bg-rose-500 rounded-2xl flex items-center justify-center text-white">
                <WarningAmber />
              </div>
              <div>
                <p className="text-xs font-black text-rose-800 uppercase tracking-widest">Initialization Error</p>
                <p className="text-sm font-medium text-rose-700">{error}</p>
              </div>
              <button onClick={() => setError('')} className="ml-auto text-rose-400 hover:text-rose-600">
                 <Close style={{ fontSize: 18 }} />
              </button>
            </div>
          )}

          {renderStepContent()}

          {/* Navigation */}
          <div className="flex items-center justify-between pt-4">
             <button 
               onClick={() => step > 1 ? setStep(step - 1) : navigate('/marketing/whatsapp/campaigns')}
               className="flex items-center gap-2 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-500 hover:bg-slate-100 transition-all"
             >
               <ArrowBack fontSize="small" /> Back
             </button>

             {step < STEPS.length ? (
               <button 
                 onClick={() => canProceed() && setStep(step + 1)}
                 disabled={!canProceed()}
                 className="flex items-center gap-3 px-10 py-4 bg-slate-900 hover:bg-black text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl transition-all hover:-translate-y-1 active:translate-y-0 disabled:opacity-30 disabled:cursor-not-allowed"
               >
                 Continue <ArrowForward fontSize="small" />
               </button>
             ) : (
               <button 
                onClick={handleSubmit} 
                disabled={loading}
                className="flex items-center gap-3 px-10 py-4 bg-green-600 hover:bg-green-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
               >
                 {loading ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Igniting...</>
                 ) : (
                    <>{form.sendNow ? <><RocketLaunch fontSize="small" /> Launch Network Blast</> : <><Schedule fontSize="small" /> Arm Schedule</>}</>
                 )}
               </button>
             )}
          </div>
        </div>

        {/* Right Side - Simulation */}
        <div className="hidden xl:col-span-4 xl:flex justify-center sticky top-12">
           <WhatsAppSimulator 
             message={form.message} 
             template={selectedTpl} 
             params={form.template_params}
             fromName="Nursery Nisarga"
           />
        </div>
      </div>

      <style>{`
        @keyframes scaleIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes fadeIn { from { transform: translateY(10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      `}</style>
    </div>
  );
};

export default WhatsAppCreateCampaignPage;

