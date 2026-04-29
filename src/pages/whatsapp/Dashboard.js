import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import {
  WhatsApp, Campaign, Description, SmartToy, FlashOn,
  Inbox, ContactPhone, Api, Settings, TrendingUp,
  CheckCircle, Visibility, Send, Timer, ArrowForward,
  Refresh, Wifi, WifiOff, Message, MarkEmailRead
} from '@mui/icons-material';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler);

const getWsUrl = () => {
  const { hostname } = window.location;
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.');
  return isLocal ? `ws://${hostname}:8000/ws/whatsapp/` : 'wss://internal.nurserynisarga.com/ws/whatsapp/';
};

const fmtTime = (ts) => {
  if (!ts) return '';
  const d = new Date(ts);
  const now = new Date();
  const diff = (now - d) / 60000;
  if (diff < 1) return 'Just now';
  if (diff < 60) return `${Math.floor(diff)}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
};

const EMPTY_STATS = {
  messages: { total: 0, sent: 0, delivered: 0, read: 0, failed: 0, today_inbound: 0, today_outbound: 0, delivery_rate: 0, read_rate: 0 },
  conversations: { total: 0, unread: 0 },
  contacts: 0, templates: 0,
  campaigns: { total: 0, draft: 0, sending: 0, sent: 0 },
  chatbots: 0, automations: 0,
  chart: [], recent_conversations: [],
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef(null);
  const wsReconnectRef = useRef(null);

  const fetchStats = useCallback(async () => {
    try {
      const data = await api.get('/v1/whatsapp-marketing/dashboard-stats/');
      setStats(data);
      setLastUpdated(new Date());
    } catch (e) {
      if (!e.message?.includes('404')) console.error('Dashboard stats error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  // WebSocket for real-time push — refetch stats on any new message
  const wsFailCountRef = useRef(0);
  const connectWS = useCallback(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    // Stop retrying after 3 consecutive failures
    if (wsFailCountRef.current >= 3) return;
    const ws = new WebSocket(`${getWsUrl()}?token=${token}`);
    wsRef.current = ws;
    ws.onopen = () => { wsFailCountRef.current = 0; setWsConnected(true); if (wsReconnectRef.current) { clearTimeout(wsReconnectRef.current); wsReconnectRef.current = null; } };
    ws.onmessage = () => fetchStats();
    ws.onerror = () => {}; // onclose handles everything
    ws.onclose = (e) => {
      setWsConnected(false);
      if (e.code !== 1000) {
        wsFailCountRef.current += 1;
        if (wsFailCountRef.current < 3) {
          wsReconnectRef.current = setTimeout(connectWS, 5000 * wsFailCountRef.current);
        }
      }
    };
  }, [fetchStats]);

  useEffect(() => {
    fetchStats();
    connectWS();
    const t = setInterval(fetchStats, 30000);
    return () => {
      clearInterval(t);
      if (wsReconnectRef.current) clearTimeout(wsReconnectRef.current);
      wsRef.current?.close(1000, 'unmount');
    };
  }, [fetchStats, connectWS]);

  // Chart data from real API
  const chartData = {
    labels: stats.chart.map(d => d.date),
    datasets: [
      {
        label: 'Inbound',
        data: stats.chart.map(d => d.inbound),
        borderColor: 'rgb(34,197,94)',
        backgroundColor: 'rgba(34,197,94,0.08)',
        tension: 0.4, fill: true, pointRadius: 4,
        pointBackgroundColor: 'rgb(34,197,94)',
      },
      {
        label: 'Outbound',
        data: stats.chart.map(d => d.outbound),
        borderColor: 'rgb(59,130,246)',
        backgroundColor: 'rgba(59,130,246,0.08)',
        tension: 0.4, fill: true, pointRadius: 4,
        pointBackgroundColor: 'rgb(59,130,246)',
      },
      {
        label: 'Read',
        data: stats.chart.map(d => d.read),
        borderColor: 'rgb(168,85,247)',
        backgroundColor: 'rgba(168,85,247,0.05)',
        tension: 0.4, fill: true, pointRadius: 4,
        pointBackgroundColor: 'rgb(168,85,247)',
      },
    ],
  };

  const doughnutData = {
    labels: ['Read', 'Delivered', 'Sent', 'Failed'],
    datasets: [{
      data: [stats.messages.read, stats.messages.delivered, stats.messages.sent, stats.messages.failed],
      backgroundColor: ['rgb(168,85,247)', 'rgb(34,197,94)', 'rgb(59,130,246)', 'rgb(239,68,68)'],
      borderWidth: 0, hoverOffset: 8,
    }],
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', align: 'end', labels: { usePointStyle: true, padding: 16, font: { size: 11, weight: 'bold' } } },
      tooltip: { backgroundColor: '#1E293B', padding: 12, cornerRadius: 10 },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: '#F1F5F9' }, ticks: { font: { size: 10 }, color: '#94A3B8' } },
      x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#94A3B8' } },
    },
  };

  const doughnutOptions = { responsive: true, maintainAspectRatio: false, cutout: '75%', plugins: { legend: { display: false } } };

  const topCards = [
    {
      label: 'Total Messages', value: stats.messages.total.toLocaleString(), sub: `↑ ${stats.messages.today_outbound} sent today`,
      icon: <Send fontSize="medium" />, color: 'blue', badge: `${stats.messages.today_inbound} inbound`,
    },
    {
      label: 'Delivery Rate', value: `${stats.messages.delivery_rate}%`, sub: `${stats.messages.delivered} delivered`,
      icon: <CheckCircle fontSize="medium" />, color: 'emerald', badge: 'LIVE',
    },
    {
      label: 'Read Rate', value: `${stats.messages.read_rate}%`, sub: `${stats.messages.read} messages read`,
      icon: <MarkEmailRead fontSize="medium" />, color: 'purple', badge: 'Industry avg 45%',
    },
    {
      label: 'Open Conversations', value: stats.conversations.total, sub: `${stats.conversations.unread} unread`,
      icon: <Message fontSize="medium" />, color: 'amber',
      badge: stats.conversations.unread > 0 ? `${stats.conversations.unread} unread` : 'All read',
    },
  ];

  const colorMap = {
    blue: { bg: 'bg-blue-600', shadow: 'shadow-blue-100', light: 'bg-blue-50' },
    emerald: { bg: 'bg-emerald-600', shadow: 'shadow-emerald-100', light: 'bg-emerald-50' },
    purple: { bg: 'bg-purple-600', shadow: 'shadow-purple-100', light: 'bg-purple-50' },
    amber: { bg: 'bg-amber-600', shadow: 'shadow-amber-100', light: 'bg-amber-50' },
  };

  const navCards = [
    { label: 'Inbox', desc: 'Live Conversations', path: '/marketing/whatsapp/inbox', icon: <Inbox />, stat: stats.conversations.unread > 0 ? `${stats.conversations.unread} unread` : stats.conversations.total },
    { label: 'Campaigns', desc: 'Broadcast Engine', path: '/marketing/whatsapp/campaigns', icon: <Campaign />, stat: stats.campaigns.total },
    { label: 'Phonebook', desc: 'Contact Vault', path: '/marketing/whatsapp/phonebook', icon: <ContactPhone />, stat: stats.contacts },
    { label: 'Templates', desc: 'Approved Templates', path: '/marketing/whatsapp/templates', icon: <Description />, stat: stats.templates },
    { label: 'Automations', desc: 'Smart Triggers', path: '/marketing/whatsapp/automations', icon: <FlashOn />, stat: stats.automations },
    { label: 'Chatbot', desc: 'AI Responses', path: '/marketing/whatsapp/chatbot', icon: <SmartToy />, stat: stats.chatbots },
    { label: 'API Access', desc: 'Developer Tools', path: '/marketing/whatsapp/api', icon: <Api />, stat: 'v18.0' },
    { label: 'Settings', desc: 'Configuration', path: '/marketing/whatsapp/settings', icon: <Settings />, stat: 'CONFIG' },
  ];

  return (
    <div className="w-full px-4 sm:px-8 py-8 min-h-screen bg-gray-50">
      <div className="w-full">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
              <WhatsApp className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-900 leading-none">WhatsApp Dashboard</h1>
              <div className="flex items-center gap-2 mt-1">
                {wsConnected
                  ? <><Wifi style={{ fontSize: 12 }} className="text-emerald-500" /><span className="text-[10px] font-bold text-emerald-500">Live</span></>
                  : <><WifiOff style={{ fontSize: 12 }} className="text-orange-400" /><span className="text-[10px] font-bold text-orange-400">Polling</span></>
                }
                {lastUpdated && <span className="text-[10px] text-gray-400">· Updated {fmtTime(lastUpdated)}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={fetchStats} className="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors" title="Refresh">
              <Refresh style={{ fontSize: 18 }} className="text-gray-500" />
            </button>
            <button onClick={() => navigate('/marketing/whatsapp/inbox')}
              className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-colors flex items-center gap-2">
              <Inbox style={{ fontSize: 16 }} /> Open Inbox
              {stats.conversations.unread > 0 && (
                <span className="bg-white text-emerald-600 text-[10px] font-black rounded-full px-1.5 py-0.5">{stats.conversations.unread}</span>
              )}
            </button>
            <button onClick={() => navigate('/marketing/whatsapp/campaigns/create')}
              className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 transition-colors">
              New Campaign
            </button>
          </div>
        </div>

        {/* Top Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {topCards.map((card, i) => {
            const c = colorMap[card.color];
            return (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-11 h-11 ${c.bg} rounded-xl flex items-center justify-center text-white shadow-lg ${c.shadow}`}>
                    {card.icon}
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${c.light} text-gray-600`}>{card.badge}</span>
                </div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{card.label}</p>
                <p className="text-3xl font-black text-gray-900">{loading ? '—' : card.value}</p>
                <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
              </div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Line Chart */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-black text-gray-900">Message Traffic — Last 7 Days</h2>
                <p className="text-xs text-gray-400 mt-0.5">Inbound · Outbound · Read</p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                <span className="text-[10px] text-gray-500 font-bold mr-2">In</span>
                <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />
                <span className="text-[10px] text-gray-500 font-bold mr-2">Out</span>
                <span className="w-2 h-2 rounded-full bg-purple-500 inline-block" />
                <span className="text-[10px] text-gray-500 font-bold">Read</span>
              </div>
            </div>
            <div style={{ height: 280 }}>
              {stats.chart.length > 0
                ? <Line data={chartData} options={chartOptions} />
                : <div className="h-full flex items-center justify-center text-gray-300 text-sm">No data yet</div>
              }
            </div>
          </div>

          {/* Doughnut */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center">
            <h2 className="text-base font-black text-gray-900 mb-1 self-start">Message Status</h2>
            <p className="text-xs text-gray-400 mb-5 self-start">All-time breakdown</p>
            <div className="relative w-48 h-48 mb-5">
              <Doughnut data={doughnutData} options={doughnutOptions} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Success</p>
                <p className="text-3xl font-black text-gray-900">{stats.messages.delivery_rate}<span className="text-base">%</span></p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 w-full">
              {[
                { label: 'Read', val: stats.messages.read, color: 'bg-purple-500' },
                { label: 'Delivered', val: stats.messages.delivered, color: 'bg-emerald-500' },
                { label: 'Sent', val: stats.messages.sent, color: 'bg-blue-500' },
                { label: 'Failed', val: stats.messages.failed, color: 'bg-red-500' },
              ].map(s => (
                <div key={s.label} className="bg-gray-50 rounded-xl p-3 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${s.color} flex-shrink-0`} />
                  <div>
                    <p className="text-[9px] font-bold text-gray-400 uppercase">{s.label}</p>
                    <p className="text-sm font-black text-gray-800">{s.val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Today Stats Bar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-8">
          <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Today's Activity</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {[
              { label: 'Inbound', val: stats.messages.today_inbound, color: 'text-emerald-600' },
              { label: 'Outbound', val: stats.messages.today_outbound, color: 'text-blue-600' },
              { label: 'Unread Chats', val: stats.conversations.unread, color: 'text-red-500' },
              { label: 'Active Chats', val: stats.conversations.total, color: 'text-gray-700' },
              { label: 'Contacts', val: stats.contacts, color: 'text-purple-600' },
              { label: 'Campaigns', val: stats.campaigns.total, color: 'text-amber-600' },
              { label: 'Sending Now', val: stats.campaigns.sending, color: 'text-orange-500' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className={`text-2xl font-black ${s.color}`}>{loading ? '—' : s.val}</p>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Row: Recent Conversations + Nav Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Recent Conversations */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h2 className="text-sm font-black text-gray-900">Recent Conversations</h2>
              <button onClick={() => navigate('/marketing/whatsapp/inbox')}
                className="text-[11px] font-bold text-emerald-600 hover:underline flex items-center gap-1">
                View all <ArrowForward style={{ fontSize: 12 }} />
              </button>
            </div>
            <div className="divide-y divide-gray-50">
              {stats.recent_conversations.length === 0
                ? <div className="py-12 text-center text-gray-300 text-sm">No conversations yet</div>
                : stats.recent_conversations.map(c => (
                  <div key={c.id} onClick={() => navigate('/marketing/whatsapp/inbox')}
                    className="flex items-center gap-3 px-6 py-3.5 hover:bg-gray-50 cursor-pointer transition-colors">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {(c.name[0] || '?').toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-gray-900 truncate">{c.name}</span>
                        <span className="text-[10px] text-gray-400 flex-shrink-0 ml-2">{fmtTime(c.last_message_at)}</span>
                      </div>
                      <p className="text-xs text-gray-400 truncate">{c.last_message || 'No messages'}</p>
                    </div>
                    {c.unread_count > 0 && (
                      <span className="bg-emerald-500 text-white text-[10px] font-black rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 flex-shrink-0">
                        {c.unread_count}
                      </span>
                    )}
                  </div>
                ))
              }
            </div>
          </div>

          {/* Nav Cards */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {navCards.map((nav, i) => (
              <div key={i} onClick={() => navigate(nav.path)}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md hover:border-emerald-200 cursor-pointer transition-all group">
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-emerald-500 group-hover:text-white transition-all mb-3">
                  {nav.icon}
                </div>
                <p className="text-sm font-black text-gray-900 group-hover:text-emerald-600 transition-colors">{nav.label}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{nav.desc}</p>
                <p className="text-xs font-bold text-gray-500 mt-2">{nav.stat}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
