import React, { useState, useEffect, useCallback } from 'react';
import {
  Send, Groups, Schedule, CheckCircle, Bolt, FilterList,
  Search, Close, Add, ArrowForward, ArrowBack, Campaign,
  PlayArrow, AccessTime, People, BarChart, Refresh,
  Phone, PersonOutline, Label, CheckBox, CheckBoxOutlineBlank,
  Notifications
} from '@mui/icons-material';
import api from '../../services/api';

/* ─── Status Badge ─── */
const StatusBadge = ({ status }) => {
  const map = {
    sent:      { bg: 'bg-green-100',  text: 'text-green-700',  label: '✅ Sent' },
    sending:   { bg: 'bg-blue-100',   text: 'text-blue-700',   label: '📤 Sending' },
    scheduled: { bg: 'bg-amber-100',  text: 'text-amber-700',  label: '🗓 Scheduled' },
    draft:     { bg: 'bg-gray-100',   text: 'text-gray-600',   label: '📝 Draft' },
    paused:    { bg: 'bg-orange-100', text: 'text-orange-700', label: '⏸ Paused' },
  };
  const s = map[status] || map.draft;
  return (
    <span className={`${s.bg} ${s.text} text-xs font-bold px-2.5 py-1 rounded-full`}>{s.label}</span>
  );
};

/* ─── Progress Ring ─── */
const Ring = ({ pct, size = 60, stroke = 5, color = '#16a34a' }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#e5e7eb" strokeWidth={stroke} fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.5s ease' }} />
    </svg>
  );
};

/* ─── Step Indicator ─── */
const Steps = ({ current, steps }) => (
  <div className="flex items-center gap-2 mb-8">
    {steps.map((s, i) => {
      const done = i < current;
      const active = i === current;
      return (
        <React.Fragment key={i}>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all
            ${active ? 'bg-green-600 text-white shadow-lg shadow-green-200' :
              done ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
            {done ? <CheckCircle style={{ fontSize: 14 }} /> : <span>{i + 1}</span>}
            <span className="hidden sm:inline">{s}</span>
          </div>
          {i < steps.length - 1 && (
            <div className={`flex-1 h-0.5 rounded ${done ? 'bg-green-400' : 'bg-gray-200'}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

const STEPS = ['Audience', 'Message', 'Schedule', 'Review & Send'];

/* ─── Main Component ─── */
export default function Broadcast() {
  /* ── Data ── */
  const [contactLists, setContactLists] = useState([]);
  const [templates, setTemplates]       = useState([]);
  const [broadcasts, setBroadcasts]     = useState([]);
  const [loading, setLoading]           = useState(false);
  const [sending, setSending]           = useState(false);
  const [error, setError]               = useState('');
  const [success, setSuccess]           = useState('');

  /* ── Creator ── */
  const [creating, setCreating]     = useState(false);
  const [step, setStep]             = useState(0);
  const [tagFilter, setTagFilter]   = useState('');
  const [audiencePreview, setAudiencePreview] = useState(null);

  const [form, setForm] = useState({
    name: '',
    audience: 'all',          // 'all' | list name | 'tagged:<tag>'
    use_template: true,
    template_id: '',
    template_params: {},
    message: '',
    sendNow: true,
    scheduled_at: '',
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  /* ── Fetch on mount ── */
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch all in parallel but handle errors per-request
      const [tmplRes, broadRes, listsRes] = await Promise.allSettled([
        api.get('/whatsapp-marketing/templates/?page_size=200'),
        api.get('/whatsapp-marketing/campaigns/?page_size=100'),
        api.get('/whatsapp-marketing/contacts/contact_lists/'),
      ]);

      if (tmplRes.status === 'fulfilled') {
        const data = tmplRes.value;
        setTemplates(data.results || (Array.isArray(data) ? data : []));
      }
      if (broadRes.status === 'fulfilled') {
        const data = broadRes.value;
        setBroadcasts(data.results || (Array.isArray(data) ? data : []));
      }
      if (listsRes.status === 'fulfilled') {
        const data = listsRes.value;
        setContactLists(Array.isArray(data) ? data : (data.results || []));
      }

    } catch (e) {
      setError('Failed to load data. Check your connection and refresh.');
      console.error('Broadcast fetchData error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  /* ── Preview audience count ── */
  const previewAudience = useCallback(async () => {
    try {
      let url = '/whatsapp-marketing/contacts/?opted_in=true&is_blocked=false&page_size=1';
      if (form.audience !== 'all') {
        if (form.audience.startsWith('tagged:')) {
          url += `&tags=${encodeURIComponent(form.audience.slice(7))}`;
        } else {
          url += `&list_name=${encodeURIComponent(form.audience)}`;
        }
      }
      const r = await api.get(url);
      setAudiencePreview(r.count ?? (Array.isArray(r) ? r.length : '?'));
    } catch { setAudiencePreview('?'); }
  }, [form.audience]);

  useEffect(() => { previewAudience(); }, [previewAudience]);

  /* ── Template param extraction ── */
  const selectedTemplate = templates.find(t => String(t.id) === String(form.template_id));
  const extractParams = (body = '') => {
    const matches = [...body.matchAll(/\{\{(\d+)\}\}/g)];
    return [...new Set(matches.map(m => m[1]))].sort((a, b) => Number(a) - Number(b));
  };
  const paramKeys = selectedTemplate ? extractParams(selectedTemplate.body) : [];

  /* ── Submit broadcast ── */
  const handleSend = async () => {
    setSending(true); setError('');
    try {
      const payload = {
        name: form.name || `Broadcast ${new Date().toLocaleDateString('en-IN')}`,
        template_id: form.use_template ? form.template_id : null,
        message: form.message,
        contact_list: form.audience === 'all' ? 'all' : form.audience.startsWith('tagged:') ? null : form.audience,
        target_tags: form.audience.startsWith('tagged:') ? form.audience.slice(7) : '',
        template_params: form.use_template ? form.template_params : {},
        scheduled_at: (!form.sendNow && form.scheduled_at) ? form.scheduled_at : null,
      };
      const r = await api.post('/whatsapp-marketing/campaigns/create_campaign/', payload);
      if (r.campaign) {
        if (form.sendNow) {
          await api.post(`/whatsapp-marketing/campaigns/${r.campaign.id}/send_now/`);
        }
        setSuccess(`✅ Broadcast "${r.campaign.name}" ${form.sendNow ? 'launched!' : 'scheduled!'}`);
        setCreating(false);
        setStep(0);
        setForm({ name: '', audience: 'all', use_template: true, template_id: '', template_params: {}, message: '', sendNow: true, scheduled_at: '' });
        fetchData();
      } else {
        setError(r.message || 'Failed to create broadcast');
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Something went wrong');
    } finally { setSending(false); }
  };

  /* ── Resend / Cancel ── */
  const handleAction = async (id, action_type) => {
    try {
      if (action_type === 'send_now') await api.post(`/whatsapp-marketing/campaigns/${id}/send_now/`);
      if (action_type === 'cancel') await api.post(`/whatsapp-marketing/campaigns/${id}/cancel/`);
      fetchData();
    } catch { setError('Action failed'); }
  };

  /* ── Validation per step ── */
  const stepValid = () => {
    if (step === 0) return !!form.audience;
    if (step === 1) return form.use_template ? !!form.template_id : form.message.length > 2;
    if (step === 2) return form.sendNow || !!form.scheduled_at;
    return true;
  };

  /* ── Tags list from contacts ── */
  const [allTags, setAllTags] = useState([]);
  useEffect(() => {
    api.get('/whatsapp-marketing/contacts/?page_size=200').then(r => {
      const contacts = r.results || []; // apiService returns data directly, assume r is { count: N, results: [...] }
      const tags = new Set();
      contacts.forEach(c => (c.tags || '').split(',').forEach(t => { if (t.trim()) tags.add(t.trim()); }));
      setAllTags([...tags].sort());
    }).catch(() => {});
  }, []);

  /* ─── RENDER ─── */
  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <Send className="text-green-600" style={{ fontSize: 22 }} />
            WhatsApp Broadcast
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">Send messages to your audience instantly or on a schedule</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchData} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Refresh style={{ fontSize: 20 }} />
          </button>
          <button
            onClick={() => { setCreating(true); setStep(0); setError(''); setSuccess(''); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl font-bold text-sm shadow hover:bg-green-700 transition-all hover:shadow-green-200 hover:shadow-lg"
          >
            <Add style={{ fontSize: 18 }} /> New Broadcast
          </button>
        </div>
      </div>

      {/* Alerts */}
      {success && (
        <div className="mx-6 mt-4 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm font-semibold flex items-center gap-2">
          <CheckCircle className="text-green-500" style={{ fontSize: 18 }} /> {success}
          <button onClick={() => setSuccess('')} className="ml-auto text-green-400 hover:text-green-600"><Close style={{ fontSize: 16 }} /></button>
        </div>
      )}
      {error && (
        <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm font-semibold flex items-center gap-2">
          ⚠️ {error}
          <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600"><Close style={{ fontSize: 16 }} /></button>
        </div>
      )}

      {/* Create Broadcast Wizard Modal */}
      {creating && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setCreating(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden mx-4">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-green-600 to-emerald-500 px-8 py-5 flex-shrink-0">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-black text-white">Create Broadcast</h2>
                  <p className="text-green-100 text-xs mt-0.5">WhatsApp Cloud API · Bulk Messaging</p>
                </div>
                <button onClick={() => setCreating(false)} className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                  <Close />
                </button>
              </div>
              <Steps current={step} steps={STEPS} />
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto px-8 py-6">
              {/* ── Step 0: Audience ── */}
              {step === 0 && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Broadcast Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={e => set('name', e.target.value)}
                      placeholder={`e.g. Diwali Offer 2025, New Arrival...`}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-3">
                      <Groups style={{ fontSize: 16 }} className="mr-1.5" />
                      Target Audience
                    </label>

                    {/* All contacts */}
                    <div
                      onClick={() => set('audience', 'all')}
                      className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all mb-3
                        ${form.audience === 'all' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <People className="text-green-600" style={{ fontSize: 20 }} />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-800 text-sm">All Opted-In Contacts</p>
                        <p className="text-xs text-gray-400 mt-0.5">Send to everyone who has opted in</p>
                      </div>
                      {form.audience === 'all' && <CheckCircle className="text-green-500 flex-shrink-0" />}
                    </div>

                    {/* Contact Lists */}
                    {contactLists.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">By Contact List</p>
                        <div className="space-y-2">
                          {contactLists.filter(l => !l.list_name?.startsWith('__') && l.list_name !== 'Chats').map(l => (
                            <div
                              key={l.list_name}
                              onClick={() => set('audience', l.list_name)}
                              className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all
                                ${form.audience === l.list_name ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-gray-200'}`}
                            >
                              <PersonOutline className={form.audience === l.list_name ? 'text-green-600' : 'text-gray-400'} style={{ fontSize: 18 }} />
                              <span className="flex-1 text-sm font-semibold text-gray-700">{l.list_name}</span>
                              <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{l.contact_count}</span>
                              {form.audience === l.list_name && <CheckCircle className="text-green-500" style={{ fontSize: 18 }} />}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* By Tag */}
                    {allTags.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">By Tag</p>
                        <div className="flex flex-wrap gap-2">
                          {allTags.map(tag => (
                            <button
                              key={tag}
                              onClick={() => set('audience', `tagged:${tag}`)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border-2 transition-all
                                ${form.audience === `tagged:${tag}` ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                            >
                              <Label style={{ fontSize: 12 }} /> {tag}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Audience Count Preview */}
                  {audiencePreview !== null && (
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <People className="text-blue-600" style={{ fontSize: 18 }} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-blue-900">{audiencePreview} contacts will receive this broadcast</p>
                        <p className="text-xs text-blue-500 mt-0.5">Only opted-in, non-blocked contacts are counted</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── Step 1: Message ── */}
              {step === 1 && (
                <div className="space-y-5">
                  {/* Toggle */}
                  <div className="flex gap-3">
                    {[
                      { v: true, label: '📋 Use Template', sub: 'Approved templates bypass the 24h window' },
                      { v: false, label: '✍️ Custom Text', sub: 'Only within 24h session window' },
                    ].map(opt => (
                      <button key={String(opt.v)} type="button" onClick={() => set('use_template', opt.v)}
                        className={`flex-1 p-3.5 rounded-xl border-2 text-left transition-all ${form.use_template === opt.v ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'}`}>
                        <p className={`text-sm font-bold ${form.use_template === opt.v ? 'text-green-700' : 'text-gray-700'}`}>{opt.label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{opt.sub}</p>
                      </button>
                    ))}
                  </div>

                  {form.use_template ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Select Approved Template</label>
                        <select
                          value={form.template_id}
                          onChange={e => set('template_id', e.target.value)}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none bg-white"
                        >
                          <option value="">-- Choose a template --</option>
                          {templates.map(t => (
                            <option key={t.id} value={t.id}>{t.name} ({t.language || 'en'}) · {t.category}</option>
                          ))}
                        </select>
                      </div>

                      {/* Template preview */}
                      {selectedTemplate && (
                        <div className="bg-[#e5ddd5] rounded-2xl p-4">
                          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Preview</p>
                          {selectedTemplate.header_content && (
                            <div className="bg-white rounded-t-xl px-4 py-2 text-xs font-bold text-gray-700 border-b border-gray-100">{selectedTemplate.header_content}</div>
                          )}
                          <div className="bg-white rounded-xl px-4 py-3 text-sm text-gray-800 leading-relaxed whitespace-pre-line shadow-sm">
                            {selectedTemplate.body}
                          </div>
                          {selectedTemplate.footer && (
                            <p className="text-[10px] text-gray-400 mt-1 px-1">{selectedTemplate.footer}</p>
                          )}
                        </div>
                      )}

                      {/* Parameters */}
                      {paramKeys.length > 0 && (
                        <div className="space-y-3 border border-dashed border-green-300 rounded-xl p-4 bg-green-50">
                          <p className="text-xs font-bold text-green-700">📝 Template Variables</p>
                          <p className="text-xs text-green-600">You can use <code className="bg-green-100 px-1 rounded">{'{{name}}'}</code>, <code className="bg-green-100 px-1 rounded">{'{{phone}}'}</code>, <code className="bg-green-100 px-1 rounded">{'{{email}}'}</code> for dynamic values</p>
                          {paramKeys.map(k => (
                            <div key={k}>
                              <label className="text-xs font-bold text-gray-600 mb-1 block">Variable {`{{${k}}}`}</label>
                              <input
                                type="text"
                                value={form.template_params[k] || ''}
                                onChange={e => set('template_params', { ...form.template_params, [k]: e.target.value })}
                                placeholder={`e.g. {{name}}, {{phone}}, or a static value`}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 outline-none"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Message Text</label>
                      <textarea
                        value={form.message}
                        onChange={e => set('message', e.target.value)}
                        placeholder="Type your message here. Use {{name}}, {{phone}}, {{email}} for dynamic values..."
                        rows={6}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none resize-none"
                      />
                      <p className="text-xs text-gray-400 mt-1">{form.message.length} characters</p>
                    </div>
                  )}
                </div>
              )}

              {/* ── Step 2: Schedule ── */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="flex gap-3">
                    {[
                      { v: true,  label: '⚡ Send Now',    sub: 'Messages are dispatched immediately via Celery' },
                      { v: false, label: '🗓 Schedule',     sub: 'Pick a date & time in IST to send later' },
                    ].map(opt => (
                      <button key={String(opt.v)} type="button" onClick={() => set('sendNow', opt.v)}
                        className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${form.sendNow === opt.v ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white'}`}>
                        <p className={`text-sm font-bold ${form.sendNow === opt.v ? 'text-green-700' : 'text-gray-700'}`}>{opt.label}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{opt.sub}</p>
                      </button>
                    ))}
                  </div>

                  {!form.sendNow && (
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Schedule Date & Time (IST)</label>
                      <input
                        type="datetime-local"
                        value={form.scheduled_at}
                        onChange={e => set('scheduled_at', e.target.value)}
                        min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-green-500 outline-none"
                      />
                    </div>
                  )}

                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-sm text-amber-800">
                    <p className="font-bold mb-1">⚠️ WhatsApp Broadcast Rules</p>
                    <ul className="text-xs space-y-1 list-disc ml-4 text-amber-700">
                      <li>You can only broadcast using <strong>pre-approved templates</strong> to contacts outside 24h window</li>
                      <li>Marketing templates require explicit opt-in from recipients</li>
                      <li>Meta may throttle sends for new numbers — warm up gradually</li>
                      <li>Messages are sent via Celery workers in parallel — large lists may take a few minutes</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* ── Step 3: Review ── */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-2xl p-5 space-y-3">
                    {[
                      { label: 'Broadcast Name', value: form.name || `Broadcast ${new Date().toLocaleDateString('en-IN')}` },
                      { label: 'Audience',        value: form.audience === 'all' ? 'All Opted-In Contacts' : form.audience.startsWith('tagged:') ? `Tag: ${form.audience.slice(7)}` : `List: ${form.audience}` },
                      { label: 'Est. Recipients', value: audiencePreview ? `~${audiencePreview}` : '—' },
                      { label: 'Message Type',    value: form.use_template ? `Template: ${selectedTemplate?.name || '—'}` : 'Custom Text' },
                      { label: 'Delivery',        value: form.sendNow ? '⚡ Send Immediately' : `🗓 ${form.scheduled_at ? new Date(form.scheduled_at).toLocaleString('en-IN') : '—'}` },
                    ].map(row => (
                      <div key={row.label} className="flex items-start justify-between gap-4 border-b border-gray-200 pb-2.5 last:border-0 last:pb-0">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider flex-shrink-0 w-32">{row.label}</span>
                        <span className="text-sm font-semibold text-gray-800 text-right">{row.value}</span>
                      </div>
                    ))}
                  </div>

                  {selectedTemplate && (
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Message Preview</p>
                      <div className="bg-[#e5ddd5] rounded-2xl p-4">
                        <div className="bg-white rounded-xl px-4 py-3 text-sm text-gray-800 leading-relaxed whitespace-pre-line shadow-sm">
                          {(() => {
                            let t = selectedTemplate.body;
                            paramKeys.forEach(k => {
                              t = t.replace(`{{${k}}}`, form.template_params[k] || `{{${k}}}`);
                            });
                            return t;
                          })()}
                        </div>
                      </div>
                    </div>
                  )}

                  {!form.use_template && form.message && (
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Message Preview</p>
                      <div className="bg-[#e5ddd5] rounded-2xl p-4">
                        <div className="bg-white rounded-xl px-4 py-3 text-sm text-gray-800 leading-relaxed whitespace-pre-line shadow-sm">
                          {form.message.replace('{{name}}', 'Rahul Sharma').replace('{{phone}}', '9876543210').replace('{{email}}', 'customer@example.com')}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex-shrink-0 border-t border-gray-100 px-8 py-4 flex items-center justify-between bg-gray-50">
              <button
                onClick={() => step > 0 ? setStep(s => s - 1) : setCreating(false)}
                className="flex items-center gap-1.5 px-5 py-2.5 text-gray-600 border border-gray-200 bg-white rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors"
              >
                <ArrowBack style={{ fontSize: 16 }} /> {step === 0 ? 'Cancel' : 'Back'}
              </button>

              {step < 3 ? (
                <button
                  onClick={() => setStep(s => s + 1)}
                  disabled={!stepValid()}
                  className="flex items-center gap-1.5 px-6 py-2.5 bg-green-600 text-white rounded-xl font-bold text-sm shadow hover:bg-green-700 disabled:opacity-40 transition-all"
                >
                  Next <ArrowForward style={{ fontSize: 16 }} />
                </button>
              ) : (
                <button
                  onClick={handleSend}
                  disabled={sending}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-xl font-bold text-sm shadow-lg hover:shadow-green-300 hover:shadow-xl transition-all disabled:opacity-60"
                >
                  {sending ? (
                    <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Launching...</>
                  ) : (
                    <><Send style={{ fontSize: 16 }} /> {form.sendNow ? 'Launch Broadcast' : 'Schedule Broadcast'}</>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── Broadcasts List ─── */}
      <div className="flex-1 overflow-auto p-6">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-4 border-gray-200 border-t-green-600 rounded-full" />
          </div>
        ) : broadcasts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-5 shadow-inner">
              <Send style={{ fontSize: 36 }} className="text-green-300" />
            </div>
            <h3 className="text-xl font-black text-gray-700 mb-2">No Broadcasts Yet</h3>
            <p className="text-gray-400 text-sm max-w-sm leading-relaxed">
              Create your first WhatsApp broadcast to send templates or custom messages to your entire audience or a specific segment.
            </p>
            <button onClick={() => setCreating(true)} className="mt-6 flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-bold text-sm shadow hover:bg-green-700 transition-all">
              <Add style={{ fontSize: 18 }} /> Create First Broadcast
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {broadcasts.map(b => {
              const total = b.total_contacts || 1;
              const sentPct = Math.round((b.sent_count / total) * 100);
              const delivPct = Math.round((b.delivered_count / total) * 100);
              const readPct = Math.round((b.read_count / total) * 100);
              const failPct = Math.round((b.failed_count / total) * 100);
              return (
                <div key={b.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all overflow-hidden">
                  <div className="p-5 flex items-start gap-5">
                    {/* Ring Chart */}
                    <div className="flex-shrink-0 relative">
                      <Ring pct={sentPct} />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-black text-gray-700">{sentPct}%</span>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                        <div>
                          <h3 className="text-base font-black text-gray-900">{b.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <StatusBadge status={b.status} />
                            {b.template && (
                              <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-semibold">
                                📋 {b.template_name || 'Template'}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-xs text-gray-400 flex items-center gap-1">
                            <AccessTime style={{ fontSize: 13 }} />
                            {b.sent_at ? new Date(b.sent_at).toLocaleString('en-IN') : b.scheduled_at ? `Scheduled: ${new Date(b.scheduled_at).toLocaleString('en-IN')}` : new Date(b.created_at).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      {/* Stats row */}
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { label: 'Total', val: b.total_contacts, color: 'text-gray-700', bg: 'bg-gray-50' },
                          { label: 'Sent',    val: b.sent_count,      color: 'text-blue-700',  bg: 'bg-blue-50' },
                          { label: 'Delivered', val: b.delivered_count, color: 'text-green-700', bg: 'bg-green-50' },
                          { label: 'Read',    val: b.read_count,      color: 'text-purple-700', bg: 'bg-purple-50' },
                          // { label: 'Failed',  val: b.failed_count,    color: 'text-red-700',    bg: 'bg-red-50' },
                        ].map(s => (
                          <div key={s.label} className={`${s.bg} rounded-xl px-3 py-2 text-center`}>
                            <p className={`text-lg font-black ${s.color}`}>{s.val || 0}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{s.label}</p>
                          </div>
                        ))}
                      </div>

                      {/* Progress bar */}
                      {b.total_contacts > 0 && (
                        <div className="mt-3">
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-700"
                              style={{ width: `${sentPct}%` }} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex-shrink-0 flex flex-col gap-2">
                      {(b.status === 'draft' || b.status === 'scheduled') && (
                        <button
                          onClick={() => handleAction(b.id, 'send_now')}
                          className="px-3 py-2 bg-green-600 text-white rounded-xl text-xs font-bold shadow hover:bg-green-700 transition-colors flex items-center gap-1"
                        >
                          <PlayArrow style={{ fontSize: 15 }} /> Send Now
                        </button>
                      )}
                      {b.status === 'scheduled' && (
                        <button
                          onClick={() => handleAction(b.id, 'cancel')}
                          className="px-3 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
