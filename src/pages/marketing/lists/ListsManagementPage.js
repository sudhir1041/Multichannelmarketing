import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';
import { 
  List, Add, People, Shield, 
  CheckCircle, MoreVert, Delete, 
  Edit, Visibility, Sync, Search,
  Close, FactCheck, Rule, Settings
} from '@mui/icons-material';

const ListsManagementPage = () => {
  const navigate = useNavigate();
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newList, setNewList] = useState({ name: '', opt_in: false, gdpr_enabled: false });

  useEffect(() => {
    fetchLists();
  }, []);

  const fetchLists = async () => {
    setRefreshing(true);
    try {
      const response = await adminAPI.getEmailLists();
      const data = await response.json();
      setLists(data.results || data || []);
    } catch (error) {
      toast.error('Failed to sync audience vectors');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleCreateList = async (e) => {
    e.preventDefault();
    try {
      const response = await adminAPI.createEmailList(newList);
      if (response.ok) {
        toast.success(`Broadcasting list "${newList.name}" initialized`);
        setShowModal(false);
        setNewList({ name: '', opt_in: false, gdpr_enabled: false });
        fetchLists();
      } else {
        toast.error('Failed to initialize list');
      }
    } catch (error) {
      toast.error('System error during list creation');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('PURGE DATA: Are you sure you want to delete this subscriber vector?')) {
      try {
        const response = await adminAPI.deleteEmailList(id);
        if (response.ok) {
          toast.success('Vector purged successfully');
          fetchLists();
        } else {
          toast.error('Deletion protocol failed');
        }
      } catch (error) {
        toast.error('Network error during purge');
      }
    }
  };

  const filteredLists = lists.filter(l => 
    l.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
      <div className="w-16 h-16 border-8 border-emerald-100 border-t-emerald-600 rounded-full animate-spin shadow-lg" />
      <p className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Syncing Audience Matrix...</p>
    </div>
  );

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200/60 group">
        <div>
          <div className="flex items-center gap-2 text-emerald-600 mb-1">
            <People fontSize="small" />
            <span className="text-[10px] font-black uppercase tracking-widest">Audience Management</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Subscriber Lists</h1>
        </div>
        <div className="mt-6 md:mt-0 flex gap-4">
          <button 
            onClick={fetchLists}
            disabled={refreshing}
            className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <Sync className={refreshing ? 'animate-spin' : ''} />
          </button>
          <button 
            onClick={() => setShowModal(true)}
            className="px-10 py-4 bg-[#10B981] text-white rounded-[1.5rem] font-black text-sm shadow-xl shadow-emerald-600/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group"
          >
            <Add fontSize="small" className="group-hover:rotate-180 transition-transform duration-500" />
            Initialize Vector
          </button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row gap-6 justify-between items-center bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="relative w-full lg:w-96">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" fontSize="small" />
          <input 
            type="text" 
            placeholder="FILTER VECTORS..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border-none rounded-full px-14 py-3 text-xs font-black text-slate-800 focus:ring-4 focus:ring-emerald-100 transition-all placeholder:text-slate-400 outline-none"
          />
        </div>
        <div className="flex gap-4 items-center">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {filteredLists.length} Lists Active
          </span>
        </div>
      </div>

      {/* Lists Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredLists.map((list) => (
          <div key={list.id} className="group bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 hover:border-emerald-500 hover:shadow-2xl hover:shadow-emerald-900/10 transition-all flex flex-col relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500 shadow-lg shadow-emerald-900/5">
                <List />
              </div>
              <div className="flex gap-2">
                {list.opt_in && <div title="Double Opt-in Active" className="p-2 bg-blue-50 text-blue-500 rounded-xl"><FactCheck fontSize="small" /></div>}
                {list.gdpr_enabled && <div title="GDPR Protocol Enabled" className="p-2 bg-indigo-50 text-indigo-500 rounded-xl"><Shield fontSize="small" /></div>}
              </div>
            </div>
            
            <h3 className="text-xl font-black text-slate-900 mb-2 truncate group-hover:text-emerald-700 transition-colors">{list.name}</h3>
            
            <div className="flex items-center gap-4 mb-8">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Nodes</span>
                <span className="text-2xl font-black text-slate-800">{list.subscriber_count || 0}</span>
              </div>
              <div className="h-8 w-[1px] bg-slate-100" />
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Growth Vector</span>
                <span className="text-xs font-black text-emerald-500">+12%</span>
              </div>
            </div>

            <div className="flex gap-3 mt-auto">
              <button 
                onClick={() => navigate(`/marketing/email/lists/${list.id}/subscribers`)}
                className="flex-1 py-3 bg-slate-50 text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all"
              >
                View Nodes
              </button>
              <button 
                onClick={() => navigate(`/marketing/email/lists/${list.id}/edit`)}
                className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-indigo-50 hover:text-indigo-600 transition-all"
              >
                <Edit fontSize="small" />
              </button>
              <button 
                onClick={() => handleDelete(list.id)}
                className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-rose-50 hover:text-rose-600 transition-all"
              >
                <Delete fontSize="small" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal - Create List */}
      {showModal && (
        <div className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-md flex items-center justify-center z-[100] animate-in fade-in duration-300">
          <div className="bg-white p-12 rounded-[4rem] shadow-2xl w-full max-w-xl border border-slate-200 animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600">
                  <Add />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">New Audience Vector</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Initialize subscriber distribution</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-colors">
                <Close />
              </button>
            </div>

            <form onSubmit={handleCreateList} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Vector Name (e.g. Early Access Plants)</label>
                <input
                  type="text"
                  value={newList.name}
                  onChange={(e) => setNewList({...newList, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-6 py-4 text-slate-800 font-bold focus:ring-4 focus:ring-emerald-100 outline-none transition-all"
                  placeholder="Master Newsletter List"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] cursor-pointer hover:bg-blue-50 transition-colors group">
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-slate-700 uppercase tracking-tight group-hover:text-blue-600 transition-colors">Double Opt-in</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Verification security</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={newList.opt_in}
                    onChange={(e) => setNewList({...newList, opt_in: e.target.checked})}
                    className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
                  />
                </label>

                <label className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] cursor-pointer hover:bg-indigo-50 transition-colors group">
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-slate-700 uppercase tracking-tight group-hover:text-indigo-600 transition-colors">GDPR Shield</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Compliance protocol</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={newList.gdpr_enabled}
                    onChange={(e) => setNewList({...newList, gdpr_enabled: e.target.checked})}
                    className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500"
                  />
                </label>
              </div>

              <div className="pt-6 flex gap-4">
                <button
                  type="submit"
                  className="flex-1 py-4 bg-emerald-600 text-white rounded-3xl font-black text-sm shadow-xl shadow-emerald-600/20 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  INITIALIZE VECTOR
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-8 py-4 bg-slate-100 text-slate-600 rounded-3xl font-black text-sm hover:bg-slate-200 transition-all"
                >
                  ABORT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListsManagementPage;
