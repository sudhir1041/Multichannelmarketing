import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../../../services/api';
import SyncProgressModal from '../../../components/SyncProgressModal';
import {
  Search,
  FilterList,
  GetApp,
  Add as Plus,
  Edit,
  Delete,
  Visibility,
  Person,
  Email,
  Phone,
  LocationOn,
  ShoppingCart,
  AttachMoney,
  TrendingUp,
  CheckCircle,
  Cancel,
  Public,
  Assignment,
} from '@mui/icons-material';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncJob, setSyncJob] = useState(null);
  const [analytics, setAnalytics] = useState({
    total_customers: 0,
    active_customers: 0,
    new_customers_this_month: 0,
    avg_order_value: 0
  });
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0,
    totalPages: 0
  });
  const [filters, setFilters] = useState({
    search: '',
    platform: 'all',
  });

  useEffect(() => {
    fetchCustomers();
    fetchAnalytics();
  }, []);

  const fetchCustomers = async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        page,
        page_size: pagination.pageSize,
        ordering: '-platform_customer_id' // Sort by store ID descending
      };

      // Only add filters if they have values
      if (filters.search) params.search = filters.search;
      if (filters.platform !== 'all') params.platform = filters.platform;

      console.log('Fetching customers with params:', params);
      const response = await adminAPI.getCustomers(params);
      const data = await response.json();
      console.log('Customers response:', data);

      // Handle both paginated and non-paginated responses
      let customersData = [];
      let totalCount = 0;

      if (data.results) {
        // Paginated response
        customersData = data.results;
        totalCount = data.count;
      } else if (Array.isArray(data)) {
        // Direct array response
        customersData = data;
        totalCount = data.length;
      }

      console.log('Processed customers data:', customersData);
      setCustomers(customersData);
      // Don't apply filters here since we're already filtering on the backend
      setFilteredCustomers(customersData);
      setPagination({
        ...pagination,
        page,
        total: totalCount,
        totalPages: Math.ceil(totalCount / pagination.pageSize)
      });
    } catch (error) {
      console.error('Error fetching customers:', error);
      console.error('Error details:', error.response?.data);
      toast.error(`Failed to load customers: ${error.response?.data?.detail || error.message}`);
      // Set empty data on error
      setCustomers([]);
      setFilteredCustomers([]);
    }
    setLoading(false);
  };

  const fetchAnalytics = async () => {
    try {
      console.log('Fetching customer analytics...');
      const response = await adminAPI.getCustomerAnalytics();
      const data = await response.json();
      console.log('Analytics response:', data);
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Keep default analytics if API fails
    }
  };

  useEffect(() => {
    fetchCustomers(1); // Refetch from API when filters change
  }, [filters]);

  const applyFilters = () => {
    let filtered = customers.filter(customer => {
      const searchTerm = filters.search.toLowerCase();
      const matchesSearch =
        (customer.first_name || '').toLowerCase().includes(searchTerm) ||
        (customer.last_name || '').toLowerCase().includes(searchTerm) ||
        (customer.email || '').toLowerCase().includes(searchTerm) ||
        (customer.phone || '').toLowerCase().includes(searchTerm);

      const matchesPlatform = filters.platform === 'all' || customer.platform === filters.platform;

      return matchesSearch && matchesPlatform;
    });

    // Sort by latest order date (most recent first)
    filtered.sort((a, b) => {
      const dateA = a.last_order_date ? new Date(a.last_order_date) : new Date(0);
      const dateB = b.last_order_date ? new Date(b.last_order_date) : new Date(0);
      return dateB - dateA; // Descending order (latest first)
    });

    setFilteredCustomers(filtered);
  };

  const handleCustomerAction = async (customerId, action) => {
    const customer = customers.find(c => c.id === customerId);

    switch (action) {
      case 'view':
        setSelectedCustomer(customer);
        setShowCustomerModal(true);
        await fetchCustomerOrders(customerId);
        break;
      case 'edit':
        toast.info('Edit functionality coming soon');
        break;
      case 'delete':
        if (window.confirm(`Delete customer ${customer.first_name} ${customer.last_name}?`)) {
          await handleDeleteCustomer(customerId);
        }
        break;
    }
  };

  const fetchCustomerOrders = async (customerId) => {
    setLoadingOrders(true);
    try {
      console.log('Fetching orders for customer:', customerId);
      const response = await adminAPI.getCustomerOrders(customerId);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to fetch orders');
      }

      const data = await response.json();
      console.log('Customer orders response:', data);

      let ordersData = [];
      if (data.results) {
        ordersData = data.results;
      } else if (Array.isArray(data)) {
        ordersData = data;
      }

      // Sort orders by ID in descending order (highest ID first)
      if (ordersData.length > 0) {
        ordersData.sort((a, b) => b.id - a.id);
      }

      console.log('Processed orders data:', ordersData);
      setCustomerOrders(ordersData);
    } catch (error) {
      console.error('Error fetching customer orders:', error);
      setCustomerOrders([]);
      toast.error(error.message || 'Failed to load customer orders');
    }
    setLoadingOrders(false);
  };

  const handleOrderClick = async (orderId) => {
    try {
      const response = await adminAPI.getOrder(orderId);
      const data = await response.json();
      setSelectedOrder(data);
      setShowOrderModal(true);
    } catch (error) {
      console.error('Error fetching order details:', error);
      toast.error('Failed to load order details');
    }
  };

  const handleSyncCustomers = async () => {
    setSyncing(true);
    try {
      const platformsResponse = await adminAPI.getPlatforms();
      if (!platformsResponse.ok) {
        toast.error('Failed to fetch platforms from server');
        setSyncing(false);
        return;
      }
      const platformsData = await platformsResponse.json();
      const activeConn = (platformsData.results || platformsData).find(p => p.is_active);

      if (!activeConn) {
        toast.error('No active platform connection found');
        setSyncing(false);
        return;
      }

      const res = await adminAPI.syncCustomers(activeConn.id);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || 'Failed to start customer sync');
        setSyncing(false);
        return;
      }
      const data = await res.json();
      setSyncJob({
        syncLogId: data.sync_log_id,
        syncType: 'customers',
        platform: activeConn.platform_type,
        storeName: activeConn.store_name,
      });
    } catch (error) {
      console.error('Customer sync error:', error);
      toast.error('Cannot connect to server to sync customers');
    }
    setSyncing(false);
  };

  const handleDeleteCustomer = async (customerId) => {
    try {
      await adminAPI.deleteCustomer(customerId);
      setCustomers(customers.filter(c => c.id !== customerId));
      toast.success('Customer deleted successfully');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete customer');
    }
  };

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case 'woocommerce': return '🛒';
      case 'shopify': return '🛍️';
      case 'direct': return '👤';
      default: return '📱';
    }
  };

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return '₹0.00';
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(Number(amount));
  };

  return (
    <div className="p-6 sm:p-8 min-h-[calc(100vh-64px)] bg-[#F8FAFC] font-sans relative overflow-hidden">
      
      {/* Background Decorators */}
      <div className="fixed top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-50/50 to-transparent pointer-events-none"></div>
      <div className="fixed -top-24 -right-24 w-[500px] h-[500px] bg-blue-200/20 rounded-full blur-[100px] pointer-events-none"></div>

      {/* ── Header ── */}
      <div className="relative mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 z-10">
        <div>
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-indigo-800 tracking-tight mb-2">
            Customer Relations
          </h1>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest flex items-center gap-2">
            <Person className="h-4 w-4 text-indigo-400" />
            Intelligence & Lifecycle Management
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`group px-5 py-3 rounded-xl font-bold flex items-center gap-2 transition-all duration-300 ${
              showFilters 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
                : 'bg-white text-gray-600 border border-gray-100 shadow-sm hover:border-indigo-200 hover:text-indigo-600'
            }`}
          >
            <FilterList className={`h-5 w-5 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            Advanced Filters
          </button>

          <button
            onClick={handleSyncCustomers}
            disabled={syncing}
            className="group px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold shadow-[0_4px_20px_-4px_rgba(79,70,229,0.4)] hover:shadow-[0_8px_30px_-4px_rgba(79,70,229,0.5)] flex items-center gap-2 transition-all hover:-translate-y-0.5 disabled:opacity-50"
          >
            <TrendingUp className={`h-5 w-5 group-hover:scale-110 transition-transform ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing Ecosystem...' : 'Sync Customers'}
          </button>

          <button
            onClick={() => { }}
            className="group p-3 rounded-xl bg-white text-gray-600 border border-gray-100 shadow-sm hover:border-blue-200 hover:text-blue-600 transition-all"
            title="Export CRM Data"
          >
            <GetApp className="h-5 w-5 group-hover:translate-y-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* ── Analytics Intelligence ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10 relative z-10">
        {[
          { 
            label: 'Total Ecosystem', 
            val: analytics.total_customers, 
            icon: <Person />, 
            color: 'from-blue-600 to-indigo-600',
            bg: 'bg-blue-50',
            trend: '+12.5%'
          },
          { 
            label: 'Transaction Volume', 
            val: analytics.total_orders || 0, 
            icon: <ShoppingCart />, 
            color: 'from-emerald-500 to-teal-600',
            bg: 'bg-emerald-50',
            trend: 'Direct Growth'
          },
          { 
            label: 'New Acquisition', 
            val: analytics.new_customers_this_month, 
            icon: <TrendingUp />, 
            color: 'from-violet-600 to-purple-600',
            bg: 'bg-violet-50',
            trend: 'This Month'
          },
          { 
            label: 'Lifetime Value', 
            val: formatCurrency(analytics.avg_order_value || 0), 
            icon: <AttachMoney />, 
            color: 'from-orange-500 to-amber-600',
            bg: 'bg-orange-50',
            trend: 'Avg Snapshot'
          }
        ].map((s, i) => (
          <div key={i} className="group relative bg-white rounded-3xl p-6 border border-gray-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500 overflow-hidden hover:-translate-y-1">
            <div className={`absolute -right-8 -top-8 w-24 h-24 rounded-full blur-3xl opacity-10 bg-gradient-to-br ${s.color}`}></div>
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white bg-gradient-to-br shadow-lg ${s.color}`}>
                {s.icon}
              </div>
              <span className={`text-[10px] font-black px-2 py-1 rounded-lg ${s.bg} ${s.color.split(' ')[0].replace('from', 'text')}`}>
                {s.trend}
              </span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">{s.label}</p>
              <h3 className="text-2xl font-black text-gray-900 tracking-tight">{s.val}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* ── Advanced Filters Panel ── */}
      {showFilters && (
        <div className="relative bg-white/70 backdrop-blur-md rounded-3xl border border-white p-8 mb-10 shadow-[0_20px_50px_rgba(79,70,229,0.05)] z-20 animate-[fadeIn_0.3s_ease-out]">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Universal Search</label>
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
                <input
                  type="text"
                  placeholder="ID, Name, Email, Hub Identifier..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm font-semibold shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Channel Origin</label>
              <select
                value={filters.platform}
                onChange={(e) => setFilters({ ...filters, platform: e.target.value })}
                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm font-bold appearance-none shadow-inner cursor-pointer"
              >
                <option value="all">All Source Channels</option>
                <option value="woocommerce">WooCommerce Store</option>
                <option value="shopify">Shopify API</option>
                <option value="direct">Internal Hub</option>
              </select>
            </div>

            <div className="flex items-end">
              <button 
                onClick={() => setFilters({ search: '', platform: 'all' })}
                className="w-full py-4 text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center justify-center gap-2"
              >
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Customer Intelligence Table ── */}
      <div className="relative bg-white rounded-[2rem] shadow-[0_4px_30px_rgba(0,0,0,0.03)] border border-gray-100 overflow-hidden z-10 transition-all duration-300">
        
        {loading && (
          <div className="flex items-center justify-center p-20">
            <div className="animate-spin rounded-2xl h-10 w-10 border-[3px] border-indigo-600 border-t-transparent"></div>
            <span className="ml-4 text-sm font-black text-gray-500 uppercase tracking-widest">Decoding Ecosystem...</span>
          </div>
        )}

        {!loading && filteredCustomers.length === 0 && (
          <div className="text-center py-20 bg-white">
            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Person className="h-12 w-12 text-indigo-200" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">The Ecosystem is Silent</h3>
            <p className="text-sm font-semibold text-gray-400 mb-8 max-w-xs mx-auto">No matching customer profiles were discovered in your current database.</p>
            <button
              onClick={handleSyncCustomers}
              disabled={syncing}
              className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:shadow-xl transition-all disabled:opacity-50"
            >
              Initialize Sync
            </button>
          </div>
        )}

        {!loading && filteredCustomers.length > 0 && (
          <div className="overflow-x-auto text-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Profile Architecture</th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Contact Node</th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Channel Source</th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Lifetime Activity</th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Value Metric</th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="group hover:bg-indigo-50/30 transition-colors duration-200">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-[2px] shadow-lg shadow-indigo-100 group-hover:rotate-6 transition-transform">
                            <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center font-bold text-indigo-600 uppercase">
                              {customer.first_name ? customer.first_name[0] : (customer.email ? customer.email[0] : 'U')}
                            </div>
                          </div>
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></div>
                        </div>
                        <div>
                          <button
                            onClick={() => handleCustomerAction(customer.id, 'view')}
                            className="text-sm font-black text-gray-900 group-hover:text-indigo-600 transition-colors text-left block"
                          >
                            {customer.full_name || `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || customer.email || 'Anonymous User'}
                          </button>
                          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-0.5">UID: {customer.platform_customer_id || (customer.woocommerce_id ? `WC-${customer.woocommerce_id}` : 'LOCAL-LOG')}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Email className="h-3.5 w-3.5 text-indigo-400" />
                          <span className="font-bold leading-none">{customer.email || 'N/A'}</span>
                        </div>
                        {customer.phone && (
                          <div className="flex items-center gap-2 text-gray-600">
                            <Phone className="h-3.5 w-3.5 text-teal-400" />
                            <span className="font-bold leading-none">{customer.phone}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                        customer.platform === 'woocommerce' ? 'bg-purple-50 text-purple-600 border border-purple-100' :
                        customer.platform === 'shopify' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                        'bg-blue-50 text-blue-600 border border-blue-100'
                      }`}>
                        {getPlatformIcon(customer.platform)} {customer.platform}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col items-center">
                        <span className="text-sm font-black text-gray-900 leading-none mb-1">{customer.total_orders || 0}</span>
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none">Cycles</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-emerald-600 leading-none mb-1">
                          {formatCurrency(customer.total_spent || 0)}
                        </span>
                        <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest leading-none">Total Value</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleCustomerAction(customer.id, 'view')}
                          className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                          title="Intelligence Insight"
                        >
                          <Visibility className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleCustomerAction(customer.id, 'edit')}
                          className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center hover:bg-teal-600 hover:text-white transition-all shadow-sm"
                          title="Modify Architecture"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleCustomerAction(customer.id, 'delete')}
                          className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-600 hover:text-white transition-all shadow-sm"
                          title="Remove Node"
                        >
                          <Delete className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>


      {/* ── Precision Pagination ── */}
      {pagination.totalPages > 1 && (
        <div className="relative mt-10 flex flex-col sm:flex-row items-center justify-between gap-6 z-10">
          <div className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] bg-white px-6 py-3 rounded-2xl border border-gray-100 shadow-sm">
            Node <span className="text-gray-900">{((pagination.page - 1) * pagination.pageSize) + 1}</span> 
            <span className="mx-2">—</span> 
            <span className="text-gray-900">{Math.min(pagination.page * pagination.pageSize, pagination.total)}</span> 
            <span className="ml-2 text-indigo-600">of {pagination.total}</span>
          </div>
          
          <div className="flex items-center gap-2 bg-white p-2 rounded-[1.2rem] border border-gray-100 shadow-sm">
            <button
              onClick={() => fetchCustomers(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-4 py-2 text-xs font-black uppercase text-gray-400 hover:text-indigo-600 disabled:opacity-30 transition-colors"
            >
              Back
            </button>
            <div className="flex gap-1">
              {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                const pageNum = Math.max(1, pagination.page - 2) + i;
                if (pageNum > pagination.totalPages) return null;
                return (
                  <button
                    key={pageNum}
                    onClick={() => fetchCustomers(pageNum)}
                    className={`w-10 h-10 rounded-xl text-xs font-black transition-all ${
                      pageNum === pagination.page
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                        : 'text-gray-500 hover:bg-indigo-50 hover:text-indigo-600'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => fetchCustomers(pagination.page + 1)}
              disabled={pagination.page === pagination.totalPages}
              className="px-4 py-2 text-xs font-black uppercase text-gray-400 hover:text-indigo-600 disabled:opacity-30 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* ── High-Impact Customer Intel Modal ── */}
      {showCustomerModal && selectedCustomer && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-[100] animate-[fadeIn_0.2s_ease-out] p-4">
          <div className="bg-white rounded-[2.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.2)] w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col relative">
            
            {/* Modal Header Area */}
            <div className="relative p-8 pb-0 flex items-start justify-between z-10">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 p-[3px] shadow-2xl shadow-indigo-200">
                  <div className="w-full h-full rounded-[21px] bg-white flex items-center justify-center text-3xl font-black text-indigo-600">
                    {selectedCustomer.first_name ? selectedCustomer.first_name[0] : 'U'}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                      {selectedCustomer.full_name || `${selectedCustomer.first_name || ''} ${selectedCustomer.last_name || ''}`}
                    </h2>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                      Verified Profile
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-gray-400">
                    <p className="text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                      <Public className="h-3.5 w-3.5" /> {selectedCustomer.platform} Source
                    </p>
                    <span className="w-1 h-1 rounded-full bg-gray-200"></span>
                    <p className="text-xs font-bold uppercase tracking-widest">Member Since {new Date(selectedCustomer.created_at).getFullYear()}</p>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setShowCustomerModal(false)}
                className="w-12 h-12 rounded-2xl bg-gray-50 text-gray-400 hover:bg-rose-50 hover:text-rose-500 transition-all flex items-center justify-center"
              >
                <Cancel className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 pt-6">
              {/* Intelligence Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="bg-gray-50/50 rounded-[2rem] p-6 border border-gray-100">
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Person className="h-3.5 w-3.5 text-indigo-500" /> Identity Matrix
                  </h3>
                  <div className="space-y-4">
                    <div className="group">
                      <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Primary Email</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{selectedCustomer.email || 'DECRYPTED_NULL'}</p>
                    </div>
                    <div className="group">
                      <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Mobile Access</p>
                      <p className="text-sm font-bold text-gray-900">{selectedCustomer.phone || 'NO_COMMS_PROTOCOL'}</p>
                    </div>
                    <div className="group">
                      <p className="text-[9px] font-black text-gray-400 uppercase mb-1">Last Interaction</p>
                      <p className="text-sm font-bold text-gray-900">{new Date(selectedCustomer.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-indigo-50/30 rounded-[2rem] p-6 border border-indigo-100/50">
                  <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <AttachMoney className="h-3.5 w-3.5" /> Retention Metrics
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-end border-b border-indigo-100/50 pb-3">
                      <div>
                        <p className="text-[9px] font-black text-indigo-400 uppercase mb-0.5">Total Revenue</p>
                        <p className="text-xl font-black text-indigo-900">{formatCurrency(selectedCustomer.total_spent || 0)}</p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-indigo-200/50 mb-1" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[9px] font-black text-indigo-400 uppercase mb-0.5">Order Count</p>
                        <p className="text-sm font-black text-indigo-900">{selectedCustomer.total_orders || 0} Sets</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-indigo-400 uppercase mb-0.5">Avg Velocity</p>
                        <p className="text-sm font-black text-indigo-900">{formatCurrency((selectedCustomer.total_spent || 0) / Math.max(selectedCustomer.total_orders || 1, 1))}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl opacity-30 -mr-16 -mt-16"></div>
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Public className="h-3.5 w-3.5 text-blue-500" /> Platform footprint
                  </h3>
                  <div className="space-y-4 relative z-10">
                    <div className="p-3 bg-gray-50 rounded-2xl flex items-center justify-between">
                      <span className="text-[10px] font-black text-gray-500 uppercase">System ID</span>
                      <span className="text-xs font-mono font-bold text-gray-900">{selectedCustomer.platform_customer_id || 'LOCAL-GHOST'}</span>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-2xl flex items-center justify-between">
                      <span className="text-[10px] font-black text-blue-500 uppercase">Guest Status</span>
                      <span className="text-xs font-bold text-blue-700">{selectedCustomer.is_guest ? 'ANONYMOUS' : 'REGISTERED'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Stream */}
              <div className="border-t border-gray-100 pt-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-black text-gray-900 tracking-tight">Transaction Stream</h3>
                  <span className="px-4 py-1.5 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-gray-200">
                    {customerOrders.length} Operations Logged
                  </span>
                </div>

                {loadingOrders ? (
                  <div className="flex items-center justify-center p-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-[3px] border-indigo-600 border-t-transparent"></div>
                  </div>
                ) : customerOrders.length === 0 ? (
                  <div className="text-center py-20 bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">
                    <ShoppingCart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">No transaction history detected</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {customerOrders.map((order) => (
                      <div 
                        key={order.id} 
                        onClick={() => handleOrderClick(order.id)}
                        className="group bg-white border border-gray-100 p-5 rounded-3xl hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all cursor-pointer flex items-center justify-between"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                            order.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                            <ShoppingCart className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-black text-gray-900 leading-none mb-1">
                              {order.order_number || order.woocommerce_id || `#${order.id}`}
                            </p>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                              {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-gray-900 leading-none mb-1">{formatCurrency(order.total_amount || order.total || 0)}</p>
                          <span className={`text-[9px] font-black uppercase tracking-widest ${
                            order.status === 'completed' ? 'text-emerald-500' : 'text-amber-500'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── High-Def Order Intelligence Modal ── */}
      {showOrderModal && selectedOrder && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-md flex items-center justify-center z-[110] animate-[fadeIn_0.2s_ease-out] p-4">
          <div className="bg-white rounded-[2.5rem] shadow-[0_40px_120px_rgba(0,0,0,0.25)] w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col border border-white">
            
            <div className="p-8 pb-4 flex items-center justify-between border-b border-gray-50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                  <ShoppingCart className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight">
                    Order Protocol {selectedOrder.order_number || selectedOrder.woocommerce_id || `#${selectedOrder.id}`}
                  </h2>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mt-1">
                    Logged: {new Date(selectedOrder.created_at).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowOrderModal(false)}
                className="w-10 h-10 rounded-xl bg-gray-50 text-gray-400 hover:text-rose-50 hover:bg-rose-50 transition-all flex items-center justify-center"
              >
                <Cancel className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Order Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Status', val: selectedOrder.status, color: 'text-amber-600', bg: 'bg-amber-50' },
                  { label: 'Total Value', val: formatCurrency(selectedOrder.total_amount || selectedOrder.total || 0), color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Platform', val: selectedOrder.platform, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                  { label: 'Payment', val: selectedOrder.payment_status || 'Pending', color: 'text-blue-600', bg: 'bg-blue-50' }
                ].map((stat, i) => (
                  <div key={i} className={`${stat.bg} p-4 rounded-2xl border border-white shadow-sm`}>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
                    <p className={`text-sm font-black ${stat.color} uppercase truncate`}>{stat.val}</p>
                  </div>
                ))}
              </div>

              {/* Product Manifest */}
              <div>
                <h3 className="text-sm font-black text-gray-900 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                  <Assignment className="h-4 w-4 text-indigo-500" /> Component Manifest
                </h3>
                <div className="bg-gray-50/50 rounded-[2rem] border border-gray-100 overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Product Details</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-center">Qty</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-right">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedOrder.items?.map((item, index) => (
                        <tr key={index} className="group hover:bg-white transition-colors">
                          <td className="px-6 py-4">
                            <p className="text-xs font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{item.product_name}</p>
                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">SKU: {item.sku || 'N/A'}</p>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="text-xs font-black text-gray-600">{item.quantity}</span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <p className="text-xs font-black text-gray-900">{formatCurrency(item.total_price || (item.unit_price * item.quantity) || 0)}</p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Geographic Footprint */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {['Billing', 'Shipping'].map((type) => {
                  const addr = type === 'Billing' ? selectedOrder.billing_address : selectedOrder.shipping_address;
                  if (!addr) return null;
                  return (
                    <div key={type} className="bg-white rounded-[2rem] border border-gray-100 p-6 shadow-sm">
                      <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <LocationOn className="h-3.5 w-3.5 text-indigo-400" /> {type} Node
                      </h4>
                      <div className="text-xs font-bold text-gray-600 space-y-1">
                        <p className="text-gray-900 text-sm font-black">{addr.first_name} {addr.last_name}</p>
                        <p>{addr.address_1}</p>
                        {addr.address_2 && <p>{addr.address_2}</p>}
                        <p>{addr.city}, {addr.state} {addr.postcode}</p>
                        <p>{addr.country}</p>
                        {addr.phone && <p className="text-indigo-600 mt-2 font-black">{addr.phone}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-8 bg-gray-50 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-gray-400 uppercase">Gross Operational Value</span>
                <span className="text-2xl font-black text-gray-900 leading-none mt-1">
                  {formatCurrency(selectedOrder.total_amount || selectedOrder.total || 0)}
                </span>
              </div>
              <button 
                onClick={() => window.print()}
                className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-black transition-all shadow-xl shadow-gray-200"
              >
                Print Protocol
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Background Sync Progress Modal */}
      <SyncProgressModal
        syncJob={syncJob}
        onClose={() => setSyncJob(null)}
        onSuccess={() => { fetchCustomers(pagination.page); fetchAnalytics(); }}
      />
    </div>
  );
};

export default Customers;