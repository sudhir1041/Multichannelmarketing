import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Campaign, Email, List, Settings, Block, Rule,
  Assessment, Add, Home, WhatsApp, Sms,
  Menu as MenuIcon, ChevronLeft, Dashboard as DashboardIcon,
  People, Timeline, AutoAwesome, Security, HelpOutline, Logout
} from '@mui/icons-material';

const MarketingLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);


  const menuSections = [
    {
      title: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon />, path: '/marketing/email' },
      ]
    },
    {
      title: 'Campaigns',
      items: [
        { id: 'campaigns', label: 'All Campaigns', icon: <Campaign />, path: '/marketing/email/campaigns' },
        { id: 'new-campaign', label: 'Create New', icon: <Add />, path: '/marketing/email/campaigns/new' },
        { id: 'templates', label: 'Email Templates', icon: <Email />, path: '/marketing/email/templates' },
      ]
    },
    {
      title: 'Contacts',
      items: [
        { id: 'lists', label: 'Subscriber Lists', icon: <List />, path: '/marketing/email/lists' },
        { id: 'segments', label: 'Segments', icon: <People />, path: '/marketing/email/segments' },
      ]
    },
    {
      title: 'Automation',
      items: [
        { id: 'autoresponders', label: 'Autoresponders', icon: <AutoAwesome />, path: '/marketing/email/autoresponders' },
        { id: 'rules', label: 'Automation Rules', icon: <Rule />, path: '/marketing/email/rules' },
      ]
    },
    {
      title: 'Settings',
      items: [
        { id: 'settings', label: 'Service Settings', icon: <Settings />, path: '/marketing/email/settings' },
        { id: 'suppression', label: 'Suppression List', icon: <Security />, path: '/marketing/email/suppression' },
        { id: 'blacklist', label: 'Blacklisted Domains', icon: <Block />, path: '/marketing/email/blocked-domains' },
      ]
    },
    {
      title: 'Reports',
      items: [
        { id: 'reports', label: 'Campaign Reports', icon: <Assessment />, path: '/marketing/email/reports' },
      ]
    }
  ];


  const isActive = (path) => {
    if (path === '/marketing/email') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      {/* ── Seamless Sidebar ── */}
      <aside
        className={`${isCollapsed ? 'w-20' : 'w-72'
          } bg-[#F8FAFC] transition-all duration-300 ease-in-out flex flex-col relative z-20 shadow-xl lg:shadow-none shrink-0`}
      >
        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-10 bg-indigo-600 text-white rounded-full p-1.5 shadow-xl border-2 border-white hover:bg-indigo-700 transition-all z-30 ring-4 ring-indigo-500/10"
        >
          {isCollapsed ? <MenuIcon fontSize="small" /> : <ChevronLeft fontSize="small" />}
        </button>

        {/* Logo Section */}
        <div className={`p-6 flex items-center ${isCollapsed ? 'justify-center' : 'space-x-4'} border-b border-gray-100/60`}>
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20 transform hover:rotate-6 transition-transform cursor-pointer">
            <Email className="text-white text-2xl" />
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="text-xl font-black tracking-tight flex items-center gap-2">
                <span className="text-slate-900">Email</span>
                <span className="bg-indigo-600 text-[10px] px-2 py-0.5 rounded-full text-white font-black uppercase tracking-widest flex-shrink-0">
                  PRO
                </span>
              </h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">
                {user?.admin_profile?.company_name || user?.admin_profile?.store_name || 'Nursery Nisarga'}
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-8 px-3 space-y-1 custom-scrollbar overflow-x-hidden">
          {menuSections.flatMap(section => section.items).map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`w-full group flex items-center ${isCollapsed ? 'justify-center px-0' : 'px-4'
                  } py-3.5 rounded-2xl transition-all duration-300 relative ${active
                    ? 'bg-white text-indigo-600 shadow-sm border border-gray-100 font-black'
                    : 'text-slate-500 hover:bg-gray-100 hover:text-slate-900'
                  }`}
              >
                <span className={`${active ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'} transition-all duration-300 transform group-hover:scale-110 flex-shrink-0 flex items-center justify-center`}>
                  {React.cloneElement(item.icon, {
                    sx: { fontSize: isCollapsed ? 26 : 22 }
                  })}
                </span>
                {!isCollapsed && (
                  <span className="ml-4 text-[13px] font-bold tracking-tight whitespace-nowrap">
                    {item.label}
                  </span>
                )}

                {active && (
                  <div className={`absolute ${isCollapsed ? 'right-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-indigo-600 rounded-l-md shadow-[0_0_15px_rgba(79,70,229,0.3)]' : 'right-4 w-2 h-2 rounded-full bg-indigo-600 shadow-[0_0_12px_rgba(79,70,229,0.4)]'}`} />
                )}
              </button>
            );
          })}
        </nav>



        {/* Footer Navigation */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className={`flex ${isCollapsed ? 'flex-col space-y-4' : 'justify-between'} items-center px-2`}>
            <button
              onClick={() => navigate('/marketing/whatsapp')}
              className="p-2 text-slate-400 hover:text-green-500 hover:bg-slate-800 rounded-xl transition-all"
              title="WhatsApp Marketing"
            >
              <WhatsApp fontSize="small" />
            </button>
            <button
              onClick={() => navigate('/marketing/sms')}
              className="p-2 text-slate-400 hover:text-indigo-500 hover:bg-slate-800 rounded-xl transition-all"
              title="SMS Marketing"
            >
              <Sms fontSize="small" />
            </button>
            <button
              onClick={() => navigate('/')}
              className="p-2 text-slate-400 hover:text-blue-500 hover:bg-slate-800 rounded-xl transition-all"
              title="Main Dashboard"
            >
              <Home fontSize="small" />
            </button>
            {!isCollapsed && (
              <button
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
                title="Help & Support"
              >
                <HelpOutline fontSize="small" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 z-10 sticky top-0">
          <div className="flex items-center space-x-5">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl shadow-sm border border-indigo-100 hidden md:block">
              {menuSections.flatMap(s => s.items).find(i => isActive(i.path))?.icon || <Email />}
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight">
                {menuSections.flatMap(s => s.items).find(i => isActive(i.path))?.label || 'Email Marketing'}
              </h2>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Registry</span>
              </div>
            </div>
          </div>


          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigate('/profile')}
              className="group flex items-center gap-3 hover:bg-slate-50 p-1.5 pr-4 rounded-full transition-all border border-transparent hover:border-slate-200"
              title="View Profile"
            >
              <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-black text-sm border-2 border-white shadow-md group-hover:scale-105 transition-transform overflow-hidden font-sans">
                {user?.profile_picture ? (
                  <img src={user.profile_picture} alt="profile" className="w-full h-full object-cover" />
                ) : (
                  <span>{(user?.email || 'A').charAt(0).toUpperCase()}</span>
                )}
              </div>
              {!isCollapsed && (
                <div className="text-left hidden md:block">
                  <p className="text-[10px] font-black text-slate-800 uppercase tracking-tight leading-none mb-1">
                    {user?.name || 'Authorized Lead'}
                  </p>
                  <p className="text-[9px] font-bold text-slate-400 leading-none">
                    {user?.email?.split('@')[0] || 'admin'}
                  </p>
                </div>
              )}
            </button>

            <button
              onClick={() => logout()}
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all border border-transparent hover:border-rose-100"
              title="Secure Logout"
            >
              <Logout fontSize="small" />
            </button>
          </div>
        </header>


        {/* Dynamic Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default MarketingLayout;

