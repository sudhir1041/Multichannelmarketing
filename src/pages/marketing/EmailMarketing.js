import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../services/api';
import {
  Email, Add, Send, Schedule, People, FileUpload, FileDownload,
  Edit, Delete, Visibility, Campaign as CampaignIcon,
  ListAlt, Layers, History
} from '@mui/icons-material';

const EmailMarketing = () => {
  const [activeTab, setActiveTab] = useState('campaigns');
  const [lists, setLists] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'lists') {
        const res = await adminAPI.getEmailLists();
        if (res.ok) {
          const data = await res.json();
          setLists(data.results || data || []);
        }
      } else if (activeTab === 'subscribers') {
        const res = await adminAPI.getEmailSubscribers();
        if (res.ok) {
          const data = await res.json();
          setSubscribers(data.results || data || []);
        }
      } else if (activeTab === 'templates') {
        const res = await adminAPI.getEmailTemplates();
        if (res.ok) {
          const data = await res.json();
          setTemplates(data.results || data || []);
        }
      } else if (activeTab === 'campaigns') {
        const res = await adminAPI.getEmailCampaigns();
        if (res.ok) {
          const data = await res.json();
          setCampaigns(data.results || data || []);
        }
      } else if (activeTab === 'scheduled') {
        const res = await adminAPI.getScheduledEmails();
        if (res.ok) {
          const data = await res.json();
          setScheduled(data.results || data || []);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const navItems = [
    { id: 'campaigns', label: 'Campaigns', icon: <CampaignIcon /> },
    { id: 'templates', label: 'Templates', icon: <Layers /> },
    { id: 'lists', label: 'Lists', icon: <ListAlt /> },
    { id: 'subscribers', label: 'Subscribers', icon: <People /> },
    { id: 'scheduled', label: 'Scheduled', icon: <History /> },
  ];

  const handleSendNow = async (id) => {
    if (!window.confirm('Send this email now?')) return;
    try {
      const response = await adminAPI.sendScheduledEmailNow(id);
      if (response.ok) {
        toast.success('Campaign launched!');
        loadData();
      }
    } catch (error) {
      toast.error('Launch failed');
    }
  };

  return (
    <div className="flex h-full -m-6 overflow-hidden bg-[#F8FAFC]">
      {/* Minimalist Side Menu */}
      <aside className="w-64 border-r border-gray-100/60 p-6 shrink-0 bg-[#F8FAFC]">
        <nav className="space-y-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all group ${activeTab === item.id
                  ? 'bg-white text-indigo-600 shadow-sm border border-gray-100 font-bold'
                  : 'text-slate-500 hover:bg-gray-100/50 hover:text-slate-900'
                }`}
            >
              <span className={`transition-colors ${activeTab === item.id ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`}>
                {React.cloneElement(item.icon, { sx: { fontSize: 20 } })}
              </span>
              <span className="ml-3 text-[13px] tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-12 custom-scrollbar">
        <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight capitalize">{activeTab}</h1>
            <button className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/20">
              <Add style={{ fontSize: 18 }} />
              Add {activeTab.slice(0, -1)}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {loading ? (
              <div className="py-20 text-center animate-pulse">
                <p className="text-xs font-black text-slate-300 uppercase tracking-widest text-center">Loading Content...</p>
              </div>
            ) : (
              <>
                {activeTab === 'campaigns' && campaigns.map(c => (
                  <div key={c.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:border-indigo-100 transition-all flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-all">
                        <CampaignIcon />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-slate-900">{c.name}</h3>
                        <p className="text-xs font-bold text-slate-400">{c.subject}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest">{c.status}</span>
                      <div className="flex gap-1">
                        <button className="p-2 text-slate-300 hover:text-indigo-600"><Edit style={{ fontSize: 18 }} /></button>
                        <button className="p-2 text-slate-300 hover:text-red-600"><Delete style={{ fontSize: 18 }} /></button>
                      </div>
                    </div>
                  </div>
                ))}

                {activeTab === 'templates' && templates.map(t => (
                  <div key={t.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
                        <Layers />
                      </div>
                      <h3 className="text-sm font-black text-slate-900">{t.name}</h3>
                    </div>
                    <button className="text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:underline">Preview</button>
                  </div>
                ))}

                {(activeTab === 'lists' || activeTab === 'subscribers' || activeTab === 'scheduled') && (
                  <div className="py-24 text-center bg-white border border-slate-100 rounded-[3rem]">
                    <p className="text-sm font-bold text-slate-400">Ready to manage your {activeTab}?</p>
                    <button onClick={loadData} className="mt-4 text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:underline">Sync Live Data</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default EmailMarketing;
