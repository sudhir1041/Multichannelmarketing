import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import { superAdminAPI, subscriptionAPI, adminAPI } from '../../services/api';
import {
  AdminPanelSettings,
  People,
  Business,
  CheckCircle,
  Add,
  Edit,
  Delete,
  Campaign,
  TrendingUp,
  AccountTree,
  Security,
  Layers,
  ChevronRight,
  MoreVert,
  LocalPostOffice,
  NotificationsActive,
  Sms,
  WhatsApp,
  Chat
} from '@mui/icons-material';

const SuperAdminDashboard = () => {
  const [stats, setStats] = useState({
    total_admins: 0,
    active_admins: 0,
    pending_admins: 0,
    total_revenue: '₹0',
    growth: '+12%'
  });
  const [admins, setAdmins] = useState([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState([]);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const [planForm, setPlanForm] = useState({
    name: '',
    plan_type: 'basic',
    price: '',
    max_stores: '',
    max_employees: '',
    max_products: ''
  });

  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    message: '',
    type: 'system',
    channels: ['notification', 'email', 'sms', 'whatsapp', 'chat']
  });
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, adminsRes, plansRes] = await Promise.all([
        superAdminAPI.getDashboardStats(),
        superAdminAPI.getAdmins(),
        subscriptionAPI.getPlans()
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(prev => ({ ...prev, ...statsData }));
      }

      if (adminsRes.ok) {
        const adminsData = await adminsRes.json();
        setAdmins(adminsData.results || adminsData || []);
      }

      if (plansRes.ok) {
        const plansData = await plansRes.json();
        setSubscriptionPlans(plansData.results || plansData || []);
      }
    } catch (error) {
      console.error('Error loading super admin data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const assignSubscription = async (adminId, planId) => {
    try {
      const response = await superAdminAPI.assignSubscription(adminId, { plan_id: planId, duration_months: 12 });
      if (response.ok) {
        toast.success('Subscription assigned successfully!');
        loadData();
      } else {
        toast.error('Failed to assign subscription');
      }
    } catch (error) {
      toast.error('Error assigning subscription');
    }
  };

  const toggleAdminStatus = async (adminId, newStatus) => {
    try {
      const response = await superAdminAPI.toggleAdminStatus(adminId, { status: newStatus });
      if (response.ok) {
        toast.success(`Admin status updated to ${newStatus}`);
        loadData();
      } else {
        toast.error('Failed to update admin status');
      }
    } catch (error) {
      toast.error('Error updating admin status');
    }
  };

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    try {
      const planData = {
        ...planForm,
        price: parseFloat(planForm.price),
        max_stores: parseInt(planForm.max_stores),
        max_employees: parseInt(planForm.max_employees),
        max_products: parseInt(planForm.max_products)
      };

      const response = editingPlan
        ? await subscriptionAPI.updatePlan(editingPlan.id, planData)
        : await subscriptionAPI.createPlan(planData);

      if (response.ok) {
        toast.success(editingPlan ? 'Plan updated successfully!' : 'Plan created successfully!');
        setShowPlanModal(false);
        resetPlanForm();
        loadData();
      } else {
        toast.error('Failed to save plan');
      }
    } catch (error) {
      toast.error('Error saving plan');
    }
  };

  const deletePlan = async (planId) => {
    if (!window.confirm('Delete this plan?')) return;
    try {
      const response = await subscriptionAPI.deletePlan(planId);
      if (response.ok) {
        toast.success('Plan deleted successfully!');
        loadData();
      } else {
        toast.error('Failed to delete plan');
      }
    } catch (error) {
      toast.error('Error deleting plan');
    }
  };

  const openPlanModal = (plan = null) => {
    if (plan) {
      setEditingPlan(plan);
      setPlanForm({
        name: plan.name,
        plan_type: plan.plan_type,
        price: plan.price.toString(),
        max_stores: plan.max_stores.toString(),
        max_employees: plan.max_employees.toString(),
        max_products: plan.max_products.toString()
      });
    } else {
      resetPlanForm();
    }
    setShowPlanModal(true);
  };

  const resetPlanForm = () => {
    setEditingPlan(null);
    setPlanForm({
      name: '',
      plan_type: 'basic',
      price: '',
      max_stores: '',
      max_employees: '',
      max_products: ''
    });
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    try {
      const response = await adminAPI.broadcastToAdmins(broadcastForm);
      if (response.ok) {
        toast.success('Broadcast sent successfully!');
        setShowBroadcastModal(false);
        setBroadcastForm({ title: '', message: '', type: 'system', channels: ['notification', 'email', 'sms', 'whatsapp', 'chat'] });
      } else {
        toast.error('Failed to send broadcast');
      }
    } catch (error) {
      toast.error('Error sending broadcast');
    }
  };

  const toggleChannel = (channel) => {
    setBroadcastForm(prev => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter(c => c !== channel)
        : [...prev.channels, channel]
    }));
  };

  const pendingAdmins = admins.filter(admin => admin.status === 'pending');
  const activeAdmins = admins.filter(admin => admin.status === 'active');

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-[#F8FAFC]">
      {/* Header Section */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-200">
              <Security sx={{ fontSize: 24 }} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Super Admin Command <span className="text-indigo-600">Center</span></h1>
          </div>
          <p className="text-slate-500 font-medium text-lg ml-12">Global infrastructure oversight and platform orchestration.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex flex-col items-end mr-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">System Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <p className="text-sm font-bold text-slate-700">All Systems Operational</p>
            </div>
          </div>
          <button
            onClick={() => setShowBroadcastModal(true)}
            className="group flex items-center gap-3 bg-white border-2 border-indigo-600/10 hover:border-indigo-600 text-indigo-600 px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-wider transition-all hover:bg-indigo-600 hover:text-white shadow-sm hover:shadow-indigo-100"
          >
            <Campaign sx={{ fontSize: 20 }} className="group-hover:animate-bounce" />
            Global Broadcast
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {[
          { label: 'Total Admins', value: stats.total_admins, sub: 'Registered Entities', icon: <People />, color: 'from-blue-600 to-indigo-600', shadow: 'shadow-blue-100' },
          { label: 'Platform Revenue', value: stats.total_revenue || '₹1.2M', sub: 'Gross Subscription', icon: <TrendingUp />, color: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-100' },
          { label: 'Active Sessions', value: activeAdmins.length, sub: 'Real-time Traffic', icon: <Layers />, color: 'from-indigo-500 to-purple-600', shadow: 'shadow-indigo-100' },
          { label: 'Pending Approval', value: stats.pending_admins, sub: 'Manual Verification', icon: <Security />, color: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-100' }
        ].map((stat, i) => (
          <div key={i} className={`relative overflow-hidden bg-white rounded-[2rem] p-6 border border-slate-100 shadow-xl ${stat.shadow} transition-transform hover:-translate-y-1 duration-300 group`}>
            <div className="relative z-10 flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-lg`}>
                {React.cloneElement(stat.icon, { sx: { fontSize: 22 } })}
              </div>
              <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                <ChevronRight sx={{ fontSize: 14 }} className="text-slate-400" />
              </div>
            </div>
            <div className="relative z-10">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-black text-slate-900">{stat.value}</h3>
              </div>
              <p className="text-[11px] font-bold text-slate-500 mt-2 flex items-center gap-1.5 uppercase tracking-tighter">
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                {stat.sub}
              </p>
            </div>
            {/* Background Decoration */}
            <div className={`absolute -right-4 -bottom-4 w-24 h-24 bg-gradient-to-br ${stat.color} opacity-[0.03] rounded-full group-hover:scale-150 transition-transform duration-700`}></div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Admin Management */}
        <div className="lg:col-span-8 space-y-8">
          {/* Pending Approval Section */}
          {pendingAdmins.length > 0 && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-8 py-6 bg-amber-50/50 border-b border-amber-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
                    <NotificationsActive sx={{ fontSize: 20 }} />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-900 leading-tight">Pending Verifications</h2>
                    <p className="text-xs font-bold text-amber-700 uppercase tracking-widest">Action Required</p>
                  </div>
                </div>
                <div className="bg-amber-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest leading-none">
                  {pendingAdmins.length} New
                </div>
              </div>
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingAdmins.map(admin => (
                  <div key={admin.id} className="p-5 bg-white border-2 border-slate-50 rounded-3xl hover:border-amber-200 transition-all group shadow-sm">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 font-black text-lg group-hover:bg-amber-100 group-hover:text-amber-600 transition-colors">
                        {admin.user.first_name[0]}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-black text-slate-900 truncate uppercase tracking-tight">{admin.user.first_name} {admin.user.last_name}</h4>
                        <p className="text-[11px] font-bold text-slate-500 truncate">{admin.user.email}</p>
                        <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mt-1 italic">{admin.company_name}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <select
                          onChange={(e) => e.target.value && assignSubscription(admin.id, e.target.value)}
                          className="w-full h-10 pl-3 pr-8 text-xs font-bold bg-slate-50 border-slate-100 rounded-xl appearance-none focus:ring-2 focus:ring-indigo-600 transition-all uppercase tracking-tight"
                        >
                          <option value="">Select Tier</option>
                          {subscriptionPlans.map(plan => (
                            <option key={plan.id} value={plan.id}>{plan.name}</option>
                          ))}
                        </select>
                        <ChevronRight sx={{ fontSize: 16 }} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 rotate-90" />
                      </div>
                      <button
                        onClick={() => toggleAdminStatus(admin.id, 'suspended')}
                        className="h-10 px-4 bg-slate-50 text-slate-400 hover:bg-slate-900 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Admin Directory */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                  <AccountTree sx={{ fontSize: 20 }} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 leading-tight">Active Platforms</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Global Network Directory</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                  <MoreVert sx={{ fontSize: 20 }} />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Entity</th>
                    <th className="px-8 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:table-cell">Subscription</th>
                    <th className="px-8 py-4 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {activeAdmins.map(admin => (
                    <tr key={admin.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-xs">
                            {admin.user.first_name[0]}
                          </div>
                          <div>
                            <h4 className="text-[13px] font-black text-slate-900 uppercase tracking-tight group-hover:text-indigo-600 transition-colors">{admin.user.first_name} {admin.user.last_name}</h4>
                            <p className="text-[11px] font-bold text-indigo-500 uppercase tracking-tighter opacity-70 italic">{admin.company_name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 hidden md:table-cell">
                        {admin.subscription_plan ? (
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                            <span className="text-[11px] font-black text-slate-700 uppercase tracking-widest">{admin.subscription_plan.name}</span>
                          </div>
                        ) : (
                          <span className="text-[11px] font-bold text-slate-300 uppercase tracking-widest">No Active Plan</span>
                        )}
                      </td>
                      <td className="px-8 py-5 text-center">
                        <span className="inline-flex px-3 py-1 rounded-full bg-green-50 text-green-700 text-[9px] font-black uppercase tracking-widest border border-green-100">
                          Verified
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <button
                          onClick={() => toggleAdminStatus(admin.id, 'suspended')}
                          className="px-4 py-2 bg-white border border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest rounded-xl hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-sm"
                        >
                          Suspend
                        </button>
                      </td>
                    </tr>
                  ))}
                  {activeAdmins.length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-8 py-12 text-center">
                        <p className="text-slate-400 font-bold text-sm">No active platforms detected.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Infrastructure Tier & Plans */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden sticky top-8">
            <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-slate-900">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-900/40">
                  <Layers sx={{ fontSize: 20 }} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white leading-tight uppercase tracking-tight">Platform Tiers</h2>
                  <p className="text-xs font-bold text-indigo-300 uppercase tracking-widest">Licensing & Limits</p>
                </div>
              </div>
              <button
                onClick={() => openPlanModal()}
                className="w-10 h-10 bg-white/10 hover:bg-indigo-600 text-white rounded-xl flex items-center justify-center transition-all border border-white/10"
              >
                <Add sx={{ fontSize: 20 }} />
              </button>
            </div>
            <div className="p-8 space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar-thin">
              {subscriptionPlans.map(plan => (
                <div key={plan.id} className="relative p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-slate-900 text-white font-black text-[10px] px-2 py-1 rounded-lg uppercase tracking-widest">
                        {plan.plan_type}
                      </div>
                      <h4 className="text-base font-black text-slate-900 uppercase tracking-tight">{plan.name}</h4>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => openPlanModal(plan)} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                        <Edit sx={{ fontSize: 16 }} />
                      </button>
                      <button onClick={() => deletePlan(plan.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                        <Delete sx={{ fontSize: 16 }} />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-2xl font-black text-slate-900">₹{plan.price}</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">/ Month</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 border-t border-slate-200 pt-4 mt-4">
                    <div className="text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Stores</p>
                      <p className="text-xs font-black text-slate-700 uppercase tracking-tight">{plan.max_stores}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Staff</p>
                      <p className="text-xs font-black text-slate-700 uppercase tracking-tight">{plan.max_employees}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">SKUs</p>
                      <p className="text-xs font-black text-slate-700 uppercase tracking-tight">{plan.max_products}</p>
                    </div>
                  </div>
                </div>
              ))}
              {subscriptionPlans.length === 0 && (
                <div className="text-center py-12">
                  <Business sx={{ fontSize: 40 }} className="text-slate-100 mb-4" />
                  <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">No plans defined</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Plan Modal - Studio White Style */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-300">
            <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                  {editingPlan ? 'Optimize' : 'Architect'} Tier
                </h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Infrastructure Configuration</p>
              </div>
              <button
                onClick={() => setShowPlanModal(false)}
                className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handlePlanSubmit} className="p-10 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Plan Name</label>
                  <input
                    type="text"
                    value={planForm.name}
                    onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                    className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none"
                    placeholder="e.g. ULTIMATE STUDIO"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Infrastructure Tier</label>
                  <select
                    value={planForm.plan_type}
                    onChange={(e) => setPlanForm({ ...planForm, plan_type: e.target.value })}
                    className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none"
                  >
                    <option value="basic">STANDARD</option>
                    <option value="premium">ADVANCED</option>
                    <option value="enterprise">TITAN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Monthly Cost (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={planForm.price}
                    onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })}
                    className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none"
                    required
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 text-center">Usage Capacities</p>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Max Stores</label>
                    <input
                      type="number"
                      value={planForm.max_stores}
                      onChange={(e) => setPlanForm({ ...planForm, max_stores: e.target.value })}
                      className="w-full h-10 text-center bg-white border border-slate-200 rounded-xl text-xs font-black outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-mono"
                      required
                    />
                  </div>
                  <div className="text-center">
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Staff Limit</label>
                    <input
                      type="number"
                      value={planForm.max_employees}
                      onChange={(e) => setPlanForm({ ...planForm, max_employees: e.target.value })}
                      className="w-full h-10 text-center bg-white border border-slate-200 rounded-xl text-xs font-black outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-mono"
                      required
                    />
                  </div>
                  <div className="text-center">
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">SKU Quota</label>
                    <input
                      type="number"
                      value={planForm.max_products}
                      onChange={(e) => setPlanForm({ ...planForm, max_products: e.target.value })}
                      className="w-full h-10 text-center bg-white border border-slate-200 rounded-xl text-xs font-black outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-mono"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-slate-900 text-white h-14 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg shadow-indigo-100 hover:shadow-slate-200"
                >
                  {editingPlan ? 'Confirm Alignment' : 'Deploy Tier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global Broadcast Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] w-full max-w-xl overflow-hidden shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-300">
            <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between bg-indigo-600">
              <div className="flex items-center gap-4 text-white">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Campaign sx={{ fontSize: 24 }} />
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight">Global Broadcast</h3>
                  <p className="text-xs font-bold text-indigo-100 uppercase tracking-widest mt-1">Platform-Wide Orchestration</p>
                </div>
              </div>
              <button
                onClick={() => setShowBroadcastModal(false)}
                className="w-10 h-10 flex items-center justify-center text-white/60 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleBroadcast} className="p-10 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Transmission Title</label>
                <input
                  type="text"
                  placeholder="e.g. Critical System Maintenance"
                  value={broadcastForm.title}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                  className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold outline-none uppercase tracking-tight"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Core Message</label>
                <textarea
                  placeholder="Compose infrastructure directive..."
                  value={broadcastForm.message}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                  className="w-full h-32 px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Directive Priority</label>
                  <select
                    value={broadcastForm.type}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, type: e.target.value })}
                    className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none"
                  >
                    <option value="system">PLATFORM STANDARD</option>
                    <option value="alert">HIGH PRIORITY ALERT</option>
                    <option value="info">GENERAL DIRECTIVE</option>
                  </select>
                </div>
                <div className="flex flex-col justify-end">
                  <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full animate-ping"></div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">Multiplex Ready</span>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-1 text-center">Transmission Channels</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {[
                    { id: 'notification', icon: <NotificationsActive />, label: 'Hub' },
                    { id: 'email', icon: <LocalPostOffice />, label: 'Mail' },
                    { id: 'sms', icon: <Sms />, label: 'Cell' },
                    { id: 'whatsapp', icon: <WhatsApp />, label: 'WP' },
                    { id: 'chat', icon: <Chat />, label: 'Live' }
                  ].map(channel => (
                    <button
                      key={channel.id}
                      type="button"
                      onClick={() => toggleChannel(channel.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all gap-2 ${broadcastForm.channels.includes(channel.id)
                          ? 'border-indigo-600 bg-white text-indigo-600 shadow-sm'
                          : 'border-transparent bg-slate-100 text-slate-400 grayscale'
                        }`}
                    >
                      {React.cloneElement(channel.icon, { sx: { fontSize: 18 } })}
                      <span className="text-[9px] font-black uppercase tracking-widest">{channel.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-indigo-600 text-white h-14 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg hover:shadow-indigo-100 disabled:opacity-50"
                disabled={broadcastForm.channels.length === 0}
              >
                Initiate Broadcast
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;