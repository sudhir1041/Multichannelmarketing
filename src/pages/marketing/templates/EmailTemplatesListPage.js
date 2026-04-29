import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';
import { 
  Email, Add, ContentCopy, Delete, 
  Edit, Visibility, Sync, Search, 
  FormatPaint, Code, Layout, Palette,
  AccessTime, History, MoreVert, Send
} from '@mui/icons-material';

const EmailTemplatesListPage = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setRefreshing(true);
    try {
      const response = await adminAPI.getEmailTemplates();
      const data = await response.json();
      setTemplates(data.results || data || []);
    } catch (error) {
      toast.error('Template registry synchronization failed');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('PERMANENT DELETION: Are you sure you want to remove this design blueprint?')) {
      try {
        const response = await adminAPI.deleteEmailTemplate(id);
        if (response.ok) {
          toast.success('Blueprint removed from archives');
          fetchTemplates();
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
      const response = await adminAPI.duplicateEmailTemplate(id);
      if (response.ok) {
        toast.success('Blueprint successfully replicated');
        fetchTemplates();
      } else {
        toast.error('Replication failed');
      }
    } catch (error) {
      toast.error('Network error during replication');
    }
  };

  const filteredTemplates = templates.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
      <div className="w-16 h-16 border-8 border-orange-100 border-t-orange-600 rounded-full animate-spin shadow-lg" />
      <p className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Scanning Design Assets...</p>
    </div>
  );

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200/60 group">
        <div>
          <div className="flex items-center gap-2 text-orange-600 mb-1">
            <FormatPaint fontSize="small" />
            <span className="text-[10px] font-black uppercase tracking-widest">Design Laboratory</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Email Blueprints</h1>
        </div>
        <div className="mt-6 md:mt-0 flex gap-4">
          <button 
            onClick={fetchTemplates}
            disabled={refreshing}
            className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <Sync className={refreshing ? 'animate-spin' : ''} />
          </button>
          <button 
            onClick={() => navigate('/marketing/email/templates/new')}
            className="px-10 py-4 bg-orange-600 text-white rounded-[1.5rem] font-black text-sm shadow-xl shadow-orange-600/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group"
          >
            <Add fontSize="small" className="group-hover:rotate-180 transition-transform duration-500" />
            Create Blueprint
          </button>
        </div>
      </div>

       {/* Control Bar */}
       <div className="flex flex-col lg:flex-row gap-6 justify-between items-center bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="relative w-full lg:w-96">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" fontSize="small" />
          <input 
            type="text" 
            placeholder="FILTER BLUEPRINTS..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border-none rounded-full px-14 py-3 text-xs font-black text-slate-800 focus:ring-4 focus:ring-orange-100 transition-all placeholder:text-slate-400 outline-none"
          />
        </div>
        <div className="flex gap-4 items-center">
           <div className="flex -space-x-2">
             {[1,2,3].map(i => (
               <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 overflow-hidden ring-1 ring-slate-100 transform hover:scale-125 transition-transform cursor-pointer">
                 <img src={`https://i.pravatar.cc/100?img=${i+44}`} alt="avatar" />
               </div>
             ))}
           </div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">
            {filteredTemplates.length} Assets Registered
          </span>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredTemplates.map((template) => (
          <div key={template.id} className="group bg-white rounded-[3rem] shadow-sm border border-slate-100 hover:border-orange-500 hover:shadow-2xl hover:shadow-orange-900/10 transition-all flex flex-col overflow-hidden">
            {/* Visual Preview Placeholder */}
            <div className="h-48 bg-slate-50 relative overflow-hidden flex items-center justify-center group-hover:bg-orange-50 transition-colors border-b border-slate-100">
               <div className="opacity-10 group-hover:opacity-20 transition-opacity">
                 <Email sx={{ fontSize: 120 }} />
               </div>
               <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0 gap-3">
                 <button 
                  onClick={() => navigate(`/marketing/email/templates/${template.id}/edit`)}
                  className="bg-orange-600 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-orange-600/30 hover:scale-105 active:scale-95 transition-all"
                 >
                   Open Designer
                 </button>
                 <button 
                  onClick={() => handleDuplicate(template.id)}
                  className="bg-white text-slate-900 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md hover:bg-slate-100 transition-all"
                 >
                   Clone Unit
                 </button>
               </div>
            </div>

            <div className="p-8 space-y-4">
              <div className="flex justify-between items-start">
                 <h3 className="text-lg font-black text-slate-900 truncate pr-2 group-hover:text-orange-600 transition-colors">{template.name}</h3>
                 <div className="text-slate-300 group-hover:text-orange-300 transition-colors">
                   <Code fontSize="small" />
                 </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-400">
                   <Send sx={{ fontSize: 14 }} />
                   <span className="text-[10px] font-bold truncate">{template.from_email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                   <AccessTime sx={{ fontSize: 14 }} />
                   <span className="text-[10px] font-bold">{new Date(template.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
                 <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-emerald-400" title="Responsive" />
                    <div className="w-2 h-2 rounded-full bg-blue-400" title="High CTR" />
                    <div className="w-2 h-2 rounded-full bg-orange-400" title="Original Design" />
                 </div>
                 <button 
                  onClick={() => handleDelete(template.id)}
                  className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                 >
                   <Delete fontSize="small" />
                 </button>
              </div>
            </div>
          </div>
        ))}

        {/* Create Node */}
        <button 
          onClick={() => navigate('/marketing/email/templates/new')}
          className="group h-[400px] border-4 border-dashed border-slate-100 rounded-[3rem] flex flex-col items-center justify-center gap-4 hover:border-orange-500 hover:bg-orange-50/50 transition-all"
        >
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 group-hover:bg-orange-600 group-hover:text-white group-hover:scale-110 transition-all duration-500 shadow-inner">
            <Add fontSize="large" />
          </div>
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest group-hover:text-orange-600 transition-colors">New Unit Blueprint</p>
        </button>
      </div>
    </div>
  );
};

export default EmailTemplatesListPage;
