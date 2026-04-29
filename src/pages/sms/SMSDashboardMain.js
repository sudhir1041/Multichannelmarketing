import React from 'react';
import { 
  Sms, CheckCircle, Error, TrendingUp, AccountBalance, 
  Speed, Router, Bolt, Settings, Assessment,
  InfoOutlined, HelpOutline, Shield
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const SMSDashboardMain = () => {
  const navigate = useNavigate();

  const stats = [
    { label: 'Transmission Volume', value: '1,284', trend: '+12%', icon: <Sms />, color: 'text-purple-600', bg: 'bg-purple-100/50' },
    { label: 'Delivery Integrity', value: '98.2%', trend: 'Optimal', icon: <CheckCircle />, color: 'text-emerald-600', bg: 'bg-emerald-100/50' },
    { label: 'Network Velocity', value: '12 msg/s', trend: 'Stable', icon: <Speed />, color: 'text-blue-600', bg: 'bg-blue-100/50' },
    { label: 'Node Balance', value: '$420.00', trend: 'Refill soon', icon: <AccountBalance />, color: 'text-orange-600', bg: 'bg-orange-100/50' },
  ];

  return (
    <div className="p-10 space-y-10 animate-[fadeIn_0.5s_ease-out]">
      {/* Header Module */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none">Transmission Control</h2>
          <p className="text-slate-500 font-bold mt-3 max-w-xl">Monitor your global SMS dissemination via Twilio Cloud Nodes. Real-time delivery tracking and volume analytics.</p>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={() => navigate('/marketing/sms/reports')}
             className="px-6 py-3 bg-white border border-slate-200 rounded-2xl font-black text-[11px] uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2"
           >
              <Assessment fontSize="small" /> Intelligence
           </button>
           <button 
             onClick={() => navigate('/marketing/sms/create-campaign')}
             className="px-8 py-3 bg-purple-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-purple-700 transition-all shadow-xl shadow-purple-200 flex items-center gap-2"
           >
              <Bolt fontSize="small" /> Deploy Campaign
           </button>
        </div>
      </div>

      {/* Connectivity Status Module */}
      <div className="bg-slate-900 rounded-[32px] p-8 text-white flex flex-wrap items-center justify-between gap-8 border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 blur-[80px] rounded-full" />
        <div className="flex items-center gap-6 relative z-10">
           <div className="w-16 h-16 rounded-[24px] bg-white/5 border border-white/10 flex items-center justify-center text-purple-400">
              <Router sx={{ fontSize: 32 }} />
           </div>
           <div>
              <h3 className="text-xl font-black tracking-tight leading-none">Twilio Core v4.1</h3>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-2 flex items-center gap-2 italic">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Secure Connection Active
              </p>
           </div>
        </div>
        <div className="flex items-center gap-10 relative z-10 border-l border-white/10 pl-10">
           <div>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1 italic">API Latency</p>
              <p className="text-xl font-black">42ms</p>
           </div>
           <div>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1 italic">Throughput</p>
              <p className="text-xl font-black italic">Infinite</p>
           </div>
           <button 
             onClick={() => navigate('/marketing/sms/settings')}
             className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center hover:bg-white/10 transition-colors"
           >
              <Settings fontSize="small" />
           </button>
        </div>
      </div>

      {/* Statistics Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
             <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-[18px] ${stat.bg} ${stat.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                   {React.cloneElement(stat.icon, { sx: { fontSize: 24 } })}
                </div>
                <span className={`text-[10px] font-black tracking-[0.1em] px-2.5 py-1 rounded-full ${stat.trend.includes('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600 uppercase italic'}`}>
                   {stat.trend}
                </span>
             </div>
             <div>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-3xl font-black text-slate-900">{stat.value}</p>
             </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         {/* Instruction Module */}
         <div className="col-span-1 md:col-span-2 bg-white rounded-[40px] border border-slate-100 p-10 flex flex-col justify-between shadow-sm">
            <div>
               <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                     <InfoOutlined fontSize="small" />
                  </div>
                  <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-[0.15em] italic">Dissemination Guide</h4>
               </div>
               <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-4">Broadcast to thousands in seconds.</h3>
               <p className="text-slate-500 font-bold leading-relaxed mb-8">
                  Import your contact lists manually or via global synchronization. Create custom templates with variables like <span className="text-indigo-600">{"{{name}}"}</span> to increase conversion by up to 40%.
               </p>
               <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Compliance', icon: <Shield />, desc: 'Auto-Unsubscribe Support' },
                    { label: 'Verification', icon: <HelpOutline />, desc: 'Global Number Lookup' }
                  ].map(item => (
                    <div key={item.label} className="p-5 bg-slate-50 rounded-3xl border border-slate-100 group hover:border-blue-200 transition-all">
                       <div className="text-blue-500 mb-2">{item.icon}</div>
                       <p className="text-xs font-black text-slate-800 mb-1">{item.label}</p>
                       <p className="text-[10px] text-slate-400 font-bold">{item.desc}</p>
                    </div>
                  ))}
               </div>
            </div>
         </div>

         {/* Call to action card */}
         <div className="bg-purple-600 rounded-[40px] p-10 text-white relative overflow-hidden flex flex-col justify-between shadow-2xl shadow-purple-200">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 blur-[40px] rounded-full" />
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-black/10 blur-[30px] rounded-full" />
            
            <div className="relative z-10">
               <div className="w-14 h-14 bg-white/20 backdrop-blur-xl rounded-[20px] flex items-center justify-center mb-8 border border-white/20">
                  <Bolt sx={{ fontSize: 32 }} />
               </div>
               <h3 className="text-3xl font-black tracking-tight leading-tight mb-4 italic">Ready for Launch?</h3>
               <p className="text-white/70 font-bold text-sm leading-relaxed mb-10">Deploy your first automated SMS sequence today and see results in minutes.</p>
            </div>

            <button 
               onClick={() => navigate('/marketing/sms/create-campaign')}
               className="w-full py-5 bg-white text-purple-700 rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all shadow-xl shadow-purple-900/20 relative z-10"
            >
               Initiate Broadcast
            </button>
         </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default SMSDashboardMain;

