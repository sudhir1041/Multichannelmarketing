import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  AdminPanelSettings, 
  CheckCircle, 
  Cancel, 
  Add, 
  Search, 
  FilterList, 
  MoreVert, 
  Business, 
  Email, 
  CalendarToday, 
  Shield, 
  ErrorOutline, 
  ChevronRight,
  TrendingUp,
  AccountBalanceWallet,
  SettingsBackupRestore,
  WarningAmber
} from '@mui/icons-material';
import { superAdminAPI, subscriptionAPI, authAPI, adminAPI } from '../../services/api';

const AdminsPage = () => {
  const [admins, setAdmins] = useState([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ first_name: '', last_name: '', email: '', company_name: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [adminsRes, plansRes, statsRes] = await Promise.all([
        superAdminAPI.getAdmins(),
        subscriptionAPI.getPlans(),
        superAdminAPI.getDashboardStats()
      ]);
      
      if (adminsRes.ok) {
        const adminsData = await adminsRes.json();
        setAdmins(adminsData.results || adminsData || []);
      }
      
      if (plansRes.ok) {
        const plansData = await plansRes.json();
        setSubscriptionPlans(plansData.results || plansData || []);
      }
      
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData || {});
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to synchronize platform data');
    } finally {
      setLoading(false);
    }
  };

  const assignSubscription = async (adminId, planId) => {
    try {
      const response = await superAdminAPI.assignSubscription(adminId, { plan_id: planId, duration_months: 12 });
      if (response.ok) {
        toast.success('Subscription architecture deployed');
        loadData();
      } else {
        toast.error('Deployment failed');
      }
    } catch (error) {
      toast.error('Network error during deployment');
    }
  };

  const toggleAdminStatus = async (adminId, newStatus) => {
    try {
      const response = await superAdminAPI.toggleAdminStatus(adminId, { status: newStatus });
      if (response.ok) {
        toast.success(`Entity status transitioned to ${newStatus}`);
        loadData();
      } else {
        toast.error('Transition failed');
      }
    } catch (error) {
      toast.error('Network error during transition');
    }
  };

  const createAdmin = async () => {
    try {
      const response = await authAPI.registerAdmin({ ...newAdmin, password: 'temp123' });
      if (response.ok) {
        toast.success('New operator registered successfully');
        setShowAddAdmin(false);
        setNewAdmin({ first_name: '', last_name: '', email: '', company_name: '' });
        loadData();
      } else {
        toast.error('Registration failed');
      }
    } catch (error) {
      toast.error('Error during registration');
    }
  };

  const filteredAdmins = admins.filter(admin => {
    const user = admin.user || {};
    const searchString = `${user.first_name || ''} ${user.last_name || ''} ${user.email || ''} ${admin.company_name || ''}`.toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  const getAdminCount = (status) => admins.filter(a => a.status === status).length;
  const expiredAdmins = admins.filter(admin => admin.subscription_end_date && new Date(admin.subscription_end_date) < new Date());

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
            <div className="p-2 bg-slate-900 rounded-xl text-white shadow-lg">
              <Shield sx={{ fontSize: 24 }} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              Platform <span className="text-indigo-600">Operators</span>
            </h1>
          </div>
          <p className="text-slate-500 font-medium text-lg ml-12 italic uppercase tracking-tighter text-[13px]">Orchestrating global administrative clearance and licensing.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" sx={{ fontSize: 18 }} />
              <input 
                type="text" 
                placeholder="Search entities..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 pr-4 py-3 bg-white border border-slate-100 rounded-2xl text-sm font-bold w-64 focus:ring-2 focus:ring-indigo-600 transition-all outline-none shadow-sm"
              />
           </div>
          <button
            onClick={() => setShowAddAdmin(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-wider transition-all shadow-lg shadow-indigo-100"
          >
            <Add sx={{ fontSize: 20 }} />
            Register Entity
          </button>
        </div>
      </div>

      {/* Intelligence Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        {[
          { label: 'Cleansed Revenue', value: `₹${stats.total_revenue || 0}`, icon: <AccountBalanceWallet />, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
          { label: 'Active Clusters', value: getAdminCount('active'), icon: <CheckCircle />, color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
          { label: 'Suspended Nodes', value: getAdminCount('suspended'), icon: <WarningAmber />, color: 'bg-amber-50 text-amber-600 border-amber-100' },
          { label: 'Expired Licenses', value: expiredAdmins.length, icon: <ErrorOutline />, color: 'bg-rose-50 text-rose-600 border-rose-100' }
        ].map((item, i) => (
          <div key={i} className={`p-6 rounded-[2.5rem] border ${item.color} shadow-sm flex items-center justify-between group hover:shadow-md transition-all`}>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1">{item.label}</p>
              <h3 className="text-2xl font-black">{item.value}</h3>
            </div>
            <div className="p-3 rounded-2xl bg-white/50 backdrop-blur-sm group-hover:scale-110 transition-transform">
              {React.cloneElement(item.icon, { sx: { fontSize: 24 } })}
            </div>
          </div>
        ))}
      </div>

      {/* Main Tabs Container */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        {/* Navigation Tabs */}
        <div className="px-8 py-0 bg-slate-50/50 border-b border-slate-100 flex items-center overflow-x-auto no-scrollbar">
          {[
            { id: 'active', label: 'Active Fleet', icon: <CheckCircle />, count: getAdminCount('active') },
            { id: 'pending', label: 'Verifications', icon: <TrendingUp />, count: getAdminCount('pending') },
            { id: 'suspended', label: 'Suspended', icon: <WarningAmber />, count: getAdminCount('suspended') },
            { id: 'cancelled', label: 'Archived', icon: <Cancel />, count: getAdminCount('cancelled') }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-8 py-6 text-xs font-black uppercase tracking-widest border-b-2 transition-all relative ${
                activeTab === tab.id 
                  ? 'border-indigo-600 text-indigo-600 bg-white' 
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              {React.cloneElement(tab.icon, { sx: { fontSize: 16 } })}
              {tab.label}
              <span className={`px-2 py-0.5 rounded-full text-[9px] ${
                activeTab === tab.id ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAdmins.filter(a => a.status === activeTab).map(admin => (
              <div key={admin.id} className="bg-white border-2 border-slate-50 rounded-[2.5rem] p-6 hover:shadow-xl hover:-translate-y-1 transition-all group overflow-hidden relative">
                {/* Visual Header Decoration */}
                <div className={`absolute top-0 right-0 w-24 h-24 blur-3xl opacity-10 rounded-full translate-x-12 -translate-y-12 ${
                  admin.status === 'active' ? 'bg-green-500' : 
                  admin.status === 'pending' ? 'bg-amber-500' : 'bg-rose-500'
                }`}></div>

                <div className="flex items-start justify-between mb-6 relative">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg group-hover:scale-105 transition-transform">
                      {admin.user?.first_name ? admin.user.first_name[0] : 'U'}
                    </div>
                    <div>
                      <h4 className="text-base font-black text-slate-900 uppercase tracking-tight group-hover:text-indigo-600 transition-colors">
                        {admin.user?.first_name} {admin.user?.last_name}
                      </h4>
                      <p className="text-xs font-bold text-slate-400 truncate max-w-[150px]">{admin.user?.email}</p>
                    </div>
                  </div>
                  <button className="p-2 text-slate-300 hover:text-slate-600 transition-colors">
                    <MoreVert sx={{ fontSize: 20 }} />
                  </button>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <Business sx={{ fontSize: 16 }} className="text-indigo-600" />
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Affiliated Entity</p>
                      <p className="text-xs font-black text-slate-900 uppercase tracking-tight truncate italic">{admin.company_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <CalendarToday sx={{ fontSize: 16 }} className="text-indigo-600" />
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Contract End Date</p>
                      <p className="text-xs font-black text-slate-900 uppercase tracking-tight">
                        {admin.subscription_end_date ? new Date(admin.subscription_end_date).toLocaleDateString('en-GB') : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-6">
                  {admin.subscription_plan ? (
                    <div className="flex-1 px-4 py-2 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                       <Shield sx={{ fontSize: 14 }} />
                       {admin.subscription_plan.name}
                    </div>
                  ) : (
                    <div className="flex-1 px-4 py-2 bg-slate-50 border border-slate-100 text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-widest text-center">
                      No Active License
                    </div>
                  )}
                </div>

                {/* Actions Bottom */}
                <div className="space-y-2">
                  {activeTab === 'pending' ? (
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <select
                          onChange={(e) => e.target.value && assignSubscription(admin.id, e.target.value)}
                          className="w-full h-10 pl-3 pr-8 text-[10px] font-black bg-slate-900 text-white rounded-xl appearance-none uppercase tracking-widest cursor-pointer hover:bg-slate-800 transition-colors"
                        >
                          <option value="">Authorize Tier</option>
                          {subscriptionPlans.map(plan => (
                            <option key={plan.id} value={plan.id} className="text-slate-900 bg-white">{plan.name} (₹{plan.price}/M)</option>
                          ))}
                        </select>
                        <ChevronRight sx={{ fontSize: 16 }} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 rotate-90" />
                      </div>
                      <button
                        onClick={() => toggleAdminStatus(admin.id, 'suspended')}
                        className="h-10 px-4 bg-slate-100 text-slate-400 hover:bg-rose-500 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                      >
                       Reject
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => toggleAdminStatus(admin.id, activeTab === 'suspended' || activeTab === 'cancelled' ? 'active' : 'suspended')}
                        className={`h-11 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2 flex items-center justify-center gap-2 ${
                           activeTab === 'active' 
                             ? 'border-amber-100 text-amber-600 hover:bg-amber-600 hover:text-white' 
                             : 'border-green-100 text-green-600 hover:bg-green-600 hover:text-white'
                        }`}
                      >
                        {activeTab === 'active' ? <WarningAmber sx={{ fontSize: 14 }} /> : <CheckCircle sx={{ fontSize: 14 }} />}
                        {activeTab === 'active' ? 'Suspend' : 'Reactivate'}
                      </button>
                      
                      <div className="relative group/select">
                          <select
                            onChange={(e) => e.target.value && assignSubscription(admin.id, e.target.value)}
                            className="w-full h-11 px-3 bg-slate-50 border-2 border-slate-100 text-[10px] font-black rounded-2xl appearance-none uppercase tracking-widest cursor-pointer hover:border-indigo-600 transition-all outline-none"
                          >
                            <option value="">Modify Plan</option>
                            {subscriptionPlans.map(plan => (
                              <option key={plan.id} value={plan.id}>{plan.name}</option>
                            ))}
                          </select>
                          <SettingsBackupRestore sx={{ fontSize: 14 }} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {admins.filter(a => a.status === activeTab).length === 0 && (
              <div className="col-span-full py-20 text-center bg-slate-50/50 rounded-[3rem] border border-dashed border-slate-200">
                <Shield sx={{ fontSize: 60 }} className="text-slate-200 mb-4 mx-auto" />
                <p className="text-slate-400 font-bold text-lg uppercase tracking-tight">No entities matching this clearance level.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Admin Modal - Studio Style */}
      {showAddAdmin && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-6 animate-in fade-in duration-300">
          <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-300">
            <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between bg-slate-900">
              <div className="flex items-center gap-4 text-white">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                  <Shield sx={{ fontSize: 24 }} />
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tight">New Entity Clearance</h3>
                  <p className="text-xs font-bold text-indigo-300 uppercase tracking-widest mt-1">Operator Registration</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddAdmin(false)}
                className="w-10 h-10 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-10 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">First Name</label>
                  <input
                    type="text"
                    placeholder="Eoin"
                    value={newAdmin.first_name}
                    onChange={(e) => setNewAdmin({...newAdmin, first_name: e.target.value})}
                    className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Last Name</label>
                  <input
                    type="text"
                    placeholder="Morgan"
                    value={newAdmin.last_name}
                    onChange={(e) => setNewAdmin({...newAdmin, last_name: e.target.value})}
                    className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Infrastructure Email</label>
                  <input
                    type="email"
                    placeholder="operator@company.com"
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({...newAdmin, email: e.target.value})}
                    className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold lowercase outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Company Identity</label>
                  <input
                    type="text"
                    placeholder="Nursery Nisarga global Ltd."
                    value={newAdmin.company_name}
                    onChange={(e) => setNewAdmin({...newAdmin, company_name: e.target.value})}
                    className="w-full h-12 px-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-600 focus:bg-white transition-all text-sm font-bold uppercase tracking-tight outline-none"
                  />
                </div>
              </div>

              <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl">
                 <p className="text-[10px] font-bold text-indigo-700 leading-relaxed uppercase tracking-tighter">
                   Upon registration, a temporary access key <code className="bg-indigo-600 text-white px-1.5 py-0.5 rounded mx-1">temp123</code> will be allocated. The operator must rotate credentials immediately upon first login.
                 </p>
              </div>

              <div className="flex gap-4">
                 <button
                  onClick={createAdmin}
                  className="flex-1 bg-indigo-600 hover:bg-slate-900 text-white h-14 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg hover:shadow-indigo-100"
                >
                  Register Node
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminsPage;