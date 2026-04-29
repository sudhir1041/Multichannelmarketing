import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { 
  Campaign, Email, List, People, AutoAwesome, 
  Settings, BarChart, TrendingUp, Send, 
  CheckCircle, ErrorOutline, Add
} from '@mui/icons-material';

const StatCard = ({ label, value, icon, color, trend }) => (
  <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5 transition-all group overflow-hidden relative">
    <div className={`absolute top-0 right-0 w-24 h-24 bg-${color}-500/5 rounded-full -mr-8 -mt-8 group-hover:scale-150 transition-transform duration-700`} />
    <div className="flex justify-between items-start mb-6">
      <div className={`p-4 bg-${color}-50 rounded-2xl text-${color}-600 group-hover:scale-110 transition-transform duration-500`}>
        {icon}
      </div>
      {trend && (
        <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${trend > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
          <TrendingUp fontSize="inherit" className={trend < 0 ? 'rotate-180' : ''} />
          {Math.abs(trend)}%
        </div>
      )}
    </div>
    <div className="text-3xl font-black text-slate-900 mb-1">{value}</div>
    <div className="text-xs font-black text-slate-400 uppercase tracking-widest">{label}</div>
  </div>
);

const ActionCard = ({ title, description, icon, path, color, navigate }) => (
  <button 
    onClick={() => navigate(path)}
    className="group bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-900/10 transition-all text-left flex flex-col h-full relative overflow-hidden"
  >
    <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-slate-50 rounded-full group-hover:bg-blue-50 transition-colors" />
    <div className={`w-14 h-14 bg-${color}-100 rounded-2xl flex items-center justify-center text-${color}-600 mb-6 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 ring-4 ring-white group-hover:ring-blue-100 shadow-lg shadow-slate-200 group-hover:shadow-blue-500/30 relative z-10`}>
      {icon}
    </div>
    <h3 className="text-xl font-black text-slate-900 mb-2 relative z-10">{title}</h3>
    <p className="text-sm font-bold text-slate-500 leading-relaxed mb-6 flex-1 relative z-10">{description}</p>
    <div className="flex items-center text-xs font-black text-slate-400 group-hover:text-blue-600 transition-colors uppercase tracking-widest relative z-10">
      Configure Engine
      <Add className="ml-2 group-hover:translate-x-1 transition-transform" fontSize="inherit" />
    </div>
  </button>
);

const EmailMarketingDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    campaigns: 0,
    lists: 0,
    subscribers: 0,
    templates: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [campaignsRes, listsRes, templatesRes] = await Promise.all([
        adminAPI.getEmailCampaigns(),
        adminAPI.getEmailLists(),
        adminAPI.getEmailTemplates()
      ]);

      const campaigns = await campaignsRes.json();
      const lists = await listsRes.json();
      const templates = await templatesRes.json();
      
      const listData = lists.results || lists;
      const totalSubscribers = Array.isArray(listData) 
        ? listData.reduce((sum, list) => sum + (list.subscriber_count || 0), 0)
        : 0;
      
      setStats({
        campaigns: campaigns.count || (Array.isArray(campaigns.results) ? campaigns.results.length : Array.isArray(campaigns) ? campaigns.length : 0),
        lists: lists.count || (Array.isArray(lists.results) ? lists.results.length : Array.isArray(lists) ? lists.length : 0),
        subscribers: totalSubscribers,
        templates: templates.count || (Array.isArray(templates.results) ? templates.results.length : Array.isArray(templates) ? templates.length : 0)
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000 -mt-2">
      <div className="flex justify-between items-center bg-white/40 backdrop-blur-md p-8 rounded-[3rem] border border-white shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
            <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-[9px]">Communication Cloud</p>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Campaign Intelligence</h1>
        </div>
        <button 
          onClick={() => navigate('/marketing/email/campaigns/new')}
          className="bg-indigo-600 text-white px-10 py-4 rounded-[1.8rem] font-black text-sm shadow-xl shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 border border-indigo-500"
        >
          <Send fontSize="small" className="-rotate-12" />
          Deploy Protocol
        </button>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard label="Total Impact" value={stats.campaigns} icon={<Campaign />} color="blue" trend={12.5} />
        <StatCard label="Audience Base" value={stats.subscribers} icon={<People />} color="emerald" trend={5.2} />
        <StatCard label="Service Lists" value={stats.lists} icon={<List />} color="orange" trend={-2.1} />
        <StatCard label="Coded Blueprints" value={stats.templates} icon={<Email />} color="indigo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Orchestration Units */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
          <ActionCard 
            title="Create Campaign" 
            description="Execute automated or broadcast campaigns across your entire audience with precision delivery."
            icon={<Send className="-rotate-45" />}
            path="/marketing/email/campaigns/new"
            color="blue"
            navigate={navigate}
          />
          <ActionCard 
            title="Audience Matrix" 
            description="Architect segmented subscriber lists and manage confirmable leads for higher throughput."
            icon={<List />}
            path="/marketing/email/lists"
            color="emerald"
            navigate={navigate}
          />
          <ActionCard 
            title="Design Blueprints" 
            description="Build high-performance, responsive email templates using our advanced visual editor."
            icon={<Email />}
            path="/marketing/email/templates"
            color="orange"
            navigate={navigate}
          />
          <ActionCard 
            title="Neural Automation" 
            description="Deploy smart autoresponders and event-driven triggers for personalized lifecycle marketing."
            icon={<AutoAwesome />}
            path="/marketing/email/autoresponders"
            color="indigo"
            navigate={navigate}
          />
        </div>

        {/* System Health / Status Side panel */}
        <div className="space-y-8">
          <div className="bg-white p-10 rounded-[3rem] text-slate-900 shadow-sm border border-slate-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-all duration-700" />
            <h3 className="text-xl font-black mb-6 flex items-center gap-3">
              <CheckCircle className="text-blue-600" />
              Service Status
            </h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AWS SES Channel</span>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-100">Synchronized</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tracking Engine</span>
                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-blue-100">Monitoring</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Worker Pool</span>
                <span className="px-3 py-1 bg-slate-50 text-slate-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-slate-100">Active (4)</span>
              </div>
            </div>
            <button 
              onClick={() => navigate('/marketing/email/settings')}
              className="mt-10 w-full flex items-center justify-center gap-2 py-4 bg-slate-50 hover:bg-slate-100/80 border border-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 transition-all"
            >
              <Settings fontSize="inherit" />
              Infrastructure
            </button>
          </div>

          <div className="bg-white p-10 rounded-[3rem] text-slate-900 shadow-sm border border-slate-100 relative overflow-hidden group">
            <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-indigo-500/5 blur-[50px] rounded-full group-hover:bg-indigo-500/10 transition-all duration-700" />
            <h3 className="text-xl font-black mb-4 flex items-center gap-3">
               <TrendingUp className="text-indigo-600" />
               Pro Insights
            </h3>
            <p className="text-[11px] font-bold text-slate-500 leading-relaxed mb-6 opacity-90 relative z-10">
              Segmented campaigns have 14% higher open rates. Connect your subscriber lists to segments for better targeting.
            </p>
            <div className="flex items-center gap-4 relative z-10">
              <div className="flex -space-x-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden shadow-lg">
                    <img src={`https://i.pravatar.cc/100?img=${i+44}`} alt="avatar" />
                  </div>
                ))}
              </div>
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Trusted by Team</span>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Tracking Chart / Report Placeholder */}
      <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm relative group overflow-hidden">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Performance Vector</h3>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Engagement metrics over temporal space</p>
          </div>
          <div className="flex gap-2">
            {['Daily', 'Weekly', 'Monthly'].map(t => (
              <button key={t} className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${t === 'Weekly' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'text-slate-400 hover:text-slate-900'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        
        <div className="h-64 flex items-end justify-between gap-4 px-4 pb-4">
          {[40, 70, 45, 90, 65, 80, 50, 85, 30, 95, 60, 75].map((h, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-4 group/bar">
              <div 
                className="w-full bg-slate-100 rounded-t-xl group-hover/bar:bg-blue-500 transition-all duration-500 relative"
                style={{ height: `${h}%` }}
              >
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity">
                  {h}%
                </div>
              </div>
              <div className="text-[8px] font-black text-slate-300 uppercase tracking-widest group-hover/bar:text-slate-900 transition-colors">
                M{i+1}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmailMarketingDashboard;
