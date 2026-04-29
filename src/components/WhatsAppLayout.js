import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Dashboard, Inbox, AutoMode, Campaign, Contacts, Api,
  MoreHoriz, Send, SmartToy, AccountTree, Home, Email, Sms,
  Settings, ViewQuilt, Menu as MenuIcon, ExitToApp,
  Notifications, NotificationsActive, ChevronLeft,
  WhatsApp, Close,
} from '@mui/icons-material';
import api, { API_BASE_URL } from '../services/api';

/* ─── WhatsApp Notification Watcher Hook ─────────────────────────────────── */
const useWhatsAppNotifications = (navigate) => {
  const prevRef    = useRef({});
  const firstRun   = useRef(true);
  const [toast, setToast]         = useState(null);
  const [bellItems, setBellItems] = useState([]);

  const playBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.22].forEach((delay, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(i === 0 ? 880 : 1100, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0, ctx.currentTime + delay);
        gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + delay + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.18);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.2);
      });
    } catch (_) {}
  };

  const fire = (conv) => {
    const name   = conv.contact?.name || conv.contact?.phone || 'WhatsApp';
    const msg    = conv.last_message || 'New message';
    const avatar = name[0]?.toUpperCase() || '?';
    playBeep();
    if ('Notification' in window && Notification.permission === 'granted') {
      const n = new Notification(`💬 ${name}`, { body: msg, tag: 'wa-inbox', renotify: true, icon: '/favicon.ico' });
      n.onclick = () => { window.focus(); navigate('/marketing/whatsapp/inbox'); n.close(); };
    }
    setToast({ name, msg, avatar });
    setTimeout(() => setToast(null), 7000);
    setBellItems(prev => [{ convId: conv.id, name, msg, avatar, time: new Date(), read: false }, ...prev].slice(0, 20));
  };

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
    const poll = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) return;
        const res = await api.get('/whatsapp-marketing/conversations/');
        const convs = res.results || [];
        if (firstRun.current) {
          const seed = {};
          convs.forEach(c => { seed[c.id] = { unread_count: c.unread_count }; });
          prevRef.current = seed;
          firstRun.current = false;
          return;
        }
        convs.forEach(conv => {
          const prev = prevRef.current[conv.id];
          if (prev === undefined || conv.unread_count > (prev.unread_count || 0)) fire(conv);
        });
        const updated = {};
        convs.forEach(c => { updated[c.id] = { unread_count: c.unread_count }; });
        prevRef.current = updated;
      } catch (_) {}
    };
    poll();
    const t = setInterval(poll, 10000);
    return () => clearInterval(t);
  }, []);

  const unreadCount  = bellItems.filter(b => !b.read).length;
  const markRead    = (convId) => setBellItems(prev => prev.map(b => b.convId === convId ? { ...b, read: true } : b));
  const markAllRead = ()       => setBellItems(prev => prev.map(b => ({ ...b, read: true })));
  const removeItem  = (idx)    => setBellItems(prev => prev.filter((_, i) => i !== idx));
  const clearAll    = ()       => setBellItems([]);

  return { toast, setToast, bellItems, unreadCount, markRead, markAllRead, removeItem, clearAll };

};

/* ─── WhatsApp Layout ────────────────────────────────────────────────────── */
const WhatsAppLayout = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 1024);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBell, setShowBell]       = useState(false);
  const bellRef    = useRef(null);
  const bellDropRef = useRef(null);
  const { toast, setToast, bellItems, unreadCount, markRead, markAllRead, removeItem, clearAll } = useWhatsAppNotifications(navigate);

  // Auto-close mobile menu on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close bell on outside click
  useEffect(() => {
    const handler = (e) => {
      if (
        bellRef.current && !bellRef.current.contains(e.target) &&
        bellDropRef.current && !bellDropRef.current.contains(e.target)
      ) setShowBell(false);
    };
    if (showBell) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showBell]);

  const menuItems = [
    { group: 'Overview', items: [
      { id: 'dashboard',    label: 'Dashboard',   icon: <Dashboard />,   path: '/marketing/whatsapp' },
      { id: 'inbox',        label: 'Inbox',        icon: <Inbox />,       path: '/marketing/whatsapp/inbox' },
    ]},
    { group: 'Growth', items: [
      { id: 'campaigns',    label: 'Campaigns',    icon: <Campaign />,    path: '/marketing/whatsapp/campaigns' },
      { id: 'templates',    label: 'Templates',    icon: <ViewQuilt />,   path: '/marketing/whatsapp/templates' },
      { id: 'broadcast',    label: 'Broadcast',    icon: <Send />,        path: '/marketing/whatsapp/broadcast' },
    ]},
    { group: 'Automation', items: [
      { id: 'automations',  label: 'Automations',  icon: <AutoMode />,    path: '/marketing/whatsapp/automations' },
      { id: 'chatbot',      label: 'Chatbot',      icon: <SmartToy />,    path: '/marketing/whatsapp/chatbot' },
      { id: 'chatbot-flow', label: 'Flow Builder', icon: <AccountTree />, path: '/marketing/whatsapp/chatbot-flow' },
    ]},
    { group: 'Audience', items: [
      { id: 'phonebook',    label: 'Phonebook',    icon: <Contacts />,    path: '/marketing/whatsapp/phonebook' },
    ]},
    { group: 'System', items: [
      { id: 'api',          label: 'API Access',   icon: <Api />,         path: '/marketing/whatsapp/api' },
      { id: 'settings',     label: 'Settings',     icon: <Settings />,    path: '/marketing/whatsapp/settings' },
      { id: 'more',         label: 'More',         icon: <MoreHoriz />,   path: '/marketing/whatsapp/more' },
    ]},
  ];

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) { logout(); navigate('/login'); }
  };

  const NavItem = ({ item, collapsed }) => {
    const isActive = location.pathname === item.path || (item.id === 'campaigns' && location.pathname.includes('/marketing/whatsapp/campaigns'));
    
    return (
      <button
        onClick={() => navigate(item.path)}
        title={item.label}
        className={`
          w-full flex items-center transition-all duration-200 relative group mb-1
          ${collapsed
            ? 'py-3 justify-center px-0'
            : 'px-4 py-2.5 rounded-xl'
          }
          ${isActive
            ? 'bg-green-600 text-white shadow-md shadow-green-100'
            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
          }
        `}
      >
        <span className={`flex-shrink-0 flex items-center justify-center text-xl ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'}`}>
          {item.icon}
        </span>

        {!collapsed && (
          <span className="ml-3 text-[13px] font-semibold truncate">{item.label}</span>
        )}

        {item.id === 'inbox' && unreadCount > 0 && (
          <span className={`
            font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 flex-shrink-0 text-[10px]
            ${isActive ? 'bg-white text-green-600' : 'bg-green-500 text-white'}
            ${collapsed ? 'absolute -top-1 -right-1' : 'ml-auto'}
          `}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}

        {collapsed && (
          <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-gray-900 text-white text-[10px] font-bold rounded-lg shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-[100] transition-opacity duration-150 uppercase tracking-widest">
            {item.label}
            <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900" />
          </div>
        )}
      </button>
    );
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans selection:bg-green-100 selection:text-green-900">
      
      {/* ── Mobile Backdrop ── */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ── Seamless Sidebar ── */}
      <aside className={`
        fixed inset-y-0 left-0 z-[101] flex flex-col bg-[#F8FAFC] transition-all duration-300 shadow-xl lg:shadow-none lg:static
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${sidebarOpen ? 'w-64' : 'w-20'}
      `}>

        {/* Brand Header */}
        <div className="h-20 flex items-center px-5 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-100 shrink-0">
              <WhatsApp className="text-white text-xl" />
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <h1 className="text-[14px] font-black text-gray-900 tracking-tight leading-none">Nisarga WA</h1>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Marketing Hub</p>
              </div>
            )}
          </div>
          {/* Mobile close button */}
          <button onClick={() => setMobileMenuOpen(false)} className="ml-auto p-2 text-gray-400 hover:text-gray-900 lg:hidden">
            <ChevronLeft />
          </button>
        </div>

        {/* Scrollable Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-6 px-3 custom-scrollbar space-y-1">
          {menuItems.flatMap(group => group.items).map(item => {
            const isActive = location.pathname === item.path || (item.id === 'campaigns' && location.pathname.includes('/marketing/whatsapp/campaigns'));
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                title={item.label}
                className={`
                  w-full flex items-center transition-all duration-200 relative group mb-1
                  ${!sidebarOpen ? 'py-3 justify-center px-0' : 'px-4 py-2.5 rounded-xl'}
                  ${isActive
                    ? 'bg-white text-green-600 shadow-sm border border-gray-100 font-bold'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                  }
                `}
              >
                <span className={`flex-shrink-0 flex items-center justify-center text-xl transition-colors ${isActive ? 'text-green-600 shadow-[0_0_15px_rgba(34,197,94,0.15)]' : 'text-gray-400 group-hover:text-gray-600'}`}>
                  {item.icon}
                </span>
                {sidebarOpen && <span className="ml-3 text-[13px] font-bold truncate tracking-tight">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <div className={`flex items-center gap-2 ${sidebarOpen ? '' : 'flex-col'}`}>
            <button onClick={() => navigate('/marketing')} title="Home" className="p-2 text-gray-400 hover:text-gray-900 hover:bg-white rounded-xl transition-all">
              <Home style={{ fontSize: 20 }} />
            </button>
            <div className="relative" ref={bellRef}>
              <button onClick={() => { markAllRead(); setShowBell(!showBell); }} className="p-2 text-gray-400 hover:text-green-600 hover:bg-white rounded-xl transition-all relative">
                {unreadCount > 0 ? <NotificationsActive style={{ fontSize: 20 }} className="text-green-600 animate-pulse" /> : <Notifications style={{ fontSize: 20 }} />}
                {unreadCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />}
              </button>
              
              {/* Notifications Dropdown */}
              {showBell && (
                <div ref={bellDropRef} className={`absolute bottom-full mb-2 bg-white rounded-2xl shadow-2xl border border-gray-100 z-[200] overflow-hidden w-80 ${sidebarOpen ? 'left-0' : 'left-0 ml-4'}`}>
                  <div className="px-5 py-4 bg-gray-900 text-white flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-widest">Recent Activity</span>
                    <button onClick={clearAll} className="text-[9px] font-black uppercase tracking-widest text-gray-400 hover:text-white">Clear All</button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {bellItems.length === 0 ? (
                      <div className="py-12 text-center">
                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Notifications className="text-gray-300" />
                        </div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No new updates</p>
                      </div>
                    ) : (
                      bellItems.map((item, idx) => (
                        <div key={idx} onClick={() => { navigate('/marketing/whatsapp/inbox'); setShowBell(false); }} className="p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer flex gap-3">
                          <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold text-xs shrink-0">{item.avatar}</div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-black text-gray-900 truncate">{item.name}</p>
                            <p className="text-[10px] text-gray-500 truncate mt-0.5">{item.msg}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            {sidebarOpen && <div className="flex-1" />}
            <button
               onClick={() => setSidebarOpen(!sidebarOpen)}
               className="hidden lg:flex p-2 text-gray-400 hover:text-gray-900 hover:bg-white rounded-xl transition-all"
            >
              {sidebarOpen ? <ChevronLeft /> : <MenuIcon />}
            </button>
          </div>

          <div className={`mt-4 p-2 bg-white rounded-2xl border border-gray-100 flex items-center gap-3 ${sidebarOpen ? '' : 'justify-center'}`}>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-lg shadow-green-100">
              {user?.first_name?.charAt(0) || 'U'}
            </div>
            {sidebarOpen && (
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-black text-gray-900 truncate">{user?.first_name} {user?.last_name}</p>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Administrator</p>
              </div>
            )}
            {sidebarOpen && (
              <button onClick={handleLogout} className="p-1 px-2 text-gray-300 hover:text-red-500">
                <ExitToApp style={{ fontSize: 18 }} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* ── Main Layout Area ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Mobile Header / Top Bar */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center px-4 lg:hidden shrink-0">
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-gray-500 hover:text-gray-900 transition-colors"
          >
            <MenuIcon />
          </button>
          <div className="ml-4 flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-100">
              <WhatsApp className="text-white text-base" />
            </div>
            <span className="text-sm font-black text-gray-900 uppercase tracking-tight">WhatsApp</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
             <button onClick={() => navigate('/marketing/whatsapp/inbox')} className="relative p-2 text-gray-400">
                <Inbox style={{ fontSize: 20 }} />
                {unreadCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full" />}
             </button>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="flex-1 overflow-y-auto bg-[#F8FAFC] custom-scrollbar focus:outline-none">
          <div className="min-h-full">
            <Outlet />
          </div>
        </main>
      </div>

      {/* ── Global Incoming Toast ── */}
      {toast && (
        <div
          onClick={() => { navigate('/marketing/whatsapp/inbox'); setToast(null); }}
          className="fixed bottom-6 right-6 z-[200] flex items-center gap-4 bg-gray-900 text-white p-4 pr-8 rounded-2xl shadow-2xl animate-waSlideIn cursor-pointer border-l-4 border-green-500 max-w-sm"
        >
          <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center font-bold shrink-0 shadow-lg shadow-green-900/20">
            {toast.avatar}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[9px] font-black text-green-400 uppercase tracking-widest">Incoming Message</span>
              <span className="text-[9px] text-gray-500">·</span>
              <span className="text-[9px] text-gray-500 uppercase">Just now</span>
            </div>
            <p className="text-sm font-bold truncate tracking-tight">{toast.name}</p>
            <p className="text-xs text-gray-400 truncate mt-0.5">{toast.msg}</p>
          </div>
          <button onClick={e => { e.stopPropagation(); setToast(null); }} className="absolute top-2 right-2 p-1 text-gray-600 hover:text-white transition-colors">
            <Close style={{ fontSize: 14 }} />
          </button>
        </div>
      )}

      <style>{`
        @keyframes waSlideIn {
          from { transform: translateX(120%) scale(0.9); opacity: 0; }
          to   { transform: translateX(0) scale(1); opacity: 1; }
        }
        .animate-waSlideIn { animation: waSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CBD5E1; }
      `}</style>
    </div>
  );
};

export default WhatsAppLayout;
