import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Add, Send, Pause, PlayArrow, Delete, ContentCopy,
  Assessment, Cancel, Search, FilterList,
  CampaignOutlined, MoreVert, Refresh, TrendingUp,
  Timer, DoneAll, Close, Visibility, Error
} from '@mui/icons-material';
import api from '../../services/api';

const STATUS_META = {
  draft:     { label: 'Draft',     color: 'bg-gray-100 text-gray-500',     dot: 'bg-gray-400' },
  scheduled: { label: 'Scheduled', color: 'bg-blue-50 text-blue-600',      dot: 'bg-blue-500' },
  sending:   { label: 'Sending',   color: 'bg-emerald-50 text-emerald-600', dot: 'bg-emerald-500 animate-pulse' },
  sent:      { label: 'Sent',      color: 'bg-gray-800 text-white',         dot: 'bg-emerald-400' },
  paused:    { label: 'Paused',    color: 'bg-amber-50 text-amber-600',     dot: 'bg-amber-500' },
};

const fmt = (dt) => dt ? new Date(dt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

const pct = (val, total) => total ? Math.min(100, Math.round((val / total) * 100)) : 0;

/* ── Stats Modal ── */
const StatsModal = ({ c, onClose }) => {
  if (!c) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-4 border-b flex items-center justify-between bg-gray-50">
          <div>
            <h3 className="font-black text-gray-900 text-base">{c.name}</h3>
            <p className="text-xs text-gray-400 mt-0.5">Campaign Report</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-700">
            <Close style={{ fontSize: 16 }} />
          </button>
        </div>
        <div className="p-6 space-y-5">
          {/* Progress bars */}
          {[
            { label: 'Sent', val: c.sent_count || 0, color: 'bg-gray-800' },
            { label: 'Delivered', val: c.delivered_count || 0, color: 'bg-blue-500' },
            { label: 'Read', val: c.read_count || 0, color: 'bg-emerald-500' },
            { label: 'Failed', val: c.failed_count || 0, color: 'bg-red-400' },
          ].map(s => (
            <div key={s.label}>
              <div className="flex justify-between text-xs font-bold text-gray-500 mb-1.5">
                <span>{s.label}</span>
                <span>{s.val} / {c.total_contacts} ({pct(s.val, c.total_contacts)}%)</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${s.color}`} style={{ width: `${pct(s.val, c.total_contacts)}%` }} />
              </div>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Scheduled</p>
              <p className="text-sm font-black text-gray-800">{c.scheduled_at ? fmt(c.scheduled_at) : 'Immediate'}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Template</p>
              <p className="text-sm font-black text-gray-800 truncate">{c.template_name || 'Direct'}</p>
            </div>
          </div>
        </div>
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-end">
          <button onClick={onClose} className="px-5 py-2 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-black">Close</button>
        </div>
      </div>
    </div>
  );
};

/* ── Campaign Card ── */
const CampaignCard = ({ c, onSend, onPause, onResume, onCancel, onDuplicate, onDelete, onReport }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = React.useRef(null);
  const sm = STATUS_META[c.status] || STATUS_META.draft;
  const progress = pct(c.sent_count || 0, c.total_contacts);

  useEffect(() => {
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    if (menuOpen) document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen]);

  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-4 sm:p-5 ${c.status === 'sending' ? 'ring-2 ring-emerald-400/30' : ''}`}>
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${c.status === 'sending' ? 'bg-emerald-50' : 'bg-gray-50'}`}>
            <CampaignOutlined className={c.status === 'sending' ? 'text-emerald-600' : 'text-gray-400'} />
          </div>
          <div className="min-w-0">
            <h3 className="font-black text-gray-900 text-sm truncate">{c.name}</h3>
            <p className="text-[10px] text-gray-400 truncate">{c.template_name || 'Direct message'} · {c.total_contacts || 0} contacts</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={`px-2.5 py-1 text-[10px] font-black rounded-full flex items-center gap-1.5 ${sm.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} />{sm.label}
          </span>
          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenuOpen(v => !v)} className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400">
              <MoreVert style={{ fontSize: 18 }} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-xl z-50 w-44 overflow-hidden">
                <button onClick={() => { onReport(c); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-50">
                  <Assessment style={{ fontSize: 15 }} /> View Report
                </button>
                <button onClick={() => { onDuplicate(c); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-50">
                  <ContentCopy style={{ fontSize: 15 }} /> Duplicate
                </button>
                <div className="h-px bg-gray-100 mx-3" />
                <button onClick={() => { onDelete(c); setMenuOpen(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-red-500 hover:bg-red-50">
                  <Delete style={{ fontSize: 15 }} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      {c.total_contacts > 0 && (
        <div className="mb-3">
          <div className="flex justify-between text-[10px] text-gray-400 font-bold mb-1">
            <span>{c.sent_count || 0} sent</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${c.status === 'sending' ? 'bg-emerald-500' : 'bg-gray-400'}`} style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {[
          { label: 'Sent', val: c.sent_count || 0, color: 'text-gray-700' },
          { label: 'Delivered', val: c.delivered_count || 0, color: 'text-blue-600' },
          { label: 'Read', val: c.read_count || 0, color: 'text-emerald-600' },
          { label: 'Failed', val: c.failed_count || 0, color: 'text-red-500' },
        ].map(s => (
          <div key={s.label} className="bg-gray-50 rounded-xl p-2 text-center">
            <p className={`text-sm font-black ${s.color}`}>{s.val}</p>
            <p className="text-[9px] font-bold text-gray-400 uppercase">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Footer: time + actions */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
          <Timer style={{ fontSize: 12 }} />
          <span>{c.scheduled_at ? fmt(c.scheduled_at) : 'Immediate'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {c.status === 'draft' && (
            <button onClick={() => onSend(c)} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 transition-colors">
              <Send style={{ fontSize: 13 }} /> Send
            </button>
          )}
          {c.status === 'scheduled' && (
            <button onClick={() => onCancel(c)} className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg text-xs font-bold hover:bg-amber-100 transition-colors">
              <Cancel style={{ fontSize: 13 }} /> Cancel
            </button>
          )}
          {c.status === 'sending' && (
            <button onClick={() => onPause(c)} className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg text-xs font-bold hover:bg-amber-100 transition-colors">
              <Pause style={{ fontSize: 13 }} /> Pause
            </button>
          )}
          {c.status === 'paused' && (
            <button onClick={() => onResume(c)} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors">
              <PlayArrow style={{ fontSize: 13 }} /> Resume
            </button>
          )}
          <button onClick={() => onReport(c)} className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition-colors">
            <Assessment style={{ fontSize: 15 }} />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Main Page ── */
const WhatsAppCampaignsPage = () => {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [reportC, setReportC] = useState(null);

  const load = useCallback(async () => {
    try {
      const r = await api.get('/whatsapp-marketing/campaigns/');
      setCampaigns(r.results || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);

  const callAction = async (c, action, msg) => {
    if (msg && !window.confirm(msg)) return;
    try { await api.post(`/whatsapp-marketing/campaigns/${c.id}/${action}/`); load(); }
    catch (e) { console.error(e); }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete "${c.name}"?`)) return;
    await api.delete(`/whatsapp-marketing/campaigns/${c.id}/`);
    load();
  };

  const filtered = campaigns
    .filter(c => filter === 'all' || c.status === filter)
    .filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()));

  const totalSent = campaigns.reduce((s, c) => s + (c.sent_count || 0), 0);
  const avgRead = campaigns.length
    ? (campaigns.reduce((s, c) => s + (c.total_contacts ? c.read_count / c.total_contacts : 0), 0) / campaigns.length * 100).toFixed(1)
    : 0;
  const activeCampaigns = campaigns.filter(c => c.status === 'sending').length;

  return (
    <div className="p-4 sm:p-6 min-h-screen bg-gray-50">
      <div className="w-full">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-100">
              <CampaignOutlined className="text-white" style={{ fontSize: 20 }} />
            </div>
            <div>
              <h1 className="text-xl font-black text-gray-900 leading-none">Campaigns</h1>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">WhatsApp Broadcast</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="w-9 h-9 bg-white border border-gray-200 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-700 transition-colors">
              <Refresh style={{ fontSize: 17 }} />
            </button>
            <button onClick={() => navigate('/marketing/whatsapp/campaigns/create')}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-colors">
              <Add style={{ fontSize: 18 }} /> New Campaign
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          {[
            { label: 'Total', val: campaigns.length, color: 'text-gray-900' },
            { label: 'Sending', val: activeCampaigns, color: 'text-emerald-600' },
            { label: 'Messages Sent', val: totalSent.toLocaleString(), color: 'text-blue-600' },
            { label: 'Avg Read Rate', val: `${avgRead}%`, color: 'text-purple-600' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <p className={`text-xl font-black ${s.color}`}>{s.val}</p>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Search + Filter */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 mb-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" style={{ fontSize: 17 }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search campaigns…"
              className="w-full pl-9 pr-4 py-2 bg-gray-50 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-300 font-medium" />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {['all', 'draft', 'scheduled', 'sending', 'sent', 'paused'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wide whitespace-nowrap transition-all
                  ${filter === f ? 'bg-emerald-600 text-white shadow-sm' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Campaign list */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Loading campaigns…</p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 py-20 text-center">
            <CampaignOutlined className="text-gray-200 mb-4" style={{ fontSize: 60 }} />
            <h3 className="text-lg font-black text-gray-700">No campaigns yet</h3>
            <p className="text-sm text-gray-400 mt-1 mb-6">Create your first WhatsApp broadcast campaign</p>
            <button onClick={() => navigate('/marketing/whatsapp/campaigns/create')}
              className="px-6 py-3 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-700">
              Create Campaign
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <FilterList style={{ fontSize: 40 }} className="mb-2 opacity-30" />
            <p className="text-sm font-bold">No campaigns match your filter</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(c => (
              <CampaignCard key={c.id} c={c}
                onSend={c => callAction(c, 'send_now', `Send "${c.name}" to ${c.total_contacts} contacts now?`)}
                onPause={c => callAction(c, 'pause')}
                onResume={c => callAction(c, 'resume', `Resume "${c.name}"?`)}
                onCancel={c => callAction(c, 'cancel', `Cancel scheduled "${c.name}"?`)}
                onDuplicate={c => api.post(`/whatsapp-marketing/campaigns/${c.id}/duplicate/`).then(load)}
                onDelete={handleDelete}
                onReport={c => setReportC(c)}
              />
            ))}
          </div>
        )}
      </div>

      <StatsModal c={reportC} onClose={() => setReportC(null)} />
    </div>
  );
};

export default WhatsAppCampaignsPage;
