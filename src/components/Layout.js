import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { adminAPI, API_BASE_URL } from '../services/api';
import {
  Dashboard as DashboardIcon,
  People,
  Business,
  ExitToApp,
  Menu as MenuIcon,
  Settings,
  AdminPanelSettings,
  Store,
  Group,
  Inventory,
  ShoppingCart,
  Analytics,
  Campaign,
  Hub,
  Assessment,
  Notifications,
  NotificationsActive,
  LocalShipping,
  Chat,
  Assignment,
  Description
} from '@mui/icons-material';

const Layout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notificationRef = useRef(null);
  const prevUnreadCountRef = useRef(-1);
  const whatsappPrevRef = useRef({});
  const [whatsappToast, setWhatsappToast] = useState(null);
  const [whatsappNotifications, setWhatsappNotifications] = useState([]);

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    const pollWhatsApp = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) return;
        const res = await fetch(`${API_BASE_URL}/v1/whatsapp-marketing/conversations/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        const convs = data.results || [];
        const isFirstRun = Object.keys(whatsappPrevRef.current).length === 0;
        convs.forEach(conv => {
          const prev = whatsappPrevRef.current[conv.id];
          if (!isFirstRun && prev !== undefined && conv.unread_count > (prev.unread_count || 0)) {
            fireWhatsAppNotification(conv);
          }
        });
        const newRef = {};
        convs.forEach(c => { newRef[c.id] = { unread_count: c.unread_count }; });
        whatsappPrevRef.current = newRef;
      } catch (e) { /* silent */ }
    };
    pollWhatsApp();
    const wa = setInterval(pollWhatsApp, 15000);
    return () => clearInterval(wa);
  }, []);

  const fireWhatsAppNotification = (conv) => {
    const name = conv.contact?.name || conv.contact?.phone || 'WhatsApp';
    const msg = conv.last_message || 'New message';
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
    } catch (e) { }
    if ('Notification' in window && Notification.permission === 'granted') {
      const n = new Notification(`💬 ${name}`, { body: msg, tag: 'wa-global', renotify: true, icon: '/favicon.ico' });
      n.onclick = () => { window.focus(); navigate('/marketing/whatsapp/inbox'); n.close(); };
    }
    setWhatsappToast({ name, msg, avatar: name[0]?.toUpperCase() });
    setTimeout(() => setWhatsappToast(null), 7000);
    setWhatsappNotifications(prev => [{ id: conv.id, name, msg, avatar: name[0]?.toUpperCase(), time: new Date(), convId: conv.id, is_read: false }, ...prev].slice(0, 20));
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  const fetchUnreadCount = async () => {
    try {
      const response = await adminAPI.getUnreadNotificationCount();
      if (response.ok) {
        const data = await response.json();
        const newCount = data.count || 0;
        if (newCount > prevUnreadCountRef.current && prevUnreadCountRef.current !== -1) {
          const audioUrl = API_BASE_URL.replace(/\/api\/?$/, '') + '/media/audio/notifications.wav';
          const audio = new window.Audio(audioUrl);
          audio.play().catch(e => console.error("Sound error:", e));
          if ('speechSynthesis' in window) {
            window.speechSynthesis.speak(new SpeechSynthesisUtterance("You have a new notification"));
          }
        }
        prevUnreadCountRef.current = newCount;
        setUnreadCount(newCount);
      }
    } catch (error) { console.error(error); }
  };

  const fetchNotifications = async () => {
    try {
      const response = await adminAPI.getNotifications();
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.results || data || []);
      }
    } catch (error) { console.error(error); }
  };

  const handleNotificationClick = async (notif) => {
    try {
      await adminAPI.markNotificationRead(notif.id);
      if (notif.action_url) navigate(notif.action_url);
      setShowNotifications(false);
      fetchUnreadCount();
      fetchNotifications();
    } catch (error) { console.error(error); }
  };

  const handleClearAll = async () => {
    try {
      const response = await adminAPI.markAllNotificationsRead();
      if (response.ok) {
        fetchUnreadCount();
        fetchNotifications();
      }
    } catch (error) { console.error(error); }
  };

  const toggleNotifications = () => {
    if (!showNotifications) {
      fetchNotifications();
      setWhatsappNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      adminAPI.markAllNotificationsRead().catch(() => { });
      setUnreadCount(0);
      prevUnreadCountRef.current = 0;
    }
    setShowNotifications(!showNotifications);
  };

  const superAdminMenuItems = [
    { path: '/', label: 'Dashboard', icon: <DashboardIcon /> },
    { path: '/admins', label: 'Admins', icon: <AdminPanelSettings /> },
    { path: '/subscription-management', label: 'Plans', icon: <Business /> },
    { path: '/broadcast', label: 'Broadcast', icon: <Campaign /> },
    { path: '/chat', label: 'Chat', icon: <Chat /> },
    { path: '/system-settings', label: 'Settings', icon: <Settings /> },
    { path: '/profile', label: 'Profile', icon: <People /> },
  ];

  const adminMenuItems = [
    { path: '/', label: 'Dashboard', icon: <DashboardIcon /> },
    { path: '/stores', label: 'Stores', icon: <Store /> },
    { path: '/employees', label: 'Employees', icon: <Group /> },
    { path: '/products', label: 'Products', icon: <Inventory /> },
    { path: '/orders', label: 'Orders', icon: <ShoppingCart /> },
    { path: '/customers', label: 'Customers', icon: <People /> },
    { path: '/analytics', label: 'Analytics', icon: <Analytics /> },
    { path: '/marketing', label: 'Marketing', icon: <Campaign /> },
    { path: '/shipping', label: 'Shipping', icon: <LocalShipping /> },
    { path: '/chat', label: 'Chat', icon: <Chat /> },
    { path: '/settings', label: 'Settings', icon: <Settings /> },
    { path: '/profile', label: 'Profile', icon: <People /> },
  ];

  // Full employee menu — each item gated by a permission code.
  // Codes must match what the admin creates in Permissions (e.g. "view_products").
  // Items with permission: null are always visible (Dashboard, Chat, Tasks, EOD, Profile, Notifications).
  const employeeMenuItems = [
    { path: '/',              label: 'Dashboard',    icon: <DashboardIcon />,  permission: null },
    { path: '/chat',          label: 'Chat',         icon: <Chat />,           permission: null },
    { path: '/notifications', label: 'Notifications',icon: <Notifications />,  permission: null },
    { path: '/my-tasks',      label: 'My Tasks',     icon: <Assignment />,     permission: null },
    { path: '/my-eod-reports',label: 'EOD Reports',  icon: <Description />,    permission: null },
    { path: '/products',      label: 'Products',     icon: <Inventory />,      permission: 'view_products' },
    { path: '/orders',        label: 'Orders',       icon: <ShoppingCart />,   permission: 'view_orders' },
    { path: '/customers',     label: 'Customers',    icon: <People />,         permission: 'view_customers' },
    { path: '/analytics',     label: 'Analytics',    icon: <Analytics />,      permission: 'view_analytics' },
    { path: '/marketing',     label: 'Marketing',    icon: <Campaign />,       permission: 'view_marketing' },
    { path: '/shipping',      label: 'Shipping',     icon: <LocalShipping />,  permission: 'view_shipping' },
    { path: '/profile',       label: 'Profile',      icon: <People />,         permission: null },
  ];

  const getMenuItems = () => {
    if (user?.role === 'super_admin') return superAdminMenuItems;
    if (user?.role === 'admin') return adminMenuItems;
    if (user?.role === 'employee') {
      const allPerms = user?.employee_profile?.all_permissions || [];
      const permCodes = allPerms.map(p => p.code);

      // If employee has ALL gated permissions, show full admin menu
      const fullPermSet = ['view_products','view_orders','view_customers','view_analytics','view_marketing','view_shipping'];
      const hasAll = fullPermSet.every(code => permCodes.includes(code));
      if (hasAll) return adminMenuItems;

      // Otherwise filter employee menu by their assigned permission codes
      return employeeMenuItems.filter(item => !item.permission || permCodes.includes(item.permission));
    }
    return employeeMenuItems;
  };

  const menuItems = getMenuItems();
  const companyName = user?.admin_profile?.company_name || user?.employee_profile?.store_name || 'Nursery Nisarga';

  const handleLogout = () => {
    if (window.confirm('Logout?')) {
      logout();
      navigate('/login');
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      {/* Seamless Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-[#F8FAFC] transition-all duration-300 flex flex-col z-40 overflow-hidden`}>
        <div className="h-16 flex items-center px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
              <Business sx={{ fontSize: 20 }} />
            </div>
            {sidebarOpen && <h1 className="text-[13px] font-black text-gray-900 truncate uppercase tracking-tight">{companyName}</h1>}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar-thin">
          {menuItems.map((item, idx) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={idx}
                to={item.path}
                className={`flex items-center px-4 py-2.5 rounded-xl transition-all group ${active
                  ? 'bg-white text-indigo-700 font-bold shadow-sm border border-gray-100'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                  }`}
              >
                <span className={`transition-colors ${active ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`}>
                  {React.cloneElement(item.icon, { sx: { fontSize: 20 } })}
                </span>
                {sidebarOpen && <span className="ml-3 text-[13px] tracking-tight truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto">
          {sidebarOpen && (
            <div className="flex items-center p-3 mb-3 bg-white/60 rounded-2xl border border-white">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-[10px]">
                {user?.first_name?.charAt(0)}
              </div>
              <div className="ml-3 overflow-hidden text-[11px]">
                <p className="font-bold text-gray-900 truncate">{user?.first_name} {user?.last_name}</p>
                <p className="text-gray-400 font-bold uppercase tracking-wider mt-0.5">{user?.role}</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className={`w-full flex items-center justify-center p-2.5 transition-colors ${sidebarOpen ? 'text-gray-400 hover:text-red-600 font-bold text-[10px] uppercase tracking-widest' : 'text-gray-400 hover:text-red-600'}`}>
            <ExitToApp sx={{ fontSize: 20 }} />
            {sidebarOpen && <span className="ml-2">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-100 px-6 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
              <MenuIcon />
            </button>
            <h2 className="text-sm font-bold text-gray-800 tracking-tight">
              {menuItems.find(i => i.path === location.pathname)?.label || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative" ref={notificationRef}>
              <button onClick={toggleNotifications} className="relative p-2 text-gray-400 hover:text-gray-900 transition-colors">
                {unreadCount + whatsappNotifications.filter(n => !n.is_read).length > 0 ? <NotificationsActive className="text-indigo-600" /> : <Notifications />}
                {unreadCount + whatsappNotifications.filter(n => !n.is_read).length > 0 && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center">
                    {unreadCount + whatsappNotifications.filter(n => !n.is_read).length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                  <div className="p-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                    <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest">Notifications</h3>
                    <button onClick={() => setShowNotifications(false)} className="text-gray-300">✕</button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {whatsappNotifications.length > 0 && (
                      <div className="bg-green-50/30 py-2 border-b border-gray-50">
                        <p className="px-4 text-[10px] font-black text-green-700 uppercase mb-2">WhatsApp</p>
                        {whatsappNotifications.map((n, i) => (
                          <div key={i} onClick={() => { navigate('/marketing/whatsapp/inbox'); setShowNotifications(false); }} className="px-4 py-2 hover:bg-white cursor-pointer flex items-center gap-3">
                            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-[10px] font-bold">{n.avatar}</div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-gray-900 truncate">{n.name}</p>
                              <p className="text-[10px] text-gray-500 truncate">{n.msg}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {notifications.length === 0 && whatsappNotifications.length === 0 ? (
                      <div className="p-8 text-center text-gray-400 text-xs">No updates</div>
                    ) : (
                      notifications.map((n, i) => (
                        <div key={i} onClick={() => handleNotificationClick(n)} className="p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer">
                          <p className="text-xs font-bold text-gray-900">{n.title}</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <button onClick={() => { navigate('/notifications'); setShowNotifications(false); }} className="w-full py-3 text-[10px] font-black uppercase text-indigo-600 bg-indigo-50/30 hover:bg-indigo-50">View All</button>
                  )}
                </div>
              )}
            </div>
            <div className="h-8 w-[1px] bg-gray-100" />
            <div onClick={() => navigate('/profile')} className="flex items-center gap-3 cursor-pointer group">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-gray-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{user?.first_name}</p>
                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">{user?.role}</p>
              </div>
              <div className="w-9 h-9 bg-gray-900 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-lg transition-transform group-hover:scale-105">
                {user?.first_name?.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-[#F8FAFC]">
          <Outlet />
        </main>
      </div>

      {whatsappToast && (
        <div key={Date.now()} onClick={() => { navigate('/marketing/whatsapp/inbox'); setWhatsappToast(null); }} className="fixed bottom-6 right-6 z-[9999] bg-white border border-green-100 shadow-2xl rounded-2xl p-4 w-72 flex gap-4 animate-in slide-in-from-right-full">
          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">{whatsappToast.avatar}</div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-gray-900">{whatsappToast.name}</p>
            <p className="text-[10px] text-gray-500 truncate">{whatsappToast.msg}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
