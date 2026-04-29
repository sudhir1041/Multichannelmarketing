import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  Dashboard, Campaign, Contacts, Description, Assessment, 
  Settings, Add, Schedule, Group, Block, Home, Email, WhatsApp,
  CloudQueue, Shield, Security, SupportAgent
} from '@mui/icons-material';

const SMSLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const sections = [
    {
      title: 'Navigation',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <Dashboard fontSize="small" />, path: '/marketing/sms' },
      ]
    },
    {
      title: 'Broadcasts',
      items: [
        { id: 'create-campaign', label: 'New Campaign', icon: <Add fontSize="small" />, path: '/marketing/sms/create-campaign' },
        { id: 'all-campaigns', label: 'History', icon: <Campaign fontSize="small" />, path: '/marketing/sms/campaigns' },
        { id: 'scheduled', label: 'Scheduled', icon: <Schedule fontSize="small" />, path: '/marketing/sms/scheduled' },
      ]
    },
    {
      title: 'CRM Hub',
      items: [
        { id: 'contacts', label: 'Directory', icon: <Contacts fontSize="small" />, path: '/marketing/sms/contacts' },
        { id: 'import', label: 'Import Assets', icon: <CloudQueue fontSize="small" />, path: '/marketing/sms/import' },
        { id: 'groups', label: 'Clusters', icon: <Group fontSize="small" />, path: '/marketing/sms/groups' },
        { id: 'blacklist', label: 'Suppression', icon: <Block fontSize="small" />, path: '/marketing/sms/blacklist' },
      ]
    },
    {
      title: 'Assets',
      items: [
        { id: 'templates', label: 'Templates', icon: <Description fontSize="small" />, path: '/marketing/sms/templates' },
        { id: 'reports', label: 'Intelligence', icon: <Assessment fontSize="small" />, path: '/marketing/sms/reports' },
      ]
    },
    {
      title: 'Infrastructure',
      items: [
        { id: 'settings', label: 'Node Settings', icon: <Settings fontSize="small" />, path: '/marketing/sms/settings' },
      ]
    }
  ];

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      {/* ── Seamless Sidebar ── */}
      <div className="w-[280px] bg-[#F8FAFC] flex flex-col transition-all duration-300 relative z-50 shrink-0">
        <div className="p-8 mb-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-purple-600/20">
                <CloudQueue sx={{ fontSize: 22 }} />
             </div>
             <div>
                <h1 className="text-lg font-black text-slate-800 tracking-tight leading-none">Twilio Core</h1>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1.5 flex items-center gap-1.5">
                   <Shield sx={{ fontSize: 10 }} className="text-purple-600" /> Secure Node
                </p>
             </div>
          </div>
        </div>

        <div className="flex-1 px-4 py-2 overflow-y-auto custom-scrollbar space-y-1">
          {sections.flatMap(section => section.items).map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center px-4 py-3.5 rounded-2xl transition-all group ${
                  isActive 
                    ? 'bg-white text-purple-600 shadow-sm border border-gray-100 font-black' 
                    : 'text-slate-500 hover:bg-gray-100 hover:text-slate-900'
                }`}
              >
                <span className={`mr-4 transition-transform ${isActive ? 'text-purple-600' : 'text-slate-400 group-hover:text-slate-600'}`}>
                  {item.icon}
                </span>
                <span className={`text-[13px] font-bold tracking-tight ${isActive ? 'text-purple-600' : 'text-slate-600'}`}>
                  {item.label}
                </span>
                {isActive && (
                   <div className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-600 shadow-[0_0_8px_rgba(147,51,234,0.4)]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Global Navigation Matrix */}
        <div className="p-6 bg-slate-50 mt-auto border-t border-slate-100">
          <div className="flex items-center justify-between mb-4 px-2">
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Unified Comm</p>
             <div className="flex items-center gap-1">
                <div className="w-1 h-1 rounded-full bg-emerald-500" />
                <span className="text-[8px] font-bold text-emerald-600 uppercase">Live</span>
             </div>
          </div>
          <div className="flex gap-2 justify-between">
            <button
              onClick={() => navigate('/marketing/email')}
              className="w-12 h-12 flex items-center justify-center bg-white border border-slate-200 text-blue-500 hover:border-blue-200 hover:bg-blue-50 rounded-2xl transition-all shadow-sm"
              title="Email Engine"
            >
              <Email fontSize="small" />
            </button>
            <button
              onClick={() => navigate('/marketing/whatsapp')}
              className="w-12 h-12 flex items-center justify-center bg-white border border-slate-200 text-green-500 hover:border-green-200 hover:bg-green-50 rounded-2xl transition-all shadow-sm"
              title="WhatsApp Node"
            >
              <WhatsApp fontSize="small" />
            </button>
            <button
              onClick={() => navigate('/marketing')}
              className="w-12 h-12 flex items-center justify-center bg-slate-900 border border-slate-800 text-white hover:bg-black rounded-2xl transition-all shadow-xl shadow-slate-200"
              title="Command Center"
            >
              <Home fontSize="small" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 overflow-auto relative">
        <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-purple-100/30 blur-[120px] rounded-full -z-10 pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-1/4 h-1/4 bg-blue-100/30 blur-[100px] rounded-full -z-10 pointer-events-none" />
        <Outlet />
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default SMSLayout;
