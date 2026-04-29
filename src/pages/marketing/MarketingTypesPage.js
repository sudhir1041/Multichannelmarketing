import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Email, WhatsApp, Sms, ArrowForward, 
    AutoAwesome, Analytics, Speed, Hub,
    Code, InfoOutlined, CheckCircle
} from '@mui/icons-material';

const MarketingTypesPage = () => {
  const navigate = useNavigate();

  const marketingTypes = [
    {
      id: 'email',
      title: 'Email Marketing',
      subtitle: 'PRO CAMPAIGNS',
      description: 'Deploy advanced HTML templates with SMTP-level delivery tracking and automated subscriber segments.',
      icon: <Email sx={{ fontSize: 42 }} />,
      color: 'indigo',
      gradient: 'from-indigo-500 to-indigo-700',
      path: '/marketing/email',
      stats: '98.2% Deliverability'
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp Business',
      subtitle: 'REAL-TIME BROADCAST',
      description: 'Engage customers directly using Meta Cloud API with rich media templates and automated chatbots.',
      icon: <WhatsApp sx={{ fontSize: 42 }} />,
      color: 'emerald',
      gradient: 'from-emerald-500 to-emerald-700',
      path: '/marketing/whatsapp',
      stats: '45% Open Rate'
    },
    {
      id: 'sms',
      title: 'SMS Marketing',
      subtitle: 'FLASH MESSAGING',
      description: 'High-speed text broadcasting for urgent alerts, flash sales, and simple verification codes.',
      icon: <Sms sx={{ fontSize: 42 }} />,
      color: 'purple',
      gradient: 'from-purple-500 to-purple-700',
      path: '/marketing/sms',
      stats: '99% Arrival Rate'
    }
  ];

  const parameters = [
    { key: '{{name}}', description: 'Full name of the recipient from your contact registry.' },
    { key: '{{order_id}}', description: 'Unique identifier for transaction-based automations.' },
    { key: '{{1}}, {{2}}...', description: 'Official Meta Template numeric variables (mapped during creation).' },
    { key: '{{store_name}}', description: 'Custom name of your nursery/store from settings.' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      {/* Dynamic Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-12 mb-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-50 rounded-full blur-3xl -mr-48 -mt-48 opacity-50" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none mb-3">Marketing Command Center</h1>
            <p className="text-base font-medium text-slate-500 max-w-xl">
              Scale your brand with multi-channel outreach. Select a communication engine to configure your next high-converting campaign.
            </p>
          </div>
          <div className="flex bg-slate-50 p-2 rounded-2xl border border-slate-200">
             <div className="px-6 py-2 border-r border-slate-200 text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Hubs</p>
                <p className="text-xl font-black text-slate-800 tracking-tight">03/03</p>
             </div>
             <div className="px-6 py-2 text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">API Health</p>
                <p className="text-xl font-black text-emerald-600 tracking-tight">STABLE</p>
             </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8">
        {/* Marketing Channels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {marketingTypes.map((type) => (
            <div
              key={type.id}
              onClick={() => navigate(type.path)}
              className="bg-white rounded-[40px] border border-slate-200 p-10 hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] transition-all cursor-pointer relative overflow-hidden group"
            >
              {/* Background Art */}
              <div className={`absolute top-0 right-0 w-40 h-40 bg-gradient-to-br ${type.gradient} opacity-[0.03] rounded-full -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-700`} />
              
              <div className={`w-16 h-16 rounded-3xl bg-gradient-to-br ${type.gradient} shadow-lg text-white flex items-center justify-center mb-8 transform group-hover:rotate-6 transition-transform`}>
                {type.icon}
              </div>

              <div className="mb-8">
                <span className={`text-[10px] font-black tracking-[0.2em] uppercase px-3 py-1 rounded-full bg-slate-100 text-slate-500 mb-4 inline-block`}>
                    {type.subtitle}
                </span>
                <h2 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">{type.title}</h2>
                <p className="text-sm font-medium text-slate-500 leading-relaxed">
                  {type.description}
                </p>
              </div>

              <div className="flex items-center justify-between mt-auto">
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Efficiency</span>
                    <span className="text-xs font-black text-slate-800">{type.stats}</span>
                </div>
                <button className={`w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center group-hover:bg-indigo-600 transition-colors`}>
                  <ArrowForward />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic Parameters Documentation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-6">
             <div className="bg-slate-900 rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute bottom-0 right-0 p-8 opacity-10">
                    <Code sx={{ fontSize: 120 }} />
                </div>
                <h3 className="text-xl font-black tracking-tight mb-2 italic">Global Parameters</h3>
                <p className="text-white/60 text-sm font-medium mb-8">Correct variable mapping ensures your automation speaks with a personal touch.</p>
                
                <div className="space-y-4">
                    {parameters.map(p => (
                        <div key={p.key} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                            <div className="flex items-center justify-between mb-1">
                                <code className="text-indigo-400 font-black text-xs">{p.key}</code>
                                <CheckCircle sx={{ fontSize: 14 }} className="text-emerald-500" />
                            </div>
                            <p className="text-[11px] text-white/40 font-bold uppercase tracking-tight">{p.description}</p>
                        </div>
                    ))}
                </div>
             </div>
             
             <div className="bg-indigo-50 border border-indigo-100 rounded-3xl p-6 flex items-start gap-4">
                <InfoOutlined className="text-indigo-600 mt-1" />
                <div>
                    <h4 className="font-black text-indigo-900 text-sm uppercase italic">Quick Tip</h4>
                    <p className="text-xs font-medium text-indigo-700 leading-relaxed mt-1">
                        Always test your campaigns with the <code className="bg-white/50 px-1.5 rounded text-indigo-900 font-bold">{"{{name}}"}</code> parameter to ensure fallback values are correctly initialized.
                    </p>
                </div>
             </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-[40px] p-10 shadow-sm relative overflow-hidden">
             <div className="flex items-center justify-between mb-10">
                <div>
                   <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none mb-2">Campaign Intelligence</h3>
                   <p className="text-sm font-medium text-slate-400">Aggregated performance across all communication hubs</p>
                </div>
                <button className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-black text-slate-600 uppercase tracking-widest transition-all">
                    Generate Report
                </button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                    { label: 'Network Reach', value: '1.2M+', icon: <Hub />, color: 'blue' },
                    { label: 'Send Velocity', value: '450/min', icon: <Speed />, color: 'emerald' },
                    { label: 'Conversion Lift', value: '+12.4%', icon: <Analytics />, color: 'amber' },
                    { label: 'Smart AI Usage', value: 'Auto', icon: <AutoAwesome />, color: 'purple' },
                ].map(stat => (
                    <div key={stat.label} className="p-6 rounded-3xl border border-slate-100 bg-slate-50/50 flex items-center gap-5 group hover:border-indigo-200 transition-all">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-slate-400 group-hover:scale-110 transition-transform`}>
                            {stat.icon}
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                            <p className="text-2xl font-black text-slate-800 tracking-tight">{stat.value}</p>
                        </div>
                    </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketingTypesPage;
