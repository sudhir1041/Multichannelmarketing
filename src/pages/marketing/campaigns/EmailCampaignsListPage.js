import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';
import { 
  Campaign, Add, Send, BarChart, 
  ContentCopy, Delete, Visibility, 
  CheckCircle, ErrorOutline, Sync,
  TrendingUp, TrendingDown, People, 
  Mouse, Email, MoreVert, StopCircle, 
  PlayCircleFilled, Search, FilterList,
  GetApp
} from '@mui/icons-material';

const CampaignStatusBadge = ({ status }) => {
  const styles = {
    'draft': 'bg-slate-100 text-slate-600 border-slate-200',
    'sending': 'bg-blue-100 text-blue-600 border-blue-200 animate-pulse',
    'completed': 'bg-emerald-100 text-emerald-600 border-emerald-200',
    'error': 'bg-rose-100 text-rose-600 border-rose-200',
    'stopped': 'bg-orange-100 text-orange-600 border-orange-200'
  };
  
  return (
    <span className={`px-4 py-1.5 rounded-full border-2 text-[10px] font-black uppercase tracking-widest ${styles[status] || styles['draft']}`}>
      {status}
    </span>
  );
};

const EmailCampaignsListPage = () => {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    setRefreshing(true);
    try {
      const response = await adminAPI.getEmailCampaigns();
      const data = await response.json();
      setCampaigns(data.results || data || []);
    } catch (error) {
      toast.error('Data synchronization failed');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('IRREVERSIBLE ACTION: Are you sure you want to purge this campaign data?')) {
      try {
        const response = await adminAPI.deleteEmailCampaign(id);
        if (response.ok) {
          toast.success('Campaign purged');
          fetchCampaigns();
        } else {
          toast.error('Deletion protocol failed');
        }
      } catch (error) {
        toast.error('Network error during deletion');
      }
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const response = await adminAPI.duplicateEmailCampaign(id);
      if (response.ok) {
        toast.success('Campaign cloned successfully');
        fetchCampaigns();
      } else {
        toast.error('Replication failed');
      }
    } catch (error) {
      toast.error('Network error during replication');
    }
  };

  const handleSendNow = async (id) => {
    if (window.confirm('COMMENCE OPERATIONS: Are you ready to broadcast this campaign to your audience?')) {
      try {
        const response = await adminAPI.sendCampaignNow(id);
        if (response.ok) {
          toast.success('Broadcast command executed');
          fetchCampaigns();
        } else {
          const err = await response.json();
          toast.error(err.detail || 'Service refused to start campaign');
        }
      } catch (error) {
        toast.error('Protocol communication failure');
      }
    }
  };

  const filteredCampaigns = campaigns.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
      <div className="w-16 h-16 border-8 border-blue-100 border-t-blue-600 rounded-full animate-spin shadow-lg" />
      <p className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Syncing Campaign Engine...</p>
    </div>
  );

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200/60 group">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 mb-1">
            <Visibility fontSize="small" />
            <span className="text-[10px] font-black uppercase tracking-widest">Active Archives</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Campaign Matrix</h1>
        </div>
        <div className="mt-6 md:mt-0 flex gap-4">
          <button 
            onClick={fetchCampaigns}
            disabled={refreshing}
            className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50"
            title="Refresh Archives"
          >
            <Sync className={refreshing ? 'animate-spin' : ''} />
          </button>
          <button 
            onClick={() => navigate('/marketing/email/campaigns/new')}
            className="px-10 py-4 bg-[#0F172A] text-white rounded-[1.5rem] font-black text-sm shadow-xl shadow-slate-900/40 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group"
          >
            <Add fontSize="small" className="group-hover:rotate-180 transition-transform duration-500" />
            Architect Protocol
          </button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row gap-6 justify-between items-center bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="relative w-full lg:w-96">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" fontSize="small" />
          <input 
            type="text" 
            placeholder="FILTER ARCHIVES..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border-none rounded-full px-14 py-3 text-xs font-black text-slate-800 focus:ring-4 focus:ring-blue-100 transition-all placeholder:text-slate-400 outline-none"
          />
        </div>
        
        <div className="flex gap-4 items-center overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 scrollbar-hide">
          <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all whitespace-nowrap active:scale-95">
            <FilterList fontSize="inherit" />
            Segment Filter
          </button>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all whitespace-nowrap active:scale-95">
            <GetApp fontSize="inherit" />
            Export Schema
          </button>
          <div className="h-6 w-[1px] bg-slate-200 flex-shrink-0 mx-2" />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">
            {filteredCampaigns.length} Units Found
          </span>
        </div>
      </div>

      {/* Campaigns Grid/Table */}
      <div className="bg-white rounded-[3.5rem] shadow-sm border border-slate-200/60 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Protocol Definition</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Operational Status</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Engagement Matrix</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Execution Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCampaigns.length > 0 ? filteredCampaigns.map((campaign) => (
                <tr key={campaign.id} className="group hover:bg-blue-50/30 transition-colors">
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-500 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-inner">
                        <Email />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 group-hover:text-blue-700 transition-colors">{campaign.title}</p>
                        <p className="text-xs font-bold text-slate-400 line-clamp-1 mt-1">{campaign.subject}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8 text-center">
                    <CampaignStatusBadge status={campaign.status} />
                    <p className="text-[9px] font-bold text-slate-400 mt-2 tracking-tighter">INIT: {new Date(campaign.created_at).toLocaleDateString()}</p>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center justify-center gap-8">
                      <div className="text-center group-hover:scale-110 transition-transform">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1 justify-center">
                          <People fontSize="inherit" className="text-indigo-400" /> SENT
                        </p>
                        <p className="text-base font-black text-slate-700">{campaign.sent || 0}</p>
                      </div>
                      <div className="text-center group-hover:scale-110 transition-transform duration-300">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1 justify-center">
                          <Visibility fontSize="inherit" className="text-blue-400" /> OPEN
                        </p>
                        <p className="text-base font-black text-slate-700">{campaign.opens_unique || 0}</p>
                      </div>
                      <div className="text-center group-hover:scale-110 transition-transform duration-500">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1 justify-center">
                          <Mouse fontSize="inherit" className="text-emerald-400" /> CLICK
                        </p>
                        <p className="text-base font-black text-slate-700">{campaign.clicks_unique || 0}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                      {campaign.status === 'draft' && (
                        <button 
                          onClick={() => handleSendNow(campaign.id)}
                          className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-md active:scale-95"
                          title="Execute Broadcast"
                        >
                          <PlayCircleFilled fontSize="small" />
                        </button>
                      )}
                      <button 
                        onClick={() => navigate(`/marketing/email/campaigns/${campaign.id}/report`)}
                        className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all shadow-md active:scale-95"
                        title="View Intelligence"
                      >
                        <BarChart fontSize="small" />
                      </button>
                      <button 
                        onClick={() => handleDuplicate(campaign.id)}
                        className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all shadow-md active:scale-95"
                        title="Clone Protocol"
                      >
                        <ContentCopy fontSize="small" />
                      </button>
                      <button 
                        onClick={() => handleDelete(campaign.id)}
                        className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all shadow-md active:scale-95"
                        title="Purge Archives"
                      >
                        <Delete fontSize="small" />
                      </button>
                    </div>
                    {/* Persistent Actions for Mobile or Non-hover */}
                    <button className="md:hidden p-2 text-slate-400">
                      <MoreVert />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="px-10 py-20 text-center">
                    <div className="max-w-xs mx-auto space-y-4">
                      <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200 mx-auto border-4 border-slate-100 shadow-inner">
                        <Campaign fontSize="large" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 uppercase tracking-tighter">Null Result Set</p>
                        <p className="text-xs font-bold text-slate-400 mt-2">No active campaigns matched your query parameter.</p>
                      </div>
                      <button 
                         onClick={() => navigate('/marketing/email/campaigns/new')}
                        className="text-blue-600 text-[10px] font-black uppercase tracking-widest hover:underline"
                      >
                        Initialize First Vector
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmailCampaignsListPage;
