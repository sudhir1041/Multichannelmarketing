import React from 'react';
import { 
  Settings, Key, Smartphone, Shield, HelpOutline, 
  RocketLaunch, InfoOutlined, Construction,
  Campaign, People, Schedule, Description, Assessment,
  Block, CloudUpload, Groups
} from '@mui/icons-material';

const EmptyState = ({ title, icon, desc }) => (
  <div className="p-10 flex flex-col items-center justify-center min-h-[400px] animate-[fadeIn_0.5s_ease-out]">
    <div className="w-24 h-24 rounded-[32px] bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 mb-6 group hover:scale-110 transition-transform shadow-sm">
      {React.cloneElement(icon, { sx: { fontSize: 40 } })}
    </div>
    <h3 className="text-xl font-black text-slate-800 tracking-tight mb-2 italic">Module Under Development</h3>
    <p className="text-slate-400 font-bold text-sm text-center max-w-sm uppercase tracking-widest leading-loose">
      {title} dissemination logic is being calibrated for optimal throughput.
    </p>
    <div className="mt-8 flex items-center gap-3 px-6 py-2 bg-indigo-50 border border-indigo-100 rounded-full">
       <Construction className="text-indigo-500 animate-bounce" sx={{ fontSize: 14 }} />
       <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Core Patching in Progress</span>
    </div>
  </div>
);

export const CreateCampaignPage = () => <EmptyState title="Broadcast Engine" icon={<Campaign />} />;
export const AllCampaignsPage = () => <EmptyState title="Chronicle Hub" icon={<Assessment />} />;
export const ScheduledSMSPage = () => <EmptyState title="Temporal Queue" icon={<Schedule />} />;
export const ContactsPage = () => <EmptyState title="Asset Registry" icon={<People />} />;
export const ImportCSVPage = () => <EmptyState title="Direct Injection" icon={<CloudUpload />} />;
export const GroupsPage = () => <EmptyState title="Cluster Manager" icon={<Groups />} />;
export const BlacklistPage = () => <EmptyState title="Suppression List" icon={<Block />} />;
export const TemplatesPage = () => <EmptyState title="Semantic Blueprint" icon={<Description />} />;
export const ReportsPage = () => <EmptyState title="Intelligence Matrix" icon={<Assessment />} />;

export const SettingsPage = () => (
  <div className="p-10 max-w-4xl mx-auto space-y-10 animate-[fadeIn_0.5s_ease-out]">
    <div className="flex items-center justify-between">
       <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none italic">Infrastructure Security</h2>
          <p className="text-slate-500 font-bold mt-3">Link your Twilio Cloud Node to the Nursery Nisarga dissemination gateway.</p>
       </div>
       <div className="w-16 h-16 rounded-[24px] bg-purple-600 flex items-center justify-center text-white shadow-xl shadow-purple-200">
          <Shield sx={{ fontSize: 32 }} />
       </div>
    </div>

    <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl overflow-hidden relative">
       <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 blur-[60px] rounded-full -z-0" />
       
       <div className="p-10 space-y-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Account SID</label>
                <div className="relative group">
                   <Key className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-purple-500 transition-colors" sx={{ fontSize: 20 }} />
                   <input
                     type="text"
                     className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-[24px] focus:bg-white focus:ring-4 focus:ring-purple-500/5 focus:border-purple-500 outline-none transition-all font-mono text-sm leading-none"
                     placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxx"
                   />
                </div>
             </div>
             
             <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Authentication Token</label>
                <div className="relative group">
                   <Shield className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-purple-500 transition-colors" sx={{ fontSize: 20 }} />
                   <input
                     type="password"
                     className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-[24px] focus:bg-white focus:ring-4 focus:ring-purple-500/5 focus:border-purple-500 outline-none transition-all font-mono text-sm leading-none"
                     placeholder="••••••••••••••••••••••••••••"
                   />
                </div>
             </div>

             <div className="md:col-span-2 space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Provisioned Mobile Number</label>
                <div className="relative group">
                   <Smartphone className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-purple-500 transition-colors" sx={{ fontSize: 20 }} />
                   <input
                     type="text"
                     className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-[24px] focus:bg-white focus:ring-4 focus:ring-purple-500/5 focus:border-purple-500 outline-none transition-all font-bold text-slate-700"
                     placeholder="+1XXXXXXXXXX"
                   />
                </div>
             </div>
          </div>

          <div className="p-6 bg-slate-50 rounded-[32px] border border-slate-100 flex gap-5">
             <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <InfoOutlined />
             </div>
             <div>
                <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-1 italic">Propagation Warning</h4>
                <p className="text-[11px] text-slate-500 font-bold leading-relaxed italic">
                   Credentials are encrypted via AES-256 before ingestion. Ensure your Twilio balance is sufficient to maintain active broadcast nodes.
                </p>
             </div>
          </div>

          <button className="w-full py-5 bg-slate-900 border border-slate-800 text-white rounded-[24px] font-black text-[11px] uppercase tracking-[0.2em] hover:bg-black transition-all shadow-2xl shadow-slate-200 flex items-center justify-center gap-3 group">
             <RocketLaunch className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> Sync Infrastructure
          </button>
       </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
       <div className="p-8 bg-white rounded-[32px] border border-slate-100 flex items-center gap-6 group hover:border-purple-200 transition-all">
          <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
             <HelpOutline />
          </div>
          <div>
             <h4 className="text-sm font-black text-slate-800 tracking-tight">Need Assistance?</h4>
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Contact Protocol Support</p>
          </div>
       </div>
       <div className="p-8 bg-white rounded-[32px] border border-slate-100 flex items-center gap-6 group hover:border-blue-200 transition-all">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
             <Construction />
          </div>
          <div>
             <h4 className="text-sm font-black text-slate-800 tracking-tight">API Documentation</h4>
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">View Node Reference</p>
          </div>
       </div>
    </div>
    
    <style>{`
      @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    `}</style>
  </div>
);

