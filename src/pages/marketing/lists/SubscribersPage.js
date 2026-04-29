import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../../services/api';
import { toast } from 'react-toastify';
import { 
  People, ArrowBack, Add, FileDownload, 
  FileUpload, Search, FilterList, MoreVert,
  AlternateEmail, AccountCircle, GppGood,
  HighlightOff, ErrorOutline, MailOutline,
  Delete, PersonRemove, Close, Sync
} from '@mui/icons-material';

const StatusBadge = ({ sub }) => {
  if (sub.unsubscribed) return <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-gray-200">Unsubscribed</span>;
  if (sub.bounced) return <span className="px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-orange-200">Bounced</span>;
  if (sub.complaint) return <span className="px-3 py-1 bg-rose-100 text-rose-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-rose-200">Complaint</span>;
  return <span className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-200">Active Node</span>;
};

const SubscribersPage = () => {
  const { listId } = useParams();
  const navigate = useNavigate();
  const [subscribers, setSubscribers] = useState([]);
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState('active');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newSubscriber, setNewSubscriber] = useState({ email: '', name: '' });

  useEffect(() => {
    fetchList();
    fetchSubscribers();
  }, [listId, filter]);

  const fetchList = async () => {
    try {
      const response = await adminAPI.getEmailList(listId);
      const data = await response.json();
      setList(data);
    } catch (error) {
      toast.error('Failed to resolve vector meta-data');
    }
  };

  const fetchSubscribers = async () => {
    setRefreshing(true);
    try {
      const response = await adminAPI.getEmailSubscribers(listId, filter);
      const data = await response.json();
      setSubscribers(data.results || data || []);
    } catch (error) {
      toast.error('Failed to sync node registry');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAddSubscriber = async (e) => {
    e.preventDefault();
    try {
      const response = await adminAPI.createEmailSubscriber({
        ...newSubscriber,
        email_list: parseInt(listId),
        confirmed: true
      });
      if (response.ok) {
        toast.success(`Node "${newSubscriber.email}" registered successfully`);
        setShowModal(false);
        setNewSubscriber({ email: '', name: '' });
        fetchSubscribers();
      } else {
        toast.error('Registration refused by server');
      }
    } catch (error) {
      toast.error('System error during registration');
    }
  };

  const handleUnsubscribe = async (id) => {
    try {
      const response = await adminAPI.unsubscribeSubscriber(id);
      if (response.ok) {
        toast.success('Node status updated to Unsubscribed');
        fetchSubscribers();
      } else {
        toast.error('Protocol update failed');
      }
    } catch (error) {
      toast.error('Network error during update');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('PURGE NODE: Are you sure you want to permanently delete this subscriber?')) {
      try {
        const response = await adminAPI.deleteEmailSubscriber(id);
        if (response.ok) {
          toast.success('Node purged from registry');
          fetchSubscribers();
        } else {
          toast.error('Purge command failed');
        }
      } catch (error) {
        toast.error('Network error during purge');
      }
    }
  };

  const filteredSubscribers = Array.isArray(subscribers) ? subscribers.filter(s => 
    s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.name && s.name.toLowerCase().includes(searchQuery.toLowerCase()))
  ) : [];

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
      <div className="w-16 h-16 border-8 border-indigo-100 border-t-indigo-600 rounded-full animate-spin shadow-lg" />
      <p className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Syncing Vector Nodes...</p>
    </div>
  );

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-10 rounded-[3rem] shadow-sm border border-slate-200/60 group">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/marketing/email/lists')}
            className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-200 hover:scale-110 transition-all active:scale-95"
          >
            <ArrowBack />
          </button>
          <div>
            <div className="flex items-center gap-2 text-indigo-600 mb-1">
              <span className="text-[10px] font-black uppercase tracking-widest">Vector Registry</span>
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">{list?.name}</h1>
          </div>
        </div>
        <div className="mt-6 md:mt-0 flex gap-4">
          <button 
            onClick={fetchSubscribers}
            disabled={refreshing}
            className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50"
          >
            <Sync className={refreshing ? 'animate-spin' : ''} />
          </button>
          <button 
            onClick={() => setShowModal(true)}
            className="px-8 py-4 bg-[#0F172A] text-white rounded-[1.5rem] font-black text-sm shadow-xl shadow-slate-900/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
          >
            <Add fontSize="small" />
            Register Node
          </button>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row gap-6 justify-between items-center bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="flex gap-4 items-center w-full lg:w-auto">
          <div className="relative flex-1 lg:w-96">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" fontSize="small" />
            <input 
              type="text" 
              placeholder="SEARCH NODES..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border-none rounded-full px-14 py-3 text-xs font-black text-slate-800 focus:ring-4 focus:ring-indigo-100 transition-all placeholder:text-slate-400 outline-none"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-slate-50 border-none rounded-full px-6 py-3 text-[10px] font-black text-slate-600 uppercase tracking-widest focus:ring-4 focus:ring-indigo-100 outline-none cursor-pointer"
          >
            <option value="active">Active Nodes</option>
            <option value="unsubscribed">Unsubscribed</option>
            <option value="bounced">Bounced</option>
            <option value="complaint">Complaints</option>
          </select>
        </div>

        <div className="flex gap-3 w-full lg:w-auto justify-end">
          <button className="flex items-center gap-2 px-6 py-3 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all shadow-indigo-900/5">
            <FileUpload fontSize="inherit" />
            Bulk Import
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all shadow-emerald-900/5">
            <FileDownload fontSize="inherit" />
            Dump Registry
          </button>
        </div>
      </div>

      {/* Subscribers Matrix */}
      <div className="bg-white rounded-[3.5rem] shadow-sm border border-slate-200/60 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Subscriber Node Identity</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Operational Status</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Data Integrity (GDPR)</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Node Protocol Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSubscribers.length > 0 ? filteredSubscribers.map((sub) => (
                <tr key={sub.id} className="group hover:bg-indigo-50/30 transition-colors">
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500 overflow-hidden border-2 border-white shadow-inner">
                         {sub.name ? (
                           <span className="font-black text-xs uppercase">{sub.name.charAt(0)}</span>
                         ) : (
                           <AccountCircle />
                         )}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 group-hover:text-indigo-700 transition-colors">{sub.email}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{sub.name || 'Anonymous Node'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8 text-center">
                    <StatusBadge sub={sub} />
                  </td>
                  <td className="px-10 py-8 text-center">
                    <div className="flex justify-center">
                       {sub.gdpr ? (
                         <div className="flex items-center gap-2 text-emerald-500 font-bold text-[10px]">
                           <GppGood fontSize="small" />
                           COMPLIANT
                         </div>
                       ) : (
                         <div className="flex items-center gap-2 text-slate-300 font-bold text-[10px]">
                           <MailOutline fontSize="small" />
                           STANDARD
                         </div>
                       )}
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                      {!sub.unsubscribed && (
                        <button 
                          onClick={() => handleUnsubscribe(sub.id)}
                          className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center hover:bg-orange-600 hover:text-white transition-all shadow-md active:scale-95"
                          title="Terminate Node Subscription"
                        >
                          <PersonRemove fontSize="small" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleDelete(sub.id)}
                        className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all shadow-md active:scale-95"
                        title="Purge Node"
                      >
                        <Delete fontSize="small" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="px-10 py-24 text-center">
                    <div className="max-w-xs mx-auto space-y-6">
                      <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center text-slate-200 mx-auto border-4 border-slate-100 shadow-inner">
                        <People sx={{ fontSize: 48 }} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 uppercase tracking-tighter">Null Result Set</p>
                        <p className="text-xs font-bold text-slate-400 mt-2">No active nodes identified within this vector parameters.</p>
                      </div>
                      <button 
                        onClick={() => setShowModal(true)}
                        className="text-indigo-600 text-[10px] font-black uppercase tracking-widest hover:underline flex items-center gap-2 mx-auto"
                      >
                        <Add fontSize="inherit" />
                        Initialize Node
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

       {/* Modal - Register Subscriber */}
       {showModal && (
        <div className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-md flex items-center justify-center z-[100] animate-in fade-in duration-300">
          <div className="bg-white p-12 rounded-[4rem] shadow-2xl w-full max-w-xl border border-slate-200 animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
                  <Add />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Register Node</h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Deploy manual subscriber node</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-colors">
                <Close />
              </button>
            </div>

            <form onSubmit={handleAddSubscriber} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <AlternateEmail fontSize="inherit" /> Email Address
                </label>
                <input
                  type="email"
                  value={newSubscriber.email}
                  onChange={(e) => setNewSubscriber({...newSubscriber, email: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-6 py-4 text-slate-800 font-bold focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                  placeholder="contact@example.com"
                  required
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <AccountCircle fontSize="inherit" /> Display Identity
                </label>
                <input
                  type="text"
                  value={newSubscriber.name}
                  onChange={(e) => setNewSubscriber({...newSubscriber, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-6 py-4 text-slate-800 font-bold focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                  placeholder="Full Name"
                />
              </div>

              <div className="pt-6 flex gap-4">
                <button
                  type="submit"
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-3xl font-black text-sm shadow-xl shadow-indigo-600/20 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  INITIALIZE NODE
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

export default SubscribersPage;
