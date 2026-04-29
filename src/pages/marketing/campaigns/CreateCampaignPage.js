import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';
import { 
  Send, Save, ArrowBack, Email, 
  FormatListBulleted, Title, AccountCircle, 
  AlternateEmail, Code, Description,
  Language, Preview, Schedule, Sync,
  CheckCircle, ErrorOutline, List as ListIcon,
  LibraryBooks, Tune, HelpOutline, People, Dns
} from '@mui/icons-material';


const CreateCampaignPage = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [lists, setLists] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('setup');
  
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    from_name: '',
    from_email: '',
    reply_to: '',
    lists: '',
    html_text: '',
    plain_text: '',
    query_string: '',
    timezone: 'UTC',
    opens_tracking: true,
    links_tracking: true
  });

  useEffect(() => {
    loadData();
    fetchDefaultSettings();
  }, []);

  const loadData = async () => {
    try {
      const [templatesRes, listsRes] = await Promise.all([
        adminAPI.getEmailTemplates(),
        adminAPI.getEmailLists()
      ]);
      
      if (templatesRes.ok) {
        const data = await templatesRes.json();
        setTemplates(data.results || data || []);
      }
      if (listsRes.ok) {
        const data = await listsRes.json();
        setLists(data.results || data || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const fetchDefaultSettings = async () => {
    try {
      const response = await adminAPI.getEmailSettings();
      const data = response.results ? response.results[0] : response;
      if (data && data.id) {
        setFormData(prev => ({
          ...prev,
          from_name: data.from_name || '',
          from_email: data.from_email || '',
          reply_to: data.reply_to_email || ''
        }));
      }
    } catch (error) {
       console.log("No default settings found");
    }
  }

  const handleTemplateSelect = (templateId) => {
    if (!templateId) return;
    const template = templates.find(t => t.id.toString() === templateId.toString());
    if (template) {
      setFormData({
        ...formData,
        html_text: template.html_text || '',
        plain_text: template.plain_text || '',
        from_name: template.from_name || formData.from_name,
        from_email: template.from_email || formData.from_email,
        reply_to: template.reply_to || formData.reply_to
      });
      toast.success(`Template "${template.name}" applied`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.lists) {
      toast.error('Please select at least one subscriber list');
      setActiveTab('audience');
      return;
    }
    
    setSubmitting(true);
    try {
      const response = await adminAPI.createEmailCampaign(formData);
      if (response.ok) {
        toast.success('Campaign architected successfully!');
        navigate('/marketing/email/campaigns');
      } else {
        const err = await response.json();
        toast.error(err.detail || 'Failed to initialize campaign');
      }
    } catch (error) {
      toast.error('System error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = "w-full bg-slate-50 border border-slate-200 rounded-[1.5rem] px-6 py-4 text-slate-800 font-bold focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all placeholder:text-slate-400 text-sm outline-none";
  const labelClass = "block text-xs font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2 px-1";

  const renderTabHeader = (id, label, icon) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-8 py-4 rounded-full text-xs font-black uppercase tracking-widest transition-all ${
        activeTab === id 
        ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' 
        : 'text-slate-400 hover:bg-slate-100'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200/60 transition-all hover:border-blue-100 group">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/marketing/email/campaigns')}
            className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-200 hover:scale-110 transition-all active:scale-95"
          >
            <ArrowBack />
          </button>
          <div>
            <div className="flex items-center gap-2 text-blue-600 mb-1">
              <LibraryBooks fontSize="small" />
              <span className="text-[10px] font-black uppercase tracking-widest">Campaign Orchestrator</span>
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Deploy New Protocol</h1>
          </div>
        </div>
        <div className="mt-6 md:mt-0 flex gap-4">
           <div className="flex -space-x-2 mr-4">
             {[1,2,3].map(i => (
               <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-slate-100 overflow-hidden ring-1 ring-slate-100 shadow-sm">
                 <img src={`https://i.pravatar.cc/100?img=${i+23}`} alt="avatar" />
               </div>
             ))}
           </div>
           <button 
            form="campaign-form"
            type="submit"
            disabled={submitting}
            className="px-10 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-[1.5rem] font-black text-sm shadow-xl shadow-blue-600/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? <Sync className="animate-spin" /> : <Send className="-rotate-45" />}
            Execute Campaign
          </button>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex gap-4 bg-white p-3 rounded-full shadow-sm border border-slate-100 w-fit mx-auto">
        {renderTabHeader('setup', 'Initialization', <Tune fontSize="inherit" />)}
        {renderTabHeader('audience', 'Targeting', <People fontSize="inherit" />)}
        {renderTabHeader('design', 'Design', <Preview fontSize="inherit" />)}
        {renderTabHeader('advanced', 'Vector Config', <Dns fontSize="inherit" />)}
      </div>

      <form id="campaign-form" onSubmit={handleSubmit} className="max-w-5xl mx-auto">
        {activeTab === 'setup' && (
          <div className="bg-white p-12 rounded-[3.5rem] shadow-sm border border-slate-200/60 animate-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-50">
              <div className="w-14 h-14 bg-blue-100 rounded-3xl flex items-center justify-center text-blue-600 shadow-inner">
                <Title fontSize="large" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-800">Core Meta-data</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Configure identity and subject lines</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4 md:col-span-2">
                <label className={labelClass}><LibraryBooks fontSize="inherit" /> Internal Campaign Reference Name</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className={inputClass}
                  placeholder="e.g., Q1 Product Launch Reveal - Priority A"
                  required
                />
              </div>

              <div className="space-y-4 md:col-span-2">
                <label className={labelClass}><Email fontSize="inherit" /> Recipient Subject Line</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                  className={`${inputClass} border-blue-100 bg-blue-50/10 placeholder:text-blue-300 focus:bg-white`}
                  placeholder="The plant you've been waiting for is back in stock! 🪴"
                  required
                />
                <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] animate-pulse">Pro tip: Use emojis to increase CTR by 24%</p>
              </div>

              <div className="space-y-4">
                <label className={labelClass}><AccountCircle fontSize="inherit" /> Sender Identity (Name)</label>
                <input
                  type="text"
                  value={formData.from_name}
                  onChange={(e) => setFormData({...formData, from_name: e.target.value})}
                  className={inputClass}
                  placeholder="Nursery Nisarga Team"
                  required
                />
              </div>

              <div className="space-y-4">
                <label className={labelClass}><AlternateEmail fontSize="inherit" /> Sending Pipeline (Email)</label>
                <input
                  type="email"
                  value={formData.from_email}
                  onChange={(e) => setFormData({...formData, from_email: e.target.value})}
                  className={inputClass}
                  placeholder="orders@nurserynisarga.com"
                  required
                />
              </div>

              <div className="space-y-4">
                <label className={labelClass}><Sync fontSize="inherit" /> Routing Return (Reply-to)</label>
                <input
                  type="email"
                  value={formData.reply_to}
                  onChange={(e) => setFormData({...formData, reply_to: e.target.value})}
                  className={inputClass}
                  placeholder="support@nurserynisarga.com"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'audience' && (
          <div className="bg-white p-12 rounded-[3.5rem] shadow-sm border border-slate-200/60 animate-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-50">
              <div className="w-14 h-14 bg-emerald-100 rounded-3xl flex items-center justify-center text-emerald-600 shadow-inner">
                <People fontSize="large" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-800">Target Audience Matrix</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select subscriber distribution vectors</p>
              </div>
            </div>

            <div className="space-y-8">
              <label className={labelClass}><FormatListBulleted fontSize="inherit" /> Active Lists</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lists.length > 0 ? lists.map(list => {
                  const isSelected = formData.lists.split(',').includes(list.id.toString());
                  return (
                    <button
                      key={list.id}
                      type="button"
                      onClick={() => {
                        const current = formData.lists ? formData.lists.split(',') : [];
                        const updated = isSelected 
                          ? current.filter(id => id !== list.id.toString())
                          : [...current, list.id.toString()];
                        setFormData({...formData, lists: updated.join(',')});
                      }}
                      className={`flex items-center justify-between p-6 rounded-[1.5rem] border-2 transition-all group ${
                        isSelected 
                        ? 'border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-900/5' 
                        : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-xl transition-colors ${isSelected ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400'}`}>
                          <CheckCircle fontSize="small" />
                        </div>
                        <div className="text-left">
                          <p className={`text-sm font-black transition-colors ${isSelected ? 'text-emerald-900' : 'text-slate-600'}`}>{list.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{list.subscriber_count || 0} Members</p>
                        </div>
                      </div>
                      <div className="w-6 h-6 rounded-full border-2 border-slate-300 flex items-center justify-center group-hover:border-emerald-400 transition-colors">
                        {isSelected && <div className="w-3 h-3 bg-emerald-500 rounded-full" />}
                      </div>
                    </button>
                  );
                }) : (
                  <div className="col-span-2 p-12 bg-slate-50 rounded-[2rem] text-center border-2 border-dashed border-slate-200">
                    <p className="font-bold text-slate-400">No subscriber lists identified.</p>
                    <button type="button" onClick={() => navigate('/marketing/email/lists')} className="text-blue-600 text-xs font-black uppercase tracking-widest mt-2 hover:underline">Architect New List</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'design' && (
          <div className="bg-white p-12 rounded-[3.5rem] shadow-sm border border-slate-200/60 animate-in slide-in-from-right-4 duration-300">
            <div className="flex items-center justify-between mb-10 pb-6 border-b border-slate-50">
               <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-orange-100 rounded-3xl flex items-center justify-center text-orange-600 shadow-inner">
                  <Preview fontSize="large" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-800">Visual Blueprint</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Deploy HTML assets and plain-text fallbacks</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Apply Template</label>
                <select
                  onChange={(e) => handleTemplateSelect(e.target.value)}
                  className="bg-slate-100 border-none rounded-xl px-4 py-2 text-xs font-black outline-none focus:ring-2 focus:ring-orange-500 transition-all"
                >
                  <option value="">-- No Template --</option>
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-10">
              <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <label className={labelClass}><Code fontSize="inherit" /> HTML Source Oracle</label>
                  <button type="button" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">Full Browser Preview</button>
                </div>
                <div className="relative group">
                  <textarea
                    value={formData.html_text}
                    onChange={(e) => setFormData({...formData, html_text: e.target.value})}
                    rows="15"
                    className="w-full bg-slate-900 text-emerald-400 p-8 rounded-[2rem] font-mono text-sm border-0 focus:ring-4 focus:ring-blue-500/20 transition-all custom-scrollbar"
                    placeholder="<!-- Start your high-conversion design here -->"
                  />
                  <div className="absolute top-4 right-4 text-slate-600 text-[10px] font-mono opacity-50 select-none group-hover:opacity-100 transition-opacity">
                    UTF-8 | HTML5
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className={labelClass}><Description fontSize="inherit" /> Low-bandwidth Protocol (Plain Text)</label>
                <textarea
                  value={formData.plain_text}
                  onChange={(e) => setFormData({...formData, plain_text: e.target.value})}
                  rows="6"
                  className={inputClass}
                  placeholder="Simplified version for legacy clients..."
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'advanced' && (
          <div className="bg-white p-12 rounded-[3.5rem] shadow-sm border border-slate-200/60 animate-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-50">
              <div className="w-14 h-14 bg-indigo-100 rounded-3xl flex items-center justify-center text-indigo-600 shadow-inner">
                <Dns fontSize="large" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-800">Vector Configuration</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Advanced distribution and tracking controls</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <label className={labelClass}><Language fontSize="inherit" /> Origin Timezone</label>
                <select
                  value={formData.timezone}
                  onChange={(e) => setFormData({...formData, timezone: e.target.value})}
                  className={inputClass}
                >
                  <option value="UTC">UTC (Universal)</option>
                  <option value="Asia/Kolkata">IST (India Standard)</option>
                  <option value="America/New_York">EST (New York)</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className={labelClass}><Language fontSize="inherit" /> Tracking Vector (Query String)</label>
                <input
                  type="text"
                  value={formData.query_string}
                  onChange={(e) => setFormData({...formData, query_string: e.target.value})}
                  className={inputClass}
                  placeholder="utm_source=email&utm_campaign=winter_sale"
                />
              </div>

              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-50 p-10 rounded-[2.5rem]">
                <label className="flex items-center justify-between cursor-pointer group">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-700 uppercase tracking-tight group-hover:text-blue-600 transition-colors">Engagement Radar</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Track email open events</span>
                  </div>
                  <input
                    type="checkbox"
                    className="w-6 h-6 rounded-lg text-blue-600 focus:ring-blue-500"
                    checked={formData.opens_tracking}
                    onChange={(e) => setFormData({...formData, opens_tracking: e.target.checked})}
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer group">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-700 uppercase tracking-tight group-hover:text-blue-600 transition-colors">Link Trace</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Track URL click redirections</span>
                  </div>
                  <input
                    type="checkbox"
                    className="w-6 h-6 rounded-lg text-blue-600 focus:ring-blue-500"
                    checked={formData.links_tracking}
                    onChange={(e) => setFormData({...formData, links_tracking: e.target.checked})}
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Navigation Footer for mobile/shortcuts */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-xl border border-slate-200/60 p-4 rounded-3xl shadow-2xl flex gap-6 z-50">
        <button 
          onClick={() => {
            const tabs = ['setup', 'audience', 'design', 'advanced'];
            const idx = tabs.indexOf(activeTab);
            if (idx > 0) setActiveTab(tabs[idx-1]);
          }}
          disabled={activeTab === 'setup'}
          className="p-3 text-slate-400 hover:text-slate-900 disabled:opacity-30 transition-all font-black text-[10px] uppercase tracking-widest flex flex-col items-center gap-1"
        >
          <ArrowBack fontSize="small" />
          Back
        </button>
        <div className="w-[1px] bg-slate-200" />
        <button 
          onClick={() => {
            const tabs = ['setup', 'audience', 'design', 'advanced'];
            const idx = tabs.indexOf(activeTab);
            if (idx < tabs.length - 1) setActiveTab(tabs[idx+1]);
            else handleSubmit({preventDefault: () => {}});
          }}
          className="p-3 text-blue-600 hover:text-blue-800 transition-all font-black text-[10px] uppercase tracking-widest flex flex-col items-center gap-1"
        >
          <Preview fontSize="small" />
          {activeTab === 'advanced' ? 'Verify' : 'Next Step'}
        </button>
      </div>

    </div>
  );
};

export default CreateCampaignPage;
