import React, { useState, useEffect } from 'react';
import { 
  Notifications, 
  CheckCircle, 
  DeleteSweep, 
  Info, 
  Warning, 
  Error,
  FilterList,
  Done,
  Schedule,
  FlashOn,
  History,
  MoreVert,
  Circle,
  DeleteOutline,
  Campaign,
  Bolt
} from '@mui/icons-material';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const NotificationsPage = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const response = await adminAPI.getNotifications();
            if (response.ok) {
                const data = await response.json();
                setNotifications(data.results || data || []);
            }
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            const response = await adminAPI.markNotificationRead(id);
            if (response.ok) {
                setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
            }
        } catch (error) { toast.error('Failed to update status'); }
    };

    const markAllRead = async () => {
        try {
            await adminAPI.markAllNotificationsRead();
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            toast.success('System clear');
        } catch (error) { toast.error('Update failed'); }
    };

    const getStatusIcon = (n) => {
        const style = { fontSize: 18 };
        if (n.notification_type === 'alert') return <Warning style={{ ...style, color: '#f59e0b' }} />;
        if (n.notification_type === 'error') return <Error style={{ ...style, color: '#ef4444' }} />;
        if (n.notification_type === 'success') return <CheckCircle style={{ ...style, color: '#10b981' }} />;
        return <Info style={{ ...style, color: '#6366f1' }} />;
    };

    const filtered = notifications.filter(n => {
        if (filter === 'unread') return !n.is_read;
        if (filter === 'important') return n.importance === 'high';
        return true;
    });

    return (
        <div className="p-6 md:p-8 min-h-[calc(100vh-64px)] bg-[#F8FAFC]">
            
            {/* Functional Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-11 h-11 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-100">
                        <Notifications sx={{ fontSize: 20 }} />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 leading-tight">System Intelligence</h1>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                             <Bolt sx={{ fontSize: 14 }} className="text-emerald-500" /> Operational Feed Sync
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                   <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
                        <button onClick={() => setFilter('all')} className={`px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${filter === 'all' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}>All</button>
                        <button onClick={() => setFilter('unread')} className={`px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${filter === 'unread' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}>Unread</button>
                        <button onClick={() => setFilter('important')} className={`px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${filter === 'important' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-900'}`}>High Priority</button>
                   </div>
                   <button onClick={markAllRead} className="px-5 py-2.5 bg-slate-900 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-2">
                        <DeleteSweep sx={{ fontSize: 16 }} /> Clear All
                   </button>
                </div>
            </div>

            {/* Notification Matrix */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Stats Panel */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                        <div className="absolute -top-6 -right-6 w-24 h-24 bg-indigo-50 rounded-full opacity-50" />
                        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Registry Summary</h3>
                        <div className="flex items-end justify-between">
                            <span className="text-3xl font-bold text-slate-900 tracking-tighter">{notifications.filter(n => !n.is_read).length}</span>
                            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md uppercase tracking-wider">Unread Alerts</span>
                        </div>
                    </div>
                    
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Event Frequency</h3>
                        <div className="space-y-4">
                            {[
                                { label: 'Operational', val: '65%', color: 'bg-indigo-500' },
                                { label: 'Warning', val: '22%', color: 'bg-amber-500' },
                                { label: 'Critical', val: '13%', color: 'bg-rose-500' }
                            ].map(st => (
                                <div key={st.label}>
                                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                                        <span>{st.label}</span>
                                        <span>{st.val}</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div className={`h-full ${st.color}`} style={{ width: st.val }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Primary Feed */}
                <div className="lg:col-span-2 space-y-3">
                    {loading ? (
                        [1,2,3].map(i => <div key={i} className="h-20 bg-white rounded-xl animate-pulse border border-slate-100" />)
                    ) : filtered.length === 0 ? (
                        <div className="bg-white p-16 rounded-3xl border border-dashed border-slate-200 text-center">
                            <Campaign sx={{ fontSize: 50 }} className="text-slate-100 mb-4" />
                            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Registry Clear</h3>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">No pending notifications in this sequence</p>
                        </div>
                    ) : (
                        filtered.map((n) => (
                            <div key={n.id} onClick={() => markAsRead(n.id)} className={`group bg-white p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-4 hover:shadow-md hover:-translate-y-0.5 ${!n.is_read ? 'border-l-4 border-l-indigo-600 border-slate-200' : 'border-slate-100 opacity-75'}`}>
                                <div className="shrink-0 mt-0.5">
                                    {getStatusIcon(n)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <h4 className={`text-[13px] font-bold truncate tracking-tight ${!n.is_read ? 'text-slate-900' : 'text-slate-500'}`}>{n.title}</h4>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider shrink-0">{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <p className="text-[11px] font-medium text-slate-500 line-clamp-1">{n.message}</p>
                                </div>
                                <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {!n.is_read ? (
                                        <div className="w-6 h-6 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
                                            <Done sx={{ fontSize: 14 }} />
                                        </div>
                                    ) : (
                                        <div className="w-6 h-6 bg-slate-50 text-slate-400 rounded-lg flex items-center justify-center">
                                            <MoreVert sx={{ fontSize: 14 }} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotificationsPage;
